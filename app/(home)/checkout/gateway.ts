import type {ShippingRate, ShippingPaymentMode} from './shipping';
import ShippingMethod from '@root/app/types/enums/ShippingMethod';
import PaymentProvider from '@root/app/types/enums/PaymentProvider';
import {checkoutProvider} from './providers';
import {createContext, useContext, useEffect, useState} from 'react';
import PaymentMethod from '@root/app/types/enums/PaymentMethod';
import CurrencyTypes from '@root/app/types/enums/CurrencyTypes';
import MyOrderService from '../_services/MyOrderService';

export interface AmountPolicy {
  enabled: boolean;
  minimumAmount: number;
  maximumAmount: number;
  precision: number;
  presets: number[];
}

interface WalletPolicy {
  enabled: boolean;
  giftCardsEnabled: boolean;
  topUp: AmountPolicy;
  withdrawal: AmountPolicy;
  giftCard: AmountPolicy;
  allowCheckout: boolean;
  allowPartialPayment: boolean;
  allowRedemption: boolean;
  allowEmailDelivery: boolean;
  expirationMonths: number;
}

const disabled = {enabled: false, minimumAmount: 0, maximumAmount: 0, precision: 0, presets: []};

// Public checkout terms only. Provider credentials stay on the server.
export interface CheckoutGateway extends ShippingRate {
  method: PaymentMethod | null;
  provider: PaymentProvider | null;
  shippingRevision?: string;
  shippingMethodId: ShippingMethod;
  shippingPaymentMode: ShippingPaymentMode;
  wallet: WalletPolicy;
  giftWrapEnabled: boolean;
  giftWrapAmount: number;
}

// Fail closed when settings cannot be loaded. Online has numeric value zero.
const unavailable: CheckoutGateway = {
  wallet: {enabled: false, giftCardsEnabled: false, topUp: disabled, withdrawal: disabled, giftCard: disabled, allowCheckout: false,
    allowPartialPayment: false, allowRedemption: false, allowEmailDelivery: false, expirationMonths: 0},
  shippingAvailable: false, shippingMethodId: ShippingMethod.Ground, shippingPaymentMode: 'CustomerChoice',
  method: null, provider: null, currency: CurrencyTypes.None, shippingCost: 0, freeShippingThreshold: null, giftWrapEnabled: false, giftWrapAmount: 0,
};

export const GatewayContext = createContext(unavailable);
export const useGateway = () => useContext(GatewayContext);

export function useCheckoutGateway(token?: string) {
  // Refresh open checkout and funding pages after an administrator updates the policy.
  const [revision, refresh] = useState(0);
  useEffect(() => {
    const changed = (event:StorageEvent) => {
      if (event.key === 'hydra.wallet.updated') refresh(n=>n+1);
    };
    window.addEventListener('storage', changed);
    return () => window.removeEventListener('storage', changed);
  }, []);
  const [gateway, setGateway] = useState<CheckoutGateway>();
  useEffect(() => {
    if (!token) return;
    // Ignore late responses after a session change or unmount.
    let active = true;
    setGateway(undefined);
    new MyOrderService(token).getCheckoutGateway().then(result => {
      // Only expose methods this storefront knows how to display and submit.
      const data = result.data;
      if (active) setGateway(result.succeeded && data?.wallet
        ? checkoutProvider(data) ? data : {...data, method: null, provider: null}
        : unavailable);
    }).catch(() => { if (active) setGateway(unavailable); });
    return () => { active = false; };
  }, [token, revision]);
  return {gateway: gateway ?? unavailable, loading: !gateway};
}
