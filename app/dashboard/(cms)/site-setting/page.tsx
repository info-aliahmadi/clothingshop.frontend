'use client';

import SiteSetting from '@root/app/dashboard/(settings)/_components/SiteSetting';
import MainCard from '@dashboard/_components/MainCard';
import SettingsNavigation from '@dashboard/(settings)/_components/SettingsNavigation';
import {useTranslations} from 'next-intl';
import {useEffect} from 'react';
import CONFIG from '@root/config';

function SiteSettingsPage() {
  const t = useTranslations('');

  useEffect(() => {
    document.title = t('pages.cards.siteSettings') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  return (
    <SettingsNavigation>
      <MainCard>
            <SiteSetting />
      </MainCard>
    </SettingsNavigation>
  );
}

export default SiteSettingsPage;
