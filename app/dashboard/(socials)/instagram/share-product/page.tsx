'use client';

import {useEffect, useMemo, useState} from 'react';
import {
  Alert,
  Box,
  Button,
  Grid,
  Skeleton,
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
import DateTimeInput from '@dashboard/_components/DateTime/DateTimeInput';
import SingleAutocomplete from '@dashboard/_components/Select/SingleAutocomplete';
import ProductService from '@dashboard/(ecommerce)/_service/ProductService';
import FileStorageService from '@dashboard/(filestorage)/_service/FileStorageService';
import FileUploadModel from '@dashboard/(filestorage)/_types/FileUploadModel';
import InstagramService from '@dashboard/(socials)/_service/InstagramService';
import {InstagramProductShareDraftModel} from '@dashboard/(socials)/_types/InstagramModels';
import {GetImage} from '@root/app/(home)/_lib/utils';
import CONFIG from '@root/config';
import moment from 'moment-jalaali';

function toUtcIso(value: any): string | null {
  if (!value) return null;
  const m = moment.isMoment(value) ? value : moment(value);
  if (!m.isValid()) return null;
  return m.toISOString();
}

export default function InstagramShareProductPage() {
  const t = useTranslations('');
  const router = useRouter();
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const productService = new ProductService(jwt ?? '');

  const [productId, setProductId] = useState<number | undefined>(undefined);
  const [draft, setDraft] = useState<InstagramProductShareDraftModel | null>(
    null,
  );
  const [caption, setCaption] = useState('');
  const [scheduledAt, setScheduledAt] = useState<any>(null);
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [loadingThumbs, setLoadingThumbs] = useState(false);
  const [thumbFiles, setThumbFiles] = useState<FileUploadModel[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [notify, setNotify] = useState<NotifyProps>({open: false});

  const fileIdsKey = useMemo(
    () => (draft?.fileIds ?? []).filter((id) => id > 0).join(','),
    [draft?.fileIds],
  );

  useEffect(() => {
    document.title =
      t('pages.instagramShareProduct') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  useEffect(() => {
    const ids = fileIdsKey
      ? fileIdsKey
          .split(',')
          .map((x) => Number(x))
          .filter((n) => n > 0)
      : [];
    if (!jwt || ids.length === 0) {
      setThumbFiles([]);
      return;
    }

    let cancelled = false;
    setLoadingThumbs(true);
    new FileStorageService(jwt)
      .getFilesInfoById(ids)
      .then((res) => {
        if (cancelled) return;
        const byId = new Map((res.data ?? []).map((f) => [f.id, f]));
        // Keep share order (preview first, then gallery).
        setThumbFiles(ids.map((id) => byId.get(id)).filter(Boolean) as FileUploadModel[]);
      })
      .catch(() => {
        if (!cancelled) setThumbFiles([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingThumbs(false);
      });

    return () => {
      cancelled = true;
    };
  }, [jwt, fileIdsKey]);

  const setFieldValue = (field: string, value: any) => {
    if (field === 'scheduledAtUtc') {
      setScheduledAt(value || null);
      return;
    }
    if (field !== 'productId') return;
    const id = value ? Number(value) : undefined;
    setProductId(id && !Number.isNaN(id) ? id : undefined);

    if (!id || Number.isNaN(id) || !jwt) {
      setDraft(null);
      setCaption('');
      setThumbFiles([]);
      return;
    }

    setLoadingDraft(true);
    new InstagramService(jwt)
      .getProductShareDraft(id)
      .then((res) => {
        if (res.succeeded && res.data) {
          setDraft(res.data);
          setCaption(res.data.caption || '');
        } else {
          setDraft(null);
          setCaption('');
          setThumbFiles([]);
          setNotify({
            open: true,
            type: 'error',
            description:
              res.message || t('fields.instagram.shareProduct.draftError'),
          });
        }
      })
      .catch(() => {
        setDraft(null);
        setThumbFiles([]);
        setNotify({
          open: true,
          type: 'error',
          description: t('fields.instagram.shareProduct.draftError'),
        });
      })
      .finally(() => setLoadingDraft(false));
  };

  const submit = async (publishNow: boolean) => {
    if (!jwt || !draft) return;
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

      const res = await new InstagramService(jwt).shareProduct({
        productId: draft.productId,
        caption: caption.trim() || undefined,
        scheduledAtUtc,
      });

      if (res.succeeded) {
        setNotify({
          open: true,
          type: 'success',
          description: publishNow
            ? t('fields.instagram.shareProduct.publishSuccess')
            : t('fields.instagram.shareProduct.scheduleSuccess'),
        });
        setTimeout(() => {
          router.push(
            publishNow
              ? '/dashboard/instagram/media'
              : '/dashboard/instagram/scheduled',
          );
        }, 800);
      } else {
        setNotify({
          open: true,
          type: 'error',
          description:
            res.message || t('fields.instagram.shareProduct.submitError'),
        });
      }
    } catch {
      setNotify({
        open: true,
        type: 'error',
        description: t('fields.instagram.shareProduct.submitError'),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Grid container spacing={3}>
      <Notify notify={notify} setNotify={setNotify} />
      <Grid size={12}>
        <Typography variant="body2" color="text.secondary">
          {t('fields.instagram.shareProduct.subtitle')}
        </Typography>
      </Grid>
      <Grid size={12}>
        <MainCard>
          <Stack spacing={2}>
            <SingleAutocomplete
              id="productId"
              size="medium"
              defaultValue={productId}
              setFieldValue={setFieldValue}
              label={t('fields.instagram.shareProduct.product')}
              optionLabel="name"
              inputDataApi={(input: string) =>
                productService.getProductsByInput(input)
              }
              loadDataApi={(id: number) =>
                productService.getProductsByIds([id])
              }
            />

            {loadingDraft && (
              <Stack spacing={2}>
                <Skeleton animation="wave" variant="text" width={180} height={20} />
                <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: 'wrap'}}>
                  {Array.from({length: 4}).map((_, i) => (
                    <Skeleton key={i} animation="wave" variant="rounded" width={88} height={88} />
                  ))}
                </Stack>
                <Skeleton animation="wave" variant="rounded" height={130} />
                <Skeleton animation="wave" variant="rounded" height={52} />
                <Stack direction={{xs: 'column', sm: 'row'}} spacing={1}>
                  <Skeleton animation="wave" variant="rounded" width={130} height={38} />
                  <Skeleton animation="wave" variant="rounded" width={120} height={38} />
                </Stack>
              </Stack>
            )}

            {draft && !loadingDraft && (
              <>
                {!draft.published && (
                  <Alert severity="warning">
                    {t('fields.instagram.shareProduct.unpublishedWarning')}
                  </Alert>
                )}
                <Typography variant="body2">
                  {t('fields.instagram.shareProduct.imagesCount', {
                    count: draft.fileIds?.length ?? 0,
                  })}
                  {(draft.fileIds?.length ?? 0) >= 2
                    ? ` · ${t('fields.instagram.shareProduct.asCarousel')}`
                    : ''}
                </Typography>
                {loadingThumbs ? (
                  <Stack direction="row" spacing={1} useFlexGap sx={{flexWrap: 'wrap'}}>
                    {Array.from({length: Math.max(1, draft.fileIds?.length ?? 3)}).map((_, i) => (
                      <Skeleton key={i} animation="wave" variant="rounded" width={88} height={88} />
                    ))}
                  </Stack>
                ) : thumbFiles.length > 0 ? (
                  <Stack
                    direction="row"
                    spacing={1}
                    useFlexGap
                    sx={{flexWrap: 'wrap'}}>
                    {thumbFiles.map((file, index) => (
                      <Box
                        key={file.id}
                        component="img"
                        src={GetImage(file, true)}
                        alt={`${draft.name} ${index + 1}`}
                        sx={{
                          width: 88,
                          height: 88,
                          objectFit: 'cover',
                          borderRadius: 1,
                          border: '1px solid',
                          borderColor: 'divider',
                          bgcolor: 'action.hover',
                        }}
                      />
                    ))}
                  </Stack>
                ) : null}
                {draft.productUrl && (
                  <Typography variant="body2">
                    <a href={draft.productUrl} target="_blank" rel="noreferrer">
                      {draft.productUrl}
                    </a>
                  </Typography>
                )}
                <TextField
                  label={t('fields.instagram.shareProduct.caption')}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  multiline
                  minRows={5}
                  fullWidth
                  slotProps={{htmlInput: {maxLength: 2200}}}
                  helperText={`${caption.length}/2200`}
                />
                <DateTimeInput
                  name="scheduledAtUtc"
                  label={t('fields.instagram.composer.scheduleAt')}
                  setFieldValue={setFieldValue}
                  defaultValue={scheduledAt || undefined}
                  showTime
                />
                <Stack
                  direction={{xs: 'column', sm: 'row'}}
                  spacing={1}
                  sx={{pt: 1}}>
                  <Button
                    variant="contained"
                    startIcon={<Send />}
                    disabled={
                      submitting || !(draft.fileIds && draft.fileIds.length > 0)
                    }
                    onClick={() => submit(true)}>
                    {t('fields.instagram.shareProduct.publishNow')}
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Schedule />}
                    disabled={
                      submitting ||
                      !(draft.fileIds && draft.fileIds.length > 0) ||
                      !toUtcIso(scheduledAt)
                    }
                    onClick={() => submit(false)}>
                    {t('fields.instagram.shareProduct.schedule')}
                  </Button>
                </Stack>
              </>
            )}

            {!draft && !loadingDraft && (
              <Box>
                <Typography color="text.secondary">
                  {t('fields.instagram.shareProduct.pickProduct')}
                </Typography>
              </Box>
            )}
          </Stack>
        </MainCard>
      </Grid>
    </Grid>
  );
}
