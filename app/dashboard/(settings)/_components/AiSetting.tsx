'use client';

import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Select,
  Skeleton,
  Stack,
  Switch,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import * as Yup from 'yup';
import { Formik } from 'formik';
import AnimateButton from '@dashboard/_components/@extended/AnimateButton';
import Save from '@mui/icons-material/Save';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import Bolt from '@mui/icons-material/Bolt';
import CheckCircle from '@mui/icons-material/CheckCircle';
import Error from '@mui/icons-material/Error';
import { useTranslations } from 'next-intl';
import Notify from '@dashboard/_components/@extended/Notify';
import { useSession } from 'next-auth/react';
import AiSettingService from '../_service/AiSettingService';
import AiSettingModel from '../_types/AiSettingModel';

const AiSetting = () => {
  const t = useTranslations('');
  const { data: session, status } = useSession();
  const jwt = session?.accessToken;

  const [settings, setSettings] = useState<AiSettingModel>();
  const [notify, setNotify] = useState<NotifyProps>({ open: false });
  const [loading, setLoading] = useState<boolean>(true);
  const [showApiKey, setShowApiKey] = useState<boolean>(false);
  const [showImageApiKey, setShowImageApiKey] = useState<boolean>(false);
  const [testingConnection, setTestingConnection] = useState<boolean>(false);
  const [testingImageConnection, setTestingImageConnection] = useState<boolean>(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [imageTestResult, setImageTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const loadSettings = () => {
    if (!jwt) return;
    const service = new AiSettingService(jwt);
    setLoading(true);
    service
      .getSettings()
      .then((result) => {
        if (result.succeeded && result.data) {
          setSettings(result.data);
        } else {
          setNotify({
            open: true,
            type: 'error',
            description: result.message || 'Failed to load AI settings',
          });
        }
      })
      .catch((error) => {
        setNotify({ open: true, type: 'error', description: error.message });
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (status === 'authenticated' && jwt) {
      loadSettings();
    } else if (status !== 'loading') {
      setLoading(false);
    }
  }, [status, jwt]);

  const handleSaveSettings = (values: AiSettingModel, setSubmitting: (isSubmitting: boolean) => void) => {
    if (!jwt) return;
    const service = new AiSettingService(jwt);
    service
      .addOrUpdateSettings(values)
      .then((result) => {
        if (result.succeeded && result.data) {
          setSettings(result.data);
          setNotify({ open: true, description: result.message || 'AI settings saved successfully.' });
        } else {
          setNotify({
            open: true,
            type: 'error',
            description: result.message || 'Failed to save AI settings',
          });
        }
      })
      .catch((error) => {
        setNotify({ open: true, type: 'error', description: error.message });
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  const handleTestConnection = async (currentValues: AiSettingModel) => {
    if (!jwt) return;
    setTestingConnection(true);
    setTestResult(null);

    const service = new AiSettingService(jwt);
    try {
      const response = await service.testConnection({
        target: 'text',
        provider: currentValues.provider,
        apiKey: currentValues.apiKey,
        baseUrl: currentValues.baseUrl,
        model: currentValues.model,
        timeoutSeconds: currentValues.timeoutSeconds,
      });

      if (response.succeeded) {
        setTestResult({
          success: true,
          message: response.data || response.message || 'Connection test successful!',
        });
      } else {
        setTestResult({
          success: false,
          message: response.message || 'Connection test failed. Check settings and credentials.',
        });
      }
    } catch (err: any) {
      setTestResult({
        success: false,
        message: err?.message || 'Connection test encountered an error.',
      });
    } finally {
      setTestingConnection(false);
    }
  };

  const handleTestImageConnection = async (currentValues: AiSettingModel) => {
    if (!jwt) return;
    setTestingImageConnection(true);
    setImageTestResult(null);

    const service = new AiSettingService(jwt);
    try {
      const response = await service.testConnection({
        target: 'image',
        provider: currentValues.imageProvider,
        apiKey: currentValues.imageApiKey,
        baseUrl: currentValues.imageBaseUrl,
        model: currentValues.imageModel,
        timeoutSeconds: currentValues.imageTimeoutSeconds,
      });

      if (response.succeeded) {
        setImageTestResult({
          success: true,
          message: response.data || response.message || 'Image AI connection test successful!',
        });
      } else {
        setImageTestResult({
          success: false,
          message: response.message || 'Image AI connection test failed. Check settings and credentials.',
        });
      }
    } catch (err: any) {
      setImageTestResult({
        success: false,
        message: err?.message || 'Image AI connection test encountered an error.',
      });
    } finally {
      setTestingImageConnection(false);
    }
  };

  const initialValues: AiSettingModel = {
    isEnabled: settings?.isEnabled ?? true,
    provider: settings?.provider ?? 'Anthropic',
    apiKey: '',
    hasApiKey: settings?.hasApiKey ?? false,
    baseUrl: settings?.baseUrl ?? '',
    model: settings?.model ?? 'claude-fable-5',
    temperature: settings?.temperature ?? 0.3,
    maxTokens: settings?.maxTokens ?? 3500,
    timeoutSeconds: settings?.timeoutSeconds ?? 60,
    enableResponseCache: settings?.enableResponseCache ?? true,
    cacheDurationMinutes: settings?.cacheDurationMinutes ?? 180,
    imageProvider: settings?.imageProvider ?? 'Gemini',
    imageApiKey: '',
    hasImageApiKey: settings?.hasImageApiKey ?? false,
    imageBaseUrl: settings?.imageBaseUrl ?? '',
    imageModel: settings?.imageModel ?? 'gemini-2.5-flash-image',
    imageTimeoutSeconds: settings?.imageTimeoutSeconds ?? 90,
  };

  if (loading || status === 'loading') {
    return (
      <Grid container spacing={3}>
        <Grid size={12}>
          <Skeleton animation="wave" variant="rounded" height={72} />
        </Grid>
        {Array.from({ length: 4 }).map((_, i) => (
          <Grid key={i} size={{ xs: 12, md: 6 }}>
            <Stack spacing={0.75}>
              <Skeleton animation="wave" variant="text" width={130} height={18} />
              <Skeleton animation="wave" variant="rounded" height={48} />
            </Stack>
          </Grid>
        ))}
        {Array.from({ length: 3 }).map((_, i) => (
          <Grid key={i} size={{ xs: 12, sm: 4 }}>
            <Stack spacing={0.75}>
              <Skeleton animation="wave" variant="text" width={110} height={18} />
              <Skeleton animation="wave" variant="rounded" height={48} />
            </Stack>
          </Grid>
        ))}
        <Grid size={12}>
          <Skeleton animation="wave" variant="rounded" height={96} />
        </Grid>
        <Grid size={12}>
          <Skeleton animation="wave" variant="rounded" height={220} />
        </Grid>
        <Grid size={12}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ pt: 1 }}>
            <Skeleton animation="wave" variant="rounded" width={120} height={42} />
            <Skeleton animation="wave" variant="rounded" width={160} height={42} />
          </Stack>
        </Grid>
      </Grid>
    );
  }

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />
      <Formik
        initialValues={initialValues}
        enableReinitialize={true}
        validationSchema={Yup.object().shape({
          provider: Yup.string()
            .required(t('validation.aiSetting.requiredProvider')),
          model: Yup.string()
            .min(2, t('validation.aiSetting.minModel'))
            .max(100, t('validation.aiSetting.maxModel'))
            .required(t('validation.aiSetting.requiredModel')),
          baseUrl: Yup.string()
            .max(255, t('validation.aiSetting.maxBaseUrl'))
            .nullable(),
          apiKey: Yup.string()
            .max(500, t('validation.aiSetting.maxApiKey'))
            .nullable(),
          temperature: Yup.number()
            .typeError(t('validation.aiSetting.requiredTemperature'))
            .min(0.0, t('validation.aiSetting.minTemperature'))
            .max(2.0, t('validation.aiSetting.maxTemperature'))
            .required(t('validation.aiSetting.requiredTemperature')),
          maxTokens: Yup.number()
            .typeError(t('validation.aiSetting.requiredMaxTokens'))
            .min(50, t('validation.aiSetting.minMaxTokens'))
            .max(250000, t('validation.aiSetting.maxMaxTokens', { maxMaxTokens: 250000 }))
            .required(t('validation.aiSetting.requiredMaxTokens')),
          timeoutSeconds: Yup.number()
            .typeError(t('validation.aiSetting.requiredTimeoutSeconds'))
            .min(5, t('validation.aiSetting.minTimeoutSeconds'))
            .max(6000, t('validation.aiSetting.maxTimeoutSeconds', { maxTimeoutSeconds: 6000 }))
            .required(t('validation.aiSetting.requiredTimeoutSeconds')),
          cacheDurationMinutes: Yup.number()
            .typeError(t('validation.aiSetting.requiredCacheDurationMinutes'))
            .min(1, t('validation.aiSetting.minCacheDurationMinutes'))
            .max(10080, t('validation.aiSetting.maxCacheDurationMinutes', { maxCacheDurationMinutes: 10080 }))
            .required(t('validation.aiSetting.requiredCacheDurationMinutes')),
        })}
        onSubmit={async (values, { setStatus, setSubmitting }) => {
          try {
            handleSaveSettings(values, setSubmitting);
            setStatus({ success: true });
          } catch (err) {
            console.error(err);
            setStatus({ success: false });
            setSubmitting(false);
          }
        }}
      >
        {({ errors, handleBlur, handleChange, setFieldValue, handleSubmit, isSubmitting, touched, values }) => (
          <form noValidate onSubmit={handleSubmit}>
            <Grid container spacing={3} sx={{ justifyContent: 'flex-start' }}>
              {/* Master Switch */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: (theme) =>
                      values.isEnabled
                        ? theme.palette.mode === 'dark'
                          ? alpha(theme.palette.primary.main, 0.4)
                          : 'primary.light'
                        : 'divider',
                    bgcolor: (theme) =>
                      values.isEnabled
                        ? theme.palette.mode === 'dark'
                          ? alpha(theme.palette.primary.main, 0.12)
                          : alpha(theme.palette.primary.main, 0.05)
                        : theme.palette.mode === 'dark'
                          ? 'rgba(255, 255, 255, 0.03)'
                          : 'grey.50',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    transition: 'all 0.2s ease-in-out',
                  }}
                >
                  <Box>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                      {t('fields.aiSetting.masterSwitchTitle')}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {t('fields.aiSetting.masterSwitchDesc')}
                    </Typography>
                  </Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={values.isEnabled}
                        onChange={(e) => setFieldValue('isEnabled', e.target.checked)}
                        color="primary"
                      />
                    }
                    label={values.isEnabled ? t('fields.aiSetting.enabled') : t('fields.aiSetting.disabled')}
                    sx={{ m: 0 }}
                  />
                </Box>
              </Grid>

              {/* Provider Selection */}
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="provider">{t('fields.aiSetting.provider')}</InputLabel>
                  <FormControl fullWidth error={Boolean(touched.provider && errors.provider)}>
                    <Select
                      id="provider"
                      name="provider"
                      value={values.provider}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    >
                      <MenuItem value="Anthropic">Anthropic (Claude)</MenuItem>
                      <MenuItem value="OpenAI">OpenAI / Compatible</MenuItem>
                      <MenuItem value="Ollama">Ollama (Local)</MenuItem>
                      <MenuItem value="Mock">Mock (Offline Testing)</MenuItem>
                    </Select>
                  </FormControl>
                  {touched.provider && errors.provider && (
                    <FormHelperText error>{errors.provider}</FormHelperText>
                  )}
                </Stack>
              </Grid>

              {/* Model Identifier */}
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="model">{t('fields.aiSetting.model')}</InputLabel>
                  <OutlinedInput
                    id="model"
                    name="model"
                    value={values.model}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="e.g. claude-fable-5, gpt-4o-mini, llama3.2"
                    fullWidth
                    inputProps={{
                      dir: 'ltr',
                      style: { direction: 'ltr', textAlign: 'left' },
                    }}
                    sx={{
                      direction: 'ltr',
                      '& input': {
                        direction: 'ltr',
                        textAlign: 'left',
                      },
                    }}
                    error={Boolean(touched.model && errors.model)}
                  />
                  {touched.model && errors.model && (
                    <FormHelperText error>{errors.model}</FormHelperText>
                  )}
                </Stack>
              </Grid>

              {/* Base URL (Explicitly LTR) */}
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="baseUrl">{t('fields.aiSetting.baseUrl')}</InputLabel>
                  <OutlinedInput
                    id="baseUrl"
                    name="baseUrl"
                    value={values.baseUrl}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="https://9router.eshraqism.com/v1"
                    fullWidth
                    error={Boolean(touched.baseUrl && errors.baseUrl)}
                    inputProps={{
                      dir: 'ltr',
                      style: { direction: 'ltr', textAlign: 'left' },
                    }}
                    sx={{
                      direction: 'ltr',
                      '& input': {
                        direction: 'ltr',
                        textAlign: 'left',
                      },
                    }}
                  />
                  {touched.baseUrl && errors.baseUrl ? (
                    <FormHelperText error>{errors.baseUrl}</FormHelperText>
                  ) : (
                    <FormHelperText color="text.secondary">
                      {t('fields.aiSetting.baseUrlHelper')}
                    </FormHelperText>
                  )}
                </Stack>
              </Grid>

              {/* API Key */}
              <Grid size={{ xs: 12, sm: 12, md: 6, lg: 6, xl: 6 }}>
                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <InputLabel htmlFor="apiKey">{t('fields.aiSetting.apiKey')}</InputLabel>
                    {values.hasApiKey && (
                      <Chip
                        size="small"
                        color="success"
                        variant="outlined"
                        icon={<CheckCircle fontSize="small" />}
                        label={t('fields.aiSetting.apiKeyConfigured')}
                      />
                    )}
                  </Box>
                  <OutlinedInput
                    id="apiKey"
                    name="apiKey"
                    type={showApiKey ? 'text' : 'password'}
                    value={values.apiKey}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    error={Boolean(touched.apiKey && errors.apiKey)}
                    placeholder={
                      values.hasApiKey
                        ? t('fields.aiSetting.apiKeyLeaveBlankPlaceholder')
                        : t('fields.aiSetting.apiKeyPlaceholder')
                    }
                    fullWidth
                    inputProps={{
                      dir: 'ltr',
                      style: { direction: 'ltr', textAlign: 'left' },
                    }}
                    sx={{
                      direction: 'ltr',
                      '& input': {
                        direction: 'ltr',
                        textAlign: 'left',
                      },
                    }}
                    endAdornment={
                      <InputAdornment position="end">
                        <IconButton
                          aria-label="toggle api key visibility"
                          onClick={() => setShowApiKey((prev) => !prev)}
                          edge="end"
                        >
                          {showApiKey ? <VisibilityOff /> : <Visibility />}
                        </IconButton>
                      </InputAdornment>
                    }
                  />
                  {touched.apiKey && errors.apiKey ? (
                    <FormHelperText error>{errors.apiKey}</FormHelperText>
                  ) : (
                    <FormHelperText color="text.secondary">
                      {t('fields.aiSetting.apiKeyHelper')}
                    </FormHelperText>
                  )}
                </Stack>
              </Grid>

              {/* Temperature */}
              <Grid size={{ xs: 12, sm: 4, md: 4, lg: 4, xl: 4 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="temperature">{t('fields.aiSetting.temperature')}</InputLabel>
                  <OutlinedInput
                    id="temperature"
                    name="temperature"
                    type="number"
                    inputProps={{ min: 0.0, max: 2.0, step: 0.05 }}
                    value={values.temperature}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    fullWidth
                    error={Boolean(touched.temperature && errors.temperature)}
                  />
                  {touched.temperature && errors.temperature ? (
                    <FormHelperText error>{errors.temperature}</FormHelperText>
                  ) : (
                    <FormHelperText color="text.secondary">
                      {t('fields.aiSetting.temperatureHelper')}
                    </FormHelperText>
                  )}
                </Stack>
              </Grid>

              {/* Max Tokens */}
              <Grid size={{ xs: 12, sm: 4, md: 4, lg: 4, xl: 4 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="maxTokens">{t('fields.aiSetting.maxTokens')}</InputLabel>
                  <OutlinedInput
                    id="maxTokens"
                    name="maxTokens"
                    type="number"
                    inputProps={{ min: 50, max: 32000, step: 100 }}
                    value={values.maxTokens}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    fullWidth
                    error={Boolean(touched.maxTokens && errors.maxTokens)}
                  />
                  {touched.maxTokens && errors.maxTokens ? (
                    <FormHelperText error>{errors.maxTokens}</FormHelperText>
                  ) : (
                    <FormHelperText color="text.secondary">
                      {t('fields.aiSetting.maxTokensHelper')}
                    </FormHelperText>
                  )}
                </Stack>
              </Grid>

              {/* Timeout Seconds */}
              <Grid size={{ xs: 12, sm: 4, md: 4, lg: 4, xl: 4 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="timeoutSeconds">{t('fields.aiSetting.timeoutSeconds')}</InputLabel>
                  <OutlinedInput
                    id="timeoutSeconds"
                    name="timeoutSeconds"
                    type="number"
                    inputProps={{ min: 5, max: 600, step: 5 }}
                    value={values.timeoutSeconds}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    fullWidth
                    error={Boolean(touched.timeoutSeconds && errors.timeoutSeconds)}
                  />
                  {touched.timeoutSeconds && errors.timeoutSeconds ? (
                    <FormHelperText error>{errors.timeoutSeconds}</FormHelperText>
                  ) : (
                    <FormHelperText color="text.secondary">
                      {t('fields.aiSetting.timeoutSecondsHelper')}
                    </FormHelperText>
                  )}
                </Stack>
              </Grid>

              {/* Cache Settings */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: (theme) =>
                      theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.02)'
                        : 'grey.50',
                  }}
                >
                  <Typography variant="subtitle1" sx={{ fontWeight: 600, mb: 1.5, color: 'text.primary' }}>
                    {t('fields.aiSetting.cachingSectionTitle')}
                  </Typography>
                  <Grid container spacing={2} sx={{ alignItems: 'center' }}>
                    <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                      <FormControlLabel
                        control={
                          <Switch
                            checked={values.enableResponseCache}
                            onChange={(e) => setFieldValue('enableResponseCache', e.target.checked)}
                            color="primary"
                          />
                        }
                        label={t('fields.aiSetting.enableResponseCache')}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 6, lg: 6, xl: 6 }}>
                      <Stack spacing={0.5}>
                        <InputLabel htmlFor="cacheDurationMinutes">
                          {t('fields.aiSetting.cacheDurationMinutes')}
                        </InputLabel>
                        <OutlinedInput
                          id="cacheDurationMinutes"
                          name="cacheDurationMinutes"
                          type="number"
                          disabled={!values.enableResponseCache}
                          inputProps={{ min: 1, max: 10080, step: 15 }}
                          value={values.cacheDurationMinutes}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          size="small"
                          fullWidth
                          error={Boolean(touched.cacheDurationMinutes && errors.cacheDurationMinutes)}
                        />
                        {touched.cacheDurationMinutes && errors.cacheDurationMinutes && (
                          <FormHelperText error>{errors.cacheDurationMinutes}</FormHelperText>
                        )}
                      </Stack>
                    </Grid>
                  </Grid>
                </Box>
              </Grid>

              {/* Image Generation AI Section */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <Box
                  sx={{
                    p: 2.5,
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: (theme) =>
                      theme.palette.mode === 'dark'
                        ? 'rgba(255, 255, 255, 0.02)'
                        : 'grey.50',
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: 'text.primary' }}>
                        {t('fields.aiSetting.imageSectionTitle')}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t('fields.aiSetting.imageSectionDesc')}
                      </Typography>
                    </Box>
                    <Button
                      disableElevation
                      disabled={testingImageConnection || isSubmitting}
                      size="small"
                      variant="outlined"
                      color="secondary"
                      startIcon={testingImageConnection ? <CircularProgress size={16} /> : <Bolt />}
                      onClick={() => handleTestImageConnection(values)}
                    >
                      {testingImageConnection ? t('buttons.testingConnection') : t('fields.aiSetting.testImageConnection')}
                    </Button>
                  </Box>

                  <Grid container spacing={2.5}>
                    {/* Image Provider */}
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="imageProvider">{t('fields.aiSetting.imageProvider')}</InputLabel>
                        <FormControl fullWidth>
                          <Select
                            id="imageProvider"
                            name="imageProvider"
                            value={values.imageProvider}
                            onChange={(e) => {
                              const nextProvider = e.target.value;
                              setFieldValue('imageProvider', nextProvider);
                              if (nextProvider === 'Gemini' && (!values.imageModel || values.imageModel === 'gpt-image-1')) {
                                setFieldValue('imageModel', 'gemini-2.5-flash-image');
                              } else if (nextProvider === 'OpenAI' && (!values.imageModel || values.imageModel.startsWith('gemini'))) {
                                setFieldValue('imageModel', 'gpt-image-1');
                              }
                            }}
                            onBlur={handleBlur}
                          >
                            <MenuItem value="Gemini">Google Gemini (Native Image)</MenuItem>
                            <MenuItem value="OpenAI">OpenAI (gpt-image-1)</MenuItem>
                            <MenuItem value="OpenAICompatible">OpenAI-Compatible / OpenRouter</MenuItem>
                            <MenuItem value="Mock">Mock (Offline Preview)</MenuItem>
                          </Select>
                        </FormControl>
                      </Stack>
                    </Grid>

                    {/* Image Model */}
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="imageModel">{t('fields.aiSetting.imageModel')}</InputLabel>
                        <OutlinedInput
                          id="imageModel"
                          name="imageModel"
                          value={values.imageModel}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="e.g. gemini-2.5-flash-image, gpt-image-1"
                          fullWidth
                          inputProps={{
                            dir: 'ltr',
                            style: { direction: 'ltr', textAlign: 'left' },
                          }}
                          sx={{
                            direction: 'ltr',
                            '& input': { direction: 'ltr', textAlign: 'left' },
                          }}
                        />
                      </Stack>
                    </Grid>

                    {/* Image Timeout */}
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="imageTimeoutSeconds">{t('fields.aiSetting.imageTimeoutSeconds')}</InputLabel>
                        <OutlinedInput
                          id="imageTimeoutSeconds"
                          name="imageTimeoutSeconds"
                          type="number"
                          inputProps={{ min: 10, max: 600, step: 5 }}
                          value={values.imageTimeoutSeconds}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          fullWidth
                        />
                      </Stack>
                    </Grid>

                    {/* Image Base URL */}
                    <Grid size={{ xs: 12, sm: 12, md: 6 }}>
                      <Stack spacing={1}>
                        <InputLabel htmlFor="imageBaseUrl">{t('fields.aiSetting.imageBaseUrl')}</InputLabel>
                        <OutlinedInput
                          id="imageBaseUrl"
                          name="imageBaseUrl"
                          value={values.imageBaseUrl}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder="https://generativelanguage.googleapis.com/v1beta"
                          fullWidth
                          inputProps={{
                            dir: 'ltr',
                            style: { direction: 'ltr', textAlign: 'left' },
                          }}
                          sx={{
                            direction: 'ltr',
                            '& input': { direction: 'ltr', textAlign: 'left' },
                          }}
                        />
                        <FormHelperText color="text.secondary">
                          {t('fields.aiSetting.imageBaseUrlHelper')}
                        </FormHelperText>
                      </Stack>
                    </Grid>

                    {/* Image API Key */}
                    <Grid size={{ xs: 12, sm: 12, md: 6 }}>
                      <Stack spacing={1}>
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                          <InputLabel htmlFor="imageApiKey">{t('fields.aiSetting.imageApiKey')}</InputLabel>
                          {values.hasImageApiKey && (
                            <Chip
                              size="small"
                              color="success"
                              variant="outlined"
                              icon={<CheckCircle fontSize="small" />}
                              label={t('fields.aiSetting.apiKeyConfigured')}
                            />
                          )}
                        </Box>
                        <OutlinedInput
                          id="imageApiKey"
                          name="imageApiKey"
                          type={showImageApiKey ? 'text' : 'password'}
                          value={values.imageApiKey}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          placeholder={
                            values.hasImageApiKey
                              ? t('fields.aiSetting.apiKeyLeaveBlankPlaceholder')
                              : t('fields.aiSetting.imageApiKeyPlaceholder')
                          }
                          fullWidth
                          inputProps={{
                            dir: 'ltr',
                            style: { direction: 'ltr', textAlign: 'left' },
                          }}
                          sx={{
                            direction: 'ltr',
                            '& input': { direction: 'ltr', textAlign: 'left' },
                          }}
                          endAdornment={
                            <InputAdornment position="end">
                              <IconButton
                                aria-label="toggle image api key visibility"
                                onClick={() => setShowImageApiKey((prev) => !prev)}
                                edge="end"
                              >
                                {showImageApiKey ? <VisibilityOff /> : <Visibility />}
                              </IconButton>
                            </InputAdornment>
                          }
                        />
                        <FormHelperText color="text.secondary">
                          {t('fields.aiSetting.imageApiKeyHelper')}
                        </FormHelperText>
                      </Stack>
                    </Grid>

                    {imageTestResult && (
                      <Grid size={12}>
                        <Alert
                          severity={imageTestResult.success ? 'success' : 'error'}
                          icon={imageTestResult.success ? <CheckCircle /> : <Error />}
                          onClose={() => setImageTestResult(null)}
                        >
                          {imageTestResult.message}
                        </Alert>
                      </Grid>
                    )}
                  </Grid>
                </Box>
              </Grid>

              {/* Test Connection Output Alert */}
              {testResult && (
                <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                  <Alert
                    severity={testResult.success ? 'success' : 'error'}
                    icon={testResult.success ? <CheckCircle /> : <Error />}
                    onClose={() => setTestResult(null)}
                  >
                    {testResult.message}
                  </Alert>
                </Grid>
              )}

              {/* Form Action Buttons */}
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ pt: 1 }}>
                  <AnimateButton>
                    <Button
                      disableElevation
                      disabled={isSubmitting}
                      size="large"
                      type="submit"
                      variant="contained"
                      color="primary"
                      startIcon={<Save />}
                    >
                      {t('buttons.save')}
                    </Button>
                  </AnimateButton>

                  <Button
                    disableElevation
                    disabled={testingConnection || isSubmitting}
                    size="large"
                    variant="outlined"
                    color="secondary"
                    startIcon={testingConnection ? <CircularProgress size={18} /> : <Bolt />}
                    onClick={() => handleTestConnection(values)}
                  >
                    {testingConnection ? t('buttons.testingConnection') : t('buttons.testConnection')}
                  </Button>
                </Stack>
              </Grid>
            </Grid>
          </form>
        )}
      </Formik>
    </>
  );
};

export default AiSetting;
