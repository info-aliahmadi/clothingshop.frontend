import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import CONFIG from '@root/config';
import GridDataBound from '@root/app/types/GridDataBound';
import NotificationActivityModel from '@root/app/types/NotificationActivityModel';

export default class NotificationActivityService {
  config?: RequestInit;

  constructor(jwt: string) {
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  getNotificationActivities = async (
    searchParams: GridDataBound,
  ): Promise<Result<PaginatedList<NotificationActivityModel>>> => {
    return Fetch.Post<Result<PaginatedList<NotificationActivityModel>>>(
      CONFIG.API_BASEPATH + '/Crm/GetNotificationActivities',
      searchParams,
      this.config,
    );
  };
}
