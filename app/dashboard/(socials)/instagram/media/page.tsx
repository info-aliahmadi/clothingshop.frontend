'use client';

import {useCallback, useEffect, useState} from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Grid,
  Link as MuiLink,
  Skeleton,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import {Refresh} from '@mui/icons-material';
import {useSession} from 'next-auth/react';
import {useLocale, useTranslations} from 'next-intl';

import MainCard from '@dashboard/_components/MainCard';
import InstagramService from '@dashboard/(socials)/_service/InstagramService';
import {
  InstagramMediaJobModel,
  InstagramRemoteMediaModel,
} from '@dashboard/(socials)/_types/InstagramModels';
import CONFIG from '@root/config';
import {DateTimeViewer, showDistanceToNow} from '@root/utils/DateViewer';
import {Locale} from '@root/locales/Language';

export default function InstagramMediaPage() {
  const t = useTranslations('');
  const locale = useLocale() as Locale;
  const {data: session, status} = useSession();
  const jwt = session?.accessToken;

  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(true);
  const [jobs, setJobs] = useState<InstagramMediaJobModel[]>([]);
  const [remote, setRemote] = useState<InstagramRemoteMediaModel[]>([]);

  const load = useCallback(async () => {
    if (!jwt) return;
    setLoading(true);
    try {
      const service = new InstagramService(jwt);
      const [jobsRes, remoteRes] = await Promise.all([
        service.getPublishJobs(),
        service.getRemoteMedia(24),
      ]);
      setJobs(
        (jobsRes.data ?? []).filter((j) =>
          ['Published', 'Failed', 'Cancelled'].includes(j.statusName),
        ),
      );
      setRemote(remoteRes.data ?? []);
    } catch {
      setJobs([]);
      setRemote([]);
    } finally {
      setLoading(false);
    }
  }, [jwt]);

  useEffect(() => {
    document.title = t('pages.instagramMedia') + ' - ' + CONFIG.APP_HEADER;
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
            startIcon={<Refresh />}
            variant="outlined"
            size="small"
            onClick={load}
            disabled={loading}>
            {t('fields.instagram.media.refresh')}
          </Button>
        </Stack>
      </Grid>
      <Grid size={12}>
        <MainCard>
          <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{mb: 2}}>
            <Tab label={t('fields.instagram.media.tabRemote')} />
            <Tab label={t('fields.instagram.media.tabJobs')} />
          </Tabs>

          {loading || status === 'loading' ? (
            tab === 0 ? (
              <Grid container spacing={2}>
                {Array.from({length: 8}).map((_, i) => (
                  <Grid key={i} size={{xs: 12, sm: 6, md: 4, lg: 3}}>
                    <Card variant="outlined">
                      <Skeleton animation="wave" variant="rectangular" height={160} />
                      <CardContent>
                        <Stack spacing={0.75}>
                          <Skeleton animation="wave" variant="rounded" width={64} height={22} />
                          <Skeleton animation="wave" variant="text" width="85%" height={18} />
                          <Skeleton animation="wave" variant="text" width="50%" height={15} />
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Stack spacing={1.5}>
                {Array.from({length: 4}).map((_, i) => (
                  <Box
                    key={i}
                    sx={{
                      p: 1.5,
                      border: '1px solid',
                      borderColor: 'divider',
                      borderRadius: 1,
                    }}>
                    <Stack spacing={0.75}>
                      <Stack direction="row" spacing={1}>
                        <Skeleton animation="wave" variant="rounded" width={64} height={22} />
                        <Skeleton animation="wave" variant="rounded" width={72} height={22} />
                      </Stack>
                      <Skeleton animation="wave" variant="text" width="60%" height={20} />
                      <Skeleton animation="wave" variant="text" width={140} height={16} />
                    </Stack>
                  </Box>
                ))}
              </Stack>
            )
          ) : tab === 0 ? (
            remote.length === 0 ? (
              <Typography color="text.secondary" sx={{py: 4, textAlign: 'center'}}>
                {t('fields.instagram.media.emptyRemote')}
              </Typography>
            ) : (
              <Grid container spacing={2}>
                {remote.map((m) => (
                  <Grid key={m.id} size={{xs: 12, sm: 6, md: 4, lg: 3}}>
                    <Card variant="outlined" sx={{height: '100%'}}>
                      {(m.thumbnailUrl || m.mediaUrl) && (
                        <CardMedia
                          component="img"
                          height="160"
                          image={m.thumbnailUrl || m.mediaUrl || ''}
                          alt={m.caption || m.id}
                          sx={{objectFit: 'cover'}}
                        />
                      )}
                      <CardContent>
                        <Stack spacing={0.5}>
                          <Chip size="small" label={m.mediaType || 'MEDIA'} />
                          <Typography variant="body2" noWrap>
                            {m.caption || '—'}
                          </Typography>
                          {m.timestampUtc && (
                            <Typography variant="caption" color="text.secondary">
                              {showDistanceToNow(
                                locale,
                                new Date(m.timestampUtc),
                              )}
                            </Typography>
                          )}
                          {m.permalink && (
                            <MuiLink href={m.permalink} target="_blank" rel="noreferrer">
                              {t('fields.instagram.media.open')}
                            </MuiLink>
                          )}
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )
          ) : jobs.length === 0 ? (
            <Typography color="text.secondary" sx={{py: 4, textAlign: 'center'}}>
              {t('fields.instagram.media.emptyJobs')}
            </Typography>
          ) : (
            <Stack spacing={1.5}>
              {jobs.map((job) => (
                <Box
                  key={job.id}
                  sx={{
                    p: 1.5,
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 1,
                  }}>
                  <Stack
                    direction={{xs: 'column', sm: 'row'}}
                    spacing={2}
                    sx={{justifyContent: 'space-between'}}>
                    <Stack spacing={0.5} sx={{minWidth: 0, flex: 1}}>
                      <Stack direction="row" spacing={1} sx={{alignItems: 'center'}}>
                        <Chip size="small" label={job.mediaTypeName} />
                        <Chip
                          size="small"
                          color={
                            job.statusName === 'Published'
                              ? 'success'
                              : job.statusName === 'Failed'
                                ? 'error'
                                : 'default'
                          }
                          label={job.statusName}
                        />
                      </Stack>
                      <Typography variant="body2" noWrap>
                        {job.caption || '—'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {job.publishedAtUtc
                          ? DateTimeViewer(
                              locale,
                              new Date(job.publishedAtUtc),
                            )
                          : DateTimeViewer(locale, new Date(job.createdAtUtc))}
                      </Typography>
                      {job.errorMessage && (
                        <Typography variant="caption" color="error">
                          {job.errorMessage}
                        </Typography>
                      )}
                    </Stack>
                    {job.permalink && (
                      <Button
                        component="a"
                        href={job.permalink}
                        target="_blank"
                        rel="noreferrer"
                        size="small">
                        {t('fields.instagram.media.open')}
                      </Button>
                    )}
                  </Stack>
                </Box>
              ))}
            </Stack>
          )}
        </MainCard>
      </Grid>
    </Grid>
  );
}
