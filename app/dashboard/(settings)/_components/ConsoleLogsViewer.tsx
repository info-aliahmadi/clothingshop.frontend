'use client';

import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  Box,
  Button,
  Chip,
  Grid,
  IconButton,
  InputAdornment,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ClearIcon from '@mui/icons-material/Clear';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import DeleteSweepIcon from '@mui/icons-material/DeleteSweep';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import WrapTextIcon from '@mui/icons-material/WrapText';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';

import MainCard from '@dashboard/_components/MainCard';
import Notify from '@dashboard/_components/@extended/Notify';
import '@root/public/fonts/Inter/inter.css';
import ConsoleLogService from '../_service/ConsoleLogService';
import {
  ConsoleLogEntry,
  ConsoleStreamStatus,
} from '../_types/ConsoleLogModel';
import LogsLoading from '../logs/loading';

const MAX_CLIENT_ENTRIES = 2000;
const CONSOLE_FONT =
  "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

type LevelFilter = 'all' | 'Information' | 'Warning' | 'Error';

const LEVEL_META: Record<
  string,
  {tag: string; color: string; bg: string}
> = {
  Verbose: {
    tag: 'VRB',
    color: '#94A3B8',
    bg: 'rgba(148, 163, 184, 0.14)',
  },
  Debug: {
    tag: 'DBG',
    color: '#A78BFA',
    bg: 'rgba(167, 139, 250, 0.14)',
  },
  Information: {
    tag: 'INF',
    color: '#38BDF8',
    bg: 'rgba(56, 189, 248, 0.14)',
  },
  Warning: {
    tag: 'WRN',
    color: '#FBBF24',
    bg: 'rgba(251, 191, 36, 0.16)',
  },
  Error: {
    tag: 'ERR',
    color: '#F87171',
    bg: 'rgba(248, 113, 113, 0.18)',
  },
  Fatal: {
    tag: 'FTL',
    color: '#FB7185',
    bg: 'rgba(251, 113, 133, 0.24)',
  },
};

function formatTime(isoUtc: string): string {
  if (!isoUtc) return '--:--:--';
  const date = new Date(isoUtc);
  if (isNaN(date.getTime())) return '--:--:--';
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  const ms = String(date.getMilliseconds()).padStart(3, '0');
  return `${hh}:${mm}:${ss}.${ms}`;
}

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function HighlightedText({
  text,
  query,
}: {
  text: string;
  query: string;
}) {
  const trimmed = query.trim();
  if (!trimmed) return <>{text}</>;

  const regex = new RegExp(`(${escapeRegExp(trimmed)})`, 'gi');
  const parts = text.split(regex);
  const lowerQuery = trimmed.toLowerCase();

  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === lowerQuery ? (
          <Box
            component="mark"
            key={idx}
            sx={{
              bgcolor: 'rgba(180, 130, 50, 0.28)',
              color: '#D8BE82',
              px: 0.35,
              borderRadius: '3px',
              fontWeight: 500,
            }}>
            {part}
          </Box>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </>
  );
}

function mergeUniqueEntries(
  prev: ConsoleLogEntry[],
  incoming: ConsoleLogEntry[],
): ConsoleLogEntry[] {
  if (incoming.length === 0) return prev;
  const seen = new Set<number>(prev.map((item) => item.id));
  const merged = [...prev];
  for (const entry of incoming) {
    if (!seen.has(entry.id)) {
      seen.add(entry.id);
      merged.push(entry);
    }
  }
  if (merged.length > MAX_CLIENT_ENTRIES) {
    return merged.slice(merged.length - MAX_CLIENT_ENTRIES);
  }
  return merged;
}

