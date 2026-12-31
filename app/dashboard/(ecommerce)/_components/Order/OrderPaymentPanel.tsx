'use client';
import {useShopSettings} from '@root/app/ShopSettingsProvider';
import {withPaymentProvider} from '@root/app/types/enums/PaymentProvider';

import {useEffect, useState} from 'react';
import {Box, CircularProgress, Grid, Stack, TextField, Typography} from '@mui/material';
import {useTranslations} from 'next-intl';
import {useSession} from 'next-auth/react';
import OrderService from '../../_service/OrderService';
import PaymentViewModel from '../../_types/Order/PaymentViewModel';
import PaymentStatusView from './PaymentStatusView';
import OrderStoreCreditSummary from './OrderStoreCreditSummary';
import PaymentStatus from '@root/app/types/enums/PaymentStatus';
import CurrencyTypes from '@root/app/types/enums/CurrencyTypes';

export default function OrderPaymentPanel({
  orderId,
  active,
  finalPrice = 0,
  storeCreditAmount = 0,
  currency: suppliedCurrency,
}: Readonly<{
  orderId: number;
  active: boolean;
  finalPrice?: number;
  storeCreditAmount?: number | null;
  currency?: CurrencyTypes;
}>) {
  const {currencyType: shopCurrency} = useShopSettings();
  const currency = suppliedCurrency ?? shopCurrency;
  const t = useTranslations('');
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const service = new OrderService(jwt ?? '');
  const [payment, setPayment] = useState<PaymentViewModel | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fieldsName = 'fields.order.';
  const credit = Math.max(0, storeCreditAmount ?? 0);

  useEffect(() => {
    if (!active || orderId <= 0) return;

    setLoading(true);
    setError(null);
    service
      .getOrderPaymentById(orderId)
      .then((result) => {
        if (result.succeeded !== true || !result.data) {
          setPayment(null);
          const message = result.message ?? '';
          const isPaymentMissing =
            !result.data || /payment not found/i.test(message);
          // Credit-only orders have no gateway payment — not an error.
          if (isPaymentMissing && credit > 0) {
            setError(null);
            return;
          }
          setError(
            isPaymentMissing
              ? t('fields.order.noPayment')
              : message || t('notification.error-description'),
          );
          return;
        }
        setPayment(result.data);
      })
      .catch((err) => {
        setPayment(null);
        setError(err?.message || t('notification.error-description'));
      })
      .finally(() => setLoading(false));
  }, [active, orderId, credit]);

  if (loading) {
    return (
      <Stack sx={{alignItems: 'center', py: 2}}>
        <CircularProgress size={24} />
      </Stack>
    );
  }

  const showCredit = credit > 0;
  const showGatewayEmpty = !payment && !showCredit;

  if (error && !payment && !showCredit) {
    return (
      <Typography variant="body2" color="text.secondary">
        {error}
      </Typography>
    );
  }

  if (showGatewayEmpty) {
    return (
      <Typography variant="body2" color="text.secondary">
        {t('fields.order.noPayment')}
      </Typography>
    );
  }

  return (
    <Stack spacing={2.5}>
      {showCredit && (
        <OrderStoreCreditSummary
          finalPrice={finalPrice}
          storeCreditAmount={credit}
          currency={currency}
        />
      )}

      {payment ? (
        <Box
          sx={{
            p: {xs: 1.5, sm: 2},
            borderRadius: 2,
            border: 1,
            borderColor: 'divider',
          }}
        >
          <Stack
            direction="row"
            sx={{alignItems: 'center', justifyContent: 'space-between', mb: 2, gap: 1}}
          >
            <Typography variant="subtitle2" sx={{fontWeight: 700}}>
              {t('buttons.order.payment')}
            </Typography>
            <PaymentStatusView paymentStatus={payment.status as PaymentStatus | null} />
          </Stack>
          <Grid container spacing={2}>
            <Grid size={{xs: 12, md: 4}}>
              <TextField
                fullWidth
                size="small"
                label={t(fieldsName + 'transactionTrackingCode')}
                value={payment.transactionTrackingCode || ''}
                disabled
              />
            </Grid>
            <Grid size={{xs: 12, md: 4}}>
              <TextField
                fullWidth
                size="small"
                label={t(fieldsName + 'paymentTrackingCode')}
                value={payment.paymentTrackingCode || ''}
                disabled
              />
            </Grid>
            <Grid size={{xs: 12, md: 4}}>
              <TextField
                fullWidth
                size="small"
                label={t(fieldsName + 'paymentDateUtc')}
                value={payment.paymentDateUtcToString || payment.paymentDateUtc || ''}
                disabled
              />
            </Grid>
            <Grid size={{xs: 12, md: 4}}>
              <TextField
                fullWidth
                size="small"
                label={t(fieldsName + 'paymentTypeTitle')}
                value={withPaymentProvider(payment.paymentTypeTitle || '', payment.paymentProviderId)}
                disabled
              />
            </Grid>
            <Grid size={{xs: 12, md: 4}}>
              <TextField
                fullWidth
                size="small"
                label={t(fieldsName + 'cardName')}
                value={payment.cardName || ''}
                disabled
              />
            </Grid>
            <Grid size={{xs: 12, md: 4}}>
              <TextField
                fullWidth
                size="small"
                label={t(fieldsName + 'cardNumber')}
                value={payment.cardNumber || ''}
                disabled
              />
            </Grid>
          </Grid>
        </Box>
      ) : (
        showCredit && (
          <Typography variant="body2" color="text.secondary">
            {t('fields.order.noGatewayPaymentCreditOnly')}
          </Typography>
        )
      )}
    </Stack>
  );
}
