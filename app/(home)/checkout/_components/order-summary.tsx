'use client';

import { useTranslations } from 'next-intl';
import { Lock, Shield, CheckCircle2 } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@(home)/_components/ui/card';
import { Button } from '@(home)/_components/ui/button';
import { Input } from '@(home)/_components/ui/input';
import { Separator } from '@(home)/_components/ui/separator';
import CurrencyInput from '@(home)/_components/shared/CurrencyInput';
import CartItem from '@root/app/(home)/_types/Order/CartItem';
import { GetImage, productPath } from '@(home)/_lib/utils';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import CONFIG from '@root/config';
import Link from 'next/link';
import { Badge } from '../../_components/ui/badge';
import DiscountDisplayModel from '@root/app/(home)/_types/Order/DiscountDisplayModel';
import {INPUT_LIMITS} from '@(home)/_lib/input-limits';

interface OrderSummaryProps {
  items: CartItem[];
  appliedPromo: string | null;
  showPromoInput: boolean;
  promoInput: string;
  promoError: string;
  subtotal: number;
  savings: number;
  shippingCost: number;
  baseShippingCost?: number;
  payShippingNow?: boolean;
  tax: number;
  discountAmount: number;
  storeCreditBalance?: number;
  storeCreditAmount?: number;
  applyStoreCredit?: boolean;
  /** null / empty = apply full available balance (capped by total) */
  storeCreditInput?: number | null;
  storeCreditAllowed?: boolean;
  onApplyStoreCreditChange?: (apply: boolean) => void;
  onStoreCreditInputChange?: (value: number | null) => void;
  giftWrap?: boolean;
  giftWrapCost?: number;
  onGiftWrapChange?: (value: boolean) => void;
  total: number;
  payableTotal?: number;
  discount?: DiscountDisplayModel | null;
  onApplyPromo: () => void;
  onRemovePromo: () => void;
  onPromoInputChange: (value: string) => void;
  onPromoInputClearError: () => void;
  onShowPromoInput: () => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
}

