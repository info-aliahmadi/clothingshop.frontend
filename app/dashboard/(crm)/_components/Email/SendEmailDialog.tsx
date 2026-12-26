'use client';

import { useEffect, useState } from 'react';
import {
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormHelperText,
  Grid,
  IconButton,
  InputLabel,
  OutlinedInput,
  Stack
} from '@mui/material';
import Dialog from '@dashboard/_components/ResponsiveDialog';
import CloseIcon from '@mui/icons-material/Close';
import { Save, Send } from '@mui/icons-material';
import * as Yup from 'yup';
import { Formik, FormikErrors } from 'formik';
import { useTranslations } from 'next-intl';
import { useSession } from 'next-auth/react';
import AnimateButton from '@dashboard/_components/@extended/AnimateButton';
import Notify from '@dashboard/_components/@extended/Notify';
import setServerErrors from '@root/utils/setServerErrors';
import EmailOutboxService from '@dashboard/(crm)/_service/EmailOutboxService';
import SelectEmailAddress from '@dashboard/(crm)/_components/Email/SelectEmailAddress';
import Editor from '@root/app/dashboard/_components/Editor/Editor';
import FileUpload from '@dashboard/_components/FileUpload/FileUpload';
import EmailOutboxModel from '../../_types/EmailOutboxModel';

type SendEmailDialogProps = {
  open: boolean;
  setOpen: (open: boolean) => void;
  /** Prefill recipients when opening from a user/row */
  toAddresses?: string[];
  subject?: string;
};

