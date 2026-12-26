'use client';

import { useEffect } from 'react';
import { Grid } from '@mui/material';
import { useTranslations } from 'next-intl';
import MainCard from '@dashboard/_components/MainCard';
import AiSetting from '../_components/AiSetting';
import CONFIG from '@root/config';

export default function AiSettingsPage() {
  const t = useTranslations('');

  useEffect(() => {
    document.title = t('pages.aiSettings') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  return (
    <Grid
      container
      direction="row"
      sx={{ justifyContent: 'center', alignItems: 'flex-start' }}
    >
      <Grid
        container
        spacing={3}
        size={{ xs: 12, sm: 12, md: 12, lg: 12, xl: 9 }}
      >
        <Grid size={12}>
          <MainCard title={t('pages.aiSettings')}>
            <AiSetting />
          </MainCard>
        </Grid>
      </Grid>
    </Grid>
  );
}
