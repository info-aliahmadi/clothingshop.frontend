'use client';
import React, { useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Typography,
  Stack,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Box,
  Checkbox,
  FormControlLabel,
  Chip,
  Paper,
  Tabs,
  Tab,
  Tooltip
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RefreshIcon from '@mui/icons-material/Refresh';
import FormatAlignLeftIcon from '@mui/icons-material/FormatAlignLeft';
import HistoryIcon from '@mui/icons-material/History';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import { useTranslations } from 'next-intl';
import ArticlesService from '../../_service/ArticlesService';

function stripHtml(html: string): string {
  if (!html) return '';
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

interface Props {
  currentBody?: string;
  subject?: string;
  tags?: string[];
  topics?: string[];
  articleService: ArticlesService;
  onDescriptionFormatted: (
    formattedHtml: string,
    summary?: string,
    suggestedTags?: string[],
    applyTags?: boolean
  ) => void;
  onError: (message: string) => void;
  onSuccess?: (message: string) => void;
}

export default function AiFormatDescriptionDialog({
  currentBody = '',
  subject = '',
  tags = [],
  topics = [],
  articleService,
  onDescriptionFormatted,
  onError,
  onSuccess
}: Props) {
  const t = useTranslations('fields.article.ai');
  const [open, setOpen] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState<'fa' | 'en'>('fa');
  const [loading, setLoading] = useState(false);
  const [applyTags, setApplyTags] = useState(true);
  const [activeTab, setActiveTab] = useState(0);

  const [formattedResult, setFormattedResult] = useState<{
    formattedContent: string;
    summary?: string;
    suggestedTags?: string[];
  } | null>(null);

  const handleOpen = () => {
    const rawText = stripHtml(currentBody);
    if (!rawText || rawText.length < 5) {
      onError(t('formatDescription.emptyTextError'));
      return;
    }

    setOpen(true);
    setFormattedResult(null);
    setActiveTab(0);
    runFormat(rawText, targetLanguage);
  };

  const handleClose = () => {
    if (!loading) {
      setOpen(false);
      setFormattedResult(null);
    }
  };

  const runFormat = async (textToFormat: string, lang: 'fa' | 'en') => {
    setLoading(true);
    try {
      const response = await articleService.formatArticleContent({
        content: currentBody || textToFormat,
        subject: subject?.trim(),
        tags,
        topics,
        targetLanguage: lang
      });

      if (!response.succeeded || !response.data?.formattedContent) {
        onError(response.message || t('formatDescription.fetchError'));
        return;
      }

      setFormattedResult(response.data);
      setActiveTab(0);
    } catch (err: any) {
      onError(err.message || t('formatDescription.unexpectedError'));
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (!formattedResult?.formattedContent) return;

    onDescriptionFormatted(
      formattedResult.formattedContent,
      formattedResult.summary,
      formattedResult.suggestedTags,
      applyTags
    );

    if (onSuccess) {
      onSuccess(t('formatDescription.successNotify'));
    }

    setOpen(false);
    setFormattedResult(null);
  };

  const isContentEmpty = !stripHtml(currentBody);

  return (
    <>
      <Box sx={{ mt: 1.5, mb: 1, display: 'flex', alignItems: 'center', justifyContent: 'flex-start', flexWrap: 'wrap', gap: 1.5 }}>
        <Tooltip title={isContentEmpty ? t('formatDescription.tooltipEmpty') : t('formatDescription.tooltip')}>
          <span>
            <Button
              type="button"
              variant="text"
              color="primary"
              size="medium"
              startIcon={<AutoAwesomeIcon sx={{ color: (theme) => theme.palette.mode === 'dark' ? '#C084FC' : '#9333EA' }} />}
              onClick={handleOpen}
              disabled={isContentEmpty}
              sx={{
                borderRadius: 2,
                padding: '5px 20px',
                fontWeight: 600,
                textTransform: 'none',
                borderStyle: 'solid',
                borderWidth: 1.5,
                borderColor: (theme) => theme.palette.mode === 'dark' ? '#A855F7' : '#9333EA',
                color: (theme) => theme.palette.mode === 'dark' ? '#E9D5FF' : '#7E22CE',
                backgroundColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(168, 85, 247, 0.12)' : 'rgba(147, 51, 234, 0.06)',
                '&:hover': {
                  borderColor: (theme) => theme.palette.mode === 'dark' ? '#C084FC' : '#7E22CE',
                  backgroundColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(168, 85, 247, 0.2)' : 'rgba(147, 51, 234, 0.12)'
                }
              }}
            >
              {t('formatDescription.button')}
            </Button>
          </span>
        </Tooltip>
        <Typography variant="caption" color="text.secondary">
          {t('formatDescription.caption')}
        </Typography>
      </Box>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
          <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
            <AutoAwesomeIcon sx={{ color: (theme) => theme.palette.mode === 'dark' ? '#C084FC' : '#9333EA' }} />
            <Typography variant="h6" component="span" sx={{ fontWeight: 'bold' }}>
              {t('formatDescription.dialogTitle')}
            </Typography>
          </Stack>
          {formattedResult && (
            <Chip
              icon={<CheckCircleIcon />}
              label={t('formatDescription.readyBadge')}
              color="success"
              size="small"
              variant="outlined"
            />
          )}
        </DialogTitle>

        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ mt: 0.5 }}>
            <Alert severity="info" sx={{ '& .MuiAlert-message': { fontSize: '0.85rem', lineHeight: 1.6 } }}>
              {t('formatDescription.alertInfo')}
            </Alert>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
              <FormControl size="small" sx={{ minWidth: 220 }}>
                <InputLabel id="article-format-lang-label">{t('common.outputLanguage')}</InputLabel>
                <Select
                  labelId="article-format-lang-label"
                  label={t('common.outputLanguage')}
                  value={targetLanguage}
                  onChange={(e) => {
                    const newLang = e.target.value as 'fa' | 'en';
                    setTargetLanguage(newLang);
                    runFormat(stripHtml(currentBody), newLang);
                  }}
                  disabled={loading}
                >
                  <MenuItem value="fa">{t('common.langPersian')}</MenuItem>
                  <MenuItem value="en">{t('common.langEnglish')}</MenuItem>
                </Select>
              </FormControl>

              <Button
                variant="text"
                size="small"
                startIcon={<RefreshIcon />}
                onClick={() => runFormat(stripHtml(currentBody), targetLanguage)}
                disabled={loading}
              >
                {t('formatDescription.regenerateButton')}
              </Button>
            </Stack>

            {loading && (
              <Stack direction="row" spacing={2} sx={{ py: 4, alignItems: 'center', justifyContent: 'center' }}>
                <CircularProgress size={30} sx={{ color: (theme) => theme.palette.mode === 'dark' ? '#C084FC' : '#9333EA' }} />
                <Typography variant="body2" color="text.secondary">
                  {t('formatDescription.loading')}
                </Typography>
              </Stack>
            )}

            {!loading && formattedResult && (
              <Stack spacing={2}>
                <Tabs
                  value={activeTab}
                  onChange={(_, val) => setActiveTab(val)}
                  variant="fullWidth"
                  textColor="primary"
                  indicatorColor="primary"
                >
                  <Tab icon={<FormatAlignLeftIcon />} iconPosition="start" label={t('formatDescription.tabFormatted')} />
                  <Tab icon={<HistoryIcon />} iconPosition="start" label={t('formatDescription.tabOriginal')} />
                </Tabs>

                {activeTab === 0 && (
                  <Box>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2.5,
                        maxHeight: 400,
                        overflowY: 'auto',
                        bgcolor: 'background.paper',
                        borderRadius: 1.5,
                        fontSize: '0.875rem',
                        lineHeight: 1.9,
                        '& h2, & h3': {
                          fontSize: '1.1rem',
                          fontWeight: 'bold',
                          mt: 2.5,
                          mb: 1,
                          color: (theme) => theme.palette.mode === 'dark' ? '#C084FC' : '#7E22CE'
                        },
                        '& h4': {
                          fontSize: '0.98rem',
                          fontWeight: 700,
                          mt: 1.5,
                          mb: 0.75
                        },
                        '& ul': {
                          pr: 2.5,
                          my: 1
                        },
                        '& li': {
                          mb: 0.6
                        },
                        '& p': {
                          mb: 1.2
                        },
                        '& blockquote': {
                          borderRight: '4px solid',
                          borderColor: (theme) => theme.palette.mode === 'dark' ? '#A855F7' : '#9333EA',
                          m: 0,
                          pr: 2,
                          py: 0.5,
                          fontStyle: 'italic',
                          color: 'text.secondary'
                        },
                        '& strong': {
                          fontWeight: 700
                        }
                      }}
                      dangerouslySetInnerHTML={{ __html: formattedResult.formattedContent }}
                    />

                    {formattedResult.summary && (
                      <Box sx={{ mt: 2, p: 1.5, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.03)' : 'grey.50', borderRadius: 1.5, border: 1, borderColor: 'divider' }}>
                        <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                          {t('formatDescription.summaryLabel')}
                        </Typography>
                        <Typography variant="body2" sx={{ lineHeight: 1.7 }}>
                          «{formattedResult.summary}»
                        </Typography>
                      </Box>
                    )}

                    {formattedResult.suggestedTags && formattedResult.suggestedTags.length > 0 && (
                      <Box sx={{ mt: 2, p: 1.5, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(168, 85, 247, 0.08)' : 'rgba(147, 51, 234, 0.04)', borderRadius: 1.5, border: 1, borderColor: (theme) => theme.palette.mode === 'dark' ? 'rgba(168, 85, 247, 0.3)' : 'rgba(147, 51, 234, 0.2)' }}>
                        <FormControlLabel
                          control={
                            <Checkbox
                              checked={applyTags}
                              onChange={(e) => setApplyTags(e.target.checked)}
                              color="primary"
                              size="small"
                            />
                          }
                          label={
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {t('formatDescription.updateTagsLabel')}
                            </Typography>
                          }
                        />
                        <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', gap: 0.75, mt: 1, pl: 4 }}>
                          {formattedResult.suggestedTags.map((tag, idx) => (
                            <Chip
                              key={idx}
                              icon={<LocalOfferIcon sx={{ fontSize: '0.85rem !important' }} />}
                              label={tag}
                              size="small"
                              variant="outlined"
                              color="secondary"
                            />
                          ))}
                        </Stack>
                      </Box>
                    )}
                  </Box>
                )}

                {activeTab === 1 && (
                  <Box>
                    <Paper
                      variant="outlined"
                      sx={{
                        p: 2.5,
                        maxHeight: 400,
                        overflowY: 'auto',
                        bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.02)' : 'grey.50',
                        borderRadius: 1.5,
                        fontSize: '0.875rem',
                        lineHeight: 1.8
                      }}
                      dangerouslySetInnerHTML={{ __html: currentBody || `<p>${t('formatDescription.noOriginalText')}</p>` }}
                    />
                  </Box>
                )}
              </Stack>
            )}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleClose} disabled={loading} color="inherit">
            {t('common.cancel')}
          </Button>
          <Button
            onClick={handleApply}
            disabled={loading || !formattedResult}
            variant="contained"
            color="primary"
            startIcon={<CheckCircleIcon />}
            sx={{
              borderRadius: 1.5,
              fontWeight: 'bold',
              background: (theme) => theme.palette.mode === 'dark'
                ? 'linear-gradient(135deg, #A855F7 0%, #7E22CE 100%)'
                : 'linear-gradient(135deg, #9333EA 0%, #6B21A8 100%)',
              '&:hover': {
                background: (theme) => theme.palette.mode === 'dark'
                  ? 'linear-gradient(135deg, #9333EA 0%, #6B21A8 100%)'
                  : 'linear-gradient(135deg, #7E22CE 0%, #581C87 100%)'
              }
            }}
          >
            {t('formatDescription.applyButton')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
