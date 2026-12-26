'use client';

import Box from '@mui/material/Box';
import {IconButton, Stack, Tooltip} from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';
import TableCard from '@dashboard/_components/TableCard';
import {ReactNode, useCallback, useMemo} from 'react';
import {useTranslations} from 'next-intl';
import MaterialTable from '@dashboard/_components/MaterialTable/MaterialTable';
import {useSession} from 'next-auth/react';
import CreditService from '../../_service/CreditService';
import AdminCreditTopUpModel from '../../_types/Credit/AdminCreditTopUpModel';
import PaymentStatusView from '../Order/PaymentStatusView';
import {MRT_Column} from '@root/app/types/MRT_Column';
import {MRT_Row} from 'material-react-table';
import GridDataBound from '@root/app/types/GridDataBound';
import {DateTimeViewer} from '@root/utils/DateViewer';
import CONFIG from '@root/config';
import {paymentStatusLabelKeys} from '@root/app/types/enums/PaymentStatus';
import {currencyLabelKeys} from '@root/app/types/enums/CurrencyTypes';
import {AccountBalanceWallet, OpenInNew} from '@mui/icons-material';
import {useRouter} from 'next/navigation';

function CreditTopUpDataGrid() {
  const t = useTranslations('');
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const defaultLanguage = session?.user.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;
  const service = new CreditService(jwt ?? '');
  const router = useRouter();

  const fieldsName = 'fields.credit.';
  const buttonName = 'buttons.credit.';

  const columns = useMemo<MRT_Column<AdminCreditTopUpModel>[]>(
    () => [
      {
        accessorKey: 'id',
        header: t(fieldsName + 'id'),
        enableClickToCopy: true,
        type: 'number',
        size: 70,
        Cell: ({renderedCellValue}) => <span># {renderedCellValue}</span>,
      },
      {
        accessorKey: 'userName',
        header: t(fieldsName + 'user'),
        type: 'string',
        size: 160,
        Cell: ({
          renderedCellValue,
          row,
        }: {
          renderedCellValue: ReactNode;
          row: MRT_Row<AdminCreditTopUpModel>;
        }) => (
          <Stack spacing={0.25}>
            <span>{renderedCellValue || '-'}</span>
            {row.original.userEmail && (
              <Box component="span" sx={{fontSize: 12, color: 'text.secondary'}}>
                {row.original.userEmail}
              </Box>
            )}
          </Stack>
        ),
      },
      {
        accessorKey: 'amount',
        header: t(fieldsName + 'amount'),
        type: 'number',
        size: 120,
        Cell: ({row}: {row: MRT_Row<AdminCreditTopUpModel>}) =>
          row.original.amount.toCurrency(row.original.currencyType),
      },
      {
        accessorKey: 'paymentStatusId',
        header: t(fieldsName + 'paymentStatusId'),
        type: 'number',
        size: 130,
        filterVariant: 'select',
        filterSelectOptions: Object.entries(paymentStatusLabelKeys).map(
          ([value, key]) => ({
            value: Number(value),
            text: t(key),
          }),
        ),
        Cell: ({row}: {row: MRT_Row<AdminCreditTopUpModel>}) => (
          <PaymentStatusView paymentStatus={row.original.paymentStatusId} />
        ),
      },
      {
        accessorKey: 'paymentTrackingCode',
        header: t(fieldsName + 'paymentTrackingCode'),
        type: 'string',
        size: 140,
        Cell: ({row}) => row.original.paymentTrackingCode || '-',
      },
      {
        accessorKey: 'createdOnUtc',
        header: t(fieldsName + 'createdOnUtc'),
        type: 'dateTime',
        size: 150,
        Cell: ({row}) => DateTimeViewer(defaultLanguage, row.original.createdOnUtc),
      },
    ],
    [t, defaultLanguage],
  );

  const handleList = useCallback(async (filters: GridDataBound) => {
    return await service.getAdminTopUpList(filters);
  }, []);

  const RowActions = useCallback(
    ({row: r}: {row: MRT_Row<AdminCreditTopUpModel>}) => (
      <Box sx={{display: 'flex', gap: '0.5rem'}}>
        <Tooltip arrow placement="top" title={t(buttonName + 'open')}>
          <IconButton onClick={() => router.push(`/dashboard/credit/topUp/${r.original.id}`)}>
            <OpenInNew />
          </IconButton>
        </Tooltip>
        <Tooltip arrow placement="top" title={t(buttonName + 'viewWallet')}>
          <IconButton
            color="primary"
            onClick={() => router.push(`/dashboard/credit/user/${r.original.userId}`)}>
            <AccountBalanceWallet />
          </IconButton>
        </Tooltip>
      </Box>
    ),
    [t, router],
  );

  return (
    <MainCard>
      <TableCard>
        <MaterialTable
          columns={columns}
          dataApi={handleList}
          enableRowActions
          renderRowActions={RowActions}
          displayColumnDefOptions={{
            'mrt-row-actions': {
              size: 100,
              minSize: 100,
              maxSize: 120,
            },
          }}
        />
      </TableCard>
    </MainCard>
  );
}

export default CreditTopUpDataGrid;
