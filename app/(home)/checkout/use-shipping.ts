import {useQuery} from '@tanstack/react-query';
import {useTranslations} from 'next-intl';
import Fetch from '@root/utils/Fetch';
import type Result from '@root/app/types/Result';
import CONFIG from '@root/config';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import type {ShippingRate} from './shipping';

// Guest components share one request. Never advertise a threshold while the rate is unknown.
export function useShipping() {
  const t = useTranslations('homepage.paymentPage');
  const {data} = useQuery({
    queryKey: ['public-shipping'],
    // Recheck the administrator's latest rates when a customer returns to the shop.
    refetchOnWindowFocus: 'always',
    refetchOnMount: 'always',
    queryFn: async () => {
      const result = await Fetch.Get<Result<ShippingRate>>(CONFIG.API_BASEPATH + '/Order/Shipping', {cache: 'no-store'});
      return result.succeeded && result.data?.shippingAvailable ? result.data : null;
    },
  });
  const title = t('standardShipping');
  if (!data) return {title, description: t('shippingAtCheckout'), rate: null};
  const description = data.shippingCost === 0 ? t('allOrdersFree')
    : data.freeShippingThreshold == null
      ? t('flatShippingRate', {amount: CurrencyViewer(data.shippingCost, data.currency)})
      : t('shippingThreshold', {amount: CurrencyViewer(data.freeShippingThreshold, data.currency)});
  return {title, description, rate: data};
}
