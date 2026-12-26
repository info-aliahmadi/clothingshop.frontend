'use client';

import SiteSetting from '@root/app/dashboard/(settings)/_components/SiteSetting';
import MainCard from '@dashboard/_components/MainCard';
import {Grid, Typography} from '@mui/material';
import {useTranslations} from 'next-intl';
import {useEffect} from 'react';
import CONFIG from '@root/config';

function SiteSettingsPage() {
  const t = useTranslations('');

  useEffect(() => {
    document.title = t('pages.cards.siteSettings') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  return (
    <Grid container direction="row" sx={{justifyContent: 'center', alignItems: 'flex-start'}}>
      <Grid container spacing={3} size={{xs: 12, sm: 12, md: 10, lg: 8, xl: 7}}>
        <Grid size={12}>
          <MainCard>
            <SiteSetting />
          </MainCard>
        </Grid>
      </Grid>
    </Grid>
  );
}

export default SiteSettingsPage;
