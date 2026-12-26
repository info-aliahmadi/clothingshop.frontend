import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import CONFIG from '@root/config';
import AdminDashboardOverviewModel from '@dashboard/_types/Dashboard/AdminDashboardOverviewModel';
import NotificationActivityModel from '@root/app/types/NotificationActivityModel';

export default class DashboardService {
  config?: RequestInit;
  constructor(jwt: string) {
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  getAdminDashboardOverview = async (): Promise<
    Result<AdminDashboardOverviewModel>
  > => {
    return Fetch.Get<Result<AdminDashboardOverviewModel>>(
      CONFIG.API_BASEPATH + '/Order/GetAdminDashboardOverview',
      this.config,
    );
  };

  getAdminNotificationActivities = async (
    take = 20,
  ): Promise<Result<NotificationActivityModel[]>> => {
    const params = new URLSearchParams({take: take.toString()});
    return Fetch.Get<Result<NotificationActivityModel[]>>(
      `${CONFIG.API_BASEPATH}/Crm/GetAdminNotificationActivities?${params.toString()}`,
      this.config,
    );
  };

  getRecentNotificationActivities = async (
    take = 20,
  ): Promise<Result<NotificationActivityModel[]>> => {
    const params = new URLSearchParams({take: take.toString()});
    return Fetch.Get<Result<NotificationActivityModel[]>>(
      `${CONFIG.API_BASEPATH}/Crm/GetRecentNotificationActivities?${params.toString()}`,
      this.config,
    );
  };
}
