'use client';

import {useShopSettings} from '@root/app/ShopSettingsProvider';
import {useMemo, useState} from 'react';
import {useTranslations} from 'next-intl';
import {AlertTriangle, ChevronDown, ChevronRight, Loader2, X} from 'lucide-react';
import {toast} from 'sonner';

import {Button} from '../../_components/ui/button';
import {Input} from '../../_components/ui/input';
import {Label} from '../../_components/ui/label';
import {Badge} from '../../_components/ui/badge';
import CurrencyInput from '../../_components/shared/CurrencyInput';
import MyOrderService from '../../_services/MyOrderService';
import CreditWithdrawalRequestModel, {
  CreditWithdrawalStatus,
} from '../../_types/Order/CreditWithdrawalRequestModel';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import {DateTimeViewer, showDistanceToNow} from '@root/utils/DateViewer';
import {resolveApiMessage} from '../../_lib/api-message';
import LanguageType from '@root/app/types/enums/LanguageType';

interface WithdrawalDialogProps {
  policy: import('../../checkout/gateway').AmountPolicy;
  open: boolean;
  jwt: string;
  locale: LanguageType;
  availableBalance: number;
  withdrawals: CreditWithdrawalRequestModel[];
  onClose: () => void;
  onSuccess: () => void;
}

