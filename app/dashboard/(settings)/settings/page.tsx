'use client';

import { useEffect, useState } from 'react';
import { Box, Grid, Tab, Tabs } from '@mui/material';
import { useTranslations } from 'next-intl';
import MainCard from '@dashboard/_components/MainCard';
import SiteSetting from '@root/app/dashboard/(settings)/_components/SiteSetting';
import MessageSetting from '@dashboard/(crm)/_components/MessageSetting';
import DatabaseBackupDataGrid from '../_components/DatabaseBackup/DatabaseBackupDataGrid';
import AiSetting from '../_components/AiSetting';
import CONFIG from '@root/config';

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
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`dashboard-settings-tabpanel-${index}`}
      aria-labelledby={`dashboard-settings-tab-${index}`}
    >
      {value === index && <Box sx={{ pt: 2 }}>{children}</Box>}
    </div>
  );
}

function Setting() {
  const t = useTranslations('');
  const [tab, setTab] = useState(0);

  useEffect(() => {
    document.title = t('pages.settings') + ' - ' + CONFIG.APP_HEADER;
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
        size={{
          xs: 12,
          sm: 12,
          md: 12,
          lg: 12,
          xl: 10,
        }}
      >
        <Grid size={12}>
          <MainCard content={false}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
              <Tabs
                value={tab}
                onChange={(_, value) => setTab(value)}
                aria-label={t('pages.settings')}
                variant="scrollable"
                scrollButtons="auto"
              >
                <Tab
                  label={t('pages.cards.siteSettings')}
                  id="dashboard-settings-tab-0"
                  aria-controls="dashboard-settings-tabpanel-0"
                />
                <Tab
                  label={t('pages.cards.messageSettings')}
                  id="dashboard-settings-tab-1"
                  aria-controls="dashboard-settings-tabpanel-1"
                />
                <Tab
                  label={t('pages.databaseBackup.title')}
                  id="dashboard-settings-tab-2"
                  aria-controls="dashboard-settings-tabpanel-2"
                />
                <Tab
                  label={t('pages.cards.aiSettings')}
                  id="dashboard-settings-tab-3"
                  aria-controls="dashboard-settings-tabpanel-3"
                />
              </Tabs>
            </Box>
            <Box sx={{ p: 2 }}>
              <TabPanel value={tab} index={0}>
                <SiteSetting />
              </TabPanel>
              <TabPanel value={tab} index={1}>
                <MessageSetting />
              </TabPanel>
              <TabPanel value={tab} index={2}>
                <DatabaseBackupDataGrid />
              </TabPanel>
              <TabPanel value={tab} index={3}>
                <AiSetting />
              </TabPanel>
            </Box>
          </MainCard>
        </Grid>
      </Grid>
    </Grid>
  );
}

export default Setting;
