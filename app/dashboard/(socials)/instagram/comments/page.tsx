'use client';

import {useCallback, useEffect, useState} from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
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
import {Refresh, Sync} from '@mui/icons-material';
import {useSession} from 'next-auth/react';
import {useLocale, useTranslations} from 'next-intl';
import Link from 'next/link';

import MainCard from '@dashboard/_components/MainCard';
import Notify from '@dashboard/_components/@extended/Notify';
import InstagramService from '@dashboard/(socials)/_service/InstagramService';
import {InstagramCommentModel} from '@dashboard/(socials)/_types/InstagramModels';
import CONFIG from '@root/config';
import {DateTimeViewer} from '@root/utils/DateViewer';
import {Locale} from '@root/locales/Language';

export default function InstagramCommentsPage() {
  const t = useTranslations('');
  const locale = useLocale() as Locale;
  const {data: session, status} = useSession();
  const jwt = session?.accessToken;

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [items, setItems] = useState<InstagramCommentModel[]>([]);
  const [notify, setNotify] = useState<NotifyProps>({open: false});
  const [replyId, setReplyId] = useState<string | null>(null);
  const [replyMode, setReplyMode] = useState<'public' | 'private'>('public');
  const [replyText, setReplyText] = useState('');

  const load = useCallback(async () => {
    if (!jwt) return;
    setLoading(true);
    try {
      const res = await new InstagramService(jwt).getComments(undefined, 100);
      setItems(res.succeeded ? (res.data ?? []) : []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [jwt]);

  useEffect(() => {
    document.title = t('pages.instagramComments') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  useEffect(() => {
    if (status === 'loading') return;
    if (!jwt) {
      setLoading(false);
      return;
    }
    load();
  }, [status, jwt, load]);

  const sync = async () => {
    if (!jwt) return;
    setBusy(true);
    try {
      const res = await new InstagramService(jwt).syncComments();
      if (res.succeeded) {
        setNotify({
          open: true,
          description: t('fields.instagram.comments.syncSuccess'),
        });
        await load();
      } else {
        setNotify({
          open: true,
          type: 'error',
          description: res.message || t('fields.instagram.comments.syncError'),
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const submitReply = async () => {
    if (!jwt || !replyId || !replyText.trim()) return;
    setBusy(true);
    try {
      const service = new InstagramService(jwt);
      const res =
        replyMode === 'public'
          ? await service.replyToComment({
              externalCommentId: replyId,
              message: replyText.trim(),
            })
          : await service.privateReplyToComment({
              externalCommentId: replyId,
              message: replyText.trim(),
            });
      if (res.succeeded) {
        setNotify({
          open: true,
          description: t('fields.instagram.comments.replySuccess'),
        });
        setReplyId(null);
        setReplyText('');
        await load();
      } else {
        setNotify({
          open: true,
          type: 'error',
          description: res.message || t('fields.instagram.comments.replyError'),
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const hide = async (externalCommentId: string, nextHide: boolean) => {
    if (!jwt) return;
    setBusy(true);
    try {
      const res = await new InstagramService(jwt).hideComment({
        externalCommentId,
        hide: nextHide,
      });
      if (res.succeeded) {
        await load();
      } else {
        setNotify({
          open: true,
          type: 'error',
          description: res.message || t('fields.instagram.comments.hideError'),
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const remove = async (externalCommentId: string) => {
    if (!jwt) return;
    setBusy(true);
    try {
      const res = await new InstagramService(jwt).deleteComment(externalCommentId);
      if (res.succeeded) {
        await load();
      } else {
        setNotify({
          open: true,
          type: 'error',
          description: res.message || t('fields.instagram.comments.deleteError'),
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
            {t('fields.instagram.comments.subtitle')}
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button
              component={Link}
              href="/dashboard/instagram/comment-rules"
              variant="outlined"
              size="small">
              {t('fields.instagram.comments.manageRules')}
            </Button>
            <Button
              startIcon={<Sync />}
              variant="contained"
              size="small"
              disabled={busy}
              onClick={sync}>
              {t('fields.instagram.comments.sync')}
            </Button>
            <Button
              startIcon={<Refresh />}
              variant="outlined"
              size="small"
              disabled={loading}
              onClick={load}>
              {t('fields.instagram.comments.refresh')}
            </Button>
          </Stack>
        </Stack>
      </Grid>
      <Grid size={12}>
        <MainCard>
          {loading || status === 'loading' ? (
            <>
              <Box sx={{display: 'flex', gap: 2, px: 1, py: 1.5}}>
                {['16%', '32%', '16%', '14%', '22%'].map((width, i) => (
                  <Skeleton animation="wave" key={i} variant="text" width={width} height={20} />
                ))}
              </Box>
              {Array.from({length: 8}).map((_, row) => (
                <Box key={row} sx={{display: 'flex', alignItems: 'center', gap: 2, px: 1, py: 1}}>
                  {['16%', '32%', '16%', '14%', '22%'].map((width, i) => (
                    <Skeleton animation="wave" key={i} variant="text" width={width} height={24} />
                  ))}
                </Box>
              ))}
            </>
          ) : items.length === 0 ? (
            <Typography color="text.secondary" sx={{py: 4, textAlign: 'center'}}>
              {t('fields.instagram.comments.empty')}
            </Typography>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('fields.instagram.comments.colFrom')}</TableCell>
                  <TableCell>{t('fields.instagram.comments.colText')}</TableCell>
                  <TableCell>{t('fields.instagram.comments.colWhen')}</TableCell>
                  <TableCell>{t('fields.instagram.comments.colFlags')}</TableCell>
                  <TableCell align="right">
                    {t('fields.instagram.comments.colActions')}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((c) => (
                  <TableRow key={c.id}>
                    <TableCell>
                      {c.fromUsername ? `@${c.fromUsername}` : c.fromIgSid || '—'}
                    </TableCell>
                    <TableCell sx={{maxWidth: 320}}>
                      <Typography variant="body2">{c.text || '—'}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        media: {c.mediaId}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {DateTimeViewer(locale, new Date(c.commentedAtUtc))}
                    </TableCell>
                    <TableCell>
                      <Stack
                        direction="row"
                        spacing={0.5}
                        useFlexGap
                        sx={{flexWrap: 'wrap'}}>
                        {c.isHidden && (
                          <Chip size="small" label={t('fields.instagram.comments.hidden')} />
                        )}
                        {c.hasPublicReply && (
                          <Chip size="small" color="success" label="reply" />
                        )}
                        {c.privateReplySent && (
                          <Chip size="small" color="info" label="DM" />
                        )}
                        {c.matchedRuleName && (
                          <Chip size="small" color="secondary" label={c.matchedRuleName} />
                        )}
                      </Stack>
                    </TableCell>
                    <TableCell align="right">
                      <Stack
                        direction="row"
                        spacing={0.5}
                        useFlexGap
                        sx={{justifyContent: 'flex-end', flexWrap: 'wrap'}}>
                        <Button
                          size="small"
                          disabled={busy}
                          onClick={() => {
                            setReplyMode('public');
                            setReplyId(c.externalCommentId);
                            setReplyText('');
                          }}>
                          {t('fields.instagram.comments.reply')}
                        </Button>
                        <Button
                          size="small"
                          disabled={busy || c.privateReplySent}
                          onClick={() => {
                            setReplyMode('private');
                            setReplyId(c.externalCommentId);
                            setReplyText('');
                          }}>
                          {t('fields.instagram.comments.privateReply')}
                        </Button>
                        <Button
                          size="small"
                          disabled={busy}
                          onClick={() => hide(c.externalCommentId, !c.isHidden)}>
                          {c.isHidden
                            ? t('fields.instagram.comments.unhide')
                            : t('fields.instagram.comments.hide')}
                        </Button>
                        <Button
                          size="small"
                          color="error"
                          disabled={busy}
                          onClick={() => remove(c.externalCommentId)}>
                          {t('fields.instagram.comments.delete')}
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
        open={replyId != null}
        onClose={() => setReplyId(null)}
        fullWidth
        maxWidth="sm">
        <DialogTitle>
          {replyMode === 'public'
            ? t('fields.instagram.comments.reply')
            : t('fields.instagram.comments.privateReply')}
        </DialogTitle>
        <DialogContent>
          <TextField
            sx={{mt: 1}}
            fullWidth
            multiline
            minRows={3}
            value={replyText}
            onChange={(e) => setReplyText(e.target.value)}
            label={t('fields.instagram.comments.replyMessage')}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReplyId(null)}>
            {t('fields.instagram.comments.close')}
          </Button>
          <Button
            variant="contained"
            disabled={busy || !replyText.trim()}
            onClick={submitReply}>
            {t('fields.instagram.comments.send')}
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
}
