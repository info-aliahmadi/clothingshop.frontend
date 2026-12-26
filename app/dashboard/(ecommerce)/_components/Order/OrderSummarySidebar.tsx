'use client';

import {
  Avatar,
  Box,
  Divider,
  Stack,
  Typography,
} from '@mui/material';
import {alpha, useTheme} from '@mui/material/styles';
import {
  AccountBalanceWallet,
  CardGiftcard,
  LocalShipping,
  PersonOutlined,
  ReceiptLong,
} from '@mui/icons-material';
import {useTranslations} from 'next-intl';
import {useSession} from 'next-auth/react';
import MainCard from '@dashboard/_components/MainCard';
import OrderModel from '../../_types/Order/OrderModel';
import OrderShippingAddress from './OrderShippingAddress';
import {DateTimeViewer} from '@root/utils/DateViewer';
import CONFIG from '@root/config';
import {getGatewayPaidAmount} from './OrderStoreCreditSummary';

function MoneyRow({
  label,
  value,
  emphasize,
  muted,
  color,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  emphasize?: boolean;
  muted?: boolean;
  color?: string;
}) {
  return (
    <Stack
      direction="row"
      sx={{justifyContent: 'space-between', alignItems: 'baseline', gap: 2}}
    >
      <Typography
        variant={emphasize ? 'subtitle2' : 'body2'}
        color={muted ? 'text.secondary' : emphasize ? 'text.primary' : 'text.secondary'}
        sx={{fontWeight: emphasize ? 700 : 400}}
      >
        {label}
      </Typography>
      <Typography
        variant={emphasize ? 'subtitle1' : 'body2'}
        sx={{
          fontWeight: emphasize ? 700 : 500,
          fontVariantNumeric: 'tabular-nums',
          color: color ?? (emphasize ? 'primary.main' : 'text.primary'),
          whiteSpace: 'nowrap',
        }}
      >
        {value}
      </Typography>
    </Stack>
  );
}

function SectionTitle({
  icon,
  children,
}: {
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Stack direction="row" spacing={1} sx={{alignItems: 'center', mb: 1.5}}>
      <Box
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: 32,
          height: 32,
          borderRadius: 1.5,
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.1),
          color: 'primary.main',
          '& .MuiSvgIcon-root': {fontSize: 18},
        }}
      >
        {icon}
      </Box>
      <Typography variant="subtitle1" sx={{fontWeight: 700}}>
        {children}
      </Typography>
    </Stack>
  );
}

