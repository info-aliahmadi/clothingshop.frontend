'use client';

// material-ui
import {
  Box,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import {useRouter} from 'next/navigation';
import {useTranslations} from 'next-intl';

import OrderStatusView from '@dashboard/(ecommerce)/_components/Order/OrderStatusView';
import {AdminDashboardRecentOrderModel} from '@dashboard/_types/Dashboard/AdminDashboardOverviewModel';
import '@root/utils/extensions/numberExtensions';

interface OrdersTableProps {
  orders: AdminDashboardRecentOrderModel[];
}

export default function OrdersTable({orders}: OrdersTableProps) {
  const t = useTranslations('');
  const router = useRouter();

  const headCells = [
    {
      id: 'id',
      align: 'left' as const,
      label: t('pages.dashboardHome.table.orderId'),
    },
    {
      id: 'userName',
      align: 'left' as const,
      label: t('pages.dashboardHome.table.customer'),
    },
    {
      id: 'orderStatusId',
      align: 'left' as const,
      label: t('pages.dashboardHome.table.status'),
    },
    {
      id: 'finalPrice',
      align: 'right' as const,
      label: t('pages.dashboardHome.table.amount'),
    },
  ];

  return (
    <Box>
      <TableContainer
        sx={{
          width: '100%',
          overflowX: 'auto',
          position: 'relative',
          display: 'block',
          maxWidth: '100%',
          '& td, & th': {whiteSpace: 'nowrap'},
        }}>
        <Table
          aria-labelledby="tableTitle"
          sx={{
            '& .MuiTableCell-root:first-of-type': {
              pl: 2,
            },
            '& .MuiTableCell-root:last-of-type': {
              pr: 3,
            },
          }}>
          <TableHead>
            <TableRow>
              {headCells.map((headCell) => (
                <TableCell key={headCell.id} align={headCell.align}>
                  {headCell.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} align="center">
                  <Typography color="textSecondary" sx={{py: 3}}>
                    {t('pages.dashboardHome.noRecentOrders')}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              orders.map((row) => (
                <TableRow
                  hover
                  sx={{
                    cursor: 'pointer',
                    '&:last-child td, &:last-child th': {border: 0},
                  }}
                  tabIndex={0}
                  key={row.id}
                  onClick={() => router.push(`/dashboard/order/${row.id}`)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      router.push(`/dashboard/order/${row.id}`);
                    }
                  }}>
                  <TableCell component="th" scope="row" align="left">
                    <Typography
                      component="span"
                      color="primary"
                      sx={{fontWeight: 500}}>
                      #{row.id}
                    </Typography>
                  </TableCell>
                  <TableCell align="left">{row.userName || '-'}</TableCell>
                  <TableCell align="left">
                    <Stack direction="row" sx={{alignItems: 'center'}}>
                      <OrderStatusView status={row.orderStatusId} />
                    </Stack>
                  </TableCell>
                  <TableCell align="right">
                    {Number(row.finalPrice).toCurrency(row.userCurrencyType)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
