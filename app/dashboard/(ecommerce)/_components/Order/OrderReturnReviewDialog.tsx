'use client';

import {useShopSettings} from '@root/app/ShopSettingsProvider';
import {useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import Dialog from '@dashboard/_components/ResponsiveDialog';
import CurrencyInput from '@dashboard/_components/Currency/CurrencyInput';
import OrderReturnRequestModel from '../../_types/Order/OrderReturnRequestModel';
import CurrencyViewer from '@root/utils/CurrencyViewer';

export type OrderReturnReviewMode = 'approve' | 'reject';

interface OrderReturnReviewDialogProps {
  open: boolean;
  mode: OrderReturnReviewMode | null;
  row: OrderReturnRequestModel | null;
  busy?: boolean;
  onClose: () => void;
  onConfirm: (payload: {
    approvedAmount?: number | null;
    adminNote?: string | null;
  }) => void;
}

export default function OrderReturnReviewDialog({
  open,
  mode,
  row,
  busy = false,
  onClose,
  onConfirm,
}: Readonly<OrderReturnReviewDialogProps>) {
  const {currencyType: shopCurrency} = useShopSettings();
  const t = useTranslations('');
  const fieldsName = 'fields.orderReturn.';
  const [amount, setAmount] = useState(0);
  const [adminNote, setAdminNote] = useState('');

  useEffect(() => {
    if (!open || !row) return;
    setAmount(row.requestedAmount);
    setAdminNote('');
  }, [open, row]);

  if (!mode || !row) return null;

  const isApprove = mode === 'approve';
  const amountValid =
    !isApprove ||
    (Number.isFinite(amount) && amount > 0 && amount <= row.requestedAmount);

  const handleSubmit = () => {
    if (isApprove && !amountValid) return;
    onConfirm({
      approvedAmount: isApprove ? amount : null,
      adminNote: adminNote.trim() || null,
    });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {isApprove
          ? t('buttons.orderReturn.approveTitle')
          : t('buttons.orderReturn.rejectTitle')}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{pt: 1}}>
          <Typography variant="body2" color="text.secondary">
            {t(fieldsName + 'reviewHint', {
              id: row.id,
              orderId: row.orderId,
              amount: CurrencyViewer(row.requestedAmount, row.currencyType || shopCurrency),
            })}
          </Typography>

          {isApprove && (
            <CurrencyInput
              label={t(fieldsName + 'approvedAmount')}
              fullWidth
              value={amount}
              onChange={setAmount}
              helperText={t(fieldsName + 'approvedAmountHint', {
                max: CurrencyViewer(row.requestedAmount ?? 0, row.currencyType || shopCurrency),
              })}
              error={!amountValid}
              currencyType={row.currencyType || shopCurrency}
            />
          )}

          <TextField
            label={t(fieldsName + 'adminNote')}
            placeholder={t(fieldsName + 'adminNoteOptional')}
            fullWidth
            multiline
            minRows={3}
            value={adminNote}
            onChange={(e) => setAdminNote(e.target.value)}
            slotProps={{htmlInput: {maxLength: 1000}}}
          />
        </Stack>
      </DialogContent>
      <DialogActions sx={{px: 3, pb: 2}}>
        <Button onClick={onClose} disabled={busy}>
          {t('buttons.cancel')}
        </Button>
        <Button
          variant="contained"
          color={isApprove ? 'success' : 'error'}
          disabled={busy || (isApprove && !amountValid)}
          onClick={handleSubmit}>
          {isApprove
            ? t('buttons.orderReturn.approve')
            : t('buttons.orderReturn.reject')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
