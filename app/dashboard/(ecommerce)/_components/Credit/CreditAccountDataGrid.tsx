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
import OrderUserAvatar from '../Order/OrderUserAvatar';
import AdminStoreCreditAccountListModel from '../../_types/Credit/AdminStoreCreditAccountListModel';
import {MRT_Column} from '@root/app/types/MRT_Column';
import {MRT_Row} from 'material-react-table';
import GridDataBound from '@root/app/types/GridDataBound';
import {DateTimeViewer} from '@root/utils/DateViewer';
import CONFIG from '@root/config';
import {OpenInNew} from '@mui/icons-material';
import {useRouter} from 'next/navigation';

function CreditAccountDataGrid() {
  const t = useTranslations('');
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const defaultLanguage = session?.user.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;
  const service = new CreditService(jwt ?? '');
  const router = useRouter();

  const fieldsName = 'fields.credit.';
  const buttonName = 'buttons.credit.';

  const columns = useMemo<MRT_Column<AdminStoreCreditAccountListModel>[]>(
    () => [
      {
        accessorKey: 'accountId',
        header: t(fieldsName + 'accountId'),
        enableClickToCopy: true,
        type: 'number',
        size: 80,
        Cell: ({renderedCellValue}) => <span># {renderedCellValue}</span>,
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
          row: MRT_Row<AdminStoreCreditAccountListModel>;
        }) => (
          <Box sx={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
            <OrderUserAvatar value="" avatar={row.original.userAvatar ?? undefined} />
            <Stack spacing={0.25}>
              <span>{(renderedCellValue as string) || '-'}</span>
              {row.original.userEmail && (
                <Box component="span" sx={{fontSize: 12, color: 'text.secondary'}}>
                  {row.original.userEmail}
                </Box>
              )}
            </Stack>
          </Box>
        ),
      },
      {
        accessorKey: 'availableBalance',
        header: t(fieldsName + 'availableBalance'),
        type: 'number',
        size: 140,
        Cell: ({row}: {row: MRT_Row<AdminStoreCreditAccountListModel>}) =>
          row.original.availableBalance.toCurrency(row.original.currencyType),
      },
      {
        accessorKey: 'reservedBalance',
        header: t(fieldsName + 'reservedBalance'),
        type: 'number',
        size: 140,
        Cell: ({row}: {row: MRT_Row<AdminStoreCreditAccountListModel>}) =>
          row.original.reservedBalance.toCurrency(row.original.currencyType),
      },
      {
        accessorKey: 'updatedOnUtc',
        header: t(fieldsName + 'updatedOnUtc'),
        type: 'dateTime',
        size: 150,
        Cell: ({row}) => DateTimeViewer(defaultLanguage, row.original.updatedOnUtc),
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
    return await service.getAdminAccountList(filters);
  }, []);

  const RowActions = useCallback(
    ({row: r}: {row: MRT_Row<AdminStoreCreditAccountListModel>}) => (
      <Box sx={{display: 'flex', gap: '0.5rem'}}>
        <Tooltip arrow placement="top" title={t(buttonName + 'viewWallet')}>
          <IconButton
            color="primary"
            onClick={() => router.push(`/dashboard/credit/user/${r.original.userId}`)}>
            <OpenInNew />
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
              size: 80,
              minSize: 80,
              maxSize: 100,
            },
          }}
        />
      </TableCard>
    </MainCard>
  );
}

export default CreditAccountDataGrid;
