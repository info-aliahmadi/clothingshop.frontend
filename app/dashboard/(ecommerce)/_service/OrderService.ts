import Fetch from '@root/utils/Fetch';
import Result from '@root/app/types/Result';
import GridDataBound from '@root/app/types/GridDataBound';
import CONFIG from '@root/config';
import OrderModel from '../_types/Order/OrderModel';
import OrderChangeStatusModel from '../_types/Order/OrderChangeStatusModel';
import OrderItemsResponse from '../_types/Order/OrderItemsResponse';
import PaymentViewModel from '../_types/Order/PaymentViewModel';
import OrderNoteModel from '../_types/Order/OrderNoteModel';
import OrderReturnRequestModel from '../_types/Order/OrderReturnRequestModel';

export default class OrderService {
  config?: RequestInit;
  constructor(jwt: string) {
    if (jwt) this.config = Fetch.SetDefaultHeader(jwt);
  }

  getOrderList = async (searchParams: GridDataBound): Promise<Result<PaginatedList<OrderModel>>> => {
    return Fetch.Post<Result<PaginatedList<OrderModel>>>(CONFIG.API_BASEPATH + '/Order/GetOrderList', searchParams, this.config);
  };

  getOrderTrashList = async (searchParams: GridDataBound): Promise<Result<PaginatedList<OrderModel>>> => {
    return Fetch.Post<Result<PaginatedList<OrderModel>>>(CONFIG.API_BASEPATH + '/Order/GetOrderTrashList', searchParams, this.config);
  };

  getOrderItemList = async (orderId: number): Promise<Result<OrderItemsResponse>> => {
    const params = new URLSearchParams({ orderId: orderId.toString() });
    return Fetch.Get<Result<OrderItemsResponse>>(CONFIG.API_BASEPATH + `/Order/GetOrderItemList?${params.toString()}`, this.config);
  };

  getOrderById = async (orderId: number): Promise<Result<OrderModel>> => {
    const params = new URLSearchParams({ orderId: orderId.toString() });
    return Fetch.Get<Result<OrderModel>>(CONFIG.API_BASEPATH + `/Order/GetOrderById?${params.toString()}`, this.config);
  };

  getOrderPaymentById = async (orderId: number): Promise<Result<PaymentViewModel>> => {
    const params = new URLSearchParams({ orderId: orderId.toString() });
    return Fetch.Get<Result<PaymentViewModel>>(CONFIG.API_BASEPATH + `/Order/GetOrderPaymentById?${params.toString()}`, this.config);
  };

  updateOrderState = async (order: OrderChangeStatusModel): Promise<Result<OrderChangeStatusModel>> => {
    return Fetch.Post<Result<OrderChangeStatusModel>>(CONFIG.API_BASEPATH + '/Order/UpdateOrderState', order, this.config);
  };

  deleteOrder = async (orderId: number): Promise<Result<null>> => {
    const params = new URLSearchParams({ orderId: orderId.toString() });
    return Fetch.Post<Result<null>>(CONFIG.API_BASEPATH + `/Order/DeleteOrder?${params.toString()}`, undefined, this.config);
  };

  restoreOrder = async (orderId: number): Promise<Result<null>> => {
    const params = new URLSearchParams({ orderId: orderId.toString() });
    return Fetch.Get<Result<null>>(CONFIG.API_BASEPATH + `/Order/RestoreOrder?${params.toString()}`, this.config);
  };

  removeOrder = async (orderId: number): Promise<Result<null>> => {
    const params = new URLSearchParams({ orderId: orderId.toString() });
    return Fetch.Post<Result<null>>(CONFIG.API_BASEPATH + `/Order/RemoveOrder?${params.toString()}`, undefined, this.config);
  };

  cancelOrderByAdmin = async (orderId: number): Promise<Result<null>> => {
    const params = new URLSearchParams({ orderId: orderId.toString() });
    return Fetch.Post<Result<null>>(CONFIG.API_BASEPATH + `/Order/CancelOrderByAdmin?${params.toString()}`, undefined, this.config);
  };

  downloadAdminInvoice = async (orderId: number): Promise<void> => {
    const params = new URLSearchParams({ orderId: orderId.toString() });
    return Fetch.GetFile(
      CONFIG.API_BASEPATH + `/Order/DownloadAdminInvoice?${params.toString()}`,
      this.config,
      `invoice-${orderId}.pdf`
    );
  };

  getOrderNotes = async (orderId: number): Promise<Result<OrderNoteModel[]>> => {
    const params = new URLSearchParams({ orderId: orderId.toString() });
    return Fetch.Get<Result<OrderNoteModel[]>>(CONFIG.API_BASEPATH + `/Order/GetOrderNotes?${params.toString()}`, this.config);
  };

  addOrderNote = async (note: Partial<OrderNoteModel>): Promise<Result<OrderNoteModel>> => {
    return Fetch.Post<Result<OrderNoteModel>>(CONFIG.API_BASEPATH + '/Order/AddOrderNote', note, this.config);
  };

  getAdminReturnList = async (
    searchParams: GridDataBound,
  ): Promise<Result<PaginatedList<OrderReturnRequestModel>>> => {
    return Fetch.Post<Result<PaginatedList<OrderReturnRequestModel>>>(
      CONFIG.API_BASEPATH + '/Order/GetAdminReturnList',
      searchParams,
      this.config,
    );
  };

  getAdminReturnById = async (
    returnId: number,
  ): Promise<Result<OrderReturnRequestModel>> => {
    const params = new URLSearchParams({returnId: returnId.toString()});
    return Fetch.Get<Result<OrderReturnRequestModel>>(
      CONFIG.API_BASEPATH + `/Order/GetAdminReturnById?${params.toString()}`,
      this.config,
    );
  };

  approveReturn = async (request: {
    returnId: number;
    approvedAmount?: number | null;
    adminNote?: string | null;
  }): Promise<Result<OrderReturnRequestModel>> => {
    return Fetch.Post<Result<OrderReturnRequestModel>>(
      CONFIG.API_BASEPATH + '/Order/ApproveReturn',
      request,
      this.config,
    );
  };

  rejectReturn = async (request: {
    returnId: number;
    adminNote?: string | null;
  }): Promise<Result<OrderReturnRequestModel>> => {
    return Fetch.Post<Result<OrderReturnRequestModel>>(
      CONFIG.API_BASEPATH + '/Order/RejectReturn',
      request,
      this.config,
    );
  };
}
