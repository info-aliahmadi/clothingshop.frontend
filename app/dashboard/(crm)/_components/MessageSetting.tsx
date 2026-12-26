
import { useEffect, useState } from 'react';

// material-ui
import { Button, FormControlLabel, Grid, InputLabel, Stack, Switch, TextField } from '@mui/material';

// third party
import { Formik } from 'formik';

// project import
import AnimateButton from '@dashboard/_components/@extended/AnimateButton';
import Save from '@mui/icons-material/Save';

// assets
import { useTranslations } from 'next-intl';
import Notify from '@dashboard/_components/@extended/Notify';
import { useSession } from 'next-auth/react';
import MessageSettingService from '../_service/MessageSettingService';
import SelectMultiUsers from '../../(auth)/_components/User/SelectMultiUsers';
import MessageSettingModel from '../_types/MessageSettingModel';

// ============================|| MESSAGE SETTINGS ||============================ //

const MessageSetting = () => {
  const t = useTranslations("");
  const { data: session, status } = useSession();
  const jwt = session?.accessToken;
  const [fieldsName, validation, buttonName] = ['fields.message.messageSettings.', 'validation.message.messageSettings', 'buttons.'];
  const [settings, setSettings] = useState<MessageSettingModel>();
  const [notify, setNotify] = useState<NotifyProps>({ open: false });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status !== 'authenticated' || !jwt) return;

    const settingsService = new MessageSettingService(jwt);
    setLoading(true);
    settingsService
      .getSettings()
      .then((result) => {
        if (result.succeeded && result.data) {
          setSettings(result.data);
        } else {
          setNotify({
            open: true,
            type: 'error',
            description: result.message || 'Failed to load settings',
          });
        }
      })
      .catch((error) => {
        setNotify({ open: true, type: 'error', description: error.message });
      })
      .finally(() => setLoading(false));
  }, [status, jwt]);

  const handleAddOrUpdateSettings = (setting: MessageSettingModel, setSubmitting: (v: boolean) => void) => {
    if (!jwt) return;
    const settingsService = new MessageSettingService(jwt);
    settingsService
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

  type FormValues = MessageSettingModel & {
    notificationEmailsText: string;
    notificationPhonesText: string;
  };

  const initialValues: FormValues = {
    recipientIdsForContactMessage: settings?.recipientIdsForContactMessage ?? [],
    recipientIdsForRequestMessage: settings?.recipientIdsForRequestMessage ?? [],
    enableEmailNotification: settings?.enableEmailNotification ?? false,
    notifyOnPaidOrder: settings?.notifyOnPaidOrder ?? false,
    notifyOnNewCustomer: settings?.notifyOnNewCustomer ?? false,
    notifyOnNewEmail: settings?.notifyOnNewEmail ?? false,
    notificationEmails: settings?.notificationEmails ?? [],
    notificationEmailsText: (settings?.notificationEmails ?? []).join('\n'),
    enableSmsNotification: settings?.enableSmsNotification ?? false,
    notifySmsOnPaidOrder: settings?.notifySmsOnPaidOrder ?? false,
    notifySmsOnNewCustomer: settings?.notifySmsOnNewCustomer ?? false,
    notifySmsOnNewEmail: settings?.notifySmsOnNewEmail ?? false,
    notificationPhones: settings?.notificationPhones ?? [],
    notificationPhonesText: (settings?.notificationPhones ?? []).join('\n'),
    enablePushNotification: settings?.enablePushNotification ?? false,
  };

  if (loading || status === 'loading') {
    return null;
  }

  return (
    <>
      <Notify notify={notify} setNotify={setNotify}></Notify>
      <Formik
        initialValues={initialValues}
        enableReinitialize={true}
        onSubmit={async (values, { setStatus, setSubmitting }) => {
          try {
            setSubmitting(true);
            const emails = String(values.notificationEmailsText ?? '')
              .split(/[\n,;]+/)
              .map((e) => e.trim())
              .filter(Boolean);
            const phones = String(values.notificationPhonesText ?? '')
              .split(/[\n,;]+/)
              .map((p) => p.trim())
              .filter(Boolean);
            handleAddOrUpdateSettings(
              {
                recipientIdsForContactMessage: values.recipientIdsForContactMessage,
                recipientIdsForRequestMessage: values.recipientIdsForRequestMessage,
                enableEmailNotification: values.enableEmailNotification,
                notifyOnPaidOrder: values.notifyOnPaidOrder,
                notifyOnNewCustomer: values.notifyOnNewCustomer,
                notifyOnNewEmail: values.notifyOnNewEmail,
                notificationEmails: emails,
                enableSmsNotification: values.enableSmsNotification,
                notifySmsOnPaidOrder: values.notifySmsOnPaidOrder,
                notifySmsOnNewCustomer: values.notifySmsOnNewCustomer,
                notifySmsOnNewEmail: values.notifySmsOnNewEmail,
                notificationPhones: phones,
                enablePushNotification: values.enablePushNotification,
              },
              setSubmitting,
            );
            setStatus({ success: true });
          } catch (err) {
            setStatus({ success: false });
          }
        }}
      >
        {({ setFieldValue, handleChange, handleSubmit, isSubmitting, values }) => (
          <form noValidate onSubmit={handleSubmit}>
            <Grid container spacing={3} sx={{ justifyContent: "flex-start" }}>
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="recipientIdsForContactMessage">{t(fieldsName + 'recipientIdsForContactMessage')}</InputLabel>
                  <SelectMultiUsers
                    id="recipientIdsForContactMessage"
                    setFieldValue={setFieldValue}
                    defaultValues={values?.recipientIdsForContactMessage || []}
                    error={false}
                  />
                </Stack>
              </Grid>
              <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12}}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="recipientIdsForRequestMessage">{t(fieldsName + 'recipientIdsForRequestMessage')}</InputLabel>
                  <SelectMultiUsers
                    id="recipientIdsForRequestMessage"
                    setFieldValue={setFieldValue}
                    defaultValues={values?.recipientIdsForRequestMessage || []}
                    error={false}
                  />
                </Stack>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Stack spacing={1}>
                  <InputLabel>{t(fieldsName + 'emailEvents')}</InputLabel>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!values.enableEmailNotification}
                        onChange={(e) => setFieldValue('enableEmailNotification', e.target.checked)}
                      />
                    }
                    label={t(fieldsName + 'enableEmailNotification')}
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!values.notifyOnPaidOrder}
                        onChange={(e) => setFieldValue('notifyOnPaidOrder', e.target.checked)}
                      />
                    }
                    label={t(fieldsName + 'notifyOnPaidOrder')}
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!values.notifyOnNewCustomer}
                        onChange={(e) => setFieldValue('notifyOnNewCustomer', e.target.checked)}
                      />
                    }
                    label={t(fieldsName + 'notifyOnNewCustomer')}
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!values.notifyOnNewEmail}
                        onChange={(e) => setFieldValue('notifyOnNewEmail', e.target.checked)}
                      />
                    }
                    label={t(fieldsName + 'notifyOnNewEmail')}
                  />
                </Stack>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="notificationEmailsText">{t(fieldsName + 'notificationEmails')}</InputLabel>
                  <TextField
                    id="notificationEmailsText"
                    name="notificationEmailsText"
                    multiline
                    minRows={3}
                    fullWidth
                    placeholder={t(fieldsName + 'notificationEmailsPlaceholder')}
                    value={values.notificationEmailsText}
                    onChange={handleChange}
                    onKeyDown={(e) => {
                      // Keep Enter as newline inside the textarea (don't submit the form)
                      if (e.key === 'Enter') {
                        e.stopPropagation();
                      }
                    }}
                    helperText={t(fieldsName + 'notificationEmailsHelp')}
                  />
                </Stack>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Stack spacing={1}>
                  <InputLabel>{t(fieldsName + 'smsEvents')}</InputLabel>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!values.enableSmsNotification}
                        onChange={(e) => setFieldValue('enableSmsNotification', e.target.checked)}
                      />
                    }
                    label={t(fieldsName + 'enableSmsNotification')}
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!values.notifySmsOnPaidOrder}
                        onChange={(e) => setFieldValue('notifySmsOnPaidOrder', e.target.checked)}
                      />
                    }
                    label={t(fieldsName + 'notifySmsOnPaidOrder')}
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!values.notifySmsOnNewCustomer}
                        onChange={(e) => setFieldValue('notifySmsOnNewCustomer', e.target.checked)}
                      />
                    }
                    label={t(fieldsName + 'notifySmsOnNewCustomer')}
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!values.notifySmsOnNewEmail}
                        onChange={(e) => setFieldValue('notifySmsOnNewEmail', e.target.checked)}
                      />
                    }
                    label={t(fieldsName + 'notifySmsOnNewEmail')}
                  />
                </Stack>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Stack spacing={1}>
                  <InputLabel htmlFor="notificationPhonesText">{t(fieldsName + 'notificationPhones')}</InputLabel>
                  <TextField
                    id="notificationPhonesText"
                    name="notificationPhonesText"
                    multiline
                    minRows={3}
                    fullWidth
                    placeholder={t(fieldsName + 'notificationPhonesPlaceholder')}
                    value={values.notificationPhonesText}
                    onChange={handleChange}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.stopPropagation();
                      }
                    }}
                    helperText={t(fieldsName + 'notificationPhonesHelp')}
                  />
                </Stack>
              </Grid>

              <Grid size={{ xs: 12 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={!!values.enablePushNotification}
                      onChange={(e) => setFieldValue('enablePushNotification', e.target.checked)}
                    />
                  }
                  label={t(fieldsName + 'enablePushNotification')}
                />
              </Grid>

              <Grid container spacing={3} direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
                <Grid size={12}>
                  <Stack direction="row" spacing={2}>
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
            </Grid>
          </form>
        )}
      </Formik>
    </>
  );
};

export default MessageSetting;
