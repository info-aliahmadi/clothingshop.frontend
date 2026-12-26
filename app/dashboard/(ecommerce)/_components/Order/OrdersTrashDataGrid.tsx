'use client';

import { Box, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';
import TableCard from '@dashboard/_components/TableCard';
import { ReactNode, useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import MaterialTable from '@dashboard/_components/MaterialTable/MaterialTable';
import { DeleteSweep, RestorePage } from '@mui/icons-material';
import RemoveOrder from './RemoveOrder';
import OrderService from '../../_service/OrderService';
import { useSession } from 'next-auth/react';
import { MRT_Row } from 'material-react-table';
import Notify from '@dashboard/_components/@extended/Notify';
import OrderModel from '../../_types/Order/OrderModel';
import { MRT_Column } from '@root/app/types/MRT_Column';
import GridDataBound from '@root/app/types/GridDataBound';
import OrderStatusView from './OrderStatusView';
import PaymentStatusView from './PaymentStatusView';
import OrderUserAvatar from './OrderUserAvatar';

export default function OrdersTrashDataGrid() {
  const t = useTranslations('');
  const { data: session } = useSession();
  const service = new OrderService(session?.accessToken ?? '');

  const [openDelete, setOpenDelete] = useState(false);
  const [row, setRow] = useState<MRT_Row<OrderModel>>();
  const [refetch, setRefetch] = useState<number | undefined>(undefined);
  const [notify, setNotify] = useState<NotifyProps>({ open: false });
  const fieldsName = 'fields.order.';

  const columns = useMemo<MRT_Column<OrderModel>[]>(
    () => [
      {
        accessorKey: 'id',
        header: t(fieldsName + 'id'),
        type: 'number',
        size: 70,
        Cell: ({ renderedCellValue }) => <span># {renderedCellValue}</span>
      },
      {
        accessorKey: 'userName',
        header: t(fieldsName + 'userName'),
        type: 'string',
        size: 200,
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
        size: 100,
        Cell: ({ row }) => row.original.finalPrice.toCurrency(row.original.userCurrencyType)
      },
      {
        accessorKey: 'orderStatusId',
        header: t(fieldsName + 'orderStatusId'),
        type: 'number',
        Cell: ({ row }) => <OrderStatusView status={row.original.orderStatusId} />
      },
      {
        accessorKey: 'paymentStatusId',
        header: t(fieldsName + 'paymentStatusId'),
        type: 'number',
        Cell: ({ row }) => <PaymentStatusView paymentStatus={row.original.paymentStatusId} />
      },
      {
        accessorKey: 'createdOnUtc',
        header: t(fieldsName + 'createdOnUtc'),
        type: 'dateTime',
        size: 130
      }
    ],
    [t]
  );

  const handleRefetch = () => setRefetch(Date.now());

  const handleRestore = (selected: MRT_Row<OrderModel>) => {
    service
      .restoreOrder(selected.original.id)
      .then((result) => {
        if (result.succeeded !== true) {
          setNotify({
            open: true,
            type: 'error',
            description: result.message || t('notification.error-description')
          });
          return;
        }
        handleRefetch();
      })
      .catch((error) => {
        setNotify({ open: true, type: 'error', description: error?.message || error });
      });
  };

  const handleOrderList = useCallback(async (filters: GridDataBound) => {
    return await service.getOrderTrashList(filters);
  }, []);

  const RemoveOrRestore = useCallback(
    ({ row: actionRow }: { row: MRT_Row<OrderModel> }) => (
      <Box sx={{ display: 'flex', gap: '1rem' }}>
        <Tooltip title={t('buttons.remove')}>
          <IconButton
            color="error"
            onClick={() => {
              setRow(actionRow);
              setOpenDelete(true);
            }}
          >
            <DeleteSweep />
          </IconButton>
        </Tooltip>
        <Tooltip title={t('buttons.restore')}>
          <IconButton color="success" onClick={() => handleRestore(actionRow)}>
            <RestorePage />
          </IconButton>
        </Tooltip>
      </Box>
    ),
    [t]
  );

  return (
    <>
      <Notify notify={notify} setNotify={setNotify} />
      <MainCard title={t('pages.cards.ordersTrash-list')}>
        <TableCard>
          <MaterialTable
            refetch={refetch}
            columns={columns}
            dataApi={handleOrderList}
            enableRowActions
            defaultDensity="compact"
            renderRowActions={RemoveOrRestore}
            displayColumnDefOptions={{
              'mrt-row-actions': { size: 100, minSize: 90, maxSize: 120 }
            }}
          />
        </TableCard>
      </MainCard>
      <RemoveOrder row={row} open={openDelete} setOpen={setOpenDelete} refetch={handleRefetch} />
    </>
  );
}
