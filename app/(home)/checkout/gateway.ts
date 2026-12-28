import PaymentProvider from '@root/app/types/enums/PaymentProvider';
import {checkoutProvider} from './providers';
import {createContext, useContext, useEffect, useState} from 'react';
import PaymentMethod from '@root/app/types/enums/PaymentMethod';
import CurrencyTypes from '@root/app/types/enums/CurrencyTypes';
import MyOrderService from '../_services/MyOrderService';

// Public checkout terms only. Provider credentials stay on the server.
export interface CheckoutGateway {
  method: PaymentMethod | null;
  provider: PaymentProvider | null;
  currency: CurrencyTypes;
  fundingMinimum: number;
  fundingMaximum: number;
  shippingCost: number;
  freeShippingThreshold: number;
  giftWrapAmount: number;
}

// Fail closed when settings cannot be loaded. Online has numeric value zero.
const unavailable: CheckoutGateway = {
  fundingMinimum: 0, fundingMaximum: 0,
  method: null, provider: null, currency: CurrencyTypes.None, shippingCost: 0, freeShippingThreshold: 0, giftWrapAmount: 0,
};

export const GatewayContext = createContext(unavailable);
export const useGateway = () => useContext(GatewayContext);

export function useCheckoutGateway(token?: string) {
  const [gateway, setGateway] = useState<CheckoutGateway>();
  useEffect(() => {
    if (!token) return;
    // Ignore late responses after a session change or unmount.
    let active = true;
    setGateway(undefined);
    new MyOrderService(token).getCheckoutGateway().then(result => {
      // Only expose methods this storefront knows how to display and submit.
      const data = result.data;
      if (active) setGateway(result.succeeded && data && checkoutProvider(data) ? data : {...unavailable, currency: data?.currency ?? CurrencyTypes.None});
    }).catch(() => { if (active) setGateway(unavailable); });
    return () => { active = false; };
  }, [token]);
  return {gateway: gateway ?? unavailable, loading: !gateway};
}
