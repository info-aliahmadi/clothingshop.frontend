'use client';

import { useCallback, useEffect, useState } from 'react';
import {
  Avatar,
  Badge,
  Box,
  CircularProgress,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import { ChatBubbleOutlined, Person } from '@mui/icons-material';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';

import MessageService from '@dashboard/(crm)/_service/MessageService';
import { ConversationModel } from '@dashboard/(crm)/_types/ConversationModel';
import { DateTimeViewer, showDistanceToNow } from '@root/utils/DateViewer';
import { Locale } from '@root/locales/Language';
import CONFIG from '@root/config';

function displayName(c: ConversationModel) {
  return (
    c.user?.name ||
    c.user?.userName ||
    c.user?.email ||
    `#${c.userId}`
  );
}

function avatarUrl(c: ConversationModel) {
  if (!c.user?.avatar) return undefined;
  return CONFIG.AVATAR_BASEPATH + c.user.avatar;
}

export default function ConversationsList() {
  const t = useTranslations('');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const { data: session } = useSession();
  const jwt = session?.accessToken;

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<ConversationModel[]>([]);

  const load = useCallback(async () => {
    if (!jwt) return;
    setLoading(true);
    try {
      const res = await new MessageService(jwt).getConversations();
      if (res.succeeded) {
        setItems(res.data ?? []);
      } else {
        setItems([]);
      }
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [jwt]);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress size={32} />
      </Box>
    );
  }

  if (items.length === 0) {
    return (
      <Stack component="div" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1.5, py: 8 }}>
        <ChatBubbleOutlined sx={{ fontSize: 48, color: 'text.disabled' }} />
        <Typography variant="subtitle1" color="text.secondary">
          {t('fields.message.conversations.empty')}
        </Typography>
        <Typography variant="body2" color="text.disabled">
          {t('fields.message.conversations.emptyHint')}
        </Typography>
      </Stack>
    );
  }

  return (
    <List disablePadding sx={{ width: '100%' }}>
      {items.map((c) => {
        const name = displayName(c);
        const when = c.lastMessageDate
          ? showDistanceToNow(locale, new Date(c.lastMessageDate))
          : '';
        const fullWhen = c.lastMessageDate
          ? DateTimeViewer(locale, new Date(c.lastMessageDate))
          : '';

        return (
          <ListItemButton
            key={c.userId}
            onClick={() =>
              router.push(`/dashboard/message/conversation/${c.userId}`)
            }
            sx={{
              borderBottom: '1px solid',
              borderColor: 'divider',
              py: 1.5,
              px: 2,
              bgcolor: c.unreadCount > 0 ? 'action.hover' : 'transparent',
              alignItems: 'flex-start',
            }}
          >
            <ListItemAvatar sx={{ mt: 0.5 }}>
              <Badge
                color="error"
                badgeContent={c.unreadCount > 0 ? c.unreadCount : 0}
                overlap="circular"
              >
                <Avatar src={avatarUrl(c)} alt={name}>
                  {!c.user?.avatar && <Person />}
                </Avatar>
              </Badge>
            </ListItemAvatar>
            <ListItemText
              sx={{ minWidth: 0, overflow: 'hidden' }}
              primary={
                <Stack
                  component="div"
                  sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 1, minWidth: 0 }} >
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: c.unreadCount > 0 ? 700 : 500, minWidth: 0, flex: 1 }}
                    noWrap
                  >
                    {name}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    title={fullWhen}
                    sx={{ flexShrink: 0, whiteSpace: 'nowrap' }}
                  >
                    {when}
                  </Typography>
                </Stack>
              }
              secondary={
                <Typography
                  variant="body2"
                  color="text.secondary"
                  noWrap
                  sx={{
                    mt: 0.25,
                    fontWeight: c.unreadCount > 0 ? 600 : 400,
                    minWidth: 0,
                    maxWidth: '100%',
                  }}
                >
                  {c.lastMessageDirection === 'sent'
                    ? `${t('fields.message.conversations.you')}: `
                    : ''}
                  {c.lastMessagePreview || '—'}
                </Typography>
              }
            />
          </ListItemButton>
        );
      })}
    </List>
  );
}