export function OrderSummary({
  items,
  appliedPromo,
  showPromoInput,
  promoInput,
  promoError,
  subtotal,
  savings,
  shippingCost,
  baseShippingCost = 0,
  payShippingNow = true,
  tax,
  discountAmount,
  storeCreditBalance = 0,
  storeCreditAmount = 0,
  applyStoreCredit = false,
  storeCreditInput = null,
  storeCreditAllowed = true,
  onApplyStoreCreditChange,
  onStoreCreditInputChange,
  giftWrap = false,
  giftWrapCost = 0,
  onGiftWrapChange,
  total,
  payableTotal,
  discount,
  onApplyPromo,
  onRemovePromo,
  onPromoInputChange,
  onPromoInputClearError,
  onShowPromoInput,
  onKeyDown,
}: Readonly<OrderSummaryProps>) {
  const t = useTranslations('homepage.paymentPage');
  const displayTotal = payableTotal ?? total;

  return (
    <Card className="border-ecommerce-border bg-white dark:bg-ecommerce-surface overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="text-base font-bold text-ecommerce-text-primary">
          {t('orderSummary')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Compact items list */}
        <div className="space-y-3 max-h-64 overflow-y-auto pe-1">
          {items.map((item: CartItem) => (
            <div key={item.variant.id} className="flex items-center gap-3">
              <img
                src={GetImage(item.image)}
                alt={item.name}
                className="w-12 h-12 rounded-lg object-cover border border-ecommerce-border shrink-0"
              />
              <div className="flex-1 min-w-0">
                <Link href={productPath({id: item.id, slug: item.slug})} className="text-sm font-semibold text-ecommerce-text-primary truncate">
                  {item.name}
                </Link>
                {item.variant.productAttributes?.length > 0 && (
                  <p className="text-xs text-ecommerce-text-muted mt-0.5">
                    {item.variant?.productAttributes.map((attribute, index) => (
                      <span key={attribute.id} className={"bg-ecommerce-emerald/5 text-ecommerce-emerald border-0 px-1 rounded-md" + (index > 0 ? " mx-1" : "")}>
                        {attribute.displayName}
                      </span>
                    ))}
                  </p>
                )}
                <p className="text-ecommerce-text-muted text-sm">
                  {t("quantity")} {item.quantity} × {CurrencyViewer(item.variant.sellPrice, CONFIG.DEFAULT_CURRENCY)}
                </p>
              </div>
              <span className="text-sm font-bold text-ecommerce-text-primary shrink-0">
                {CurrencyViewer((item.variant.sellPrice * item.quantity), CONFIG.DEFAULT_CURRENCY)}
              </span>
            </div>
          ))}
        </div>

        <Separator className="bg-ecommerce-border" />

        {/* Promo code */}
        <div>
          {!appliedPromo && !showPromoInput && (
            <button
              type='button'
              onClick={onShowPromoInput}
              className="text-xs font-medium text-ecommerce-red hover:underline"
            >
              {t('havePromoCode')}
            </button>
          )}
          {showPromoInput && !appliedPromo && (
            <div className="flex gap-2">
              <Input
                value={promoInput}
                onChange={(e) => { onPromoInputChange(e.target.value); onPromoInputClearError(); }}
                placeholder={t('enterCode')}
                maxLength={INPUT_LIMITS.couponCode}
                className="h-10 text-sm rounded-lg bg-ecommerce-surface-hover border-ecommerce-border"
                onKeyDown={onKeyDown}
              />
              <Button
                onClick={onApplyPromo}
                size="sm"
                className="h-10 px-3 bg-ecommerce-red hover:bg-ecommerce-red/90 text-white rounded-lg text-sm shrink-0"
              >
                {t('applyCode')}
              </Button>
            </div>
          )}
          {promoError && (
            <p className="text-xs text-red-500 mt-1">{promoError}</p>
          )}
          {appliedPromo && (
            <div className="flex items-center justify-between bg-ecommerce-emerald/10 border border-ecommerce-emerald/20 rounded-lg px-3 py-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-ecommerce-emerald" />
                <span className="text-xs font-medium text-ecommerce-emerald">
                  {appliedPromo}
                </span>
                {discount && discount.usePercentage && (
                  <>
                    <span className="text-xs text-ecommerce-emerald/70">
                      -{discount.discountPercentage}%
                    </span>
                    {discount.maximumDiscountAmount != null && discount.maximumDiscountAmount > 0 && (
                      <span className="text-xs text-ecommerce-emerald/70 mx-1">
                        {t("maxDiscount")} {CurrencyViewer(discount.maximumDiscountAmount, CONFIG.DEFAULT_CURRENCY)}
                      </span>
                    )}
                  </>
                )}
              </div>
              <button
                type='button'
                onClick={onRemovePromo}
                className="text-xs font-medium text-red-500 hover:underline"
              >
                {t('removeCode')}
              </button>
            </div>
          )}
        </div>

        <Separator className="bg-ecommerce-border" />

        {/* Totals */}
        <div className="space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-ecommerce-text-muted">{t('subtotal')}</span>
            <span className="font-medium text-ecommerce-text-primary">{CurrencyViewer(subtotal, CONFIG.DEFAULT_CURRENCY)}</span>
          </div>
          {/* {savings > 0 && (
            <div className="flex justify-between">
              <span className="text-ecommerce-emerald">{t('youSave')}</span>
              <span className="font-medium text-ecommerce-emerald">
                -{CurrencyViewer(savings, CONFIG.DEFAULT_CURRENCY)}
              </span>
            </div>
          )} */}
          <div className="flex justify-between">
            <span className="text-ecommerce-text-muted">{t('shipping')}</span>
            <span className="font-medium text-ecommerce-text-primary">
              {baseShippingCost <= 0 ? (
                <span className="text-ecommerce-emerald">{t('shippingIsFree')}</span>
              ) : payShippingNow ? (
                <span className="text-end">
                  <span className="block">{CurrencyViewer(shippingCost, CONFIG.DEFAULT_CURRENCY)}</span>
                  <span className="block text-xs font-normal text-ecommerce-text-muted">{t('payShippingNow')}</span>
                </span>
              ) : (
                <span className="text-ecommerce-text-muted">{t('payShippingOnDelivery')}</span>
              )}
            </span>
          </div>
          {tax > 0 && <div className="flex justify-between">
            <span className="text-ecommerce-text-muted">{t('tax')}</span>
            <span className="font-medium text-ecommerce-text-primary">{CurrencyViewer(tax, CONFIG.DEFAULT_CURRENCY)}</span>
          </div>}
          {discountAmount > 0 && (
            <div className="flex justify-between">
              <span className="text-ecommerce-emerald">{t('discount')}</span>
              <span className="font-medium text-ecommerce-emerald">
                -{CurrencyViewer(discountAmount, CONFIG.DEFAULT_CURRENCY)}
              </span>
            </div>
          )}
          {onGiftWrapChange && (
            <div className="rounded-lg border border-ecommerce-border bg-ecommerce-surface-hover/50 p-3">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={giftWrap}
                  onChange={(e) => onGiftWrapChange(e.target.checked)}
                  className="mt-0.5 rounded border-ecommerce-border"
                />
                <span className="text-xs text-ecommerce-text-primary">
                  {CONFIG.GIFT_WRAP_CHARGE_ENABLED
                    ? t('giftWrapPaid', {
                        amount: CurrencyViewer(
                          CONFIG.GIFT_WRAP_AMOUNT,
                          CONFIG.DEFAULT_CURRENCY,
                        ),
                      })
                    : t('giftWrapFree')}
                </span>
              </label>
            </div>
          )}
          {giftWrap && (
            <div className="flex justify-between">
              <span className="text-ecommerce-text-muted">{t('giftWrap')}</span>
              <span className="font-medium text-ecommerce-text-primary">
                {giftWrapCost > 0 ? (
                  CurrencyViewer(giftWrapCost, CONFIG.DEFAULT_CURRENCY)
                ) : (
                  <span className="text-ecommerce-emerald">{t('giftWrapFreeLabel')}</span>
                )}
              </span>
            </div>
          )}
          {storeCreditAllowed &&
            storeCreditBalance > 0 &&
            onApplyStoreCreditChange && (
              <div className="rounded-lg border border-ecommerce-border bg-ecommerce-surface-hover/50 p-3 space-y-2">
                <label className="flex items-start gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={applyStoreCredit}
                    onChange={(e) => onApplyStoreCreditChange(e.target.checked)}
                    className="mt-0.5 rounded border-ecommerce-border"
                  />
                  <span className="text-xs text-ecommerce-text-primary">
                    {t('applyStoreCredit', {
                      balance: CurrencyViewer(
                        storeCreditBalance,
                        CONFIG.DEFAULT_CURRENCY,
                      ),
                    })}
                  </span>
                </label>
                {applyStoreCredit && onStoreCreditInputChange && (
                  <CurrencyInput
                    value={storeCreditInput}
                    onChange={onStoreCreditInputChange}
                    placeholder={t('storeCreditAmountPlaceholder')}
                    className="h-9 text-sm rounded-lg bg-white dark:bg-ecommerce-surface border-ecommerce-border"
                  />
                )}
              </div>
            )}
          {storeCreditAmount > 0 && (
            <div className="flex justify-between">
              <span className="text-ecommerce-emerald">{t('storeCredit')}</span>
              <span className="font-medium text-ecommerce-emerald">
                -{CurrencyViewer(storeCreditAmount, CONFIG.DEFAULT_CURRENCY)}
              </span>
            </div>
          )}
          <Separator className="bg-ecommerce-border" />
          <div className="flex justify-between">
            <span className="text-base font-bold text-ecommerce-text-primary">{t('total')}</span>
            <span className="text-xl font-extrabold text-ecommerce-red">
              {CurrencyViewer(displayTotal, CONFIG.DEFAULT_CURRENCY)}
            </span>
          </div>
        </div>

        {baseShippingCost > 0 && payShippingNow && subtotal > 0 && (
          <p className="text-xs text-ecommerce-text-muted text-center">
            {t('shippingNote', {
              amount: CurrencyViewer(CONFIG.FREE_SHIPPING_THRESHOLD, CONFIG.DEFAULT_CURRENCY),
            })}
          </p>
        )}

        <Separator className="bg-ecommerce-border" />

        {/* Trust badges */}
        <div className="flex items-center justify-center gap-4 py-2">
          <div className="flex items-center gap-1.5 text-ecommerce-text-muted">
            <Lock size={16} />
            <span className="text-sm font-medium">{t('sslEncrypted')}</span>
          </div>
          <div className="flex items-center gap-1.5 text-ecommerce-text-muted">
            <Shield size={16} />
            <span className="text-sm font-medium">{t('secureBadge')}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
