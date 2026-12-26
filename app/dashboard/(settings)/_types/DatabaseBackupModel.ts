/** Frequency intervals (in days) for automatic database backups */
export enum BackupScheduleInterval {
  Daily = 1,
  Every3Days = 3,
  Weekly = 7,
  Monthly = 30,
}

/** Settings for scheduled recurring database backup */
export interface DatabaseBackupScheduleModel {
  isEnabled: boolean;
  interval: BackupScheduleInterval;
  lastRunUtc?: string | Date | null;
  nextRunUtc?: string | Date | null;
}

/** Database backup file metadata */
export default interface DatabaseBackupModel {
  id: string | number;
  fileName: string;
  fileSize?: number | string;
  fileSizeBytes?: number;
  createdAt: string | Date;
  downloadUrl?: string;
  creatorName?: string;
}
