'use client';

import {useProductCurrency} from '@root/app/ShopSettingsProvider';
import { Heart, ShoppingCart, Check, Minus, Plus, Shield, Truck, RotateCcw } from 'lucide-react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent } from '../ui/dialog';
import { useUIStore, useCartStore, useWishlistStore, useRecentStore } from '../../_lib/store';
import { useAddToCart } from '../../_hooks/use-cart-queries';
import { toast } from 'sonner';
import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { SizeGuideModal } from './size-guide-modal';
import { useTranslations } from 'next-intl';
import { useAddToWishlist, useRemoveFromWishlist } from '../../_hooks/use-wishlist-queries';
import { productPath, resolveProductImageUrls } from '../../_lib/utils';
import CONFIG from '@root/config';
import HomePageService from '../../_services/HomePageService';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import AttributeType from '@root/app/types/enums/AttributeType';
import VariantSelector from '@root/app/(home)/products/[slug]/_components/VariantSelector';
import ProductAttributes from '@root/app/(home)/products/[slug]/_components/ProductAttributes';
import ProductVariantDisplayModel from '../../_types/Product/ProductVariantDisplayModel';
import { QuickViewGallery } from './quick-view-modal-gallery';
import { QuickViewDetailSections } from './quick-view-modal-tabs';
import ProductDisplayModel, { getProductPricing } from '../../_types/Product/ProductDisplayModel';
import { getAvailableStock } from '../../_types/Product/InventoryDisplayModel';
import ReviewSummary from '../../products/[slug]/_components/ReviewSummary';

