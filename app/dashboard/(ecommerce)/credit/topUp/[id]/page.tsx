'use client';

import {useCallback, useEffect, useState} from 'react';
import {useParams, useRouter} from 'next/navigation';
import {
  Box,
  Button,
  Divider,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import {AccountBalanceWallet, ArrowBack} from '@mui/icons-material';
import {useTranslations} from 'next-intl';
import {useSession} from 'next-auth/react';
import MainCard from '@dashboard/_components/MainCard';
import Notify from '@dashboard/_components/@extended/Notify';
import CreditService from '../../../_service/CreditService';
import AdminCreditTopUpModel from '../../../_types/Credit/AdminCreditTopUpModel';
import PaymentStatusView from '../../../_components/Order/PaymentStatusView';
import {currencyLabelKeys} from '@root/app/types/enums/CurrencyTypes';
import {DateTimeViewer} from '@root/utils/DateViewer';
import CONFIG from '@root/config';
import CreditTopUpLoading from './loading';

function DetailRow({label, children}: {label: string; children: React.ReactNode}) {
  return (
    <Stack spacing={0.5} sx={{py: 1}}>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Box>{children}</Box>
    </Stack>
  );
}

export default function CreditTopUpDetailPage() {
  const t = useTranslations('');
  const params = useParams();
  const topUpId = Number(params?.id);
  const router = useRouter();
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const defaultLanguage = session?.user.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;
  const service = new CreditService(jwt ?? '');

  const [topUp, setTopUp] = useState<AdminCreditTopUpModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [notify, setNotify] = useState<NotifyProps>({open: false});

  const fieldsName = 'fields.credit.';

  const load = useCallback(() => {
    if (!topUpId) return;
    setLoading(true);
    service
      .getAdminTopUpById(topUpId)
      .then((result) => {
        if (result.succeeded !== true || !result.data) {
          setNotify({
            open: true,
            type: 'error',
            description: result.message || t('notification.error-description'),
          });
          setTopUp(null);
          return;
        }
        setTopUp(result.data);
      })
      .catch((error) => {
        setNotify({open: true, type: 'error', description: error?.message || error});
      })
      .finally(() => setLoading(false));
  }, [topUpId, jwt]);

  useEffect(() => {
    document.title = `${t('pages.creditTopUpDetail')} #${topUpId} - ${CONFIG.APP_HEADER}`;
    load();
  }, [topUpId]);

  if (loading) {
    return <CreditTopUpLoading />;
  }

  if (!topUp) {
    return (
      <Stack spacing={2}>
        <Notify notify={notify} setNotify={setNotify} />
        <Button startIcon={<ArrowBack />} onClick={() => router.push('/dashboard/credit/list')}>
          {t('buttons.back')}
        </Button>
        <Typography>{t('notification.error-description')}</Typography>
      </Stack>
    );
  }

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />
      <Stack spacing={2}>
        <Stack
          direction="row"
          sx={{justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1}}>
          <Stack direction="row" spacing={1} sx={{alignItems: 'center'}}>
            <Button startIcon={<ArrowBack />} onClick={() => router.push('/dashboard/credit/list')}>
              {t('buttons.back')}
            </Button>
          </Stack>
          <Button
            variant="outlined"
            startIcon={<AccountBalanceWallet />}
            onClick={() => router.push(`/dashboard/credit/user/${topUp.userId}`)}>
            {t('buttons.credit.viewWallet')}
          </Button>
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{xs: 12, md: 6}}>
            <MainCard title={t(fieldsName + 'overview')}>
              <DetailRow label={t(fieldsName + 'amount')}>
                {topUp.amount.toCurrency(topUp.currencyType)}
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'paymentStatusId')}>
                <PaymentStatusView paymentStatus={topUp.paymentStatusId} />
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'createdOnUtc')}>
                {DateTimeViewer(defaultLanguage, topUp.createdOnUtc)}
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'paymentDateUtc')}>
                {topUp.paymentDateUtc
                  ? DateTimeViewer(defaultLanguage, topUp.paymentDateUtc)
                  : '-'}
              </DetailRow>
            </MainCard>
          </Grid>

          <Grid size={{xs: 12, md: 6}}>
            <MainCard title={t(fieldsName + 'userAndPayment')}>
              <DetailRow label={t(fieldsName + 'user')}>
                <Stack spacing={0.25}>
                  <span>{topUp.userName || '-'}</span>
                  <Typography variant="caption" color="text.secondary">
                    {topUp.userEmail}
                  </Typography>
                </Stack>
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'paymentTrackingCode')}>
                {topUp.paymentTrackingCode || '-'}
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'transactionTrackingCode')}>
                {topUp.transactionTrackingCode || '-'}
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'customerIp')}>
                {topUp.customerIp || '-'}
              </DetailRow>
            </MainCard>
          </Grid>
        </Grid>
      </Stack>
    </>
  );
}
