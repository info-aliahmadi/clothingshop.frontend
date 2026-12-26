import {useState} from 'react';
import {Button, DialogActions, DialogContent, DialogTitle, Typography} from '@mui/material';
import Dialog from '@dashboard/_components/ResponsiveDialog';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';
import {useTranslations} from 'next-intl';
import Notify from '@dashboard/_components/@extended/Notify';
import {useSession} from 'next-auth/react';
import GiftCardService from '../../_service/GiftCardService';
import AdminGiftCardModel from '../../_types/GiftCard/AdminGiftCardModel';
import {MRT_Row} from 'material-react-table';

export type GiftCardStatusActionMode = 'disable' | 'enable';

export default function GiftCardStatusAction({
  row,
  giftCardId,
  mode,
  open,
  setOpen,
  refetch,
}: {
  row?: MRT_Row<AdminGiftCardModel>;
  giftCardId?: number;
  mode: GiftCardStatusActionMode;
  open: boolean;
  setOpen: (open: boolean) => void;
  refetch: () => void;
}) {
  const t = useTranslations('');
  const [notify, setNotify] = useState<NotifyProps>({open: false});
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const service = new GiftCardService(jwt ?? '');
  const [busy, setBusy] = useState(false);

  const isDisable = mode === 'disable';
  const actionKey = isDisable ? 'disable' : 'enable';
  const confirmKey = isDisable ? 'disableConfirm' : 'enableConfirm';

  const onClose = () => {
    setOpen(false);
  };

  const handleSubmit = () => {
    setBusy(true);
    const id = giftCardId ?? row?.original.id;
    if (!id) {
      setBusy(false);
      return;
    }

    const request = isDisable ? service.disableByAdmin(id) : service.enableByAdmin(id);
    request
      .then((result) => {
        if (result.succeeded !== true) {
          setNotify({
            open: true,
            type: 'error',
            description: result.message || t('notification.error-description'),
          });
          return;
        }
        onClose();
        setNotify({
          open: true,
          type: 'success',
          description: result.message || t('notification.success-description'),
        });
        refetch();
      })
      .catch((error) => {
        setNotify({
          open: true,
          type: 'error',
          description: error?.message || error || t('notification.error-description'),
        });
      })
      .finally(() => {
        setBusy(false);
      });
  };

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />
      <Dialog open={open} onClose={onClose} aria-labelledby="gift-card-status-action-title">
        <DialogTitle id="gift-card-status-action-title">
          <Typography variant="caption" sx={{fontSize: 17, fontWeight: 600}}>
            {t(`buttons.giftCard.${actionKey}`)}
          </Typography>
          <IconButton
            aria-label="close"
            onClick={onClose}
            sx={{position: 'absolute', right: 8, top: 8}}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <Typography>{t(`buttons.giftCard.${confirmKey}`)}</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>{t('buttons.cancel')}</Button>
          <Button
            color={isDisable ? 'error' : 'success'}
            variant="contained"
            disabled={busy}
            onClick={handleSubmit}>
            {t(`buttons.giftCard.${actionKey}`)}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
