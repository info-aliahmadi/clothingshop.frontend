'use client';


import AnimateButton from '@dashboard/_components/@extended/AnimateButton';
import Notify from '@dashboard/_components/@extended/Notify';
import Dialog from '@dashboard/_components/ResponsiveDialog';
import MainCard from '@dashboard/_components/MainCard';
import TableCard from '@dashboard/_components/TableCard';
import MaterialTable from '@dashboard/_components/MaterialTable/MaterialTable';
import type {MRT_Column} from '@root/app/types/MRT_Column';
import {Add, Close, Delete, Edit} from '@mui/icons-material';
import {useEffect, useMemo, useState} from 'react';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';
import {
  TextField, MenuItem, Typography, Button, Checkbox, DialogActions, DialogContent, DialogTitle,
  FormControlLabel, Stack, Grid, InputLabel, OutlinedInput, FormHelperText, IconButton, Tooltip, Box, LinearProgress,
} from '@mui/material';
import {refreshAfterTypeChange, useAttributeTypes, type AttributeTypeDefinition} from '@root/app/types/useAttributeTypes';
import ProductAttributeService from '../../_service/ProductAttributeService';

const blank: AttributeTypeDefinition = {
  id: -1, key: '', displayName: '', displayOrder: 0, filterable: true, isEnabled: true, isVariant: false, displayType: 2,
};