export function WithdrawalDialog({
  policy,
  open,
  jwt,
  locale,
  availableBalance,
  withdrawals,
  onClose,
  onSuccess,
}: Readonly<WithdrawalDialogProps>) {
  const {currencyType: shopCurrency} = useShopSettings();
  const t = useTranslations('homepage.profile.wallet');
  const tApi = useTranslations('apiErrors');
  const [amount, setAmount] = useState<number | null>(null);
  const [holder, setHolder] = useState('');
  const [bank, setBank] = useState('');
  const [iban, setIban] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const availableRounded = Math.round(availableBalance);
  const maxAllowed = Math.min(
    policy.maximumAmount,
    availableRounded,
  );

  const face = Math.round(amount ?? 0);
  const valid = useMemo(
    () =>
      face >= policy.minimumAmount &&
      face <= maxAllowed &&
      face > 0 &&
      holder.trim().length > 0 &&
      iban.trim().length > 0,
    [policy.minimumAmount, face, maxAllowed, holder, iban],
  );

  const handleAmountChange = (value: number | null) => {
    if (value == null) {
      setAmount(null);
      return;
    }
    const rounded = Math.round(value);
    setAmount(Math.min(rounded, maxAllowed));
  };

  if (!open) return null;

  const handleSubmit = async () => {
    if (!valid) {
      toast.error(t('withdrawInvalid'));
      return;
    }
    setLoading(true);
    try {
      const service = new MyOrderService(jwt);
      const result = await service.createWithdrawalRequest({
        amount: face,
        accountHolderName: holder.trim(),
        bankName: bank.trim() || null,
        ibanOrCard: iban.trim(),
        customerNote: note.trim() || null,
      });
      if (result.succeeded) {
        toast.success(t('withdrawSubmitted'));
        setAmount(null);
        setHolder('');
        setBank('');
        setIban('');
        setNote('');
        onSuccess();
      } else {
        toast.error(
          resolveApiMessage(result.message, tApi, t('withdrawFailed')),
        );
      }
    } catch {
      toast.error(t('withdrawFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-ecommerce-border bg-white dark:bg-ecommerce-surface shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="p-4 border-b border-ecommerce-border flex items-start justify-between gap-3">
          <div>
            <h3 className="text-base font-bold text-ecommerce-text-primary">
              {t('withdrawTitle')}
            </h3>
            <p className="text-xs text-ecommerce-text-muted mt-1">
              {t('withdrawDesc')}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-ecommerce-text-muted hover:bg-ecommerce-surface-hover"
            aria-label={t('withdrawClose')}>
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-start gap-2 rounded-lg border border-ecommerce-amber/40 bg-ecommerce-amber/10 px-3 py-2.5 text-xs text-ecommerce-text-secondary">
            <AlertTriangle className="w-4 h-4 text-ecommerce-amber shrink-0 mt-0.5" />
            <p>{t('withdrawBankWarning')}</p>
          </div>

          <p className="text-xs text-ecommerce-text-muted">
            {t('available')}:{' '}
            <button
              type="button"
              className="font-semibold text-ecommerce-red hover:underline"
              onClick={() =>
                setAmount(availableRounded > 0 ? availableRounded : null)
              }
              title={t('withdrawFillBalance')}>
              {CurrencyViewer(availableBalance, shopCurrency)}
            </button>
          </p>
          <div>
            <Label className="text-sm mb-1.5 block">{t('withdrawAmount')}</Label>
            <div className="flex flex-wrap gap-2">
              {policy.presets.filter(value => value <= maxAllowed).map(value =>
                <button type="button" key={value} className="rounded border p-2" onClick={() => setAmount(value)}>
                  {CurrencyViewer(value, shopCurrency)}
                </button>)}
            </div>
            <CurrencyInput
              value={amount}
              onChange={handleAmountChange}
              placeholder={t('withdrawAmountPlaceholder')}
              className="h-11"
            />
            <p className="text-xs text-ecommerce-text-muted mt-1.5">
              {t('withdrawMaxHint', {
                max: CurrencyViewer(maxAllowed, shopCurrency),
              })}
            </p>
          </div>
          <div>
            <Label className="text-sm mb-1.5 block">{t('withdrawHolder')}</Label>
            <Input
              value={holder}
              onChange={(e) => setHolder(e.target.value)}
              className="h-11"
              maxLength={200}
            />
          </div>
          <div>
            <Label className="text-sm mb-1.5 block">{t('withdrawBank')}</Label>
            <Input
              value={bank}
              onChange={(e) => setBank(e.target.value)}
              className="h-11"
              maxLength={200}
            />
          </div>
          <div>
            <Label className="text-sm mb-1.5 block">{t('withdrawIban')}</Label>
            <Input
              value={iban}
              onChange={(e) => setIban(e.target.value)}
              className="h-11 font-mono"
              dir="ltr"
              maxLength={50}
            />
          </div>
          <div>
            <Label className="text-sm mb-1.5 block">{t('withdrawNote')}</Label>
            <Input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-11"
              maxLength={1000}
            />
          </div>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={loading || !valid}
            className="w-full h-11 bg-ecommerce-red hover:bg-ecommerce-red/90 text-white">
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              t('withdrawSubmit')
            )}
          </Button>
        </div>

        <div className="px-4 pb-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-ecommerce-text-muted mb-2">
            {t('withdrawRequests')}
          </p>
          {withdrawals.length === 0 ? (
            <p className="text-sm text-ecommerce-text-muted py-3 text-center">
              {t('withdrawEmpty')}
            </p>
          ) : (
            <ul className="divide-y divide-ecommerce-border rounded-lg border border-ecommerce-border">
              {withdrawals.map((w) => {
                const isExpanded = expandedId === w.id;
                return (
                  <li key={w.id} className="px-3 py-2.5 text-sm">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-medium text-ecommerce-text-primary">
                          {CurrencyViewer(w.amount, w.currencyType)}
                        </p>
                        <p className="text-xs text-ecommerce-text-muted truncate">
                          {showDistanceToNow(locale, new Date(w.createdOnUtc))}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Badge className="border-0 bg-ecommerce-surface-hover text-ecommerce-text-secondary">
                          {w.status === CreditWithdrawalStatus.Paid
                            ? t('withdrawStatusPaid')
                            : w.status === CreditWithdrawalStatus.Rejected
                              ? t('withdrawStatusRejected')
                              : t('withdrawStatusRequested')}
                        </Badge>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="border-ecommerce-border h-8 px-2"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : w.id)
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
                      <div className="mt-2.5 pt-2.5 border-t border-ecommerce-border space-y-1.5 text-xs text-ecommerce-text-secondary">
                        <p>
                          <span className="font-semibold text-ecommerce-text-muted">
                            {t('withdrawHolder')}:
                          </span>{' '}
                          {w.accountHolderName}
                        </p>
                        {w.bankName && (
                          <p>
                            <span className="font-semibold text-ecommerce-text-muted">
                              {t('withdrawBank')}:
                            </span>{' '}
                            {w.bankName}
                          </p>
                        )}
                        <p className="font-mono break-all" dir="ltr">
                          <span className="font-semibold text-ecommerce-text-muted font-sans">
                            {t('withdrawIban')}:
                          </span>{' '}
                          {w.ibanOrCard}
                        </p>
                        {w.customerNote && (
                          <p>
                            <span className="font-semibold text-ecommerce-text-muted">
                              {t('withdrawNote')}:
                            </span>{' '}
                            {w.customerNote}
                          </p>
                        )}
                        {w.adminNote && (
                          <p>
                            <span className="font-semibold text-ecommerce-text-muted">
                              {t('withdrawAdminNote')}:
                            </span>{' '}
                            {w.adminNote}
                          </p>
                        )}
                        {w.payoutReference && (
                          <p className="font-mono break-all">
                            <span className="font-semibold text-ecommerce-text-muted font-sans">
                              {t('withdrawPayoutRef')}:
                            </span>{' '}
                            {w.payoutReference}
                          </p>
                        )}
                        <p>
                          <span className="font-semibold text-ecommerce-text-muted">
                            {t('withdrawCreated')}:
                          </span>{' '}
                          {DateTimeViewer(locale, new Date(w.createdOnUtc))}
                        </p>
                        {w.processedOnUtc && (
                          <p>
                            <span className="font-semibold text-ecommerce-text-muted">
                              {t('withdrawProcessed')}:
                            </span>{' '}
                            {DateTimeViewer(
                              locale,
                              new Date(w.processedOnUtc),
                            )}
                          </p>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
