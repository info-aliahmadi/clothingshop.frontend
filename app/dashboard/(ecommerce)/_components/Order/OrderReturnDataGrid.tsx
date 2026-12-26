'use client';

import Box from '@mui/material/Box';
import {
  Avatar,
  Button,
  Chip,
  Link,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import {GetImage} from '@root/app/(home)/_lib/utils';
import MainCard from '@dashboard/_components/MainCard';
import TableCard from '@dashboard/_components/TableCard';
import { ReactNode, useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import MaterialTable from '@dashboard/_components/MaterialTable/MaterialTable';
import { useSession } from 'next-auth/react';
import OrderService from '../../_service/OrderService';
import OrderReturnRequestModel, {
  OrderReturnStatus,
  orderReturnStatusLabelKeys,
} from '../../_types/Order/OrderReturnRequestModel';
import { MRT_Column } from '@root/app/types/MRT_Column';
import { MRT_Row } from 'material-react-table';
import GridDataBound from '@root/app/types/GridDataBound';
import { DateTimeViewer } from '@root/utils/DateViewer';
import CONFIG from '@root/config';
import { toast } from 'sonner';
import OrderUserAvatar from './OrderUserAvatar';
import OrderReturnReviewDialog, {
  OrderReturnReviewMode,
} from './OrderReturnReviewDialog';

function statusColor(
  status: OrderReturnStatus,
): 'warning' | 'success' | 'error' | 'default' {
  switch (status) {
    case OrderReturnStatus.Approved:
      return 'success';
    case OrderReturnStatus.Rejected:
      return 'error';
    case OrderReturnStatus.Requested:
      return 'warning';
    default:
      return 'default';
  }
}

function lineAmount(item: {
  quantity: number;
  unitRefundAmount: number;
  lineRefundAmount?: number;
}): number {
  if (item.lineRefundAmount != null && Number.isFinite(item.lineRefundAmount)) {
    return item.lineRefundAmount;
  }
  return Math.round(item.unitRefundAmount * item.quantity);
}

export default function OrderReturnDataGrid() {
  const t = useTranslations('');
  const { data: session } = useSession();
  const jwt = session?.accessToken;
  const defaultLanguage =
    session?.user.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;
  const service = new OrderService(jwt ?? '');
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [dialogRow, setDialogRow] = useState<OrderReturnRequestModel | null>(
    null,
  );
  const [dialogMode, setDialogMode] = useState<OrderReturnReviewMode | null>(
    null,
  );

  const fieldsName = 'fields.orderReturn.';

  const columns = useMemo<MRT_Column<OrderReturnRequestModel>[]>(
    () => [
      {
        accessorKey: 'id',
        header: t(fieldsName + 'id'),
        type: 'number',
        size: 70,
        Cell: ({ renderedCellValue }) => <span># {renderedCellValue}</span>,
      },
      {
        accessorKey: 'orderId',
        header: t(fieldsName + 'orderId'),
        type: 'number',
        size: 100,
        Cell: ({ row }: { row: MRT_Row<OrderReturnRequestModel> }) => (
          <Link
            href={`/dashboard/order/${row.original.orderId}`}
            underline="hover"
            onClick={(e) => e.stopPropagation()}>
            #{row.original.orderId}
          </Link>
        ),
      },
      {
        accessorKey: 'userName',
        header: t(fieldsName + 'user'),
        type: 'string',
        size: 200,
        Cell: ({
          renderedCellValue,
          row,
        }: {
          renderedCellValue: ReactNode;
          row: MRT_Row<OrderReturnRequestModel>;
        }) => (
          <Box sx={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
            <OrderUserAvatar
              value=""
              avatar={row.original.userAvatar ?? undefined}
            />
            <Stack spacing={0.25}>
              <span>{(renderedCellValue as string) || '-'}</span>
              {row.original.userEmail && (
                <Box
                  component="span"
                  sx={{fontSize: 12, color: 'text.secondary'}}>
                  {row.original.userEmail}
                </Box>
              )}
            </Stack>
          </Box>
        ),
      },
      {
        accessorKey: 'status',
        header: t(fieldsName + 'status'),
        type: 'number',
        size: 120,
        filterVariant: 'select',
        filterSelectOptions: Object.entries(orderReturnStatusLabelKeys).map(
          ([value, key]) => ({
            value: Number(value),
            text: t(key),
          }),
        ),
        Cell: ({ row }: { row: MRT_Row<OrderReturnRequestModel> }) => (
          <Chip
            size="small"
            color={statusColor(row.original.status)}
            label={t(
              orderReturnStatusLabelKeys[row.original.status] ??
              fieldsName + 'status',
            )}
          />
        ),
      },
      {
        accessorKey: 'requestedAmount',
        header: t(fieldsName + 'requestedAmount'),
        type: 'number',
        size: 120,
        Cell: ({ row }) =>
          row.original.requestedAmount.toCurrency(CONFIG.DEFAULT_CURRENCY),
      },
      {
        accessorKey: 'approvedAmount',
        header: t(fieldsName + 'approvedAmount'),
        type: 'number',
        size: 120,
        Cell: ({ row }) =>
          row.original.approvedAmount > 0
            ? row.original.approvedAmount.toCurrency(CONFIG.DEFAULT_CURRENCY)
            : '-',
      },
      {
        accessorKey: 'reason',
        header: t(fieldsName + 'reason'),
        type: 'string',
        size: 180,
      },
      {
        accessorKey: 'createdOnUtc',
        header: t(fieldsName + 'createdOnUtc'),
        type: 'dateTime',
        size: 140,
        Cell: ({ row }) =>
          DateTimeViewer(defaultLanguage, row.original.createdOnUtc),
      },
    ],
    [t, defaultLanguage],
  );

  const handleList = useCallback(
    async (filters: GridDataBound) => service.getAdminReturnList(filters),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reloadKey],
  );

  const openDialog = (
    row: OrderReturnRequestModel,
    mode: OrderReturnReviewMode,
  ) => {
    setDialogRow(row);
    setDialogMode(mode);
  };

  const closeDialog = () => {
    if (busyId != null) return;
    setDialogRow(null);
    setDialogMode(null);
  };

  const handleConfirm = async (payload: {
    approvedAmount?: number | null;
    adminNote?: string | null;
  }) => {
    if (!dialogRow || !dialogMode) return;
    setBusyId(dialogRow.id);
    try {
      const result =
        dialogMode === 'approve'
          ? await service.approveReturn({
            returnId: dialogRow.id,
            approvedAmount: payload.approvedAmount,
            adminNote: payload.adminNote,
          })
          : await service.rejectReturn({
            returnId: dialogRow.id,
            adminNote: payload.adminNote,
          });

      if (result.succeeded) {
        toast.success(
          dialogMode === 'approve'
            ? t('buttons.orderReturn.approved')
            : t('buttons.orderReturn.rejected'),
        );
        setDialogRow(null);
        setDialogMode(null);
        setReloadKey((k) => k + 1);
      } else {
        toast.error(result.message || t('notification.error-description'));
      }
    } finally {
      setBusyId(null);
    }
  };

  const RowActions = useCallback(
    ({ row }: { row: MRT_Row<OrderReturnRequestModel> }) => {
      if (row.original.status !== OrderReturnStatus.Requested) {
        return (
          <Box sx={{ fontSize: 12, color: 'text.secondary', px: 1 }}>
            {row.original.adminNote ||
              (row.original.items?.length
                ? t(fieldsName + 'itemsCount', {
                  count: row.original.items.length,
                })
                : '-')}
          </Box>
        );
      }
      return (
        <Stack component="div" direction="row" spacing={1} sx={{ p: 0.5, display: 'flex', alignItems: 'center' }}>
          <Button
            size="small"
            variant="contained"
            color="success"
            disabled={busyId === row.original.id}
            onClick={() => openDialog(row.original, 'approve')}>
            {t('buttons.orderReturn.approve')}
          </Button>
          <Button
            size="small"
            variant="outlined"
            color="error"
            disabled={busyId === row.original.id}
            onClick={() => openDialog(row.original, 'reject')}>
            {t('buttons.orderReturn.reject')}
          </Button>
        </Stack>
      );
    },
    [busyId, t],
  );

  return (
    <MainCard>
      <TableCard>
        <MaterialTable
          key={reloadKey}
          columns={columns}
          dataApi={handleList}
          enableRowActions
          enableExpanding
          renderRowActions={RowActions}
          renderDetailPanel={({ row }) => {
            const data = row.original as OrderReturnRequestModel;
            const items = data.items ?? [];
            return (
              <Box sx={{ p: 2, bgcolor: 'background.default' }}>
                <Stack spacing={2}>
                  <Stack
                    component="div"
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    sx={{ flexWrap: 'wrap' }}>
                    <Typography variant="body2">
                      <Box component="span" color="text.secondary">
                        {t(fieldsName + 'orderId')}:{' '}
                      </Box>
                      <Link
                        href={`/dashboard/order/${data.orderId}`}
                        underline="hover">
                        #{data.orderId}
                      </Link>
                    </Typography>
                    {data.customerNote && (
                      <Typography variant="body2">
                        <Box component="span" color="text.secondary">
                          {t(fieldsName + 'customerNote')}:{' '}
                        </Box>
                        {data.customerNote}
                      </Typography>
                    )}
                    {data.adminNote && (
                      <Typography variant="body2">
                        <Box component="span" color="text.secondary">
                          {t(fieldsName + 'adminNote')}:{' '}
                        </Box>
                        {data.adminNote}
                      </Typography>
                    )}
                    {data.processedOnUtc && (
                      <Typography variant="body2">
                        <Box component="span" color="text.secondary">
                          {t(fieldsName + 'processedOnUtc')}:{' '}
                        </Box>
                        {DateTimeViewer(defaultLanguage, data.processedOnUtc)}
                      </Typography>
                    )}
                  </Stack>

                  <Typography variant="subtitle2">
                    {t(fieldsName + 'items')}
                  </Typography>
                  {items.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">
                      {t(fieldsName + 'itemsEmpty')}
                    </Typography>
                  ) : (
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>{t(fieldsName + 'itemProduct')}</TableCell>
                          <TableCell>{t(fieldsName + 'itemOrderItem')}</TableCell>
                          <TableCell align="right">
                            {t(fieldsName + 'itemQty')}
                          </TableCell>
                          <TableCell align="right">
                            {t(fieldsName + 'itemUnit')}
                          </TableCell>
                          <TableCell align="right">
                            {t(fieldsName + 'itemLine')}
                          </TableCell>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        {items.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 1,
                                }}>
                                <Avatar
                                  alt=""
                                  variant="rounded"
                                  src={GetImage(
                                    item.productImagePreview ?? undefined,
                                    true,
                                  )}
                                  sx={{width: 40, height: 40, flexShrink: 0}}
                                />
                                <span>
                                  {item.productName ||
                                    `#${item.productVariantId}`}
                                </span>
                              </Box>
                            </TableCell>
                            <TableCell>#{item.orderItemId}</TableCell>
                            <TableCell align="right">{item.quantity}</TableCell>
                            <TableCell align="right">
                              {item.unitRefundAmount.toCurrency(
                                CONFIG.DEFAULT_CURRENCY,
                              )}
                            </TableCell>
                            <TableCell align="right">
                              {lineAmount(item).toCurrency(
                                CONFIG.DEFAULT_CURRENCY,
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </Stack>
              </Box>
            );
          }}
          displayColumnDefOptions={{
            'mrt-row-actions': {
              size: 220,
              minSize: 180,
              maxSize: 280,
            },
          }}
        />
      </TableCard>

      <OrderReturnReviewDialog
        open={Boolean(dialogRow && dialogMode)}
        mode={dialogMode}
        row={dialogRow}
        busy={busyId != null}
        onClose={closeDialog}
        onConfirm={(payload) => void handleConfirm(payload)}
      />
    </MainCard>
  );
}