export default function AttributeTypeManager({canManage}: {canManage: boolean}) {
  const t = useTranslations();
  const {data: session} = useSession();
  const {types, refresh, failed, loading} = useAttributeTypes();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(blank);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [notify, setNotify] = useState<NotifyProps>({open: false});

  useEffect(() => {
    if (failed) {
      setNotify({open: true, type: 'error', description: t('notification.productAttributeType.error')});
    }
  }, [failed, t]);

  const columns = useMemo<MRT_Column<AttributeTypeDefinition>[]>(() => [
    {accessorKey: 'displayName', header: t('fields.productAttributeType.displayName'), type: 'string', enableClickToCopy: true},
    {accessorKey: 'key', header: t('fields.productAttributeType.key'), type: 'string', enableClickToCopy: true},
    {accessorKey: 'displayOrder', header: t('fields.productAttributeType.displayOrder'), type: 'number'},
    {accessorKey: 'isEnabled', header: t('fields.productAttributeType.enabled'), type: 'boolean'},
    {accessorKey: 'isVariant', header: t('fields.productAttributeType.variant'), type: 'boolean'},
    {accessorKey: 'filterable', header: t('fields.productAttributeType.visibility'), type: 'boolean'},
  ], [t]);
  function select(item: AttributeTypeDefinition, deleting = false) {
    setOpen(true);
    setNotify({open: false});
    setDraft(item);
    setConfirm(deleting);
  }

  async function submit() {
    if (!canManage || !session?.accessToken || busy) return;
    setBusy(true);
    try {
      const service = new ProductAttributeService(session.accessToken);
      const result = confirm
        ? await service.deleteType(draft.id)
        : await service.saveType({...draft, key: draft.key.trim(), displayName: draft.displayName.trim()});
      if (!result.succeeded) {
        const message = result.status === 503 ? 'validation.productAttributeType.duplicate'
          : result.status === 502 ? (confirm ? 'validation.productAttributeType.inUse' : 'validation.productAttributeType.skuInUse')
          : 'notification.productAttributeType.error';
        setNotify({open: true, type: 'error', description: t(message)});

        return;
      }
      await refreshAfterTypeChange();
      setOpen(false);
      setNotify({
        open: true,
        description: t(confirm ? 'notification.productAttributeType.deleted' : 'notification.productAttributeType.saved'),
      });

    } catch {
      setNotify({open: true, type: 'error', description: t('notification.productAttributeType.error')});
    } finally {
      setBusy(false);
    }
  }

  return <>
    <Notify notify={notify} setNotify={setNotify} />
    <MainCard title={canManage ? (
      <Button color="primary" variant="contained" startIcon={<Add />}
        disabled={busy || loading || failed} onClick={() => select(blank)}>
        {t('buttons.productAttributeType.add')}
      </Button>
    ) : t('pages.productAttributeTypes')}>
      {loading && <LinearProgress />}
      {failed && <Button onClick={() => refresh(true)}>{t('buttons.productAttributeType.retry')}</Button>}
      <TableCard>
        <MaterialTable
          columns={columns}
          dataSet={types}
          pageSize={25}
          autoResetPageIndex
          enableRowActions={canManage}
          renderRowActions={({row}) => (
            <Box sx={{display: 'flex', gap: '1rem'}}>
              <Tooltip arrow title={t('buttons.productAttributeType.delete')}>
                <IconButton color="error" aria-label={t('buttons.productAttributeType.delete')}
                  onClick={() => select(row.original, true)}><Delete /></IconButton>
              </Tooltip>
              <Tooltip arrow title={t('buttons.productAttributeType.edit')}>
                <IconButton aria-label={t('buttons.productAttributeType.edit')}
                  onClick={() => select(row.original)}>
                  <Edit />
                </IconButton>
              </Tooltip>
            </Box>
          )}
          displayColumnDefOptions={{'mrt-row-actions': {size: 120, minSize: 120, maxSize: 120}}}
        />
      </TableCard>
    </MainCard>
    <Dialog open={open} fullWidth={!confirm} onClose={() => !busy && setOpen(false)}
      aria-labelledby="attribute-type-title" aria-describedby={confirm ? 'attribute-type-description' : undefined}>
      <DialogTitle id="attribute-type-title">
        {confirm ? (
          <Typography variant="caption" sx={{fontSize: 17, fontWeight: 600}}>
            {t('buttons.productAttributeType.delete')}
          </Typography>
        ) : t(draft.id >= 0 ? 'buttons.productAttributeType.edit' : 'buttons.productAttributeType.add')}
        <IconButton aria-label={t('buttons.productAttributeType.close')} disabled={busy}
          onClick={() => setOpen(false)} sx={{position: 'absolute', right: 8, top: 8, color: 'grey.500'}}>
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        {confirm ? (
          <Typography id="attribute-type-description" variant="caption" sx={{fontSize: 15}}>
            {t('dialog.productAttributeType.delete', {name: draft.displayName})}
          </Typography>
        ) : (
          <Grid container spacing={3}>
            <Grid size={12}>
              <Stack spacing={1}>
                <InputLabel htmlFor="attribute-type-displayName">{t('fields.productAttributeType.displayName')}</InputLabel>
                <OutlinedInput
                  id="attribute-type-displayName" fullWidth placeholder={t('fields.productAttributeType.displayName')}
                  value={draft.displayName} disabled={busy}
                  onChange={e => setDraft({...draft, displayName: e.target.value})}
                />
              </Stack>
            </Grid>
            <Grid size={12}>
              <Stack spacing={1}>
                <InputLabel htmlFor="attribute-type-key">{t('fields.productAttributeType.key')}</InputLabel>
                <OutlinedInput
                  id="attribute-type-key" fullWidth placeholder={t('fields.productAttributeType.key')}
                  aria-describedby="attribute-type-key-hint" value={draft.key} disabled={busy || draft.id >= 0}
                  onChange={e => setDraft({...draft, key: e.target.value.toLowerCase()})}
                />
                <FormHelperText id="attribute-type-key-hint">{t('fields.productAttributeType.hint')}</FormHelperText>
              </Stack>
            </Grid>
            <Grid size={12}>
              <Stack spacing={1}>
                <InputLabel htmlFor="attribute-type-displayOrder">{t('fields.productAttributeType.displayOrder')}</InputLabel>
                <OutlinedInput
                  id="attribute-type-displayOrder" fullWidth placeholder={t('fields.productAttributeType.displayOrder')}
                  type="number" value={draft.displayOrder} disabled={busy}
                  onChange={e => setDraft({...draft, displayOrder: Number(e.target.value)})}
                />
              </Stack>
            </Grid>
            <Grid size={12}>
              <FormControlLabel label={t('fields.productAttributeType.enabled')} control={
                <Checkbox checked={draft.isEnabled} disabled={busy}
                  onChange={e => setDraft({...draft, isEnabled: e.target.checked})} />
              } />
              <FormControlLabel label={t('fields.productAttributeType.variant')} control={
                <Checkbox checked={draft.isVariant} disabled={busy || !draft.isEnabled}
                  onChange={e => setDraft({...draft, isVariant: e.target.checked})} />
              } />
              <FormControlLabel label={t('fields.productAttributeType.filter')} control={
                <Checkbox checked={draft.filterable} disabled={busy || !draft.isEnabled}
                  onChange={e => setDraft({...draft, filterable: e.target.checked})} />
              } />
            </Grid>
            <Grid size={12}>
              <TextField select fullWidth label={t('fields.productAttributeType.selector')}
                value={draft.displayType} disabled={busy || !draft.isEnabled || !draft.isVariant}
                onChange={e => setDraft({...draft, displayType: Number(e.target.value)})}>
                {['dropdown', 'button', 'color', 'image'].map((key, index) =>
                  <MenuItem key={key} value={index + 1}>{t('fields.productAttributeType.' + key)}</MenuItem>)}
              </TextField>
            </Grid>
          </Grid>
        )}
      </DialogContent>
      <DialogActions sx={{p: '1.25rem'}}>
        {confirm ? <>
          <Button disabled={busy} onClick={() => setOpen(false)}>{t('buttons.productAttributeType.cancel')}</Button>
          <Button disableElevation size="large" variant="contained" color="error" onClick={submit}
            disabled={busy || loading || !session?.accessToken}>
            {t('buttons.productAttributeType.delete')}
          </Button>
        </> : <>
          <AnimateButton>
            <Button disabled={busy} onClick={() => setOpen(false)}>{t('buttons.productAttributeType.cancel')}</Button>
          </AnimateButton>
          <AnimateButton>
            <Button disableElevation fullWidth size="large" variant="contained" color="primary" onClick={submit}
              startIcon={<Add />}
              disabled={busy || loading || !session?.accessToken ||
                !draft.displayName.trim() || draft.displayName.trim().length > 100 ||
                !/^[a-z][a-z0-9_-]{0,63}$/.test(draft.key.trim()) ||
                !Number.isInteger(draft.displayOrder) || draft.displayOrder < 0 || draft.displayOrder > 2147483647
              }>
              {t(draft.id >= 0 ? 'buttons.productAttributeType.edit' : 'buttons.productAttributeType.add')}
            </Button>
          </AnimateButton>
        </>}
      </DialogActions>
    </Dialog>
  </>;
}
