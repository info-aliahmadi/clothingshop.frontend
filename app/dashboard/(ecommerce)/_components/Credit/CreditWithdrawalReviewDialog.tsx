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
import CreditWithdrawalRequestModel from '../../_types/Credit/CreditWithdrawalRequestModel';

export type CreditWithdrawalReviewMode = 'paid' | 'reject';

interface CreditWithdrawalReviewDialogProps {
  open: boolean;
  mode: CreditWithdrawalReviewMode | null;
  row: CreditWithdrawalRequestModel | null;
  busy?: boolean;
  onClose: () => void;
  onConfirm: (payload: {
    payoutReference?: string | null;
    adminNote?: string | null;
  }) => void;
}

export default function CreditWithdrawalReviewDialog({
  open,
  mode,
  row,
  busy = false,
  onClose,
  onConfirm,
}: Readonly<CreditWithdrawalReviewDialogProps>) {
  const {currencyType: shopCurrency} = useShopSettings();
  const t = useTranslations('');
  const fieldsName = 'fields.creditWithdrawal.';
  const [payoutReference, setPayoutReference] = useState('');
  const [adminNote, setAdminNote] = useState('');

  useEffect(() => {
    if (!open || !row) return;
    setPayoutReference('');
    setAdminNote('');
  }, [open, row]);

  if (!mode || !row) return null;

  const isPaid = mode === 'paid';

  const handleSubmit = () => {
    onConfirm({
      payoutReference: isPaid ? payoutReference.trim() || null : null,
      adminNote: adminNote.trim() || null,
    });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {isPaid
          ? t('buttons.creditWithdrawal.paidTitle')
          : t('buttons.creditWithdrawal.rejectTitle')}
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{pt: 1}}>
          <Typography variant="body2" color="text.secondary">
            {t(fieldsName + 'reviewHint', {
              id: row.id,
              amount: row.amount.toCurrency(row.currencyType || shopCurrency),
              user: row.userName || row.userEmail || `#${row.userId}`,
            })}
          </Typography>

          {isPaid && (
            <TextField
              label={t(fieldsName + 'payoutReference')}
              placeholder={t(fieldsName + 'payoutReferenceOptional')}
              fullWidth
              value={payoutReference}
              onChange={(e) => setPayoutReference(e.target.value)}
              slotProps={{htmlInput: {maxLength: 200}}}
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
          color={isPaid ? 'success' : 'error'}
          disabled={busy}
          onClick={handleSubmit}>
          {isPaid
            ? t('buttons.creditWithdrawal.markPaid')
            : t('buttons.creditWithdrawal.reject')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
