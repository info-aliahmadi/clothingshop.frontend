import { useContext, useState } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import { List, ListItemButton, ListItemIcon, ListItemText } from '@mui/material';
import Settings from '@mui/icons-material/Settings';
import Language from '@mui/icons-material/Language';
import History from '@mui/icons-material/History';
import Storage from '@mui/icons-material/Storage';
import AutoAwesome from '@mui/icons-material/AutoAwesome';
import Terminal from '@mui/icons-material/Terminal';

// assets
import { useTranslations } from 'next-intl';
import { AuthorizationContext } from '@dashboard/_components/Authorization/AuthorizationProvider';
import {
  SETTING_DATABASE_BACKUP_MANAGEMENT,
  SETTING_LOGS_MANAGEMENT,
} from '@dashboard/_lib/Permissions';

// ==============================|| HEADER PROFILE - SETTING TAB ||============================== //

const SettingTab = () => {
  const theme = useTheme();
  const t = useTranslations('');
  const authContext = useContext(AuthorizationContext);
  const permissions = authContext?.permissions;

  const canManageBackups =
    permissions?.includes(SETTING_DATABASE_BACKUP_MANAGEMENT) ?? false;
  const canManageLogs =
    permissions?.includes(SETTING_LOGS_MANAGEMENT) ?? false;

  const [selectedIndex, setSelectedIndex] = useState(0);
  const handleListItemClick = (_event: any, index: any) => {
    setSelectedIndex(index);
  };

  return (
    <List component="nav" sx={{ p: 0, '& .MuiListItemIcon-root': { minWidth: 32, color: theme.palette.grey[500] } }}>
      <ListItemButton selected={selectedIndex === 0} onClick={(event) => handleListItemClick(event, 0)} href="/dashboard/change-language">
        <ListItemIcon>
          <Language fontSize="small" />
        </ListItemIcon>
        <ListItemText primary={t('pages.language')} />
      </ListItemButton>

      <ListItemButton
        selected={selectedIndex === 2}
        onClick={(event) => handleListItemClick(event, 2)}
        href="/dashboard/settings"
      >
        <ListItemIcon>
          <Settings fontSize="small" />
        </ListItemIcon>
        <ListItemText primary={t('pages.settings')} />
      </ListItemButton>

      <ListItemButton
        selected={selectedIndex === 3}
        onClick={(event) => handleListItemClick(event, 3)}
        href="/dashboard/ai-settings"
      >
        <ListItemIcon>
          <AutoAwesome fontSize="small" />
        </ListItemIcon>
        <ListItemText primary={t('pages.aiSettings')} />
      </ListItemButton>

      {canManageBackups && (
        <ListItemButton
          selected={selectedIndex === 5}
          onClick={(event) => handleListItemClick(event, 5)}
          href="/dashboard/database-backup"
        >
          <ListItemIcon>
            <Storage fontSize="small" />
          </ListItemIcon>
          <ListItemText primary={t('pages.databaseBackup.title')} />
        </ListItemButton>
      )}

      <ListItemButton
        selected={selectedIndex === 4}
        onClick={(event) => handleListItemClick(event, 4)}
        href="/dashboard/history"
      >
        <ListItemIcon>
          <History fontSize="small" />
        </ListItemIcon>
        <ListItemText primary={t('pages.history')} />
      </ListItemButton>

      {canManageLogs && (
        <ListItemButton
          selected={selectedIndex === 6}
          onClick={(event) => handleListItemClick(event, 6)}
          href="/dashboard/logs"
        >
          <ListItemIcon>
            <Terminal fontSize="small" />
          </ListItemIcon>
          <ListItemText primary={t('pages.consoleLogs.title')} />
        </ListItemButton>
      )}
    </List>
  );
};

export default SettingTab;
