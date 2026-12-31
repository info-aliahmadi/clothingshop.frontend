'use client';

import {useShopSettings} from '@root/app/ShopSettingsProvider';
import Box from '@mui/material/Box';
import {Button, Chip, Stack} from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';
import TableCard from '@dashboard/_components/TableCard';
import {ReactNode, useCallback, useMemo, useState} from 'react';
import {useTranslations} from 'next-intl';
import MaterialTable from '@dashboard/_components/MaterialTable/MaterialTable';
import {useSession} from 'next-auth/react';
import CreditService from '../../_service/CreditService';
import CreditWithdrawalRequestModel, {
  CreditWithdrawalStatus,
  creditWithdrawalStatusLabelKeys,
} from '../../_types/Credit/CreditWithdrawalRequestModel';
import {MRT_Column} from '@root/app/types/MRT_Column';
import {MRT_Row} from 'material-react-table';
import GridDataBound from '@root/app/types/GridDataBound';
import {DateTimeViewer} from '@root/utils/DateViewer';
import CONFIG from '@root/config';
import {toast} from 'sonner';
import OrderUserAvatar from '../Order/OrderUserAvatar';
import CreditWithdrawalReviewDialog, {
  CreditWithdrawalReviewMode,
} from './CreditWithdrawalReviewDialog';
import CreditUserPaymentAccountsDialog from './CreditUserPaymentAccountsDialog';

function statusColor(
  status: CreditWithdrawalStatus,
): 'warning' | 'success' | 'error' | 'default' {
  switch (status) {
    case CreditWithdrawalStatus.Paid:
      return 'success';
    case CreditWithdrawalStatus.Rejected:
      return 'error';
    case CreditWithdrawalStatus.Requested:
      return 'warning';
    default:
      return 'default';
  }
}

export default function CreditWithdrawalDataGrid() {
  const {currencyType: shopCurrency} = useShopSettings();
  const t = useTranslations('');
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const defaultLanguage =
    session?.user.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;
  const service = new CreditService(jwt ?? '');
  const [reloadKey, setReloadKey] = useState(0);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [dialogRow, setDialogRow] =
    useState<CreditWithdrawalRequestModel | null>(null);
  const [dialogMode, setDialogMode] =
    useState<CreditWithdrawalReviewMode | null>(null);
  const [accountsRow, setAccountsRow] =
    useState<CreditWithdrawalRequestModel | null>(null);
  const fieldsName = 'fields.creditWithdrawal.';

  const columns = useMemo<MRT_Column<CreditWithdrawalRequestModel>[]>(
    () => [
      {
        accessorKey: 'id',
        header: t(fieldsName + 'id'),
        type: 'number',
        size: 70,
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
          row: MRT_Row<CreditWithdrawalRequestModel>;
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
        accessorKey: 'amount',
        header: t(fieldsName + 'amount'),
        type: 'number',
        size: 120,
        Cell: ({row}) =>
          row.original.amount.toCurrency(row.original.currencyType || shopCurrency),
      },
      {
        accessorKey: 'status',
        header: t(fieldsName + 'status'),
        type: 'number',
        size: 120,
        filterVariant: 'select',
        filterSelectOptions: Object.entries(creditWithdrawalStatusLabelKeys).map(
          ([value, key]) => ({
            value: Number(value),
            text: t(key),
          }),
        ),
        Cell: ({row}: {row: MRT_Row<CreditWithdrawalRequestModel>}) => (
          <Chip
            size="small"
            color={statusColor(row.original.status)}
            label={t(
              creditWithdrawalStatusLabelKeys[row.original.status] ??
                fieldsName + 'status',
            )}
          />
        ),
      },
      {
        accessorKey: 'accountHolderName',
        header: t(fieldsName + 'accountHolderName'),
        type: 'string',
        size: 140,
      },
      {
        accessorKey: 'ibanOrCard',
        header: t(fieldsName + 'ibanOrCard'),
        type: 'string',
        size: 160,
        Cell: ({row}) => (
          <Box component="span" dir="ltr">
            {row.original.ibanOrCard}
          </Box>
        ),
      },
      {
        accessorKey: 'createdOnUtc',
        header: t(fieldsName + 'createdOnUtc'),
        type: 'dateTime',
        size: 140,
        Cell: ({row}) =>
          DateTimeViewer(defaultLanguage, row.original.createdOnUtc),
      },
    ],
    [t, defaultLanguage],
  );

  const handleList = useCallback(
    async (filters: GridDataBound) => service.getAdminWithdrawalList(filters),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reloadKey],
  );

  const openDialog = (
    row: CreditWithdrawalRequestModel,
    mode: CreditWithdrawalReviewMode,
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
    payoutReference?: string | null;
    adminNote?: string | null;
  }) => {
    if (!dialogRow || !dialogMode) return;
    setBusyId(dialogRow.id);
    try {
      const result =
        dialogMode === 'paid'
          ? await service.markWithdrawalPaid({
              withdrawalId: dialogRow.id,
              payoutReference: payload.payoutReference,
              adminNote: payload.adminNote,
            })
          : await service.rejectWithdrawal({
              withdrawalId: dialogRow.id,
              adminNote: payload.adminNote,
            });

      if (result.succeeded) {
        toast.success(
          dialogMode === 'paid'
            ? t('buttons.creditWithdrawal.paid')
            : t('buttons.creditWithdrawal.rejected'),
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
    ({row}: {row: MRT_Row<CreditWithdrawalRequestModel>}) => {
      const accountsBtn = (
        <Button
          size="small"
          variant="outlined"
          color="info"
          onClick={() => setAccountsRow(row.original)}>
          {t('buttons.creditWithdrawal.paymentAccounts')}
        </Button>
      );

      if (row.original.status !== CreditWithdrawalStatus.Requested) {
        return (
          <Stack
            component="div"
            direction="row"
            spacing={1}
            sx={{p: 0.5, display: 'flex', alignItems: 'center'}}>
            {accountsBtn}
            <Box sx={{fontSize: 12, color: 'text.secondary', px: 1}}>
              {row.original.adminNote ||
                row.original.payoutReference ||
                '-'}
            </Box>
          </Stack>
        );
      }
      return (
        <Stack
          component="div"
          direction="row"
          spacing={1}
          sx={{p: 0.5, display: 'flex', alignItems: 'center', flexWrap: 'wrap'}}>
          {accountsBtn}
          <Button
            size="small"
            variant="contained"
            color="success"
            disabled={busyId === row.original.id}
            onClick={() => openDialog(row.original, 'paid')}>
            {t('buttons.creditWithdrawal.markPaid')}
          </Button>
          <Button
            size="small"
            variant="outlined"
            color="error"
            disabled={busyId === row.original.id}
            onClick={() => openDialog(row.original, 'reject')}>
            {t('buttons.creditWithdrawal.reject')}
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
          renderRowActions={RowActions}
          displayColumnDefOptions={{
            'mrt-row-actions': {
              size: 320,
              minSize: 240,
              maxSize: 400,
            },
          }}
        />
      </TableCard>

      <CreditWithdrawalReviewDialog
        open={Boolean(dialogRow && dialogMode)}
        mode={dialogMode}
        row={dialogRow}
        busy={busyId != null}
        onClose={closeDialog}
        onConfirm={(payload) => void handleConfirm(payload)}
      />

      <CreditUserPaymentAccountsDialog
        open={Boolean(accountsRow)}
        userId={accountsRow?.userId ?? null}
        currentIbanOrCard={accountsRow?.ibanOrCard}
        onClose={() => setAccountsRow(null)}
      />
    </MainCard>
  );
}
