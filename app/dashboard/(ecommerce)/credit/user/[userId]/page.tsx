'use client';

import {useShopSettings} from '@root/app/ShopSettingsProvider';
import {useCallback, useEffect, useState} from 'react';
import {useParams, useRouter} from 'next/navigation';
import {
  Box,
  Button,
  Divider,
  Grid,
  Link,
  Stack,
  Tab,
  Tabs,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  useMediaQuery,
} from '@mui/material';
import {useTheme} from '@mui/material/styles';
import {ArrowBack} from '@mui/icons-material';
import {useTranslations} from 'next-intl';
import {useSession} from 'next-auth/react';
import MainCard from '@dashboard/_components/MainCard';
import Notify from '@dashboard/_components/@extended/Notify';
import CreditService from '../../../_service/CreditService';
import AdminStoreCreditAccountModel from '../../../_types/Credit/AdminStoreCreditAccountModel';
import StoreCreditTransactionModel from '../../../_types/Credit/StoreCreditTransactionModel';
import AdminCreditTopUpModel from '../../../_types/Credit/AdminCreditTopUpModel';
import PaymentStatusView from '../../../_components/Order/PaymentStatusView';
import StoreCreditTransactionTypeView from '../../../_components/Credit/StoreCreditTransactionTypeView';
import {DateTimeViewer} from '@root/utils/DateViewer';
import CONFIG, {dashboardCompactBreakpoint} from '@root/config';
import CreditWalletLoading from './loading';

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

function TabPanel({
  children,
  value,
  index,
}: {
  children: React.ReactNode;
  value: number;
  index: number;
}) {
  if (value !== index) return null;
  return <Box sx={{pt: 2}}>{children}</Box>;
}

function TransactionLinks({
  tx,
  t,
  fieldsName,
}: {
  tx: StoreCreditTransactionModel;
  t: (key: string) => string;
  fieldsName: string;
}) {
  return (
    <Stack spacing={0.25}>
      {tx.orderId != null && (
        <Link href={`/dashboard/order/${tx.orderId}`} underline="hover">
          {t(fieldsName + 'order')} #{tx.orderId}
        </Link>
      )}
      {tx.creditTopUpId != null && (
        <Link href={`/dashboard/credit/topUp/${tx.creditTopUpId}`} underline="hover">
          {t(fieldsName + 'topUp')} #{tx.creditTopUpId}
        </Link>
      )}
      {tx.giftCardId != null && (
        <Link href={`/dashboard/giftCard/${tx.giftCardId}`} underline="hover">
          {t(fieldsName + 'giftCard')} #{tx.giftCardId}
        </Link>
      )}
      {tx.reference && (
        <Typography variant="caption" color="text.secondary" sx={{wordBreak: 'break-all'}}>
          {tx.reference}
        </Typography>
      )}
      {tx.orderId == null &&
        tx.creditTopUpId == null &&
        tx.giftCardId == null &&
        !tx.reference &&
        '-'}
    </Stack>
  );
}

