'use client';

import Box from '@mui/material/Box';
import {Chip, IconButton, Stack, Tooltip} from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';
import TableCard from '@dashboard/_components/TableCard';
import {ReactNode, useCallback, useMemo, useState} from 'react';
import {useTranslations} from 'next-intl';
import MaterialTable from '@dashboard/_components/MaterialTable/MaterialTable';
import {useSession} from 'next-auth/react';
import GiftCardService from '../../_service/GiftCardService';
import GiftCardStatusView from './GiftCardStatusView';
import GiftCardStatusAction, {GiftCardStatusActionMode} from './GiftCardStatusAction';
import OrderUserAvatar from '../Order/OrderUserAvatar';
import AdminGiftCardModel from '../../_types/GiftCard/AdminGiftCardModel';
import {MRT_Column} from '@root/app/types/MRT_Column';
import {MRT_Row} from 'material-react-table';
import GridDataBound from '@root/app/types/GridDataBound';
import {DateTimeViewer} from '@root/utils/DateViewer';
import CONFIG from '@root/config';
import GiftCardStatus, {giftCardStatusLabelKeys} from '@root/app/types/enums/GiftCardStatus';
import {currencyLabelKeys} from '@root/app/types/enums/CurrencyTypes';
import {Block, CheckCircleOutlined, OpenInNew} from '@mui/icons-material';
import {useRouter} from 'next/navigation';

function GiftCardDataGrid() {
  const t = useTranslations('');
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const defaultLanguage = session?.user.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;
  const service = new GiftCardService(jwt ?? '');
  const router = useRouter();

  const [refetch, setRefetch] = useState<number | undefined>(undefined);
  const [statusActionOpen, setStatusActionOpen] = useState(false);
  const [statusActionMode, setStatusActionMode] = useState<GiftCardStatusActionMode>('disable');
  const [row, setRow] = useState<MRT_Row<AdminGiftCardModel>>();

  const fieldsName = 'fields.giftCard.';
  const buttonName = 'buttons.giftCard.';

  const columns = useMemo<MRT_Column<AdminGiftCardModel>[]>(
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
        accessorKey: 'purchasedByUserName',
        header: t(fieldsName + 'purchasedBy'),
        type: 'string',
        size: 180,
        Cell: ({renderedCellValue, row}: {renderedCellValue: ReactNode; row: MRT_Row<AdminGiftCardModel>}) => (
          <Box sx={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
            <OrderUserAvatar value="" avatar={row.original.purchasedByUserAvatar ?? undefined} />
            <Stack spacing={0.25}>
              <span>{(renderedCellValue as string) || '-'}</span>
              {row.original.purchasedByUserEmail && (
                <Box component="span" sx={{fontSize: 12, color: 'text.secondary'}}>
                  {row.original.purchasedByUserEmail}
                </Box>
              )}
            </Stack>
          </Box>
        ),
      },
      {
        accessorKey: 'code',
        header: t(fieldsName + 'code'),
        enableClickToCopy: true,
        type: 'string',
        size: 140,
        Cell: ({row}: {row: MRT_Row<AdminGiftCardModel>}) => (
          <Chip size="small" label={row.original.code} variant="outlined" sx={{fontFamily: 'monospace'}} />
        ),
      },
      {
        accessorKey: 'initialValue',
        header: t(fieldsName + 'initialValue'),
        type: 'number',
        size: 120,
        Cell: ({row}: {row: MRT_Row<AdminGiftCardModel>}) =>
          row.original.initialValue.toCurrency(row.original.currencyType),
      },
      {
        accessorKey: 'remainingValue',
        header: t(fieldsName + 'remainingValue'),
        type: 'number',
        size: 120,
        Cell: ({row}: {row: MRT_Row<AdminGiftCardModel>}) =>
          row.original.remainingValue.toCurrency(row.original.currencyType),
      },
      {
        accessorKey: 'status',
        header: t(fieldsName + 'status'),
        type: 'number',
        size: 130,
        filterVariant: 'select',
        filterSelectOptions: Object.entries(giftCardStatusLabelKeys).map(([value, key]) => ({
          value: Number(value),
          text: t(key),
        })),
        Cell: ({row}: {row: MRT_Row<AdminGiftCardModel>}) => (
          <Box sx={{display: 'flex', alignItems: 'center'}}>
            <GiftCardStatusView status={row.original.status} />
          </Box>
        ),
      },
      {
        accessorKey: 'recipientEmail',
        header: t(fieldsName + 'recipientEmail'),
        type: 'string',
        size: 160,
        Cell: ({row}) => row.original.recipientEmail || '-',
      },
      {
        accessorKey: 'createdOnUtc',
        header: t(fieldsName + 'createdOnUtc'),
        type: 'dateTime',
        size: 150,
        Cell: ({row}) => DateTimeViewer(defaultLanguage, row.original.createdOnUtc),
      },
    ],
    [t, defaultLanguage]
  );

  const handleList = useCallback(async (filters: GridDataBound) => {
    return await service.getAdminList(filters);
  }, []);

  const handleRefetch = () => {
    setRefetch(Date.now());
  };

  const handleOpen = (r: MRT_Row<AdminGiftCardModel>) => {
    router.push(`/dashboard/giftCard/${r.original.id}`);
  };

  const handleStatusAction = (r: MRT_Row<AdminGiftCardModel>, mode: GiftCardStatusActionMode) => {
    setRow(r);
    setStatusActionMode(mode);
    setStatusActionOpen(true);
  };

  const RowActions = useCallback(
    ({row: r}: {row: MRT_Row<AdminGiftCardModel>}) => (
      <Box sx={{display: 'flex', gap: '0.5rem'}}>
        <Tooltip arrow placement="top" title={t(buttonName + 'open')}>
          <IconButton onClick={() => handleOpen(r)}>
            <OpenInNew />
          </IconButton>
        </Tooltip>
        {r.original.status === GiftCardStatus.Active && (
          <Tooltip arrow placement="top" title={t(buttonName + 'disable')}>
            <IconButton color="error" onClick={() => handleStatusAction(r, 'disable')}>
              <Block />
            </IconButton>
          </Tooltip>
        )}
        {r.original.status === GiftCardStatus.Disabled && (
          <Tooltip arrow placement="top" title={t(buttonName + 'enable')}>
            <IconButton color="success" onClick={() => handleStatusAction(r, 'enable')}>
              <CheckCircleOutlined />
            </IconButton>
          </Tooltip>
        )}
      </Box>
    ),
    [t]
  );

  return (
    <>
      <MainCard>
        <TableCard>
          <MaterialTable
            refetch={refetch}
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
      <GiftCardStatusAction
        row={row}
        mode={statusActionMode}
        open={statusActionOpen}
        setOpen={setStatusActionOpen}
        refetch={handleRefetch}
      />
    </>
  );
}

export default GiftCardDataGrid;
