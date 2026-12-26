'use client';

import {useEffect, useState} from 'react';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  FormControlLabel,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {alpha} from '@mui/material/styles';
import {AddCommentOutlined} from '@mui/icons-material';
import {useTranslations} from 'next-intl';
import {useSession} from 'next-auth/react';
import OrderService from '../../_service/OrderService';
import OrderNoteModel from '../../_types/Order/OrderNoteModel';
import {DateTimeViewer} from '@root/utils/DateViewer';
import CONFIG from '@root/config';
import Notify from '@dashboard/_components/@extended/Notify';

export default function OrderNotesPanel({orderId}: Readonly<{orderId: number}>) {
  const t = useTranslations('');
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const defaultLanguage = session?.user.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;
  const service = new OrderService(jwt ?? '');

  const [notes, setNotes] = useState<OrderNoteModel[]>([]);
  const [note, setNote] = useState('');
  const [displayToCustomer, setDisplayToCustomer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notify, setNotify] = useState<NotifyProps>({open: false});

  const loadNotes = () => {
    if (orderId <= 0) return;
    setLoading(true);
    service
      .getOrderNotes(orderId)
      .then((result) => {
        if (result.succeeded === true) {
          setNotes(result.data ?? []);
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadNotes();
  }, [orderId]);

  const handleAdd = () => {
    if (!note.trim()) return;
    setSaving(true);
    service
      .addOrderNote({
        orderId,
        note: note.trim(),
        displayToCustomer,
      })
      .then((result) => {
        if (result.succeeded !== true) {
          setNotify({
            open: true,
            type: 'error',
            description: result.message || t('notification.error-description'),
          });
          return;
        }
        setNote('');
        setDisplayToCustomer(false);
        setNotify({open: true});
        loadNotes();
      })
      .catch((error) => {
        setNotify({open: true, type: 'error', description: error?.message || error});
      })
      .finally(() => setSaving(false));
  };

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />
      <Stack spacing={2.5}>
        <Box
          sx={{
            p: 2,
            borderRadius: 2,
            border: 1,
            borderColor: 'divider',
            bgcolor: (theme) =>
              theme.palette.mode === 'dark'
                ? alpha(theme.palette.common.white, 0.03)
                : alpha(theme.palette.primary.main, 0.03),
          }}
        >
          <Stack spacing={1.25}>
            <TextField
              fullWidth
              size="small"
              multiline
              minRows={2}
              label={t('fields.order.adminComment')}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <Stack
              direction={{xs: 'column', sm: 'row'}}
              spacing={1}
              sx={{alignItems: {sm: 'center'}, justifyContent: 'space-between'}}
            >
              <Box>
                <FormControlLabel
                  control={
                    <Checkbox
                      size="small"
                      checked={displayToCustomer}
                      onChange={(e) => setDisplayToCustomer(e.target.checked)}
                    />
                  }
                  label={t('fields.order.displayToCustomer')}
                />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{display: 'block', pl: 4}}
                >
                  {t('fields.order.displayToCustomerHint')}
                </Typography>
              </Box>
              <Button
                variant="contained"
                startIcon={<AddCommentOutlined />}
                disabled={saving || !note.trim()}
                onClick={handleAdd}
                sx={{minWidth: 140, alignSelf: {xs: 'stretch', sm: 'center'}}}
              >
                {t('buttons.order.addNote')}
              </Button>
            </Stack>
          </Stack>
        </Box>

        {loading ? (
          <Box sx={{display: 'flex', justifyContent: 'center', py: 3}}>
            <CircularProgress size={24} />
          </Box>
        ) : notes.length === 0 ? (
          <Box
            sx={{
              py: 4,
              textAlign: 'center',
              borderRadius: 2,
              border: '1px dashed',
              borderColor: 'divider',
            }}
          >
            <Typography variant="body2" color="text.secondary">
              {t('fields.order.noNotes')}
            </Typography>
          </Box>
        ) : (
          <Stack spacing={1.25}>
            {notes.map((item) => (
              <Box
                key={item.id}
                sx={{
                  position: 'relative',
                  pl: 2.5,
                  py: 1.5,
                  pr: 1.5,
                  borderRadius: 2,
                  border: 1,
                  borderColor: 'divider',
                  bgcolor: 'background.paper',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    left: 10,
                    top: 18,
                    bottom: 18,
                    width: 3,
                    borderRadius: 1,
                    bgcolor: item.displayToCustomer ? 'info.main' : 'divider',
                  },
                }}
              >
                <Stack
                  direction="row"
                  spacing={1}
                  sx={{alignItems: 'flex-start', justifyContent: 'space-between', mb: 0.75}}
                >
                  <Typography variant="caption" color="text.secondary">
                    {DateTimeViewer(defaultLanguage, item.createdOnUtc)}
                  </Typography>
                  {item.displayToCustomer && (
                    <Chip
                      size="small"
                      color="info"
                      variant="outlined"
                      label={t('fields.order.visibleToCustomer')}
                    />
                  )}
                </Stack>
                <Typography variant="body2" sx={{whiteSpace: 'pre-wrap'}}>
                  {item.note}
                </Typography>
              </Box>
            ))}
          </Stack>
        )}
      </Stack>
    </>
  );
}
