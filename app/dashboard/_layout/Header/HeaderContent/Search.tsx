'use client';

import {
  Box,
  Chip,
  CircularProgress,
  ClickAwayListener,
  FormControl,
  InputAdornment,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  OutlinedInput,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import {alpha} from '@mui/material/styles';
import {
  AppstoreOutlined,
  EnvironmentOutlined,
  ExclamationCircleOutlined,
  FileSearchOutlined,
  FileTextOutlined,
  InfoCircleOutlined,
  LinkOutlined,
  MenuOutlined,
  RightOutlined,
  SearchOutlined,
  ShoppingCartOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';
import {useRouter} from 'next/navigation';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ComponentType,
  type CSSProperties,
} from 'react';
import GlobalSearchService from '@dashboard/_service/GlobalSearchService';
import type {SearchHit, SearchSection} from '@dashboard/_types/GlobalSearch';

type FlatHit = SearchHit & {sectionType: string; flatIndex: number};

type AntIcon = ComponentType<{style?: CSSProperties; className?: string}>;

type SectionStyle = {
  icon: AntIcon;
  color: string;
};

const DEBOUNCE_MS = 300;
const MIN_QUERY_LENGTH = 2;

const SECTION_STYLES: Record<string, SectionStyle> = {
  products: {icon: AppstoreOutlined, color: '#1677ff'},
  orders: {icon: ShoppingCartOutlined, color: '#fa8c16'},
  addresses: {icon: EnvironmentOutlined, color: '#13c2c2'},
  articles: {icon: FileTextOutlined, color: '#722ed1'},
  links: {icon: LinkOutlined, color: '#eb2f96'},
  menus: {icon: MenuOutlined, color: '#2f54eb'},
  users: {icon: UserOutlined, color: '#52c41a'},
};

type SearchProps = {
  /** Softer input surface for the mobile header popover */
  embedded?: boolean;
};

const Search = ({embedded = false}: SearchProps) => {
  const t = useTranslations('');
  const router = useRouter();
  const {data: session} = useSession();
  const jwt = session?.accessToken ?? '';

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [sections, setSections] = useState<SearchSection[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flatHits: FlatHit[] = useMemo(() => {
    const items: FlatHit[] = [];
    let i = 0;
    for (const section of sections) {
      for (const hit of section.hits) {
        items.push({...hit, sectionType: section.type, flatIndex: i++});
      }
    }
    return items;
  }, [sections]);

  const sectionHitIndexes = useMemo(() => {
    const map = new Map<string, number[]>();
    let i = 0;
    for (const section of sections) {
      const indexes: number[] = [];
      for (const _hit of section.hits) {
        indexes.push(i++);
      }
      map.set(section.type, indexes);
    }
    return map;
  }, [sections]);

  const resetResults = useCallback(() => {
    setQuery('');
    setSections([]);
    setActiveIndex(0);
    setError(null);
    setLoading(false);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    abortRef.current?.abort();
  }, []);

  const closeDropdown = useCallback(() => {
    setOpen(false);
    resetResults();
  }, [resetResults]);

  const navigateTo = useCallback(
    (href: string) => {
      closeDropdown();
      router.push(href);
    },
    [closeDropdown, router],
  );

  const sectionTitle = useCallback(
    (type: string, fallback: string) => {
      switch (type) {
        case 'products':
          return t('globalSearch.sections.products');
        case 'orders':
          return t('globalSearch.sections.orders');
        case 'addresses':
          return t('globalSearch.sections.addresses');
        case 'articles':
          return t('globalSearch.sections.articles');
        case 'links':
          return t('globalSearch.sections.links');
        case 'menus':
          return t('globalSearch.sections.menus');
        case 'users':
          return t('globalSearch.sections.users');
        default:
          return fallback;
      }
    },
    [t],
  );

  const hitTitle = useCallback(
    (sectionType: string, hit: SearchHit) => {
      if (sectionType === 'orders') {
        return t('globalSearch.orderTitle', {id: hit.id});
      }
      return hit.title;
    },
    [t],
  );

  const hitSubtitle = useCallback(
    (sectionType: string, subtitle?: string | null) => {
      if (!subtitle) return undefined;
      if (sectionType === 'articles') {
        if (subtitle === 'Draft') return t('globalSearch.draft');
        if (subtitle === 'Published') return t('globalSearch.published');
      }
      return subtitle;
    },
    [t],
  );

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      // Use e.code so it works with non-Latin keyboard layouts (fa/ar).
      const isSearchHotkey =
        (e.ctrlKey || e.metaKey) &&
        !e.altKey &&
        !e.shiftKey &&
        (e.code === 'KeyK' || e.key.toLowerCase() === 'k');

      if (!isSearchHotkey) return;

      e.preventDefault();
      e.stopPropagation();
      setOpen(true);
      // Focus after paint so a just-mounted / hidden input is ready.
      requestAnimationFrame(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      });
    };

    document.addEventListener('keydown', onKeyDown, true);
    return () => document.removeEventListener('keydown', onKeyDown, true);
  }, []);

  useEffect(() => {
    if (!open) return;

    if (debounceRef.current) clearTimeout(debounceRef.current);
    abortRef.current?.abort();

    const trimmed = query.trim();
    if (trimmed.length < MIN_QUERY_LENGTH) {
      setSections([]);
      setLoading(false);
      setError(null);
      return;
    }

    if (!jwt) {
      setError(t('globalSearch.signInRequired'));
      setSections([]);
      return;
    }

    setLoading(true);
    setError(null);

    debounceRef.current = setTimeout(async () => {
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const service = new GlobalSearchService(jwt);
        const result = await service.search(trimmed);
        if (controller.signal.aborted) return;
        if (result?.succeeded && result.data?.sections) {
          setSections(result.data.sections);
          setActiveIndex(0);
        } else {
          setSections([]);
          setError(result?.message || t('globalSearch.searchFailed'));
        }
      } catch (err) {
        if (controller.signal.aborted) return;
        setSections([]);
        setError(
          err instanceof Error ? err.message : t('globalSearch.searchFailed'),
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, open, jwt, t]);

  const showPanel =
    open &&
    (loading ||
      !!error ||
      query.trim().length > 0 ||
      sections.length > 0);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeDropdown();
      inputRef.current?.blur();
      return;
    }

    if (flatHits.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (i + 1) % flatHits.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (i - 1 + flatHits.length) % flatHits.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const hit = flatHits[activeIndex];
      if (hit) navigateTo(hit.href);
    }
  };

  const handleClickAway = () => {
    if (open) closeDropdown();
  };

  const renderStatusRow = (
    Icon: AntIcon,
    message: string,
    tone: 'default' | 'error' = 'default',
  ) => (
    <Stack
      direction="row"
      spacing={1.25}
      sx={{px: 2, py: 2, alignItems: 'center'}}>
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: 1.5,
          display: 'grid',
          placeItems: 'center',
          bgcolor: (theme) =>
            tone === 'error'
              ? alpha(theme.palette.error.main, 0.12)
              : alpha(theme.palette.text.primary, 0.06),
          color: tone === 'error' ? 'error.main' : 'text.secondary',
          fontSize: 18,
        }}>
        <Icon />
      </Box>
      <Typography
        variant="body2"
        color={tone === 'error' ? 'error' : 'text.secondary'}
        sx={{lineHeight: 1.4}}>
        {message}
      </Typography>
    </Stack>
  );

  return (
    <ClickAwayListener onClickAway={handleClickAway}>
      <Box
        ref={containerRef}
        sx={{
          position: 'relative',
          width: '100%',
          ml: 0,
          zIndex: (theme) => theme.zIndex.modal,
        }}>
        <FormControl sx={{ width: '100%' }}>
          <OutlinedInput
            inputRef={inputRef}
            size="small"
            id="header-search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (!open) setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={handleKeyDown}
            startAdornment={
              <InputAdornment
                position="start"
                sx={{
                  // Extra inset so the icon matches avatar edge spacing
                  marginInlineEnd: 1,
                  color: 'text.secondary',
                  '& .anticon': { fontSize: 15 }
                }}
              >
                <SearchOutlined />
              </InputAdornment>
            }
            endAdornment={
              loading ? (
                <InputAdornment position="end" sx={{ marginInlineEnd: 1 }}>
                  <CircularProgress size={14} />
                </InputAdornment>
              ) : null
            }
            aria-describedby="header-search-text"
            inputProps={{
              'aria-label': t('globalSearch.ariaLabel'),
              'aria-expanded': showPanel,
              'aria-controls': 'header-search-results',
              autoComplete: 'off',
            }}
            placeholder={t('globalSearch.placeholder')}
            sx={{
              // Same height as compact avatar so outer pill padding looks even
              height: 34,
              borderRadius: '30px',
              color: 'text.primary',
              fontSize: 13,
              bgcolor: embedded
                ? 'action.hover'
                : 'background.default',
              // Avoid border/boxShadow: 'none' — stylis prefixer crashes on it
              boxShadow: '0 0 0 0 rgba(0,0,0,0)',
              '& .MuiOutlinedInput-input': {
                py: 0.75,
                paddingInlineStart: 0,
                paddingInlineEnd: 1.25,
                height: 34,
                boxSizing: 'border-box'
              },
              '& .MuiOutlinedInput-notchedOutline': {
                borderColor: 'transparent',
              },
              '&:hover .MuiOutlinedInput-notchedOutline': {
                borderColor: 'transparent',
              },
              '&.Mui-focused': {
                boxShadow: '0 0 0 0 rgba(0,0,0,0)',
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'transparent',
                  borderWidth: 1,
                },
              },
            }}
          />
        </FormControl>

        {showPanel && (
          <Paper
            id="header-search-results"
            elevation={0}
            sx={{
              position: embedded ? 'absolute' : {xs: 'fixed', sm: 'absolute'},
              top: embedded ? '100%' : {xs: 72, sm: '100%'},
              /* In RTL, stylis-plugin-rtl automatically flips `left` into `right`.
                 Setting `left: 0` positions the panel at the start edge (left in LTR, right in RTL). */
              left: embedded ? 0 : {xs: '50%', sm: 0},
              right: embedded ? 0 : {xs: 'auto', sm: 'auto'},
              transform: embedded ? 'none' : {xs: 'translateX(-50%)', sm: 'none'},
              mt: 0.75,
              width: embedded
                ? '100%'
                : {
                    xs: 'calc(100vw - 32px)',
                    sm: 440,
                    md: 460,
                    lg: 380,
                  },
              maxWidth: {xs: 480, sm: 'calc(100vw - 48px)'},
              maxHeight: 440,
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              borderRadius: 2,
              zIndex: (theme) => theme.zIndex.modal + 2,
              border: 1,
              borderColor: (theme) =>
                alpha(
                  theme.palette.mode === 'dark'
                    ? theme.palette.common.white
                    : theme.palette.common.black,
                  theme.palette.mode === 'dark' ? 0.08 : 0.06,
                ),
              boxShadow: (theme) =>
                theme.palette.mode === 'dark'
                  ? '0 12px 40px rgba(0,0,0,0.45)'
                  : '0 12px 40px rgba(15, 23, 42, 0.12)',
              bgcolor: 'background.paper',
            }}>
            <Box className="dashboard-scroll" sx={{overflow: 'auto', flex: 1}}>
              {error &&
                renderStatusRow(ExclamationCircleOutlined, error, 'error')}
              {!error &&
                query.trim().length > 0 &&
                query.trim().length < MIN_QUERY_LENGTH &&
                renderStatusRow(
                  InfoCircleOutlined,
                  t('globalSearch.hintMinChars', {count: MIN_QUERY_LENGTH}),
                )}
              {!error &&
                query.trim().length >= MIN_QUERY_LENGTH &&
                !loading &&
                sections.length === 0 &&
                renderStatusRow(FileSearchOutlined, t('globalSearch.noResults'))}
              {sections.length > 0 && (
                <List dense disablePadding sx={{py: 0.5}}>
                  {sections.map((section, sectionIndex) => {
                    const indexes = sectionHitIndexes.get(section.type) ?? [];
                    const style =
                      SECTION_STYLES[section.type] ?? SECTION_STYLES.products;
                    const SectionIcon = style.icon;

                    return (
                      <Box
                        key={section.type}
                        component="li"
                        sx={{listStyle: 'none'}}>
                        {sectionIndex > 0 && (
                          <Box
                            sx={{
                              mx: 1.5,
                              my: 0.5,
                              borderTop: 1,
                              borderColor: (theme) =>
                                alpha(
                                  theme.palette.mode === 'dark'
                                    ? theme.palette.common.white
                                    : theme.palette.common.black,
                                  theme.palette.mode === 'dark' ? 0.06 : 0.04,
                                ),
                            }}
                          />
                        )}
                        <Stack
                          direction="row"
                          spacing={1}
                          sx={{
                            px: 1.75,
                            pt: 1,
                            pb: 0.5,
                            position: 'sticky',
                            top: 0,
                            zIndex: 1,
                            bgcolor: 'background.paper',
                            alignItems: 'center',
                          }}>
                          <Box
                            sx={{
                              width: 22,
                              height: 22,
                              borderRadius: 1,
                              display: 'grid',
                              placeItems: 'center',
                              bgcolor: alpha(style.color, 0.12),
                              color: style.color,
                              fontSize: 12,
                            }}>
                            <SectionIcon />
                          </Box>
                          <Typography
                            variant="caption"
                            sx={{
                              fontWeight: 700,
                              letterSpacing: 0.6,
                              textTransform: 'uppercase',
                              color: 'text.secondary',
                            }}>
                            {sectionTitle(section.type, section.title)}
                          </Typography>
                          <Chip
                            size="small"
                            label={section.hits.length}
                            sx={{
                              height: 18,
                              fontSize: 11,
                              fontWeight: 600,
                              ml: 'auto !important',
                              bgcolor: alpha(style.color, 0.1),
                              color: style.color,
                              '& .MuiChip-label': {px: 0.75},
                            }}
                          />
                        </Stack>
                        {section.hits.map((hit, hitIdx) => {
                          const index = indexes[hitIdx] ?? 0;
                          const selected = index === activeIndex;
                          const subtitle = hitSubtitle(
                            section.type,
                            hit.subtitle,
                          );

                          return (
                            <ListItemButton
                              key={`${section.type}-${hit.id}`}
                              selected={selected}
                              onMouseEnter={() => setActiveIndex(index)}
                              onClick={() => navigateTo(hit.href)}
                              sx={{
                                mx: 0.75,
                                my: 0.25,
                                px: 1.25,
                                py: 1,
                                borderRadius: 1.5,
                                gap: 1,
                                '&.Mui-selected': {
                                  bgcolor: (theme) =>
                                    alpha(theme.palette.primary.main, 0.08),
                                },
                                '&.Mui-selected:hover': {
                                  bgcolor: (theme) =>
                                    alpha(theme.palette.primary.main, 0.12),
                                },
                              }}>
                              <ListItemIcon sx={{minWidth: 40}}>
                                <Box
                                  sx={{
                                    width: 34,
                                    height: 34,
                                    borderRadius: 1.25,
                                    display: 'grid',
                                    placeItems: 'center',
                                    bgcolor: alpha(style.color, 0.1),
                                    color: style.color,
                                    border: 1,
                                    borderColor: alpha(style.color, 0.18),
                                    fontSize: 16,
                                  }}>
                                  <SectionIcon />
                                </Box>
                              </ListItemIcon>
                              <ListItemText
                                primary={hitTitle(section.type, hit)}
                                secondary={subtitle}
                                slotProps={{
                                  primary: {
                                    noWrap: true,
                                    sx: {
                                      fontWeight: selected ? 600 : 500,
                                      fontSize: 13.5,
                                    },
                                  },
                                  secondary: {
                                    noWrap: true,
                                    sx: {fontSize: 12},
                                  },
                                }}
                              />
                              <Box
                                sx={{
                                  color: 'text.disabled',
                                  opacity: selected ? 1 : 0,
                                  transition: 'opacity 0.15s ease',
                                  fontSize: 12,
                                  display: 'flex',
                                }}>
                                <RightOutlined />
                              </Box>
                            </ListItemButton>
                          );
                        })}
                      </Box>
                    );
                  })}
                </List>
              )}
            </Box>

            <Box
              sx={{
                px: 1.75,
                py: 1,
                borderTop: 1,
                borderColor: (theme) =>
                  alpha(
                    theme.palette.mode === 'dark'
                      ? theme.palette.common.white
                      : theme.palette.common.black,
                    theme.palette.mode === 'dark' ? 0.06 : 0.04,
                  ),
                bgcolor: (theme) =>
                  alpha(
                    theme.palette.mode === 'dark'
                      ? theme.palette.common.white
                      : theme.palette.common.black,
                    0.02,
                  ),
                display: 'flex',
                flexWrap: 'wrap',
                gap: 1,
              }}>
              {[
                {keys: '↑↓', label: t('globalSearch.navigate')},
                {keys: 'Enter', label: t('globalSearch.open')},
                {keys: 'Esc', label: t('globalSearch.close')},
              ].map((hint) => (
                <Stack
                  key={hint.keys}
                  direction="row"
                  spacing={0.75}
                  sx={{alignItems: 'center'}}>
                  <Box
                    component="kbd"
                    sx={{
                      px: 0.75,
                      py: 0.15,
                      minWidth: 28,
                      textAlign: 'center',
                      borderRadius: 0.75,
                      border: 1,
                      borderColor: (theme) =>
                        alpha(
                          theme.palette.mode === 'dark'
                            ? theme.palette.common.white
                            : theme.palette.common.black,
                          theme.palette.mode === 'dark' ? 0.08 : 0.06,
                        ),
                      bgcolor: 'background.paper',
                      fontSize: 11,
                      fontFamily: 'inherit',
                      fontWeight: 600,
                      color: 'text.secondary',
                      lineHeight: 1.5,
                    }}>
                    {hint.keys}
                  </Box>
                  <Typography variant="caption" color="text.secondary">
                    {hint.label}
                  </Typography>
                </Stack>
              ))}
            </Box>
          </Paper>
        )}
      </Box>
    </ClickAwayListener>
  );
};

export default Search;