export default function ConsoleLogsViewer() {
  const t = useTranslations('');
  const {data: session, status} = useSession();
  const jwt = session?.accessToken ?? '';
  const logService = useMemo(() => new ConsoleLogService(jwt), [jwt]);

  const [entries, setEntries] = useState<ConsoleLogEntry[]>([]);
  const [queuedCount, setQueuedCount] = useState<number>(0);
  const [initialLoading, setInitialLoading] = useState<boolean>(true);
  const [streamStatus, setStreamStatus] =
    useState<ConsoleStreamStatus>('connecting');
  const [search, setSearch] = useState<string>('');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const [paused, setPaused] = useState<boolean>(false);
  const [wrapLines, setWrapLines] = useState<boolean>(true);
  const [stickToBottom, setStickToBottom] = useState<boolean>(true);
  const [clearing, setClearing] = useState<boolean>(false);
  const [notify, setNotify] = useState<NotifyProps>({open: false});

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef<boolean>(false);
  const queuedBufferRef = useRef<ConsoleLogEntry[]>([]);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    if (status === 'loading') return;
    if (!jwt) {
      setInitialLoading(false);
      setStreamStatus('disconnected');
      return;
    }

    let firstBatchResolved = false;
    const finishInitial = () => {
      if (!firstBatchResolved) {
        firstBatchResolved = true;
        setInitialLoading(false);
      }
    };

    const fallbackTimeout = setTimeout(finishInitial, 1500);

    const handle = logService.connectStream({
      onSnapshot: (snapshot) => {
        setEntries(snapshot.slice(-MAX_CLIENT_ENTRIES));
        queuedBufferRef.current = [];
        setQueuedCount(0);
        finishInitial();
      },
      onLogs: (incoming) => {
        finishInitial();
        if (pausedRef.current) {
          queuedBufferRef.current = mergeUniqueEntries(
            queuedBufferRef.current,
            incoming,
          );
          setQueuedCount(queuedBufferRef.current.length);
        } else {
          setEntries((prev) => mergeUniqueEntries(prev, incoming));
        }
      },
      onCleared: () => {
        queuedBufferRef.current = [];
        setQueuedCount(0);
        setEntries([]);
      },
      onStatusChange: (nextStatus) => {
        setStreamStatus(nextStatus);
        if (nextStatus === 'connected' || nextStatus === 'disconnected') {
          finishInitial();
        }
      },
    });

    return () => {
      clearTimeout(fallbackTimeout);
      handle.disconnect();
    };
  }, [status, jwt, logService]);

  const counts = useMemo(() => {
    let info = 0;
    let warn = 0;
    let err = 0;
    for (const item of entries) {
      if (item.level === 'Warning') warn += 1;
      else if (item.level === 'Error' || item.level === 'Fatal') err += 1;
      else info += 1;
    }
    return {info, warn, err};
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((entry) => {
      if (levelFilter === 'Information') {
        if (
          entry.level === 'Warning' ||
          entry.level === 'Error' ||
          entry.level === 'Fatal'
        ) {
          return false;
        }
      } else if (levelFilter === 'Warning') {
        if (entry.level !== 'Warning') return false;
      } else if (levelFilter === 'Error') {
        if (entry.level !== 'Error' && entry.level !== 'Fatal') return false;
      }

      if (!q) return true;
      return (
        entry.rawLine.toLowerCase().includes(q) ||
        entry.message.toLowerCase().includes(q) ||
        entry.level.toLowerCase().includes(q)
      );
    });
  }, [entries, levelFilter, search]);

  const scrollToBottom = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
    setStickToBottom(true);
  }, []);

  useEffect(() => {
    if (!paused && stickToBottom) {
      const el = viewportRef.current;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    }
  }, [filteredEntries, paused, stickToBottom]);

  const handleViewportScroll = () => {
    const el = viewportRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
    if (nearBottom !== stickToBottom) {
      setStickToBottom(nearBottom);
    }
  };

  const handleTogglePause = () => {
    if (paused) {
      const pending = queuedBufferRef.current;
      queuedBufferRef.current = [];
      setQueuedCount(0);
      if (pending.length > 0) {
        setEntries((prev) => mergeUniqueEntries(prev, pending));
      }
      setPaused(false);
    } else {
      setPaused(true);
    }
  };

  const handleClearConsole = async () => {
    setClearing(true);
    try {
      const res = await logService.clearConsoleLogs();
      if (res?.succeeded ?? true) {
        queuedBufferRef.current = [];
        setQueuedCount(0);
        setEntries([]);
        setNotify({
          open: true,
          description: t('pages.consoleLogs.clearSuccess'),
        });
      } else {
        setNotify({
          open: true,
          type: 'error',
          description: res?.message || t('pages.consoleLogs.clearError'),
        });
      }
    } catch (error: any) {
      setNotify({
        open: true,
        type: 'error',
        description: error?.message || t('pages.consoleLogs.clearError'),
      });
    } finally {
      setClearing(false);
    }
  };

  const handleCopyVisible = async () => {
    const content = filteredEntries
      .map(
        (entry) =>
          `[${formatTime(entry.timestampUtc)} ${
            LEVEL_META[entry.level]?.tag ?? 'INF'
          }] ${entry.message || entry.rawLine}`,
      )
      .join('\n');

    try {
      await navigator.clipboard.writeText(content);
      setNotify({
        open: true,
        description: t('pages.consoleLogs.copiedSuccess'),
      });
    } catch {
      setNotify({
        open: true,
        type: 'error',
        description: t('pages.consoleLogs.copyError'),
      });
    }
  };

  if (initialLoading || status === 'loading') {
    return <LogsLoading />;
  }

  const statusIndicator = (() => {
    if (paused) {
      return {
        dot: '#FBBF24',
        label: t('pages.consoleLogs.status.paused'),
      };
    }
    switch (streamStatus) {
      case 'connected':
        return {
          dot: '#22C55E',
          label: t('pages.consoleLogs.status.connected'),
        };
      case 'polling':
        return {
          dot: '#38BDF8',
          label: t('pages.consoleLogs.status.polling'),
        };
      case 'reconnecting':
      case 'connecting':
        return {
          dot: '#FBBF24',
          label: t('pages.consoleLogs.status.connecting'),
        };
      default:
        return {
          dot: '#EF4444',
          label: t('pages.consoleLogs.status.disconnected'),
        };
    }
  })();

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />

      <MainCard>
        <Grid
          container
          spacing={2}
          sx={{alignItems: 'center', justifyContent: 'space-between', mb: 2}}>
          <Grid size={{xs: 12, md: 5}}>
            <TextField
              fullWidth
              size="small"
              placeholder={t('pages.consoleLogs.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: search ? (
                    <InputAdornment position="end">
                      <Stack
                        direction="row"
                        spacing={0.5}
                        sx={{alignItems: 'center'}}>
                        <Typography
                          variant="caption"
                          sx={{
                            color: 'text.secondary',
                            fontVariantNumeric: 'tabular-nums',
                          }}>
                          {filteredEntries.length}
                        </Typography>
                        <IconButton
                          size="small"
                          aria-label={t('pages.consoleLogs.clearSearch')}
                          onClick={() => setSearch('')}>
                          <ClearIcon fontSize="small" />
                        </IconButton>
                      </Stack>
                    </InputAdornment>
                  ) : undefined,
                },
              }}
            />
          </Grid>

          <Grid size={{xs: 12, md: 7}}>
            <Stack
              direction="row"
              spacing={1}
              sx={{
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: {xs: 'flex-start', md: 'flex-end'},
                gap: 0.75,
              }}>
              <Chip
                size="small"
                clickable
                color={levelFilter === 'all' ? 'primary' : 'default'}
                variant={levelFilter === 'all' ? 'filled' : 'outlined'}
                label={`${t('pages.consoleLogs.levels.all')} (${entries.length})`}
                onClick={() => setLevelFilter('all')}
              />
              <Chip
                size="small"
                clickable
                color={levelFilter === 'Information' ? 'info' : 'default'}
                variant={levelFilter === 'Information' ? 'filled' : 'outlined'}
                label={`INF (${counts.info})`}
                onClick={() =>
                  setLevelFilter((prev) =>
                    prev === 'Information' ? 'all' : 'Information',
                  )
                }
              />
              <Chip
                size="small"
                clickable
                color={levelFilter === 'Warning' ? 'warning' : 'default'}
                variant={levelFilter === 'Warning' ? 'filled' : 'outlined'}
                label={`WRN (${counts.warn})`}
                onClick={() =>
                  setLevelFilter((prev) =>
                    prev === 'Warning' ? 'all' : 'Warning',
                  )
                }
              />
              <Chip
                size="small"
                clickable
                color={levelFilter === 'Error' ? 'error' : 'default'}
                variant={levelFilter === 'Error' ? 'filled' : 'outlined'}
                label={`ERR (${counts.err})`}
                onClick={() =>
                  setLevelFilter((prev) =>
                    prev === 'Error' ? 'all' : 'Error',
                  )
                }
              />

              <Button
                size="small"
                variant={paused ? 'contained' : 'outlined'}
                color={paused ? 'warning' : 'primary'}
                startIcon={paused ? <PlayArrowIcon /> : <PauseIcon />}
                onClick={handleTogglePause}>
                {paused
                  ? queuedCount > 0
                    ? `${t('pages.consoleLogs.resume')} (+${queuedCount})`
                    : t('pages.consoleLogs.resume')
                  : t('pages.consoleLogs.pause')}
              </Button>

              <Tooltip title={t('pages.consoleLogs.wrapLines')} arrow>
                <IconButton
                  size="small"
                  color={wrapLines ? 'primary' : 'default'}
                  onClick={() => setWrapLines((prev) => !prev)}>
                  <WrapTextIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Tooltip title={t('pages.consoleLogs.copy')} arrow>
                <span>
                  <IconButton
                    size="small"
                    disabled={filteredEntries.length === 0}
                    onClick={handleCopyVisible}>
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>

              <Tooltip title={t('pages.consoleLogs.clear')} arrow>
                <span>
                  <IconButton
                    size="small"
                    color="error"
                    disabled={clearing || entries.length === 0}
                    onClick={handleClearConsole}>
                    <DeleteSweepIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          </Grid>
        </Grid>

        <Box
          dir="ltr"
          style={{
            direction: 'ltr',
            textAlign: 'left',
            unicodeBidi: 'isolate',
          }}
          sx={{
            position: 'relative',
            borderRadius: 2,
            overflow: 'hidden',
            bgcolor: '#0F172A',
            border: '1px solid #1E293B',
          }}>
          {/* Console header bar */}
          <Box
            dir="ltr"
            style={{direction: 'ltr', textAlign: 'left'}}
            sx={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              px: 2,
              py: 1,
              bgcolor: '#1E293B',
              borderBottom: '1px solid rgba(148, 163, 184, 0.14)',
            }}>
            <Box
              style={{direction: 'ltr', textAlign: 'left'}}
              sx={{display: 'flex', alignItems: 'center', gap: 1}}>
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: statusIndicator.dot,
                  boxShadow:
                    streamStatus === 'connected' && !paused
                      ? '0 0 0 3px rgba(34, 197, 94, 0.22)'
                      : 'none',
                }}
              />
              <Typography
                variant="caption"
                style={{direction: 'ltr', textAlign: 'left'}}
                sx={{
                  color: '#CBD5E1',
                  fontFamily: CONSOLE_FONT,
                  fontWeight: 500,
                }}>
                {statusIndicator.label}
              </Typography>
            </Box>

            <Typography
              variant="caption"
              style={{direction: 'ltr', textAlign: 'left'}}
              sx={{
                color: '#94A3B8',
                fontFamily: CONSOLE_FONT,
                fontVariantNumeric: 'tabular-nums',
              }}>
              {filteredEntries.length} / {entries.length} lines
            </Typography>
          </Box>

          {/* Console scroll viewport */}
          <Box
            ref={viewportRef}
            dir="ltr"
            onScroll={handleViewportScroll}
            style={{
              direction: 'ltr',
              textAlign: 'left',
              unicodeBidi: 'isolate',
            }}
            sx={{
              height: {xs: '62vh', md: '68vh'},
              minHeight: 380,
              overflowY: 'auto',
              overflowX: wrapLines ? 'hidden' : 'auto',
              py: 1,
              fontFamily: CONSOLE_FONT,
              fontSize: '14px',
              fontWeight: 400,
              letterSpacing: '-0.01em',
              lineHeight: 1.7,
              color: '#94A3B8',
              WebkitFontSmoothing: 'antialiased',
              MozOsxFontSmoothing: 'grayscale',
              '&::-webkit-scrollbar': {
                width: 8,
                height: 8,
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: '#293548',
                borderRadius: 4,
              },
            }}>
            {filteredEntries.length === 0 ? (
              <Box
                style={{direction: 'ltr', textAlign: 'left'}}
                sx={{
                  height: '100%',
                  minHeight: 300,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  px: 3,
                }}>
                <Typography
                  variant="body2"
                  style={{direction: 'ltr', textAlign: 'left'}}
                  sx={{color: '#5B6B82', fontFamily: CONSOLE_FONT}}>
                  {entries.length === 0
                    ? t('pages.consoleLogs.emptyStream')
                    : t('pages.consoleLogs.noSearchMatches')}
                </Typography>
              </Box>
            ) : (
              filteredEntries.map((entry) => {
                const meta =
                  LEVEL_META[entry.level] ?? LEVEL_META.Information;
                const isError =
                  entry.level === 'Error' || entry.level === 'Fatal';
                const displayBody = entry.message || entry.rawLine;

                return (
                  <Box
                    key={entry.id}
                    dir="ltr"
                    style={{
                      direction: 'ltr',
                      textAlign: 'left',
                      unicodeBidi: 'isolate',
                    }}
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      alignItems: 'flex-start',
                      gap: 1.25,
                      px: 2,
                      py: 0.35,
                      bgcolor: isError
                        ? 'rgba(201, 115, 115, 0.04)'
                        : 'transparent',
                      '&:hover': {
                        bgcolor: isError
                          ? 'rgba(201, 115, 115, 0.08)'
                          : 'rgba(148, 163, 184, 0.05)',
                      },
                    }}>
                    <Box
                      component="span"
                      style={{direction: 'ltr', textAlign: 'left'}}
                      sx={{
                        flexShrink: 0,
                        color: '#94A3B8',
                        fontVariantNumeric: 'tabular-nums',
                        userSelect: 'none',
                      }}>
                      {formatTime(entry.timestampUtc)}
                    </Box>

                    <Box
                      component="span"
                      style={{direction: 'ltr', textAlign: 'center'}}
                      sx={{
                        flexShrink: 0,
                        minWidth: 36,
                        px: 0.65,
                        borderRadius: '4px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        lineHeight: 1.55,
                        mt: '2px',
                        color: meta.color,
                        bgcolor: meta.bg,
                        userSelect: 'none',
                      }}>
                      {meta.tag}
                    </Box>

                    <Box
                      component="span"
                      dir="ltr"
                      style={{
                        direction: 'ltr',
                        textAlign: 'left',
                        unicodeBidi: 'isolate',
                      }}
                      sx={{
                        flex: 1,
                        minWidth: 0,
                        color: '#94A3B8',
                        whiteSpace: wrapLines ? 'pre-wrap' : 'pre',
                        wordBreak: wrapLines ? 'break-word' : 'normal',
                      }}>
                      <HighlightedText text={displayBody} query={search} />
                    </Box>
                  </Box>
                );
              })
            )}
          </Box>

          {!stickToBottom && filteredEntries.length > 0 && (
            <Button
              size="small"
              variant="contained"
              color="primary"
              startIcon={<ArrowDownwardIcon fontSize="small" />}
              onClick={scrollToBottom}
              style={{
                right: 16,
                left: 'auto',
                direction: 'ltr',
              }}
              sx={{
                position: 'absolute',
                bottom: 14,
                boxShadow: 4,
                textTransform: 'none',
              }}>
              {t('pages.consoleLogs.followLive')}
            </Button>
          )}
        </Box>
      </MainCard>
    </>
  );
}
