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
  Divider
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useTranslations } from 'next-intl';
import ArticlesService from '../../_service/ArticlesService';

export interface SeoAppliedFields {
  metaTitle: boolean;
  metaDescription: boolean;
  metaKeywords: boolean;
}

interface Props {
  subject?: string;
  body?: string;
  tags?: string[];
  topics?: string[];
  articleService: ArticlesService;
  onSeoGenerated: (
    seo: { metaTitle: string; metaDescription: string; metaKeywords: string },
    appliedFields: SeoAppliedFields
  ) => void;
  onError: (message: string) => void;
  onSuccess?: (message: string) => void;
}

interface GeneratedSeo {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  suggestions?: string[];
}

export default function AiArticleSeoDialog({
  subject = '',
  body = '',
  tags = [],
  topics = [],
  articleService,
  onSeoGenerated,
  onError,
  onSuccess
}: Props) {
  const t = useTranslations('fields.article.ai.seo');
  const tCommon = useTranslations('fields.article.ai.common');
  const [open, setOpen] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState<'fa' | 'en'>('fa');
  const [loading, setLoading] = useState(false);

  // Field selection toggles
  const [applyTitle, setApplyTitle] = useState(true);
  const [applyDesc, setApplyDesc] = useState(true);
  const [applyKeywords, setApplyKeywords] = useState(true);

  // Result state
  const [generatedResult, setGeneratedResult] = useState<GeneratedSeo | null>(null);

  const handleOpen = () => {
    setOpen(true);
    setGeneratedResult(null);
  };

  const handleClose = () => {
    if (!loading) {
      setOpen(false);
      setGeneratedResult(null);
    }
  };

  const handleGenerate = async () => {
    if (!subject?.trim()) {
      onError(t('subjectRequiredError'));
      return;
    }

    setLoading(true);
    try {
      const response = await articleService.generateArticleSeo({
        subject: subject.trim(),
        body: body?.trim(),
        tags,
        topics,
        targetLanguage
      });

      if (!response.succeeded || !response.data) {
        onError(response.message || t('fetchError'));
        return;
      }

      setGeneratedResult(response.data);
    } catch (err: any) {
      onError(err.message || t('unexpectedError'));
    } finally {
      setLoading(false);
    }
  };

  const handleApply = () => {
    if (!generatedResult) return;

    onSeoGenerated(
      {
        metaTitle: generatedResult.metaTitle,
        metaDescription: generatedResult.metaDescription,
        metaKeywords: generatedResult.metaKeywords
      },
      {
        metaTitle: applyTitle,
        metaDescription: applyDesc,
        metaKeywords: applyKeywords
      }
    );

    if (onSuccess) {
      onSuccess(t('successNotify'));
    }

    setOpen(false);
    setGeneratedResult(null);
  };

  return (
    <>
      <Button
        variant="text"
        startIcon={
          <AutoAwesomeIcon
            sx={{
              fontSize: 18,
              color: (theme) => (theme.palette.mode === 'dark' ? '#A5B4FC' : '#4F46E5')
            }}
          />
        }
        onClick={handleOpen}
        sx={{
          borderRadius: 2,
          fontWeight: 600,
          padding: '5px 18px',
          borderWidth: 1.5,
          borderStyle: 'solid',
          borderColor: (theme) => (theme.palette.mode === 'dark' ? '#6366F1' : '#6366F1'),
          color: (theme) => (theme.palette.mode === 'dark' ? '#C7D2FE' : '#4338CA'),
          backgroundColor: (theme) =>
            theme.palette.mode === 'dark' ? 'rgba(99, 102, 241, 0.12)' : 'rgba(99, 102, 241, 0.08)',
          '&:hover': {
            borderWidth: 1.5,
            borderColor: (theme) => (theme.palette.mode === 'dark' ? '#818CF8' : '#3730A3'),
            backgroundColor: (theme) =>
              theme.palette.mode === 'dark' ? 'rgba(99, 102, 241, 0.22)' : 'rgba(99, 102, 241, 0.15)'
          }
        }}
      >
        {t('button')}
      </Button>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
          <Stack direction="row" spacing={1.2} sx={{ alignItems: 'center' }}>
            <AutoAwesomeIcon sx={{ color: (theme) => (theme.palette.mode === 'dark' ? '#A5B4FC' : '#4F46E5') }} />
            <Typography variant="h6" component="span" sx={{ fontWeight: 'bold' }}>
              {t('dialogTitle')}
            </Typography>
          </Stack>
          {generatedResult && (
            <Chip
              icon={<CheckCircleIcon />}
              label={t('generatedBadge')}
              color="success"
              size="small"
              variant="outlined"
            />
          )}
        </DialogTitle>

        <DialogContent dividers>
          {!generatedResult ? (
            <Stack spacing={2.5} sx={{ mt: 1 }}>
              <Alert severity="info" sx={{ '& .MuiAlert-message': { fontSize: '0.85rem', lineHeight: 1.6 } }}>
                {t('alertInfo')}
              </Alert>

              <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
                <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                  {t('analysisBasis')}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                  {t('subjectLabel')}{' '}
                  {subject?.trim() ? subject : <Typography component="span" color="error.main">{t('noSubjectEntered')}</Typography>}
                </Typography>
                {tags && tags.length > 0 && (
                  <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap', gap: 0.5, mt: 1 }}>
                    {tags.map((tag, i) => (
                      <Chip key={i} label={`#${tag}`} size="small" variant="outlined" />
                    ))}
                  </Stack>
                )}
              </Paper>

              <FormControl fullWidth size="small">
                <InputLabel id="article-seo-lang-select-label">{t('langSelectLabel')}</InputLabel>
                <Select
                  labelId="article-seo-lang-select-label"
                  label={t('langSelectLabel')}
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value as 'fa' | 'en')}
                  disabled={loading}
                >
                  <MenuItem value="fa">{t('langPersianSeo')}</MenuItem>
                  <MenuItem value="en">{tCommon('langEnglish')}</MenuItem>
                </Select>
              </FormControl>

              {loading && (
                <Stack direction="row" spacing={2} sx={{ py: 2, alignItems: 'center', justifyContent: 'center' }}>
                  <CircularProgress size={28} sx={{ color: (theme) => (theme.palette.mode === 'dark' ? '#A5B4FC' : '#4F46E5') }} />
                  <Typography variant="body2" color="text.secondary">
                    {t('analyzing')}
                  </Typography>
                </Stack>
              )}
            </Stack>
          ) : (
            <Stack spacing={2} sx={{ mt: 1 }}>
              {applyTitle && (
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                    <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary' }}>
                      {t('metaTitleLabel')}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 600,
                        color: generatedResult.metaTitle.length <= 60 ? 'success.main' : 'warning.main'
                      }}
                    >
                      {t('metaTitleChars', { count: generatedResult.metaTitle.length })}
                    </Typography>
                  </Box>
                  <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.default', borderRadius: 1.5 }}>
                    <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                      {generatedResult.metaTitle || '-'}
                    </Typography>
                  </Paper>
                </Box>
              )}

              {applyDesc && (
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                    <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary' }}>
                      {t('metaDescriptionLabel')}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 600,
                        color:
                          generatedResult.metaDescription.length >= 120 && generatedResult.metaDescription.length <= 165
                            ? 'success.main'
                            : 'text.secondary'
                      }}
                    >
                      {t('metaDescriptionChars', { count: generatedResult.metaDescription.length })}
                    </Typography>
                  </Box>
                  <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.default', borderRadius: 1.5 }}>
                    <Typography variant="body2" sx={{ lineHeight: 1.7 }}>
                      {generatedResult.metaDescription || '-'}
                    </Typography>
                  </Paper>
                </Box>
              )}

              {applyKeywords && (
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                    {t('metaKeywordsLabel')}
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.default', borderRadius: 1.5 }}>
                    <Stack direction="row" spacing={0.75} sx={{ flexWrap: 'wrap', gap: 0.75 }}>
                      {generatedResult.metaKeywords
                        ? generatedResult.metaKeywords
                            .split(',')
                            .map((k) => k.trim())
                            .filter(Boolean)
                            .map((keyword, i) => (
                              <Chip key={i} label={keyword} size="small" variant="outlined" color="primary" />
                            ))
                        : '-'}
                    </Stack>
                  </Paper>
                </Box>
              )}

              {generatedResult.suggestions && generatedResult.suggestions.length > 0 && (
                <Alert severity="success" sx={{ '& .MuiAlert-message': { fontSize: '0.8rem', lineHeight: 1.6 } }}>
                  <Typography variant="caption" sx={{ fontWeight: 'bold', display: 'block', mb: 0.5 }}>
                    نکات بهینه‌سازی:
                  </Typography>
                  {generatedResult.suggestions.map((s, idx) => (
                    <Typography key={idx} variant="caption" sx={{ display: 'block' }}>
                      • {s}
                    </Typography>
                  ))}
                </Alert>
              )}

              <Divider sx={{ my: 1 }} />

              <Box>
                <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                  {t('fieldsToApply')}
                </Typography>
                <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap' }}>
                  <FormControlLabel
                    control={<Checkbox checked={applyTitle} onChange={(e) => setApplyTitle(e.target.checked)} size="small" color="primary" />}
                    label={<Typography variant="body2">{t('titleCheckbox')}</Typography>}
                  />
                  <FormControlLabel
                    control={<Checkbox checked={applyDesc} onChange={(e) => setApplyDesc(e.target.checked)} size="small" color="primary" />}
                    label={<Typography variant="body2">{t('descCheckbox')}</Typography>}
                  />
                  <FormControlLabel
                    control={<Checkbox checked={applyKeywords} onChange={(e) => setApplyKeywords(e.target.checked)} size="small" color="primary" />}
                    label={<Typography variant="body2">{t('keywordsCheckbox')}</Typography>}
                  />
                </Stack>
              </Box>
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={handleClose} disabled={loading} color="inherit">
            {tCommon('cancel')}
          </Button>
          {!generatedResult ? (
            <Button
              onClick={handleGenerate}
              disabled={loading || !subject?.trim()}
              variant="contained"
              startIcon={<AutoAwesomeIcon />}
              sx={{
                borderRadius: 1.5,
                fontWeight: 'bold',
                background: (theme) =>
                  theme.palette.mode === 'dark'
                    ? 'linear-gradient(135deg, #6366F1 0%, #4338CA 100%)'
                    : 'linear-gradient(135deg, #4F46E5 0%, #3730A3 100%)'
              }}
            >
              {t('button')}
            </Button>
          ) : (
            <Button
              onClick={handleApply}
              disabled={loading || (!applyTitle && !applyDesc && !applyKeywords)}
              variant="contained"
              color="primary"
              startIcon={<CheckCircleIcon />}
              sx={{
                borderRadius: 1.5,
                fontWeight: 'bold'
              }}
            >
              {t('applyButton')}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
}
