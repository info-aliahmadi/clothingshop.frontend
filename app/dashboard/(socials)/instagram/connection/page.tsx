'use client';

import {useCallback, useEffect, useState} from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Grid,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import {Instagram, LinkOff, Login} from '@mui/icons-material';
import {useSession} from 'next-auth/react';
import {useSearchParams} from 'next/navigation';
import {useTranslations} from 'next-intl';

import MainCard from '@dashboard/_components/MainCard';
import Notify from '@dashboard/_components/@extended/Notify';
import InstagramService from '@dashboard/(socials)/_service/InstagramService';
import {InstagramConnectionModel} from '@dashboard/(socials)/_types/InstagramModels';
import CONFIG from '@root/config';
import {DateTimeViewer} from '@root/utils/DateViewer';
import {useLocale} from 'next-intl';
import {Locale} from '@root/locales/Language';

export default function InstagramConnectionPage() {
  const t = useTranslations('');
  const locale = useLocale() as Locale;
  const {data: session, status} = useSession();
  const jwt = session?.accessToken;
  const searchParams = useSearchParams();

  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [connection, setConnection] =
    useState<InstagramConnectionModel | null>(null);
  const [notify, setNotify] = useState<NotifyProps>({open: false});

  const load = useCallback(async () => {
    if (!jwt) return;
    setLoading(true);
    try {
      const res = await new InstagramService(jwt).getConnection();
      if (res.succeeded) {
        setConnection(res.data ?? null);
      } else {
        setConnection(null);
        setNotify({
          open: true,
          type: 'error',
          description: res.message || t('fields.instagram.connection.loadError'),
        });
      }
    } catch {
      setNotify({
        open: true,
        type: 'error',
        description: t('fields.instagram.connection.loadError'),
      });
    } finally {
      setLoading(false);
    }
  }, [jwt, t]);

  useEffect(() => {
    document.title =
      t('pages.instagramConnection') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  useEffect(() => {
    if (status === 'loading') return;
    if (!jwt) {
      setLoading(false);
      return;
    }
    load();
  }, [status, jwt, load]);

  useEffect(() => {
    const connected = searchParams.get('connected');
    const error = searchParams.get('error');
    if (connected === '1') {
      setNotify({
        open: true,
        description: t('fields.instagram.connection.connectSuccess'),
      });
      load();
    } else if (error) {
      setNotify({
        open: true,
        type: 'error',
        description: t('fields.instagram.connection.oauthError', {error}),
      });
    }
  }, [searchParams, t, load]);

  const handleConnect = async () => {
    if (!jwt) return;
    setBusy(true);
    try {
      const res = await new InstagramService(jwt).startOAuth();
      if (res.succeeded && res.data?.authorizationUrl) {
        window.location.href = res.data.authorizationUrl;
        return;
      }
      setNotify({
        open: true,
        type: 'error',
        description: res.message || t('fields.instagram.connection.connectError'),
      });
    } catch {
      setNotify({
        open: true,
        type: 'error',
        description: t('fields.instagram.connection.connectError'),
      });
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnect = async () => {
    if (!jwt) return;
    setBusy(true);
    try {
      const res = await new InstagramService(jwt).disconnect();
      if (res.succeeded) {
        setNotify({
          open: true,
          description: t('fields.instagram.connection.disconnectSuccess'),
        });
        await load();
      } else {
        setNotify({
          open: true,
          type: 'error',
          description:
            res.message || t('fields.instagram.connection.disconnectError'),
        });
      }
    } catch {
      setNotify({
        open: true,
        type: 'error',
        description: t('fields.instagram.connection.disconnectError'),
      });
    } finally {
      setBusy(false);
    }
  };

  const isConnected = Boolean(connection?.isActive && connection?.instagramUserId);

  return (
    <Grid container spacing={3}>
      <Notify notify={notify} setNotify={setNotify} />
      <Grid size={12}>
        <Typography variant="body2" color="text.secondary">
          {t('fields.instagram.connection.subtitle')}
        </Typography>
      </Grid>
      <Grid size={{xs: 12, md: 8, lg: 6}}>
        <MainCard>
          {loading || status === 'loading' ? (
            <Stack spacing={2.5}>
              <Stack direction="row" spacing={2} sx={{alignItems: 'center'}}>
                <Skeleton animation="wave" variant="circular" width={64} height={64} />
                <Box>
                  <Skeleton animation="wave" variant="text" width={160} height={24} />
                  <Skeleton animation="wave" variant="text" width={120} height={18} />
                  <Stack direction="row" spacing={1} sx={{mt: 1}}>
                    <Skeleton animation="wave" variant="rounded" width={80} height={24} />
                    <Skeleton animation="wave" variant="rounded" width={75} height={24} />
                  </Stack>
                </Box>
              </Stack>
              <Box>
                <Skeleton animation="wave" variant="text" width={110} height={16} />
                <Skeleton animation="wave" variant="text" width={180} height={22} />
              </Box>
              <Box>
                <Skeleton animation="wave" variant="text" width={110} height={16} />
                <Skeleton animation="wave" variant="text" width={160} height={22} />
              </Box>
              <Skeleton animation="wave" variant="rounded" width={140} height={38} />
            </Stack>
          ) : (
            <Stack spacing={2.5}>
              {!connection?.isConfigured && (
                <Alert severity="warning">
                  {t('fields.instagram.connection.notConfigured')}
                </Alert>
              )}

              {isConnected ? (
                <>
                  <Stack direction="row" spacing={2} sx={{alignItems: 'center'}}>
                    <Avatar
                      src={connection?.profilePictureUrl || undefined}
                      sx={{width: 64, height: 64}}>
                      <Instagram />
                    </Avatar>
                    <Box>
                      <Typography variant="h6">
                        @{connection?.username || connection?.instagramUserId}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {connection?.name}
                      </Typography>
                      <Stack direction="row" spacing={1} sx={{mt: 1}}>
                        <Chip
                          size="small"
                          color="success"
                          label={t('fields.instagram.connection.connected')}
                        />
                        <Chip
                          size="small"
                          label={connection?.accountTypeHint || 'Business'}
                        />
                      </Stack>
                    </Box>
                  </Stack>

                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      {t('fields.instagram.connection.facebookPage')}
                    </Typography>
                    <Typography>
                      {connection?.facebookPageName ||
                        connection?.facebookPageId ||
                        '—'}
                    </Typography>
                  </Box>

                  {connection?.connectedAtUtc && (
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        {t('fields.instagram.connection.connectedAt')}
                      </Typography>
                      <Typography>
                        {DateTimeViewer(
                          locale,
                          new Date(connection.connectedAtUtc),
                        )}
                      </Typography>
                    </Box>
                  )}

                  <Button
                    color="error"
                    variant="outlined"
                    startIcon={<LinkOff />}
                    disabled={busy}
                    onClick={handleDisconnect}>
                    {t('fields.instagram.connection.disconnect')}
                  </Button>
                </>
              ) : (
                <>
                  <Alert severity="info">
                    {t('fields.instagram.connection.notConnected')}
                  </Alert>
                  <Button
                    variant="contained"
                    startIcon={<Login />}
                    disabled={busy || !connection?.isConfigured}
                    onClick={handleConnect}>
                    {t('fields.instagram.connection.connect')}
                  </Button>
                </>
              )}
            </Stack>
          )}
        </MainCard>
      </Grid>
    </Grid>
  );
}
