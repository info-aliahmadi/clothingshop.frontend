import { ImageNotSupported } from "@mui/icons-material";
import { Avatar, Box, Chip, Divider, Grid, Stack, Typography } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import { useLocale, useTranslations } from 'next-intl';
import ProductModel from '../../_types/Product/ProductModel';
import { MRT_Row } from 'material-react-table';
import { DateTimeViewer } from "@root/utils/DateViewer";
import DeliveryDateType from '@root/app/types/enums/DeliveryDateType';
import { Locale } from "@root/locales/Language";
import { GetImage } from "@root/app/(home)/_lib/utils";

const orDash = (value?: string | null) => value?.trim() ? value : '—';

export default function ProductDetail({ row }: Readonly<{ row: MRT_Row<ProductModel> }>) {
    const t = useTranslations("");
    const theme = useTheme();
    const fieldsName = 'fields.product.';
    const language = useLocale() as Locale;
    const product = row.original;

    const deliveryDateLabels: Record<number, string> = {
        [DeliveryDateType.OneDay]: t("fields.order.deliveryDate.OneDay"),
        [DeliveryDateType.ThreeDays]: t("fields.order.deliveryDate.ThreeDays"),
        [DeliveryDateType.OneWeek]: t("fields.order.deliveryDate.OneWeek"),
        [DeliveryDateType.OneMonth]: t("fields.order.deliveryDate.OneMonth"),
    };

    // Only the flags that are actually on earn a chip; the rest stay quiet.
    const flags: { key: string; on: boolean }[] = [
        { key: 'hasDiscountsApplied', on: product.hasDiscountsApplied },
        { key: 'notReturnable', on: product.notReturnable },
        { key: 'isTaxExempt', on: product.isTaxExempt },
        { key: 'showOnHomepage', on: product.showOnHomepage },
        { key: 'isFreeShipping', on: product.isFreeShipping },
        { key: 'allowCustomerReviews', on: product.allowCustomerReviews },
        { key: 'displayStockQuantity', on: product.displayStockQuantity },
        { key: 'disableBuyButton', on: product.disableBuyButton },
        { key: 'disableWishlistButton', on: product.disableWishlistButton },
        { key: 'availableForPreOrder', on: product.availableForPreOrder },
        { key: 'callForPrice', on: product.callForPrice },
        { key: 'markAsNew', on: product.markAsNew },
        { key: 'notifyAdminForQuantityBelow', on: product.notifyAdminForQuantityBelow },
        { key: 'allowedQuantities', on: product.allowedQuantities },
    ];
    const activeFlags = flags.filter((flag) => flag.on);

    const facts: { label: string; value: string }[] = [
        { label: t(fieldsName + 'sku'), value: orDash(product.sku) },
        { label: t(fieldsName + 'deliveryDateId'), value: orDash(deliveryDateLabels[product.deliveryDateType]) },
        { label: t(fieldsName + 'taxCategoryId'), value: orDash(product.taxCategoryName) },
        { label: t(fieldsName + 'availableStartDateTimeUtc'), value: orDash(DateTimeViewer(language, product.availableStartDateTimeUtc)) },
        { label: t(fieldsName + 'availableEndDateTimeUtc'), value: orDash(DateTimeViewer(language, product.availableEndDateTimeUtc)) },
    ];

    const groups: { label: string; names: string[] }[] = [
        { label: t(fieldsName + 'categoryIds'), names: product.categoryNames },
        { label: t(fieldsName + 'manufacturerIds'), names: product.manufacturerNames },
        { label: t(fieldsName + 'attributeIds'), names: product.attributeNames },
    ];

    const sectionTitle = (text: string) => (
        <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: 0.6 }}>
            {text}
        </Typography>
    );

    return (
        <Box sx={{ p: { xs: 1, sm: 2 } }}>
            <Grid container spacing={3} sx={{ alignItems: 'flex-start' }}>
                {/* Image */}
                <Grid size={{ xs: 12, sm: 3, md: 2 }} sx={{ display: 'flex', justifyContent: 'center' }}>
                    {product.imagePreview ? (
                        <Avatar
                            variant="rounded"
                            alt={product.name}
                            src={GetImage(product.imagePreview)}
                            sx={{ width: { xs: 120, sm: 150 }, height: { xs: 120, sm: 150 }, borderRadius: 3 }}
                        />
                    ) : (
                        <Avatar variant="rounded" sx={{ width: { xs: 120, sm: 150 }, height: { xs: 120, sm: 150 }, borderRadius: 3 }}>
                            <ImageNotSupported />
                        </Avatar>
                    )}
                </Grid>

                {/* Facts */}
                <Grid size={{ xs: 12, sm: 9, md: 10 }}>
                    <Typography variant="h5" sx={{ mb: 2, overflowWrap: 'anywhere' }}>
                        {product.name}
                    </Typography>
                    <Grid container spacing={2}>
                        {facts.map((fact) => (
                            <Grid key={fact.label} size={{ xs: 6, sm: 4, md: 3, lg: 2.4 }}>
                                <Stack spacing={0.25}>
                                    <Typography variant="caption" color="text.secondary">{fact.label}</Typography>
                                    <Typography variant="body2" sx={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{fact.value}</Typography>
                                </Stack>
                            </Grid>
                        ))}
                    </Grid>

                    {product.shortDescription && (
                        <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ mt: 2 }}
                            dangerouslySetInnerHTML={{ __html: product.shortDescription }}
                        />
                    )}
                </Grid>
            </Grid>

            {/* Categories, manufacturers, attributes */}
            {groups.some((group) => group.names?.length > 0) && (
                <>
                    <Divider sx={{ my: 2.5 }} />
                    <Stack spacing={1.5}>
                        {groups.filter((group) => group.names?.length > 0).map((group) => (
                            <Stack key={group.label} direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 0.75 }}>
                                <Typography variant="caption" color="text.secondary" sx={{ minWidth: 110 }}>{group.label}</Typography>
                                {group.names.map((name, index) => (
                                    <Chip key={group.label + index} label={name} size="small" variant="outlined" />
                                ))}
                            </Stack>
                        ))}
                    </Stack>
                </>
            )}

            {/* Variants */}
            {product.variants?.length > 0 && (
                <>
                    <Divider sx={{ my: 2.5 }} />
                    {sectionTitle(t(fieldsName + 'tabs.variants'))}
                    <Stack spacing={1} sx={{ mt: 1 }}>
                        {product.variants.map((variant, index) => {
                            const stock = variant.productInventory?.stockQuantity ?? 0;
                            const reserved = variant.productInventory?.reservedQuantity ?? 0;
                            return (
                                <Box
                                    key={product.id + `variant-${variant.id ?? index}`}
                                    sx={{
                                        p: 1.5,
                                        borderRadius: 2,
                                        backgroundColor: alpha(theme.palette.text.primary, 0.04)
                                    }}
                                >
                                    <Stack direction="row" spacing={3} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1 }}>
                                        <Typography variant="body2" sx={{ fontWeight: 600, minWidth: 90 }}>
                                            {t(fieldsName + 'variants.variant', { index: index + 1 })}
                                            {variant.sku ? ` · ${variant.sku}` : ''}
                                        </Typography>
                                        <Stack spacing={0}>
                                            <Typography variant="caption" color="text.secondary">{t(fieldsName + 'variants.sellPrice')}</Typography>
                                            <Typography variant="body2">{(variant.sellPrice || 0).toCurrency(product.currencyType)}</Typography>
                                        </Stack>
                                        {(variant.oldSellPrice ?? 0) > 0 && (
                                            <Stack spacing={0}>
                                                <Typography variant="caption" color="text.secondary">{t(fieldsName + 'variants.oldSellPrice')}</Typography>
                                                <Typography variant="body2" sx={{ textDecoration: 'line-through' }} color="text.secondary">
                                                    {(variant.oldSellPrice || 0).toCurrency(product.currencyType)}
                                                </Typography>
                                            </Stack>
                                        )}
                                        <Stack spacing={0}>
                                            <Typography variant="caption" color="text.secondary">{t(fieldsName + 'variants.inventory.stockQuantity')}</Typography>
                                            <Typography variant="body2" color={stock - reserved <= 0 ? 'error.main' : 'text.primary'}>
                                                {stock - reserved}
                                            </Typography>
                                        </Stack>
                                        {reserved > 0 && (
                                            <Stack spacing={0}>
                                                <Typography variant="caption" color="text.secondary">{t(fieldsName + 'variants.inventory.reservedQuantity')}</Typography>
                                                <Typography variant="body2">{reserved}</Typography>
                                            </Stack>
                                        )}
                                    </Stack>
                                    {variant.productAttributes?.length > 0 && (
                                        <Stack direction="row" spacing={0.75} sx={{ mt: 1, flexWrap: 'wrap', rowGap: 0.75 }}>
                                            {variant.productAttributes.map((attr) => (
                                                <Chip key={attr.id} label={`${attr.displayName}: ${attr.key}`} size="small" />
                                            ))}
                                        </Stack>
                                    )}
                                </Box>
                            );
                        })}
                    </Stack>
                </>
            )}

            {/* Active settings */}
            {activeFlags.length > 0 && (
                <>
                    <Divider sx={{ my: 2.5 }} />
                    {sectionTitle(t(fieldsName + 'tabs.settings'))}
                    <Stack direction="row" spacing={0.75} sx={{ mt: 1, flexWrap: 'wrap', rowGap: 0.75 }}>
                        {activeFlags.map((flag) => (
                            <Chip key={flag.key} label={t(fieldsName + flag.key)} size="small" color="primary" variant="outlined" />
                        ))}
                    </Stack>
                    {product.markAsNew && (
                        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>
                            {orDash(DateTimeViewer(language, product.markAsNewStartDateTimeUtc))}
                            {' — '}
                            {orDash(DateTimeViewer(language, product.markAsNewEndDateTimeUtc))}
                        </Typography>
                    )}
                </>
            )}

            {/* SEO */}
            {(product.metaTitle || product.metaKeywords || product.metaDescription) && (
                <>
                    <Divider sx={{ my: 2.5 }} />
                    {sectionTitle(t(fieldsName + 'tabs.seo'))}
                    <Grid container spacing={2} sx={{ mt: 0.5 }}>
                        {[
                            { label: t(fieldsName + 'metaTitle'), value: product.metaTitle },
                            { label: t(fieldsName + 'metaKeywords'), value: product.metaKeywords },
                            { label: t(fieldsName + 'metaDescription'), value: product.metaDescription },
                        ].filter((item) => item.value?.trim()).map((item) => (
                            <Grid key={item.label} size={{ xs: 12, md: 4 }}>
                                <Stack spacing={0.25}>
                                    <Typography variant="caption" color="text.secondary">{item.label}</Typography>
                                    <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{item.value}</Typography>
                                </Stack>
                            </Grid>
                        ))}
                    </Grid>
                </>
            )}
        </Box>
    );
}
