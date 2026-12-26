'use client';

import {Chip, Grid, Stack, TextField, Typography} from '@mui/material';
import {AccountBalanceWallet} from '@mui/icons-material';
import {useTranslations} from 'next-intl';
import CurrencyTypes from '@root/app/types/enums/CurrencyTypes';

export function getGatewayPaidAmount(
  finalPrice: number,
  storeCreditAmount: number | null | undefined,
): number {
  const credit = Math.max(0, storeCreditAmount ?? 0);
  return Math.max(0, finalPrice - credit);
}

export default function OrderStoreCreditSummary({
  finalPrice,
  storeCreditAmount = 0,
  currency,
  compact = false,
}: Readonly<{
  finalPrice: number;
  storeCreditAmount?: number | null;
  currency: CurrencyTypes;
  /** Inline chips for list/header; full fields for payment panels */
  compact?: boolean;
}>) {
  const t = useTranslations('');
  const credit = Math.max(0, storeCreditAmount ?? 0);
  if (credit <= 0) return null;

  const gateway = getGatewayPaidAmount(finalPrice, credit);
  const fullyByCredit = gateway <= 0;

  if (compact) {
    return (
      <Stack direction="row" spacing={0.5} useFlexGap sx={{flexWrap: 'wrap', alignItems: 'center'}}>
        <Chip
          size="small"
          icon={<AccountBalanceWallet sx={{fontSize: '16px !important'}} />}
          color={fullyByCredit ? 'success' : 'info'}
          variant="outlined"
          label={
            fullyByCredit
              ? t('fields.order.paidFullyWithStoreCredit')
              : t('fields.order.paidPartlyWithStoreCredit')
          }
        />
        <Typography variant="caption" color="text.secondary">
          {t('fields.order.storeCreditAmount')}: {credit.toCurrency(currency)}
          {!fullyByCredit && (
            <>
              {' · '}
              {t('fields.order.gatewayPaid')}: {gateway.toCurrency(currency)}
            </>
          )}
        </Typography>
      </Stack>
    );
  }

  return (
    <Grid container spacing={2}>
      <Grid size={12}>
        <Chip
          size="small"
          icon={<AccountBalanceWallet sx={{fontSize: '16px !important'}} />}
          color={fullyByCredit ? 'success' : 'info'}
          label={
            fullyByCredit
              ? t('fields.order.paidFullyWithStoreCredit')
              : t('fields.order.paidPartlyWithStoreCredit')
          }
        />
      </Grid>
      <Grid size={{xs: 12, md: 4}}>
        <TextField
          fullWidth
          size="small"
          label={t('fields.order.finalPrice')}
          value={finalPrice.toCurrency(currency)}
          disabled
        />
      </Grid>
      <Grid size={{xs: 12, md: 4}}>
        <TextField
          fullWidth
          size="small"
          label={t('fields.order.storeCreditAmount')}
          value={credit.toCurrency(currency)}
          disabled
        />
      </Grid>
      <Grid size={{xs: 12, md: 4}}>
        <TextField
          fullWidth
          size="small"
          label={t('fields.order.gatewayPaid')}
          value={gateway.toCurrency(currency)}
          disabled
        />
      </Grid>
    </Grid>
  );
}
