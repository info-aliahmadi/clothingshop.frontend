'use client';

import {useMemo, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Loader2} from 'lucide-react';
import {toast} from 'sonner';

import {Button} from '../../_components/ui/button';
import {Input} from '../../_components/ui/input';
import {Label} from '../../_components/ui/label';
import OrderModel from '@root/app/dashboard/(ecommerce)/_types/Order/OrderModel';
import MyOrderService from '../../_services/MyOrderService';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import {resolveApiMessage} from '../../_lib/api-message';
import {INPUT_LIMITS} from '../../_lib/input-limits';

interface ReturnRequestDialogProps {
  order: OrderModel;
  jwt: string;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function ReturnRequestDialog({
  order,
  jwt,
  open,
  onClose,
  onSuccess,
}: Readonly<ReturnRequestDialogProps>) {
  const t = useTranslations('homepage.profile.returns');
  const tApi = useTranslations('apiErrors');
  const [reason, setReason] = useState('');
  const [note, setNote] = useState('');
  const [qtyByItem, setQtyByItem] = useState<Record<number, number>>({});
  const [submitting, setSubmitting] = useState(false);

  const selectedItems = useMemo(
    () =>
      (order.items ?? [])
        .map((item) => ({
          orderItemId: item.id,
          quantity: Math.min(
            Math.max(0, qtyByItem[item.id] ?? 0),
            item.quantity,
          ),
          max: item.quantity,
          name: item.productName,
        }))
        .filter((x) => x.quantity > 0),
    [order.items, qtyByItem],
  );

  if (!open) return null;

  const handleSubmit = async () => {
    if (!reason.trim()) {
      toast.error(t('reasonRequired'));
      return;
    }
    if (selectedItems.length === 0) {
      toast.error(t('itemsRequired'));
      return;
    }

    setSubmitting(true);
    try {
      const service = new MyOrderService(jwt);
      const result = await service.createReturnRequest({
        orderId: order.id,
        reason: reason.trim(),
        customerNote: note.trim() || null,
        items: selectedItems.map((x) => ({
          orderItemId: x.orderItemId,
          quantity: x.quantity,
        })),
      });
      if (result.succeeded) {
        toast.success(t('submitted'));
        onSuccess();
        onClose();
        return;
      }
      toast.error(
          resolveApiMessage(result.message, tApi, t('submitFailed')),
        );
    } catch {
      toast.error(t('submitFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-ecommerce-border bg-white dark:bg-ecommerce-surface shadow-xl max-h-[90vh] overflow-y-auto">
        <div className="p-4 border-b border-ecommerce-border">
          <h3 className="text-base font-bold text-ecommerce-text-primary">
            {t('title', {orderId: order.id})}
          </h3>
          <p className="text-xs text-ecommerce-text-muted mt-1">{t('hint')}</p>
        </div>

        <div className="p-4 space-y-4">
          <div className="space-y-2">
            {(order.items ?? []).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-ecommerce-border p-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ecommerce-text-primary truncate">
                    {item.productName || `#${item.id}`}
                  </p>
                  <p className="text-xs text-ecommerce-text-muted">
                    {CurrencyViewer(item.unitPrice, order.userCurrencyType)} ×{' '}
                    {item.quantity}
                  </p>
                </div>
                <Input
                  type="number"
                  min={0}
                  max={item.quantity}
                  value={qtyByItem[item.id] ?? 0}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    setQtyByItem((prev) => ({
                      ...prev,
                      [item.id]: Number.isFinite(n)
                        ? Math.max(0, Math.min(item.quantity, Math.floor(n)))
                        : 0,
                    }));
                  }}
                  className="w-20 h-9 text-sm"
                />
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="return-reason">{t('reason')}</Label>
            <Input
              id="return-reason"
              value={reason}
              maxLength={INPUT_LIMITS.orderNote}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t('reasonPlaceholder')}
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="return-note">{t('note')}</Label>
            <Input
              id="return-note"
              value={note}
              maxLength={1000}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t('notePlaceholder')}
            />
          </div>
        </div>

        <div className="p-4 border-t border-ecommerce-border flex gap-2 justify-end">
          <Button type="button" variant="outline" onClick={onClose} disabled={submitting}>
            {t('cancel')}
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={submitting}>
            {submitting && <Loader2 className="w-4 h-4 me-2 animate-spin" />}
            {t('submit')}
          </Button>
        </div>
      </div>
    </div>
  );
}
