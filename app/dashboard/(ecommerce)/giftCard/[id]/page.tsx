'use client';

import {useCallback, useEffect, useState} from 'react';
import {useParams, useRouter} from 'next/navigation';
import {
  Box,
  Button,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography,
} from '@mui/material';
import {ArrowBack, Block, CheckCircleOutlined, ContentCopy} from '@mui/icons-material';
import {useTranslations} from 'next-intl';
import {useSession} from 'next-auth/react';
import MainCard from '@dashboard/_components/MainCard';
import Notify from '@dashboard/_components/@extended/Notify';
import GiftCardService from '../../_service/GiftCardService';
import AdminGiftCardModel from '../../_types/GiftCard/AdminGiftCardModel';
import GiftCardStatusView from '../../_components/GiftCard/GiftCardStatusView';
import GiftCardStatusAction, {
  GiftCardStatusActionMode,
} from '../../_components/GiftCard/GiftCardStatusAction';
import GiftCardStatus from '@root/app/types/enums/GiftCardStatus';
import {currencyLabelKeys} from '@root/app/types/enums/CurrencyTypes';
import {paymentStatusLabelKeys} from '@root/app/types/enums/PaymentStatus';
import {DateTimeViewer} from '@root/utils/DateViewer';
import CONFIG from '@root/config';
import GiftCardDetailLoading from './loading';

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