export default function SendEmailDialog({
  open,
  setOpen,
  toAddresses = [],
  subject = ''
}: SendEmailDialogProps) {
  const t = useTranslations('');
  const { data: session } = useSession();
  const jwt = session?.accessToken;
  const service = new EmailOutboxService(jwt ?? '');
  const [fieldsName, validation, buttonName] = [
    'fields.email.emailOutbox.',
    'validation.email.',
    'buttons.email.emailOutbox.'
  ];
  const [notify, setNotify] = useState<NotifyProps>({ open: false });
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    if (open) setFormKey((k) => k + 1);
  }, [open, toAddresses.join(','), subject]);

  const onClose = () => setOpen(false);

  const handleSubmit = async (
    emailOutbox: EmailOutboxModel,
    resetForm: () => void,
    setErrors: (errors: FormikErrors<EmailOutboxModel>) => void,
    setSubmitting: (open: boolean) => void
  ) => {
    const request = !emailOutbox.isDraft
      ? service.sendEmailOutbox(emailOutbox)
      : service.saveDraftEmailOutbox(emailOutbox);

    request
      .then((result) => {
        if (result.succeeded) {
          resetForm();
          setNotify({ open: true });
          if (!emailOutbox.isDraft) onClose();
        } else {
          setNotify({ open: true, type: 'error', description: result.message });
        }
      })
      .catch((error) => {
        setErrors(setServerErrors(error));
        setNotify({ open: true, type: 'error', description: error });
      })
      .finally(() => {
        setSubmitting(false);
      });
  };

  const initialValues: EmailOutboxModel = {
    id: 0,
    subject: subject ?? '',
    content: '',
    isDraft: false,
    toAddress: toAddresses.filter(Boolean),
    attachments: [],
    fromAddress: []
  };

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />
      <Dialog
        open={open}
        fullWidth
        maxWidth="md"
        onClose={onClose}
        scroll="paper"
        sx={{
          '& .MuiDialog-paper': {
            maxHeight: { xs: '100%', sm: '90vh' },
            height: { xs: '100%', sm: '90vh' },
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }
        }}
      >
        <Formik
          key={formKey}
          initialValues={initialValues}
          enableReinitialize
          validationSchema={Yup.object().shape({
            subject: Yup.string().max(250).required(t(validation + 'requiredSubject')),
            toAddress: Yup.array()
              .min(1, t(validation + 'requiredtoAddress'))
              .required(t(validation + 'requiredtoAddress'))
          })}
          onSubmit={(values, { setErrors, setStatus, setSubmitting, resetForm }) => {
            try {
              setSubmitting(true);
              handleSubmit(values, resetForm, setErrors, setSubmitting);
            } catch (err) {
              console.error(err);
              setStatus({ success: false });
              setSubmitting(false);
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
            values
          }) => (
            <form
              noValidate
              onSubmit={handleSubmit}
              style={{
                display: 'flex',
                flexDirection: 'column',
                flex: 1,
                minHeight: 0,
                overflow: 'hidden'
              }}
            >
              <DialogTitle
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  pr: 1,
                  flexShrink: 0
                }}
              >
                {t('pages.cards.sendEmail')}
                <IconButton aria-label="close" onClick={onClose} edge="end">
                  <CloseIcon />
                </IconButton>
              </DialogTitle>
              <DialogContent
                dividers
                sx={{
                  flex: '1 1 auto',
                  minHeight: 0,
                  overflowY: 'auto',
                  // Avoid MUI default first-child padding that fights dividers layout
                  pt: 2
                }}
              >
                <Grid container spacing={2}>
                  <Grid size={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="toAddress">{t(fieldsName + 'toAddress')}</InputLabel>
                      <SelectEmailAddress
                        id="toAddress"
                        name="toAddress"
                        label={t(fieldsName + 'toAddress')}
                        setFieldValue={setFieldValue}
                        defaultValues={values?.toAddress || []}
                        error={Boolean(touched.toAddress && errors.toAddress)}
                      />
                      {touched.toAddress && errors.toAddress && (
                        <FormHelperText error id="helper-text-toAddress">
                          {errors.toAddress}
                        </FormHelperText>
                      )}
                    </Stack>
                  </Grid>
                  <Grid size={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="subject">{t(fieldsName + 'subject')}</InputLabel>
                      <OutlinedInput
                        id="subject"
                        name="subject"
                        type="text"
                        value={values?.subject || ''}
                        onBlur={handleBlur}
                        onChange={handleChange}
                        placeholder={t(fieldsName + 'subject')}
                        fullWidth
                        error={Boolean(touched.subject && errors.subject)}
                      />
                      {touched.subject && errors.subject && (
                        <FormHelperText error id="helper-text-subject">
                          {errors.subject}
                        </FormHelperText>
                      )}
                    </Stack>
                  </Grid>
                  <Grid size={12}>
                    <Stack spacing={1}>
                      <Editor
                        id="content"
                        name="content"
                        value={values?.content || ''}
                        setFieldValue={setFieldValue}
                      />
                      {touched.content && errors.content && (
                        <FormHelperText error id="content">
                          {errors.content}
                        </FormHelperText>
                      )}
                    </Stack>
                  </Grid>
                  <Grid size={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="attachments">{t(fieldsName + 'attachments')}</InputLabel>
                      <FileUpload
                        id="attachments"
                        name="attachments"
                        setFieldValue={setFieldValue}
                        value={values?.attachments || []}
                        allowMultiple={true}
                        filePosterMaxHeight={120}
                      />
                    </Stack>
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions sx={{ p: '1.25rem', gap: 1, flexWrap: 'wrap', flexShrink: 0 }}>
                <Button onClick={onClose} color="secondary" variant="outlined">
                  {t('buttons.back')}
                </Button>
                <AnimateButton>
                  <Button
                    disabled={isSubmitting}
                    type="submit"
                    variant="contained"
                    color="warning"
                    onClick={() => setFieldValue('isDraft', true)}
                    startIcon={<Save />}
                  >
                    {t(buttonName + 'draft')}
                  </Button>
                </AnimateButton>
                <AnimateButton>
                  <Button
                    disabled={isSubmitting}
                    type="submit"
                    variant="contained"
                    color="primary"
                    onClick={() => setFieldValue('isDraft', false)}
                    startIcon={<Send />}
                  >
                    {t(buttonName + 'send')}
                  </Button>
                </AnimateButton>
              </DialogActions>
            </form>
          )}
        </Formik>
      </Dialog>
    </>
  );
}
