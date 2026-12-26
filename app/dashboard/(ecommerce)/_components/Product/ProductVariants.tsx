import { Grid, TextField, Stack, Button, Typography, Divider, IconButton, Paper, Chip, Alert, FormHelperText } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import { Add, Delete } from '@mui/icons-material';
import SelectProductAttribute from '../ProductAttribute/SelectProductAttribute';
import ProductModel from '../../_types/Product/ProductModel';
import ProductVariantModel from '../../_types/Product/ProductVariantModel';
import InventoryModel from '../../_types/Product/InventoryModel';
import ProductAttributeModel from '../../_types/Product/ProductAttributeModel';
import ProductAttributeService from '../../_service/ProductAttributeService';
import AttributeType from '@root/app/types/enums/AttributeType';
import CurrencyInput from '@root/app/dashboard/_components/Currency/CurrencyInput';
import CONFIG from '@root/config';
import QuantityInput from '@root/app/dashboard/_components/MeasureType/QuantityInput';

interface ProductVariantsProps {
  operation: 'add' | 'edit';
  values: ProductModel;
  setFieldValue: (field: string, value: any) => void;
  handleBlur: (event: React.FocusEvent<HTMLInputElement>) => void;
  errors: any;
}

type ProductVariantWithKey = ProductVariantModel & { _tempId?: string };

