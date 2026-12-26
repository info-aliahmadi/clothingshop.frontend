'use client';

import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import {Cancel, FileDownload, ArrowBack} from '@mui/icons-material';
import {useTranslations} from 'next-intl';
import {useSession} from 'next-auth/react';
import {useRouter} from 'next/navigation';
import MainCard from '@dashboard/_components/MainCard';
import OrderModel from '../../_types/Order/OrderModel';
import OrderStatusView from './OrderStatusView';
import PaymentStatusView from './PaymentStatusView';
import ShippingStatusView from './ShippingStatusView';
import {DateTimeViewer} from '@root/utils/DateViewer';
import CONFIG from '@root/config';

export default function OrderPageHeader({
  order,
  onCancel,
  onInvoice,
  cancelling,
  invoicing,
}: Readonly<{
  order: OrderModel;
  onCancel: () => void;
  onInvoice: () => void;
  cancelling?: boolean;
  invoicing?: boolean;
}>) {
  const t = useTranslations('');
  const router = useRouter();
  const {data: session} = useSession();
  const lang = session?.user.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;
  const fields = 'fields.order.';

  return (
    <MainCard contentSX={{p: {xs: 2, sm: 2.5}}}>
      <Stack spacing={2}>
        <Stack
          direction={{xs: 'column', sm: 'row'}}
          spacing={2}
          sx={{justifyContent: 'space-between', alignItems: {xs: 'stretch', sm: 'center'}}}
        >
          <Stack direction="row" spacing={1.5} sx={{alignItems: 'center', minWidth: 0, flex: 1}}>
            <Button
              size="small"
              startIcon={<ArrowBack />}
              onClick={() => router.push('/dashboard/order/list')}
              sx={{minWidth: 0, px: 1, flexShrink: 0}}
            >
              {t('buttons.back')}
            </Button>

            <Divider orientation="vertical" flexItem sx={{display: {xs: 'none', sm: 'block'}}} />

            <Avatar
              alt={order.userName}
              src={
                order.userAvatar ? CONFIG.AVATAR_BASEPATH + order.userAvatar : undefined
              }
              sx={{width: 44, height: 44, flexShrink: 0}}
            />

            <Box sx={{minWidth: 0, flex: 1}}>
              <Stack
                direction="row"
                spacing={1}
                useFlexGap
                sx={{alignItems: 'center', flexWrap: 'wrap'}}
              >
                <Typography
                  variant="h4"
                  sx={{fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.2}}
                >
                  {t('pages.orderDetail')} #{order.id}
                </Typography>
                {order.deleted && (
                  <Chip size="small" color="error" label={t(fields + 'deleted')} />
                )}
              </Stack>
              <Typography variant="body2" color="text.secondary" noWrap sx={{mt: 0.25}}>
                {order.userName || '—'}
                {order.userEmail ? ` · ${order.userEmail}` : ''}
                {' · '}
                {DateTimeViewer(lang, order.createdOnUtc)}
              </Typography>
            </Box>
          </Stack>

          <Stack
            direction="row"
            spacing={1}
            useFlexGap
            sx={{flexWrap: 'wrap', justifyContent: {xs: 'stretch', sm: 'flex-end'}, flexShrink: 0}}
          >
            <Button
              variant="contained"
              startIcon={<FileDownload />}
              disabled={invoicing}
              onClick={onInvoice}
              sx={{flex: {xs: '1 1 auto', sm: '0 0 auto'}}}
            >
              {t('buttons.order.invoice')}
            </Button>
            <Button
              variant="outlined"
              color="error"
              startIcon={<Cancel />}
              disabled={cancelling}
              onClick={onCancel}
              sx={{flex: {xs: '1 1 auto', sm: '0 0 auto'}}}
            >
              {t('buttons.order.cancel')}
            </Button>
          </Stack>
        </Stack>

        <Divider />

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(3, minmax(0, 1fr))',
            },
            gap: 1.25,
          }}
        >
          <StatusTile label={t(fields + 'orderStatusId')}>
            <OrderStatusView status={order.orderStatusId} />
          </StatusTile>
          <StatusTile label={t(fields + 'paymentStatusId')}>
            <PaymentStatusView paymentStatus={order.paymentStatusId} />
          </StatusTile>
          <StatusTile label={t(fields + 'shippingStatusId')}>
            <ShippingStatusView status={order.shippingStatusId} />
          </StatusTile>
        </Box>
      </Stack>
    </MainCard>
  );
}

function StatusTile({
  label,
  children,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Box
      sx={{
        px: 1.5,
        py: 1.25,
        borderRadius: 2,
        border: 1,
        borderColor: 'divider',
        bgcolor: 'background.paper',
        minHeight: 56,
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        gap: 1,
      }}
    >
      <Typography variant="caption" color="text.secondary" sx={{fontWeight: 600}}>
        {label}
      </Typography>
      <Stack direction="row" sx={{alignItems: 'center'}}>
        {children}
      </Stack>
    </Box>
  );
}
