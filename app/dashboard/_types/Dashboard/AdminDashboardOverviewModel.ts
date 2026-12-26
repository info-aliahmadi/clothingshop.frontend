import CurrencyTypes from '@root/app/types/enums/CurrencyTypes';
import OrderStatus from '@root/app/types/enums/OrderStatus';
import PaymentStatus from '@root/app/types/enums/PaymentStatus';

export interface DashboardSeriesPointModel {
  label: string;
  date?: string;
  value: number;
}

export interface DashboardBreakdownPointModel {
  key: string;
  label: string;
  value: number;
}

export interface DashboardTopProductPointModel {
  productId: number;
  label: string;
  value: number;
}

export interface AdminDashboardRecentOrderModel {
  id: number;
  userName?: string;
  orderStatusId: OrderStatus;
  paymentStatusId: PaymentStatus;
  finalPrice: number;
  userCurrencyType: CurrencyTypes;
  createdOnUtc: string;
}

export enum PaymentPurpose {
  Order = 1,
  CreditTopUp = 2,
  GiftCardPurchase = 3,
}

export interface AdminDashboardRecentPaymentModel {
  id: number;
  orderId?: number | null;
  purpose: PaymentPurpose;
  amount: number;
  status?: PaymentStatus;
  createdOnUtc: string;
  paymentDateUtc?: string;
}

export default interface AdminDashboardOverviewModel {
  totalProducts: number;
  totalUsers: number;
  totalOrders: number;
  totalSales: number;
  productsChangePercent: number;
  usersChangePercent: number;
  ordersChangePercent: number;
  salesChangePercent: number;
  extraProductsThisYear: number;
  extraUsersThisYear: number;
  extraOrdersThisYear: number;
  extraSalesThisYear: number;
  thisWeekSales: number;
  defaultCurrencyType: CurrencyTypes;
  ordersByDay: DashboardSeriesPointModel[];
  salesByDay: DashboardSeriesPointModel[];
  ordersByMonth: DashboardSeriesPointModel[];
  salesByMonth: DashboardSeriesPointModel[];
  ordersByStatus: DashboardBreakdownPointModel[];
  paymentsByPurpose: DashboardBreakdownPointModel[];
  topProductsBySales: DashboardTopProductPointModel[];
  recentPaidOrders: AdminDashboardRecentOrderModel[];
  recentOrders: AdminDashboardRecentOrderModel[];
  recentPayments: AdminDashboardRecentPaymentModel[];
}
