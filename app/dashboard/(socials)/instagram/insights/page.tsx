'use client';

import {useCallback, useEffect, useState} from 'react';
import {
  Alert,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import {Refresh} from '@mui/icons-material';
import {useSession} from 'next-auth/react';
import {useLocale, useTranslations} from 'next-intl';

import MainCard from '@dashboard/_components/MainCard';
import InstagramService from '@dashboard/(socials)/_service/InstagramService';
import {InstagramInsightsDashboardModel} from '@dashboard/(socials)/_types/InstagramModels';
import CONFIG from '@root/config';
import {DateTimeViewer} from '@root/utils/DateViewer';
import {Locale} from '@root/locales/Language';

export default function InstagramInsightsPage() {
  const t = useTranslations('');
  const locale = useLocale() as Locale;
  const {data: session, status} = useSession();
  const jwt = session?.accessToken;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<InstagramInsightsDashboardModel | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!jwt) return;
    setLoading(true);
    setError(null);
    try {
      const res = await new InstagramService(jwt).getInsightsDashboard(12);
      if (res.succeeded) {
        setData(res.data ?? null);
      } else {
        setData(null);
        setError(res.message || t('fields.instagram.insights.loadError'));
      }
    } catch {
      setData(null);
      setError(t('fields.instagram.insights.loadError'));
    } finally {
      setLoading(false);
    }
  }, [jwt, t]);

  useEffect(() => {
    document.title = t('pages.instagramInsights') + ' - ' + CONFIG.APP_HEADER;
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
          sx={{justifyContent: 'space-between', alignItems: 'center'}}>
          <Typography variant="body2" color="text.secondary">
            {t('fields.instagram.insights.subtitle')}
          </Typography>
          <Button
            startIcon={<Refresh />}
            variant="outlined"
            size="small"
            onClick={load}
            disabled={loading}>
            {t('fields.instagram.insights.refresh')}
          </Button>
        </Stack>
      </Grid>

      {error && (
        <Grid size={12}>
          <Alert severity="error">{error}</Alert>
        </Grid>
      )}

      {data?.warnings?.map((w) => (
        <Grid size={12} key={w}>
          <Alert severity="warning">{w}</Alert>
        </Grid>
      ))}

      <Grid size={12}>
        <MainCard>
          {loading || status === 'loading' ? (
            <Stack spacing={3}>
              <Skeleton animation="wave" variant="text" width={200} height={24} />
              <Box>
                <Skeleton animation="wave" variant="text" width={150} height={26} sx={{mb: 1}} />
                <Grid container spacing={2}>
                  {Array.from({length: 4}).map((_, i) => (
                    <Grid key={i} size={{xs: 12, sm: 6, md: 3}}>
                      <Card variant="outlined">
                        <CardContent>
                          <Skeleton animation="wave" variant="text" width={90} height={16} />
                          <Skeleton animation="wave" variant="text" width={80} height={36} />
                          <Skeleton animation="wave" variant="text" width={60} height={14} />
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
              <Box>
                <Skeleton animation="wave" variant="text" width={140} height={26} sx={{mb: 1}} />
                <Box sx={{display: 'flex', gap: 2, px: 1, py: 1}}>
                  {['28%', '24%', '24%', '24%'].map((width, i) => (
                    <Skeleton animation="wave" key={i} variant="text" width={width} height={20} />
                  ))}
                </Box>
                {Array.from({length: 4}).map((_, row) => (
                  <Box key={row} sx={{display: 'flex', gap: 2, px: 1, py: 0.75}}>
                    {['28%', '24%', '24%', '24%'].map((width, i) => (
                      <Skeleton animation="wave" key={i} variant="text" width={width} height={22} />
                    ))}
                  </Box>
                ))}
              </Box>
              <Box>
                <Skeleton animation="wave" variant="text" width={130} height={26} sx={{mb: 1}} />
                <Grid container spacing={2}>
                  {Array.from({length: 4}).map((_, i) => (
                    <Grid key={i} size={{xs: 12, sm: 6, md: 3}}>
                      <Card variant="outlined">
                        <Skeleton animation="wave" variant="rectangular" height={160} />
                        <CardContent>
                          <Stack spacing={1}>
                            <Skeleton animation="wave" variant="text" width="85%" height={18} />
                            <Stack direction="row" spacing={0.5} sx={{flexWrap: 'wrap'}}>
                              <Skeleton animation="wave" variant="rounded" width={62} height={22} />
                              <Skeleton animation="wave" variant="rounded" width={58} height={22} />
                              <Skeleton animation="wave" variant="rounded" width={68} height={22} />
                            </Stack>
                            <Skeleton animation="wave" variant="text" width="50%" height={15} />
                          </Stack>
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </Stack>
          ) : !data ? (
            <Typography color="text.secondary">
              {t('fields.instagram.insights.empty')}
            </Typography>
          ) : (
            <Stack spacing={3}>
              <Typography variant="subtitle1">
                @{data.username || '—'} · {data.mediaSampleSize}{' '}
                {t('fields.instagram.insights.samplePosts')}
              </Typography>

              <Box>
                <Typography variant="h6" sx={{mb: 1}}>
                  {t('fields.instagram.insights.accountMetrics')}
                </Typography>
                {data.accountMetrics.length === 0 ? (
                  <Typography color="text.secondary">
                    {t('fields.instagram.insights.noAccountMetrics')}
                  </Typography>
                ) : (
                  <Grid container spacing={2}>
                    {data.accountMetrics.map((m) => (
                      <Grid key={m.name} size={{xs: 12, sm: 6, md: 3}}>
                        <Card variant="outlined">
                          <CardContent>
                            <Typography variant="caption" color="text.secondary">
                              {m.name}
                            </Typography>
                            <Typography variant="h4">{m.total}</Typography>
                            <Typography variant="caption">
                              {m.period}
                            </Typography>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Box>

              <Box>
                <Typography variant="h6" sx={{mb: 1}}>
                  {t('fields.instagram.insights.bestTimes')}
                </Typography>
                {data.bestTimes.length === 0 ? (
                  <Typography color="text.secondary">
                    {t('fields.instagram.insights.noBestTimes')}
                  </Typography>
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>
                          {t('fields.instagram.insights.colDay')}
                        </TableCell>
                        <TableCell>
                          {t('fields.instagram.insights.colHour')}
                        </TableCell>
                        <TableCell>
                          {t('fields.instagram.insights.colPosts')}
                        </TableCell>
                        <TableCell>
                          {t('fields.instagram.insights.colAvgScore')}
                        </TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.bestTimes.map((b) => (
                        <TableRow key={`${b.dayOfWeek}-${b.hourUtc}`}>
                          <TableCell>{b.dayOfWeekName}</TableCell>
                          <TableCell>
                            {String(b.hourUtc).padStart(2, '0')}:00 UTC
                          </TableCell>
                          <TableCell>{b.postCount}</TableCell>
                          <TableCell>{Math.round(b.averageScore)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </Box>

              <Box>
                <Typography variant="h6" sx={{mb: 1}}>
                  {t('fields.instagram.insights.topPosts')}
                </Typography>
                {data.topPosts.length === 0 ? (
                  <Typography color="text.secondary">
                    {t('fields.instagram.insights.noTopPosts')}
                  </Typography>
                ) : (
                  <Grid container spacing={2}>
                    {data.topPosts.slice(0, 8).map((p) => (
                      <Grid key={p.mediaId} size={{xs: 12, sm: 6, md: 3}}>
                        <Card variant="outlined" sx={{height: '100%'}}>
                          {(p.thumbnailUrl || p.mediaUrl) && (
                            <CardMedia
                              component="img"
                              height="160"
                              image={p.thumbnailUrl || p.mediaUrl || ''}
                              alt={p.caption || p.mediaId}
                            />
                          )}
                          <CardContent>
                            <Stack spacing={1}>
                              <Typography variant="body2" noWrap>
                                {p.caption || p.mediaId}
                              </Typography>
                              <Stack
                                direction="row"
                                spacing={0.5}
                                useFlexGap
                                sx={{flexWrap: 'wrap'}}>
                                <Chip size="small" label={`reach ${p.reach}`} />
                                <Chip size="small" label={`likes ${p.likes}`} />
                                <Chip
                                  size="small"
                                  label={`comments ${p.comments}`}
                                />
                                <Chip size="small" label={`score ${p.score}`} />
                              </Stack>
                              {p.timestampUtc && (
                                <Typography
                                  variant="caption"
                                  color="text.secondary">
                                  {DateTimeViewer(
                                    locale,
                                    new Date(p.timestampUtc),
                                  )}
                                </Typography>
                              )}
                              {p.permalink && (
                                <MuiLink
                                  href={p.permalink}
                                  target="_blank"
                                  rel="noreferrer"
                                  variant="body2">
                                  {t('fields.instagram.insights.open')}
                                </MuiLink>
                              )}
                            </Stack>
                          </CardContent>
                        </Card>
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Box>
            </Stack>
          )}
        </MainCard>
      </Grid>
    </Grid>
  );
}
