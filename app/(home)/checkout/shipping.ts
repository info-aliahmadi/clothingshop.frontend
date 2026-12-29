import type CurrencyTypes from '@root/app/types/enums/CurrencyTypes';

export interface ShippingRate {
  shippingAvailable: boolean;
  currency: CurrencyTypes;
  shippingCost: number;
  freeShippingThreshold: number | null;
}

export type ShippingPaymentMode = 'CustomerChoice' | 'PayNow' | 'PayOnDelivery';

// Compare in minor units to keep fractional totals at the exact threshold eligible.
export function shippingFee(rate: ShippingRate, discountedSubtotal: number) {
  const threshold = rate.freeShippingThreshold;
  if (threshold != null && Math.round(discountedSubtotal * 100) >= Math.round(threshold * 100)) return 0;
  return rate.shippingCost;
}

export function collectShippingNow(mode: ShippingPaymentMode, preference: boolean) {
  return mode === 'CustomerChoice' ? preference : mode === 'PayNow';
}
