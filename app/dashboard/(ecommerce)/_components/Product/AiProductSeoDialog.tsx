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
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { useTranslations } from 'next-intl';
import ProductModel from '../../_types/Product/ProductModel';
import ProductsService from '../../_service/ProductService';

export interface SeoAppliedFields {
  metaTitle: boolean;
  metaDescription: boolean;
  metaKeywords: boolean;
}

interface Props {
  product: ProductModel;
  productService: ProductsService;
  onSeoGenerated: (
    seo: { metaTitle: string; metaDescription: string; metaKeywords: string },
    appliedFields: SeoAppliedFields
  ) => void;
  onError: (message: string) => void;
}

interface GeneratedSeo {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  suggestions?: string[];
}

export default function AiProductSeoDialog({ product, productService, onSeoGenerated, onError }: Props) {
  const t = useTranslations('fields.product.ai');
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
    if (!product.name?.trim()) {
      onError(t('seo.nameRequiredError'));
      return;
    }

    setLoading(true);
    try {
      const response = await productService.generateProductSeo({
        name: product.name.trim(),
        shortDescription: product.shortDescription?.trim(),
        fullDescription: product.fullDescription?.trim(),
        categoryNames: product.categoryNames,
        targetLanguage
      });

      if (!response.succeeded || !response.data) {
        onError(response.message || t('seo.fetchError'));
        return;
      }

      setGeneratedResult(response.data);
    } catch (err: any) {
      onError(err.message || t('seo.unexpectedError'));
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
          padding : '5px 20px',
          borderWidth: 1.5,
          borderStyle : 'solid',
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
        {t('seo.button')}
      </Button>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
          <Stack direction="row" spacing={1.2} sx={{ alignItems: 'center' }}>
            <AutoAwesomeIcon sx={{ color: (theme) => (theme.palette.mode === 'dark' ? '#A5B4FC' : '#4F46E5') }} />
            <Typography variant="h6" component="span" sx={{ fontWeight: 'bold' }}>
              {t('seo.dialogTitle')}
            </Typography>
          </Stack>
          {generatedResult && (
            <Chip
              icon={<CheckCircleIcon />}
              label={t('seo.generatedBadge')}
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
                {t('seo.alertInfo')}
              </Alert>

              <Paper variant="outlined" sx={{ p: 2, bgcolor: 'background.default', borderRadius: 2 }}>
                <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                  {t('seo.analysisBasis')}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                  {t('seo.productNameLabel')}{' '}
                  {product.name?.trim() ? product.name : <Typography component="span" color="error.main">{t('seo.noNameEntered')}</Typography>}
                </Typography>
                {product.shortDescription?.trim() && (
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                    {t('seo.shortDescLabel')}{' '}
                    {product.shortDescription.length > 100 ? product.shortDescription.substring(0, 100) + '...' : product.shortDescription}
                  </Typography>
                )}
              </Paper>

              <FormControl fullWidth size="small">
                <InputLabel id="seo-lang-select-label">{t('seo.langSelectLabel')}</InputLabel>
                <Select
                  labelId="seo-lang-select-label"
                  label={t('seo.langSelectLabel')}
                  value={targetLanguage}
                  onChange={(e) => setTargetLanguage(e.target.value as 'fa' | 'en')}
                  disabled={loading}
                >
                  <MenuItem value="fa">{t('seo.langPersianSeo')}</MenuItem>
                  <MenuItem value="en">{t('common.langEnglish')}</MenuItem>
                </Select>
              </FormControl>

              {loading && (
                <Stack direction="row" spacing={2} sx={{ py: 2, alignItems: 'center', justifyContent: 'center' }}>
                  <CircularProgress size={28} sx={{ color: (theme) => (theme.palette.mode === 'dark' ? '#A5B4FC' : '#4F46E5') }} />
                  <Typography variant="body2" color="text.secondary">
                    {t('seo.analyzing')}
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
                      {t('seo.metaTitleLabel')}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 600,
                        color: generatedResult.metaTitle.length <= 60 ? 'success.main' : 'warning.main'
                      }}
                    >
                      {t('seo.metaTitleChars', { count: generatedResult.metaTitle.length })}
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
                      {t('seo.metaDescriptionLabel')}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        fontWeight: 600,
                        color: generatedResult.metaDescription.length <= 160 ? 'success.main' : 'warning.main'
                      }}
                    >
                      {t('seo.metaDescriptionChars', { count: generatedResult.metaDescription.length })}
                    </Typography>
                  </Box>
                  <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'background.default', borderRadius: 1.5 }}>
                    <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
                      {generatedResult.metaDescription || '-'}
                    </Typography>
                  </Paper>
                </Box>
              )}

              {applyKeywords && (
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 'bold', color: 'text.secondary', display: 'block', mb: 0.5 }}>
                    {t('seo.metaKeywordsLabel')}
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 0.5 }}>
                    {generatedResult.metaKeywords?.split(',').map((kw, i) => (
                      <Chip key={i} label={kw.trim()} size="small" variant="outlined" color="primary" />
                    ))}
                  </Box>
                </Box>
              )}

              {generatedResult.suggestions && generatedResult.suggestions.length > 0 && (
                <Alert severity="success" sx={{ mt: 1, '& .MuiAlert-message': { fontSize: '0.8rem' } }}>
                  {generatedResult.suggestions.join(' • ')}
                </Alert>
              )}

              <Divider sx={{ my: 1 }} />

              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="caption" color="text.secondary">
                  {t('seo.fieldsToApply')}
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <FormControlLabel
                    control={<Checkbox size="small" checked={applyTitle} onChange={(e) => setApplyTitle(e.target.checked)} color="primary" />}
                    label={<Typography variant="caption">{t('seo.titleCheckbox')}</Typography>}
                  />
                  <FormControlLabel
                    control={<Checkbox size="small" checked={applyDesc} onChange={(e) => setApplyDesc(e.target.checked)} color="primary" />}
                    label={<Typography variant="caption">{t('seo.descCheckbox')}</Typography>}
                  />
                  <FormControlLabel
                    control={<Checkbox size="small" checked={applyKeywords} onChange={(e) => setApplyKeywords(e.target.checked)} color="primary" />}
                    label={<Typography variant="caption">{t('seo.keywordsCheckbox')}</Typography>}
                  />
                </Box>
              </Box>
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2, justifyContent: 'space-between' }}>
          {generatedResult ? (
            <>
              <Button
                onClick={() => setGeneratedResult(null)}
                color="inherit"
                startIcon={<ArrowBackIcon />}
                sx={{ borderRadius: 2 }}
              >
                {t('common.regenerate')}
              </Button>
              <Stack direction="row" spacing={1.5}>
                <Button onClick={handleClose} color="inherit" sx={{ borderRadius: 2 }}>
                  {t('common.cancel')}
                </Button>
                <Button
                  onClick={handleApply}
                  variant="contained"
                  color="primary"
                  startIcon={<CheckCircleIcon />}
                  sx={{ borderRadius: 2, fontWeight: 600, px: 2.5 }}
                >
                  {t('seo.applyButton')}
                </Button>
              </Stack>
            </>
          ) : (
            <>
              <Button onClick={handleClose} disabled={loading} color="inherit" sx={{ borderRadius: 2 }}>
                {t('common.cancel')}
              </Button>
              <Button
                onClick={handleGenerate}
                variant="contained"
                disabled={!product.name?.trim() || loading}
                startIcon={
                  loading ? (
                    <CircularProgress size={16} sx={{ color: '#ffffff' }} />
                  ) : (
                    <AutoAwesomeIcon sx={{ color: '#ffffff' }} />
                  )
                }
                sx={{
                  borderRadius: 2,
                  fontWeight: 600,
                  color: '#ffffff !important',
                  background: (theme) =>
                    theme.palette.mode === 'dark'
                      ? 'linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)'
                      : 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)',
                  boxShadow: (theme) =>
                    theme.palette.mode === 'dark'
                      ? '0 2px 8px rgba(99, 102, 241, 0.35)'
                      : '0 2px 8px rgba(79, 70, 229, 0.25)',
                  '&:hover': {
                    background: (theme) =>
                      theme.palette.mode === 'dark'
                        ? 'linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)'
                        : 'linear-gradient(135deg, #4338CA 0%, #6D28D9 100%)'
                  },
                  '&.Mui-disabled': {
                    color: (theme) => theme.palette.text.disabled + ' !important',
                    background: (theme) =>
                      theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.12)',
                    boxShadow: 'none'
                  }
                }}
              >
                {t('seo.button')}
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </>
  );
}
