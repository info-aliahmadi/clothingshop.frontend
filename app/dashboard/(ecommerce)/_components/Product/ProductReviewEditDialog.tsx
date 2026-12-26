'use client';

import {useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import {useSession} from 'next-auth/react';
import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Rating,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import Dialog from '@dashboard/_components/ResponsiveDialog';
import Notify from '@dashboard/_components/@extended/Notify';
import ProductReviewService from '../../_service/ProductReviewService';
import ProductReviewModel from '../../_types/Product/ProductReviewModel';

export default function ProductReviewEditDialog({
  open,
  setOpen,
  review,
  refetch,
}: Readonly<{
  open: boolean;
  setOpen: (open: boolean) => void;
  review?: ProductReviewModel;
  refetch: () => void;
}>) {
  const t = useTranslations('');
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const service = new ProductReviewService(jwt ?? '');

  const [replyText, setReplyText] = useState('');
  const [isApproved, setIsApproved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notify, setNotify] = useState<NotifyProps>({open: false});

  useEffect(() => {
    if (!open || !review) return;
    setReplyText(review.replyText ?? '');
    setIsApproved(review.isApproved);
  }, [open, review]);

  const handleClose = () => {
    if (saving) return;
    setOpen(false);
  };

  const handleSave = () => {
    if (!review) return;
    setSaving(true);
    service
      .updateProductReview({
        ...review,
        replyText,
        isApproved,
      })
      .then((result) => {
        if (result.succeeded !== true) {
          setNotify({
            open: true,
            type: 'error',
            description: result.message || t('pages.productReviews.saveFailed'),
          });
          return;
        }
        setNotify({open: true});
        setOpen(false);
        refetch();
      })
      .catch((error) => {
        setNotify({
          open: true,
          type: 'error',
          description: error?.message || t('pages.productReviews.saveFailed'),
        });
      })
      .finally(() => setSaving(false));
  };

  if (!review) return null;

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />
      <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
        <DialogTitle>{t('pages.productReviews.editReply')}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{pt: 1}}>
            <Stack spacing={0.5}>
              <Typography variant="subtitle2" sx={{fontWeight: 700}}>
                {review.title || '—'}
              </Typography>
              <Rating value={review.rating} readOnly size="small" />
              {review.reviewText && (
                <Typography variant="body2" color="text.secondary">
                  {review.reviewText}
                </Typography>
              )}
            </Stack>

            <FormControlLabel
              control={
                <Switch
                  checked={isApproved}
                  onChange={(_, checked) => setIsApproved(checked)}
                />
              }
              label={
                isApproved
                  ? t('pages.productReviews.approved')
                  : t('pages.productReviews.pending')
              }
            />

            <TextField
              autoFocus
              label={t('pages.productReviews.replyLabel')}
              fullWidth
              multiline
              minRows={3}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} disabled={saving}>
            {t('buttons.cancel')}
          </Button>
          <Button variant="contained" onClick={handleSave} disabled={saving}>
            {saving ? t('pages.productReviews.saving') : t('buttons.save')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
