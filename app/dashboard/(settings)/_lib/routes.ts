import { SETTING_LOGS_MANAGEMENT } from '../../_lib/Permissions';
import { centerPath, settingsNavigation } from '../_config/settingsNavigation';

const settingsRoutes = [
  ...settingsNavigation.map(({path, permission}) => ({path, permission})),
  {path: centerPath, permission: null},
  {path: '/dashboard/change-language', permission: null},
  {path: '/dashboard/account/change-password', permission: null},
  {path: '/dashboard/history', permission: null},
  {path: '/dashboard/logs', permission: SETTING_LOGS_MANAGEMENT}
];

export default settingsRoutes;
