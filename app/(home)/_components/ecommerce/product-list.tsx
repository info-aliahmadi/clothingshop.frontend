'use client';

import {useProductCurrency} from '@root/app/ShopSettingsProvider';
import {useAttributeTypes} from '@root/app/types/useAttributeTypes';
import { StarRating } from '../../_components/ui/star-rating';
import { ShoppingCart, Heart, Eye, GitCompareArrows, Check } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useWishlistStore, useUIStore, useCompareStore } from '../../_lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useFlyToCart } from '../../_hooks/use-fly-to-cart';
import { useAddToWishlist, useRemoveFromWishlist } from '../../_hooks/use-wishlist-queries';
import { useTranslations } from 'next-intl';
import ProductDisplayModel, { getProductPricing, getInStockVariants, getVariantSummary } from '../../_types/Product/ProductDisplayModel';
import { GetImage, productPath } from '../../_lib/utils';
import Link from 'next/link';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import { useState, useRef, useEffect, useCallback, useSyncExternalStore } from 'react';
import { getAttributeIcon, getListingAttributes } from '../../_lib/product-listing';

function useMounted() {
  return useSyncExternalStore(
    () => () => { },
    () => true,
    () => false,
  );
}

/* List View Product Card */

interface ProductListCardProps {
  product: ProductDisplayModel;
  index?: number;
}

