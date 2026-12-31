import type {ShippingPaymentMode} from '@(home)/checkout/shipping';

export interface ShippingSettingsModel {
  currency: string;
  available: boolean;
  revision: string;
  policy: 'Free' | 'FixedRate';
  cost: number;
  freeShippingThreshold: number | null;
  paymentMode: ShippingPaymentMode;
}
