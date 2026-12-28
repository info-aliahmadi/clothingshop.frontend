'use client';
import {withPaymentProvider} from '@root/app/types/enums/PaymentProvider';

import { useTranslations } from 'next-intl';
import { motion } from 'framer-motion';
import Link from 'next/link';
import {
  Package,
  ChevronRight,
  ChevronDown,
  Download,
  Loader2,
  MapPin,
  CreditCard,
  Truck,
  MessageSquareText,
  Wallet,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { toast } from 'sonner';
import { Card, CardContent } from '../../_components/ui/card';
import { Button } from '../../_components/ui/button';
import { STATUS_CONFIG, staggerContainer, staggerItem } from './types';
import CurrencyViewer from '@root/utils/CurrencyViewer';
import MyOrderService from '@root/app/(home)/_services/MyOrderService';
import OrderModel from '@root/app/dashboard/(ecommerce)/_types/Order/OrderModel';
import OrderStatus from '@root/app/types/enums/OrderStatus';
import PaymentStatus from '@root/app/types/enums/PaymentStatus';
import ShippingStatus from '@root/app/types/enums/ShippingStatus';
import PaymentMethod, {
  paymentMethodLabelKeys,
} from '@root/app/types/enums/PaymentMethod';
import { GetImage } from '../../_lib/utils';
import FileUploadModel from '@root/app/dashboard/(filestorage)/_types/FileUploadModel';
import { DateTimeViewer } from '@root/utils/DateViewer';
import CONFIG from '@root/config';
import { Badge } from '../../_components/ui/badge';
import { shippingAddressLines } from '@root/utils/shippingAddress';
import { ReturnRequestDialog } from './return-request-dialog';
import OrderReturnRequestModel, {
  OrderReturnStatus,
} from '@root/app/(home)/_types/Order/OrderReturnRequestModel';

function canDownloadInvoice(paymentStatus: PaymentStatus): boolean {
  return (
    paymentStatus === PaymentStatus.Paid ||
    paymentStatus === PaymentStatus.Authorized ||
    paymentStatus === PaymentStatus.PartiallyRefunded
  );
}

function canRequestReturn(
  order: OrderModel,
  returnsForOrder: OrderReturnRequestModel[],
): boolean {
  if (order.orderStatusId === OrderStatus.Cancelled) return false;
  const ps = order.paymentStatusId;
  const eligible =
    ps === PaymentStatus.Paid ||
    ps === PaymentStatus.Authorized ||
    ps === PaymentStatus.PartiallyRefunded;
  if (!eligible) return false;
  return !returnsForOrder.some((r) => r.status === OrderReturnStatus.Requested);
}

function returnStatusLabel(
  status: OrderReturnStatus,
  t: (key: string) => string,
): string {
  switch (status) {
    case OrderReturnStatus.Approved:
      return t('homepage.profile.returns.statusApproved');
    case OrderReturnStatus.Rejected:
      return t('homepage.profile.returns.statusRejected');
    case OrderReturnStatus.Cancelled:
      return t('homepage.profile.returns.statusCancelled');
    default:
      return t('homepage.profile.returns.statusRequested');
  }
}

function mapOrderStatus(status: OrderStatus): string {
  switch (status) {
    case OrderStatus.Pending:
      return 'Pending';
    case OrderStatus.Processing:
      return 'Processing';
    case OrderStatus.Complete:
      return 'Complete';
    case OrderStatus.Cancelled:
      return 'Cancelled';
    default:
      return 'Pending';
  }
}

function mapPaymentStatus(status: PaymentStatus): string {
  switch (status) {
    case PaymentStatus.Pending:
      return 'Pending';
    case PaymentStatus.Authorized:
      return 'Authorized';
    case PaymentStatus.Paid:
      return 'Paid';
    case PaymentStatus.PartiallyRefunded:
      return 'PartiallyRefunded';
    case PaymentStatus.Refunded:
      return 'Refunded';
    case PaymentStatus.Voided:
      return 'Voided';
    default:
      return 'Pending';
  }
}

function mapShippingStatus(status: ShippingStatus): string {
  switch (status) {
    case ShippingStatus.ShippingNotRequired:
      return 'ShippingNotRequired';
    case ShippingStatus.NotYetShipped:
      return 'NotYetShipped';
    case ShippingStatus.PartiallyShipped:
      return 'PartiallyShipped';
    case ShippingStatus.Shipped:
      return 'Shipped';
    case ShippingStatus.Delivered:
      return 'Delivered';
    case ShippingStatus.Backordered:
      return 'Backordered';
    case ShippingStatus.PrepareForSend:
      return 'PrepareForSend';
    default:
      return 'NotYetShipped';
  }
}

const PAYMENT_STATUS_CONFIG: Record<string, { color: string; bg: string; labelKey: string }> = {
  Pending: { color: 'text-ecommerce-amber', bg: 'bg-ecommerce-amber/10', labelKey: 'fields.order.paymentStatusTypes.Pending' },
  Authorized: { color: 'text-blue-500', bg: 'bg-blue-500/10', labelKey: 'fields.order.paymentStatusTypes.Authorized' },
  Paid: { color: 'text-ecommerce-emerald', bg: 'bg-ecommerce-emerald/10', labelKey: 'fields.order.paymentStatusTypes.Paid' },
  PartiallyRefunded: { color: 'text-orange-500', bg: 'bg-orange-500/10', labelKey: 'fields.order.paymentStatusTypes.PartiallyRefunded' },
  Refunded: { color: 'text-ecommerce-purple', bg: 'bg-ecommerce-purple/10', labelKey: 'fields.order.paymentStatusTypes.Refunded' },
  Voided: { color: 'text-ecommerce-text-muted', bg: 'bg-ecommerce-text-muted/10', labelKey: 'fields.order.paymentStatusTypes.Voided' },
};

const SHIPPING_STATUS_CONFIG: Record<string, { color: string; bg: string; labelKey: string }> = {
  ShippingNotRequired: { color: 'text-ecommerce-text-muted', bg: 'bg-ecommerce-text-muted/10', labelKey: 'fields.order.shippingStatusTypes.ShippingNotRequired' },
  NotYetShipped: { color: 'text-ecommerce-amber', bg: 'bg-ecommerce-amber/10', labelKey: 'fields.order.shippingStatusTypes.NotYetShipped' },
  PartiallyShipped: { color: 'text-blue-500', bg: 'bg-blue-500/10', labelKey: 'fields.order.shippingStatusTypes.PartiallyShipped' },
  Shipped: { color: 'text-ecommerce-purple', bg: 'bg-ecommerce-purple/10', labelKey: 'fields.order.shippingStatusTypes.Shipped' },
  Delivered: { color: 'text-ecommerce-emerald', bg: 'bg-ecommerce-emerald/10', labelKey: 'fields.order.shippingStatusTypes.Delivered' },
  Backordered: { color: 'text-red-500', bg: 'bg-red-500/10', labelKey: 'fields.order.shippingStatusTypes.Backordered' },
  PrepareForSend: { color: 'text-cyan-500', bg: 'bg-cyan-500/10', labelKey: 'fields.order.shippingStatusTypes.PrepareForSend' },
};

const ORDERS_PAGE_SIZE = 10;

export function OrdersTab() {
  const t = useTranslations();
  const { data: session } = useSession();
  const [orders, setOrders] = useState<OrderModel[]>([]);
  const [ordersPage, setOrdersPage] = useState(1);
  const [ordersTotal, setOrdersTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);
  const [downloadingOrderId, setDownloadingOrderId] = useState<number | null>(null);
  const [returnOrder, setReturnOrder] = useState<OrderModel | null>(null);
  const [returns, setReturns] = useState<OrderReturnRequestModel[]>([]);
  const currentLanguage = session?.user?.defaultLanguage || CONFIG.DEFAULT_LANGUAGE;

  const hasMoreOrders = orders.length < ordersTotal;

  const loadOrdersAndReturns = async () => {
    if (!session?.user?.accessToken) {
      setLoading(false);
      return;
    }

    const service = new MyOrderService(session.user.accessToken);

    try {
      const [ordersResult, returnsResult] = await Promise.all([
        service.getMyOrders(1, ORDERS_PAGE_SIZE),
        service.getMyReturnRequests(50),
      ]);
      if (ordersResult.succeeded && ordersResult.data) {
        setOrders(ordersResult.data.items || []);
        setOrdersTotal(ordersResult.data.totalItems || 0);
        setOrdersPage(1);
      } else {
        setError(ordersResult.message || 'Failed to fetch orders');
      }
      setReturns(
        returnsResult.succeeded && returnsResult.data
          ? returnsResult.data
          : [],
      );
    } catch {
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const loadMoreOrders = async () => {
    if (!session?.user?.accessToken || loadingMore || !hasMoreOrders) return;
    setLoadingMore(true);
    try {
      const nextPage = ordersPage + 1;
      const service = new MyOrderService(session.user.accessToken);
      const ordersResult = await service.getMyOrders(nextPage, ORDERS_PAGE_SIZE);
      if (ordersResult.succeeded && ordersResult.data) {
        setOrders((prev) => [...prev, ...(ordersResult.data!.items || [])]);
        setOrdersTotal(ordersResult.data.totalItems || 0);
        setOrdersPage(nextPage);
      }
    } finally {
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    loadOrdersAndReturns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.accessToken]);

  const statusBadge = (status: string, config: Record<string, { color: string; bg: string; labelKey: string }>) => {
    const cfg = config[status];
    if (!cfg) return null;
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cfg.color} ${cfg.bg}`}>
        {t(cfg.labelKey)}
      </span>
    );
  };

  const toggleExpand = (orderId: number) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  const handleDownloadInvoice = async (orderId: number) => {
    if (!session?.user?.accessToken) {
      toast.error(t('homepage.profile.invoiceDownloadFailed'));
      return;
    }

    setDownloadingOrderId(orderId);
    try {
      const service = new MyOrderService(session.user.accessToken);
      await service.downloadInvoice(orderId);
      toast.success(t('homepage.profile.invoiceDownloaded'));
    } catch (error) {
      const message =
        error instanceof Error ? error.message : t('homepage.profile.invoiceDownloadFailed');
      toast.error(message || t('homepage.profile.invoiceDownloadFailed'));
    } finally {
      setDownloadingOrderId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-ecommerce-text-primary">{t('homepage.profile.orderHistory')}</h2>
        <Card className="bg-ecommerce-surface border-ecommerce-border">
          <CardContent className="py-12 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-ecommerce-surface-hover flex items-center justify-center mb-4">
              <Package className="w-8 h-8 text-ecommerce-text-muted" />
            </div>
            <p className="text-sm text-ecommerce-text-muted">{t('homepage.common.loading')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-ecommerce-text-primary">{t('homepage.profile.orderHistory')}</h2>
        <Card className="bg-ecommerce-surface border-ecommerce-border">
          <CardContent className="py-12 flex flex-col items-center text-center">
            <p className="text-sm text-ecommerce-text-muted">{error}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold text-ecommerce-text-primary">{t('homepage.profile.orderHistory')}</h2>

      {orders.length === 0 ? (
        <Card className="bg-ecommerce-surface border-ecommerce-border">
          <CardContent className="py-12 flex flex-col items-center text-center">
            <div className="w-16 h-16 rounded-full bg-ecommerce-surface-hover flex items-center justify-center mb-4">
              <Package className="w-8 h-8 text-ecommerce-text-muted" />
            </div>
            <h3 className="font-semibold text-ecommerce-text-primary">{t('homepage.profile.noOrders')}</h3>
            <p className="text-sm text-ecommerce-text-muted mt-1 max-w-sm">{t('homepage.profile.noOrdersDesc')}</p>
            <Button asChild className="mt-4 bg-ecommerce-red hover:bg-ecommerce-red/90 text-white">
              <Link href="/">{t('homepage.profile.startShopping')}</Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <motion.div variants={staggerContainer} initial="initial" animate="animate" className="space-y-3">
          {orders.map((order) => {
            const isExpanded = expandedOrderId === order.id;
            const statusString = mapOrderStatus(order.orderStatusId);
            const address = shippingAddressLines(order);
            const hasAddress =
              Boolean(address.location) ||
              Boolean(address.zip) ||
              Boolean(address.deliverTo) ||
              Boolean(address.phone) ||
              Boolean(address.note);

            return (
              <motion.div key={order.id} variants={staggerItem}>
                <Card className="bg-ecommerce-surface border-ecommerce-border hover:shadow-md transition-shadow duration-200">
                  <CardContent className="p-4 sm:p-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 flex-wrap">
                          <h3 className="font-semibold text-ecommerce-text-primary">
                            {t('homepage.profile.orderNumber', { number: order.id })}
                          </h3>
                          {statusBadge(statusString, STATUS_CONFIG)}
                    
                        </div>
                        <div className="flex items-center gap-4 mt-1.5 text-sm text-ecommerce-text-muted">
                          <span>{t('homepage.profile.orderDate', { date: DateTimeViewer(currentLanguage, order.createdOnUtc) })}</span>
                          <span className="hidden sm:inline">·</span>
                          <span>{t('homepage.profile.itemsLabel', { count: order.items.length })}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
                        <span className="text-base font-bold text-ecommerce-text-primary">
                          {t('homepage.profile.orderTotal', {
                            amount: CurrencyViewer(
                              order.finalPrice || order.totalAmount,
                              order.userCurrencyType,
                            ),
                          })}
                        </span>
                        {canDownloadInvoice(order.paymentStatusId) && (
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-ecommerce-border hover:border-ecommerce-teal hover:text-ecommerce-teal transition-colors shrink-0"
                            disabled={downloadingOrderId === order.id}
                            onClick={() => handleDownloadInvoice(order.id)}
                          >
                            {downloadingOrderId === order.id ? (
                              <Loader2 className="w-3.5 h-3.5 me-1 animate-spin" />
                            ) : (
                              <Download className="w-3.5 h-3.5 me-1" />
                            )}
                            {downloadingOrderId === order.id
                              ? t('homepage.profile.downloadingInvoice')
                              : t('homepage.profile.downloadInvoice')}
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          className="border-ecommerce-border hover:border-ecommerce-red hover:text-ecommerce-red transition-colors shrink-0"
                          onClick={() => toggleExpand(order.id)}
                        >
                          {t('homepage.profile.viewOrder')}
                          {isExpanded ? (
                            <ChevronDown className="w-3.5 h-3.5 ms-1 rtl:rotate-180" />
                          ) : (
                            <ChevronRight className="w-3.5 h-3.5 ms-1 rtl:rotate-180" />
                          )}
                        </Button>
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-ecommerce-border space-y-5">
                        <div className="flex flex-wrap gap-x-4 gap-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-ecommerce-text-muted">
                              {t('homepage.profile.orderStatusLabel')}:
                            </span>
                            {statusBadge(mapOrderStatus(order.orderStatusId), STATUS_CONFIG)}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-ecommerce-text-muted">
                              {t('homepage.profile.paymentStatusLabel')}:
                            </span>
                            {statusBadge(mapPaymentStatus(order.paymentStatusId), PAYMENT_STATUS_CONFIG)}
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-ecommerce-text-muted">
                              {t('homepage.profile.shippingStatusLabel')}:
                            </span>
                            {statusBadge(mapShippingStatus(order.shippingStatusId), SHIPPING_STATUS_CONFIG)}
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="rounded-xl border border-ecommerce-border bg-ecommerce-surface-hover/40 p-3 space-y-2">
                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ecommerce-text-muted">
                              <MapPin className="w-3.5 h-3.5" />
                              {t('homepage.profile.deliveryInfo')}
                            </div>
                            {hasAddress && (
                              <div className="text-sm text-ecommerce-text-secondary space-y-1 min-w-0">
                                {address.location && (
                                  <p className="font-medium text-ecommerce-text-primary break-words">
                                    {address.location}
                                  </p>
                                )}
                                {address.zip && (
                                  <p className="break-words">
                                    {t('homepage.profile.zipCode')}: {address.zip}
                                  </p>
                                )}
                                {address.deliverTo && (
                                  <p className="break-words">
                                    {t('homepage.profile.deliverTo')}: {address.deliverTo}
                                  </p>
                                )}
                                {address.phone && (
                                  <p className="break-words">
                                    {t('homepage.profile.phone')}:{' '}
                                    <span dir="ltr">{address.phone}</span>
                                  </p>
                                )}
                                {address.note && (
                                  <p className="text-xs italic mt-2 pt-2 border-t border-ecommerce-border break-words">
                                    {address.note}
                                  </p>
                                )}
                              </div>
                            )}
                            {order.trackingNumber && (
                              <p className="text-sm text-ecommerce-text-primary">
                                <span className="text-ecommerce-text-muted">
                                  {t('homepage.profile.trackingNumber')}:{' '}
                                </span>
                                <span className="font-mono" dir="ltr">
                                  {order.trackingNumber}
                                </span>
                              </p>
                            )}
                            {!hasAddress && !order.trackingNumber && (
                              <p className="text-sm text-ecommerce-text-muted">—</p>
                            )}
                          </div>

                          <div className="rounded-xl border border-ecommerce-border bg-ecommerce-surface-hover/40 p-3 space-y-2">
                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ecommerce-text-muted">
                              <CreditCard className="w-3.5 h-3.5" />
                              {t('homepage.profile.paymentInfo')}
                            </div>
                            {order.paymentMethodId != null && (
                              <p className="text-sm text-ecommerce-text-primary">
                                <span className="text-ecommerce-text-muted">
                                  {t('homepage.profile.paymentMethod')}:{' '}
                                </span>
                                {withPaymentProvider(
                                  paymentMethodLabelKeys[order.paymentMethodId as PaymentMethod]
                                    ? t(paymentMethodLabelKeys[order.paymentMethodId]) : '—',
                                  order.paymentProviderId,
                                )}
                              </p>
                            )}
                            {(order.storeCreditAmount ?? 0) > 0 && (
                              <div className="rounded-lg bg-ecommerce-teal/5 border border-ecommerce-teal/20 px-2.5 py-2 space-y-1">
                                <p className="text-sm text-ecommerce-teal font-medium flex items-center gap-1.5">
                                  <Wallet className="w-3.5 h-3.5 shrink-0" />
                                  {(order.storeCreditAmount ?? 0) >=
                                  (order.finalPrice || order.totalAmount)
                                    ? t('homepage.profile.paidFullyWithStoreCredit')
                                    : t('homepage.profile.paidPartlyWithStoreCredit')}
                                </p>
                                <p className="text-sm text-ecommerce-text-primary">
                                  <span className="text-ecommerce-text-muted">
                                    {t('homepage.profile.storeCreditApplied')}:{' '}
                                  </span>
                                  {CurrencyViewer(
                                    order.storeCreditAmount ?? 0,
                                    order.userCurrencyType,
                                  )}
                                </p>
                                {Math.max(
                                  0,
                                  (order.finalPrice || order.totalAmount) -
                                    (order.storeCreditAmount ?? 0),
                                ) > 0 && (
                                  <p className="text-sm text-ecommerce-text-primary">
                                    <span className="text-ecommerce-text-muted">
                                      {t('homepage.profile.gatewayPaid')}:{' '}
                                    </span>
                                    {CurrencyViewer(
                                      Math.max(
                                        0,
                                        (order.finalPrice || order.totalAmount) -
                                          (order.storeCreditAmount ?? 0),
                                      ),
                                      order.userCurrencyType,
                                    )}
                                  </p>
                                )}
                              </div>
                            )}
                            {order.paymentDateUtc && (
                              <p className="text-sm text-ecommerce-text-primary">
                                <span className="text-ecommerce-text-muted">
                                  {t('homepage.profile.paymentDate')}:{' '}
                                </span>
                                {DateTimeViewer(currentLanguage, order.paymentDateUtc)}
                              </p>
                            )}
                            {order.paymentTrackingCode && (
                              <p className="text-sm text-ecommerce-text-primary">
                                <span className="text-ecommerce-text-muted">
                                  {t('homepage.profile.paymentTrackingCode')}:{' '}
                                </span>
                                <span className="font-mono" dir="ltr">
                                  {order.paymentTrackingCode}
                                </span>
                              </p>
                            )}
                            {order.paymentMethodId == null &&
                              (order.storeCreditAmount ?? 0) <= 0 &&
                              !order.paymentDateUtc &&
                              !order.paymentTrackingCode && (
                                <p className="text-sm text-ecommerce-text-muted">—</p>
                              )}
                          </div>
                        </div>

                        {(order.visibleOrderNotes?.length ?? 0) > 0 && (
                          <div className="rounded-xl border border-ecommerce-border bg-ecommerce-surface-hover/40 p-3 space-y-3">
                            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ecommerce-text-muted">
                              <MessageSquareText className="w-3.5 h-3.5" />
                              {t('homepage.profile.orderNotes')}
                            </div>
                            <div className="space-y-3">
                              {order.visibleOrderNotes!.map((note) => (
                                <div
                                  key={note.id}
                                  className="border-s-2 border-ecommerce-teal/40 ps-3"
                                >
                                  <p className="text-sm text-ecommerce-text-primary whitespace-pre-wrap">
                                    {note.note}
                                  </p>
                                  <p className="text-xs text-ecommerce-text-muted mt-1">
                                    {DateTimeViewer(currentLanguage, note.createdOnUtc)}
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        <div>
                          <div className="flex items-center gap-2 mb-3 text-xs font-semibold uppercase tracking-wider text-ecommerce-text-muted">
                            <Package className="w-3.5 h-3.5" />
                            {t('homepage.profile.orderItems')}
                          </div>
                          <div className="space-y-3">
                            {order.items.map((item) => {
                              const imagePreview = item.productImagePreview as
                                | FileUploadModel
                                | undefined;
                              const imageSrc = GetImage(imagePreview, true);
                              const lineTotal =
                                item.totalPrice ||
                                item.unitPrice * item.quantity -
                                  (item.discountAmount || 0);

                              return (
                                <div
                                  key={item.id}
                                  className="flex items-start gap-3 py-2 border-b border-ecommerce-border last:border-0"
                                >
                                  <div className="w-14 h-14 rounded-md border border-ecommerce-border overflow-hidden bg-ecommerce-surface-hover shrink-0">
                                    <img
                                      src={imageSrc}
                                      alt={item.productName}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-ecommerce-text-primary">
                                      {item.productName || `Item #${item.id}`}
                                    </p>
                                    {item.productVariant?.sku && (
                                      <p className="text-xs text-ecommerce-text-muted mt-0.5" dir="ltr">
                                        SKU: {item.productVariant.sku}
                                      </p>
                                    )}
                                    <div className="flex flex-wrap gap-1 mt-1">
                                      {item.productVariant?.productAttributes?.map(
                                        (attribute) => (
                                          <Badge
                                            key={attribute.id}
                                            className="bg-ecommerce-emerald/5 text-ecommerce-emerald border-0 text-xs"
                                          >
                                            {attribute.displayName}
                                          </Badge>
                                        ),
                                      )}
                                    </div>
                                    <p className="text-xs text-ecommerce-text-muted mt-1">
                                      {t('homepage.profile.quantity')}: {item.quantity}
                                      {' · '}
                                      {t('homepage.profile.unitPrice')}:{' '}
                                      {CurrencyViewer(
                                        item.unitPrice,
                                        order.userCurrencyType,
                                      )}
                                      {(item.discountAmount ?? 0) > 0 && (
                                        <>
                                          {' · '}
                                          {t('homepage.profile.discount')}:{' '}
                                          {CurrencyViewer(
                                            item.discountAmount,
                                            order.userCurrencyType,
                                          )}
                                        </>
                                      )}
                                    </p>
                                  </div>
                                  <span className="text-sm font-bold text-ecommerce-text-primary shrink-0">
                                    {CurrencyViewer(lineTotal, order.userCurrencyType)}
                                  </span>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <div className="rounded-xl border border-ecommerce-border p-3 sm:max-w-sm sm:ms-auto space-y-2">
                          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ecommerce-text-muted mb-1">
                            <Truck className="w-3.5 h-3.5" />
                            {t('homepage.profile.orderSummary')}
                          </div>
                          <div className="flex justify-between text-sm text-ecommerce-text-secondary">
                            <span>{t('homepage.profile.subtotal')}</span>
                            <span>
                              {CurrencyViewer(order.totalAmount, order.userCurrencyType)}
                            </span>
                          </div>
                          {(order.discountAmount ?? 0) > 0 && (
                            <div className="flex justify-between text-sm text-ecommerce-emerald">
                              <span>{t('homepage.profile.discount')}</span>
                              <span>
                                -{' '}
                                {CurrencyViewer(
                                  order.discountAmount,
                                  order.userCurrencyType,
                                )}
                              </span>
                            </div>
                          )}
                          {(order.shippingAmount ?? 0) > 0 && (
                            <div className="flex justify-between text-sm text-ecommerce-text-secondary">
                              <span>{t('homepage.profile.shipping')}</span>
                              <span>
                                {CurrencyViewer(
                                  order.shippingAmount,
                                  order.userCurrencyType,
                                )}
                              </span>
                            </div>
                          )}
                          {(order.taxAmount ?? 0) > 0 && (
                            <div className="flex justify-between text-sm text-ecommerce-text-secondary">
                              <span>{t('homepage.profile.tax')}</span>
                              <span>
                                {CurrencyViewer(order.taxAmount, order.userCurrencyType)}
                              </span>
                            </div>
                          )}
                          {(order.refundedAmount ?? 0) > 0 && (
                            <div className="flex justify-between text-sm text-orange-500">
                              <span>{t('homepage.profile.refunded')}</span>
                              <span>
                                -{' '}
                                {CurrencyViewer(
                                  order.refundedAmount,
                                  order.userCurrencyType,
                                )}
                              </span>
                            </div>
                          )}
                          <div className="flex justify-between text-sm font-bold text-ecommerce-text-primary pt-2 border-t border-ecommerce-border">
                            <span>{t('homepage.profile.finalTotal')}</span>
                            <span>
                              {CurrencyViewer(
                                order.finalPrice || order.totalAmount,
                                order.userCurrencyType,
                              )}
                            </span>
                          </div>
                          {(order.storeCreditAmount ?? 0) > 0 && (
                            <>
                              <div className="flex justify-between text-sm text-ecommerce-teal">
                                <span className="inline-flex items-center gap-1">
                                  <Wallet className="w-3.5 h-3.5" />
                                  {t('homepage.profile.storeCreditApplied')}
                                </span>
                                <span>
                                  -{' '}
                                  {CurrencyViewer(
                                    order.storeCreditAmount ?? 0,
                                    order.userCurrencyType,
                                  )}
                                </span>
                              </div>
                              {Math.max(
                                0,
                                (order.finalPrice || order.totalAmount) -
                                  (order.storeCreditAmount ?? 0),
                              ) > 0 && (
                                <div className="flex justify-between text-sm font-semibold text-ecommerce-text-primary">
                                  <span>{t('homepage.profile.gatewayPaid')}</span>
                                  <span>
                                    {CurrencyViewer(
                                      Math.max(
                                        0,
                                        (order.finalPrice || order.totalAmount) -
                                          (order.storeCreditAmount ?? 0),
                                      ),
                                      order.userCurrencyType,
                                    )}
                                  </span>
                                </div>
                              )}
                            </>
                          )}
                        </div>

                        {(() => {
                          const orderReturns = returns.filter(
                            (r) => r.orderId === order.id,
                          );
                          const showReturnBtn = canRequestReturn(
                            order,
                            orderReturns,
                          );
                          if (!showReturnBtn && orderReturns.length === 0) {
                            return null;
                          }
                          return (
                            <div className="rounded-xl border border-ecommerce-border p-3 space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <p className="text-xs font-semibold uppercase tracking-wider text-ecommerce-text-muted">
                                  {t('homepage.profile.returns.sectionTitle')}
                                </p>
                                {showReturnBtn && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="border-ecommerce-border hover:border-ecommerce-purple hover:text-ecommerce-purple"
                                    onClick={() => setReturnOrder(order)}>
                                    {t('homepage.profile.returns.requestReturn')}
                                  </Button>
                                )}
                              </div>
                              {orderReturns.length === 0 ? (
                                <p className="text-sm text-ecommerce-text-muted">
                                  {t('homepage.profile.returns.noneForOrder')}
                                </p>
                              ) : (
                                <ul className="space-y-2">
                                  {orderReturns.map((r) => (
                                    <li
                                      key={r.id}
                                      className="rounded-lg border border-ecommerce-border bg-ecommerce-surface-hover/40 px-3 py-2 space-y-1">
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-sm font-medium text-ecommerce-text-primary">
                                          #{r.id}
                                        </span>
                                        <Badge className="border-0 bg-white dark:bg-ecommerce-surface text-ecommerce-text-secondary">
                                          {returnStatusLabel(r.status, t)}
                                        </Badge>
                                      </div>
                                      <p className="text-xs text-ecommerce-text-muted">
                                        {CurrencyViewer(
                                          r.status === OrderReturnStatus.Approved
                                            ? r.approvedAmount
                                            : r.requestedAmount,
                                          order.userCurrencyType,
                                        )}
                                        {' · '}
                                        {DateTimeViewer(
                                          currentLanguage,
                                          r.createdOnUtc,
                                        )}
                                      </p>
                                      {r.reason && (
                                        <p className="text-xs text-ecommerce-text-secondary">
                                          {r.reason}
                                        </p>
                                      )}
                                      {r.adminNote && (
                                        <p className="text-xs text-ecommerce-text-muted">
                                          {t('homepage.profile.returns.adminNote')}:{' '}
                                          {r.adminNote}
                                        </p>
                                      )}
                                      {r.items?.length > 0 && (
                                        <ul className="text-xs text-ecommerce-text-muted space-y-0.5 pt-1">
                                          {r.items.map((item) => (
                                            <li key={item.id}>
                                              {item.productName ||
                                                `#${item.orderItemId}`}{' '}
                                              × {item.quantity}
                                            </li>
                                          ))}
                                        </ul>
                                      )}
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          );
                        })()}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
          {hasMoreOrders && (
            <div className="flex justify-center pt-2">
              <Button
                type="button"
                variant="outline"
                className="border-ecommerce-border"
                disabled={loadingMore}
                onClick={() => void loadMoreOrders()}>
                {loadingMore ? (
                  <Loader2 className="w-4 h-4 animate-spin me-1.5" />
                ) : null}
                {t('homepage.common.loadMore')}
              </Button>
            </div>
          )}
        </motion.div>
      )}

      {returnOrder && session?.user?.accessToken && (
        <ReturnRequestDialog
          order={returnOrder}
          jwt={session.user.accessToken}
          open={Boolean(returnOrder)}
          onClose={() => setReturnOrder(null)}
          onSuccess={() => {
            toast.success(t('homepage.profile.returns.submitted'));
            void loadOrdersAndReturns();
          }}
        />
      )}
    </div>
  );
}
