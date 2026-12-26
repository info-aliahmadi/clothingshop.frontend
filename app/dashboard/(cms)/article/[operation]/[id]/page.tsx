'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useLocale, useTranslations } from 'next-intl';
import * as Yup from 'yup';
import { Formik, FormikErrors } from 'formik';

// material-ui
import { alpha, useTheme } from '@mui/material/styles';
import {
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  FormHelperText,
  Grid,
  IconButton,
  InputLabel,
  LinearProgress,
  OutlinedInput,
  Paper,
  Stack,
  Switch,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  ArrowBack,
  ArticleOutlined,
  CategoryOutlined,
  EventNote,
  ImageOutlined,
  Launch,
  OpenInNew,
  Public,
  PushPin,
  Save,
  Schedule,
  Send,
  TravelExplore,
  Visibility,
} from '@mui/icons-material';

import AnimateButton from '@dashboard/_components/@extended/AnimateButton';
import Notify from '@dashboard/_components/@extended/Notify';
import MainCard from '@dashboard/_components/MainCard';
import setServerErrors from '@root/utils/setServerErrors';
import CONFIG from '@root/config';
import ArticlesService from '@dashboard/(cms)/_service/ArticlesService';
import ImageUpload from '@dashboard/_components/FileUpload/ImageUpload';
import SelectTopic from '@dashboard/(cms)/_components/Topic/SelectTopic';
import SelectTag from '@dashboard/(cms)/_components/Tag/SelectTag';
import DateTimeInput from '@dashboard/_components/DateTime/DateTimeInput';
import Editor from '@root/app/dashboard/_components/Editor/Editor';
import AiFormatDescriptionDialog from '@dashboard/(cms)/_components/Article/AiFormatDescriptionDialog';
import AiArticleSeoDialog from '@dashboard/(cms)/_components/Article/AiArticleSeoDialog';
import ArticleModel from '../../../_types/Article/ArticleMode';
import { Locale } from '@root/locales/Language';
import { DateTimeViewer } from '@root/utils/DateViewer';
import { articlePath, slugifyArticleSubject } from '@(home)/_lib/article';
import ArticleFormLoading from './loading';

const EMPTY_TOPIC_IDS: number[] = [];
const EMPTY_TAGS: string[] = [];

function keywordsToList(metaKeywords?: string | null): string[] {
  if (!metaKeywords?.trim()) return [];
  return metaKeywords
    .split(/[,،]+/)
    .map((x) => x.trim())
    .filter(Boolean);
}

function getBodyStats(html?: string | null): {
  plain: string;
  words: number;
  minutes: number;
} {
  if (!html) return { plain: '', words: 0, minutes: 1 };
  const plain = html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return { plain: '', words: 0, minutes: 1 };
  const words = plain.split(/\s+/).filter(Boolean).length;
  return {
    plain,
    words,
    minutes: Math.max(1, Math.ceil(words / 190)),
  };
}

function SectionHeader({
  icon,
  title,
  subtitle,
  action,
}: Readonly<{
  icon: React.ReactNode;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}>) {
  const theme = useTheme();
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: 1.5,
        pb: 2,
        mb: 2.5,
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', minWidth: 0 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            bgcolor: alpha(theme.palette.primary.main, theme.palette.mode === 'dark' ? 0.16 : 0.08),
            color: 'primary.main',
          }}
        >
          {icon}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.3 }}>
            {title}
          </Typography>
          {subtitle ? (
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.25 }}>
              {subtitle}
            </Typography>
          ) : null}
        </Box>
      </Stack>
      {action ? <Box sx={{ flexShrink: 0 }}>{action}</Box> : null}
    </Box>
  );
}

