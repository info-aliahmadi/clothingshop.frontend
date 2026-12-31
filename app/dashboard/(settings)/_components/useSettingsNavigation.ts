import AccountBalanceWalletOutlined from '@mui/icons-material/AccountBalanceWalletOutlined';
import {useContext} from 'react';
import {useTranslations} from 'next-intl';
import PaymentsOutlined from '@mui/icons-material/PaymentsOutlined';
import Tune from '@mui/icons-material/Tune';
import ReceiptLong from '@mui/icons-material/ReceiptLong';
import LocalShippingOutlined from '@mui/icons-material/LocalShippingOutlined';
import NotificationsOutlined from '@mui/icons-material/NotificationsOutlined';
import ForumOutlined from '@mui/icons-material/ForumOutlined';
import AutoAwesomeOutlined from '@mui/icons-material/AutoAwesomeOutlined';
import Language from '@mui/icons-material/Language';
import Storage from '@mui/icons-material/Storage';
import {AuthorizationContext} from '@dashboard/_components/Authorization/AuthorizationProvider';
import {settingsNavigation} from '../_config/settingsNavigation';

const icons = {
  wallet:AccountBalanceWalletOutlined, payments:PaymentsOutlined, general:Tune, orders:ReceiptLong, shipping:LocalShippingOutlined, notifications:NotificationsOutlined,
  messages:ForumOutlined, ai:AutoAwesomeOutlined, site:Language, backup:Storage
};

// Match both Arabic and Persian keyboard forms, including text with half-spaces.
function normalize(text:string) {
  return text.normalize('NFKC').toLowerCase().replace(/[يى]/g,'ی').replace(/ك/g,'ک')
    .replace(/[\s\u200c\u200d\u064b-\u065f]/g,'');
}

export function useSettingsNavigation(query = '') {
  const auth = useContext(AuthorizationContext);
  const t = useTranslations('pages');
  const search = normalize(query);
  const allowed = settingsNavigation.filter(item => auth?.permissions?.includes(item.permission));
  const groups = Array.from(new Set(allowed.map(item => item.group))).map(group => {
    const label = t('settingsCenter.' + group);
    const items = allowed.filter(item => item.group === group).map(item => ({
      ...item, Icon:icons[item.key], label:t(item.title), description:t('settingsCenter.' + item.key)
    })).filter(item => [label,item.label,item.description,item.key].some(text => normalize(text).includes(search)));
    return {group,label,items};
  }).filter(group => group.items.length);
  return {groups, loading:auth?.loading ?? true, available:allowed.length};
}
