'use client';

import {useCallback, useEffect, useState} from 'react';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import {Add, Refresh} from '@mui/icons-material';
import {useSession} from 'next-auth/react';
import {useTranslations} from 'next-intl';

import MainCard from '@dashboard/_components/MainCard';
import Notify from '@dashboard/_components/@extended/Notify';
import InstagramService from '@dashboard/(socials)/_service/InstagramService';
import {
  InstagramCommentMatchMode,
  InstagramCommentRuleAction,
  InstagramCommentRuleModel,
  InstagramCommentRuleUpsertModel,
} from '@dashboard/(socials)/_types/InstagramModels';
import CONFIG from '@root/config';

const emptyRule = (): InstagramCommentRuleUpsertModel => ({
  id: 0,
  name: '',
  keyword: '',
  matchMode: 0,
  action: 0,
  replyTemplate: '',
  isActive: true,
  priority: 100,
});

export default function InstagramCommentRulesPage() {
  const t = useTranslations('');
  const {data: session, status} = useSession();
  const jwt = session?.accessToken;

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<InstagramCommentRuleModel[]>([]);
  const [notify, setNotify] = useState<NotifyProps>({open: false});
  const [editing, setEditing] = useState<InstagramCommentRuleUpsertModel | null>(
    null,
  );

  const load = useCallback(async () => {
    if (!jwt) return;
    setLoading(true);
    try {
      const res = await new InstagramService(jwt).getCommentRules();
      setItems(res.succeeded ? (res.data ?? []) : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [jwt]);

  useEffect(() => {
    document.title =
      t('pages.instagramCommentRules') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  useEffect(() => {
    if (status === 'loading') return;
    if (!jwt) {
      setLoading(false);
      return;
    }
    load();
  }, [status, jwt, load]);

  const save = async () => {
    if (!jwt || !editing) return;
    setBusy(true);
    try {
      const res = await new InstagramService(jwt).upsertCommentRule(editing);
      if (res.succeeded) {
        setNotify({
          open: true,
          description: t('fields.instagram.commentRules.saveSuccess'),
        });
        setEditing(null);
        await load();
      } else {
        setNotify({
          open: true,
          type: 'error',
          description: res.message || t('fields.instagram.commentRules.saveError'),
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const remove = async (ruleId: number) => {
    if (!jwt) return;
    setBusy(true);
    try {
      const res = await new InstagramService(jwt).deleteCommentRule(ruleId);
      if (res.succeeded) {
        await load();
      } else {
        setNotify({
          open: true,
          type: 'error',
          description: res.message || t('fields.instagram.commentRules.deleteError'),
        });
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <Grid container spacing={3}>
      <Notify notify={notify} setNotify={setNotify} />
      <Grid size={12}>
        <Stack
          direction="row"
          sx={{justifyContent: 'space-between', alignItems: 'center'}}>
          <Typography variant="body2" color="text.secondary">
            {t('fields.instagram.commentRules.subtitle')}
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button
              startIcon={<Add />}
              variant="contained"
              size="small"
              onClick={() => setEditing(emptyRule())}>
              {t('fields.instagram.commentRules.add')}
            </Button>
            <Button
              startIcon={<Refresh />}
              variant="outlined"
              size="small"
              onClick={load}
              disabled={loading}>
              {t('fields.instagram.commentRules.refresh')}
            </Button>
          </Stack>
        </Stack>
      </Grid>
      <Grid size={12}>
        <MainCard>
          {loading || status === 'loading' ? (
            <>
              <Box sx={{display: 'flex', gap: 2, px: 1, py: 1.5}}>
                {['18%', '22%', '16%', '10%', '14%', '20%'].map((width, i) => (
                  <Skeleton animation="wave" key={i} variant="text" width={width} height={20} />
                ))}
              </Box>
              {Array.from({length: 6}).map((_, row) => (
                <Box key={row} sx={{display: 'flex', alignItems: 'center', gap: 2, px: 1, py: 1}}>
                  {['18%', '22%', '16%', '10%', '14%', '20%'].map((width, i) => (
                    <Skeleton animation="wave" key={i} variant="text" width={width} height={24} />
                  ))}
                </Box>
              ))}
            </>
          ) : items.length === 0 ? (
            <Typography color="text.secondary" sx={{py: 4, textAlign: 'center'}}>
              {t('fields.instagram.commentRules.empty')}
            </Typography>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('fields.instagram.commentRules.colName')}</TableCell>
                  <TableCell>{t('fields.instagram.commentRules.colKeyword')}</TableCell>
                  <TableCell>{t('fields.instagram.commentRules.colAction')}</TableCell>
                  <TableCell>{t('fields.instagram.commentRules.colPriority')}</TableCell>
                  <TableCell>{t('fields.instagram.commentRules.colStatus')}</TableCell>
                  <TableCell align="right">
                    {t('fields.instagram.commentRules.colActions')}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.name}</TableCell>
                    <TableCell>
                      <Typography variant="body2">{r.keyword}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        {r.matchModeName}
                      </Typography>
                    </TableCell>
                    <TableCell>{r.actionName}</TableCell>
                    <TableCell>{r.priority}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        color={r.isActive ? 'success' : 'default'}
                        label={
                          r.isActive
                            ? t('fields.instagram.commentRules.active')
                            : t('fields.instagram.commentRules.inactive')
                        }
                      />
                    </TableCell>
                    <TableCell align="right">
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{justifyContent: 'flex-end'}}>
                        <Button
                          size="small"
                          onClick={() =>
                            setEditing({
                              id: r.id,
                              name: r.name,
                              keyword: r.keyword,
                              matchMode: r.matchMode,
                              action: r.action,
                              replyTemplate: r.replyTemplate || '',
                              isActive: r.isActive,
                              priority: r.priority,
                            })
                          }>
                          {t('fields.instagram.commentRules.edit')}
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          disabled={busy}
                          onClick={() => remove(r.id)}>
                          {t('fields.instagram.commentRules.delete')}
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </MainCard>
      </Grid>

      <Dialog
        open={editing != null}
        onClose={() => setEditing(null)}
        fullWidth
        maxWidth="sm">
        <DialogTitle>
          {editing?.id
            ? t('fields.instagram.commentRules.edit')
            : t('fields.instagram.commentRules.add')}
        </DialogTitle>
        <DialogContent>
          {editing && (
            <Stack spacing={2} sx={{mt: 1}}>
              <TextField
                label={t('fields.instagram.commentRules.name')}
                value={editing.name}
                onChange={(e) => setEditing({...editing, name: e.target.value})}
                fullWidth
              />
              <TextField
                label={t('fields.instagram.commentRules.keyword')}
                value={editing.keyword}
                onChange={(e) =>
                  setEditing({...editing, keyword: e.target.value})
                }
                fullWidth
              />
              <FormControl fullWidth>
                <InputLabel id="match-mode-label">
                  {t('fields.instagram.commentRules.matchMode')}
                </InputLabel>
                <Select
                  labelId="match-mode-label"
                  label={t('fields.instagram.commentRules.matchMode')}
                  value={editing.matchMode}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      matchMode: Number(e.target.value) as InstagramCommentMatchMode,
                    })
                  }>
                  <MenuItem value={0}>Contains</MenuItem>
                  <MenuItem value={1}>Equals</MenuItem>
                  <MenuItem value={2}>StartsWith</MenuItem>
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel id="action-label">
                  {t('fields.instagram.commentRules.action')}
                </InputLabel>
                <Select
                  labelId="action-label"
                  label={t('fields.instagram.commentRules.action')}
                  value={editing.action}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      action: Number(e.target.value) as InstagramCommentRuleAction,
                    })
                  }>
                  <MenuItem value={0}>PublicReply</MenuItem>
                  <MenuItem value={1}>PrivateReply</MenuItem>
                  <MenuItem value={2}>Hide</MenuItem>
                  <MenuItem value={3}>PublicThenPrivate</MenuItem>
                </Select>
              </FormControl>
              {editing.action !== 2 && (
                <TextField
                  label={t('fields.instagram.commentRules.template')}
                  value={editing.replyTemplate || ''}
                  onChange={(e) =>
                    setEditing({...editing, replyTemplate: e.target.value})
                  }
                  multiline
                  minRows={3}
                  fullWidth
                />
              )}
              <TextField
                label={t('fields.instagram.commentRules.priority')}
                type="number"
                value={editing.priority}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    priority: Number(e.target.value) || 0,
                  })
                }
                fullWidth
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={editing.isActive}
                    onChange={(e) =>
                      setEditing({...editing, isActive: e.target.checked})
                    }
                  />
                }
                label={t('fields.instagram.commentRules.active')}
              />
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditing(null)}>
            {t('fields.instagram.commentRules.close')}
          </Button>
          <Button variant="contained" disabled={busy} onClick={save}>
            {t('fields.instagram.commentRules.save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
}
