'use client';
import React, { useMemo } from 'react';
import { Box, FormHelperText, Grid, InputLabel, Stack, TextField, Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';
import SelectTag from '@dashboard/(cms)/_components/Tag/SelectTag';
import ProductModel from '../../_types/Product/ProductModel';
import ProductsService from '../../_service/ProductService';
import AiProductSeoDialog from './AiProductSeoDialog';

function keywordsToList(metaKeywords?: string | null): string[] {
  if (!metaKeywords?.trim()) return [];
  return metaKeywords
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
}

export default function ProductSEO({
  values,
  setFieldValue,
  handleBlur,
  handleChange,
  errors,
  productService,
  setNotify
}: Readonly<{
  operation: 'add' | 'edit';
  values: ProductModel;
  setFieldValue: (field: string, value: any) => void;
  handleBlur: (event: React.FocusEvent<HTMLInputElement>) => void;
  handleChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  errors: any;
  productService?: ProductsService;
  setNotify?: (notify: any) => void;
}>) {
  const t = useTranslations('');
  const fieldsName = 'fields.product.';
  const { data: session } = useSession();

  const service = useMemo(() => {
    return productService ?? new ProductsService(session?.accessToken ?? '');
  }, [productService, session?.accessToken]);

  return (
    <Grid container columnSpacing={3}>
      <Grid
        container
        spacing={3}
        size={{ xs: 12, sm: 12, md: 12, lg: 8, xl: 8 }}
      >
        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1.5,
              pb: 2,
              mb: 1,
              borderBottom: 1,
              borderColor: 'divider'
            }}
          >
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                {t(fieldsName + 'tabs.seo')}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {t('fields.product.ai.seo.sectionSubtitle')}
              </Typography>
            </Box>

            <AiProductSeoDialog
              product={values}
              productService={service}
              onSeoGenerated={(seo, appliedFields) => {
                if (appliedFields.metaTitle) {
                  setFieldValue('metaTitle', seo.metaTitle);
                }
                if (appliedFields.metaDescription) {
                  setFieldValue('metaDescription', seo.metaDescription);
                }
                if (appliedFields.metaKeywords) {
                  setFieldValue('metaKeywords', seo.metaKeywords);
                }
                if (setNotify) {
                  setNotify({
                    open: true,
                    type: 'success',
                    description: t('fields.product.ai.seo.successNotify')
                  });
                }
              }}
              onError={(msg) => {
                if (setNotify) {
                  setNotify({
                    open: true,
                    type: 'error',
                    description: msg
                  });
                }
              }}
            />
          </Box>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
          <Stack>
            <TextField
              id="metaTitle"
              name="metaTitle"
              type="text"
              value={values?.metaTitle || ''}
              label={t(fieldsName + 'metaTitle')}
              onBlur={handleBlur}
              onChange={handleChange}
              fullWidth
              error={Boolean(errors.metaTitle)}
            />
            {errors.metaTitle && (
              <FormHelperText error id="helper-text">
                {errors.metaTitle}
              </FormHelperText>
            )}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
          <Stack spacing={1}>
            <InputLabel htmlFor="metaKeywords">
              {t(fieldsName + 'metaKeywords')}
            </InputLabel>
            <SelectTag
              id="metaKeywords"
              name="metaKeywords"
              value={keywordsToList(values?.metaKeywords)}
              setFieldValue={(_field, tags) => {
                setFieldValue('metaKeywords', tags.join(', '));
              }}
              error={Boolean(errors.metaKeywords)}
            />
            {errors.metaKeywords && (
              <FormHelperText error id="helper-text-metaKeywords">
                {errors.metaKeywords}
              </FormHelperText>
            )}
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
          <Stack>
            <TextField
              id="metaDescription"
              name="metaDescription"
              type="text"
              value={values?.metaDescription || ''}
              label={t(fieldsName + 'metaDescription')}
              onBlur={handleBlur}
              onChange={handleChange}
              placeholder={t(fieldsName + 'metaDescription')}
              fullWidth
              multiline
              rows={3}
              error={Boolean(errors.metaDescription)}
            />
            {errors.metaDescription && (
              <FormHelperText error id="helper-text">
                {errors.metaDescription}
              </FormHelperText>
            )}
          </Stack>
        </Grid>
      </Grid>
    </Grid>
  );
}