export default function ProductListCard({ product, index = 0 }: Readonly<ProductListCardProps>) {
  const {shopCurrency, defaultCurrency, wrongUnit} = useProductCurrency(product.currencyType);
  const t = useTranslations();
  const { isInWishlist } = useWishlistStore();
  const { setQuickViewProduct } = useUIStore();
  const { addItem: addCompareItem, isInCompare } = useCompareStore();
  const { handleAddToCartWithAnimation } = useFlyToCart();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const mounted = useMounted();

  const rating = product.approvedTotalReviews > 0 ? product.approvedRatingSum / product.approvedTotalReviews : 0;
  // Sale prices and savings use the same catalog currency as the variant range.
  const { cheapestVariant, hasMultipleVariants, minSellPrice, maxSellPrice, totalStock } = getProductPricing(product.variants ?? []);
  const {label: typeLabel, keyFor, enabled} = useAttributeTypes();
  const listingAttributes = getListingAttributes(product.attributes?.filter(a => enabled(a.attributeType)), keyFor, 4);
  const variantAttributes = (cheapestVariant?.productAttributes ?? []).slice(0, 2);
  const primaryCategory = product.categories?.find((c) => Boolean(c?.color?.trim())) ?? product.categories?.find(Boolean);
  const categoryColor = primaryCategory?.color?.trim();
  const wishlisted = mounted && isInWishlist(cheapestVariant.id);
  const inCompare = mounted && isInCompare(cheapestVariant.id);
  const discount = cheapestVariant?.oldSellPrice ? Math.round(((cheapestVariant.oldSellPrice - cheapestVariant.sellPrice) / cheapestVariant.oldSellPrice) * 100) : 0;
  const savings = cheapestVariant?.oldSellPrice && cheapestVariant.oldSellPrice > cheapestVariant.sellPrice ? cheapestVariant.oldSellPrice - cheapestVariant.sellPrice : 0;

  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({});
  const [isTilting, setIsTilting] = useState(false);
  const tiltRef = useRef<HTMLDivElement>(null);
  const isDesktopRef = useRef(false);

  useEffect(() => {
    isDesktopRef.current = window.matchMedia('(hover: hover)').matches;
  }, []);

  const handleTiltMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDesktopRef.current || !tiltRef.current) return;
    const card = tiltRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateY = ((x - centerX) / centerX) * 1.5;
    const rotateX = ((centerY - y) / centerY) * 1.5;
    const mouseXPct = (x / rect.width) * 100;
    const mouseYPct = (y / rect.height) * 100;

    setTiltStyle({
      transform: `perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
      '--mouse-x': `${mouseXPct}%`,
      '--mouse-y': `${mouseYPct}%`,
    } as React.CSSProperties);
    setIsTilting(true);
  }, []);

  const handleTiltLeave = useCallback(() => {
    setIsTilting(false);
    setTiltStyle({
      transform: 'perspective(1200px) rotateX(0deg) rotateY(0deg)',
    });
  }, []);

  const handleAddToCart = (e: React.MouseEvent) => {
    if (!cheapestVariant) return;
    handleAddToCartWithAnimation(e, GetImage(product.imagePreview), {
      id: product.id,
      name: product.name,
      slug: product.slug,
      variant: cheapestVariant,
      image: product.imagePreview,
      categories: product.categories || [],
      manufacturers: product.manufacturers || [],
      quantity: 1
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (wishlisted) {
      removeFromWishlist.mutate({ variantId: cheapestVariant.id });
    } else {
      addToWishlist.mutate({
        id: product.id,
        name: product.name,
        slug: product.slug,
        variant: cheapestVariant,
        image: product.imagePreview,
        categories: product.categories || [],
        manufacturers: product.manufacturers || [],
      });
    }
    toast.success(wishlisted ? t('homepage.wishlist.removed') : t('homepage.wishlist.added'));
    setHeartBurst(true);
    setTimeout(() => setHeartBurst(false), 600);
  };

  const handleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCompare) {
      addCompareItem({
        id: product.id,
        name: product.name,
        slug: product.slug,
        variant: cheapestVariant,
        image: product.imagePreview,
        rating: rating,
        reviewCount: product.approvedTotalReviews,
        categories: product.categories || [],
        manufacturers: product.manufacturers || [],
        attributes: product.attributes || [],
        stock: product.stockQuantity || 0,
        description: product.fullDescription || '',
      });
      toast.success(t('homepage.compare.removed'));
    } else {
      if (useCompareStore.getState().items.length >= 4) {
        toast.warning(t('homepage.compare.maxWarning'));
        return;
      }
      addCompareItem({
        id: product.id,
        name: product.name,
        slug: product.slug,
        variant: cheapestVariant,
        image: product.imagePreview,
        rating: rating,
        reviewCount: product.approvedTotalReviews,
        categories: product.categories || [],
        manufacturers: product.manufacturers || [],
        attributes: product.attributes || [],
        stock: product.stockQuantity || 0,
        description: product.fullDescription || '',
      });
      toast.success(t('homepage.compare.added'));
    }
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewProduct(product);
  };

  return (
    <Link key={"pdiv-" + product.id} href={productPath(product)} className="block h-full">
      <div
        ref={tiltRef}
        onMouseMove={handleTiltMove}
        onMouseLeave={handleTiltLeave}
        className={`tilt-card spotlight-glow h-full rounded-2xl ${isTilting ? '' : 'tilt-reset'}`}
        style={tiltStyle}
      >
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.03, ease: [0.22, 1, 0.36, 1] }}
          className="group relative h-full overflow-hidden rounded-2xl border border-ecommerce-border bg-white card-lift category-glow dark:bg-ecommerce-surface"
          style={categoryColor ? ({ '--glow-color': categoryColor } as React.CSSProperties) : undefined}
        >
          <div className="flex h-full">
            {/* Image */}
            <div className="relative aspect-square w-[7.25rem] shrink-0 self-stretch overflow-hidden bg-ecommerce-surface-hover sm:w-40 sm:aspect-auto lg:w-52 dark:bg-[#252836]">
              {!isImageLoaded && (
                <div className="absolute inset-0 bg-muted shimmer" />
              )}
              <img
                src={GetImage(product.imagePreview, true)}
                alt={product.name}
                className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${isImageLoaded ? 'opacity-100' : 'opacity-0'}`}
                onLoad={() => setIsImageLoaded(true)}
                loading="lazy"
              />
              <div className="absolute top-2 start-2 flex flex-col gap-1">
                {discount > 0 && (
                  <Badge className="rounded-md border-0 bg-ecommerce-red px-1.5 py-0.5 text-xs font-bold text-white">
                    {t('homepage.common.off', { percent: discount })}
                  </Badge>
                )}
                {product.markAsNew && (
                  <Badge className="rounded-md border-0 bg-ecommerce-teal px-1.5 py-0.5 text-xs font-bold text-white">
                    {t('homepage.common.newBadge')}
                  </Badge>
                )}
              </div>
              {/* {totalStock === 0 ? (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/40">
                  <span className="rounded-xl bg-black/60 px-3 py-1.5 text-xs font-bold text-white sm:px-4 sm:py-2 sm:text-sm">
                    {t('homepage.common.outOfStock')}
                  </span>
                </div>
              ) : totalStock < 10 ? (
                <div className="absolute bottom-2 start-2 hidden sm:block">
                  <span className="rounded-md bg-ecommerce-amber/90 px-2 py-0.5 text-xs font-bold text-white">
                    {t('homepage.common.onlyLeft', { count: totalStock })}
                  </span>
                </div>
              ) : null} */}
            </div>

            {/* Content */}
            <div className="flex min-w-0 flex-1 flex-col p-3.5 sm:p-5 md:p-6">
              <div className="min-w-0 flex-1">
                {primaryCategory && (
                  <div className="mb-1.5 flex items-center gap-1.5">
                    <span
                      className="h-1 w-1 shrink-0 rounded-full"
                      style={{ backgroundColor: primaryCategory.color || '#ccc' }}
                    />
                    <span className="truncate text-[11px] font-medium uppercase tracking-wider text-ecommerce-text-muted">
                      {primaryCategory.name}
                    </span>
                  </div>
                )}
                <h3 className="mb-2 line-clamp-2 text-sm font-semibold leading-snug text-ecommerce-text-primary transition-colors group-hover:text-ecommerce-red sm:text-base">
                  {product.name}
                </h3>
                {/* {totalStock > 0 && totalStock < 10 && (
                  <span className="mb-1.5 inline-flex w-fit max-w-full rounded-md bg-ecommerce-amber/90 px-1.5 py-0.5 text-[10px] font-bold leading-tight text-white sm:hidden">
                    {t('homepage.common.onlyLeft', { count: totalStock })}
                  </span>
                )} */}
                {(variantAttributes.length > 0 || hasMultipleVariants) && (
                  <div className="mb-2 flex flex-wrap items-center gap-1.5">
                    {variantAttributes.map((attribute) => {
                      const Icon = getAttributeIcon(keyFor(attribute.attributeType));
                      return (
                        <Badge
                          key={attribute.id}
                          className="gap-1 border-0 bg-ecommerce-red/5 px-2 py-0.5 text-xs font-semibold text-ecommerce-red"
                        >
                          <Icon className="h-3 w-3 shrink-0" />
                          <span>{attribute.displayName}</span>
                        </Badge>
                      );
                    })}
                    {hasMultipleVariants && (
                      <span className="text-xs text-ecommerce-text-muted">
                        {getVariantSummary(product.variants ?? [])
                          .map((item) => `${item.count} ${typeLabel(item.attributeType)}`)
                          .join(' · ')}
                      </span>
                    )}
                  </div>
                )}

                {listingAttributes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {listingAttributes.map((attribute) => {
                      const Icon = getAttributeIcon(keyFor(attribute.attributeType));
                      return (
                        <Badge
                          key={attribute.id}
                          className="gap-1 border-0 bg-ecommerce-emerald/5 px-2 py-0.5 text-xs font-semibold text-ecommerce-emerald"
                        >
                          <Icon className="h-3 w-3 shrink-0" />
                          <span>{attribute.displayName}</span>
                        </Badge>
                      );
                    })}
                  </div>
                )}
                {/* {product.shortDescription && (
                  <p className="mb-1 hidden text-xs text-ecommerce-text-muted line-clamp-2 sm:block">
                    {product.shortDescription}
                  </p>
                )} */}
                <div className="mt-2.5 hidden items-center gap-1.5">
                  <StarRating rating={rating} size={11} />
                  <span className="text-xs text-ecommerce-text-muted sm:text-xs">
                    {rating.toFixed(1)} ({product.approvedTotalReviews})
                  </span>
                </div>

                {product.productTags && product.productTags.length > 0 && (
                  <div className="mt-3 hidden flex-wrap gap-1.5">
                    {product.productTags.slice(0, 3).map((tag) => (
                      <span
                        key={`tag-${tag}`}
                        className="rounded-md bg-ecommerce-surface-hover px-2 py-0.5 text-xs font-medium capitalize text-ecommerce-text-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Bottom: Price + Actions */}
              <div className="mt-auto">
                <hr className="my-[5px] border-ecommerce-border" />
                <div className="flex flex-col gap-2.5">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <div className="flex flex-wrap items-baseline gap-1.5">
                    {wrongUnit && <span className="text-xs font-medium text-ecommerce-amber">{t('pages.currencyReview.unavailable', {code: defaultCurrency})}</span>}
                  {hasMultipleVariants ? (
                      <span className="text-sm font-bold text-ecommerce-text-primary sm:text-base">
                        {CurrencyViewer(minSellPrice, product.currencyType || shopCurrency)}
                        <span className="mx-0.5 text-ecommerce-text-muted">–</span>
                        {CurrencyViewer(maxSellPrice, product.currencyType || shopCurrency)}
                      </span>
                    ) : (
                      <>
                        <span className="text-base font-bold text-ecommerce-text-primary sm:text-lg">
                          {CurrencyViewer(minSellPrice, product.currencyType || shopCurrency)}
                        </span>
                        {cheapestVariant &&
                          cheapestVariant.oldSellPrice > 0 &&
                          cheapestVariant.oldSellPrice > cheapestVariant.sellPrice && (
                            <span className="text-xs text-ecommerce-text-muted line-through sm:text-sm">
                              {CurrencyViewer(cheapestVariant.oldSellPrice, product.currencyType || shopCurrency)}
                            </span>
                          )}
                      </>
                    )}
                  </div>
                  {!hasMultipleVariants && savings > 0 && (
                    <span className="text-xs font-medium text-ecommerce-emerald">
                      {t('homepage.common.saveAmount', {
                        amount: CurrencyViewer(savings, product.currencyType || shopCurrency),
                      })}
                    </span>
                  )}
                  {hasMultipleVariants &&
                    (() => {
                      const maxSavings = getInStockVariants(product.variants ?? []).reduce(
                        (max, v) => {
                          const s = v.oldSellPrice > v.sellPrice ? v.oldSellPrice - v.sellPrice : 0;
                          return s > max ? s : max;
                        },
                        0,
                      );
                      return maxSavings > 0 ? (
                        <span className="text-xs font-medium text-ecommerce-emerald">
                          {t('homepage.common.saveFrom', {
                            amount: CurrencyViewer(maxSavings, product.currencyType || shopCurrency),
                          })}
                        </span>
                      ) : null;
                    })()}
                </div>
                <div className="flex w-full items-center gap-2 sm:gap-2.5">
                  <button
                    type="button"
                    onClick={handleCompare}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all sm:h-9 sm:w-9 ${inCompare
                      ? 'border-ecommerce-teal/30 bg-ecommerce-teal/5 text-ecommerce-teal'
                      : 'border-ecommerce-border hover:border-ecommerce-teal hover:bg-ecommerce-teal hover:text-white'
                      }`}
                    aria-label={inCompare ? t('homepage.compare.remove') : t('homepage.common.compare')}
                  >
                    <GitCompareArrows size={15} className="sm:hidden" />
                    <GitCompareArrows size={18} className="hidden sm:block" />
                  </button>
                  <button
                    type="button"
                    onClick={handleQuickView}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-ecommerce-border transition-all hover:border-ecommerce-purple hover:bg-ecommerce-purple hover:text-white sm:h-9 sm:w-9"
                    aria-label={t('homepage.common.quickView')}
                  >
                    <Eye size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={handleWishlist}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-all sm:h-9 sm:w-9 ${wishlisted
                      ? 'border-ecommerce-rose/40 bg-ecommerce-rose/10 text-ecommerce-rose'
                      : 'border-ecommerce-border hover:border-ecommerce-rose hover:bg-ecommerce-rose hover:text-white'
                      }`}
                    aria-label={
                      wishlisted
                        ? t('homepage.common.removeFromWishlist')
                        : t('homepage.common.addToWishlist')
                    }
                  >
                    <div className="relative">
                      <AnimatePresence>
                        {heartBurst && wishlisted && (
                          <motion.div
                            key="heart-burst"
                            initial={{ scale: 0.7, opacity: 1 }}
                            animate={{ scale: 1.6, opacity: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 0.45, ease: 'easeOut' }}
                            className="pointer-events-none absolute inset-0 rounded-lg bg-ecommerce-rose/25"
                          />
                        )}
                      </AnimatePresence>
                      <Heart
                        size={15}
                        className={`transition-colors duration-200 ${wishlisted ? 'fill-ecommerce-rose text-ecommerce-rose' : ''
                          }`}
                      />
                    </div>
                  </button>
                  <Button
                    onClick={handleAddToCart}
                    size="sm"
                    disabled={wrongUnit || totalStock === 0}
                    aria-label={
                      justAdded ? t('homepage.common.added') : t('homepage.common.addToCart')
                    }
                    className={`h-8 min-w-0 flex-1 gap-1 rounded-lg px-2 text-xs font-medium transition-colors duration-200 active:scale-[0.98] ripple disabled:opacity-50  sm:gap-1.5 sm:px-3 sm:text-sm ${justAdded
                      ? 'bg-ecommerce-emerald text-white hover:bg-ecommerce-emerald'
                      : 'bg-ecommerce-red text-white hover:bg-ecommerce-red/90'
                      }`}
                  >
                    {justAdded ? <Check size={14} /> : <ShoppingCart size={14} />}
                    {/* <span className="hidden sm:inline truncate">
                      {justAdded ? t('homepage.common.added') : t('homepage.common.addToCart')}
                    </span> */}
                  </Button>
                </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </Link>
  );
}
