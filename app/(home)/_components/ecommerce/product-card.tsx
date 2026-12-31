'use client';

import {useProductCurrency} from '@root/app/ShopSettingsProvider';
import {useAttributeTypes} from '@root/app/types/useAttributeTypes';
import { ShoppingCart, Heart, Eye, GitCompareArrows, Check } from 'lucide-react';
import { StarRating } from '../ui/star-rating';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { useWishlistStore, useUIStore, useCompareStore } from '../../_lib/store';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef, useEffect, useCallback } from 'react';
import { toast } from 'sonner';
import { useFlyToCart } from '../../_hooks/use-fly-to-cart';
import { useAddToWishlist, useRemoveFromWishlist } from '../../_hooks/use-wishlist-queries';
import { useTranslations } from 'next-intl';
import ProductDisplayModel, { getProductPricing, getVariantSummary } from '../../_types/Product/ProductDisplayModel';
import { GetImage, productPath } from '../../_lib/utils';
import CartItem from '../../_types/Order/CartItem';
import CompareItem from '../../_types/Product/CompareItem';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import { getAttributeIcon, getListingAttributes } from '../../_lib/product-listing';

interface ProductCardProps {
  product: ProductDisplayModel;
  index?: number;
  /** Override image aspect classes (default: aspect-[4/3] sm:aspect-square) */
  imageAspectClassName?: string;
}

