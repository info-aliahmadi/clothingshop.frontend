import { Chip } from '@mui/material';
import { useTranslations } from 'next-intl';
import { payShippingStateLabelKey, resolvePayShippingState } from './payShippingState';

export default function PayShippingStateView({
  shippingAmount,
  payShippingNow,
}: Readonly<{
  shippingAmount?: number | null;
  payShippingNow?: boolean | null;
}>) {
  const t = useTranslations();
  const state = resolvePayShippingState(shippingAmount, payShippingNow);
  const color = state === 'free' ? 'success' : state === 'now' ? 'info' : 'warning';

  return (
    <Chip
      label={t(payShippingStateLabelKey(state))}
      size="small"
      color={color}
    />
  );
}
