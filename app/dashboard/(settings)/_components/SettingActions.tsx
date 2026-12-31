'use client';

import {useEffect, useState} from 'react';
import {Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, Typography} from '@mui/material';
import Save from '@mui/icons-material/Save';
import {useTranslations} from 'next-intl';

// All settings forms share the same reset confirmation and page-exit protection.
export default function SettingActions({dirty, busy, valid, reset, reload}: {
  dirty: boolean; busy: boolean; valid: boolean; reset: () => void; reload: () => void;
}) {
  const t = useTranslations('pages.businessSettings');
  const [confirm, setConfirm] = useState<'reset'|'reload'>();
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {event.preventDefault(); event.returnValue = true;};
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  return <Stack direction="row" sx={{flexWrap:'wrap', alignItems:'center', gap:1}}>
    <Typography variant="caption" color={dirty ? 'warning.main' : 'text.secondary'} sx={{flexGrow:1}}>
      {dirty ? t('dirty') : t('source')}
    </Typography>
    <Button disabled={busy} onClick={() => dirty ? setConfirm('reload') : reload()}>{t('reload')}</Button>
    <Button color="warning" disabled={busy} onClick={() => setConfirm('reset')}>{t('reset')}</Button>
    <Button type="submit" variant="contained" startIcon={<Save />} disabled={!valid || busy}>{t('save')}</Button>
    <Dialog open={!!confirm} onClose={() => setConfirm(undefined)}>
      <DialogTitle>{t(confirm ?? 'reset')}</DialogTitle>
      <DialogContent>{confirm === 'reset' ? t('confirm') : t('discard')}</DialogContent>
      <DialogActions>
        <Button onClick={() => setConfirm(undefined)}>{t('cancel')}</Button>
        <Button color="warning" onClick={() => {
          setConfirm(undefined);
          if (confirm === 'reset') reset(); else reload();
        }}>{t(confirm ?? 'reset')}</Button>
      </DialogActions>
    </Dialog>
  </Stack>;
}
