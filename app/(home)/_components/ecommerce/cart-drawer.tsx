'use client';

import {useShopSettings} from '@root/app/ShopSettingsProvider';
import {shippingFee} from '@(home)/checkout/shipping';
import {useShipping} from '@(home)/checkout/use-shipping';

import { X, Plus, Minus, ShoppingBag, ShoppingCart, Sparkles, CheckCircle2, Tag } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { ScrollArea } from '../ui/scroll-area';
import { useCartStore, useCheckoutPersistStore, useRecentStore } from '../../_lib/store';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '../ui/sheet';
import { CheckoutSheet } from './checkout-sheet';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { useState, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';
import { GetImage, productPath } from '../../_lib/utils';
import {INPUT_LIMITS} from '../../_lib/input-limits';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import { getCheapestVariant } from '../../_types/Product/ProductDisplayModel';
import { Badge } from '../ui/badge';
import { useRouter } from 'next/navigation';
import { useAddToCart, useUpdateCartQuantity, useRemoveFromCart } from '../../_hooks/use-cart-queries';
import { getAvailableStock } from '../../_types/Product/InventoryDisplayModel';
import Link from 'next/link';
import MyOrderService from '../../_services/MyOrderService';
import DiscountDisplayModel from '../../_types/Order/DiscountDisplayModel';


function YouMightAlsoLike() {
  const {currencyType: shopCurrency} = useShopSettings();
  const { items } = useCartStore();
  const { items: recentItems } = useRecentStore();
  const addToCart = useAddToCart();
  const t = useTranslations();

  // Get product suggestions based on recent views not already in cart
  const cartIds = new Set(items.map(i => i.id));
  const suggestions = recentItems
    .filter(ri => !cartIds.has(ri.id))
    .slice(0, 3);

  if (suggestions.length === 0) return null;

  return (
    <div className="mt-6 pt-4 border-t border-ecommerce-border">
      <div className="flex items-center gap-1.5 mb-3">
        <Sparkles size={12} className="text-ecommerce-amber" />
        <p className="text-xs font-semibold text-ecommerce-text-muted uppercase tracking-wider">{t('homepage.cart.suggestions')}</p>
      </div>
      <div className="space-y-2">
        {suggestions.map((item) => {
          let cheapestVariant = getCheapestVariant(item.variants);
          return <motion.div
            key={cheapestVariant.id}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2.5 p-2 rounded-xl bg-ecommerce-surface-hover/60 hover:bg-ecommerce-surface-hover transition-colors cursor-pointer group"
            onClick={() => {
              addToCart.mutate({
                id: cheapestVariant.id,
                name: item.name,
                variant: cheapestVariant,
                image: item.imagePreview,
                categories: item.categories,
                manufacturers: item.manufacturers,
              });
              toast.success(t('homepage.cart.itemAdded', { name: item.name }));
            }}
          >
            <div className="w-11 h-11 rounded-lg overflow-hidden shrink-0 bg-muted">
              <img src={GetImage(item.imagePreview)} alt={item.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-ecommerce-text-primary line-clamp-1">{item.name}</p>
              <p className="text-xs font-bold text-ecommerce-text-primary mt-0.5">{CurrencyViewer(cheapestVariant.sellPrice, cheapestVariant.currencyType || shopCurrency) ?? '0.00'}</p>
            </div>
            <div className="w-8 h-8 rounded-lg bg-ecommerce-red/10 text-ecommerce-red flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
              <ShoppingCart size={12} />
            </div>
          </motion.div>;
        })}
      </div>
    </div>
  );
}

export function CartDrawer() {
  const {currencyType: shopCurrency} = useShopSettings();
  const shipping = useShipping();
  const { items, isCartOpen, setCartOpen, totalItems, totalPrice, totalSavings } = useCartStore();
  const checkoutPersist = useCheckoutPersistStore();
  const updateCartQuantity = useUpdateCartQuantity();
  const removeFromCart = useRemoveFromCart();
  const router = useRouter();
  const { data: session } = useSession();
  const t = useTranslations();
  const total = totalItems();
  const price = totalPrice();
  // Older persisted carts may lack currency. Checkout checks every item against the active gateway.
  const currency = items[0]?.variant.currencyType || shopCurrency;
  // Hide estimates when the cart and published rate use different currencies.
  const mixed = items.some(item=>(item.variant.currencyType || shopCurrency)!==currency);
  const showShippingEstimate = !mixed && shipping.rate?.currency === currency;
  const savings = totalSavings();

  const [showPromoInput, setShowPromoInput] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);

  const discountModel = checkoutPersist.appliedDiscount;
  const appliedPromo = discountModel?.couponCode ?? null;

  const orderService = useMemo(
    () => new MyOrderService(session?.user?.accessToken ?? ''),
    [session?.user?.accessToken],
  );

  const discountAmount = useMemo(() => {
    if (!discountModel || items.length === 0) return 0;
    return orderService.calculateDiscount(discountModel, items);
  }, [discountModel, items, orderService]);

  // Free shipping uses (subtotal − discount), matching checkout / backend.
  const amountAfterDiscount = Math.max(price - discountAmount, 0);
  const threshold = shipping.rate?.freeShippingThreshold;
  const progress = threshold ? Math.min((amountAfterDiscount / threshold) * 100, 100) : 0;
  const remainingForFreeShipping = Math.max((threshold ?? 0) - amountAfterDiscount, 0);
  const hasFreeShipping = shipping.rate != null && shippingFee(shipping.rate, amountAfterDiscount) === 0;
  const finalPrice = amountAfterDiscount;

  const handleApplyPromo = useCallback(async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;

    if (!session?.user?.accessToken) {
      toast.error(t('homepage.paymentPage.loginRequired'));
      setCartOpen(false);
      router.push('/login?callbackUrl=/');
      return;
    }

    setIsApplyingPromo(true);
    setPromoError('');
    try {
      const result = await orderService.getDiscount({ couponCode: code });
      if (result.succeeded && result.data) {
        const amount = orderService.calculateDiscount(result.data, items);
        if (amount <= 0) {
          setPromoError(t('homepage.cart.invalidCoupon'));
          return;
        }
        checkoutPersist.setCheckoutPersist({ appliedDiscount: result.data as DiscountDisplayModel });
        setPromoInput('');
        setShowPromoInput(false);
        toast.success(t('homepage.cart.couponSuccess'));
      } else {
        setPromoError(result.message || t('homepage.cart.invalidCoupon'));
      }
    } catch {
      setPromoError(t('homepage.cart.invalidCoupon'));
    } finally {
      setIsApplyingPromo(false);
    }
  }, [
    promoInput,
    session?.user?.accessToken,
    orderService,
    items,
    checkoutPersist,
    t,
    setCartOpen,
    router,
  ]);

  const handleRemovePromo = useCallback(() => {
    checkoutPersist.setCheckoutPersist({ appliedDiscount: null });
    setPromoInput('');
    setPromoError('');
    setShowPromoInput(false);
  }, [checkoutPersist]);

  return (
    <Sheet open={isCartOpen} onOpenChange={setCartOpen}>
      <SheetContent className="w-full sm:max-w-md flex flex-col p-0 bg-white dark:bg-ecommerce-surface">
        {/* Header */}
        <SheetHeader className="px-6 py-4 border-b border-ecommerce-border shrink-0">
          <SheetTitle className="flex items-center gap-2 text-ecommerce-text-primary">
            <div className="w-8 h-8 rounded-lg bg-ecommerce-red/10 flex items-center justify-center">
              <ShoppingBag size={18} className="text-ecommerce-red" />
            </div>
            <div className="flex items-center gap-2">
              {t('homepage.cart.title')}
              {total > 0 && (
                <span className="text-xs font-semibold text-white bg-ecommerce-red rounded-full px-2 py-0.5">{total}</span>
              )}
            </div>
          </SheetTitle>
        </SheetHeader>

        {/* Cart Items */}
        {items.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-6 text-center py-16">
            <div className="w-20 h-20 rounded-full bg-ecommerce-surface-hover dark:bg-[#252836] flex items-center justify-center mb-4">
              <ShoppingBag size={32} className="text-ecommerce-text-muted" />
            </div>
            <h3 className="font-semibold text-ecommerce-text-primary text-lg">{t('homepage.cart.empty')}</h3>
            <p className="text-sm text-ecommerce-text-muted mt-1.5">{t('homepage.cart.emptyDesc')}</p>
            <Button
              className="mt-6 bg-ecommerce-red hover:bg-ecommerce-red/90 rounded-xl px-6 h-11 font-medium transition-all hover:scale-105 active:scale-95"
              onClick={() => {
                setCartOpen(false);
                router.push('/products');
              }}
            >
              {t('homepage.cart.startShopping')}
            </Button>
          </div>
        ) : (
          <>
            {/* Free Shipping Progress */}
            {showShippingEstimate && threshold != null && !hasFreeShipping && (
              <div className="px-6 py-3 bg-ecommerce-amber/5 border-b border-ecommerce-border">
                <p className="text-xs text-ecommerce-text-secondary mb-1.5">
                  {t('homepage.cart.awayFromFree', { amount: `${CurrencyViewer(remainingForFreeShipping, currency)}` })}
                </p>
                <div className="h-1.5 bg-ecommerce-border/50 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5, ease: 'easeOut' }}
                    className="h-full bg-gradient-to-r from-ecommerce-amber to-ecommerce-emerald rounded-full"
                  />
                </div>
              </div>
            )}
            {showShippingEstimate && hasFreeShipping && (
              <div className="px-6 py-2.5 bg-ecommerce-emerald/5 border-b border-ecommerce-border">
                <p className="text-xs text-ecommerce-emerald font-medium text-center">
                  🎉 {t('homepage.cart.freeShippingMsg')}
                </p>
              </div>
            )}

            <ScrollArea className="flex-1 min-h-0 px-6 py-4">
              <AnimatePresence mode="popLayout">
                {items.map((item) => {
                  const availableStock = getAvailableStock(item.variant.productInventory);
                  const isMaxQuantity = item.quantity >= availableStock;
                  return (
                    <motion.div
                      key={item.variant.id}
                      layout
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0 }}
                      transition={{ duration: 0.2 }}
                      className="mb-4"
                    >
                      <div className="flex gap-3 bg-ecommerce-surface-hover dark:bg-[#252836] rounded-xl p-3 hover:ring-1 hover:ring-ecommerce-border transition-all">
                        {/* Product Image */}
                        <div className="w-16 h-16 rounded-lg overflow-hidden shrink-0 bg-muted">
                          <img src={GetImage(item.image, true)} alt={item.name} className="w-full h-full object-cover" />
                        </div>

                        {/* Details */}
                        <div className="flex-1 min-w-0">
                          <Link href={productPath({id: item.variant.productId || item.id, slug: item.slug})} className="text-sm font-semibold text-ecommerce-text-primary truncate">
                            <h4 className="text-sm font-medium text-ecommerce-text-primary line-clamp-1">
                              {item.name}
                            </h4>
                          </Link>
                          <p className="text-xs text-ecommerce-text-muted mt-0.5">
                            {item.variant.productAttributes.map((attribute, index) => (
                              <Badge key={attribute.id} className={`bg-ecommerce-emerald/10 text-ecommerce-emerald border-0 text-xs font-semibold mx-0.5 ${index > 0 ? 'mx-1' : ''}`}>
                                {attribute.displayName}
                              </Badge>
                            ))}
                          </p>
                          <p className="text-xs text-ecommerce-text-muted mt-0.5">{item.categories.map(x => x.name + ",")}</p>
                          {item.variant.oldSellPrice > 0 && item.variant.oldSellPrice > item.variant.sellPrice && (
                            <p className="text-xs text-ecommerce-emerald font-medium mt-0.5">
                              {t('homepage.cart.couponApplied', { amount: `${CurrencyViewer((item.variant.oldSellPrice - item.variant.sellPrice), item.variant.currencyType || currency)}` })}
                            </p>
                          )}

                          <div className="flex items-center justify-between mt-2">
                            {/* Quantity Controls */}
                            <div className="flex items-center justify-between mt-2">
                              <div className="flex items-center gap-1 bg-white dark:bg-ecommerce-surface rounded-lg border border-ecommerce-border">
                                <button
                                  onClick={() => updateCartQuantity.mutate({ variantId: item.variant.id, quantity: item.quantity - 1 })}
                                  className="w-8 h-8 flex items-center justify-center hover:bg-ecommerce-surface-hover rounded-s-lg transition-colors"
                                  aria-label={t('homepage.common.previous')}
                                >
                                  <Minus size={12} />
                                </button>
                                <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                                <button
                                  onClick={() => updateCartQuantity.mutate({ variantId: item.variant.id, quantity: item.quantity + 1 })}
                                  disabled={isMaxQuantity}
                                  className="w-8 h-8 flex items-center justify-center hover:bg-ecommerce-surface-hover rounded-e-lg transition-colors"
                                  aria-label={t('homepage.common.next')}
                                >
                                  <Plus size={12} />
                                </button>
                              </div>
                              <span className="mx-2 text-sm ">
                                × {CurrencyViewer(item.variant.sellPrice, item.variant.currencyType || currency)}
                              </span>
                            </div>

                            {/* Price */}
                            <div className="text-end">
                              <span className="text-md font-bold text-ecommerce-text-primary">
                                {CurrencyViewer(item.variant.sellPrice * item.quantity, item.variant.currencyType || currency)}
                              </span>
                              {item.variant.oldSellPrice > 0 && (
                                <p className="text-xs text-ecommerce-text-muted line-through">
                                  {CurrencyViewer(item.variant.oldSellPrice * item.quantity, item.variant.currencyType || currency)}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Remove */}
                        <button
                          onClick={() => removeFromCart.mutate({ variantId: item.variant.id })}
                          className="self-start p-1 text-ecommerce-text-muted hover:text-ecommerce-red transition-colors"
                          aria-label={t('homepage.cart.remove')}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    </motion.div>
                  )
                })}
              </AnimatePresence>

              {/* Suggestions */}
              <YouMightAlsoLike />

            </ScrollArea>

            {/* Never sum amounts from different units or offer checkout for a mixed cart. */}
            {mixed ? <p role="alert" className="p-5">{t('pages.currencyReview.mixed')}</p> : <>
            <div className="shrink-0 border-t border-ecommerce-border bg-white dark:bg-ecommerce-surface px-6 pt-4 pb-0 space-y-3">
              {/* Promo code */}
              <div>
                {!appliedPromo && !showPromoInput && (
                  <button
                    type="button"
                    onClick={() => setShowPromoInput(true)}
                    className="text-xs font-medium text-ecommerce-red hover:underline flex items-center gap-1"
                  >
                    <Tag size={12} />
                    {t('homepage.paymentPage.havePromoCode')}
                  </button>
                )}
                {showPromoInput && !appliedPromo && (
                  <div className="space-y-1.5">
                    <div className="flex gap-2">
                      <Input
                        value={promoInput}
                        onChange={(e) => {
                          setPromoInput(e.target.value);
                          setPromoError('');
                        }}
                        placeholder={t('homepage.paymentPage.enterCode')}
                        maxLength={INPUT_LIMITS.couponCode}
                        className="h-10 text-sm rounded-lg bg-ecommerce-surface-hover border-ecommerce-border"
                        onKeyDown={(e) => e.key === 'Enter' && !isApplyingPromo && handleApplyPromo()}
                      />
                      <Button
                        onClick={handleApplyPromo}
                        disabled={isApplyingPromo || !promoInput.trim()}
                        size="sm"
                        className="h-10 px-3 bg-ecommerce-red hover:bg-ecommerce-red/90 text-white rounded-lg text-sm shrink-0 disabled:opacity-70"
                      >
                        {t('homepage.cart.applyCode')}
                      </Button>
                    </div>
                    {promoError && (
                      <p className="text-xs text-red-500">{promoError}</p>
                    )}
                  </div>
                )}
                {appliedPromo && (
                  <div className="flex items-center justify-between bg-ecommerce-emerald/10 border border-ecommerce-emerald/20 rounded-lg px-3 py-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <CheckCircle2 size={16} className="text-ecommerce-emerald shrink-0" />
                      <span className="text-xs font-medium text-ecommerce-emerald truncate">
                        {appliedPromo}
                      </span>
                      {discountModel?.usePercentage && (
                        <span className="text-xs text-ecommerce-emerald/70 shrink-0">
                          -{discountModel.discountPercentage}%
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      className="text-xs font-medium text-red-500 hover:underline shrink-0 ms-2"
                    >
                      {t('homepage.paymentPage.removeCode')}
                    </button>
                  </div>
                )}
              </div>

              {savings > 0 && (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-ecommerce-emerald/10 border border-ecommerce-emerald/10">
                  <span className="text-sm text-ecommerce-emerald font-medium">🎉 {t('homepage.cart.savings')}</span>
                  <span className="text-sm font-bold text-ecommerce-emerald">-{CurrencyViewer(savings, currency)}</span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-sm text-ecommerce-text-secondary">{t('homepage.cart.subtotal')}</span>
                <span className="text-sm font-medium text-ecommerce-text-primary">{CurrencyViewer(price, currency)}</span>
              </div>

              {discountAmount > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-ecommerce-emerald">{t('homepage.paymentPage.discount')}</span>
                  <span className="text-sm font-bold text-ecommerce-emerald">
                    -{CurrencyViewer(discountAmount, currency)}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ecommerce-text-primary">{t('homepage.cart.total')}</span>
                <span className="text-xl font-bold text-ecommerce-text-primary">{CurrencyViewer(finalPrice, currency)}</span>
              </div>

              <p className="text-xs text-ecommerce-text-muted">
                {showShippingEstimate && hasFreeShipping ? `✅ ${t('homepage.cart.freeShippingMsg')}` : ''}
              </p>
            </div>
            <CheckoutSheet />
            </>}
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
