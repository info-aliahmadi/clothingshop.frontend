'use client';
import { useState } from 'react';

import FormHelperText from '@mui/material/FormHelperText';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import Stack from '@mui/material/Stack';
import Save from '@mui/icons-material/Save';

import * as Yup from 'yup';
import { Formik } from 'formik';

import { useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';

import setServerErrors from '@root/utils/setServerErrors';
import Notify from '@dashboard/_components/@extended/Notify';
import OrderService from '../../_service/OrderService';
import SelectPaymentStatus from './SelectPaymentStatus';
import SelectShippingStatus from './SelectShippingStatus';
import SelectOrderStatus from './SelectOrderStatus';
import SelectShippingMethod from './SelectShippingMethod';
import AnimateButton from '@dashboard/_components/@extended/AnimateButton';
import { Button, FormControlLabel, Switch } from '@mui/material';

import { MRT_Row } from 'material-react-table';
import OrderModel from '../../_types/Order/OrderModel';
import OrderChangeStatusModel from '../../_types/Order/OrderChangeStatusModel';
import PayShippingStateView from './PayShippingStateView';
import {
  isPayShippingTimingLocked,
  payShippingStateDescriptionKey,
  resolvePayShippingState,
} from './payShippingState';

type Props =
  | { order: OrderModel; row?: never; refetch: () => void }
  | { row: MRT_Row<OrderModel>; order?: never; refetch: () => void };

export default function OrderChangeStatus(props: Props) {
  const order = props.order ?? props.row!.original;
  const { refetch } = props;
  const t = useTranslations('');
  const { data: session } = useSession();
  const jwt = session?.accessToken;
  const orderService = new OrderService(jwt ?? '');
  const [fieldsName, buttonName] = ['fields.order.', 'buttons.'];
  const [notify, setNotify] = useState<NotifyProps>({ open: false });
  const shippingTimingLocked = isPayShippingTimingLocked(order.paymentStatusId);

  const handleSubmit = (values: OrderChangeStatusModel, setErrors: (errors: any) => void, setSubmitting: (open: boolean) => void) => {
    orderService
      .updateOrderState(values)
      .then((result) => {
        if (result.succeeded !== true) {
          const errorDescription =
            result.errors?.map((x) => x.description).filter(Boolean).join('\n') ||
            result.message ||
            t('notification.error-description');
          setNotify({ open: true, type: 'error', description: errorDescription });
          return;
        }
        setNotify({ open: true });
        refetch();
      })
      .catch((error) => {
        setErrors(setServerErrors(error));
        setNotify({ open: true, type: 'error', description: error?.message || error });
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />

      <Formik
        initialValues={
          {
            orderId: order.id,
            paymentStatusId: order.paymentStatusId,
            shippingMethodId: order.shippingMethodId,
            payShippingNow: order.payShippingNow !== false,
            orderStatusId: order.orderStatusId,
            shippingStatusId: order.shippingStatusId,
            paymentMethodId: order.paymentMethodId ?? null
          } as OrderChangeStatusModel
        }
        enableReinitialize={true}
        validationSchema={Yup.object().shape({
          paymentStatusId: Yup.number().nullable().required(t('validation.requiredField')),
          orderStatusId: Yup.number().nullable().required(t('validation.requiredField'))
        })}
        onSubmit={(values, { setErrors, setStatus, setSubmitting }) => {
          try {
            setSubmitting(true);
            handleSubmit(values as OrderChangeStatusModel, setErrors,setSubmitting);
          } catch (err) {
            console.error(err);
            setStatus({ success: false });
            setSubmitting(false);
          }
        }}
      >
        {({ errors, setFieldValue, handleSubmit, isSubmitting, touched, values }) => {
          const payShippingState = resolvePayShippingState(order.shippingAmount, values.payShippingNow);
          return (
          <form noValidate onSubmit={handleSubmit}>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 3 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="orderStatusId">{t(fieldsName + 'orderStatusId')}</InputLabel>
                  <SelectOrderStatus
                    value={values.orderStatusId ?? undefined}
                    id="orderStatusId"
                    setFieldValue={setFieldValue}
                    error={Boolean(touched.orderStatusId && errors.orderStatusId)}
                  />
                  {touched.orderStatusId && errors.orderStatusId && (
                    <FormHelperText error>{errors.orderStatusId}</FormHelperText>
                  )}
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="paymentStatusId">{t(fieldsName + 'paymentStatusId')}</InputLabel>
                  <SelectPaymentStatus
                    value={values.paymentStatusId ?? undefined}
                    id="paymentStatusId"
                    setFieldValue={setFieldValue}
                    error={Boolean(touched.paymentStatusId && errors.paymentStatusId)}
                  />
                  {touched.paymentStatusId && errors.paymentStatusId && (
                    <FormHelperText error>{errors.paymentStatusId}</FormHelperText>
                  )}
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="shippingStatusId">{t(fieldsName + 'shippingStatusId')}</InputLabel>
                  <SelectShippingStatus
                    value={values.shippingStatusId ?? undefined}
                    id="shippingStatusId"
                    setFieldValue={setFieldValue}
                    error={Boolean(touched.shippingStatusId && errors.shippingStatusId)}
                  />
                  {touched.shippingStatusId && errors.shippingStatusId && (
                    <FormHelperText error>{errors.shippingStatusId}</FormHelperText>
                  )}
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="shippingMethodId">{t(fieldsName + 'shippingMethodId')}</InputLabel>
                  <SelectShippingMethod
                    value={values.shippingMethodId ?? undefined}
                    id="shippingMethodId"
                    setFieldValue={setFieldValue}
                    error={Boolean(touched.shippingMethodId && errors.shippingMethodId)}
                  />
                  {touched.shippingMethodId && errors.shippingMethodId && (
                    <FormHelperText error>{errors.shippingMethodId}</FormHelperText>
                  )}
                </Stack>
              </Grid>
              <Grid size={12}>
                <Stack spacing={0.5}>
                  <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                    <FormControlLabel
                      control={
                        <Switch
                          checked={payShippingState === 'now'}
                          onChange={(_, checked) => setFieldValue('payShippingNow', checked)}
                          disabled={shippingTimingLocked || payShippingState === 'free'}
                        />
                      }
                      label={t(fieldsName + 'shippingFeePayment')}
                    />
                    <PayShippingStateView
                      shippingAmount={order.shippingAmount}
                      payShippingNow={values.payShippingNow}
                    />
                    {payShippingState !== 'free' && (
                      <span>{Number(order.shippingAmount).toCurrency(order.userCurrencyType)}</span>
                    )}
                  </Stack>
                  <FormHelperText>
                    {t(payShippingStateDescriptionKey(payShippingState, shippingTimingLocked))}
                  </FormHelperText>
                </Stack>
              </Grid>
              <Grid size={12}>
                <AnimateButton>
                  <Button disabled={isSubmitting} variant="contained" color="warning" type="submit" startIcon={<Save />}>
                    {t(buttonName + 'save')}
                  </Button>
                </AnimateButton>
              </Grid>
            </Grid>
          </form>
          );
        }}
      </Formik>
    </>
  );
}
