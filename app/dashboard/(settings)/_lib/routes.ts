// ==============================|| ROUTE ITEMS ||============================== //

import {
  SETTING_DATABASE_BACKUP_MANAGEMENT,
  SETTING_LOGS_MANAGEMENT,
} from '../../_lib/Permissions';

const settingsRoutes = [
  {
    path: '/dashboard/change-language',
    permission: null
  },
  {
    path: '/dashboard/account/change-password',
    permission: null
  },
  {
    path: '/dashboard/settings',
    permission: null
  },
  {
    path: '/dashboard/ai-settings',
    permission: null
  },
  {
    path: '/dashboard/history',
    permission: null
  },
  {
    path: '/dashboard/database-backup',
    permission: SETTING_DATABASE_BACKUP_MANAGEMENT
  },
  {
    path: '/dashboard/logs',
    permission: SETTING_LOGS_MANAGEMENT
  }
];

export default settingsRoutes;
