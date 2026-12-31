'use client';

import {useShopSettings} from '@root/app/ShopSettingsProvider';
import {useTranslations} from 'next-intl';
import {useSession} from 'next-auth/react';
import OrderService from '../../_service/OrderService';
import Dialog from '@dashboard/_components/ResponsiveDialog';
import DialogTitle from '@mui/material/DialogTitle';
import CloseIcon from '@mui/icons-material/Close';
import IconButton from '@mui/material/IconButton';
import {useEffect, useState} from 'react';
import TextField from '@mui/material/TextField';
import Grid from '@mui/material/Grid';
import {Stack} from '@mui/system';
import MainCard from '@dashboard/_components/MainCard';
import PaymentStatusView from './PaymentStatusView';
import OrderStoreCreditSummary from './OrderStoreCreditSummary';
import PaymentViewModel from '../../_types/Order/PaymentViewModel';
import PaymentStatus from '@root/app/types/enums/PaymentStatus';
import CurrencyTypes from '@root/app/types/enums/CurrencyTypes';
import {CircularProgress, Typography} from '@mui/material';

export default function PaymentDetail({
  orderId,
  finalPrice = 0,
  storeCreditAmount = 0,
  currency: suppliedCurrency,
  open,
  setOpen,
}: {
  orderId: number;
  finalPrice?: number;
  storeCreditAmount?: number | null;
  currency?: CurrencyTypes;
  open: boolean;
  setOpen: (open: boolean) => void;
  refetch?: () => void;
}) {
  const {currencyType: shopCurrency} = useShopSettings();
  const currency = suppliedCurrency ?? shopCurrency;
  const t = useTranslations('');
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const orderService = new OrderService(jwt ?? '');
  const [payment, setPayment] = useState<PaymentViewModel | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fieldsName = 'fields.order.';
  const credit = Math.max(0, storeCreditAmount ?? 0);

  useEffect(() => {
    if (!open || orderId <= 0) {
      setPayment(null);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);
    orderService
      .getOrderPaymentById(orderId)
      .then((result) => {
        if (result.succeeded !== true || !result.data) {
          setPayment(null);
          const message = result.message ?? '';
          const isPaymentMissing =
            !result.data || /payment not found/i.test(message);
          if (isPaymentMissing && credit > 0) {
            setError(null);
            return;
          }
          setError(
            isPaymentMissing
              ? null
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
  }, [orderId, open, credit]);

  const onClose = () => {
    setOpen(false);
    setPayment(null);
    setError(null);
  };

  return (
    <Dialog open={open} fullWidth onClose={onClose}>
      <DialogTitle>
        {t('dialog.payment.title')}
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{
            position: 'absolute',
            right: 8,
            top: 8,
            color: (theme) => theme.palette.grey[500],
          }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Grid container sx={{justifyContent: 'center', p: 2}}>
        <Grid size={12}>
          <MainCard>
            {loading && (
              <Stack sx={{alignItems: 'center', py: 3}}>
                <CircularProgress size={28} />
              </Stack>
            )}
            {!loading && error && (
              <Typography color="error" variant="body2">
                {error}
              </Typography>
            )}
            {!loading && !error && (
              <Stack spacing={2}>
                {credit > 0 && (
                  <OrderStoreCreditSummary
                    finalPrice={finalPrice}
                    storeCreditAmount={credit}
                    currency={currency}
                  />
                )}
                {payment ? (
                  <Grid container spacing={3}>
                    <Grid size={{xs: 12, md: 4}}>
                      <TextField
                        fullWidth
                        id="transactionTrackingCode"
                        label={t(fieldsName + 'transactionTrackingCode')}
                        value={payment.transactionTrackingCode || ''}
                        disabled
                      />
                    </Grid>
                    <Grid size={{xs: 12, md: 4}}>
                      <TextField
                        fullWidth
                        id="paymentTrackingCode"
                        label={t(fieldsName + 'paymentTrackingCode')}
                        value={payment.paymentTrackingCode || ''}
                        disabled
                      />
                    </Grid>
                    <Grid size={{xs: 12, md: 4}}>
                      <TextField
                        fullWidth
                        id="paymentDateUtcToString"
                        label={t(fieldsName + 'paymentDateUtc')}
                        value={
                          payment.paymentDateUtcToString ||
                          payment.paymentDateUtc ||
                          ''
                        }
                        disabled
                      />
                    </Grid>
                    <Grid size={{xs: 12, md: 4}}>
                      <TextField
                        fullWidth
                        id="paymentTypeTitle"
                        label={t(fieldsName + 'paymentTypeTitle')}
                        value={payment.paymentTypeTitle || ''}
                        disabled
                      />
                    </Grid>
                    <Grid size={{xs: 12, md: 4}}>
                      <TextField
                        fullWidth
                        id="cardName"
                        label={t(fieldsName + 'cardName')}
                        value={payment.cardName || ''}
                        disabled
                      />
                    </Grid>
                    <Grid size={{xs: 12, md: 4}}>
                      <TextField
                        fullWidth
                        id="cardNumber"
                        label={t(fieldsName + 'cardNumber')}
                        value={payment.cardNumber || ''}
                        disabled
                      />
                    </Grid>
                    <Grid size={12}>
                      <PaymentStatusView
                        paymentStatus={payment.status as PaymentStatus | null}
                      />
                    </Grid>
                  </Grid>
                ) : credit > 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    {t('fields.order.noGatewayPaymentCreditOnly')}
                  </Typography>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    {t('fields.order.noPayment')}
                  </Typography>
                )}
              </Stack>
            )}
          </MainCard>
        </Grid>
      </Grid>
    </Dialog>
  );
}
