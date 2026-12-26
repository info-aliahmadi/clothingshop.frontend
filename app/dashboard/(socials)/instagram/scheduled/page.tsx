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
  Typography,
} from '@mui/material';
import {Refresh} from '@mui/icons-material';
import {useSession} from 'next-auth/react';
import {useLocale, useTranslations} from 'next-intl';
import Link from 'next/link';
import moment from 'moment-jalaali';

import MainCard from '@dashboard/_components/MainCard';
import Notify from '@dashboard/_components/@extended/Notify';
import DateTimeInput from '@dashboard/_components/DateTime/DateTimeInput';
import InstagramService from '@dashboard/(socials)/_service/InstagramService';
import {InstagramMediaJobModel} from '@dashboard/(socials)/_types/InstagramModels';
import CONFIG from '@root/config';
import {DateTimeViewer} from '@root/utils/DateViewer';
import {Locale} from '@root/locales/Language';

function toUtcIso(value: any): string | null {
  if (!value) return null;
  const m = moment.isMoment(value) ? value : moment(value);
  if (!m.isValid()) return null;
  return m.toISOString();
}

function statusColor(statusName: string) {
  switch (statusName) {
    case 'Scheduled':
      return 'info';
    case 'Queued':
    case 'Processing':
      return 'warning';
    case 'Published':
      return 'success';
    case 'Failed':
      return 'error';
    case 'Cancelled':
      return 'default';
    default:
      return 'default';
  }
}