function QuickViewContent({ product: initialProduct, onClose }: Readonly<{ product: ProductDisplayModel; onClose: () => void }>) {
  
  const t = useTranslations();
  const addToCart = useAddToCart();
  const { isInWishlist } = useWishlistStore();
  const { addItem: addRecent } = useRecentStore();
  const addToWishlist = useAddToWishlist();
  const removeFromWishlist = useRemoveFromWishlist();
  const [quantity, setQuantity] = useState(1);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const detailsScrollRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: fullProduct } = useQuery({
    queryKey: ['product', initialProduct.id],
    queryFn: async () => {
      const service = new HomePageService();
      const result = await service.getProductById(initialProduct.id);
      if (!result.succeeded || !result.data) {
        throw new Error(result.message || 'Failed to fetch product');
      }
      return result.data;
    },
    staleTime: 60 * 1000,
  });

  const product = fullProduct ?? initialProduct;
  const {shopCurrency, defaultCurrency, wrongUnit} = useProductCurrency(product.currencyType);
  // Switching variants changes the amount while the product determines the display currency.
  const { cheapestVariant: defaultCheapest, totalStock } = getProductPricing(product.variants ?? []);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantDisplayModel | null>(defaultCheapest ?? null);
  const activeVariant = selectedVariant ?? defaultCheapest;
  const discount = activeVariant?.oldSellPrice ? Math.round(((activeVariant?.oldSellPrice - activeVariant.sellPrice) / activeVariant.oldSellPrice) * 100) : 0;
  const parsedTags: string[] = product.productTags || [];
  const stock = getAvailableStock(activeVariant?.productInventory);

  const wishlisted = isInWishlist(activeVariant?.id ?? 0);
  const { data: reviewsData, isLoading: reviewsLoading } = useQuery({
    queryKey: ['reviews', product.id],
    queryFn: async () => {
      const service = new HomePageService();
      const result = await service.getProductReviews(product.id);
      if (!result.succeeded) throw new Error(result.message || 'Failed to fetch reviews');
      return result.data;
    },
    staleTime: 30 * 1000,
  });

  const reviews = reviewsData || [];
  const reviewCount = reviews.length || product.approvedTotalReviews;

  const imageList = useMemo(
    () => resolveProductImageUrls(product.imagePaths, product.imagePreview),
    [product.imagePaths, product.imagePreview],
  );

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    addRecent(product);
  }, [product, addRecent]);

  useEffect(() => {
    const { cheapestVariant } = getProductPricing(product.variants ?? []);
    setSelectedVariant(cheapestVariant ?? null);
  }, [product.id, fullProduct]);

  const handleAddToCart = () => {
    if (!activeVariant) return;
    addToCart.mutate({
      id: product.id,
      name: product.name,
      slug: product.slug,
      variant: activeVariant,
      image: product.imagePreview,
      categories: product.categories,
      manufacturers: product.manufacturers,
    });
    toast.success(t('homepage.cart.itemAdded', { name: product.name }), {
      description: `${t('homepage.quickView.quantity')}: ${quantity} × ${CurrencyViewer(activeVariant.sellPrice, product.currencyType || shopCurrency)}`,
      action: { label: t('homepage.cart.viewCart'), onClick: () => useCartStore.getState().setCartOpen(true) },
    });
    setAddedToCart(true);
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    addedTimerRef.current = setTimeout(() => setAddedToCart(false), 1500);
    onClose();
  };

  const handleWishlist = () => {
    if (!activeVariant) return;
    if (wishlisted) {
      removeFromWishlist.mutate({ variantId: activeVariant.id });
    } else {
      addToWishlist.mutate({
        id: product.id,
        name: product.name,
        slug: product.slug,
        variant: activeVariant,
        image: product.imagePreview,
        categories: product.categories,
        manufacturers: product.manufacturers,
      });
    }
    toast.success(wishlisted ? t('homepage.wishlist.removed') : t('homepage.wishlist.added'));
  };

  const addToCartButton = wrongUnit ? <span className="text-xs font-medium text-ecommerce-amber">{t('pages.currencyReview.unavailable', {code: defaultCurrency})}</span> : (
    <Button
      onClick={handleAddToCart}
      disabled={stock === 0 || addedToCart || !activeVariant}
      className="flex-1 h-12 bg-ecommerce-red hover:bg-ecommerce-red/90 text-white rounded-xl font-semibold text-sm gap-2 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-50 shadow-lg shadow-ecommerce-red/10"
    >
      <AnimatePresence mode="wait">
        {addedToCart ? (
          <motion.span
            key="check"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 90 }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            className="flex items-center gap-2"
          >
            <Check size={18} />
            {t('homepage.quickView.added')}
          </motion.span>
        ) : (
          <motion.span
            key="cart"
            initial={{ opacity: 1 }}
            exit={{ scale: 0 }}
            className="flex items-center gap-2"
          >
            <ShoppingCart size={18} />
            {t('homepage.quickView.addToCart')}
          </motion.span>
        )}
      </AnimatePresence>
    </Button>
  );

  return (
    <>
      <div
        ref={detailsScrollRef}
        className="flex h-full max-h-[100dvh] flex-col overflow-y-auto overscroll-contain md:grid md:max-h-[min(90vh,880px)] md:grid-cols-[38%_62%] md:overflow-y-auto"
      >
        <div className="shrink-0 md:sticky md:top-0 md:self-start">
          <QuickViewGallery
            images={imageList}
            productName={product.name}
            discount={discount}
            totalStock={totalStock}
            wishlisted={wishlisted}
            handleWishlist={handleWishlist}
          />
        </div>

        <div className="flex flex-col p-4 pb-28 sm:p-5 md:p-6 md:pb-6">

          {product.categories?.map(category => category && (
            <span key={"category-" + category.id} className="text-xs font-medium text-ecommerce-text-muted uppercase tracking-wider pb-2">
              <span className="inline-block w-2 h-2 mx-2 rounded-full " style={{ backgroundColor: category.color }} > </span>
              <span className="text-xs font-medium text-ecommerce-text-muted uppercase tracking-wider">{category.name}</span>
            </span>))}

          <h2 className="text-lg sm:text-xl font-bold text-ecommerce-text-primary leading-tight cursor-pointer pb-2 pe-10 md:pe-0">
            <a href={productPath(product)}>{product.name}</a>
          </h2>
          {product.sku && (
            <span className="text-xs text-ecommerce-text-muted ">{t('homepage.common.sku')}: {product.sku}</span>
          )}
          {parsedTags.length > 0 && (
            <div className="flex gap-1.5 mt-2 flex-wrap">
              {parsedTags.map(tag => (
                <span key={"tag-" + tag} className="text-xs font-semibold px-2 py-0.5 rounded-md bg-ecommerce-surface-hover text-ecommerce-text-muted capitalize border border-ecommerce-border/50">{tag}</span>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 mt-3">
            <ReviewSummary
              rating={product.approvedRatingSum ? product.approvedRatingSum / product.approvedTotalReviews : 0}
              reviewCount={product.approvedTotalReviews}
              reviewsTargetId="qv-product-reviews"
              scrollRootRef={detailsScrollRef}
            />
          </div>


          {product.callForPrice ? (
            <div className="flex items-center gap-2 mt-4">
              <span className="text-xl font-bold text-ecommerce-amber">
                {t('homepage.productDetail.callForPrice')}
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-baseline gap-2 sm:gap-3 mt-4">
              <span className="text-2xl sm:text-3xl font-bold text-ecommerce-text-primary">
                {CurrencyViewer(activeVariant?.sellPrice ?? 0, product.currencyType || shopCurrency)}
              </span>
              {activeVariant?.oldSellPrice > 0 && activeVariant.oldSellPrice > activeVariant.sellPrice && (
                <>
                  <span className="text-lg text-ecommerce-text-muted line-through">{CurrencyViewer(activeVariant.oldSellPrice, product.currencyType || shopCurrency)}</span>
                  <Badge className="bg-ecommerce-emerald/10 text-ecommerce-emerald border-0 text-xs font-semibold">
                    {t('homepage.cart.savings')} {CurrencyViewer(activeVariant.oldSellPrice - activeVariant.sellPrice, product.currencyType || shopCurrency)}
                  </Badge>
                </>
              )}
            </div>
          )}

          {product.shortDescription && (
            <div
              className="text-sm text-ecommerce-text-secondary mt-3 px-3 py-2.5 rounded-xl bg-ecommerce-surface-hover border border-ecommerce-border/50 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: product.shortDescription }}
            />
          )}

          <div className="flex items-center gap-2 mt-4">
            {stock > 0 ? (
              <>
                <Check size={16} className="text-ecommerce-emerald" />
                <span className="text-sm text-ecommerce-emerald font-medium">{t('homepage.common.inStock')}</span>
                {stock < 20 && (
                  <span className="text-xs text-ecommerce-amber font-medium">— {t('homepage.common.onlyLeft', { count: stock })}</span>
                )}
              </>
            ) : (
              <span className="text-sm text-ecommerce-red font-medium">{t('homepage.common.outOfStock')}</span>
            )}
          </div>

          <div className="mt-4">
            <ProductAttributes attributes={product.attributes} compact />
          </div>

          <VariantSelector
            variants={product.variants ?? []}
            onVariantChange={(options) => {
              const selectedOptions = Array.from(options.entries()).filter(
                ([, option]) => option !== null,
              ) as Array<[AttributeType, { id: number; displayName: string; key: string }]>;

              if (selectedOptions.length === 0) {
                setSelectedVariant(defaultCheapest);
                return;
              }
              const matchingVariants = product.variants?.filter(v =>
                selectedOptions.every(([type, option]) =>
                  v.productAttributes?.some(
                    attr => attr.attributeType === type && attr.id === option.id,
                  )
                )
              ) ?? [];

              const matched = matchingVariants.find(
                v => getAvailableStock(v.productInventory) > 0,
              ) ?? matchingVariants[0] ?? null;
              setSelectedVariant(matched);
              setQuantity(current => Math.min(current, Math.max(1, getAvailableStock(matched?.productInventory))));
            }}
          />

          <div className="mt-5 flex flex-wrap items-center gap-3 sm:gap-4">
            <span className="text-sm font-medium text-ecommerce-text-primary">{t('homepage.quickView.quantity')}</span>
            <div className="flex items-center overflow-hidden rounded-xl border border-ecommerce-border">
              <button
                type="button"
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="flex h-10 w-10 items-center justify-center hover:bg-ecommerce-surface-hover transition-colors"
                aria-label={t('homepage.common.previous')}
              >
                <Minus size={16} />
              </button>
              <span className="w-12 text-center text-sm font-semibold countdown-digit">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity(Math.min(stock || 99, quantity + 1))}
                className="flex h-10 w-10 items-center justify-center hover:bg-ecommerce-surface-hover transition-colors"
                aria-label={t('homepage.common.next')}
              >
                <Plus size={16} />
              </button>
            </div>
            <span className="text-sm text-ecommerce-text-muted">
              {t('homepage.cart.total')}:{' '}
              <span className="font-bold text-ecommerce-text-primary">
                {CurrencyViewer((activeVariant?.sellPrice ?? 0) * quantity, product.currencyType || shopCurrency)}
              </span>
            </span>
          </div>

          <div className="mt-3 rounded-lg border border-ecommerce-border/40 bg-ecommerce-surface-hover/60 px-3 py-2">
            <span className="text-xs text-ecommerce-text-muted">{t('homepage.quickView.selected', { value: '' }).replace(/:\s*$/, '')} </span>
            {activeVariant?.productAttributes?.map((attr, i) => (
              <span key={attr.id}>
                {i > 0 && <span className="mx-1 text-xs text-ecommerce-text-muted">/</span>}
                <span className="text-xs font-medium text-ecommerce-text-secondary">{attr.displayName}</span>
              </span>
            ))}
            <span className="text-xs text-ecommerce-text-muted"> × {quantity}</span>
          </div>

          <div className="mt-4 hidden gap-3 md:flex">
            {addToCartButton}
            <Button
              onClick={handleWishlist}
              variant="outline"
              size="icon"
              className={`h-12 w-12 shrink-0 rounded-xl border-ecommerce-border transition-all hover:scale-105 ${wishlisted ? 'bg-ecommerce-rose/10 border-ecommerce-rose/40 text-ecommerce-rose' : ''}`}
            >
              <Heart size={18} className={wishlisted ? 'fill-ecommerce-rose text-ecommerce-rose' : ''} />
            </Button>
          </div>
          {/*   Share Section     */}
          {/* <div className="flex items-center gap-3 mt-4 pt-4 border-t border-ecommerce-border">
            <span className="text-xs font-medium text-ecommerce-text-muted flex items-center gap-1.5">
              {t('homepage.common.share')}
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(CONFIG.DOMAIN + productPath(product));
                  setCopied(true);
                  toast.success(t('homepage.common.linkCopied'));
                  setTimeout(() => setCopied(false), 2000);
                }}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-110 bg-ecommerce-surface-hover hover:bg-ecommerce-purple/10 text-ecommerce-text-secondary hover:text-ecommerce-purple"
                title={t('homepage.common.copyLink')}
              >
                {copied ? <Check size={15} className="text-green-500" /> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>}
              </button>
              <button
                onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(product.name)}&url=${encodeURIComponent(window.location.href)}`, '_blank')}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-110 bg-[#1DA1F2]/10 hover:bg-[#1DA1F2]/20 text-[#1DA1F2]"
                title={t('homepage.common.shareOn', { platform: 'Twitter' })}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
              </button>
              <button
                onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank')}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-110 bg-[#1877F2]/10 hover:bg-[#1877F2]/20 text-[#1877F2]"
                title={t('homepage.common.shareOn', { platform: 'Facebook' })}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" /></svg>
              </button>
              <button
                onClick={() => window.open(`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(window.location.href)}&description=${encodeURIComponent(product.name)}`, '_blank')}
                className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-110 bg-[#E60023]/10 hover:bg-[#E60023]/20 text-[#E60023]"
                title={t('homepage.common.shareOn', { platform: 'Pinterest' })}
              >
                <svg viewBox="0 0 24 24" fill="currentColor" width="15" height="15"><path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738a.36.36 0 01.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146C9.57 23.812 10.763 24 12.017 24c6.624 0 11.99-5.367 11.99-11.988C24.007 5.367 18.641 0 12.017 0z" /></svg>
              </button>
            </div>
          </div> */}

          {/*   Shipping Section     */}
          {/* <div className="flex flex-wrap justify-center gap-4 mt-5 pt-5 border-t border-ecommerce-border">
            <div className="flex flex-col items-center gap-1 text-center">
              <Shield size={18} className="text-ecommerce-text-muted" />
              <span className="text-sm text-ecommerce-text-muted leading-tight">{t('homepage.hero.securePayment')}</span>
            </div>
            {product.isFreeShipping && (
              <div className="flex flex-col items-center gap-1 text-center">
                <Truck size={18} className="text-ecommerce-text-muted" />
                <span className="text-sm text-ecommerce-text-muted leading-tight">{t('homepage.hero.freeShipping')}</span>
              </div>
            )}
            {!product.notReturnable && (
              <div className="flex flex-col items-center gap-1 text-center">
                <RotateCcw size={18} className="text-ecommerce-text-muted" />
                <span className="text-sm text-ecommerce-text-muted leading-tight">{t('homepage.hero.easyReturns')}</span>
              </div>
            )}
          </div> */}

          <QuickViewDetailSections
            product={product}
            reviews={reviews}
            reviewsLoading={reviewsLoading}
            reviewCount={reviewCount}
            scrollRootRef={detailsScrollRef}
          />
        </div>

        {/* Mobile sticky purchase bar */}
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 md:hidden">
          <div className="pointer-events-auto border-t border-ecommerce-border bg-white/95 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(15,23,42,0.08)] backdrop-blur-md dark:bg-ecommerce-surface/95">
            <div className="mb-2 flex items-center justify-between gap-2 text-xs text-ecommerce-text-muted">
              <span className="truncate font-medium text-ecommerce-text-primary">
                {product.name}
              </span>
              <span className="shrink-0 font-bold text-ecommerce-text-primary">
                {CurrencyViewer((activeVariant?.sellPrice ?? 0) * quantity, product.currencyType || shopCurrency)}
              </span>
            </div>
            <div className="flex gap-2">
              {addToCartButton}
              <Button
                onClick={handleWishlist}
                variant="outline"
                size="icon"
                className={`h-12 w-12 shrink-0 rounded-xl border-ecommerce-border ${wishlisted ? 'bg-ecommerce-rose/10 border-ecommerce-rose/40 text-ecommerce-rose' : ''}`}
              >
                <Heart size={18} className={wishlisted ? 'fill-ecommerce-rose text-ecommerce-rose' : ''} />
              </Button>
            </div>
          </div>
        </div>
      </div>
      <SizeGuideModal open={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} />
    </>
  );
}

export function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct } = useUIStore();

  return (
    <Dialog open={!!quickViewProduct} onOpenChange={(open) => { if (!open) setQuickViewProduct(null); }}>
      <DialogContent
        showCloseButton
        closeButtonClassName="top-3 end-3 start-auto z-50 h-10 w-10 bg-white/95 dark:bg-ecommerce-surface/95"
        className="inset-x-0 top-0 left-0 flex h-[100dvh] max-h-[100dvh] w-full max-w-none translate-x-0 translate-y-0 gap-0 overflow-hidden rounded-none border-0 p-0 data-[state=open]:zoom-in-100 data-[state=closed]:zoom-out-100 sm:inset-auto sm:top-[50%] sm:left-[50%] sm:h-auto sm:max-h-[min(90vh,880px)] sm:w-full sm:max-w-3xl sm:translate-x-[-50%] sm:translate-y-[-50%] sm:rounded-2xl sm:border sm:border-ecommerce-border"
      >
        {quickViewProduct && (
          <QuickViewContent
            key={quickViewProduct.id}
            product={quickViewProduct}
            onClose={() => setQuickViewProduct(null)}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
