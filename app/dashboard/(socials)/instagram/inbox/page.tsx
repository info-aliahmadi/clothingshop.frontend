'use client';

import {useCallback, useEffect, useState} from 'react';
import {
  Avatar,
  Badge,
  Box,
  Button,
  Grid,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import {Forum, Settings} from '@mui/icons-material';
import {useSession} from 'next-auth/react';
import {useRouter} from 'next/navigation';
import {useLocale, useTranslations} from 'next-intl';
import Link from 'next/link';

import MainCard from '@dashboard/_components/MainCard';
import InstagramService from '@dashboard/(socials)/_service/InstagramService';
import {InstagramConversationModel} from '@dashboard/(socials)/_types/InstagramModels';
import CONFIG from '@root/config';
import {showDistanceToNow} from '@root/utils/DateViewer';
import {Locale} from '@root/locales/Language';

function displayName(c: InstagramConversationModel) {
  return (
    c.participantName ||
    (c.participantUsername ? `@${c.participantUsername}` : null) ||
    c.participantIgSid
  );
}

export default function InstagramInboxPage() {
  const t = useTranslations('');
  const locale = useLocale() as Locale;
  const router = useRouter();
  const {data: session, status} = useSession();
  const jwt = session?.accessToken;

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<InstagramConversationModel[]>([]);

  const load = useCallback(async () => {
    if (!jwt) return;
    setLoading(true);
    try {
      const res = await new InstagramService(jwt).getConversations();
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
    document.title = t('pages.instagramInbox') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  useEffect(() => {
    if (status === 'loading') return;
    if (!jwt) {
      setLoading(false);
      return;
    }
    load();
  }, [status, jwt, load]);

  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <Stack
          direction="row"
          sx={{justifyContent: 'flex-end', alignItems: 'center'}}>
          <Button
            component={Link}
            href="/dashboard/instagram/connection"
            startIcon={<Settings />}
            variant="outlined"
            size="small">
            {t('fields.instagram.inbox.manageConnection')}
          </Button>
        </Stack>
      </Grid>
      <Grid size={12}>
        <MainCard>
          {loading || status === 'loading' ? (
            <Stack>
              {Array.from({length: 6}).map((_, i) => (
                <Stack
                  key={i}
                  direction="row"
                  spacing={2}
                  sx={{
                    alignItems: 'center',
                    py: 1.5,
                    px: 1,
                    borderBottom: i < 5 ? '1px solid' : 'none',
                    borderColor: 'divider',
                  }}>
                  <Skeleton animation="wave" variant="circular" width={40} height={40} />
                  <Box sx={{flex: 1, minWidth: 0}}>
                    <Stack direction="row" sx={{justifyContent: 'space-between', alignItems: 'center'}}>
                      <Skeleton animation="wave" variant="text" width={140} height={20} />
                      <Skeleton animation="wave" variant="text" width={70} height={16} />
                    </Stack>
                    <Skeleton animation="wave" variant="text" width="55%" height={18} />
                  </Box>
                </Stack>
              ))}
            </Stack>
          ) : items.length === 0 ? (
            <Stack
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1.5,
                py: 8,
              }}>
              <Forum sx={{fontSize: 48, color: 'text.disabled'}} />
              <Typography variant="subtitle1" color="text.secondary">
                {t('fields.instagram.inbox.empty')}
              </Typography>
              <Typography variant="body2" color="text.disabled">
                {t('fields.instagram.inbox.emptyHint')}
              </Typography>
            </Stack>
          ) : (
            <List disablePadding sx={{width: '100%'}}>
              {items.map((c) => {
                const name = displayName(c);
                const when = c.lastMessageAtUtc
                  ? showDistanceToNow(locale, new Date(c.lastMessageAtUtc))
                  : '';
                return (
                  <ListItemButton
                    key={c.id}
                    onClick={() =>
                      router.push(
                        `/dashboard/instagram/inbox/${c.id}`,
                      )
                    }
                    sx={{
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                      py: 1.5,
                    }}>
                    <ListItemAvatar>
                      <Badge
                        color="error"
                        badgeContent={c.unreadCount}
                        invisible={!c.unreadCount}>
                        <Avatar src={c.participantProfilePictureUrl || undefined}>
                          {name.slice(0, 1).toUpperCase()}
                        </Avatar>
                      </Badge>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Stack
                          direction="row"
                          spacing={1}
                          sx={{justifyContent: 'space-between'}}>
                          <Typography
                            variant="subtitle1"
                            sx={{fontWeight: c.unreadCount ? 700 : 500}}>
                            {name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {when}
                          </Typography>
                        </Stack>
                      }
                      secondary={
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          noWrap
                          sx={{fontWeight: c.unreadCount ? 600 : 400}}>
                          {c.lastMessagePreview || '—'}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                );
              })}
            </List>
          )}
        </MainCard>
      </Grid>
    </Grid>
  );
}
