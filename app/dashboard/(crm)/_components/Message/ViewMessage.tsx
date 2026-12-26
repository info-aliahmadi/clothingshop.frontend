import { Button, Chip, Grid, InputLabel, Link, OutlinedInput, Stack, Tooltip, Typography } from '@mui/material';
import { ArrowBack, Reply, EventNote, Person } from '@mui/icons-material';

import AnimateButton from '@dashboard/_components/@extended/AnimateButton';

import MainCard from '@dashboard/_components/MainCard';
import MessageTypeChip from './MessageTypeChip';
import CONFIG from '@root/config';
import moment from 'moment';
import { useLocale, useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import FileUpload from '@dashboard/_components/FileUpload/FileUpload';
import MessageModel from '../../_types/MessageModel';
import { Locale } from '@root/locales/Language';
import { DateTimeViewer } from '@root/utils/DateViewer';

function replySubject(subject?: string) {
  const value = subject?.trim() ?? '';
  if (!value) return 'Re: ';
  return /^re:/i.test(value) ? value : `Re: ${value}`;
}

function buildReplyUrl(message: MessageModel) {
  const subject = encodeURIComponent(replySubject(message?.subject));
  if (message?.fromUserId) {
    return `/dashboard/message/send/0/${message.fromUserId}?subject=${subject}`;
  }
  const email = encodeURIComponent(message?.email ?? '');
  return `/dashboard/email/send/${email}?subject=${subject}`;
}

export default function ViewMessage({ message, fromPage }: Readonly<{ message: MessageModel, fromPage: 'inbox' | 'outbox' }>) {
  const [fieldsName, buttonName] = ['fields.message.messageInbox.', 'buttons.message.messageInbox.'];
  const router = useRouter();
  const t = useTranslations("");
  let language =  useLocale() as Locale;
  return (
    <>
      {/* <Notify notify={notify} setNotify={setNotify}></Notify> */}

      <Grid container direction="row" sx={{ justifyContent: "center", alignItems: "flex-start" }} key={message.id}>
        <Grid container size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }} spacing={3} >
          <Grid size={12}>
            <MainCard>
              <Grid container spacing={3} direction="row" sx={{ justifyContent: "flex-start", alignItems: "flex-start" }}>
                <Grid container spacing={3} size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 8 }}>
                  <Grid size={{ xs: 12, sm: 12, md: 10, lg: 10, xl: 10 }}>
                    <Stack spacing={1}>
                      {fromPage == 'inbox' && (
                        <>
                          <InputLabel htmlFor="fromUser">{t(fieldsName + 'fromUser')}</InputLabel>
                          <Link sx={{ display: "block" }}>
                            <Tooltip title={t('tooltips.reply')}>
                              <Chip
                                onClick={() => {
                                  router.push(buildReplyUrl(message));
                                }}
                                icon={<Person />}
                                label={message?.fromUserId ? message?.fromUser?.userName : message?.name + '(' + message?.email + ')'}
                                variant="filled"
                                size="medium"
                                sx={{ borderRadius: '16px' }}
                              />
                            </Tooltip>
                          </Link>
                        </>
                      )}
                      {fromPage == 'outbox' && (
                        <>
                          <InputLabel htmlFor="toUsers">{t(fieldsName + 'toUsers')}</InputLabel>
                          <Link sx={{ display: "block" }} >
                            {message?.toUsers?.map((user) => {
                              return (
                                <Tooltip title={user?.toUser?.name || t('tooltips.reply')} key={user?.toUserId}>
                                  <Chip
                                    onClick={() => {
                                      router.push(
                                        `/dashboard/message/send/0/${user?.toUserId}?subject=${encodeURIComponent(replySubject(message?.subject))}`,
                                      );
                                    }}
                                    icon={<Person />}
                                    label={user?.toUser?.userName}
                                    variant="filled"
                                    size="medium"
                                    sx={{ borderRadius: '16px', m: '0 2px' }}
                                  />
                                </Tooltip>
                              );
                            })}
                          </Link>
                        </>
                      )}
                    </Stack>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 12, md: 2, lg: 2, xl: 2 }} sx={{ p: 0, mt: 3 }}>
                    <Stack spacing={1}>
                      <MessageTypeChip messageTypeId={message?.messageType} />
                    </Stack>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="subject">{t(fieldsName + 'subject')}</InputLabel>
                      <OutlinedInput
                        id="subject"
                        name="subject"
                        type="text"
                        value={message?.subject || ''}
                        placeholder={t(fieldsName + 'subject')}
                        fullWidth
                      />
                    </Stack>
                  </Grid>
                  <Grid size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 12 }}>
                    <Stack spacing={1}>
                      <div className="MuiOutlinedvid-notchedOutline" dangerouslySetInnerHTML={{ __html: message?.content }} />
                      <Grid size={12}>
                        <Chip
                          icon={<EventNote />}
                          title={t(fieldsName + 'registerDate')}
                          label={DateTimeViewer(language, message?.registerDate)}
                          variant="filled"
                          size="small"
                          sx={{ borderRadius: '16px' }}
                        />
                      </Grid>
                    </Stack>
                  </Grid>
                </Grid>
                <Grid container spacing={3} size={{ lg: 12, xl: 4 }} sx={{ justifyContent: "flex-start", alignItems: "flex-start" }}>
                  <Grid size={12}>
                    <Stack spacing={1}>
                      <InputLabel htmlFor="attachments">{t(fieldsName + 'attachments')}</InputLabel>
                      <FileUpload
                        id="attachments"
                        name="attachments"
                        value={message?.attachments || []}
                        allowMultiple={true}
                        disabled={true}
                      />
                    </Stack>
                  </Grid>
                </Grid>
                <Grid container spacing={3} direction="row" sx={{ justifyContent: "space-between", alignItems: "center" }}>
                  <Grid size={12}>
                    <Stack direction="row" spacing={2}>
                      <AnimateButton>
                        <Button
                          size="large"
                          onClick={() => {
                            router.back();
                          }}
                          variant="outlined"
                          color="secondary"
                          startIcon={<ArrowBack />}
                        >
                          {t('buttons.back')}
                        </Button>
                      </AnimateButton>
                      {fromPage == 'inbox' && (
                        <AnimateButton>
                          <Button
                            size="large"
                            type="submit"
                            variant="contained"
                            color="info"
                            onClick={() => {
                              router.push(buildReplyUrl(message));
                            }}
                            startIcon={<Reply />}
                          >
                            {t(buttonName + 'reply')}
                          </Button>
                        </AnimateButton>
                      )}
                    </Stack>
                  </Grid>
                </Grid>
              </Grid>
            </MainCard>
          </Grid>
        </Grid>
      </Grid>
    </>
  );
}
