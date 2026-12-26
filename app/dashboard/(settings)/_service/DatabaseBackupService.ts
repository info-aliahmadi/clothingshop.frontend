import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import CONFIG from '@root/config';
import DatabaseBackupModel, { DatabaseBackupScheduleModel } from '../_types/DatabaseBackupModel';

/** Client service for database backup and schedule API operations */
export default class DatabaseBackupService {
  config?: RequestInit;
  jwt: string;

  constructor(jwt: string) {
    this.jwt = jwt;
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  /** Retrieve the list of existing database backups */
  getBackups = async (): Promise<Result<DatabaseBackupModel[]>> => {
    return Fetch.Get<Result<DatabaseBackupModel[]>>(
      CONFIG.API_BASEPATH + '/Setting/GetBackups',
      this.config,
    );
  };

  /** Trigger creation of a new database backup */
  createBackup = async (): Promise<Result<DatabaseBackupModel>> => {
    return Fetch.Post<Result<DatabaseBackupModel>>(
      CONFIG.API_BASEPATH + '/Setting/CreateBackup',
      {},
      this.config,
    );
  };

  /** Delete a backup by id */
  deleteBackup = async (id: string | number): Promise<Result<boolean>> => {
    return Fetch.Post<Result<boolean>>(
      CONFIG.API_BASEPATH + '/Setting/DeleteBackup',
      { id },
      this.config,
    );
  };

  /** Download a backup file securely via authenticated fetch and Blob */
  downloadBackup = async (id: string | number, fileName: string): Promise<void> => {
    const url = `${CONFIG.API_BASEPATH}/Setting/DownloadBackup?id=${encodeURIComponent(
      String(id),
    )}`;
    const headers: Record<string, string> = {};
    if (this.jwt) {
      headers['Authorization'] = 'Bearer ' + this.jwt;
    }

    const response = await fetch(url, {
      method: 'GET',
      headers,
    });

    if (!response.ok) {
      let message = `Download failed with status: ${response.status}`;
      try {
        const errorJson = await response.json();
        if (errorJson?.message) message = errorJson.message;
      } catch {
        // ignore non-json error
      }
      throw new Error(message);
    }

    const blob = await response.blob();
    const downloadUrl = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = fileName || `database_backup_${id}.bak`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  };

  /** Fetch current automated backup schedule settings */
  getSchedule = async (): Promise<Result<DatabaseBackupScheduleModel>> => {
    return Fetch.Get<Result<DatabaseBackupScheduleModel>>(
      CONFIG.API_BASEPATH + '/Setting/GetBackupSchedule',
      this.config,
    );
  };

  /** Update automated backup schedule enabled state and interval */
  updateSchedule = async (
    model: DatabaseBackupScheduleModel,
  ): Promise<Result<DatabaseBackupScheduleModel>> => {
    return Fetch.Post<Result<DatabaseBackupScheduleModel>>(
      CONFIG.API_BASEPATH + '/Setting/UpdateBackupSchedule',
      model,
      this.config,
    );
  };
}
