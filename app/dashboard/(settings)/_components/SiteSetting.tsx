'use client';
import { useEffect, useState } from 'react';

// material-ui
import { Box, Button, FormHelperText, Grid, InputLabel, OutlinedInput, Skeleton, Stack, TextareaAutosize } from '@mui/material';

// third party
import * as Yup from 'yup';
import { Formik } from 'formik';

// project import
import AnimateButton from '@dashboard/_components/@extended/AnimateButton';
import Save from '@mui/icons-material/Save';

// assets
import { useTranslations } from 'next-intl';
import Notify from '@dashboard/_components/@extended/Notify';
import SiteSettingsService from '../../(cms)/_service/SiteSettingsService';
import { useSession } from 'next-auth/react';
import SiteSettingsModel from '../../(cms)/_types/SiteSetting/SiteSettingsModel';
// ============================|| FIREBASE - REGISTER ||============================ //

const SiteSetting = () => {
  const t = useTranslations("");
  const { data: session, status } = useSession();
  const jwt = session?.accessToken;

  const [fieldsName, validation, buttonName] = ['fields.siteSetting.', 'validation.siteSetting.', 'buttons.'];
  const [settings, setSettings] = useState<SiteSettingsModel>();
  const [notify, setNotify] = useState<NotifyProps>({ open: false });
  const [loading, setLoading] = useState<boolean>(true);

  const loadSettings = () => {
    if (!jwt) return;
    const service = new SiteSettingsService(jwt);
    setLoading(true);
    service
      .getSettings()
      .then((result) => {
        if (result.succeeded && result.data) {
          setSettings(result.data);
        }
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

  const handleAddOrUpdateSettings = (setting: SiteSettingsModel, setSubmitting: (isSubmitting: boolean) => void) => {
    if (!jwt) return;
    const service = new SiteSettingsService(jwt);
    service
      .addOrUpdateSettings(setting)
      .then((result) => {
        if (result.succeeded) {
          setSettings(result.data);
          setNotify({ open: true });
        } else {
          setNotify({ open: true, type: 'error', description: result.message || 'Failed to save settings' });
        }
      })
      .catch((error) => {
        setNotify({ open: true, type: 'error', description: error.message });
      })
      .finally(() => {
        setSubmitting(false);
      });
  };
  const initialValues: SiteSettingsModel = {
    siteTitle: settings?.siteTitle ?? '',
    siteDescription: settings?.siteDescription ?? '',
    siteKeywords: settings?.siteKeywords ?? '',
    headerHtml: settings?.headerHtml ?? '',
    footerHtml: settings?.footerHtml ?? '',
    numberOfPostsPerList: settings?.numberOfPostsPerList ?? 0
  }

  if (loading || status === 'loading') {
    const fieldHeights = [48, 84, 96, 115, 115];
    return (
      <Stack spacing={2.5}>
        {fieldHeights.map((height, i) => (
          <Stack key={i} spacing={0.75}>
            <Skeleton animation="wave" variant="text" width={150} height={18} />
            <Skeleton animation="wave" variant="rounded" height={height} />
          </Stack>
        ))}
        <Box sx={{ width: { xs: '100%', md: '33%' } }}>
          <Stack spacing={0.75}>
            <Skeleton animation="wave" variant="text" width={150} height={18} />
            <Skeleton animation="wave" variant="rounded" height={48} />
          </Stack>
        </Box>
        <Skeleton animation="wave" variant="rounded" width={130} height={42} />
      </Stack>
    );
  }

  return (
    <>
      <Notify notify={notify} setNotify={setNotify}></Notify>
      <Formik
        initialValues={initialValues}
        enableReinitialize={true}
        validationSchema={Yup.object().shape({
          siteTitle: Yup.string()
            .max(255)
            .required(t(validation + 'requiredSiteTitle'))
        })}
        onSubmit={async (values, { setErrors, setStatus, setSubmitting }) => {
          try {
            handleAddOrUpdateSettings(values, setSubmitting);
            setStatus({ success: true });
          } catch (err) {
            console.error(err);
            setStatus({ success: false });
          }
        }}
      >
        {({ errors, handleBlur, handleChange, setFieldValue, handleSubmit, isSubmitting, touched, values }) => (
          <form noValidate onSubmit={handleSubmit}>
            <Grid container spacing={3} sx={{ justifyContent: "flex-start" }} >
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="siteTitle">{t(fieldsName + 'siteTitle')}</InputLabel>
                  <OutlinedInput
                    id="siteTitle"
                    type="name"
                    value={values?.siteTitle || ''}
                    name="siteTitle"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    placeholder={t(fieldsName + 'siteTitle')}
                    fullWidth
                    error={Boolean(touched.siteTitle && errors.siteTitle)}
                  />
                  {touched.siteTitle && errors.siteTitle && (
                    <FormHelperText error id="helper-text-siteTitle">
                      {errors.siteTitle}
                    </FormHelperText>
                  )}
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="siteDescription">{t(fieldsName + 'siteDescription')}</InputLabel>
                  <TextareaAutosize
                    style={{
                      backgroundColor: 'inherit',
                      color: 'inherit',
                      fontFamily: 'inherit',
                      fontSize: 'inherit',
                      borderRadius: '3px'
                    }}
                    aria-errormessage={errors.siteDescription}
                    id="siteDescription"
                    value={values?.siteDescription || ''}
                    name="siteDescription"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    placeholder={t(fieldsName + 'siteDescription')}
                    aria-multiline={true}
                    minRows={3}
                  />
                  {touched.siteDescription && errors.siteDescription && (
                    <FormHelperText error id="helper-text-siteDescription">
                      {errors.siteDescription}
                    </FormHelperText>
                  )}
                </Stack>
              </Grid>

              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="siteKeywords">{t(fieldsName + 'siteKeywords')}</InputLabel>
                  <TextareaAutosize
                    style={{
                      backgroundColor: 'inherit',
                      color: 'inherit',
                      fontFamily: 'inherit',
                      fontSize: 'inherit',
                      borderRadius: '3px'
                    }}
                    aria-errormessage={errors.siteKeywords}
                    id="siteKeywords"
                    value={values?.siteKeywords || ''}
                    name="siteKeywords"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    placeholder={t(fieldsName + 'siteKeywords')}
                    aria-multiline={true}
                    minRows={4}
                  />
                  {touched.siteKeywords && errors.siteDescription && (
                    <FormHelperText error id="helper-text-siteKeywords">
                      {errors.siteKeywords}
                    </FormHelperText>
                  )}
                </Stack>
              </Grid>

              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="headerHtml">{t(fieldsName + 'headerHtml')}</InputLabel>
                  <TextareaAutosize
                    style={{
                      backgroundColor: 'inherit',
                      color: 'inherit',
                      fontFamily: 'inherit',
                      fontSize: 'inherit',
                      borderRadius: '3px'
                    }}
                    aria-errormessage={errors.headerHtml}
                    id="headerHtml"
                    value={values?.headerHtml || ''}
                    name="headerHtml"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    placeholder={t(fieldsName + 'headerHtml')}
                    aria-multiline={true}
                    minRows={5}
                  />
                  {touched.headerHtml && errors.headerHtml && (
                    <FormHelperText error id="helper-text-headerHtml">
                      {errors.headerHtml}
                    </FormHelperText>
                  )}
                </Stack>
              </Grid>

              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="footerHtml">{t(fieldsName + 'footerHtml')}</InputLabel>
                  <TextareaAutosize
                    style={{
                      backgroundColor: 'inherit',
                      color: 'inherit',
                      fontFamily: 'inherit',
                      fontSize: 'inherit',
                      borderRadius: '3px'
                    }}
                    id="footerHtml"
                    defaultValue={values?.footerHtml || ''}
                    name="footerHtml"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    placeholder={t(fieldsName + 'footerHtml')}
                    aria-multiline={true}
                    minRows={5}
                  />

                  {touched.footerHtml && errors.footerHtml && (
                    <FormHelperText error id="helper-text-footerHtml">
                      {errors.footerHtml}
                    </FormHelperText>
                  )}
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 4, lg: 4, xl: 4 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="numberOfPostsPerList">{t(fieldsName + 'numberOfPostsPerList')}</InputLabel>
                  <OutlinedInput
                    id="numberOfPostsPerList"
                    type="number"
                    value={values?.numberOfPostsPerList || ''}
                    name="numberOfPostsPerList"
                    onBlur={handleBlur}
                    onChange={handleChange}
                    placeholder={t(fieldsName + 'numberOfPostsPerList')}
                    fullWidth
                    error={Boolean(touched.numberOfPostsPerList && errors.numberOfPostsPerList)}
                  />
                  {touched.numberOfPostsPerList && errors.numberOfPostsPerList && (
                    <FormHelperText error id="helper-text-siteTitle">
                      {errors.numberOfPostsPerList}
                    </FormHelperText>
                  )}
                </Stack>
              </Grid>
              <Grid size={12}>
                  <Stack direction="row" spacing={2} sx={{ justifyContent: "space-between", alignItems: "center" }}>
                    <AnimateButton>
                      <Button
                        disableElevation
                        disabled={isSubmitting}
                        fullWidth
                        size="large"
                        type="submit"
                        variant="contained"
                        color="primary"
                        startIcon={<Save />}
                      >
                        {t(buttonName + 'save')}
                      </Button>
                    </AnimateButton>
                  </Stack>
              </Grid>
            </Grid>
          </form>
        )}
      </Formik>
    </>
  );
};

export default SiteSetting;
