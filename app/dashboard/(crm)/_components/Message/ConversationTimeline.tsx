'use client';

import {useCallback, useEffect, useRef, useState} from 'react';
import {
  Avatar,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputLabel,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import {ArrowForward, Person, Send} from '@mui/icons-material';
import {useSession} from 'next-auth/react';
import {useLocale, useTranslations} from 'next-intl';
import {useRouter} from 'next/navigation';

import MessageService from '@dashboard/(crm)/_service/MessageService';
import {
  ConversationDetailModel,
  ConversationMessageModel,
} from '@dashboard/(crm)/_types/ConversationModel';
import MessageModel, {MessageType} from '@dashboard/(crm)/_types/MessageModel';
import {showDistanceToNow} from '@root/utils/DateViewer';
import {Locale} from '@root/locales/Language';
import CONFIG from '@root/config';
import Notify from '@dashboard/_components/@extended/Notify';
import MinimalEditor from '@dashboard/_components/Editor/MinimalEditor';
import FileUpload from '@dashboard/_components/FileUpload/FileUpload';
import MessageAttachmentList from '@dashboard/(crm)/_components/Message/MessageAttachmentList';

function stripHtml(html: string) {
  return html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildSubject(contentHtml: string, fallback: string) {
  const plain = stripHtml(contentHtml);
  if (!plain) return fallback;
  return plain.length > 60 ? `${plain.slice(0, 57)}…` : plain;
}

export default function ConversationTimeline({
  userId,
}: Readonly<{userId: number}>) {
  const t = useTranslations('');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const bottomRef = useRef<HTMLDivElement>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [detail, setDetail] = useState<ConversationDetailModel | null>(null);
  const [content, setContent] = useState('');
  const [attachments, setAttachments] = useState<number[]>([]);
  const [composerKey, setComposerKey] = useState(0);
  const [notify, setNotify] = useState<NotifyProps>({open: false});

  const setFieldValue = useCallback((field: string, value: any) => {
    if (field === 'content') setContent(value ?? '');
    if (field === 'attachments') {
      const ids = Array.isArray(value)
        ? value.map((v) => Number(v)).filter((n) => !Number.isNaN(n) && n > 0)
        : [];
      setAttachments(ids);
    }
  }, []);

  const load = useCallback(async () => {
    if (!jwt || userId <= 0) return;
    setLoading(true);
    try {
      const service = new MessageService(jwt);
      const res = await service.getConversationDetail(userId);
      if (res.succeeded && res.data) {
        setDetail(res.data);
        if ((res.data.conversation?.unreadCount ?? 0) > 0) {
          await service.readConversation(userId);
          setDetail({
            ...res.data,
            conversation: {...res.data.conversation, unreadCount: 0},
            messages: res.data.messages.map((m) =>
              m.direction === 'inbox' ? {...m, isRead: true} : m,
            ),
          });
        }
      } else {
        setDetail(null);
        setNotify({
          open: true,
          type: 'error',
          description: res.message || t('fields.message.conversations.loadError'),
        });
      }
    } catch {
      setDetail(null);
      setNotify({
        open: true,
        type: 'error',
        description: t('fields.message.conversations.loadError'),
      });
    } finally {
      setLoading(false);
    }
  }, [jwt, userId, t]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!loading) {
      bottomRef.current?.scrollIntoView({behavior: 'smooth'});
    }
  }, [loading, detail?.messages?.length]);

  const customerName =
    detail?.conversation?.user?.name ||
    detail?.conversation?.user?.userName ||
    detail?.conversation?.user?.email ||
    `#${userId}`;

  const customerAvatar = detail?.conversation?.user?.avatar
    ? CONFIG.AVATAR_BASEPATH + detail.conversation.user.avatar
    : undefined;

  const canSend = stripHtml(content).length > 0 || attachments.length > 0;

  const handleSend = async () => {
    if (!jwt || !canSend) return;
    setSubmitting(true);
    try {
      const html = content.trim() || '<p></p>';
      const payload = {
        id: 0,
        messageType: MessageType.Private,
        subject: buildSubject(html, t('fields.message.conversations.replySubject')),
        content: html,
        isDraft: false,
        isDeleted: false,
        toUserIds: [userId],
        toUsers: [],
        attachments,
        name: session?.user?.name || 'Staff',
        family: '',
        email: session?.user?.email || '',
      } as MessageModel;

      const res = await new MessageService(jwt).sendPrivateMessage(payload);
      if (res.succeeded) {
        setContent('');
        setAttachments([]);
        setComposerKey((k) => k + 1);
        setNotify({open: true});
        await load();
      } else {
        setNotify({
          open: true,
          type: 'error',
          description: res.message || t('fields.message.conversations.sendError'),
        });
      }
    } catch {
      setNotify({
        open: true,
        type: 'error',
        description: t('fields.message.conversations.sendError'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const renderBubble = (msg: ConversationMessageModel) => {
    const isSent = msg.direction === 'sent';
    const label = isSent
      ? t('fields.message.conversations.you')
      : msg.fromUser?.name ||
        msg.fromUser?.userName ||
        customerName;
    const files = msg.attachments ?? [];

    return (
      <Box
        key={`${msg.direction}-${msg.id}`}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: isSent ? 'flex-end' : 'flex-start',
          maxWidth: {xs: '95%', sm: '80%'},
          alignSelf: isSent ? 'flex-end' : 'flex-start',
          width: files.length > 0 ? {xs: '95%', sm: '80%'} : undefined,
        }}
      >
        <Typography variant="caption" color="text.secondary" sx={{px: 0.5, mb: 0.5}}>
          {label}
          {msg.registerDate
            ? ` · ${showDistanceToNow(locale, new Date(msg.registerDate))}`
            : ''}
        </Typography>
        <Paper
          elevation={0}
          sx={{
            px: 1.75,
            py: 1.25,
            borderRadius: '16px',
            borderStartStartRadius: '16px',
            borderStartEndRadius: '16px',
            borderEndEndRadius: isSent ? '4px' : '16px',
            borderEndStartRadius: isSent ? '16px' : '4px',
            bgcolor: isSent ? 'primary.main' : 'background.paper',
            color: isSent ? 'primary.contrastText' : 'text.primary',
            border: isSent ? 'none' : '1px solid',
            borderColor: 'divider',
            width: '100%',
          }}
        >
          {msg.content ? (
            <Box
              sx={(theme) => ({
                typography: 'body2',
                fontFamily: theme.typography.fontFamily,
                wordBreak: 'break-word',
                '& p': {m: 0, mb: 0.75, '&:last-child': {mb: 0}},
                '& ul, & ol': {m: 0, mb: 0.75, pl: 2.5, '&:last-child': {mb: 0}},
                '& li': {mb: 0.25},
                '& strong, & b': {fontWeight: 600},
                '& em, & i': {fontStyle: 'italic'},
                '& u': {textDecoration: 'underline'},
                '& a': {
                  color: isSent ? 'inherit' : 'primary.main',
                  textDecoration: 'underline',
                },
                '& img': {maxWidth: '100%', height: 'auto', borderRadius: 1},
                // Quill alignment / direction
                '& .ql-align-right, & .ql-direction-rtl': {
                  textAlign: 'right',
                  direction: 'rtl',
                },
                '& .ql-align-left, & .ql-direction-ltr': {
                  textAlign: 'left',
                  direction: 'ltr',
                },
                '& .ql-align-center': {textAlign: 'center'},
                '& .ql-align-justify': {textAlign: 'justify'},
              })}
              dangerouslySetInnerHTML={{__html: msg.content}}
            />
          ) : null}
          {files.length > 0 && (
            <Box sx={{mt: msg.content ? 1.25 : 0}}>
              <MessageAttachmentList
                fileIds={files}
                contrast={isSent ? 'onPrimary' : 'default'}
              />
            </Box>
          )}
        </Paper>
      </Box>
    );
  };

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />
      <Stack spacing={2} sx={{height: '100%'}}>
        <Stack
          component="div"
          sx={{display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 1.5}}
        >
          <IconButton
            onClick={() => router.push('/dashboard/message/inbox')}
            aria-label={t('buttons.back')}
          >
            <ArrowForward />
          </IconButton>
          <Avatar src={customerAvatar} alt={customerName}>
            {!customerAvatar && <Person />}
          </Avatar>
          <Box sx={{minWidth: 0}}>
            <Typography variant="h6" noWrap>
              {customerName}
            </Typography>
            {detail?.conversation?.user?.email && (
              <Typography variant="caption" color="text.secondary" noWrap>
                {detail.conversation.user.email}
              </Typography>
            )}
          </Box>
        </Stack>

        <Paper
          variant="outlined"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: 520,
            maxHeight: '75vh',
            overflow: 'hidden',
          }}
        >
          <Box
            sx={{
              flex: 1,
              overflowY: 'auto',
              p: 2,
              display: 'flex',
              flexDirection: 'column',
              gap: 1.5,
              bgcolor: 'action.hover',
            }}
          >
            {loading ? (
              <Stack spacing={1.5}>
                {Array.from({length: 5}).map((_, i) => (
                  <Box key={i} sx={{display: 'flex', justifyContent: i % 2 === 0 ? 'flex-start' : 'flex-end'}}>
                    <Skeleton animation="wave" variant="rounded" width={i % 2 === 0 ? '55%' : '40%'} height={56} />
                  </Box>
                ))}
              </Stack>
            ) : !detail?.messages?.length ? (
              <Stack
                component="div"
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 1,
                  py: 8,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {t('fields.message.conversations.noMessages')}
                </Typography>
              </Stack>
            ) : (
              detail.messages.map(renderBubble)
            )}
            <div ref={bottomRef} />
          </Box>

          <Box
            sx={{
              p: 2,
              borderTop: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper',
            }}
          >
            <Stack spacing={1.5} key={composerKey}>
              <Box>
                <MinimalEditor
                  id="conversation-content"
                  name="content"
                  value={content}
                  setFieldValue={setFieldValue}
                  placeholder={t('fields.message.conversations.placeholder')}
                  minHeight={96}
                />
              </Box>
              <Box>
                <InputLabel sx={{mb: 0.75}}>
                  {t('fields.message.messageInbox.attachments')}
                </InputLabel>
                <FileUpload
                  id="conversation-attachments"
                  name="attachments"
                  setFieldValue={setFieldValue}
                  value={attachments}
                  allowMultiple={true}
                />
              </Box>
              <Stack component="div" sx={{display: 'flex', flexDirection: 'row', justifyContent: 'flex-end'}}>
                <Button
                  variant="contained"
                  color="primary"
                  disabled={submitting || !canSend}
                  onClick={() => void handleSend()}
                  startIcon={
                    submitting ? (
                      <CircularProgress size={18} color="inherit" />
                    ) : (
                      <Send />
                    )
                  }
                  aria-label={t('buttons.message.messageInbox.reply')}
                >
                  {t('buttons.message.messageInbox.reply')}
                </Button>
              </Stack>
            </Stack>
          </Box>
        </Paper>
      </Stack>
    </>
  );
}
