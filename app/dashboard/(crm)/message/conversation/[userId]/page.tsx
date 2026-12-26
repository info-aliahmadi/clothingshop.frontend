'use client';

import React, {useEffect} from 'react';
import {Grid, Typography} from '@mui/material';
import {useTranslations} from 'next-intl';
import MainCard from '@dashboard/_components/MainCard';
import ConversationTimeline from '@dashboard/(crm)/_components/Message/ConversationTimeline';
import CONFIG from '@root/config';

export default function ConversationPage({
  params,
}: {
  readonly params: Promise<{userId: string}>;
}) {
  const t = useTranslations('');
  const {userId: userIdParam} = React.use(params);
  const userId = Number(userIdParam);

  useEffect(() => {
    document.title =
      t('fields.message.conversations.title') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <MainCard>
          {userId > 0 ? (
            <ConversationTimeline userId={userId} />
          ) : (
            <Typography color="error">
              {t('fields.message.conversations.invalidUser')}
            </Typography>
          )}
        </MainCard>
      </Grid>
    </Grid>
  );
}
