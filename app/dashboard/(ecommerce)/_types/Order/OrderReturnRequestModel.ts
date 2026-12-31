import FileUploadModel from '@root/app/dashboard/(filestorage)/_types/FileUploadModel';

export enum OrderReturnStatus {
  Requested = 1,
  Approved = 2,
  Rejected = 3,
  Cancelled = 4,
}

export const orderReturnStatusLabelKeys: Record<number, string> = {
  [OrderReturnStatus.Requested]: 'fields.orderReturn.statusTypes.Requested',
  [OrderReturnStatus.Approved]: 'fields.orderReturn.statusTypes.Approved',
  [OrderReturnStatus.Rejected]: 'fields.orderReturn.statusTypes.Rejected',
  [OrderReturnStatus.Cancelled]: 'fields.orderReturn.statusTypes.Cancelled',
};

export interface OrderReturnItemModel {
  id: number;
  orderItemId: number;
  productVariantId: number;
  productName?: string | null;
  productImagePreview?: FileUploadModel | null;
  quantity: number;
  unitRefundAmount: number;
  lineRefundAmount?: number;
}

export default interface OrderReturnRequestModel {
  currencyType: number;
  id: number;
  orderId: number;
  userId: number;
  userName?: string | null;
  userEmail?: string | null;
  userAvatar?: string | null;
  status: OrderReturnStatus;
  reason: string;
  customerNote?: string | null;
  adminNote?: string | null;
  requestedAmount: number;
  approvedAmount: number;
  createdOnUtc: Date;
  processedOnUtc?: Date | null;
  items: OrderReturnItemModel[];
}
