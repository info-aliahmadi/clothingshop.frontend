import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import CONFIG from '@root/config';
import GridDataBound from '@root/app/types/GridDataBound';
import { GridDataBoundFilter } from '@root/app/types/GridDataBoundFilter';
import ShipmentModel from '../_types/Order/ShipmentModel';

export default class ShipmentService {
  config?: RequestInit;
  constructor(jwt: string) {
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  getShipmentList = async (searchParams?: GridDataBound): Promise<Result<PaginatedList<ShipmentModel>>> => {
    return Fetch.Post<Result<PaginatedList<ShipmentModel>>>(
      CONFIG.API_BASEPATH + '/Order/GetShipmentList',
      searchParams ?? new GridDataBoundFilter({ pageIndex: 0, pageSize: 50 }),
      this.config
    );
  };

  getShipmentById = async (shipmentId: number): Promise<Result<ShipmentModel>> => {
    const params = new URLSearchParams({ shipmentId: shipmentId.toString() });
    return Fetch.Get<Result<ShipmentModel>>(CONFIG.API_BASEPATH + `/Order/GetShipmentById?${params.toString()}`, this.config);
  };

  addShipment = async (shipment: ShipmentModel): Promise<Result<ShipmentModel>> => {
    return Fetch.Post<Result<ShipmentModel>>(CONFIG.API_BASEPATH + '/Order/AddShipment', shipment, this.config);
  };

  updateShipment = async (shipment: ShipmentModel): Promise<Result<ShipmentModel>> => {
    return Fetch.Post<Result<ShipmentModel>>(CONFIG.API_BASEPATH + '/Order/UpdateShipment', shipment, this.config);
  };

  deleteShipment = async (shipmentId: number): Promise<Result<null>> => {
    const params = new URLSearchParams({ shipmentId: shipmentId.toString() });
    return Fetch.Post<Result<null>>(CONFIG.API_BASEPATH + `/Order/DeleteShipment?${params.toString()}`, undefined, this.config);
  };
}
