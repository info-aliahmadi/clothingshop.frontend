'use client';

import {useCallback, useEffect, useMemo, useState} from 'react';
import Link from 'next/link';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';
import {toast} from 'sonner';
import {
  ArrowDownToLine,
  ChevronDown,
  ChevronRight,
  Loader2,
  Plus,
  Wallet,
} from 'lucide-react';

import {Card, CardContent, CardHeader, CardTitle} from '../../_components/ui/card';
import {Button} from '../../_components/ui/button';
import {Input} from '../../_components/ui/input';
import {Label} from '../../_components/ui/label';
import CurrencyInput from '../../_components/shared/CurrencyInput';
import MyOrderService from '../../_services/MyOrderService';
import StoreCreditAccountModel from '../../_types/Order/StoreCreditAccountModel';
import StoreCreditTransactionModel, {
  StoreCreditTransactionType,
} from '../../_types/Order/StoreCreditTransactionModel';
import CreditWithdrawalRequestModel, {
  CreditWithdrawalStatus,
} from '../../_types/Order/CreditWithdrawalRequestModel';
import {OrderReturnStatus} from '../../_types/Order/OrderReturnRequestModel';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import CONFIG from '@root/config';
import {DateTimeViewer, showDistanceToNow} from '@root/utils/DateViewer';
import PaymentStatus, {
  paymentStatusLabelKeys,
} from '@root/app/types/enums/PaymentStatus';
import {resolveApiMessage} from '../../_lib/api-message';
import {Badge} from '../../_components/ui/badge';
import {WithdrawalDialog} from './withdrawal-dialog';

const PAGE_SIZE = 10;

function transactionLabelKey(type: StoreCreditTransactionType): string {
  switch (type) {
    case StoreCreditTransactionType.TopUp:
      return 'txTopUp';
    case StoreCreditTransactionType.GiftCardRedeem:
      return 'txGiftCardRedeem';
    case StoreCreditTransactionType.OrderReturnCredit:
      return 'txOrderReturnCredit';
    case StoreCreditTransactionType.Reserve:
      return 'txReserve';
    case StoreCreditTransactionType.Capture:
      return 'txCapture';
    case StoreCreditTransactionType.Release:
      return 'txRelease';
    case StoreCreditTransactionType.WithdrawReserve:
      return 'txWithdrawReserve';
    case StoreCreditTransactionType.WithdrawCapture:
      return 'txWithdrawCapture';
    case StoreCreditTransactionType.WithdrawRelease:
      return 'txWithdrawRelease';
    default:
      return 'txUnknown';
  }
}

function isDebit(type: StoreCreditTransactionType): boolean {
  return (
    type === StoreCreditTransactionType.Reserve ||
    type === StoreCreditTransactionType.Capture ||
    type === StoreCreditTransactionType.WithdrawReserve ||
    type === StoreCreditTransactionType.WithdrawCapture
  );
}

function returnStatusLabel(
  status: OrderReturnStatus,
  t: (key: string) => string,
): string {
  switch (status) {
    case OrderReturnStatus.Approved:
      return t('returnStatusApproved');
    case OrderReturnStatus.Rejected:
      return t('returnStatusRejected');
    case OrderReturnStatus.Cancelled:
      return t('returnStatusCancelled');
    default:
      return t('returnStatusRequested');
  }
}

function withdrawalStatusLabel(
  status: CreditWithdrawalStatus,
  t: (key: string) => string,
): string {
  switch (status) {
    case CreditWithdrawalStatus.Paid:
      return t('withdrawStatusPaid');
    case CreditWithdrawalStatus.Rejected:
      return t('withdrawStatusRejected');
    default:
      return t('withdrawStatusRequested');
  }
}

function paymentBadgeClass(status: PaymentStatus): string {
  switch (status) {
    case PaymentStatus.Paid:
      return 'bg-ecommerce-emerald/10 text-ecommerce-emerald';
    case PaymentStatus.Pending:
    case PaymentStatus.Authorized:
      return 'bg-ecommerce-amber/10 text-ecommerce-amber';
    case PaymentStatus.Failed:
      return 'bg-red-500/10 text-red-500';
    case PaymentStatus.Voided:
      return 'bg-ecommerce-text-muted/10 text-ecommerce-text-muted';
    default:
      return 'bg-ecommerce-surface-hover text-ecommerce-text-secondary';
  }
}

