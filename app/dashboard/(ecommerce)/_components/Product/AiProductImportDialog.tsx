'use client';
import React, { useState } from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  Typography,
  Stack,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Box,
  Tabs,
  Tab,
  Checkbox,
  FormControlLabel,
  Chip,
  Paper,
  Divider,
  Grid
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import LinkIcon from '@mui/icons-material/Link';
import DescriptionIcon from '@mui/icons-material/Description';
import SearchIcon from '@mui/icons-material/Search';
import BadgeIcon from '@mui/icons-material/Badge';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useTranslations } from 'next-intl';
import ProductModel from '../../_types/Product/ProductModel';
import ProductsService from '../../_service/ProductService';

export interface AppliedFieldsConfig {
  name: boolean;
  sku: boolean;
  slug: boolean;
  summary: boolean;
  description: boolean;
  seo: boolean;
}

interface Props {
  productService: ProductsService;
  onProductExtracted: (
    extracted: ProductModel,
    statusMessage?: string,
    appliedFields?: AppliedFieldsConfig
  ) => void;
  onError: (message: string) => void;
}

export default function AiProductImportDialog({ productService, onProductExtracted, onError }: Props) {
  const t = useTranslations('fields.product.ai');
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState('');
  const [targetLanguage, setTargetLanguage] = useState<'fa' | 'en'>('fa');
  const [loading, setLoading] = useState(false);

  // Field selection toggles (all enabled by default)
  const [applyName, setApplyName] = useState(true);
  const [applySku, setApplySku] = useState(true);
  const [applySlug, setApplySlug] = useState(true);
  const [applySummary, setApplySummary] = useState(true);
  const [applyDescription, setApplyDescription] = useState(true);
  const [applySeo, setApplySeo] = useState(true);

  // Preview state
  const [extractedResult, setExtractedResult] = useState<ProductModel | null>(null);
  const [previewTab, setPreviewTab] = useState(0);

  const handleOpen = () => {
    setOpen(true);
    setExtractedResult(null);
    setPreviewTab(0);
  };

  const handleClose = () => {
    if (!loading) {
      setOpen(false);
      setExtractedResult(null);
    }
  };

  const handleExtract = async () => {
    if (!url.trim()) return;

    setLoading(true);
    try {
      const response = await productService.extractProductFromUrl({
        url: url.trim(),
        targetLanguage,
        onlyContentAndSeo: true,
        autoDownloadImages: false
      });

      if (!response.succeeded || !response.data?.product) {
        onError(response.message || t('importFromUrl.fetchError'));
        return;
      }

      setExtractedResult(response.data.product);
      setPreviewTab(0);
    } catch (err: any) {
      onError(err.message || t('importFromUrl.unexpectedError'));
    } finally {
      setLoading(false);
    }
  };

  const handleApplyToForm = () => {
    if (!extractedResult) return;

    onProductExtracted(
      extractedResult,
      t('importFromUrl.successNotify'),
      {
        name: applyName,
        sku: applySku,
        slug: applySlug,
        summary: applySummary,
        description: applyDescription,
        seo: applySeo
      }
    );

    setOpen(false);
    setUrl('');
    setExtractedResult(null);
  };

  return (
    <>
      <Button
        variant="text"
        color="secondary"
        startIcon={<AutoAwesomeIcon sx={{ color: '#ec4899' }} />}
        onClick={handleOpen}
        sx={{
          borderRadius: 2,
          fontWeight: 600,
          borderWidth: 1.5,
          borderColor: '#ec4899',
          borderStyle : 'solid',
          padding : '5px 20px',
          color: '#ec4899',
          backgroundColor: 'rgba(236, 72, 153, 0.08)',
          '&:hover': {
            borderColor: '#db2777',
            backgroundColor: 'rgba(236, 72, 154, 0.15)'
          }
        }}
      >
        {t('importFromUrl.button')}
      </Button>

      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
          <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center' }}>
            <AutoAwesomeIcon sx={{ color: (theme) => theme.palette.mode === 'dark' ? '#A5B4FC' : '#4F46E5' }} />
            <Typography variant="h6" component="span" sx={{ fontWeight: 'bold' }}>
              {t('importFromUrl.dialogTitle')}
            </Typography>
          </Stack>
          {extractedResult && (
            <Chip
              icon={<CheckCircleIcon />}
              label={t('importFromUrl.readyBadge')}
              color="success"
              size="small"
              variant="outlined"
            />
          )}
        </DialogTitle>

        <DialogContent dividers>
          {!extractedResult ? (
            <Stack spacing={2.5} sx={{ mt: 1 }}>
              <Alert severity="info" sx={{ '& .MuiAlert-message': { fontSize: '0.875rem', lineHeight: 1.6 } }}>
                {t('importFromUrl.alertInfo')}
              </Alert>

              <TextField
                label={t('importFromUrl.urlLabel')}
                placeholder={t('importFromUrl.urlPlaceholder')}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                fullWidth
                autoFocus
                disabled={loading}
                slotProps={{
                  input: {
                    startAdornment: <LinkIcon sx={{ mr: 1, color: 'text.secondary' }} />
                  }
                }}
              />

              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ alignItems: 'center' }}>
                <FormControl fullWidth size="small">
                  <InputLabel id="lang-select-label">{t('common.outputLanguage')}</InputLabel>
                  <Select
                    labelId="lang-select-label"
                    label={t('common.outputLanguage')}
                    value={targetLanguage}
                    onChange={(e) => setTargetLanguage(e.target.value as 'fa' | 'en')}
                    disabled={loading}
                  >
                    <MenuItem value="fa">{t('common.langPersian')}</MenuItem>
                    <MenuItem value="en">{t('common.langEnglish')}</MenuItem>
                  </Select>
                </FormControl>
              </Stack>

              <Box sx={{ p: 2, bgcolor: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'grey.50', borderRadius: 2, border: 1, borderColor: 'divider' }}>
                <Typography variant="subtitle2" sx={{ mb: 1.5, fontWeight: 'bold', color: 'text.primary' }}>
                  {t('importFromUrl.fieldsCompletedTitle')}
                </Typography>
                <Grid container spacing={1}>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <FormControlLabel
                      control={<Checkbox checked={applyName} onChange={(e) => setApplyName(e.target.checked)} disabled={loading} color="primary" size="small" />}
                      label={<Typography variant="body2">{t('importFromUrl.applyName')}</Typography>}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <FormControlLabel
                      control={<Checkbox checked={applySku} onChange={(e) => setApplySku(e.target.checked)} disabled={loading} color="primary" size="small" />}
                      label={<Typography variant="body2">{t('importFromUrl.applySku')}</Typography>}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <FormControlLabel
                      control={<Checkbox checked={applySlug} onChange={(e) => setApplySlug(e.target.checked)} disabled={loading} color="primary" size="small" />}
                      label={<Typography variant="body2">{t('importFromUrl.applySlug')}</Typography>}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <FormControlLabel
                      control={<Checkbox checked={applySummary} onChange={(e) => setApplySummary(e.target.checked)} disabled={loading} color="primary" size="small" />}
                      label={<Typography variant="body2">{t('importFromUrl.applySummary')}</Typography>}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <FormControlLabel
                      control={<Checkbox checked={applyDescription} onChange={(e) => setApplyDescription(e.target.checked)} disabled={loading} color="primary" size="small" />}
                      label={<Typography variant="body2">{t('importFromUrl.applyDescription')}</Typography>}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 4 }}>
                    <FormControlLabel
                      control={<Checkbox checked={applySeo} onChange={(e) => setApplySeo(e.target.checked)} disabled={loading} color="primary" size="small" />}
                      label={<Typography variant="body2">{t('importFromUrl.applySeo')}</Typography>}
                    />
                  </Grid>
                </Grid>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                  {t('importFromUrl.fieldsNote')}
                </Typography>
              </Box>

              {loading && (
                <Stack direction="row" spacing={2} sx={{ py: 2, alignItems: 'center', justifyContent: 'center' }}>
                  <CircularProgress size={28} sx={{ color: (theme) => theme.palette.mode === 'dark' ? '#A5B4FC' : '#4F46E5' }} />
                  <Typography variant="body2" color="text.secondary">
                    {t('importFromUrl.extracting')}
                  </Typography>
                </Stack>
              )}
            </Stack>
          ) : (
            <Stack spacing={2} sx={{ mt: 1 }}>
              <Tabs
                value={previewTab}
                onChange={(_, val) => setPreviewTab(val)}
                variant="fullWidth"
                textColor="primary"
                indicatorColor="primary"
              >
                <Tab icon={<BadgeIcon />} iconPosition="start" label={t('importFromUrl.tabBasic')} />
                <Tab icon={<DescriptionIcon />} iconPosition="start" label={t('importFromUrl.tabDescription')} />
                <Tab icon={<SearchIcon />} iconPosition="start" label={t('importFromUrl.tabSeo')} />
              </Tabs>

              {/* Tab 0: Basic Info & Summary */}
              {previewTab === 0 && (
                <Stack spacing={2}>
                  {applyName && (
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        {t('importFromUrl.productName')}
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.default', borderRadius: 1.5 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {extractedResult.name || '-'}
                        </Typography>
                      </Paper>
                    </Box>
                  )}

                  <Grid container spacing={2}>
                    {applySku && (
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                          {t('importFromUrl.sku')}
                        </Typography>
                        <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.default', borderRadius: 1.5 }}>
                          <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                            {extractedResult.sku || '-'}
                          </Typography>
                        </Paper>
                      </Grid>
                    )}

                    {applySlug && (
                      <Grid size={{ xs: 12, sm: 6 }}>
                        <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                          {t('importFromUrl.slug')}
                        </Typography>
                        <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.default', borderRadius: 1.5 }}>
                          <Typography variant="body2" dir="ltr" sx={{ fontFamily: 'monospace', color: 'primary.main', fontWeight: 500 }}>
                            {extractedResult.slug || '-'}
                          </Typography>
                        </Paper>
                      </Grid>
                    )}
                  </Grid>

                  {applySummary && (
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        {t('importFromUrl.shortDescription')}
                      </Typography>
                      <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.default', borderRadius: 1.5 }}>
                        <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
                          {extractedResult.shortDescription || t('importFromUrl.noSummaryExtracted')}
                        </Typography>
                      </Paper>
                    </Box>
                  )}
                </Stack>
              )}

              {/* Tab 1: Full Description HTML */}
              {previewTab === 1 && (
                <Stack spacing={2}>
                  {applyDescription && (
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                        {t('importFromUrl.fullDescriptionHtml')}
                      </Typography>
                      <Paper
                        variant="outlined"
                        sx={{
                          p: 2,
                          maxHeight: 340,
                          overflowY: 'auto',
                          bgcolor: 'background.paper',
                          borderRadius: 1.5,
                          fontSize: '0.875rem',
                          lineHeight: 1.8,
                          '& h3': {
                            fontSize: '1rem',
                            fontWeight: 'bold',
                            mt: 1.5,
                            mb: 0.75,
                            color: (theme) => theme.palette.mode === 'dark' ? '#A5B4FC' : '#4F46E5'
                          },
                          '& ul': {
                            pr: 2.5,
                            my: 0.5
                          },
                          '& li': {
                            mb: 0.5
                          },
                          '& p': {
                            mb: 1
                          }
                        }}
                        dangerouslySetInnerHTML={{ __html: extractedResult.fullDescription || `<p>${t('importFromUrl.noDescriptionAvailable')}</p>` }}
                      />
                    </Box>
                  )}
                </Stack>
              )}

              {/* Tab 2: SEO Meta Tags */}
              {previewTab === 2 && (
                <Stack spacing={2}>
                  {applySeo && (
                    <>
                      <Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary' }}>
                            {t('importFromUrl.metaTitle')}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {t('importFromUrl.charsCount', { count: extractedResult.metaTitle?.length || 0 })}
                          </Typography>
                        </Box>
                        <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.default', borderRadius: 1.5 }}>
                          <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                            {extractedResult.metaTitle || '-'}
                          </Typography>
                        </Paper>
                      </Box>

                      <Box>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                          <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary' }}>
                            {t('importFromUrl.metaDescription')}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {t('importFromUrl.charsCount', { count: extractedResult.metaDescription?.length || 0 })}
                          </Typography>
                        </Box>
                        <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.default', borderRadius: 1.5 }}>
                          <Typography variant="body2" sx={{ lineHeight: 1.7 }}>
                            {extractedResult.metaDescription || '-'}
                          </Typography>
                        </Paper>
                      </Box>

                      <Box>
                        <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                          {t('importFromUrl.metaKeywords')}
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 0.5 }}>
                          {extractedResult.metaKeywords?.split(',').map((kw, i) => (
                            <Chip key={i} label={kw.trim()} size="small" variant="outlined" color="primary" />
                          ))}
                        </Box>
                      </Box>
                    </>
                  )}
                </Stack>
              )}

              <Divider sx={{ my: 1 }} />

              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {t('importFromUrl.fieldsAppliedNotice')}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 0.5 }}>
                  <FormControlLabel
                    control={<Checkbox size="small" checked={applyName} onChange={(e) => setApplyName(e.target.checked)} color="primary" />}
                    label={<Typography variant="caption">{t('importFromUrl.name')}</Typography>}
                  />
                  <FormControlLabel
                    control={<Checkbox size="small" checked={applySku} onChange={(e) => setApplySku(e.target.checked)} color="primary" />}
                    label={<Typography variant="caption">SKU</Typography>}
                  />
                  <FormControlLabel
                    control={<Checkbox size="small" checked={applySlug} onChange={(e) => setApplySlug(e.target.checked)} color="primary" />}
                    label={<Typography variant="caption">Slug</Typography>}
                  />
                  <FormControlLabel
                    control={<Checkbox size="small" checked={applySummary} onChange={(e) => setApplySummary(e.target.checked)} color="primary" />}
                    label={<Typography variant="caption">{t('importFromUrl.summary')}</Typography>}
                  />
                  <FormControlLabel
                    control={<Checkbox size="small" checked={applyDescription} onChange={(e) => setApplyDescription(e.target.checked)} color="primary" />}
                    label={<Typography variant="caption">{t('importFromUrl.description')}</Typography>}
                  />
                  <FormControlLabel
                    control={<Checkbox size="small" checked={applySeo} onChange={(e) => setApplySeo(e.target.checked)} color="primary" />}
                    label={<Typography variant="caption">{t('importFromUrl.seo')}</Typography>}
                  />
                </Box>
              </Box>
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2, justifyContent: 'space-between' }}>
          {extractedResult ? (
            <>
              <Button
                onClick={() => setExtractedResult(null)}
                color="inherit"
                startIcon={<ArrowBackIcon />}
                sx={{ borderRadius: 2 }}
              >
                {t('importFromUrl.changeUrlButton')}
              </Button>
              <Stack direction="row" spacing={1.5}>
                <Button onClick={handleClose} color="inherit" sx={{ borderRadius: 2 }}>
                  {t('common.cancel')}
                </Button>
                <Button
                  onClick={handleApplyToForm}
                  variant="contained"
                  color="primary"
                  startIcon={<CheckCircleIcon />}
                  sx={{ borderRadius: 2, fontWeight: 600, px: 2.5 }}
                >
                  {t('importFromUrl.applyButton')}
                </Button>
              </Stack>
            </>
          ) : (
            <>
              <Button onClick={handleClose} disabled={loading} color="inherit" sx={{ borderRadius: 2 }}>
                {t('common.cancel')}
              </Button>
              <Button
                onClick={handleExtract}
                variant="contained"
                disabled={!url.trim() || loading}
                startIcon={loading ? <CircularProgress size={16} sx={{ color: '#ffffff' }} /> : <AutoAwesomeIcon sx={{ color: '#ffffff' }} />}
                sx={{
                  borderRadius: 2,
                  fontWeight: 600,
                  color: '#ffffff !important',
                  background: (theme) => theme.palette.mode === 'dark'
                    ? 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)'
                    : 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
                  boxShadow: (theme) => theme.palette.mode === 'dark'
                    ? '0 2px 8px rgba(99, 102, 241, 0.35)'
                    : '0 2px 8px rgba(79, 70, 229, 0.25)',
                  '&:hover': {
                    background: (theme) => theme.palette.mode === 'dark'
                      ? 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)'
                      : 'linear-gradient(135deg, #4338CA 0%, #6D28D9 100%)'
                  },
                  '&.Mui-disabled': {
                    color: (theme) => theme.palette.text.disabled + ' !important',
                    background: (theme) => theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)',
                    boxShadow: 'none'
                  }
                }}
              >
                {t('importFromUrl.button')}
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
}
