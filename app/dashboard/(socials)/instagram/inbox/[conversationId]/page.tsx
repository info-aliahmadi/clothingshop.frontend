'use client';

import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  Avatar,
  Box,
  Button,
  Grid,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {ArrowBack, Person, Send} from '@mui/icons-material';
import {useSession} from 'next-auth/react';
import {useLocale, useTranslations} from 'next-intl';
import {useRouter} from 'next/navigation';

import MainCard from '@dashboard/_components/MainCard';
import Notify from '@dashboard/_components/@extended/Notify';
import InstagramService from '@dashboard/(socials)/_service/InstagramService';
import {
  InstagramConversationDetailModel,
  InstagramMessageModel,
} from '@dashboard/(socials)/_types/InstagramModels';
import CONFIG from '@root/config';
import {showDistanceToNow} from '@root/utils/DateViewer';
import {Locale} from '@root/locales/Language';

export default function InstagramConversationPage({
  params,
}: {
  readonly params: Promise<{conversationId: string}>;
}) {
  const t = useTranslations('');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const {data: session, status} = useSession();
  const jwt = session?.accessToken;
  const {conversationId: idParam} = React.use(params);
  const conversationId = Number(idParam);
  const bottomRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [detail, setDetail] =
    useState<InstagramConversationDetailModel | null>(null);
  const [text, setText] = useState('');
  const [notify, setNotify] = useState<NotifyProps>({open: false});

  const load = useCallback(async () => {
    if (!jwt || conversationId <= 0) return;
    setLoading(true);
    try {
      const service = new InstagramService(jwt);
      const res = await service.getConversationDetail(conversationId);
      if (res.succeeded && res.data) {
        setDetail(res.data);
        if ((res.data.conversation?.unreadCount ?? 0) > 0) {
          await service.readConversation(conversationId);
          setDetail({
            ...res.data,
            conversation: {...res.data.conversation, unreadCount: 0},
            messages: res.data.messages.map((m) =>
              m.direction === 'inbound' ? {...m, isRead: true} : m,
            ),
          });
        }
      } else {
        setDetail(null);
        setNotify({
          open: true,
          type: 'error',
          description: res.message || t('fields.instagram.inbox.loadError'),
        });
      }
    } catch {
      setDetail(null);
      setNotify({
        open: true,
        type: 'error',
        description: t('fields.instagram.inbox.loadError'),
      });
    } finally {
      setLoading(false);
    }
  }, [jwt, conversationId, t]);

  useEffect(() => {
    document.title =
      t('pages.instagramInbox') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  useEffect(() => {
    if (status === 'loading') return;
    if (!jwt || conversationId <= 0) {
      setLoading(false);
      return;
    }
    load();
  }, [status, jwt, conversationId, load]);

  useEffect(() => {
    if (!loading) {
      bottomRef.current?.scrollIntoView({behavior: 'smooth'});
    }
  }, [loading, detail?.messages?.length]);

  const participantName =
    detail?.conversation?.participantName ||
    (detail?.conversation?.participantUsername
      ? `@${detail.conversation.participantUsername}`
      : null) ||
    detail?.conversation?.participantIgSid ||
    `#${conversationId}`;

  const handleSend = async () => {
    if (!jwt || !text.trim()) return;
    setSubmitting(true);
    try {
      const res = await new InstagramService(jwt).reply({
        conversationId,
        text: text.trim(),
        useHumanAgentTag: true,
      });
      if (res.succeeded) {
        setText('');
        setNotify({open: true});
        await load();
      } else {
        setNotify({
          open: true,
          type: 'error',
          description: res.message || t('fields.instagram.inbox.sendError'),
        });
      }
    } catch {
      setNotify({
        open: true,
        type: 'error',
        description: t('fields.instagram.inbox.sendError'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Grid container spacing={3}>
      <Notify notify={notify} setNotify={setNotify} />
      <Grid size={12}>
        <Stack direction="row" spacing={1} sx={{alignItems: 'center'}}>
          <IconButton
            onClick={() => router.push('/dashboard/instagram/inbox')}>
            <ArrowBack />
          </IconButton>
          <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
            {participantName}
          </Typography>
        </Stack>
      </Grid>
      <Grid size={12}>
        <MainCard>
          {loading || status === 'loading' ? (
            <Stack spacing={2}>
              <Box sx={{p: 1.5, bgcolor: 'action.hover', borderRadius: 1}}>
                <Stack spacing={1.5}>
                  {Array.from({length: 5}).map((_, i) => {
                    const mine = i % 2 === 1;
                    return (
                      <Stack
                        key={i}
                        direction="row"
                        spacing={1}
                        sx={{justifyContent: mine ? 'flex-end' : 'flex-start'}}>
                        {!mine && <Skeleton animation="wave" variant="circular" width={32} height={32} />}
                        <Skeleton
                          animation="wave"
                          variant="rounded"
                          width={mine ? '42%' : '52%'}
                          height={56}
                        />
                      </Stack>
                    );
                  })}
                </Stack>
              </Box>
              <Stack direction={{xs: 'column', sm: 'row'}} spacing={1}>
                <Skeleton animation="wave" variant="rounded" height={72} sx={{flex: 1}} />
                <Skeleton
                  animation="wave"
                  variant="rounded"
                  width={120}
                  height={40}
                  sx={{alignSelf: {sm: 'flex-end'}}}
                />
              </Stack>
            </Stack>
          ) : !detail ? (
            <Typography color="error">
              {t('fields.instagram.inbox.notFound')}
            </Typography>
          ) : (
            <Stack spacing={2}>
              <Box
                sx={{
                  maxHeight: 480,
                  overflowY: 'auto',
                  px: 1,
                  py: 1,
                  bgcolor: 'action.hover',
                  borderRadius: 1,
                }}>
                <Stack spacing={1.5}>
                  {detail.messages.map((m: InstagramMessageModel) => {
                    const mine = m.direction === 'outbound';
                    return (
                      <Stack
                        key={m.id}
                        direction="row"
                        spacing={1}
                        sx={{
                          justifyContent: mine ? 'flex-end' : 'flex-start',
                        }}>
                        {!mine && (
                          <Avatar
                            src={
                              detail.conversation.participantProfilePictureUrl ||
                              undefined
                            }
                            sx={{width: 32, height: 32}}>
                            <Person fontSize="small" />
                          </Avatar>
                        )}
                        <Paper
                          elevation={0}
                          sx={{
                            px: 1.5,
                            py: 1,
                            maxWidth: '75%',
                            bgcolor: mine ? 'primary.main' : 'background.paper',
                            color: mine ? 'primary.contrastText' : 'text.primary',
                          }}>
                          <Typography variant="body2" sx={{whiteSpace: 'pre-wrap'}}>
                            {m.text ||
                              (m.attachmentType
                                ? `[${m.attachmentType}]`
                                : '—')}
                          </Typography>
                          {m.attachmentUrl && (
                            <Typography
                              component="a"
                              href={m.attachmentUrl}
                              target="_blank"
                              rel="noreferrer"
                              variant="caption"
                              sx={{
                                color: mine ? 'inherit' : 'primary.main',
                                display: 'block',
                                mt: 0.5,
                              }}>
                              {t('fields.instagram.inbox.openAttachment')}
                            </Typography>
                          )}
                          <Typography
                            variant="caption"
                            sx={{opacity: 0.75, display: 'block', mt: 0.5}}>
                            {showDistanceToNow(locale, new Date(m.sentAtUtc))}
                            {m.isHumanAgent
                              ? ` · ${t('fields.instagram.inbox.humanAgent')}`
                              : ''}
                          </Typography>
                        </Paper>
                      </Stack>
                    );
                  })}
                  <div ref={bottomRef} />
                </Stack>
              </Box>

              <Stack direction={{xs: 'column', sm: 'row'}} spacing={1}>
                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  maxRows={6}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder={t('fields.instagram.inbox.replyPlaceholder')}
                  disabled={submitting}
                />
                <Button
                  variant="contained"
                  startIcon={<Send />}
                  disabled={submitting || !text.trim()}
                  onClick={handleSend}
                  sx={{minWidth: 120, alignSelf: {sm: 'flex-end'}}}>
                  {t('fields.instagram.inbox.send')}
                </Button>
              </Stack>
            </Stack>
          )}
        </MainCard>
      </Grid>
    </Grid>
  );
}
