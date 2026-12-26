'use client';

import { useState } from 'react';
import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';

import Dialog from '@dashboard/_components/ResponsiveDialog';
import Notify from '@dashboard/_components/@extended/Notify';
import DatabaseBackupService from '../../_service/DatabaseBackupService';
import DatabaseBackupModel from '../../_types/DatabaseBackupModel';

interface DeleteDatabaseBackupProps {
  backup?: DatabaseBackupModel;
  open: boolean;
  setOpen: (open: boolean) => void;
  refetch: () => void;
}

export default function DeleteDatabaseBackup({
  backup,
  open,
  setOpen,
  refetch,
}: DeleteDatabaseBackupProps) {
  const t = useTranslations('');
  const [notify, setNotify] = useState<NotifyProps>({ open: false });
  const [loading, setLoading] = useState(false);
  const { data: session } = useSession();
  const jwt = session?.accessToken;
  const backupService = new DatabaseBackupService(jwt ?? '');

  const onClose = () => {
    if (!loading) {
      setOpen(false);
    }
  };

  const handleSubmit = async () => {
    if (!backup?.id) return;
    setLoading(true);
    try {
      const result = await backupService.deleteBackup(backup.id);
      if (result?.succeeded ?? true) {
        setOpen(false);
        setNotify({ open: true, description: t('pages.databaseBackup.deleteSuccess') });
        refetch();
      } else {
        setNotify({
          open: true,
          type: 'error',
          description: result?.message || t('dialog.delete.error'),
        });
      }
    } catch (error: any) {
      setNotify({
        open: true,
        type: 'error',
        description: error?.message || String(error),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />
      <Dialog
        open={open}
        onClose={onClose}
        aria-labelledby="delete-backup-dialog-title"
        aria-describedby="delete-backup-dialog-description"
      >
        <DialogTitle id="delete-backup-dialog-title">
          <Typography variant="caption" sx={{ fontSize: 17, fontWeight: 600 }}>
            {t('buttons.databaseBackup.delete')}
          </Typography>
          <IconButton
            aria-label="close"
            onClick={onClose}
            disabled={loading}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <div id="delete-backup-dialog-description">
            <Typography variant="caption" sx={{ fontSize: 15 }}>
              {t('dialog.delete.description')}
            </Typography>
            {backup?.fileName && (
              <Typography
                variant="body2"
                sx={{ mt: 1, fontWeight: 600, color: 'text.secondary' }}
              >
                {backup.fileName}
              </Typography>
            )}
          </div>
        </DialogContent>
        <DialogActions sx={{ p: '1.25rem' }}>
          <Button onClick={onClose} disabled={loading}>
            {t('buttons.cancel')}
          </Button>
          <Button
            disableElevation
            onClick={handleSubmit}
            size="large"
            variant="contained"
            color="error"
            disabled={loading}
          >
            {loading ? t('buttons.saving') : t('buttons.delete')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
