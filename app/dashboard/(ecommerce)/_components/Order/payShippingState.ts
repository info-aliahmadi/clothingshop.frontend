import PaymentStatus from '@root/app/types/enums/PaymentStatus';

/** Resolved shipping-fee timing shown in the admin order screens. */
export type PayShippingState = 'free' | 'now' | 'onDelivery';

export function resolvePayShippingState(
  shippingAmount: number | null | undefined,
  payShippingNow: boolean | null | undefined,
): PayShippingState {
  if ((shippingAmount ?? 0) <= 0) return 'free';
  return payShippingNow !== false ? 'now' : 'onDelivery';
}

export function isPayShippingTimingLocked(paymentStatusId: PaymentStatus): boolean {
  return (
    paymentStatusId === PaymentStatus.Paid ||
    paymentStatusId === PaymentStatus.PartiallyRefunded ||
    paymentStatusId === PaymentStatus.Refunded
  );
}

export function payShippingStateLabelKey(state: PayShippingState): string {
  switch (state) {
    case 'free':
      return 'fields.order.freeShipping';
    case 'now':
      return 'fields.order.payShippingNow';
    case 'onDelivery':
      return 'fields.order.payShippingOnDelivery';
  }
}

export function payShippingStateDescriptionKey(state: PayShippingState, locked: boolean): string {
  if (locked && state !== 'free') return 'fields.order.payShippingLocked';
  switch (state) {
    case 'free':
      return 'fields.order.freeShipping';
    case 'now':
      return 'fields.order.payShippingNowDesc';
    case 'onDelivery':
      return 'fields.order.payShippingOnDeliveryDesc';
  }
}
