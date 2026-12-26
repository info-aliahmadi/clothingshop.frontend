'use client';

import { useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  DialogContent,
  DialogTitle,
  Divider,
  Link,
  Stack,
  Typography,
} from '@mui/material';
import Dialog from '@dashboard/_components/ResponsiveDialog';
import { useSession } from 'next-auth/react';
import CreditService from '../../_service/CreditService';
import AdminUserPaymentAccountsModel, {
  PaymentPurpose,
  paymentPurposeLabelKeys,
} from '../../_types/Credit/AdminUserPaymentAccountsModel';
import {
  CreditWithdrawalStatus,
  creditWithdrawalStatusLabelKeys,
} from '../../_types/Credit/CreditWithdrawalRequestModel';
import PaymentStatusView from '../Order/PaymentStatusView';
import { DateTimeViewer } from '@root/utils/DateViewer';
import CONFIG from '@root/config';
import { toast } from 'sonner';

function digitsOnly(value?: string | null): string {
  return (value ?? '').replace(/\D/g, '');
}

function last4(value?: string | null): string {
  const d = digitsOnly(value);
  return d.length >= 4 ? d.slice(-4) : '';
}

function normalizeAccount(value?: string | null): string {
  return (value ?? '').replace(/[\s\-]/g, '').toUpperCase();
}

function accountsMatch(
  currentIbanOrCard: string,
  candidate?: string | null,
): boolean {
  if (!candidate) return false;
  const a = normalizeAccount(currentIbanOrCard);
  const b = normalizeAccount(candidate);
  if (!a || !b) return false;
  if (a === b) return true;
  const a4 = last4(a);
  const b4 = last4(b);
  return Boolean(a4 && b4 && a4 === b4);
}

interface CreditUserPaymentAccountsDialogProps {
  open: boolean;
  userId: number | null;
  /** Current withdrawal IBAN/card — used to highlight matches. */
  currentIbanOrCard?: string | null;
  onClose: () => void;
}

