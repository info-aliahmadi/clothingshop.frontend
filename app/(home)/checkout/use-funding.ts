import PaymentProvider from '@root/app/types/enums/PaymentProvider';
import {useTranslations} from 'next-intl';
import {checkoutProvider} from './providers';
import {useEffect, useState} from 'react';
import {useQuery} from '@tanstack/react-query';
import Fetch from '@root/utils/Fetch';
import type Result from '@root/app/types/Result';
import type {CheckoutGateway} from './gateway';
import CONFIG from '@root/config';
import {useCheckoutGateway} from './gateway';

// Wallet and gift cards use the same public checkout terms. Never reuse a toman preset in USD or EUR.
export function useFunding(token?: string, kind: 'topUp' | 'giftCard' = 'topUp') {
  const {gateway, loading} = useCheckoutGateway(token);
  const t = useTranslations('homepage.paymentPage');
  const provider = checkoutProvider(gateway);
  const providerLabel = provider?.labelKey ? t(provider.labelKey) : provider?.label;
  const paymentInfo = !token || loading ? null : providerLabel ?? t('gatewayUnavailable');
  // Guest previews never supply the provider for an authenticated purchase.
  const guest = useQuery({
    queryKey: ['wallet-preview'], enabled: !token, refetchOnWindowFocus:'always',
    queryFn: async () => {
      const result = await Fetch.Get<Result<Pick<CheckoutGateway, 'currency' | 'wallet'>>>(
        CONFIG.API_BASEPATH + '/Order/Wallet', {cache: 'no-store'});
      return result.succeeded ? result.data ?? null : null;
    },
  });
  const {currency, wallet} = (!token && guest.data) || gateway;
  const {minimumAmount: minimum, maximumAmount: maximum, presets, enabled, precision} = wallet[kind];
  const unavailable = (token ? loading : guest.isPending) ? null : t('fundingUnavailable');
  const expiry = wallet.expirationMonths ? t('validMonths', {months: wallet.expirationMonths}) : t('neverExpires');
  const [selected, select] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState<number | null>(null);
  // A preset or typed amount belongs to the currency in which it was chosen.
  useEffect(()=>{
    select(null);
    setCustomAmount(null);
  },[currency,kind]);
  const amount = selected ?? presets[1] ?? presets[0] ?? minimum;
  const faceValue = customAmount ?? amount;
  const amountValid = enabled && (!token || gateway.provider != null) && Number(faceValue.toFixed(precision)) === faceValue && faceValue >= minimum && faceValue <= maximum;
  return {wallet, enabled, unavailable, expiry, paymentInfo, currency, minimum, maximum, presets, amount, select, customAmount, setCustomAmount, faceValue,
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