export default function ProductVariants({ operation, values, setFieldValue, handleBlur, errors }: ProductVariantsProps) {
  const t = useTranslations('');
  const fieldsName = 'fields.';
  const { data: session } = useSession();
  const jwt = session?.accessToken;

  const [allAttributes, setAllAttributes] = useState<ProductAttributeModel[]>([]);

  // Ensure every variant has a stable client-side identifier for React rendering
  const variants: ProductVariantWithKey[] = useMemo(() => {
    return (values.variants || []).map((v: ProductVariantWithKey, i: number) => {
      if (v._tempId) return v;
      return {
        ...v,
        _tempId: v.id && v.id > 0 ? `db-${v.id}` : `temp-${i}-${Date.now()}`,
      };
    });
  }, [values.variants]);

  useEffect(() => {
    const productAttributeService = new ProductAttributeService(jwt ?? '');
    productAttributeService.getProductAttributeListForSelect().then((result) => {
      if (result.succeeded && result.data) {
        setAllAttributes(result.data);
      }
    });
  }, [jwt]);

  const generateVariantSku = useCallback((attributes: ProductAttributeModel[]): string => {
    const baseSku = values.sku?.trim() || '';
    const parts: string[] = [];
    if (baseSku) parts.push(baseSku);

    const sizeAttr = attributes.find((a) => a.attributeType === AttributeType.Size);
    const colorAttr = attributes.find((a) => a.attributeType === AttributeType.Color);
    const patternAttr = attributes.find((a) => a.attributeType === AttributeType.Pattern);
    const materialAttr = attributes.find((a) => a.attributeType === AttributeType.Material);
    const heightAttr = attributes.find((a) => a.attributeType === AttributeType.Height);
    const lengthAttr = attributes.find((a) => a.attributeType === AttributeType.Length);
    const widthAttr = attributes.find((a) => a.attributeType === AttributeType.Width);
    const weightAttr = attributes.find((a) => a.attributeType === AttributeType.Weight);
    const brandAttr = attributes.find((a) => a.attributeType === AttributeType.Brand);
    const modelAttr = attributes.find((a) => a.attributeType === AttributeType.Model);

    const ageRangeAttr = attributes.find((a) => a.attributeType === AttributeType.AgeRange);
    const occasionAttr = attributes.find((a) => a.attributeType === AttributeType.Occasion);
    const genderAttr = attributes.find((a) => a.attributeType === AttributeType.Gender);

    const ordered = [
      sizeAttr, colorAttr, patternAttr, materialAttr,
      heightAttr, lengthAttr, widthAttr, weightAttr,
      brandAttr, modelAttr, ageRangeAttr, occasionAttr,
      genderAttr
    ];

    for (const attr of ordered) {
      if (attr?.key) parts.push(attr.key);
    }

    for (const attr of attributes) {
      if (attr?.key && !ordered.includes(attr) && !parts.includes(attr.key)) {
        parts.push(attr.key);
      }
    }

    return parts.join('-');
  }, [values.sku]);

  const createDefaultVariant = (): ProductVariantWithKey => {
    const nextIndex = (variants.length || 0) + 1;
    const baseSku = values.sku?.trim() || '';
    const defaultSku = baseSku ? `${baseSku}-v${nextIndex}` : '';

    return {
      id: 0,
      sku: defaultSku,
      productId: values.id || 0,
      sellPrice: 0,
      oldSellPrice: 0,
      productInventory: {
        id: 0,
        variantId: 0,
        stockQuantity: 0,
        reservedQuantity: 0,
      },
      productAttributes: [],
      _tempId: `new-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    };
  };

  const updateVariants = useCallback((updater: (prev: ProductVariantModel[]) => ProductVariantModel[]) => {
    setFieldValue('variants', (current: ProductVariantModel[] | undefined) => {
      const base = current ?? variants;
      return updater(base);
    });
  }, [setFieldValue, variants]);

  const handleAddVariant = () => {
    const newVariant = createDefaultVariant();
    updateVariants((prev) => [...prev, newVariant]);
  };

  const handleRemoveVariant = (index: number) => {
    updateVariants((prev) => prev.filter((_, i) => i !== index));
  };

  const handleVariantFieldChange = (index: number, field: keyof ProductVariantModel, value: any) => {
    updateVariants((prev) =>
      prev.map((v, i) => (i === index ? { ...v, [field]: value } : v))
    );
  };

  const handleInventoryChange = (index: number, field: keyof InventoryModel, value: number) => {
    updateVariants((prev) =>
      prev.map((v, i) => {
        if (i !== index) return v;
        const currentInventory = v.productInventory || {
          id: 0,
          variantId: v.id || 0,
          stockQuantity: 0,
          reservedQuantity: 0,
        };
        return {
          ...v,
          productInventory: {
            ...currentInventory,
            [field]: value,
          },
        };
      })
    );
  };

  const handleAttributeSelectChange = (variantIndex: number, event: any, options?: ProductAttributeModel[]) => {
    const selectedIds = (event.target.value as number[]) || [];
    const attributePool = options && options.length > 0 ? options : allAttributes;

    updateVariants((prev) =>
      prev.map((v, i) => {
        if (i !== variantIndex) return v;

        const newAttributes: ProductAttributeModel[] = selectedIds.map((attrId: number) => {
          const existing = v.productAttributes?.find((a: ProductAttributeModel) => a.id === attrId);
          if (existing && existing.displayName && existing.key) return existing;

          const attrData = attributePool.find((a) => a.id === attrId);
          return {
            id: attrId,
            displayName: attrData?.displayName || '',
            key: attrData?.key || '',
            attributeType: attrData?.attributeType ?? 0,
            imagePreviewId: attrData?.imagePreviewId || null,
            displayOrder: attrData?.displayOrder || 0,
            description: attrData?.description || null,
            showOnHomepage: attrData?.showOnHomepage || false,
          };
        });

        // Do not blow away custom user-typed SKU:
        // Only update SKU automatically if SKU is empty, equals base product SKU,
        // or matched previous auto-generated SKU for previous attributes
        const prevGeneratedSku = generateVariantSku(v.productAttributes || []);
        const newGeneratedSku = generateVariantSku(newAttributes);
        const shouldUpdateSku =
          !v.sku ||
          v.sku === (values.sku || '') ||
          v.sku === prevGeneratedSku;

        return {
          ...v,
          productAttributes: newAttributes,
          sku: shouldUpdateSku ? newGeneratedSku : v.sku,
        };
      })
    );
  };

  const variantsError = errors?.variants;

  return (
    <Grid container spacing={3}>
      {variantsError && (
        <Grid size={12}>
          <Alert severity="error">
            {typeof variantsError === 'object' ? JSON.stringify(variantsError) : String(variantsError)}
          </Alert>
        </Grid>
      )}

      <Grid size={12}>
        <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }} >
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleAddVariant}
            color="primary"
          >
            {t('buttons.product.variants.addVariant')}
          </Button>
        </Stack>
      </Grid>

      {variants.length === 0 && (
        <Grid size={12}>
          <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 2 }}>
            <Typography color="text.secondary" sx={{ mb: 2 }}>
              {t(fieldsName + 'product.variants.noVariants')}
            </Typography>
            <Button
              variant="outlined"
              startIcon={<Add />}
              onClick={handleAddVariant}
              color="primary"
            >
              {t('buttons.product.variants.addVariant')}
            </Button>
          </Paper>
        </Grid>
      )}

      {variants.map((variant: ProductVariantWithKey, index: number) => {
        const itemKey = variant._tempId || (variant.id && variant.id > 0 ? `db-${variant.id}` : `variant-${index}`);
        const skuError = errors?.[`variants[${index}].sku`] || errors?.[`variants.${index}.sku`];
        const sellPriceError = errors?.[`variants[${index}].sellPrice`] || errors?.[`variants.${index}.sellPrice`];

        return (
          <Grid size={12} key={itemKey}>
            <Paper variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
              <Stack direction="row" sx={{ justifyContent: "space-between", alignItems: "center", mb: 2 }}>
                <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
                  {t(fieldsName + 'product.variants.variant', { index: index + 1 })}
                  {variant.sku && ` - ${variant.sku}`}
                </Typography>
                <IconButton
                  color="error"
                  onClick={() => handleRemoveVariant(index)}
                  size="small"
                >
                  <Delete />
                </IconButton>
              </Stack>

              {/* Attributes */}
              <Grid size={12} sx={{ mt: 2 }}>
                <SelectProductAttribute
                  defaultValues={variant.productAttributes?.map((a: ProductAttributeModel) => a.id) || []}
                  id={`variant-attributes-${index}`}
                  name={`variant-attributes-${index}`}
                  label={t(fieldsName + 'product.variants.attributeIds')}
                  onChange={(event: any, options: any) => handleAttributeSelectChange(index, event, options)}
                  error={false}
                  disabled={false}
                />
                {variant.productAttributes && variant.productAttributes.length > 0 && (
                  <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap', gap: 0.5 }}>
                    {variant.productAttributes.map((attr: ProductAttributeModel) => (
                      <Chip
                        key={attr.id}
                        label={attr.displayName ? `${attr.displayName}: ${attr.key}` : attr.key || attr.id}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                    ))}
                  </Stack>
                )}

                <Divider sx={{ mb: 2, pt: 2 }} />
              </Grid>
              <Grid container size={12} columns={{ xs: 4, sm: 8, md: 12, lg: 15, xl: 15 }} spacing={2}>
                {/* SKU */}
                <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3, xl : 3 }}>
                  <TextField
                    name={`variant-sku-${index}`}
                    label={t(fieldsName + 'product.variants.sku')}
                    value={variant.sku || ''}
                    onChange={(e) => handleVariantFieldChange(index, 'sku', e.target.value)}
                    onBlur={handleBlur}
                    error={Boolean(skuError)}
                    helperText={skuError}
                    fullWidth
                    size="small"
                  />
                </Grid>

                {/* Sell Price */}
                <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3, xl : 3 }}>
                  <CurrencyInput
                    id={`variant-sellPrice-${index}`}
                    name={`variant-sellPrice-${index}`}
                    value={variant.sellPrice ?? 0}
                    label={t(fieldsName + 'product.variants.sellPrice')}
                    fullWidth
                    error={Boolean(sellPriceError)}
                    currencyType={CONFIG.DEFAULT_CURRENCY}
                    onChange={(value: number) => handleVariantFieldChange(index, 'sellPrice', value)}
                    onBlur={handleBlur}
                  />
                  {sellPriceError && (
                    <FormHelperText error id={`helper-sellPrice-${index}`}>
                      {sellPriceError}
                    </FormHelperText>
                  )}
                </Grid>

                {/* Old Sell Price */}
                <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3, xl : 3 }}>
                  <CurrencyInput
                    id={`variant-oldSellPrice-${index}`}
                    name={`variant-oldSellPrice-${index}`}
                    value={variant.oldSellPrice ?? 0}
                    label={t(fieldsName + 'product.variants.oldSellPrice')}
                    fullWidth
                    currencyType={CONFIG.DEFAULT_CURRENCY}
                    onChange={(value: number) => handleVariantFieldChange(index, 'oldSellPrice', value)}
                    onBlur={handleBlur}
                  />
                </Grid>

                {/* Stock Quantity */}
                <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3, xl : 3 }}>
                  <QuantityInput
                    id={`variant-stockQuantity-${index}`}
                    name={`variant-stockQuantity-${index}`}
                    label={t(fieldsName + 'product.variants.inventory.stockQuantity')}
                    value={variant.productInventory?.stockQuantity ?? 0}
                    measureType={values?.measureType ?? CONFIG.DEFAULT_MEASURETYPE}
                    onChange={(value: number) => handleInventoryChange(index, 'stockQuantity', value)}
                    onBlur={handleBlur}
                    fullWidth
                  />
                </Grid>

                {/* Reserved Quantity */}
                <Grid size={{ xs: 12, sm: 6, md: 3, lg: 3, xl : 3 }}>
                  <QuantityInput
                    id={`variant-reservedQuantity-${index}`}
                    name={`variant-reservedQuantity-${index}`}
                    label={t(fieldsName + 'product.variants.inventory.reservedQuantity')}
                    value={variant.productInventory?.reservedQuantity ?? 0}
                    measureType={values?.measureType ?? CONFIG.DEFAULT_MEASURETYPE}
                    onChange={(value: number) => handleInventoryChange(index, 'reservedQuantity', value)}
                    onBlur={handleBlur}
                    fullWidth
                  />
                </Grid>
              </Grid>

            </Paper>
          </Grid>
        );
      })}
    </Grid>
  );
}
