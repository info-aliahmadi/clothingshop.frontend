import PaymentProvider from '@root/app/types/enums/PaymentProvider';
import {useTranslations} from 'next-intl';
import {checkoutProvider} from './providers';
import {useState} from 'react';
import CurrencyTypes from '@root/app/types/enums/CurrencyTypes';
import CONFIG from '@root/config';
import {useCheckoutGateway} from './gateway';

// Wallet and gift cards use the same public checkout terms. Never reuse a toman preset in USD or EUR.
export function useFunding(token?: string) {
  const {gateway, loading} = useCheckoutGateway(token);
  const t = useTranslations('homepage.paymentPage');
  const provider = checkoutProvider(gateway);
  const providerLabel = provider?.labelKey ? t(provider.labelKey) : provider?.label;
  const paymentInfo = !token || loading ? null : providerLabel ?? t('gatewayUnavailable');
  const {currency, fundingMinimum: minimum, fundingMaximum: maximum} = gateway;
  const presets = currency === CurrencyTypes.Toman ? CONFIG.CREDIT_TOPUP_PRESETS : [5, 10, 25, 50, 100, 200];
  const [selected, select] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState<number | null>(null);
  const amount = selected ?? presets[1];
  const faceValue = customAmount ?? amount;
  const amountValid = gateway.provider != null && faceValue >= minimum && faceValue <= maximum;
  return {paymentInfo, currency, minimum, maximum, presets, amount, select, customAmount, setCustomAmount, faceValue,
    amountValid, route: {paymentProviderId: gateway.provider, currencyType: currency}};
}

// PayPal carries the purpose in its return URL. Zarinpal uses the existing per-tab hint.
export function redirectToFunding(url: string, provider: PaymentProvider | null, kind: 'giftCard' | 'creditTopUp') {
  try {
    if (provider === PaymentProvider.Zarinpal) sessionStorage.setItem(CONFIG.PENDING_PAYMENT_KIND_KEY, kind);
    else sessionStorage.removeItem(CONFIG.PENDING_PAYMENT_KIND_KEY);
  } catch { /* The server still checks the purpose and owner. */ }
  window.location.href = url;
}
