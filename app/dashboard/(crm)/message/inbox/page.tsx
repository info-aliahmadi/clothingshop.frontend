'use client';

import { Box, Button, Chip, Grid, Tab, Tabs, Typography } from '@mui/material';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Drafts, Feed, Inbox, RestoreFromTrash, Send } from '@mui/icons-material';
import MainCard from '@dashboard/_components/MainCard';
import TableCard from '@dashboard/_components/TableCard';
import CONFIG from '@root/config';
import ConversationsList from '@dashboard/(crm)/_components/Message/ConversationsList';
import MessagesPublicInboxDataGrid from '@dashboard/(crm)/_components/Message/MessagesPublicInboxDataGrid';
import Link from 'next/link';

function TabPanel({
  children,
  value,
  index,
}: Readonly<{
  children?: React.ReactNode;
  value: number;
  index: number;
}>) {
  return (
    <div role="tabpanel" hidden={value !== index} id={`message-inbox-tabpanel-${index}`}>
      {value === index && <Box sx={{ pt: 0 }}>{children}</Box>}
    </div>
  );
}

function MessagesInbox() {
  const t = useTranslations('');
  const [tab, setTab] = useState(0);

  useEffect(() => {
    document.title = t('pages.messagesInbox') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  const buttonName = 'buttons.message.messageInbox.';

  const MessageHeader = () => (
    <Grid container direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }} spacing={1}>
      <Grid>
        <Button
          component={Link}
          color="primary"
          variant="contained"
          href="/dashboard/message/send/0"
          startIcon={<Send />}
        >
          {t(buttonName + 'send')}
        </Button>
        <Button
          component={Link}
          color="warning"
          variant="contained"
          href="/dashboard/message/draft"
          startIcon={<Drafts />}
          sx={{ m: '0 15px' }}
        >
          {t('pages.cards.messagesDraft')}
        </Button>
      </Grid>
      <Grid>
        <Button
          color="error"
          variant="outlined"
          href="/dashboard/message/inbox/trash"
          startIcon={<RestoreFromTrash />}
        >
          {t('pages.messagesTrash')}
        </Button>

      </Grid>
    </Grid>
  );

  return (
    <Grid container direction="row" sx={{ justifyContent: 'center', alignItems: 'flex-start' }}>
      <Grid container spacing={3} size={12}>
        <Grid size={12}>
          <MainCard title={<MessageHeader />}>
            <TableCard>
              <Box sx={{ width: '100%', typography: 'body1' }}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                  <Tabs
                    value={tab}
                    onChange={(_, next) => setTab(next)}
                    aria-label="message inbox tabs"
                  >
                    <Tab icon={<Inbox />} iconPosition="start" label={t('fields.message.conversations.tab')} />
                    <Tab icon={<Feed />} iconPosition="start" label={t('fields.message.messageInbox.messageType.public')} />
                  </Tabs>
                </Box>
                <TabPanel value={tab} index={0}>
                  <ConversationsList />
                </TabPanel>
                <TabPanel value={tab} index={1}>
                  <MessagesPublicInboxDataGrid />
                </TabPanel>
              </Box>
            </TableCard>
          </MainCard>
        </Grid>
      </Grid>
    </Grid>
  );
}

export default MessagesInbox;