export function ProductCard({
  product,
  index = 0,
  imageAspectClassName = 'aspect-[4/3] sm:aspect-square',
}: Readonly<ProductCardProps>) {
  const {shopCurrency, defaultCurrency, wrongUnit} = useProductCurrency(product.currencyType);
  const category = product.categories?.find((c) => Boolean(c?.color?.trim())) ?? product.categories?.[0];
  const categoryColor = category?.color?.trim();
  const image = GetImage(product.imagePreview, true);
  const rating = product.approvedTotalReviews > 0 ? product.approvedRatingSum / product.approvedTotalReviews : 0;
  // The displayed range uses the product currency shared by all its variants.
  const { cheapestVariant, hasMultipleVariants, minSellPrice, maxSellPrice, totalStock } = getProductPricing(product.variants ?? []);
  const {label: typeLabel, keyFor, enabled} = useAttributeTypes();
  const listingAttributes = getListingAttributes(product.attributes?.filter(a => enabled(a.attributeType)), keyFor, 4);
  const variantAttributes = (cheapestVariant?.productAttributes ?? []).slice(0, 3);
  const t = useTranslations();
  const { isInWishlist } = useWishlistStore();
  const { setQuickViewProduct } = useUIStore();
  const { addItem: addCompareItem, isInCompare } = useCompareStore();
  const { handleAddToCartWithAnimation } = useFlyToCart();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const [isImageLoaded, setIsImageLoaded] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const [tiltStyle, setTiltStyle] = useState<React.CSSProperties>({});
  const [isTilting, setIsTilting] = useState(false);
  // Persisted Zustand stores rehydrate after mount — keep SSR/first paint inactive.
  const [mounted, setMounted] = useState(false);
  const tiltRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const isDesktopRef = useRef(false);

  useEffect(() => {
    setMounted(true);
    isDesktopRef.current = window.matchMedia('(hover: hover)').matches;
  }, []);

  // Reset when src changes; also clear shimmer for already-cached images (onLoad may not fire).
  useEffect(() => {
    setIsImageLoaded(false);
    const img = imageRef.current;
    if (img?.complete && img.naturalWidth > 0) {
      setIsImageLoaded(true);
    }
  }, [image]);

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

  const discount = cheapestVariant?.oldSellPrice ? Math.round(((cheapestVariant.oldSellPrice - cheapestVariant.sellPrice) / cheapestVariant.oldSellPrice) * 100) : 0;
  const savings = cheapestVariant?.oldSellPrice && cheapestVariant.oldSellPrice > cheapestVariant.sellPrice ? cheapestVariant.oldSellPrice - cheapestVariant.sellPrice : 0;

  const wishlisted = mounted && isInWishlist(cheapestVariant.id);
  const inCompare = mounted && isInCompare(cheapestVariant.id);

  // Check if product is currently "new" based on date range
  const now = new Date();
  const isMarkAsNew = product.markAsNew && (() => {
    if (product.markAsNewStartDateTimeUtc && new Date(product.markAsNewStartDateTimeUtc) > now) return false;
    if (product.markAsNewEndDateTimeUtc && new Date(product.markAsNewEndDateTimeUtc) < now) return false;
    return true;
  })();

  const handleAddToCart = (e: React.MouseEvent) => {
    handleAddToCartWithAnimation(e, GetImage(product.imagePreview), {
      id: product.id,
      name: product.name,
      slug: product.slug,
      variant: cheapestVariant!,
      image: product.imagePreview,
      categories: product.categories || [],
      manufacturers: product.manufacturers || [],
    } as CartItem);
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
        rating: product.approvedRatingSum,
        reviewCount: product.approvedTotalReviews,
        categories: product.categories || [],
        manufacturers: product.manufacturers || [],
        attributes: product.attributes || [],
        stock: totalStock,
        description: product.fullDescription || '',
      } as CompareItem);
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
        rating: product.approvedRatingSum,
        reviewCount: product.approvedTotalReviews,
        categories: product.categories || [],
        manufacturers: product.manufacturers || [],
        attributes: product.attributes || [],
        stock: totalStock,
        description: product.fullDescription || '',
      } as CompareItem);
      toast.success(t('homepage.compare.added'));
    }
  };

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setQuickViewProduct(product);
  };

  return (

    <a href={productPath(product)} className="block h-full">
      <div
        ref={tiltRef}
        onMouseMove={handleTiltMove}
        onMouseLeave={handleTiltLeave}
        className={`tilt-card spotlight-glow h-full rounded-2xl ${isTilting ? '' : 'tilt-reset'}`}
        style={tiltStyle}
      >
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: Math.min(index, 8) * 0.03, ease: [0.22, 1, 0.36, 1] }}
          className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-ecommerce-border bg-white card-lift category-glow scroll-reveal dark:bg-ecommerce-surface"
          style={categoryColor ? ({ '--glow-color': categoryColor } as React.CSSProperties) : undefined}
        >
          {/* Image Container */}
          <div className={`relative overflow-hidden rounded-t-xl bg-ecommerce-surface-hover dark:bg-[#252836] ${imageAspectClassName}`}>
            {!isImageLoaded && (
              <div className="absolute inset-0 bg-muted shimmer" />
            )}
            <img
              ref={imageRef}
              src={image}
              alt={product.name}
              className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] image-zoom ${isImageLoaded ? 'opacity-100' : 'opacity-0'}`}
              onLoad={() => setIsImageLoaded(true)}
              onError={() => setIsImageLoaded(true)}
              loading="lazy"
              decoding="async"
            />

            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100 max-sm:hidden" />

            {/* Overlay Actions - hover (desktop) */}
            <div className="absolute inset-x-0 bottom-0 hidden translate-y-1.5 items-end justify-center pb-3 opacity-0 transition-all duration-300 ease-out group-hover:translate-y-0 group-hover:opacity-100 sm:flex">
              <div className="glass flex gap-2 rounded-xl p-1.5 shadow-md">
                {!product.disableWishlistButton && (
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
                    <button
                      type="button"
                      onClick={handleWishlist}
                      className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors duration-200 hover:bg-ecommerce-rose hover:text-white ${wishlisted
                          ? 'bg-ecommerce-rose/10 text-ecommerce-rose'
                          : 'bg-white/80 dark:bg-ecommerce-surface/80'
                        }`}
                      aria-label={wishlisted ? t('homepage.common.removeFromWishlist') : t('homepage.common.addToWishlist')}
                    >
                      <Heart
                        size={15}
                        className={`transition-colors duration-200 ${wishlisted
                            ? 'fill-ecommerce-rose text-ecommerce-rose'
                            : 'text-ecommerce-text-secondary'
                          }`}
                      />
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={handleCompare}
                  className={`flex h-9 w-9 items-center justify-center rounded-lg bg-white/80 transition-colors duration-200 dark:bg-ecommerce-surface/80 ${inCompare ? 'bg-ecommerce-teal/10' : 'hover:bg-ecommerce-teal hover:text-white'}`}
                  aria-label={inCompare ? t('homepage.compare.remove') : t('homepage.common.compare')}
                >
                  <GitCompareArrows size={15} className={inCompare ? 'text-ecommerce-teal' : 'text-ecommerce-text-secondary'} />
                </button>
                <button
                  type="button"
                  onClick={handleQuickView}
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/80 transition-colors duration-200 hover:bg-ecommerce-purple hover:text-white dark:bg-ecommerce-surface/80"
                  aria-label={t('homepage.common.quickView')}
                >
                  <Eye size={15} className="text-ecommerce-text-secondary" />
                </button>
              </div>
            </div>
            {/* {totalStock === 0 && (
              <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/40">
                <span className="rounded-xl bg-black/60 px-4 py-2 text-sm font-bold text-white">
                  {t('homepage.common.outOfStock')}
                </span>
              </div>
            )} */}
            <div className="absolute top-2.5 start-2.5 flex flex-col gap-1.5">
              {discount > 0 && (
                <Badge className="rounded-md border-0 bg-gradient-to-r from-ecommerce-red to-rose-500 px-2 py-0.5 text-xs font-bold text-white shadow-sm">
                  {t('homepage.common.off', { percent: discount })}
                </Badge>
              )}
              {isMarkAsNew && (
                <Badge className="rounded-md border-0 bg-ecommerce-teal px-2 py-0.5 text-xs font-bold text-white shadow-sm">
                  {t('homepage.common.newBadge')}
                </Badge>
              )}
              {product.productTags?.some((tag) => tag.toLowerCase() === 'trending') && (
                <Badge className="rounded-md border-0 bg-ecommerce-amber px-2 py-0.5 text-xs font-bold text-ecommerce-text-primary shadow-sm">
                  {t('homepage.common.trendingBadge')}
                </Badge>
              )}
              {product.productTags?.some((tag) => tag.toLowerCase() === 'bestseller') && (
                <Badge className="rounded-md border-0 bg-ecommerce-purple px-2 py-0.5 text-xs font-bold text-white shadow-sm">
                  {t('homepage.common.bestBadge')}
                </Badge>
              )}
            </div>

            {!product.disableBuyButton && !wrongUnit && (
              <motion.div
                className="absolute bottom-3 end-3 hidden opacity-0 transition-opacity duration-300 group-hover:opacity-100 sm:block"
                whileTap={{ scale: 0.9 }}
              >
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-ecommerce-red text-white shadow-md shadow-ecommerce-red/20 transition-colors duration-200 hover:bg-ecommerce-red/90"
                  aria-label={t('homepage.common.addToCart')}
                >
                  <ShoppingCart size={18} />
                </button>
              </motion.div>
            )}
          </div>

          {/* Content */}
          <div className="flex flex-1 flex-col p-3 sm:p-3.5 lg:p-4">
            <div className="flex flex-col gap-1.5 sm:gap-2">
              {category && (
                <div className="flex items-center gap-1.5">
                  <span
                    className="h-1 w-1 shrink-0 rounded-full"
                    style={{ backgroundColor: category.color || '#ccc' }}
                  />
                  <span className="truncate text-[11px] font-medium uppercase tracking-wider text-ecommerce-text-muted">
                    {category.name}
                  </span>
                </div>
              )}

              <h3 className="line-clamp-2 text-sm sm:text-[15px] font-semibold leading-snug text-ecommerce-text-primary transition-colors group-hover:text-ecommerce-red">
                {product.name}
              </h3>

              {(variantAttributes.length > 0 || hasMultipleVariants) && (
                <div className="flex flex-wrap items-center gap-1.5">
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
                <p className="line-clamp-2 text-xs text-ecommerce-text-muted sm:text-sm">
                  {product.shortDescription}
                </p>
              )} */}
            </div>
            <div className="mt-auto">
              <hr className="mt-[5px] mb-[5px] border-ecommerce-border sm:mb-3" />
              <div className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
              <div className="hidden items-center gap-1.5">
                <StarRating rating={rating} size={13} />
                <span className="text-xs text-ecommerce-text-muted">{rating.toFixed(1)}</span>
                <span className="text-xs text-ecommerce-text-muted">
                  ({product.approvedTotalReviews})
                </span>
              </div>

              <div className="flex min-w-0 items-end justify-between gap-3">
                <div className="min-w-0 flex flex-col gap-0.5">
                  {wrongUnit && <span className="text-xs font-medium text-ecommerce-amber">{t('pages.currencyReview.unavailable', {code: defaultCurrency})}</span>}
                  {product.callForPrice ? (
                    <span className="text-sm font-bold text-ecommerce-amber">
                      {t('homepage.productDetail.callForPrice')}
                    </span>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-baseline gap-1.5">
                        {hasMultipleVariants ? (
                          <span className="text-base font-bold leading-tight text-ecommerce-text-primary">
                            {CurrencyViewer(minSellPrice, product.currencyType || shopCurrency)}
                            <span className="mx-0.5 text-ecommerce-text-muted">–</span>
                            {CurrencyViewer(maxSellPrice, product.currencyType || shopCurrency)}
                          </span>
                        ) : (
                          <>
                            <span className="text-lg font-bold text-ecommerce-text-primary">
                              {CurrencyViewer(minSellPrice, product.currencyType || shopCurrency)}
                            </span>
                            {cheapestVariant.oldSellPrice > 0 &&
                              cheapestVariant.oldSellPrice > cheapestVariant.sellPrice && (
                                <span className="text-xs text-ecommerce-text-muted line-through">
                                  {CurrencyViewer(
                                    cheapestVariant.oldSellPrice,
                                    product.currencyType || shopCurrency,
                                  )}
                                </span>
                              )}
                          </>
                        )}
                      </div>
                      {savings > 0 && (
                        <span className="text-xs font-medium text-ecommerce-emerald">
                          {t('homepage.common.saveAmount', {
                            amount: CurrencyViewer(savings, product.currencyType || shopCurrency),
                          })}
                        </span>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handleCompare}
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-all sm:hidden ${inCompare
                      ? 'border-ecommerce-teal/30 bg-ecommerce-teal/5 text-ecommerce-teal'
                      : 'border-ecommerce-border text-ecommerce-text-secondary'
                    }`}
                  aria-label={inCompare ? t('homepage.compare.remove') : t('homepage.common.compare')}
                >
                  <GitCompareArrows size={15} />
                </button>
                <button
                  type="button"
                  onClick={handleQuickView}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-ecommerce-border text-ecommerce-text-secondary transition-all sm:hidden"
                  aria-label={t('homepage.common.quickView')}
                >
                  <Eye size={15} />
                </button>
                {!product.disableWishlistButton && (
                  <button
                    type="button"
                    onClick={handleWishlist}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-all sm:hidden ${wishlisted
                        ? 'border-ecommerce-rose/40 bg-ecommerce-rose/10 text-ecommerce-rose'
                        : 'border-ecommerce-border text-ecommerce-text-secondary'
                      }`}
                    aria-label={
                      wishlisted
                        ? t('homepage.common.removeFromWishlist')
                        : t('homepage.common.addToWishlist')
                    }
                  >
                    <Heart
                      size={15}
                      className={wishlisted ? 'fill-ecommerce-rose text-ecommerce-rose' : ''}
                    />
                  </button>
                )}
                {!product.disableBuyButton && !wrongUnit && (
                  <Button
                    disabled={wrongUnit || totalStock === 0}
                    onClick={handleAddToCart}
                    size="sm"
                    className={`h-9 min-w-0 flex-1 gap-1.5 rounded-lg px-2 text-sm font-medium transition-colors duration-200 active:scale-[0.98] ripple btn-shine sm:h-10 sm:flex-none sm:px-4 ${justAdded
                        ? 'bg-ecommerce-emerald text-white hover:bg-ecommerce-emerald'
                        : 'bg-ecommerce-red text-white hover:bg-ecommerce-red/90'
                      }`}
                    aria-label={justAdded ? t('homepage.common.added') : t('homepage.common.addToCart')}
                  >
                    {justAdded ? <Check size={16} /> : <ShoppingCart size={16} />}
                    <span className="">
                      {justAdded ? t('homepage.common.added') : t('homepage.common.addToCart')}
                    </span>
                  </Button>
                )}
              </div>
            </div>
            </div>
          </div>
        </motion.div>
      </div>
    </a>
  );
}