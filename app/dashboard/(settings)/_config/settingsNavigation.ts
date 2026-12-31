import {
  CMS_SETTINGS_MANAGEMENT, CRM_SETTING_MANAGMENT, SALE_PRODUCT_MANAGEMENT,
  SETTING_DATABASE_BACKUP_MANAGEMENT, SETTING_GENERAL_MANAGEMENT, SETTING_NOTIFICATION_MANAGEMENT,
  SETTING_PAYMENT_MANAGEMENT, SETTING_ORDER_MANAGEMENT, SETTING_SHIPPING_MANAGEMENT
} from '@dashboard/_lib/Permissions';

export const centerPath = '/dashboard/settings';

// Also consumed by the request proxy. Keep icons and other client dependencies out of this file.
export const settingsNavigation = [
  {key:'general', group:'store', title:'businessSettings.General', path:'/dashboard/general-settings', permission:SETTING_GENERAL_MANAGEMENT},
  {key:'orders', group:'store', title:'businessSettings.Order', path:'/dashboard/order-settings', permission:SETTING_ORDER_MANAGEMENT},
  {key:'shipping', group:'store', title:'shippingSettings.title', path:'/dashboard/shipping-settings', permission:SETTING_SHIPPING_MANAGEMENT},
  {key:'wallet', group:'commerce', title:'walletSettings.title', path:'/dashboard/wallet-settings', permission:SETTING_PAYMENT_MANAGEMENT},
  {key:'payments', group:'commerce', title:'paymentSettings.title', path:'/dashboard/payment-settings', permission:SETTING_PAYMENT_MANAGEMENT},
  {key:'notifications', group:'communication', title:'businessSettings.Notifications', path:'/dashboard/notification-settings', permission:SETTING_NOTIFICATION_MANAGEMENT},
  {key:'messages', group:'communication', title:'cards.messageSettings', path:'/dashboard/message/settings', permission:CRM_SETTING_MANAGMENT},
  {key:'ai', group:'communication', title:'aiSettings', path:'/dashboard/ai-settings', permission:SALE_PRODUCT_MANAGEMENT},
  {key:'site', group:'system', title:'cards.siteSettings', path:'/dashboard/site-setting', permission:CMS_SETTINGS_MANAGEMENT},
  {key:'backup', group:'system', title:'databaseBackup.title', path:'/dashboard/database-backup', permission:SETTING_DATABASE_BACKUP_MANAGEMENT}
] as const;

export const settingAt = (path:string) => settingsNavigation.find(entry => entry.path === path);