export default function OrderSummarySidebar({order}: Readonly<{order: OrderModel}>) {
  const t = useTranslations('');
  const theme = useTheme();
  const {data: session} = useSession();
  const lang = session?.user.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;
  const currency = order.userCurrencyType;
  const credit = Math.max(0, order.storeCreditAmount ?? 0);
  const gateway = getGatewayPaidAmount(order.finalPrice, credit);
  const fields = 'fields.order.';

  return (
    <Stack spacing={2}>
      <MainCard contentSX={{pt: 2.5}}>
        <SectionTitle icon={<ReceiptLong />}>
          {t(fields + 'orderSummary')}
        </SectionTitle>

        <Box
          sx={{
            mb: 2,
            p: 2,
            borderRadius: 2,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.12)} 0%, ${alpha(theme.palette.primary.main, 0.04)} 100%)`,
            border: 1,
            borderColor: alpha(theme.palette.primary.main, 0.16),
          }}
        >
          <Typography variant="caption" color="text.secondary">
            {t(fields + 'finalPrice')}
          </Typography>
          <Typography
            variant="h4"
            sx={{fontWeight: 800, fontVariantNumeric: 'tabular-nums', mt: 0.25}}
          >
            {order.finalPrice.toCurrency(currency)}
          </Typography>
        </Box>

        <Stack spacing={1.25}>
          <MoneyRow
            label={t(fields + 'totalAmount')}
            value={order.totalAmount.toCurrency(currency)}
          />
          {order.discountAmount > 0 && (
            <MoneyRow
              label={t(fields + 'discountAmount')}
              value={`−${order.discountAmount.toCurrency(currency)}`}
              color={theme.palette.success.main}
            />
          )}
          {order.taxAmount > 0 && (
            <MoneyRow
              label={t(fields + 'taxAmount')}
              value={order.taxAmount.toCurrency(currency)}
            />
          )}
          <MoneyRow
            label={t(fields + 'shippingAmount')}
            value={
              order.shippingAmount > 0
                ? order.shippingAmount.toCurrency(currency)
                : t(fields + 'freeShipping')
            }
            muted={order.shippingAmount <= 0}
          />
          {order.giftWrap && (
            <MoneyRow
              label={t(fields + 'giftWrap')}
              value={
                (order.giftWrapAmount ?? 0) > 0
                  ? (order.giftWrapAmount ?? 0).toCurrency(currency)
                  : t(fields + 'giftWrapFree')
              }
            />
          )}
          {credit > 0 && (
            <MoneyRow
              label={t(fields + 'storeCreditAmount')}
              value={`−${credit.toCurrency(currency)}`}
              color={theme.palette.info.main}
            />
          )}
          {order.refundedAmount > 0 && (
            <MoneyRow
              label={t(fields + 'refundedAmount')}
              value={order.refundedAmount.toCurrency(currency)}
              color={theme.palette.error.main}
            />
          )}
        </Stack>

        {(credit > 0 || order.giftWrap) && (
          <>
            <Divider sx={{my: 2}} />
            <Stack spacing={1}>
              {credit > 0 && (
                <Stack direction="row" spacing={1} sx={{alignItems: 'center'}}>
                  <AccountBalanceWallet fontSize="small" color="info" />
                  <Typography variant="caption" color="text.secondary">
                    {gateway <= 0
                      ? t(fields + 'paidFullyWithStoreCredit')
                      : `${t(fields + 'gatewayPaid')}: ${gateway.toCurrency(currency)}`}
                  </Typography>
                </Stack>
              )}
              {order.giftWrap && (
                <Stack direction="row" spacing={1} sx={{alignItems: 'center'}}>
                  <CardGiftcard fontSize="small" color="secondary" />
                  <Typography variant="caption" color="text.secondary">
                    {(order.giftWrapAmount ?? 0) > 0
                      ? `${t(fields + 'giftWrap')}: ${(order.giftWrapAmount ?? 0).toCurrency(currency)}`
                      : t(fields + 'giftWrapFree')}
                  </Typography>
                </Stack>
              )}
            </Stack>
          </>
        )}
      </MainCard>

      <MainCard contentSX={{pt: 2.5}}>
        <SectionTitle icon={<PersonOutlined />}>
          {t(fields + 'customer')}
        </SectionTitle>
        <Stack direction="row" spacing={1.5} sx={{alignItems: 'center', mb: 2}}>
          <Avatar
            alt={order.userName}
            src={order.userAvatar ? CONFIG.AVATAR_BASEPATH + order.userAvatar : undefined}
            sx={{width: 48, height: 48}}
          />
          <Box sx={{minWidth: 0}}>
            <Typography variant="subtitle2" noWrap sx={{fontWeight: 700}}>
              {order.userName || '—'}
            </Typography>
            {order.userEmail && (
              <Typography
                variant="caption"
                color="text.secondary"
                noWrap
                sx={{display: 'block'}}
              >
                {order.userEmail}
              </Typography>
            )}
          </Box>
        </Stack>
        <Stack spacing={1}>
          <Stack direction="row" sx={{justifyContent: 'space-between', gap: 1}}>
            <Typography variant="caption" color="text.secondary">
              {t(fields + 'createdOnUtc')}
            </Typography>
            <Typography variant="caption" sx={{fontWeight: 600, textAlign: 'end'}}>
              {DateTimeViewer(lang, order.createdOnUtc)}
            </Typography>
          </Stack>
          {order.customerIp && (
            <Stack direction="row" sx={{justifyContent: 'space-between', gap: 1}}>
              <Typography variant="caption" color="text.secondary">
                {t(fields + 'customerIp')}
              </Typography>
              <Typography
                variant="caption"
                dir="ltr"
                sx={{fontFamily: 'monospace', fontWeight: 600}}
              >
                {order.customerIp}
              </Typography>
            </Stack>
          )}
        </Stack>
      </MainCard>

      <MainCard contentSX={{pt: 2.5}}>
        <SectionTitle icon={<LocalShipping />}>
          {t(fields + 'shippingAddressSnapshot')}
        </SectionTitle>
        {(order.recipientName || order.recipientPhone || order.recipientEmail) && (
          <Stack spacing={0.5} sx={{mb: 1.5}}>
            {order.recipientName && (
              <Typography variant="body2" sx={{fontWeight: 600}}>
                {order.recipientName}
              </Typography>
            )}
            {order.recipientPhone && (
              <Typography variant="body2" color="text.secondary" dir="ltr">
                {order.recipientPhone}
              </Typography>
            )}
            {order.recipientEmail && (
              <Typography variant="body2" color="text.secondary">
                {order.recipientEmail}
              </Typography>
            )}
          </Stack>
        )}
        <OrderShippingAddress order={order} variant="plain" />
        {order.trackingNumber && (
          <Box
            sx={{
              mt: 1.5,
              pt: 1.5,
              borderTop: 1,
              borderColor: 'divider',
            }}
          >
            <Typography variant="caption" color="text.secondary" sx={{display: 'block'}}>
              {t(fields + 'trackingNumber')}
            </Typography>
            <Typography
              variant="body2"
              dir="ltr"
              sx={{fontFamily: 'monospace', fontWeight: 700, mt: 0.25}}
            >
              {order.trackingNumber}
            </Typography>
          </Box>
        )}
      </MainCard>
    </Stack>
  );
}
