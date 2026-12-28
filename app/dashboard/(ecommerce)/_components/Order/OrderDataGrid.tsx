'use client';
import {withPaymentProvider} from '@root/app/types/enums/PaymentProvider';

import Box from '@mui/material/Box';
import { Chip, CircularProgress, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';
import TableCard from '@dashboard/_components/TableCard';
import { ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import MaterialTable from '@dashboard/_components/MaterialTable/MaterialTable';
import { useSession } from 'next-auth/react';
import OrderService from '../../_service/OrderService';
import OrderStatusView from './OrderStatusView';
import OrderDetail from './OrderDetail';
import OrderUserAvatar from './OrderUserAvatar';
import PaymentStatusView from './PaymentStatusView';
import ShippingStatusView from './ShippingStatusView';
import DeleteOrder from './DeleteOrder';
import PaymentDetail from './PaymentDetail';
import OrderModel from '../../_types/Order/OrderModel';
import { MRT_Column } from '@root/app/types/MRT_Column';
import { MRT_Row } from 'material-react-table';
import GridDataBound from '@root/app/types/GridDataBound';
import { GridDataBoundFilter } from '@root/app/types/GridDataBoundFilter';
import { DateTimeViewer } from '@root/utils/DateViewer';
import CONFIG from '@root/config';
import OrderStatus, { orderStatusLabelKeys } from '@root/app/types/enums/OrderStatus';
import PaymentStatus, { paymentStatusLabelKeys } from '@root/app/types/enums/PaymentStatus';
import ShippingStatus, { shippingStatusLabelKeys } from '@root/app/types/enums/ShippingStatus';
import PaymentMethod, { paymentMethodLabelKeys } from '@root/app/types/enums/PaymentMethod';
import { shippingMethodLabelKeys } from '@root/app/types/enums/ShippingMethod';
import { currencyLabelKeys } from '@root/app/types/enums/CurrencyTypes';
import {
  AccessTime,
  ContentCopy,
  Delete,
  FileDownload,
  OpenInNew,
  Payment,
  RestoreFromTrash,
} from '@mui/icons-material';
import Notify from '@dashboard/_components/@extended/Notify';
import { useRouter } from 'next/navigation';

const CSV_EXPORT_PAGE_SIZE = 200;

function csvEscape(value: unknown): string {
  if (value == null) return '';
  const text = String(value);
  if (text === '') return '';
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

type QuickFilter = 'all' | 'pending' | 'unpaid' | 'toShip' | 'cancelled' | 'completed';

const QUICK_FILTERS: QuickFilter[] = ['all', 'pending', 'unpaid', 'toShip', 'cancelled', 'completed'];

function OrderDataGrid() {
  const t = useTranslations('');
  const { data: session } = useSession();
  const jwt = session?.accessToken;
  const defaultLanguage = session?.user.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;
  const service = new OrderService(jwt ?? '');
  const router = useRouter();

  const [refetch, setRefetch] = useState<number | undefined>(undefined);
  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [openDelete, setOpenDelete] = useState(false);
  const [openPayment, setOpenPayment] = useState(false);
  const [row, setRow] = useState<MRT_Row<OrderModel>>();
  const [notify, setNotify] = useState<NotifyProps>({ open: false });
  const [exporting, setExporting] = useState(false);

  const fieldsName = 'fields.order.';
  const buttonName = 'buttons.order.';

  useEffect(() => {
    setRefetch(Date.now());
  }, [quickFilter]);

  const statusSelectOptions = useCallback(
    (labelKeys: Record<number, string>) =>
      Object.entries(labelKeys).map(([value, key]) => ({
        value: Number(value),
        text: t(key)
      })),
    [t]
  );

  const columns = useMemo<MRT_Column<OrderModel>[]>(
    () => [
      {
        accessorKey: 'id',
        header: t(fieldsName + 'id'),
        enableClickToCopy: true,
        type: 'number',
        size: 70,
        minSize: 60,
        maxSize: 90,
        Cell: ({ renderedCellValue }) => <span># {renderedCellValue}</span>
      },
      {
        accessorKey: 'userName',
        header: t(fieldsName + 'userName'),
        enableClickToCopy: true,
        type: 'string',
        size: 200,
        minSize: 140,
        Cell: ({ renderedCellValue, row }: { renderedCellValue: ReactNode; row: MRT_Row<OrderModel> }) => (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <OrderUserAvatar value="" avatar={row.original.userAvatar} />
            <Stack spacing={0.25}>
              <span>{(renderedCellValue as string) || '-'}</span>
              {row.original.userEmail && (
                <Typography variant="caption" color="text.secondary" component="span">
                  {row.original.userEmail}
                </Typography>
              )}
            </Stack>
          </Box>
        )
      },
      {
        accessorKey: 'finalPrice',
        header: t(fieldsName + 'finalPrice'),
        type: 'number',
        size: 140,
        minSize: 110,
        maxSize: 180,
        Cell: ({ row }: { row: MRT_Row<OrderModel> }) => {
          const credit = row.original.storeCreditAmount ?? 0;
          const wrap = row.original.giftWrap;
          const wrapAmount = row.original.giftWrapAmount ?? 0;
          return (
            <Stack spacing={0.25}>
              <span>{row.original.finalPrice.toCurrency(row.original.userCurrencyType)}</span>
              {wrap && (
                <Chip
                  size="small"
                  color="secondary"
                  variant="outlined"
                  sx={{ height: 20, fontSize: 11, alignSelf: 'flex-start' }}
                  label={
                    wrapAmount > 0
                      ? `${t(fieldsName + 'giftWrap')}: ${wrapAmount.toCurrency(row.original.userCurrencyType)}`
                      : t(fieldsName + 'giftWrapFree')
                  }
                />
              )}
              {credit > 0 && (
                <Chip
                  size="small"
                  color={
                    credit >= row.original.finalPrice ? 'success' : 'info'
                  }
                  variant="outlined"
                  sx={{ height: 20, fontSize: 11, alignSelf: 'flex-start' }}
                  label={
                    credit >= row.original.finalPrice
                      ? t(fieldsName + 'paidFullyWithStoreCredit')
                      : `${t(fieldsName + 'storeCreditAmount')}: ${credit.toCurrency(row.original.userCurrencyType)}`
                  }
                />
              )}
            </Stack>
          );
        }
      },
      // {
      //   accessorKey: 'storeCreditAmount',
      //   header: t(fieldsName + 'storeCreditAmount'),
      //   type: 'number',
      //   size: 110,
      //   minSize: 90,
      //   maxSize: 140,
      //   Cell: ({ row }: { row: MRT_Row<OrderModel> }) => {
      //     const credit = row.original.storeCreditAmount ?? 0;
      //     if (credit <= 0) return '-';
      //     return credit.toCurrency(row.original.userCurrencyType);
      //   }
      // },
      {
        accessorKey: 'orderStatusId',
        header: t(fieldsName + 'orderStatusId'),
        type: 'number',
        size: 120,
        minSize: 100,
        maxSize: 150,
        filterVariant: 'select',
        filterSelectOptions: statusSelectOptions(orderStatusLabelKeys),
        Cell: ({ row }: { row: MRT_Row<OrderModel> }) => <OrderStatusView status={row.original.orderStatusId} />
      },
      {
        accessorKey: 'paymentStatusId',
        header: t(fieldsName + 'paymentStatusId'),
        type: 'number',
        size: 110,
        minSize: 90,
        maxSize: 140,
        filterVariant: 'select',
        filterSelectOptions: statusSelectOptions(paymentStatusLabelKeys),
        Cell: ({ row }: { row: MRT_Row<OrderModel> }) => <PaymentStatusView paymentStatus={row.original.paymentStatusId} />
      },
      // {
      //   accessorKey: 'paymentMethodId',
      //   header: t(fieldsName + 'paymentMethodId'),
      //   type: 'number',
      //   size: 110,
      //   minSize: 90,
      //   maxSize: 140,
      //   filterVariant: 'select',
      //   filterSelectOptions: statusSelectOptions(paymentMethodLabelKeys),
      //   Cell: ({ row }) => {
      //     const method = row.original.paymentMethodId;
      //     if (method == null) return '-';
      //     const key = paymentMethodLabelKeys[method as PaymentMethod];
      //     return key ? t(key) : method;
      //   }
      // },
      {
        accessorKey: 'shippingStatusId',
        header: t(fieldsName + 'shippingStatusId'),
        type: 'number',
        size: 130,
        minSize: 100,
        maxSize: 160,
        filterVariant: 'select',
        filterSelectOptions: statusSelectOptions(shippingStatusLabelKeys),
        Cell: ({ row }: { row: MRT_Row<OrderModel> }) => <ShippingStatusView status={row.original.shippingStatusId} />
      },
      // {
      //   accessorKey: 'trackingNumber',
      //   header: t(fieldsName + 'trackingNumber'),
      //   type: 'string',
      //   enableClickToCopy: true,
      //   size: 150,
      //   minSize: 120,
      //   maxSize: 200,
      //   Cell: ({ row }) => (
      //     <Stack spacing={0.25}>
      //       <span>{row.original.trackingNumber || '-'}</span>
      //       {row.original.recipientName && (
      //         <Typography variant="caption" color="text.secondary" component="span">
      //           {row.original.recipientName}
      //         </Typography>
      //       )}
      //     </Stack>
      //   )
      // },
      {
        accessorKey: 'createdOnUtc',
        header: t(fieldsName + 'createdOnPaymentOnUtc'),
        type: 'dateTime',
        size: 150,
        minSize: 130,
        maxSize: 200,
        Cell: ({ row }: { row: MRT_Row<OrderModel> }) => (
          <Stack spacing={0.5}>
            <Tooltip title={t(fieldsName + 'createdOnUtc')} arrow placement="top">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <AccessTime sx={{ fontSize: 18, color: 'text.secondary' }} />
                <span>{DateTimeViewer(defaultLanguage, row.original.createdOnUtc)}</span>
              </Box>
            </Tooltip>
            <Tooltip title={t(fieldsName + 'paymentDateUtc')} arrow placement="top">
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Payment sx={{ fontSize: 18, color: 'text.secondary' }} />
                <strong>
                  {row.original.paymentDateUtc
                    ? DateTimeViewer(defaultLanguage, row.original.paymentDateUtc)
                    : '-'}
                </strong>
              </Box>
            </Tooltip>
          </Stack>
        )
      }
    ],
    [t, defaultLanguage, statusSelectOptions]
  );

  const applyQuickFilter = (bound: GridDataBoundFilter, filter: QuickFilter) => {
    if (filter === 'all') return;

    const filters = bound.getFilters().filter(
      (f) => !['orderStatusId', 'paymentStatusId', 'shippingStatusId'].includes(f.id)
    );
    bound.filters = JSON.stringify(filters);

    switch (filter) {
      case 'pending':
        bound.addFilter('orderStatusId', OrderStatus.Pending, 'equals', 'number');
        break;
      case 'unpaid':
        bound.addFilter('paymentStatusId', PaymentStatus.Pending, 'equals', 'number');
        break;
      case 'toShip':
        bound.addFilter('shippingStatusId', ShippingStatus.NotYetShipped, 'equals', 'number');
        break;
      case 'cancelled':
        bound.addFilter('orderStatusId', OrderStatus.Cancelled, 'equals', 'number');
        break;
      case 'completed':
        bound.addFilter('orderStatusId', OrderStatus.Complete, 'equals', 'number');
        break;
    }
  };

  const handleRefetch = () => {
    setRefetch(Date.now());
  };

  const handleOrderList = useCallback(
    async (filters: GridDataBound) => {
      const bound = new GridDataBoundFilter(filters);
      applyQuickFilter(bound, quickFilter);
      return await service.getOrderList(bound);
    },
    [quickFilter]
  );

  const handleDeleteRow = (selected: MRT_Row<OrderModel>) => {
    setRow(selected);
    setOpenDelete(true);
  };

  const handlePaymentRow = (selected: MRT_Row<OrderModel>) => {
    setRow(selected);
    setOpenPayment(true);
  };

  const handleCopyTracking = async (selected: MRT_Row<OrderModel>) => {
    const tracking = selected.original.trackingNumber;
    if (!tracking) {
      setNotify({ open: true, type: 'error', description: t('fields.order.noTracking') });
      return;
    }
    try {
      await navigator.clipboard.writeText(tracking);
      setNotify({ open: true, description: t('buttons.copyLinkDone') });
    } catch {
      setNotify({ open: true, type: 'error', description: t('notification.error-description') });
    }
  };

  const resolveEnumLabel = useCallback(
    (labelKeys: Record<number, string>, value: number | null | undefined) => {
      if (value == null) return '';
      const key = labelKeys[value];
      return key ? t(key) : String(value);
    },
    [t]
  );

  const handleExportCsv = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const rows: OrderModel[] = [];
      let pageIndex = 0;
      let totalPages = 1;

      while (pageIndex < totalPages) {
        const bound = new GridDataBoundFilter({pageIndex, pageSize: CSV_EXPORT_PAGE_SIZE});
        applyQuickFilter(bound, quickFilter);
        const result = await service.getOrderList(bound);
        if (result.succeeded !== true || !result.data) {
          setNotify({
            open: true,
            type: 'error',
            description: result.message || t('notification.error-description'),
          });
          return;
        }

        const pageItems = result.data.items ?? [];
        rows.push(...pageItems);
        totalPages = Math.max(result.data.totalPages || 1, 1);
        pageIndex += 1;

        if (!pageItems.length) break;
        if (pageIndex > 100) break;
      }

      if (!rows.length) {
        setNotify({open: true, type: 'error', description: t('fields.order.exportEmpty')});
        return;
      }

      const f = fieldsName;
      const header = [
        t(f + 'id'),
        t(f + 'userName'),
        t(f + 'userEmail'),
        t(f + 'recipientName'),
        t(f + 'email'),
        t(f + 'phoneNumber'),
        t(f + 'shippingAddressSnapshot'),
        t(f + 'orderStatusId'),
        t(f + 'paymentStatusId'),
        t(f + 'paymentMethodId'),
        t(f + 'shippingStatusId'),
        t(f + 'shippingMethodId'),
        t(f + 'userCurrencyType'),
        t(f + 'totalAmount'),
        t(f + 'discountAmount'),
        t(f + 'shippingAmount'),
        t(f + 'taxAmount'),
        t(f + 'finalPrice'),
        t(f + 'storeCreditAmount'),
        t(f + 'gatewayPaid'),
        t(f + 'refundedAmount'),
        t(f + 'paymentTrackingCode'),
        t(f + 'transactionTrackingCode'),
        t(f + 'trackingNumber'),
        t(f + 'paymentDateUtc'),
        t(f + 'createdOnUtc'),
        t(f + 'customerIp'),
      ];

      const lines = rows.map((o) =>
        [
          o.id,
          o.userName ?? '',
          o.userEmail ?? '',
          o.recipientName ?? '',
          o.recipientEmail ?? '',
          o.recipientPhone ?? '',
          o.addressSnapshot ?? '',
          resolveEnumLabel(orderStatusLabelKeys, o.orderStatusId),
          resolveEnumLabel(paymentStatusLabelKeys, o.paymentStatusId),
          withPaymentProvider(resolveEnumLabel(paymentMethodLabelKeys, o.paymentMethodId), o.paymentProviderId),
          resolveEnumLabel(shippingStatusLabelKeys, o.shippingStatusId),
          resolveEnumLabel(shippingMethodLabelKeys, o.shippingMethodId),
          resolveEnumLabel(currencyLabelKeys, o.userCurrencyType),
          o.totalAmount,
          o.discountAmount,
          o.shippingAmount,
          o.taxAmount,
          o.finalPrice,
          o.storeCreditAmount ?? 0,
          Math.max(0, o.finalPrice - (o.storeCreditAmount ?? 0)),
          o.refundedAmount,
          o.paymentTrackingCode ?? '',
          o.transactionTrackingCode ?? '',
          o.trackingNumber ?? '',
          o.paymentDateUtc ? DateTimeViewer(defaultLanguage, o.paymentDateUtc) : '',
          o.createdOnUtc ? DateTimeViewer(defaultLanguage, o.createdOnUtc) : '',
          o.customerIp ?? '',
        ]
          .map(csvEscape)
          .join(',')
      );

      // BOM so Excel opens UTF-8 (Persian/Arabic) correctly
      const csv = `\uFEFF${[header.map(csvEscape).join(','), ...lines].join('\n')}`;
      const blob = new Blob([csv], {type: 'text/csv;charset=utf-8;'});
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `orders-${Date.now()}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error: any) {
      setNotify({
        open: true,
        type: 'error',
        description: error?.message || t('notification.error-description'),
      });
    } finally {
      setExporting(false);
    }
  };

  const RowActions = useCallback(
    ({ row: actionRow }: { row: MRT_Row<OrderModel> }) => (
      <Box sx={{ display: 'flex', gap: '2px' }}>
        <Tooltip arrow placement="top" title={t(buttonName + 'open')}>
          <IconButton size="small" onClick={() => router.push(`/dashboard/order/${actionRow.original.id}`)}>
            <OpenInNew fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip arrow placement="top" title={t(buttonName + 'payment')}>
          <IconButton color="primary" size="small" onClick={() => handlePaymentRow(actionRow)}>
            <Payment fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip arrow placement="top" title={t(buttonName + 'copyTracking')}>
          <IconButton size="small" onClick={() => handleCopyTracking(actionRow)}>
            <ContentCopy fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip arrow placement="top" title={t(buttonName + 'delete')}>
          <IconButton color="error" size="small" onClick={() => handleDeleteRow(actionRow)}>
            <Delete fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    ),
    [t, router]
  );

  const OrderHeader = () => (
    <Stack spacing={1}>
      <Stack direction="row" sx={{ flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }} spacing={1} useFlexGap>
        <Stack direction="row" sx={{ flexWrap: 'wrap' }} spacing={1} useFlexGap>
          {QUICK_FILTERS.map((filter) => (
            <Chip
              key={filter}
              clickable
              size="small"
              color={quickFilter === filter ? 'primary' : 'default'}
              variant={quickFilter === filter ? 'filled' : 'outlined'}
              label={t(`fields.order.quickFilters.${filter}`)}
              onClick={() => setQuickFilter(filter)}
            />
          ))}
        </Stack>
        <Stack direction="row" spacing={1}>
          <Chip
            clickable
            component="a"
            href="/dashboard/order/trash-list"
            target="_blank"
            icon={<RestoreFromTrash />}
            label={t(buttonName + 'trash')}
            variant="outlined"
            size="small"
            color="error"
            sx={{ borderRadius: '16px' }}
          />
          <Chip
            clickable={!exporting}
            disabled={exporting}
            icon={
              exporting ? (
                <CircularProgress size={14} color="inherit" />
              ) : (
                <FileDownload />
              )
            }
            label={
              exporting
                ? t(buttonName + 'exporting')
                : t(buttonName + 'export')
            }
            variant="outlined"
            size="small"
            color="primary"
            onClick={handleExportCsv}
            sx={{borderRadius: '16px'}}
          />
        </Stack>
      </Stack>
    </Stack>
  );

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />
      <MainCard title={<OrderHeader />}>
        <TableCard>
          <MaterialTable
            refetch={refetch}
            columns={columns}
            dataApi={handleOrderList}
            enableRowActions
            defaultDensity="compact"
            renderRowActions={RowActions}
            renderDetailPanel={({ row: detailRow }) => <OrderDetail row={detailRow} refetch={handleRefetch} />}
            displayColumnDefOptions={{
              'mrt-row-actions': {
                size: 140,
                minSize: 120,
                maxSize: 160
              },
              'mrt-row-expand': {
                size: 40,
                minSize: 36,
                maxSize: 48
              }
            }}
          />
        </TableCard>
      </MainCard>
      <DeleteOrder row={row} open={openDelete} setOpen={setOpenDelete} refetch={handleRefetch} />
      <PaymentDetail
        orderId={row?.original.id ?? 0}
        finalPrice={row?.original.finalPrice ?? 0}
        storeCreditAmount={row?.original.storeCreditAmount ?? 0}
        currency={row?.original.userCurrencyType}
        open={openPayment}
        setOpen={setOpenPayment}
      />
    </>
  );
}

export default OrderDataGrid;
