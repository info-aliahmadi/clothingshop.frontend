import { useState } from 'react';

// material-ui
import { Button, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import Dialog from '@dashboard/_components/ResponsiveDialog';
import IconButton from '@mui/material/IconButton';
import CloseIcon from '@mui/icons-material/Close';

// assets
import { useTranslations } from 'next-intl';
import Notify from '@dashboard/_components/@extended/Notify';
import { useSession } from 'next-auth/react';
import SearchTermService from '../../_service/SearchTermService';
import { MRT_Row } from 'material-react-table';
import SearchTermModel from '../../_types/Common/SearchTermModel';

const DeleteSearchTerm = ({
  row,
  open,
  setOpen,
  refetch
}: {
  row?: MRT_Row<SearchTermModel>;
  open: boolean;
  setOpen: (open: boolean) => void;
  refetch: () => void;
}) => {
  const t = useTranslations('');
  const [notify, setNotify] = useState<NotifyProps>({ open: false });
  const { data: session } = useSession();
  const jwt = session?.accessToken;
  const searchTermService = new SearchTermService(jwt ?? '');

  const onClose = () => {
    setOpen(false);
  };

  const handleSubmit = () => {
    const searchTermId = row?.original.id;
    if (searchTermId) {
      searchTermService
        .deleteSearchTerm(searchTermId)
        .then(() => {
          onClose();
          setNotify({ open: true });
          refetch();
        })
        .catch((error: any) => {
          setNotify({ open: true, type: 'error', description: error });
        });
    }
  };

  const CloseDialog = ({ onClose }: { onClose: () => void }) => (
    <IconButton
      aria-label="close"
      onClick={onClose}
      sx={{
        position: 'absolute',
        right: 8,
        top: 8,
        color: (theme) => theme.palette.grey[500]
      }}
    >
      <CloseIcon />
    </IconButton>
  );

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />
      <Dialog open={open} onClose={onClose} aria-labelledby="alert-dialog-title" aria-describedby="alert-dialog-description">
        <DialogTitle id="alert-dialog-title">
          <Typography variant="caption" sx={{ fontSize: 17, fontWeight: 600 }}>
            {t('buttons.searchTerm.delete')}
          </Typography>
          <CloseDialog onClose={onClose} />
        </DialogTitle>
        <DialogContent>
          <div id="alert-dialog-description">
            <Typography variant="caption" sx={{ fontSize: 15 }}>
              {t('dialog.delete.description')}
            </Typography>
            {row?.original && (
              <Typography variant="body2" sx={{ mt: 1, fontWeight: 600, color: 'text.secondary' }}>
                "{row.original.keyword}" ({t('fields.searchTerm.count')}: {row.original.count})
              </Typography>
            )}
          </div>
        </DialogContent>
        <DialogActions sx={{ p: '1.25rem' }}>
          <Button onClick={onClose}>{t('buttons.cancel')}</Button>
          <Button disableElevation onClick={handleSubmit} size="large" variant="contained" color="error">
            {t('buttons.delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default DeleteSearchTerm;
