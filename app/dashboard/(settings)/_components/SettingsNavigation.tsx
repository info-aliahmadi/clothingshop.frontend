'use client';

import type {ReactNode} from 'react';
import {usePathname} from 'next/navigation';
import {useTranslations} from 'next-intl';
import {Box, ListItemButton, ListItemIcon, ListItemText, Paper, Skeleton, Stack, Typography} from '@mui/material';
import GridViewOutlined from '@mui/icons-material/GridViewOutlined';
import {centerPath, settingAt} from '../_config/settingsNavigation';
import {useSettingsNavigation} from './useSettingsNavigation';

export default function SettingsNavigation({children}: {children:ReactNode}) {
  const path = usePathname();
  const t = useTranslations('pages.settingsCenter');
  const {groups,loading} = useSettingsNavigation();

  // Language, history and logs share this route group but remain standalone pages.
  if (!settingAt(path)) return children;
  if (loading) return <Skeleton variant="rounded" height={180}/>;
  if (!groups.some(group=>group.items.some(item=>item.path===path))) {
    return <Typography role="alert">{t('denied')}</Typography>;
  }

  // Full navigation preserves the existing unsaved-change warning on settings forms.
  return <Box sx={{display:'grid',gap:2.5,alignItems:'start',
    gridTemplateColumns:{xs:'minmax(0,1fr)',lg:'244px minmax(0,1fr)'}}}>
    <Box component="select" aria-label={t('switch')} value={path}
      onChange={event=>window.location.assign(event.target.value)}
      sx={{display:{xs:'block',lg:'none'},width:'100%',p:1.5,borderRadius:1,border:1,borderColor:'divider',
        bgcolor:'background.paper',color:'text.primary',font:'inherit'}}>
      <option value={centerPath}>{t('title')}</option>
      {groups.map(group=><optgroup key={group.group} label={group.label}>
        {group.items.map(item=><option key={item.path} value={item.path}>{item.label}</option>)}
      </optgroup>)}
    </Box>
    <Paper component="nav" aria-label={t('title')} variant="outlined" sx={{display:{xs:'none',lg:'block'},
      p:1,position:'sticky',top:88,maxHeight:'calc(100dvh - 112px)',overflowY:'auto',
      '& .MuiListItemButton-root':{borderRadius:1,px:1.5},'& .MuiListItemIcon-root':{minWidth:32}}}>
      <ListItemButton href={centerPath}>
        <ListItemIcon><GridViewOutlined fontSize="small"/></ListItemIcon>
        <ListItemText primary={t('title')}/>
      </ListItemButton>
      {groups.map(group=><Stack key={group.group} spacing={0.25}>
        <Typography variant="caption" color="text.secondary" sx={{px:1.5,pt:2,pb:0.5}}>{group.label}</Typography>
        {group.items.map(({path:href,Icon,label})=>
          <ListItemButton key={href} href={href} selected={path===href} aria-current={path===href?'page':undefined}>
            <ListItemIcon><Icon color={path===href?'primary':'inherit'} fontSize="small"/></ListItemIcon>
            <ListItemText primary={label}/>
          </ListItemButton>)}
      </Stack>)}
    </Paper>
    <Box sx={{minWidth:0}}>{children}</Box>
  </Box>;
}