export function WalletTab() {
  const t = useTranslations('homepage.profile.wallet');
  const tRoot = useTranslations();
  const tApi = useTranslations('apiErrors');
  const {data: session} = useSession();
  const jwt = session?.user?.accessToken;
  const locale = session?.user?.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;

  const [account, setAccount] = useState<StoreCreditAccountModel | null>(null);
  const [ledger, setLedger] = useState<StoreCreditTransactionModel[]>([]);
  const [ledgerPage, setLedgerPage] = useState(1);
  const [ledgerTotal, setLedgerTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [redeemCode, setRedeemCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);
  const [presetAmount, setPresetAmount] = useState<number>(
    CONFIG.CREDIT_TOPUP_PRESETS[1],
  );
  const [customAmount, setCustomAmount] = useState<number | null>(null);
  const [topUpLoading, setTopUpLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [withdrawals, setWithdrawals] = useState<CreditWithdrawalRequestModel[]>(
    [],
  );
  const [withdrawDialogOpen, setWithdrawDialogOpen] = useState(false);

  const faceValue = useMemo(() => {
    if (customAmount != null) return Math.round(customAmount);
    return presetAmount;
  }, [customAmount, presetAmount]);

  const amountValid =
    faceValue >= CONFIG.CREDIT_TOPUP_MIN_AMOUNT &&
    faceValue <= CONFIG.CREDIT_TOPUP_MAX_AMOUNT;

  const hasMoreLedger = ledger.length < ledgerTotal;

  const loadCore = useCallback(async () => {
    if (!jwt) return;
    setLoading(true);
    try {
      const service = new MyOrderService(jwt);
      const [balanceRes, txRes, withdrawRes] = await Promise.all([
        service.getStoreCreditBalance(),
        service.getStoreCreditTransactions(1, PAGE_SIZE),
        service.getMyWithdrawals(50),
      ]);
      setAccount(
        balanceRes.succeeded && balanceRes.data ? balanceRes.data : null,
      );
      if (txRes.succeeded && txRes.data) {
        setLedger(txRes.data.items ?? []);
        setLedgerTotal(txRes.data.totalItems ?? 0);
        setLedgerPage(1);
      } else {
        setLedger([]);
        setLedgerTotal(0);
        setLedgerPage(1);
      }
      setWithdrawals(
        withdrawRes.succeeded && withdrawRes.data ? withdrawRes.data : [],
      );
    } catch {
      setAccount(null);
      setLedger([]);
      setLedgerTotal(0);
      setWithdrawals([]);
    } finally {
      setLoading(false);
    }
  }, [jwt]);

  const loadMoreLedger = async () => {
    if (!jwt || loadingMore || !hasMoreLedger) return;
    setLoadingMore(true);
    try {
      const nextPage = ledgerPage + 1;
      const service = new MyOrderService(jwt);
      const txRes = await service.getStoreCreditTransactions(
        nextPage,
        PAGE_SIZE,
      );
      if (txRes.succeeded && txRes.data) {
        setLedger((prev) => [...prev, ...(txRes.data!.items ?? [])]);
        setLedgerTotal(txRes.data.totalItems ?? 0);
        setLedgerPage(nextPage);
      }
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadCore();
  }, [loadCore]);

  const handleRedeem = async () => {
    if (!jwt) return;
    const code = redeemCode.trim();
    if (!code) {
      toast.error(t('enterCode'));
      return;
    }
    setRedeeming(true);
    try {
      const service = new MyOrderService(jwt);
      const result = await service.redeemGiftCard(code);
      if (result.succeeded && result.data) {
        toast.success(t('redeemSuccess'));
        setRedeemCode('');
        setAccount(result.data);
        await loadCore();
      } else {
        toast.error(
          resolveApiMessage(result.message, tApi, t('redeemFailed')),
        );
      }
    } catch {
      toast.error(t('redeemFailed'));
    } finally {
      setRedeeming(false);
    }
  };

  const handleTopUp = async () => {
    if (!jwt) return;
    if (!amountValid) {
      toast.error(
        t('topUpAmountOutOfRange', {
          min: CurrencyViewer(
            CONFIG.CREDIT_TOPUP_MIN_AMOUNT,
            CONFIG.DEFAULT_CURRENCY,
          ),
          max: CurrencyViewer(
            CONFIG.CREDIT_TOPUP_MAX_AMOUNT,
            CONFIG.DEFAULT_CURRENCY,
          ),
        }),
      );
      return;
    }

    setTopUpLoading(true);
    try {
      const service = new MyOrderService(jwt);
      const result = await service.createCreditTopUp(faceValue);
      if (result.succeeded && result.data?.redirectUrl) {
        try {
          sessionStorage.setItem(CONFIG.PENDING_PAYMENT_KIND_KEY, 'creditTopUp');
        } catch {
          /* ignore */
        }
        window.location.href = result.data.redirectUrl;
        return;
      }
      toast.error(resolveApiMessage(result.message, tApi, t('topUpFailed')));
    } catch {
      toast.error(t('topUpFailed'));
    } finally {
      setTopUpLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="w-8 h-8 text-ecommerce-red animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="border-ecommerce-border bg-ecommerce-surface overflow-hidden">
        <div className="h-2 bg-gradient-to-r from-ecommerce-red to-ecommerce-rose" />
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Wallet className="w-5 h-5 text-ecommerce-red" />
            {t('title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-xl bg-ecommerce-surface-hover border border-ecommerce-border p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-ecommerce-text-muted mb-1">
                  {t('available')}
                </p>
                <p className="text-2xl font-extrabold text-ecommerce-text-primary">
                  {CurrencyViewer(
                    account?.availableBalance ?? 0,
                    CONFIG.DEFAULT_CURRENCY,
                  )}
                </p>
                {(account?.reservedBalance ?? 0) > 0 && (
                  <p className="text-xs text-ecommerce-text-muted mt-2">
                    {t('reserved')}:{' '}
                    {CurrencyViewer(
                      account?.reservedBalance ?? 0,
                      CONFIG.DEFAULT_CURRENCY,
                    )}
                  </p>
                )}
              </div>
              <Button
                type="button"
                variant="outline"
                className="border-ecommerce-border hover:border-ecommerce-red hover:text-ecommerce-red shrink-0"
                onClick={() => setWithdrawDialogOpen(true)}>
                <ArrowDownToLine className="w-4 h-4 me-1.5" />
                {t('requestRefund')}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-ecommerce-border bg-ecommerce-surface">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Plus className="w-4 h-4" />
            {t('topUpTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-ecommerce-text-muted">{t('topUpDesc')}</p>
          <div>
            <Label className="text-sm mb-2 block">{t('chooseAmount')}</Label>
            <div className="flex flex-wrap gap-2">
              {CONFIG.CREDIT_TOPUP_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => {
                    setPresetAmount(preset);
                    setCustomAmount(null);
                  }}
                  className={`px-3 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    customAmount == null && presetAmount === preset
                      ? 'bg-ecommerce-red text-white border-ecommerce-red'
                      : 'bg-ecommerce-surface-hover border-ecommerce-border text-ecommerce-text-primary hover:border-ecommerce-red/40'
                  }`}>
                  {CurrencyViewer(preset, CONFIG.DEFAULT_CURRENCY)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label htmlFor="walletCustomTopUp" className="text-sm mb-1.5 block">
              {t('customAmount')}
            </Label>
            <CurrencyInput
              id="walletCustomTopUp"
              value={customAmount}
              onChange={setCustomAmount}
              placeholder={t('topUpAmountPlaceholder')}
              className="h-11"
            />
          </div>
          <div className="flex items-center justify-between rounded-lg bg-ecommerce-surface-hover px-4 py-3">
            <span className="text-sm text-ecommerce-text-muted">{t('youPay')}</span>
            <span className="text-lg font-extrabold text-ecommerce-red">
              {CurrencyViewer(
                amountValid ? faceValue : 0,
                CONFIG.DEFAULT_CURRENCY,
              )}
            </span>
          </div>
          <Button
            type="button"
            onClick={handleTopUp}
            disabled={topUpLoading || !amountValid}
            className="w-full h-11 bg-ecommerce-red hover:bg-ecommerce-red/90 text-white">
            {topUpLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              t('topUpPay')
            )}
          </Button>
          <p className="text-xs text-ecommerce-text-muted text-center">
            <Link href="/wallet" className="text-ecommerce-red hover:underline">
              {t('openTopUpPage')}
            </Link>
          </p>
        </CardContent>
      </Card>

      <Card className="border-ecommerce-border bg-ecommerce-surface">
        <CardHeader>
          <CardTitle className="text-base">{t('redeemTitle')}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-ecommerce-text-muted">
            {t('redeemCreditNote')}
          </p>
          <Label htmlFor="walletRedeemCode">{t('giftCode')}</Label>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input
              id="walletRedeemCode"
              value={redeemCode}
              onChange={(e) => setRedeemCode(e.target.value.toUpperCase())}
              placeholder={t('giftCodePlaceholder')}
              maxLength={32}
              className="font-mono tracking-wider h-11"
            />
            <Button
              type="button"
              onClick={handleRedeem}
              disabled={redeeming || !redeemCode.trim()}
              className="h-11 shrink-0 bg-ecommerce-red hover:bg-ecommerce-red/90 text-white">
              {redeeming ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                t('redeem')
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-ecommerce-border bg-ecommerce-surface">
        <CardHeader>
          <CardTitle className="text-base">{t('history')}</CardTitle>
        </CardHeader>
        <CardContent>
          {ledger.length === 0 ? (
            <p className="text-sm text-ecommerce-text-muted py-6 text-center">
              {t('noTransactions')}
            </p>
          ) : (
            <>
              <ul className="divide-y divide-ecommerce-border">
                {ledger.map((tx) => {
                  const rowId = `ledger-${tx.id}`;
                  const isExpanded = expandedId === rowId;
                  return (
                    <li key={rowId} className="py-3">
                      <div className="flex items-start justify-between gap-3 text-sm">
                        <div className="min-w-0">
                          <p className="font-medium text-ecommerce-text-primary">
                            {t(transactionLabelKey(tx.transactionType))}
                          </p>
                          <p className="text-xs text-ecommerce-text-muted mt-0.5">
                            {showDistanceToNow(
                              locale,
                              tx.createdOnUtc,
                            )}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <div className="text-end">
                            <p
                              className={`font-semibold ${
                                isDebit(tx.transactionType)
                                  ? 'text-ecommerce-text-primary'
                                  : 'text-ecommerce-emerald'
                              }`}>
                              {isDebit(tx.transactionType) ? '-' : '+'}
                              {CurrencyViewer(
                                tx.amount,
                                CONFIG.DEFAULT_CURRENCY,
                              )}
                            </p>
                            <p className="text-xs text-ecommerce-text-muted">
                              {t('balanceAfter')}:{' '}
                              {CurrencyViewer(
                                tx.availableBalanceAfter,
                                CONFIG.DEFAULT_CURRENCY,
                              )}
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="border-ecommerce-border"
                            onClick={() =>
                              setExpandedId(isExpanded ? null : rowId)
                            }>
                            {t('viewDetails')}
                            {isExpanded ? (
                              <ChevronDown className="w-3.5 h-3.5 ms-1" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5 ms-1 rtl:rotate-180" />
                            )}
                          </Button>
                        </div>
                      </div>
                      {isExpanded && (
                        <div className="mt-3 pt-3 border-t border-ecommerce-border space-y-1.5 text-xs text-ecommerce-text-secondary">
                          <p>
                            <span className="font-semibold text-ecommerce-text-muted">
                              {t('txId')}:
                            </span>{' '}
                            #{tx.id}
                          </p>
                          <p>
                            <span className="font-semibold text-ecommerce-text-muted">
                              {t('txDate')}:
                            </span>{' '}
                            {DateTimeViewer(
                              locale,
                              new Date(tx.createdOnUtc),
                            )}
                          </p>
                          <p>
                            <span className="font-semibold text-ecommerce-text-muted">
                              {t('txAmount')}:
                            </span>{' '}
                            {isDebit(tx.transactionType) ? '-' : '+'}
                            {CurrencyViewer(
                              tx.amount,
                              CONFIG.DEFAULT_CURRENCY,
                            )}
                          </p>
                          <p>
                            <span className="font-semibold text-ecommerce-text-muted">
                              {t('balanceAfter')}:
                            </span>{' '}
                            {CurrencyViewer(
                              tx.availableBalanceAfter,
                              CONFIG.DEFAULT_CURRENCY,
                            )}
                          </p>
                          <p>
                            <span className="font-semibold text-ecommerce-text-muted">
                              {t('reservedAfter')}:
                            </span>{' '}
                            {CurrencyViewer(
                              tx.reservedBalanceAfter,
                              CONFIG.DEFAULT_CURRENCY,
                            )}
                          </p>

                          {tx.orderId != null && (
                            <p>
                              <span className="font-semibold text-ecommerce-text-muted">
                                {t('orderId')}:
                              </span>{' '}
                              #{tx.orderId}
                            </p>
                          )}

                          {tx.creditTopUpId != null && (
                            <>
                              <p>
                                <span className="font-semibold text-ecommerce-text-muted">
                                  {t('topUpId')}:
                                </span>{' '}
                                #{tx.creditTopUpId}
                              </p>
                              {tx.topUpPaymentStatusId != null && (
                                <p className="flex flex-wrap items-center gap-2">
                                  <span className="font-semibold text-ecommerce-text-muted">
                                    {tRoot(
                                      'homepage.profile.paymentStatusLabel',
                                    )}
                                    :
                                  </span>
                                  <Badge
                                    className={`${paymentBadgeClass(tx.topUpPaymentStatusId)} border-0`}>
                                    {tRoot(
                                      paymentStatusLabelKeys[
                                        tx.topUpPaymentStatusId
                                      ] ??
                                        'fields.order.paymentStatusTypes.Pending',
                                    )}
                                  </Badge>
                                </p>
                              )}
                              {tx.topUpPaymentDateUtc && (
                                <p>
                                  <span className="font-semibold text-ecommerce-text-muted">
                                    {tRoot('homepage.profile.paymentDate')}:
                                  </span>{' '}
                                  {DateTimeViewer(
                                    locale,
                                    new Date(tx.topUpPaymentDateUtc),
                                  )}
                                </p>
                              )}
                              {tx.topUpPaymentTrackingCode && (
                                <p className="font-mono break-all">
                                  <span className="font-semibold text-ecommerce-text-muted font-sans">
                                    {tRoot(
                                      'homepage.profile.paymentTrackingCode',
                                    )}
                                    :
                                  </span>{' '}
                                  {tx.topUpPaymentTrackingCode}
                                </p>
                              )}
                            </>
                          )}

                          {tx.giftCardId != null && (
                            <>
                              <p>
                                <span className="font-semibold text-ecommerce-text-muted">
                                  {t('giftCardId')}:
                                </span>{' '}
                                #{tx.giftCardId}
                              </p>
                              {tx.giftCardCode && (
                                <p className="font-mono">
                                  <span className="font-semibold text-ecommerce-text-muted font-sans">
                                    {t('giftCardCode')}:
                                  </span>{' '}
                                  {tx.giftCardCode}
                                </p>
                              )}
                              {tx.giftCardInitialValue != null && (
                                <p>
                                  <span className="font-semibold text-ecommerce-text-muted">
                                    {t('giftCardValue')}:
                                  </span>{' '}
                                  {CurrencyViewer(
                                    tx.giftCardInitialValue,
                                    CONFIG.DEFAULT_CURRENCY,
                                  )}
                                </p>
                              )}
                            </>
                          )}

                          {tx.orderReturnRequestId != null && (
                            <>
                              <p>
                                <span className="font-semibold text-ecommerce-text-muted">
                                  {t('returnRequestId')}:
                                </span>{' '}
                                #{tx.orderReturnRequestId}
                              </p>
                              {tx.returnStatus != null && (
                                <p>
                                  <span className="font-semibold text-ecommerce-text-muted">
                                    {t('returnStatus')}:
                                  </span>{' '}
                                  {returnStatusLabel(tx.returnStatus, t)}
                                </p>
                              )}
                              {tx.returnRequestedAmount != null && (
                                <p>
                                  <span className="font-semibold text-ecommerce-text-muted">
                                    {t('returnRequestedAmount')}:
                                  </span>{' '}
                                  {CurrencyViewer(
                                    tx.returnRequestedAmount,
                                    CONFIG.DEFAULT_CURRENCY,
                                  )}
                                </p>
                              )}
                              {tx.returnApprovedAmount != null &&
                                tx.returnApprovedAmount > 0 && (
                                  <p>
                                    <span className="font-semibold text-ecommerce-text-muted">
                                      {t('returnApprovedAmount')}:
                                    </span>{' '}
                                    {CurrencyViewer(
                                      tx.returnApprovedAmount,
                                      CONFIG.DEFAULT_CURRENCY,
                                    )}
                                  </p>
                                )}
                              {tx.returnReason && (
                                <p>
                                  <span className="font-semibold text-ecommerce-text-muted">
                                    {t('returnReason')}:
                                  </span>{' '}
                                  {tx.returnReason}
                                </p>
                              )}
                              {tx.returnAdminNote && (
                                <p>
                                  <span className="font-semibold text-ecommerce-text-muted">
                                    {t('withdrawAdminNote')}:
                                  </span>{' '}
                                  {tx.returnAdminNote}
                                </p>
                              )}
                            </>
                          )}

                          {tx.creditWithdrawalRequestId != null && (
                            <>
                              <p>
                                <span className="font-semibold text-ecommerce-text-muted">
                                  {t('withdrawalRequestId')}:
                                </span>{' '}
                                #{tx.creditWithdrawalRequestId}
                              </p>
                              {tx.withdrawalStatus != null && (
                                <p>
                                  <span className="font-semibold text-ecommerce-text-muted">
                                    {t('withdrawalStatus')}:
                                  </span>{' '}
                                  {withdrawalStatusLabel(
                                    tx.withdrawalStatus,
                                    t,
                                  )}
                                </p>
                              )}
                              {tx.withdrawalAccountHolderName && (
                                <p>
                                  <span className="font-semibold text-ecommerce-text-muted">
                                    {t('withdrawHolder')}:
                                  </span>{' '}
                                  {tx.withdrawalAccountHolderName}
                                </p>
                              )}
                              {tx.withdrawalBankName && (
                                <p>
                                  <span className="font-semibold text-ecommerce-text-muted">
                                    {t('withdrawBank')}:
                                  </span>{' '}
                                  {tx.withdrawalBankName}
                                </p>
                              )}
                              {tx.withdrawalIbanOrCard && (
                                <p className="font-mono break-all" dir="ltr">
                                  <span className="font-semibold text-ecommerce-text-muted font-sans">
                                    {t('withdrawIban')}:
                                  </span>{' '}
                                  {tx.withdrawalIbanOrCard}
                                </p>
                              )}
                              {tx.withdrawalPayoutReference && (
                                <p className="font-mono break-all">
                                  <span className="font-semibold text-ecommerce-text-muted font-sans">
                                    {t('withdrawPayoutRef')}:
                                  </span>{' '}
                                  {tx.withdrawalPayoutReference}
                                </p>
                              )}
                              {tx.withdrawalAdminNote && (
                                <p>
                                  <span className="font-semibold text-ecommerce-text-muted">
                                    {t('withdrawAdminNote')}:
                                  </span>{' '}
                                  {tx.withdrawalAdminNote}
                                </p>
                              )}
                              {tx.withdrawalProcessedOnUtc && (
                                <p>
                                  <span className="font-semibold text-ecommerce-text-muted">
                                    {t('withdrawProcessed')}:
                                  </span>{' '}
                                  {DateTimeViewer(
                                    locale,
                                    new Date(tx.withdrawalProcessedOnUtc),
                                  )}
                                </p>
                              )}
                            </>
                          )}

                          {tx.reference && (
                            <p className="font-mono break-all">
                              <span className="font-semibold text-ecommerce-text-muted font-sans">
                                {t('reference')}:
                              </span>{' '}
                              {tx.reference}
                            </p>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
              {hasMoreLedger && (
                <div className="pt-4 flex justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    className="border-ecommerce-border"
                    disabled={loadingMore}
                    onClick={() => void loadMoreLedger()}>
                    {loadingMore ? (
                      <Loader2 className="w-4 h-4 animate-spin me-1.5" />
                    ) : null}
                    {tRoot('homepage.common.loadMore')}
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {jwt && (
        <WithdrawalDialog
          open={withdrawDialogOpen}
          jwt={jwt}
          locale={locale}
          availableBalance={account?.availableBalance ?? 0}
          withdrawals={withdrawals}
          onClose={() => setWithdrawDialogOpen(false)}
          onSuccess={() => {
            void loadCore();
          }}
        />
      )}
    </div>
  );
}
