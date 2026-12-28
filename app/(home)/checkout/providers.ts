import PaymentProvider from '@root/app/types/enums/PaymentProvider';
import {CreditCard, Shield} from 'lucide-react';
import PaymentMethod from '@root/app/types/enums/PaymentMethod';

// Checkout and review share one explicit list. Unknown methods cannot be submitted.
export function checkoutProvider({method, provider}: {method: PaymentMethod | null; provider: PaymentProvider | null}) {
  if (method !== PaymentMethod.Online) return null;
  switch (provider) {
    case PaymentProvider.Zarinpal: return {Icon: CreditCard, label: 'Zarinpal'};
    case PaymentProvider.PayPal: return {Icon: Shield, labelKey: 'paypal' as const};
    default: return null;
  }
}
