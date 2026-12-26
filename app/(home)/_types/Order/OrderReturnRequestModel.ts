export enum OrderReturnStatus {
  Requested = 1,
  Approved = 2,
  Rejected = 3,
  Cancelled = 4,
}

export interface OrderReturnItemRequest {
  orderItemId: number;
  quantity: number;
}

export interface CreateOrderReturnRequest {
  orderId: number;
  reason: string;
  customerNote?: string | null;
  items: OrderReturnItemRequest[];
}

export interface OrderReturnItemModel {
  id: number;
  orderItemId: number;
  productVariantId: number;
  productName?: string | null;
  quantity: number;
  unitRefundAmount: number;
  lineRefundAmount?: number;
}

export default interface OrderReturnRequestModel {
  id: number;
  orderId: number;
  userId: number;
  userName?: string | null;
  userEmail?: string | null;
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