export default function CreditUserWalletPage() {
  const {currencyType: shopCurrency} = useShopSettings();
  const t = useTranslations('');
  const theme = useTheme();
  const isCompact = useMediaQuery(
    theme.breakpoints.down(dashboardCompactBreakpoint),
    {noSsr: true},
  );
  const params = useParams();
  const userId = Number(params?.userId);
  const router = useRouter();
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const defaultLanguage = session?.user.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;
  const service = new CreditService(jwt ?? '');

  const [account, setAccount] = useState<AdminStoreCreditAccountModel | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState(0);
  const [notify, setNotify] = useState<NotifyProps>({open: false});

  const fieldsName = 'fields.credit.';

  const load = useCallback(() => {
    if (!userId) return;
    setLoading(true);
    service
      .getAdminAccountByUserId(userId, 100)
      .then((result) => {
        if (result.succeeded !== true || !result.data) {
          setNotify({
            open: true,
            type: 'error',
            description: result.message || t('notification.error-description'),
          });
          setAccount(null);
          return;
        }
        setAccount(result.data);
      })
      .catch((error) => {
        setNotify({open: true, type: 'error', description: error?.message || error});
      })
      .finally(() => setLoading(false));
  }, [userId, jwt]);

  useEffect(() => {
    document.title = `${t('pages.creditWallet')} #${userId} - ${CONFIG.APP_HEADER}`;
    load();
  }, [userId]);

  if (loading) {
    return <CreditWalletLoading />;
  }

  if (!account) {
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

  const transactions = account.transactions ?? [];
  const topUps = account.topUps ?? [];

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />
      <Stack spacing={2}>
        <Stack direction="row" spacing={1} sx={{alignItems: 'center'}}>
          <Button startIcon={<ArrowBack />} onClick={() => router.push('/dashboard/credit/list')}>
            {t('buttons.back')}
          </Button>
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{xs: 12, md: 4}}>
            <MainCard title={t(fieldsName + 'wallet')}>
              <DetailRow label={t(fieldsName + 'user')}>
                <Stack spacing={0.25}>
                  <span>{account.userName || '-'}</span>
                  <Typography variant="caption" color="text.secondary">
                    {account.userEmail}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    ID: {account.userId}
                  </Typography>
                </Stack>
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'availableBalance')}>
                <Typography variant="h5">
                  {account.availableBalance.toCurrency(account.currencyType || shopCurrency)}
                </Typography>
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'reservedBalance')}>
                {account.reservedBalance.toCurrency(account.currencyType || shopCurrency)}
              </DetailRow>
              <Divider />
              <DetailRow label={t(fieldsName + 'updatedOnUtc')}>
                {account.updatedOnUtc
                  ? DateTimeViewer(defaultLanguage, account.updatedOnUtc)
                  : '-'}
              </DetailRow>
            </MainCard>
          </Grid>

          <Grid size={{xs: 12, md: 8}} sx={{minWidth: 0}}>
            <MainCard contentSX={{overflow: 'hidden'}}>
              <Tabs
                value={tab}
                onChange={(_, v) => setTab(v)}
                variant={isCompact ? 'scrollable' : 'standard'}
                allowScrollButtonsMobile>
                <Tab
                  label={`${t(fieldsName + 'ledger')} (${transactions.length})`}
                />
                <Tab
                  label={`${t(fieldsName + 'topUps')} (${topUps.length})`}
                />
              </Tabs>

              <TabPanel value={tab} index={0}>
                {transactions.length ? (
                  isCompact ? (
                    <Stack spacing={1.5}>
                      {transactions.map((tx) => (
                        <Box
                          key={tx.id}
                          sx={{
                            p: 1.5,
                            border: 1,
                            borderColor: 'divider',
                            borderRadius: 1,
                          }}>
                          <Stack spacing={1}>
                            <Stack
                              component="div"
                              direction="row"
                              sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}
                              spacing={1}>
                              <StoreCreditTransactionTypeView type={tx.transactionType} />
                              <Typography variant="subtitle2" sx={{flexShrink: 0}}>
                                {tx.amount.toCurrency(account.currencyType || shopCurrency)}
                              </Typography>
                            </Stack>
                            <Typography variant="caption" color="text.secondary">
                              {DateTimeViewer(defaultLanguage, tx.createdOnUtc)}
                            </Typography>
                            <Typography variant="body2">
                              {t(fieldsName + 'availableAfter')}:{' '}
                              {tx.availableBalanceAfter.toCurrency(
                                account.currencyType || shopCurrency,
                              )}
                            </Typography>
                            <TransactionLinks
                              tx={tx}
                              t={t}
                              fieldsName={fieldsName}
                            />
                          </Stack>
                        </Box>
                      ))}
                    </Stack>
                  ) : (
                    <TableContainer
                      sx={{
                        width: '100%',
                        maxWidth: '100%',
                        overflowX: 'auto',
                        '& td, & th': {whiteSpace: 'nowrap'},
                      }}>
                      <Table size="small" sx={{minWidth: 640}}>
                        <TableHead>
                          <TableRow>
                            <TableCell>{t(fieldsName + 'createdOnUtc')}</TableCell>
                            <TableCell>
                              {t(fieldsName + 'transactionType')}
                            </TableCell>
                            <TableCell align="right">
                              {t(fieldsName + 'amount')}
                            </TableCell>
                            <TableCell align="right">
                              {t(fieldsName + 'availableAfter')}
                            </TableCell>
                            <TableCell>{t(fieldsName + 'links')}</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {transactions.map((tx) => (
                            <TableRow key={tx.id}>
                              <TableCell>
                                {DateTimeViewer(
                                  defaultLanguage,
                                  tx.createdOnUtc,
                                )}
                              </TableCell>
                              <TableCell>
                                <StoreCreditTransactionTypeView
                                  type={tx.transactionType}
                                />
                              </TableCell>
                              <TableCell align="right">
                                {tx.amount.toCurrency(account.currencyType || shopCurrency)}
                              </TableCell>
                              <TableCell align="right">
                                {tx.availableBalanceAfter.toCurrency(
                                  account.currencyType || shopCurrency,
                                )}
                              </TableCell>
                              <TableCell>
                                <TransactionLinks
                                  tx={tx}
                                  t={t}
                                  fieldsName={fieldsName}
                                />
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )
                ) : (
                  <Typography color="text.secondary">
                    {t(fieldsName + 'noTransactions')}
                  </Typography>
                )}
              </TabPanel>

              <TabPanel value={tab} index={1}>
                {topUps.length ? (
                  isCompact ? (
                    <Stack spacing={1.5}>
                      {topUps.map((topUp: AdminCreditTopUpModel) => (
                        <Box
                          key={topUp.id}
                          sx={{
                            p: 1.5,
                            border: 1,
                            borderColor: 'divider',
                            borderRadius: 1,
                          }}>
                          <Stack spacing={1}>
                            <Stack
                              component="div"
                              direction="row"
                              sx={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}
                              spacing={1}>
                              <Typography variant="subtitle2">
                                #{topUp.id}
                              </Typography>
                              <Typography variant="subtitle2">
                                {topUp.amount.toCurrency(topUp.currencyType)}
                              </Typography>
                            </Stack>
                            <Typography variant="caption" color="text.secondary">
                              {DateTimeViewer(defaultLanguage, topUp.createdOnUtc)}
                            </Typography>
                            <PaymentStatusView
                              paymentStatus={topUp.paymentStatusId}
                            />
                            {topUp.paymentTrackingCode && (
                              <Typography
                                variant="caption"
                                sx={{wordBreak: 'break-all'}}>
                                {topUp.paymentTrackingCode}
                              </Typography>
                            )}
                            <Link
                              href={`/dashboard/credit/topUp/${topUp.id}`}
                              underline="hover">
                              {t('buttons.credit.open')}
                            </Link>
                          </Stack>
                        </Box>
                      ))}
                    </Stack>
                  ) : (
                    <TableContainer
                      sx={{
                        width: '100%',
                        maxWidth: '100%',
                        overflowX: 'auto',
                        '& td, & th': {whiteSpace: 'nowrap'},
                      }}>
                      <Table size="small" sx={{minWidth: 640}}>
                        <TableHead>
                          <TableRow>
                            <TableCell>{t(fieldsName + 'id')}</TableCell>
                            <TableCell>
                              {t(fieldsName + 'createdOnUtc')}
                            </TableCell>
                            <TableCell align="right">
                              {t(fieldsName + 'amount')}
                            </TableCell>
                            <TableCell>
                              {t(fieldsName + 'paymentStatusId')}
                            </TableCell>
                            <TableCell>
                              {t(fieldsName + 'paymentTrackingCode')}
                            </TableCell>
                            <TableCell>{t(fieldsName + 'links')}</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {topUps.map((topUp) => (
                            <TableRow key={topUp.id}>
                              <TableCell>#{topUp.id}</TableCell>
                              <TableCell>
                                {DateTimeViewer(
                                  defaultLanguage,
                                  topUp.createdOnUtc,
                                )}
                              </TableCell>
                              <TableCell align="right">
                                {topUp.amount.toCurrency(topUp.currencyType)}
                              </TableCell>
                              <TableCell>
                                <PaymentStatusView
                                  paymentStatus={topUp.paymentStatusId}
                                />
                              </TableCell>
                              <TableCell>
                                {topUp.paymentTrackingCode || '-'}
                              </TableCell>
                              <TableCell>
                                <Link
                                  href={`/dashboard/credit/topUp/${topUp.id}`}
                                  underline="hover">
                                  {t('buttons.credit.open')}
                                </Link>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  )
                ) : (
                  <Typography color="text.secondary">
                    {t(fieldsName + 'noTopUps')}
                  </Typography>
                )}
              </TabPanel>
            </MainCard>
          </Grid>
        </Grid>
      </Stack>
    </>
  );
}