export default function AddOrEditArticle({
  params,
}: {
  readonly params: Promise<{ id: number; operation: 'edit' | 'add' }>;
}) {
  const t = useTranslations('');
  const theme = useTheme();
  const { id, operation } = React.use(params);

  const { data: session, status: sessionStatus } = useSession();
  const jwt = session?.accessToken;

  const language = useLocale() as Locale;

  const articleService = useMemo(() => new ArticlesService(jwt ?? ''), [jwt]);
  const [fieldsName, validation, buttonName] = [
    'fields.article.',
    'validation.article.',
    'buttons.article.',
  ];
  const [article, setArticle] = useState<ArticleModel>();
  const [defaultPublishDate] = useState<Date>(() => new Date());
  const [notify, setNotify] = useState<NotifyProps>({ open: false });
  const [isLoading, setIsLoading] = useState(operation === 'edit');
  const loadedArticleKeyRef = useRef<string | null>(null);
  const submitModeRef = useRef<'publish' | 'draft'>('publish');
  const router = useRouter();

  const loadArticle = useCallback(() => {
    setIsLoading(true);
    articleService
      .getArticleById(id)
      .then((result) => {
        if (result.succeeded && result.data) {
          setArticle(result.data);
        }
      })
      .finally(() => setIsLoading(false));
  }, [articleService, id]);

  useEffect(() => {
    document.title =
      t('pages.cards.article-' + operation) + ' - ' + CONFIG.APP_HEADER;
  }, [operation, t]);

  useEffect(() => {
    if (operation !== 'edit' || !(id > 0)) return;
    if (sessionStatus === 'loading') return;
    const key = `${id}:${Boolean(jwt)}`;
    if (loadedArticleKeyRef.current === key) return;
    loadedArticleKeyRef.current = key;
    loadArticle();
  }, [operation, id, jwt, sessionStatus, loadArticle]);

  const handleSubmit = async (
    values: ArticleModel,
    resetForm: any,
    setErrors: (errors: FormikErrors<ArticleModel>) => void,
    setSubmitting: (open: boolean) => void,
  ) => {
    const payload: ArticleModel = {
      ...values,
      isDraft: submitModeRef.current === 'draft',
    };

    if (operation === 'add') {
      articleService
        .addArticle(payload)
        .then((result) => {
          if (!result.succeeded) {
            setNotify({
              open: true,
              type: 'error',
              title: result.message,
              description: result.errors?.map((x) => x.description).join('\n'),
            });
            return;
          }
          resetForm();
          setNotify({ open: true });
        })
        .catch((error) => {
          setErrors(setServerErrors(error));
          setNotify({ open: true, type: 'error', description: error });
        })
        .finally(() => {
          setSubmitting(false);
        });
    } else {
      articleService
        .updateArticle(payload)
        .then((result) => {
          if (!result.succeeded) {
            setNotify({
              open: true,
              type: 'error',
              title: result.message,
              description: result.errors?.map((x) => x.description).join('\n'),
            });
            return;
          }
          if (result.data) {
            setArticle(result.data);
          }
          setNotify({ open: true });
        })
        .catch((error) => {
          setErrors(setServerErrors(error));
          setNotify({ open: true, type: 'error', description: error });
        })
        .finally(() => {
          setSubmitting(false);
        });
    }
  };

  const initialValues = useMemo<ArticleModel>(
    () => ({
      id: article?.id ?? 0,
      subject: article?.subject ?? '',
      body: article?.body ?? '',
      registerDate: article?.registerDate,
      publishDate: article?.publishDate ?? defaultPublishDate,
      writer: article?.writer,
      editor: article?.editor,
      editDate: article?.editDate,
      isDraft: article?.isDraft ?? false,
      previewImageId: article?.previewImageId,
      previewImageUrl: article?.previewImageUrl,
      topicsIds: article?.topicsIds ?? EMPTY_TOPIC_IDS,
      tags: article?.tags ?? EMPTY_TAGS,
      isDeleted: article?.isDeleted ?? false,
      isPinned: article?.isPinned ?? false,
      metaTitle: article?.metaTitle ?? '',
      metaDescription: article?.metaDescription ?? '',
      metaKeywords: article?.metaKeywords ?? '',
      viewCount: article?.viewCount ?? 0,
    }),
    [article, defaultPublishDate],
  );

  const validationSchema = useMemo(
    () =>
      Yup.object().shape({
        subject: Yup.string()
          .max(250)
          .required(t(validation + 'requiredSubject')),
        body: Yup.string().required(t(validation + 'requiredBody')),
        publishDate: Yup.string().required(
          t(validation + 'requiredPublishDate'),
        ),
        topicsIds: Yup.array()
          .min(1, t(validation + 'requiredTopics'))
          .required(t(validation + 'requiredTopics')),
      }),
    [t, validation],
  );

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />

      {isLoading && <ArticleFormLoading />}

      {!isLoading && (
        <Formik
          initialValues={initialValues}
          enableReinitialize={true}
          validationSchema={validationSchema}
          onSubmit={(values, { setErrors, setStatus, setSubmitting, resetForm }) => {
            try {
              setSubmitting(true);
              handleSubmit(values, resetForm, setErrors, setSubmitting);
            } catch (err) {
              console.error(err);
              setStatus({ success: false });
            }
          }}
        >
          {({
            errors,
            handleBlur,
            handleChange,
            setFieldValue,
            handleSubmit,
            isSubmitting,
            touched,
            values,
          }) => {
            const visitorHref =
              operation === 'edit' && id > 0
                ? (CONFIG.DOMAIN ?? '') +
                  articlePath({ id, subject: values.subject })
                : null;

            const bodyStats = getBodyStats(values.body);
            const slugSegment = slugifyArticleSubject(values.subject);
            const humanReadablePath = `/blog/${operation === 'edit' && id > 0 ? id : 'id'}/${slugSegment}`;
            const domainDisplay = (CONFIG.DOMAIN || 'https://kidytoy.ir').replace(/\/$/, '');

            const metaTitleLen = values.metaTitle?.length ?? 0;
            const metaDescLen = values.metaDescription?.length ?? 0;

            const serpTitle =
              values.metaTitle?.trim() ||
              (values.subject?.trim()
                ? `${values.subject.trim()} | ${CONFIG.APP_HEADER}`
                : t(fieldsName + 'subject'));

            const serpDescription =
              values.metaDescription?.trim() ||
              (bodyStats.plain
                ? bodyStats.plain.slice(0, 158) + (bodyStats.plain.length > 158 ? '…' : '')
                : t(fieldsName + 'serpFallbackDesc'));

            return (
              <form noValidate onSubmit={handleSubmit}>
                <Stack spacing={3}>
                  {/* Top Editorial Command Bar */}
                  <MainCard
                    contentSX={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}
                    sx={{
                      // position: { xs: 'static', md: 'sticky' },
                      // top: { md: 74 },
                      zIndex: 10,
                      backdropFilter: 'blur(12px)',
                      backgroundColor: alpha(
                        theme.palette.background.paper,
                        theme.palette.mode === 'dark' ? 0.92 : 0.95,
                      ),
                      // border: '1px solid',
                      // borderColor: 'divider',
                    }}
                  >
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: 2,
                      }}
                    >
                      {/* Title & Live Status */}
                      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                        <Tooltip title={t('buttons.cancel')}>
                          <IconButton
                            onClick={() => router.back()}
                            size="small"
                            sx={{
                              border: '1px solid',
                              borderColor: 'divider',
                              borderRadius: 2,
                              width: 36,
                              height: 36,
                            }}
                          >
                            <ArrowBack fontSize="small" />
                          </IconButton>
                        </Tooltip>

                        <Typography variant="h5" sx={{ fontWeight: 700 }}>
                          {t('pages.cards.article-' + operation)}
                        </Typography>

                        <Chip
                          variant="outlined"
                          color={values.isDraft ? 'warning' : 'success'}
                          label={
                            values.isDraft
                              ? t(fieldsName + 'draft')
                              : t(fieldsName + 'published')
                          }
                          size="small"
                          sx={{ fontWeight: 600 }}
                        />

                        {values.isPinned ? (
                          <Chip
                            icon={<PushPin sx={{ fontSize: '0.9rem !important' }} />}
                            color="secondary"
                            variant="outlined"
                            size="small"
                            label={t(fieldsName + 'isPinned')}
                            sx={{ fontWeight: 600 }}
                          />
                        ) : null}

                        {bodyStats.words > 0 ? (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                              px: 1.25,
                              py: 0.4,
                              borderRadius: 1.5,
                              bgcolor: alpha(theme.palette.text.primary, 0.05),
                              fontWeight: 500,
                            }}
                          >
                            {t(fieldsName + 'wordCountStats', {
                              words: bodyStats.words,
                              minutes: bodyStats.minutes,
                            })}
                          </Typography>
                        ) : null}
                      </Stack>

                      {/* Primary Publishing Actions */}
                      <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                        {visitorHref ? (
                          <Button
                            size="medium"
                            variant="outlined"
                            color="inherit"
                            component="a"
                            href={visitorHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            startIcon={<Launch fontSize="small" />}
                            sx={{ borderRadius: 2, borderColor: 'divider' }}
                          >
                            {t('buttons.visitorlink') || 'مشاهده در سایت'}
                          </Button>
                        ) : null}

                        <AnimateButton>
                          <Button
                            disabled={isSubmitting}
                            size="medium"
                            type="submit"
                            variant="outlined"
                            color="warning"
                            onClick={() => {
                              submitModeRef.current = 'draft';
                              setFieldValue('isDraft', true);
                            }}
                            startIcon={<Save fontSize="small" />}
                            sx={{ borderRadius: 2, fontWeight: 600 }}
                          >
                            {t(buttonName + 'draft')}
                          </Button>
                        </AnimateButton>

                        <AnimateButton>
                          <Button
                            disabled={isSubmitting}
                            size="medium"
                            type="submit"
                            variant="contained"
                            color="primary"
                            onClick={() => {
                              submitModeRef.current = 'publish';
                              setFieldValue('isDraft', false);
                            }}
                            startIcon={<Send fontSize="small" />}
                            sx={{ borderRadius: 2, fontWeight: 700, px: 2.5 }}
                          >
                            {operation === 'edit'
                              ? t(buttonName + 'save')
                              : t(buttonName + 'publish')}
                          </Button>
                        </AnimateButton>
                      </Stack>
                    </Box>
                  </MainCard>

                  {/* Main 2-Column Workspace */}
                  <Grid container spacing={3} sx={{ alignItems: 'flex-start' }}>
                    {/* Left Column: Manuscript + SEO */}
                    <Grid size={{ xs: 12, lg: 8 }}>
                      <Stack spacing={3}>
                        {/* 1. Article Content Card */}
                        <MainCard>
                          <SectionHeader
                            icon={<ArticleOutlined fontSize="small" />}
                            title={t(fieldsName + 'contentSectionTitle')}
                            subtitle={t(fieldsName + 'contentSectionSubtitle')}
                          />

                          <Stack spacing={3}>
                            {/* Headline / Subject */}
                            <Stack spacing={0.75}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <InputLabel htmlFor="subject" sx={{ fontWeight: 600 }}>
                                  {t(fieldsName + 'subject')} *
                                </InputLabel>
                                <Typography
                                  variant="caption"
                                  color={
                                    (values.subject?.length ?? 0) > 220
                                      ? 'warning.main'
                                      : 'text.secondary'
                                  }
                                >
                                  {values.subject?.length ?? 0}/250
                                </Typography>
                              </Box>

                              <OutlinedInput
                                id="subject"
                                name="subject"
                                type="text"
                                value={values.subject || ''}
                                onBlur={handleBlur}
                                onChange={handleChange}
                                placeholder={t(fieldsName + 'subject')}
                                fullWidth
                                error={Boolean(touched.subject && errors.subject)}
                                sx={{
                                  fontSize: '1.05rem',
                                  fontWeight: 700,
                                  borderRadius: 2,
                                }}
                              />

                              {values.subject?.trim() ? (
                                <Stack
                                  direction="row"
                                  spacing={0.75}
                                  sx={{
                                    alignItems: 'center',
                                    pt: 0.25,
                                    color: 'text.secondary',
                                    overflow: 'hidden',
                                  }}
                                >
                                  <Typography variant="caption" sx={{ flexShrink: 0 }}>
                                    {t(fieldsName + 'permalinkPreview')}
                                  </Typography>
                                  <Typography
                                    variant="caption"
                                    dir="ltr"
                                    sx={{
                                      fontFamily: 'monospace',
                                      color: 'primary.main',
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    {humanReadablePath}
                                  </Typography>
                                </Stack>
                              ) : null}

                              {touched.subject && errors.subject ? (
                                <FormHelperText error id="helper-text-subject">
                                  {errors.subject}
                                </FormHelperText>
                              ) : null}
                            </Stack>

                            {/* Rich Text Body + AI Formatter */}
                            <Stack spacing={1}>
                              <InputLabel htmlFor="body" sx={{ fontWeight: 600 }}>
                                {t(fieldsName + 'body')} *
                              </InputLabel>

                              <Editor
                                key={
                                  operation === 'edit'
                                    ? `article-body-${article?.id ?? id}`
                                    : 'article-body-new'
                                }
                                id="body"
                                name="body"
                                value={values.body || ''}
                                setFieldValue={setFieldValue}
                              />

                              <AiFormatDescriptionDialog
                                currentBody={values.body || ''}
                                subject={values.subject || ''}
                                tags={values.tags}
                                articleService={articleService}
                                onDescriptionFormatted={(formattedHtml, _summary, suggestedTags, applyTags) => {
                                  setFieldValue('body', formattedHtml);
                                  if (applyTags && suggestedTags && suggestedTags.length > 0) {
                                    const existing = values.tags || [];
                                    const merged = Array.from(new Set([...existing, ...suggestedTags]));
                                    setFieldValue('tags', merged);
                                  }
                                }}
                                onError={(msg) => {
                                  setNotify({ open: true, type: 'error', description: msg });
                                }}
                                onSuccess={(msg) => {
                                  setNotify({ open: true, type: 'success', description: msg });
                                }}
                              />

                              {touched.body && errors.body ? (
                                <FormHelperText error id="helper-text-body">
                                  {errors.body}
                                </FormHelperText>
                              ) : null}
                            </Stack>
                          </Stack>
                        </MainCard>

                        {/* 2. Search Engine Optimization (SEO) Card */}
                        <MainCard>
                          <SectionHeader
                            icon={<TravelExplore fontSize="small" />}
                            title={t(fieldsName + 'seoSectionTitle')}
                            subtitle={t(fieldsName + 'seoSectionSubtitle')}
                            action={
                              <AiArticleSeoDialog
                                subject={values.subject || ''}
                                body={values.body || ''}
                                tags={values.tags}
                                topics={values.topics}
                                articleService={articleService}
                                onSeoGenerated={(seo, appliedFields) => {
                                  if (appliedFields.metaTitle && seo.metaTitle) {
                                    setFieldValue('metaTitle', seo.metaTitle);
                                  }
                                  if (appliedFields.metaDescription && seo.metaDescription) {
                                    setFieldValue('metaDescription', seo.metaDescription);
                                  }
                                  if (appliedFields.metaKeywords && seo.metaKeywords) {
                                    setFieldValue('metaKeywords', seo.metaKeywords);
                                  }
                                }}
                                onError={(msg) => {
                                  setNotify({ open: true, type: 'error', description: msg });
                                }}
                                onSuccess={(msg) => {
                                  setNotify({ open: true, type: 'success', description: msg });
                                }}
                              />
                            }
                          />

                          <Stack spacing={2.5}>
                            {/* Live Google SERP Preview */}
                            <Paper
                              variant="outlined"
                              sx={{
                                p: 2,
                                borderRadius: 2.5,
                                bgcolor:
                                  theme.palette.mode === 'dark'
                                    ? 'rgba(255, 255, 255, 0.02)'
                                    : alpha(theme.palette.primary.main, 0.02),
                                borderColor: 'divider',
                              }}
                            >
                              <Stack
                                direction="row"
                                spacing={0.75}
                                sx={{ alignItems: 'center', mb: 1, color: 'text.secondary' }}
                              >
                                <Public sx={{ fontSize: 15 }} />
                                <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                  {t(fieldsName + 'serpPreviewTitle')}
                                </Typography>
                              </Stack>

                              <Box sx={{ pl: 0.25 }}>
                                <Typography
                                  variant="caption"
                                  dir="ltr"
                                  sx={{
                                    display: 'block',
                                    color: theme.palette.mode === 'dark' ? '#81C995' : '#006621',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    mb: 0.35,
                                  }}
                                >
                                  {domainDisplay}
                                  {humanReadablePath}
                                </Typography>

                                <Typography
                                  variant="subtitle1"
                                  sx={{
                                    fontWeight: 600,
                                    fontSize: '1.02rem',
                                    lineHeight: 1.4,
                                    color: theme.palette.mode === 'dark' ? '#8AB4F8' : '#1A0DAB',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                    mb: 0.5,
                                  }}
                                >
                                  {serpTitle}
                                </Typography>

                                <Typography
                                  variant="body2"
                                  color="text.secondary"
                                  sx={{
                                    fontSize: '0.82rem',
                                    lineHeight: 1.65,
                                    display: '-webkit-box',
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: 'vertical',
                                    overflow: 'hidden',
                                  }}
                                >
                                  {serpDescription}
                                </Typography>
                              </Box>
                            </Paper>

                            {/* Meta Title */}
                            <Stack spacing={0.75}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <InputLabel htmlFor="metaTitle" sx={{ fontWeight: 600 }}>
                                  {t(fieldsName + 'metaTitle')}
                                </InputLabel>
                                <Typography
                                  variant="caption"
                                  color={
                                    metaTitleLen > 60
                                      ? 'warning.main'
                                      : metaTitleLen >= 45
                                        ? 'success.main'
                                        : 'text.secondary'
                                  }
                                  sx={{ fontWeight: 600 }}
                                >
                                  {metaTitleLen}/60
                                </Typography>
                              </Box>
                              <OutlinedInput
                                id="metaTitle"
                                name="metaTitle"
                                type="text"
                                value={values.metaTitle || ''}
                                onBlur={handleBlur}
                                onChange={handleChange}
                                placeholder={t(fieldsName + 'metaTitle')}
                                fullWidth
                                sx={{ borderRadius: 2 }}
                              />
                              {metaTitleLen > 0 ? (
                                <LinearProgress
                                  variant="determinate"
                                  value={Math.min(100, Math.round((metaTitleLen / 60) * 100))}
                                  color={
                                    metaTitleLen > 60
                                      ? 'warning'
                                      : metaTitleLen >= 45
                                        ? 'success'
                                        : 'primary'
                                  }
                                  sx={{ height: 4, borderRadius: 2 }}
                                />
                              ) : null}
                            </Stack>

                            {/* Meta Description */}
                            <Stack spacing={0.75}>
                              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <InputLabel htmlFor="metaDescription" sx={{ fontWeight: 600 }}>
                                  {t(fieldsName + 'metaDescription')}
                                </InputLabel>
                                <Typography
                                  variant="caption"
                                  color={
                                    metaDescLen > 165
                                      ? 'warning.main'
                                      : metaDescLen >= 120
                                        ? 'success.main'
                                        : 'text.secondary'
                                  }
                                  sx={{ fontWeight: 600 }}
                                >
                                  {metaDescLen}/155
                                </Typography>
                              </Box>
                              <OutlinedInput
                                id="metaDescription"
                                name="metaDescription"
                                type="text"
                                multiline
                                rows={3}
                                value={values.metaDescription || ''}
                                onBlur={handleBlur}
                                onChange={handleChange}
                                placeholder={t(fieldsName + 'metaDescription')}
                                fullWidth
                                sx={{ borderRadius: 2 }}
                              />
                              {metaDescLen > 0 ? (
                                <LinearProgress
                                  variant="determinate"
                                  value={Math.min(100, Math.round((metaDescLen / 155) * 100))}
                                  color={
                                    metaDescLen > 165
                                      ? 'warning'
                                      : metaDescLen >= 120
                                        ? 'success'
                                        : 'primary'
                                  }
                                  sx={{ height: 4, borderRadius: 2 }}
                                />
                              ) : null}
                            </Stack>

                            {/* Meta Keywords using SelectTag */}
                            <Stack spacing={0.75}>
                              <InputLabel htmlFor="metaKeywords" sx={{ fontWeight: 600 }}>
                                {t(fieldsName + 'metaKeywords')}
                              </InputLabel>
                              <SelectTag
                                id="metaKeywords"
                                name="metaKeywords"
                                value={keywordsToList(values.metaKeywords)}
                                setFieldValue={(_field, selectedTags) => {
                                  setFieldValue('metaKeywords', selectedTags.join(', '));
                                }}
                                error={Boolean(touched.metaKeywords && errors.metaKeywords)}
                              />
                              {touched.metaKeywords && errors.metaKeywords ? (
                                <FormHelperText error id="helper-text-metaKeywords">
                                  {errors.metaKeywords}
                                </FormHelperText>
                              ) : null}
                            </Stack>
                          </Stack>
                        </MainCard>
                      </Stack>
                    </Grid>

                    {/* Right Column: Publishing Rail (Schedule, Cover, Taxonomy) */}
                    <Grid size={{ xs: 12, lg: 4 }}>
                      <Stack spacing={3}>
                        {/* 1. Publishing & Schedule Card */}
                        <MainCard>
                          <SectionHeader
                            icon={<Schedule fontSize="small" />}
                            title={t(fieldsName + 'publishingSectionTitle')}
                          />

                          <Stack spacing={2.5}>
                            {/* Publish Date */}
                            <Stack spacing={1}>
                              <InputLabel htmlFor="publishDate" sx={{ fontWeight: 600 }}>
                                {t(fieldsName + 'publishDate')} *
                              </InputLabel>
                              <DateTimeInput
                                name="publishDate"
                                label={t(fieldsName + 'publishDate')}
                                setFieldValue={setFieldValue}
                                defaultValue={values.publishDate}
                                error={Boolean(
                                  touched.publishDate && errors.publishDate,
                                )}
                              />
                              {touched.publishDate && errors.publishDate ? (
                                <FormHelperText
                                  error
                                  id="helper-text-publishDate"
                                >
                                  {errors.publishDate}
                                </FormHelperText>
                              ) : null}
                            </Stack>

                            {/* Pin Toggle Tile */}
                            <Paper
                              variant="outlined"
                              onClick={() => setFieldValue('isPinned', !values.isPinned)}
                              sx={{
                                p: 1.5,
                                borderRadius: 2,
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 1.5,
                                transition: 'border-color 0.2s, background-color 0.2s',
                                borderColor: values.isPinned ? 'secondary.main' : 'divider',
                                bgcolor: values.isPinned
                                  ? alpha(theme.palette.secondary.main, 0.06)
                                  : 'transparent',
                              }}
                            >
                              <Stack direction="row" spacing={1.25} sx={{ alignItems: 'center', minWidth: 0 }}>
                                <PushPin
                                  fontSize="small"
                                  color={values.isPinned ? 'secondary' : 'disabled'}
                                />
                                <Box sx={{ minWidth: 0 }}>
                                  <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                    {t(fieldsName + 'isPinned')}
                                  </Typography>
                                  <Typography variant="caption" color="text.secondary">
                                    {t(fieldsName + 'pinnedHint')}
                                  </Typography>
                                </Box>
                              </Stack>
                              <Switch
                                checked={Boolean(values.isPinned)}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => setFieldValue('isPinned', e.target.checked)}
                                color="secondary"
                                size="small"
                              />
                            </Paper>

                            {/* Edit Metadata Ledger */}
                            {operation === 'edit' ? (
                              <>
                                <Divider />
                                <Stack spacing={1.25}>
                                  {values.writer?.userName ? (
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                                      <Typography variant="caption" color="text.secondary">
                                        {t(fieldsName + 'writedBy')}
                                      </Typography>
                                      <Chip
                                        avatar={
                                          <Avatar
                                            src={CONFIG.AVATAR_BASEPATH + values.writer?.avatar}
                                          />
                                        }
                                        label={values.writer.userName}
                                        size="small"
                                        variant="outlined"
                                      />
                                    </Box>
                                  ) : null}

                                  {values.registerDate ? (
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                                      <Typography variant="caption" color="text.secondary">
                                        {t(fieldsName + 'registerDate')}
                                      </Typography>
                                      <Chip
                                        icon={<EventNote sx={{ fontSize: '0.9rem !important' }} />}
                                        label={DateTimeViewer(language, values.registerDate)}
                                        size="small"
                                        variant="outlined"
                                      />
                                    </Box>
                                  ) : null}

                                  {values.editor?.userName ? (
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                                      <Typography variant="caption" color="text.secondary">
                                        {t(fieldsName + 'editedBy')}
                                      </Typography>
                                      <Chip
                                        avatar={
                                          <Avatar
                                            src={CONFIG.AVATAR_BASEPATH + values.editor?.avatar}
                                          />
                                        }
                                        label={values.editor.userName}
                                        size="small"
                                        variant="outlined"
                                      />
                                    </Box>
                                  ) : null}

                                  {values.editDate && values.editor?.userName ? (
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                                      <Typography variant="caption" color="text.secondary">
                                        {t(fieldsName + 'editDate')}
                                      </Typography>
                                      <Chip
                                        icon={<EventNote sx={{ fontSize: '0.9rem !important' }} />}
                                        label={DateTimeViewer(language, values.editDate)}
                                        size="small"
                                        variant="outlined"
                                      />
                                    </Box>
                                  ) : null}

                                  {values.viewCount !== undefined ? (
                                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                                      <Typography variant="caption" color="text.secondary">
                                        {t(fieldsName + 'viewCount')}
                                      </Typography>
                                      <Chip
                                        icon={<Visibility sx={{ fontSize: '0.9rem !important' }} />}
                                        label={(values.viewCount ?? 0).toLocaleString()}
                                        size="small"
                                        color="primary"
                                        variant="outlined"
                                      />
                                    </Box>
                                  ) : null}
                                </Stack>
                              </>
                            ) : null}
                          </Stack>
                        </MainCard>

                        {/* 2. Cover Image Card */}
                        <MainCard>
                          <SectionHeader
                            icon={<ImageOutlined fontSize="small" />}
                            title={t(fieldsName + 'mediaSectionTitle')}
                            subtitle={t(fieldsName + 'mediaSectionSubtitle')}
                          />

                          <Stack spacing={1.5}>
                            <ImageUpload
                              name="previewImageId"
                              setFieldValue={(field, val) => {
                                setFieldValue(field, val);
                                if (typeof val === 'number' && val > 0 && values.previewImageUrl) {
                                  setFieldValue('previewImageUrl', '');
                                }
                              }}
                              value={values.previewImageId ?? null}
                              persistedId={article?.previewImageId ?? null}
                              filePosterMaxHeight={260}
                              allowGalleryPicker
                            />

                            {!values.previewImageId ? (
                              <OutlinedInput
                                id="previewImageUrl"
                                name="previewImageUrl"
                                type="text"
                                value={values.previewImageUrl || ''}
                                onBlur={handleBlur}
                                onChange={handleChange}
                                placeholder={t(fieldsName + 'previewImageUrl')}
                                fullWidth
                                size="small"
                                sx={{ borderRadius: 2 }}
                                error={Boolean(
                                  touched.previewImageUrl && errors.previewImageUrl,
                                )}
                              />
                            ) : null}
                          </Stack>
                        </MainCard>

                        {/* 3. Taxonomy (Topics & Tags) Card */}
                        <MainCard>
                          <SectionHeader
                            icon={<CategoryOutlined fontSize="small" />}
                            title={t(fieldsName + 'taxonomySectionTitle')}
                          />

                          <Stack spacing={2.5}>
                            {/* Topics */}
                            <Stack spacing={1}>
                              <InputLabel htmlFor="topicsIds" sx={{ fontWeight: 600 }}>
                                {t(fieldsName + 'topicsIds')} *
                              </InputLabel>
                              <SelectTopic
                                id="topicsIds"
                                name="topicsIds"
                                value={values.topicsIds}
                                defaultValues={values.topicsIds}
                                setFieldValue={setFieldValue}
                                error={Boolean(
                                  touched.topicsIds && errors.topicsIds,
                                )}
                                helperText={
                                  touched.topicsIds && errors.topicsIds ? (
                                    <span style={{ color: '#d32f2f' }}>
                                      {String(errors.topicsIds)}
                                    </span>
                                  ) : undefined
                                }
                              />
                            </Stack>

                            <Divider />

                            {/* Article Tags */}
                            <Stack spacing={1}>
                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: 1,
                                }}
                              >
                                <InputLabel htmlFor="tags" sx={{ fontWeight: 600 }}>
                                  {t(fieldsName + 'tags')}
                                </InputLabel>
                                <Link
                                  href="/dashboard/tags/list"
                                  target="_blank"
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 4,
                                    fontSize: '0.75rem',
                                    color: theme.palette.primary.main,
                                    textDecoration: 'none',
                                    fontWeight: 600,
                                  }}
                                >
                                  {t(fieldsName + 'manageTags')}
                                  <OpenInNew sx={{ fontSize: 13 }} />
                                </Link>
                              </Box>
                              <SelectTag
                                id="tags"
                                name="tags"
                                value={values.tags}
                                defaultValues={values.tags}
                                setFieldValue={setFieldValue}
                                error={Boolean(touched.tags && errors.tags)}
                              />
                              {touched.tags && errors.tags ? (
                                <FormHelperText error id="helper-tagIds">
                                  {errors.tags}
                                </FormHelperText>
                              ) : null}
                            </Stack>
                          </Stack>
                        </MainCard>
                      </Stack>
                    </Grid>
                  </Grid>

                  {/* Mobile Bottom Action Bar */}
                  <Box sx={{ display: { xs: 'block', md: 'none' } }}>
                    <MainCard contentSX={{ p: 2, '&:last-child': { pb: 2 } }}>
                      <Stack direction="row" spacing={1.25} sx={{ justifyContent: 'flex-end', flexWrap: 'wrap', gap: 1 }}>
                        <Button
                          size="medium"
                          onClick={() => router.back()}
                          variant="outlined"
                          color="secondary"
                          startIcon={<ArrowBack fontSize="small" />}
                        >
                          {t('buttons.cancel')}
                        </Button>
                        <Button
                          disabled={isSubmitting}
                          size="medium"
                          type="submit"
                          variant="outlined"
                          color="warning"
                          onClick={() => {
                            submitModeRef.current = 'draft';
                            setFieldValue('isDraft', true);
                          }}
                          startIcon={<Save fontSize="small" />}
                        >
                          {t(buttonName + 'draft')}
                        </Button>
                        <Button
                          disabled={isSubmitting}
                          size="medium"
                          type="submit"
                          variant="contained"
                          color="primary"
                          onClick={() => {
                            submitModeRef.current = 'publish';
                            setFieldValue('isDraft', false);
                          }}
                          startIcon={<Send fontSize="small" />}
                        >
                          {operation === 'edit'
                            ? t(buttonName + 'save')
                            : t(buttonName + 'publish')}
                        </Button>
                      </Stack>
                    </MainCard>
                  </Box>
                </Stack>
              </form>
            );
          }}
        </Formik>
      )}
    </>
  );
}
