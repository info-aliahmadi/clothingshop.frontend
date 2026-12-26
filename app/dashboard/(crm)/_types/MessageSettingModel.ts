export default interface MessageSettingModel {
  recipientIdsForContactMessage: number[];
  recipientIdsForRequestMessage: number[];
  enableEmailNotification?: boolean;
  notifyOnPaidOrder?: boolean;
  notifyOnNewCustomer?: boolean;
  notifyOnNewEmail?: boolean;
  notificationEmails?: string[];
  enableSmsNotification?: boolean;
  notifySmsOnPaidOrder?: boolean;
  notifySmsOnNewCustomer?: boolean;
  notifySmsOnNewEmail?: boolean;
  notificationPhones?: string[];
  enablePushNotification?: boolean;
}
