'use client';

import MessageSetting from '@dashboard/(crm)/_components/MessageSetting';
import MainCard from '@dashboard/_components/MainCard';
import SettingsNavigation from '@dashboard/(settings)/_components/SettingsNavigation';
import {useTranslations} from 'next-intl';
import {useEffect} from 'react';
import CONFIG from '@root/config';

function MessageSettingsPage() {
  const t = useTranslations('');

  useEffect(() => {
    document.title = t('pages.cards.messageSettings') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);

  return (
    <SettingsNavigation>
      <MainCard>
            <MessageSetting />
      </MainCard>
    </SettingsNavigation>
  );
}

export default MessageSettingsPage;
