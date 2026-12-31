import {useContext} from 'react';
import {usePathname} from 'next/navigation';
import {useTranslations} from 'next-intl';
import {List, ListItemButton, ListItemIcon, ListItemText} from '@mui/material';
import Settings from '@mui/icons-material/Settings';
import Language from '@mui/icons-material/Language';
import History from '@mui/icons-material/History';
import Terminal from '@mui/icons-material/Terminal';
import {AuthorizationContext} from '@dashboard/_components/Authorization/AuthorizationProvider';
import {SETTING_LOGS_MANAGEMENT} from '@dashboard/_lib/Permissions';
import {centerPath, settingAt} from '@dashboard/(settings)/_config/settingsNavigation';

export default function SettingTab() {
  const t = useTranslations('pages');
  const permissions = useContext(AuthorizationContext)?.permissions;
  const path = usePathname();
  const links = [
    {href:'/dashboard/change-language', label:'language', icon:Language},
    {href:centerPath, label:'settingsCenter.title', icon:Settings},
    {href:'/dashboard/history', label:'history', icon:History},
    ...(permissions?.includes(SETTING_LOGS_MANAGEMENT)
      ? [{href:'/dashboard/logs', label:'consoleLogs.title', icon:Terminal}] : [])
  ];
  return <List component="nav" sx={{p:0, '& .MuiListItemIcon-root':{minWidth:32,color:'text.secondary'}}}>
    {links.map(({href,label,icon:Icon}) =>
      <ListItemButton key={href} href={href} selected={path===href || (href===centerPath && !!settingAt(path))}>
        <ListItemIcon><Icon fontSize="small"/></ListItemIcon>
        <ListItemText primary={t(label)}/>
      </ListItemButton>)}
  </List>;
}