export default function GiftCardDetailPage() {
  const t = useTranslations('');
  const params = useParams();
  const giftCardId = Number(params?.id);
  const router = useRouter();
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const defaultLanguage = session?.user.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;
  const service = new GiftCardService(jwt ?? '');

  const [card, setCard] = useState<AdminGiftCardModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [notify, setNotify] = useState<NotifyProps>({open: false});
  const [statusActionOpen, setStatusActionOpen] = useState(false);
  const [statusActionMode, setStatusActionMode] = useState<GiftCardStatusActionMode>('disable');

  const fieldsName = 'fields.giftCard.';

  const loadCard = useCallback(() => {
    if (!giftCardId) return;
    setLoading(true);
    service
      .getAdminById(giftCardId)
      .then((result) => {
        if (result.succeeded !== true || !result.data) {
          setNotify({
            open: true,
            type: 'error',
            description: result.message || t('notification.error-description'),
          });
          setCard(null);
          return;
        }
        setCard(result.data);
      })
      .catch((error) => {
        setNotify({open: true, type: 'error', description: error?.message || error});
      })
      .finally(() => setLoading(false));
  }, [giftCardId, jwt]);

  useEffect(() => {
    document.title = `${t('pages.giftCardDetail')} #${giftCardId} - ${CONFIG.APP_HEADER}`;
    loadCard();
  }, [giftCardId]);

  const copyCode = () => {
    if (!card?.code) return;
    navigator.clipboard.writeText(card.code).then(() => {
      setNotify({open: true, type: 'success', description: t('buttons.copyLinkDone')});
    });
  };

  if (loading) {
    return <GiftCardDetailLoading />;
  }

  if (!card) {
    return (
      <Stack spacing={2}>
        <Notify notify={notify} setNotify={setNotify} />
        <Button startIcon={<ArrowBack />} onClick={() => router.push('/dashboard/giftCard/list')}>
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
            <Button startIcon={<ArrowBack />} onClick={() => router.push('/dashboard/giftCard/list')}>
              {t('buttons.back')}
            </Button>
          </Stack>
          {card.status === GiftCardStatus.Active && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<Block />}
              onClick={() => {
                setStatusActionMode('disable');
                setStatusActionOpen(true);
              }}>
              {t('buttons.giftCard.disable')}
            </Button>
          )}
          {card.status === GiftCardStatus.Disabled && (
            <Button
              variant="outlined"
              color="success"
              startIcon={<CheckCircleOutlined />}
              onClick={() => {
                setStatusActionMode('enable');
                setStatusActionOpen(true);
              }}>
              {t('buttons.giftCard.enable')}
            </Button>
          )}
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{xs: 12, md: 6}}>
            <MainCard title={t(fieldsName + 'overview')}>
              <DetailRow label={t(fieldsName + 'code')}>
                <Stack direction="row" spacing={1} sx={{alignItems: 'center'}}>
                  <Chip label={card.code} sx={{fontFamily: 'monospace', fontWeight: 600}} />
                  <Button size="small" startIcon={<ContentCopy />} onClick={copyCode}>
                    {t('buttons.giftCard.copyCode')}
                  </Button>
                </Stack>
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'status')}>
                <Stack direction="row" sx={{alignItems: 'center'}}>
                  <GiftCardStatusView status={card.status} />
                </Stack>
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'initialValue')}>
                {card.initialValue.toCurrency(card.currencyType)}
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'remainingValue')}>
                {card.remainingValue.toCurrency(card.currencyType)}
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'createdOnUtc')}>
                {DateTimeViewer(defaultLanguage, card.createdOnUtc)}
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'expiresOnUtc')}>
                {card.expiresOnUtc ? DateTimeViewer(defaultLanguage, card.expiresOnUtc) : '-'}
              </DetailRow>
            </MainCard>
          </Grid>

          <Grid size={{xs: 12, md: 6}}>
            <MainCard title={t(fieldsName + 'parties')}>
              <DetailRow label={t(fieldsName + 'purchasedBy')}>
                <Stack spacing={0.25}>
                  <span>{card.purchasedByUserName || '-'}</span>
                  <Typography variant="caption" color="text.secondary">
                    {card.purchasedByUserEmail}
                  </Typography>
                </Stack>
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'recipientEmail')}>
                {card.recipientEmail || '-'}
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'recipientMessage')}>
                {card.recipientMessage || '-'}
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'redeemedBy')}>
                {card.redeemedByUserName ? (
                  <Stack spacing={0.25}>
                    <span>{card.redeemedByUserName}</span>
                    <Typography variant="caption" color="text.secondary">
                      {card.redeemedByUserEmail}
                    </Typography>
                  </Stack>
                ) : (
                  '-'
                )}
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'redeemedOnUtc')}>
                {card.redeemedOnUtc ? DateTimeViewer(defaultLanguage, card.redeemedOnUtc) : '-'}
              </DetailRow>
            </MainCard>
          </Grid>

          <Grid size={12}>
            <MainCard title={t(fieldsName + 'purchase')}>
              <Grid container spacing={2}>
                <Grid size={{xs: 12, sm: 4}}>
                  <DetailRow label={t(fieldsName + 'purchaseId')}>
                    {card.purchaseId ?? '-'}
                  </DetailRow>
                </Grid>
                <Grid size={{xs: 12, sm: 4}}>
                  <DetailRow label={t(fieldsName + 'purchasePaymentStatus')}>
                    {card.purchasePaymentStatusId != null
                      ? t(paymentStatusLabelKeys[card.purchasePaymentStatusId] ?? '')
                      : '-'}
                  </DetailRow>
                </Grid>
                <Grid size={{xs: 12, sm: 4}}>
                  <DetailRow label={t(fieldsName + 'paymentDateUtc')}>
                    {card.paymentDateUtc
                      ? DateTimeViewer(defaultLanguage, card.paymentDateUtc)
                      : '-'}
                  </DetailRow>
                </Grid>
                <Grid size={{xs: 12, sm: 6}}>
                  <DetailRow label={t(fieldsName + 'paymentTrackingCode')}>
                    {card.paymentTrackingCode || '-'}
                  </DetailRow>
                </Grid>
                <Grid size={{xs: 12, sm: 6}}>
                  <DetailRow label={t(fieldsName + 'transactionTrackingCode')}>
                    {card.transactionTrackingCode || '-'}
                  </DetailRow>
                </Grid>
              </Grid>
            </MainCard>
          </Grid>
        </Grid>
      </Stack>

      <GiftCardStatusAction
        giftCardId={card.id}
        mode={statusActionMode}
        open={statusActionOpen}
        setOpen={setStatusActionOpen}
        refetch={loadCard}
      />
    </>
  );
}