export default function InstagramScheduledPage() {
  const t = useTranslations('');
  const locale = useLocale() as Locale;
  const {data: session, status} = useSession();
  const jwt = session?.accessToken;

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<InstagramMediaJobModel[]>([]);
  const [notify, setNotify] = useState<NotifyProps>({open: false});
  const [rescheduleId, setRescheduleId] = useState<number | null>(null);
  const [rescheduleAt, setRescheduleAt] = useState<any>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!jwt) return;
    setLoading(true);
    try {
      const res = await new InstagramService(jwt).getPublishJobs();
      if (res.succeeded) {
        const all = res.data ?? [];
        setItems(
          all.filter((j) =>
            ['Scheduled', 'Queued', 'Processing', 'Failed'].includes(
              j.statusName,
            ),
          ),
        );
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
    document.title =
      t('pages.instagramScheduled') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  useEffect(() => {
    if (status === 'loading') return;
    if (!jwt) {
      setLoading(false);
      return;
    }
    load();
  }, [status, jwt, load]);

  const cancel = async (jobId: number) => {
    if (!jwt) return;
    setBusy(true);
    try {
      const res = await new InstagramService(jwt).cancelPublishJob(jobId);
      if (res.succeeded) {
        setNotify({
          open: true,
          description: t('fields.instagram.scheduled.cancelSuccess'),
        });
        await load();
      } else {
        setNotify({
          open: true,
          type: 'error',
          description: res.message || t('fields.instagram.scheduled.cancelError'),
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const submitReschedule = async () => {
    const scheduledAtUtc = toUtcIso(rescheduleAt);
    if (!jwt || !rescheduleId || !scheduledAtUtc) return;
    setBusy(true);
    try {
      const res = await new InstagramService(jwt).reschedulePublishJob({
        jobId: rescheduleId,
        scheduledAtUtc,
      });
      if (res.succeeded) {
        setNotify({
          open: true,
          description: t('fields.instagram.scheduled.rescheduleSuccess'),
        });
        setRescheduleId(null);
        setRescheduleAt(null);
        await load();
      } else {
        setNotify({
          open: true,
          type: 'error',
          description:
            res.message || t('fields.instagram.scheduled.rescheduleError'),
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
          sx={{justifyContent: 'flex-end', alignItems: 'center'}}>
          <Stack direction="row" spacing={1}>
            <Button
              component={Link}
              href="/dashboard/instagram/composer"
              variant="contained"
              size="small">
              {t('fields.instagram.scheduled.newPost')}
            </Button>
            <Button
              startIcon={<Refresh />}
              variant="outlined"
              size="small"
              onClick={load}
              disabled={loading}>
              {t('fields.instagram.scheduled.refresh')}
            </Button>
          </Stack>
        </Stack>
      </Grid>
      <Grid size={12}>
        <MainCard>
          {loading || status === 'loading' ? (
            <>
              <Box sx={{display: 'flex', gap: 2, px: 1, py: 1.5}}>
                {['14%', '14%', '32%', '20%', '20%'].map((width, i) => (
                  <Skeleton animation="wave" key={i} variant="text" width={width} height={20} />
                ))}
              </Box>
              {Array.from({length: 6}).map((_, row) => (
                <Box key={row} sx={{display: 'flex', alignItems: 'center', gap: 2, px: 1, py: 1}}>
                  {['14%', '14%', '32%', '20%', '20%'].map((width, i) => (
                    <Skeleton animation="wave" key={i} variant="text" width={width} height={24} />
                  ))}
                </Box>
              ))}
            </>
          ) : items.length === 0 ? (
            <Typography color="text.secondary" sx={{py: 4, textAlign: 'center'}}>
              {t('fields.instagram.scheduled.empty')}
            </Typography>
          ) : (
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('fields.instagram.scheduled.colType')}</TableCell>
                  <TableCell>{t('fields.instagram.scheduled.colStatus')}</TableCell>
                  <TableCell>{t('fields.instagram.scheduled.colCaption')}</TableCell>
                  <TableCell>{t('fields.instagram.scheduled.colWhen')}</TableCell>
                  <TableCell align="right">
                    {t('fields.instagram.scheduled.colActions')}
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((job) => (
                  <TableRow key={job.id}>
                    <TableCell>{job.mediaTypeName}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        color={statusColor(job.statusName) as any}
                        label={job.statusName}
                      />
                    </TableCell>
                    <TableCell sx={{maxWidth: 240}}>
                      <Typography noWrap variant="body2">
                        {job.caption || '—'}
                      </Typography>
                      {job.errorMessage && (
                        <Typography variant="caption" color="error">
                          {job.errorMessage}
                        </Typography>
                      )}
                    </TableCell>
                    <TableCell>
                      {job.scheduledAtUtc
                        ? DateTimeViewer(locale, new Date(job.scheduledAtUtc))
                        : DateTimeViewer(locale, new Date(job.createdAtUtc))}
                    </TableCell>
                    <TableCell align="right">
                      <Stack
                        direction="row"
                        spacing={1}
                        sx={{justifyContent: 'flex-end'}}>
                        {(job.statusName === 'Scheduled' ||
                          job.statusName === 'Failed' ||
                          job.statusName === 'Queued') && (
                          <Button
                            size="small"
                            disabled={busy}
                            onClick={() => {
                              setRescheduleId(job.id);
                              setRescheduleAt(
                                job.scheduledAtUtc
                                  ? moment(job.scheduledAtUtc)
                                  : null,
                              );
                            }}>
                            {t('fields.instagram.scheduled.reschedule')}
                          </Button>
                        )}
                        {job.statusName !== 'Processing' &&
                          job.statusName !== 'Published' && (
                            <Button
                              size="small"
                              color="error"
                              disabled={busy}
                              onClick={() => cancel(job.id)}>
                              {t('fields.instagram.scheduled.cancel')}
                            </Button>
                          )}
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
        open={rescheduleId != null}
        onClose={() => {
          setRescheduleId(null);
          setRescheduleAt(null);
        }}
        fullWidth
        maxWidth="xs">
        <DialogTitle>{t('fields.instagram.scheduled.reschedule')}</DialogTitle>
        <DialogContent>
          <Box sx={{mt: 1}}>
            <DateTimeInput
              key={rescheduleId ?? 'closed'}
              name="scheduledAtUtc"
              label={t('fields.instagram.composer.scheduleAt')}
              setFieldValue={(_, value) => setRescheduleAt(value || null)}
              defaultValue={rescheduleAt || undefined}
              showTime
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => {
              setRescheduleId(null);
              setRescheduleAt(null);
            }}>
            {t('fields.instagram.scheduled.close')}
          </Button>
          <Button
            variant="contained"
            disabled={!toUtcIso(rescheduleAt) || busy}
            onClick={submitReschedule}>
            {t('fields.instagram.scheduled.save')}
          </Button>
        </DialogActions>
      </Dialog>
    </Grid>
  );
}