export default function CreditUserPaymentAccountsDialog({
  open,
  userId,
  currentIbanOrCard,
  onClose,
}: Readonly<CreditUserPaymentAccountsDialogProps>) {
  const t = useTranslations('');
  const fieldsName = 'fields.creditWithdrawal.';
  const { data: session } = useSession();
  const jwt = session?.accessToken;
  const defaultLanguage =
    session?.user.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<AdminUserPaymentAccountsModel | null>(null);

  useEffect(() => {
    if (!open || userId == null || !jwt) return;
    let cancelled = false;
    setLoading(true);
    setData(null);
    const service = new CreditService(jwt);
    void service
      .getAdminUserPaymentAccounts(userId)
      .then((result) => {
        if (cancelled) return;
        if (result.succeeded && result.data) {
          setData(result.data);
        } else {
          toast.error(result.message || t('notification.error-description'));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, userId, jwt, t]);

  const current = currentIbanOrCard ?? '';

  const matchSummary = useMemo(() => {
    if (!data || !current) return { paymentMatches: 0, withdrawalMatches: 0 };
    const paymentMatches = data.payments.filter((p) =>
      accountsMatch(current, p.maskedCreditCardNumber),
    ).length;
    const withdrawalMatches = data.withdrawals.filter((w) =>
      accountsMatch(current, w.ibanOrCard),
    ).length;
    return { paymentMatches, withdrawalMatches };
  }, [data, current]);

  const paymentLabel = (purpose: PaymentPurpose, id: number) => {
    const typeLabel = t(
      paymentPurposeLabelKeys[purpose] ?? fieldsName + 'paymentsSection',
    );
    return `${typeLabel} #${id}`;
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>
        {t('buttons.creditWithdrawal.paymentAccountsTitle')}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          {current && (
            <Alert severity="info" variant="outlined">
              <Typography variant="body2">
                {t(fieldsName + 'currentAccountLabel')}:{' '}
                <Box
                  component="span"
                  sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                  {current}
                </Box>
              </Typography>
              {!loading && data && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mt: 0.5, display: 'block' }}>
                  {t(fieldsName + 'matchHint', {
                    payments: matchSummary.paymentMatches,
                    withdrawals: matchSummary.withdrawalMatches,
                  })}
                </Typography>
              )}
            </Alert>
          )}

          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={32} />
            </Box>
          )}

          {!loading && data && (
            <>
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  {t(fieldsName + 'paymentsSection')}
                </Typography>
                {data.payments.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    {t(fieldsName + 'noPayments')}
                  </Typography>
                ) : (
                  <Stack spacing={1} divider={<Divider flexItem />}>
                    {data.payments.map((p) => {
                      const match = accountsMatch(
                        current,
                        p.maskedCreditCardNumber,
                      );
                      const key = `${p.purpose}-${p.id}`;
                      const relatedId =
                        p.purpose === PaymentPurpose.Order
                          ? (p.orderId ?? p.id)
                          : p.purpose === PaymentPurpose.CreditTopUp
                            ? (p.creditTopUpId ?? p.id)
                            : (p.giftCardPurchaseId ?? p.id);
                      return (
                        <Stack
                          key={key}
                          direction={{ xs: 'column', sm: 'row' }}
                          spacing={1}
                          sx={{
                            alignItems: { sm: 'center' },
                            justifyContent: 'space-between',
                            py: 0.5,
                            px: match ? 1 : 0,
                            borderRadius: 1,
                            bgcolor: match
                              ? 'action.selected'
                              : 'transparent',
                            border: match ? '1px solid' : 'none',
                            borderColor: match
                              ? 'success.main'
                              : 'transparent',
                          }}>
                          <Stack spacing={0.25}>
                            <Stack
                              direction="row"
                              spacing={1}
                              sx={{ flexWrap: 'wrap', alignItems: 'center' }} >
                              {p.purpose === PaymentPurpose.Order &&
                                p.orderId != null ? (
                                <Link
                                  href={`/dashboard/order/${p.orderId}`}
                                  underline="hover"
                                  variant="body2"
                                  sx={{ fontWeight: 600 }}>
                                  {paymentLabel(p.purpose, p.orderId)}
                                </Link>
                              ) : (
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                  {paymentLabel(p.purpose, relatedId)}
                                </Typography>
                              )}
                              {p.status != null && (
                                <PaymentStatusView paymentStatus={p.status} />
                              )}
                              {match && (
                                <Chip
                                  size="small"
                                  color="success"
                                  label={t(fieldsName + 'accountMatch')}
                                />
                              )}
                            </Stack>
                            <Typography
                              variant="caption"
                              color="text.secondary">
                              {DateTimeViewer(
                                defaultLanguage,
                                p.paymentDateUtc ?? p.createdOnUtc,
                              )}
                              {p.paymentTrackingCode
                                ? ` · ${p.paymentTrackingCode}`
                                : ''}
                            </Typography>
                          </Stack>
                          <Stack
                            direction="row"
                            spacing={2}
                            sx={{ alignItems: 'center', flexShrink: 0 }}>
                            <Typography
                              variant="body2"
                              sx={{
                                fontFamily: 'monospace',
                                fontWeight: 600,
                              }}>
                              {p.maskedCreditCardNumber ||
                                t(fieldsName + 'noCardOnFile')}
                            </Typography>
                            <Typography variant="body2">
                              {p.amount.toCurrency(CONFIG.DEFAULT_CURRENCY)}
                            </Typography>
                          </Stack>
                        </Stack>
                      );
                    })}
                  </Stack>
                )}
              </Box>

              <Divider />

              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                  {t(fieldsName + 'priorWithdrawalsSection')}
                </Typography>
                {data.withdrawals.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    {t(fieldsName + 'noPriorWithdrawals')}
                  </Typography>
                ) : (
                  <Stack spacing={1} divider={<Divider flexItem />}>
                    {data.withdrawals.map((w) => {
                      const match = accountsMatch(current, w.ibanOrCard);
                      return (
                        <Stack
                          key={w.id}
                          direction={{ xs: 'column', sm: 'row' }}
                          spacing={1}
                          sx={{
                            alignItems: { sm: 'center' },
                            justifyContent: 'space-between',
                            py: 0.5,
                            px: match ? 1 : 0,
                            borderRadius: 1,
                            bgcolor: match
                              ? 'action.selected'
                              : 'transparent',
                            border: match ? '1px solid' : 'none',
                            borderColor: match
                              ? 'success.main'
                              : 'transparent',
                          }}>
                          <Stack spacing={0.25}>
                            <Stack
                              direction="row"
                              spacing={1}
                              sx={{ alignItems: 'center' }}>
                              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                #{w.id}
                              </Typography>
                              <Chip
                                size="small"
                                label={t(
                                  creditWithdrawalStatusLabelKeys[w.status] ??
                                  fieldsName + 'status',
                                )}
                                color={
                                  w.status === CreditWithdrawalStatus.Paid
                                    ? 'success'
                                    : w.status ===
                                      CreditWithdrawalStatus.Rejected
                                      ? 'error'
                                      : 'warning'
                                }
                                variant="outlined"
                              />
                              {match && (
                                <Chip
                                  size="small"
                                  color="success"
                                  label={t(fieldsName + 'accountMatch')}
                                />
                              )}
                            </Stack>
                            <Typography
                              variant="caption"
                              color="text.secondary">
                              {DateTimeViewer(
                                defaultLanguage,
                                w.createdOnUtc,
                              )}
                              {w.bankName ? ` · ${w.bankName}` : ''}
                              {w.accountHolderName
                                ? ` · ${w.accountHolderName}`
                                : ''}
                            </Typography>
                          </Stack>
                          <Stack
                            direction="row"
                            spacing={2}
                            sx={{ alignItems: 'center', flexShrink: 0 }}>
                            <Typography
                              variant="body2"
                              sx={{
                                fontFamily: 'monospace',
                                fontWeight: 600,
                              }}>
                              {w.ibanOrCard}
                            </Typography>
                            <Typography variant="body2">
                              {w.amount.toCurrency(CONFIG.DEFAULT_CURRENCY)}
                            </Typography>
                          </Stack>
                        </Stack>
                      );
                    })}
                  </Stack>
                )}
              </Box>
            </>
          )}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
