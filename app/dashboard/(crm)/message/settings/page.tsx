'use client';

import MessageSetting from '@dashboard/(crm)/_components/MessageSetting';
import MainCard from '@dashboard/_components/MainCard';
import {Grid, Typography} from '@mui/material';
import {useTranslations} from 'next-intl';
import {useEffect} from 'react';
import CONFIG from '@root/config';

function MessageSettingsPage() {
  const t = useTranslations('');

  useEffect(() => {
    document.title = t('pages.cards.messageSettings') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  return (
    <Grid container direction="row" sx={{justifyContent: 'center', alignItems: 'flex-start'}}>
      <Grid container spacing={3} size={{xs: 12, sm: 12, md: 10, lg: 8, xl: 7}}>
        <Grid size={12}>
          <MainCard>
            <MessageSetting />
          </MainCard>
        </Grid>
      </Grid>
    </Grid>
  );
}

export default MessageSettingsPage;
