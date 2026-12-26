'use client';

import {useEffect, useState} from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  FormControl,
  FormControlLabel,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {Schedule, Send} from '@mui/icons-material';
import {useSession} from 'next-auth/react';
import {useRouter} from 'next/navigation';
import {useTranslations} from 'next-intl';

import MainCard from '@dashboard/_components/MainCard';
import Notify from '@dashboard/_components/@extended/Notify';
import FileUpload from '@dashboard/_components/FileUpload/FileUpload';
import DateTimeInput from '@dashboard/_components/DateTime/DateTimeInput';
import InstagramService from '@dashboard/(socials)/_service/InstagramService';
import {InstagramPublishMediaType} from '@dashboard/(socials)/_types/InstagramModels';
import CONFIG from '@root/config';
import moment from 'moment-jalaali';

function toUtcIso(value: any): string | null {
  if (!value) return null;
  const m = moment.isMoment(value) ? value : moment(value);
  if (!m.isValid()) return null;
  return m.toISOString();
}

export default function InstagramComposerPage() {
  const t = useTranslations('');
  const router = useRouter();
  const {data: session} = useSession();
  const jwt = session?.accessToken;

  const [mediaType, setMediaType] = useState<InstagramPublishMediaType>(0);
  const [caption, setCaption] = useState('');
  const [fileIds, setFileIds] = useState<number[]>([]);
  const [coverFileId, setCoverFileId] = useState<number[]>([]);
  const [shareToFeed, setShareToFeed] = useState(true);
  const [scheduledAt, setScheduledAt] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);
  const [notify, setNotify] = useState<NotifyProps>({open: false});
  const [uploadKey, setUploadKey] = useState(0);

  useEffect(() => {
    document.title =
      t('pages.instagramComposer') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  const setFieldValue = (field: string, value: any) => {
    if (field === 'fileIds') {
      const ids = Array.isArray(value)
        ? value.map((v) => Number(v)).filter((n) => !Number.isNaN(n) && n > 0)
        : [];
      setFileIds(ids);
    }
    if (field === 'coverFileId') {
      const ids = Array.isArray(value)
        ? value.map((v) => Number(v)).filter((n) => !Number.isNaN(n) && n > 0)
        : [];
      setCoverFileId(ids);
    }
    if (field === 'scheduledAtUtc') {
      setScheduledAt(value || null);
    }
  };

  const submit = async (publishNow: boolean) => {
    if (!jwt) return;
    setSubmitting(true);
    try {
      const scheduledAtUtc = publishNow ? null : toUtcIso(scheduledAt);
      if (!publishNow && !scheduledAtUtc) {
        setNotify({
          open: true,
          type: 'error',
          description: t('fields.instagram.composer.scheduleRequired'),
        });
        setSubmitting(false);
        return;
      }

      const res = await new InstagramService(jwt).createPublishJob({
        mediaType,
        caption: caption.trim() || undefined,
        fileIds,
        coverFileId: coverFileId[0] || null,
        shareToFeed,
        scheduledAtUtc,
      });

      if (res.succeeded) {
        setNotify({
          open: true,
          description: publishNow
            ? t('fields.instagram.composer.publishQueued')
            : t('fields.instagram.composer.scheduleSuccess'),
        });
        setCaption('');
        setFileIds([]);
        setCoverFileId([]);
        setScheduledAt(null);
        setUploadKey((k) => k + 1);
        if (!publishNow) {
          router.push('/dashboard/instagram/scheduled');
        } else {
          router.push('/dashboard/instagram/media');
        }
      } else {
        setNotify({
          open: true,
          type: 'error',
          description: res.message || t('fields.instagram.composer.submitError'),
        });
      }
    } catch {
      setNotify({
        open: true,
        type: 'error',
        description: t('fields.instagram.composer.submitError'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  const multiple = mediaType === 1;

  return (
    <Grid container spacing={3}>
      <Notify notify={notify} setNotify={setNotify} />
      <Grid size={12}>
        <Typography variant="body2" color="text.secondary">
          {t('fields.instagram.composer.subtitle')}
        </Typography>
      </Grid>
      <Grid size={{xs: 12, md: 8}}>
        <MainCard>
          <Stack spacing={2.5}>
            <Alert severity="info">{t('fields.instagram.composer.publicUrlHint')}</Alert>

            <FormControl fullWidth>
              <InputLabel id="ig-media-type-label">
                {t('fields.instagram.composer.mediaType')}
              </InputLabel>
              <Select
                labelId="ig-media-type-label"
                label={t('fields.instagram.composer.mediaType')}
                value={mediaType}
                onChange={(e) => {
                  setMediaType(Number(e.target.value) as InstagramPublishMediaType);
                  setFileIds([]);
                  setUploadKey((k) => k + 1);
                }}>
                <MenuItem value={0}>{t('fields.instagram.composer.typeImage')}</MenuItem>
                <MenuItem value={1}>{t('fields.instagram.composer.typeCarousel')}</MenuItem>
                <MenuItem value={2}>{t('fields.instagram.composer.typeReel')}</MenuItem>
              </Select>
            </FormControl>

            <Box>
              <Typography variant="subtitle2" sx={{mb: 1}}>
                {t('fields.instagram.composer.media')}
              </Typography>
              <FileUpload
                key={`media-${uploadKey}`}
                name="fileIds"
                setFieldValue={setFieldValue}
                value={fileIds}
                allowMultiple={multiple}
              />
            </Box>

            {mediaType === 2 && (
              <>
                <Box>
                  <Typography variant="subtitle2" sx={{mb: 1}}>
                    {t('fields.instagram.composer.cover')}
                  </Typography>
                  <FileUpload
                    key={`cover-${uploadKey}`}
                    name="coverFileId"
                    setFieldValue={setFieldValue}
                    value={coverFileId}
                    allowMultiple={false}
                  />
                </Box>
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={shareToFeed}
                      onChange={(e) => setShareToFeed(e.target.checked)}
                    />
                  }
                  label={t('fields.instagram.composer.shareToFeed')}
                />
              </>
            )}

            <TextField
              label={t('fields.instagram.composer.caption')}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              multiline
              minRows={3}
              fullWidth
              slotProps={{htmlInput: {maxLength: 2200}}}
            />

            <DateTimeInput
              name="scheduledAtUtc"
              label={t('fields.instagram.composer.scheduleAt')}
              setFieldValue={setFieldValue}
              defaultValue={scheduledAt || undefined}
              showTime
            />
            <Typography variant="caption" color="text.secondary">
              {t('fields.instagram.composer.scheduleHint')}
            </Typography>

            <Stack direction={{xs: 'column', sm: 'row'}} spacing={1}>
              <Button
                variant="contained"
                startIcon={<Send />}
                disabled={submitting || fileIds.length === 0}
                onClick={() => submit(true)}>
                {t('fields.instagram.composer.publishNow')}
              </Button>
              <Button
                variant="outlined"
                startIcon={<Schedule />}
                disabled={
                  submitting || fileIds.length === 0 || !toUtcIso(scheduledAt)
                }
                onClick={() => submit(false)}>
                {t('fields.instagram.composer.schedule')}
              </Button>
            </Stack>
          </Stack>
        </MainCard>
      </Grid>
    </Grid>
  );
}
