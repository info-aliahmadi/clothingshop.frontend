'use client';

import { Box, Button, Chip, IconButton, Tab, Tabs, Tooltip, Typography } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';
import TableCard from '@dashboard/_components/TableCard';
import { useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import MaterialTable from '@dashboard/_components/MaterialTable/MaterialTable';
import { Delete, Edit } from '@mui/icons-material';
import SearchIcon from '@mui/icons-material/Search';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import DeleteSearchTerm from './DeleteSearchTerm';
import AddOrEditSearchTerm from './AddOrEditSearchTerm';
import { useSession } from 'next-auth/react';
import SearchTermService from '../../_service/SearchTermService';
import SearchTermModel from '../../_types/Common/SearchTermModel';
import { MRT_Row } from 'material-react-table';
import { MRT_Column } from '@root/app/types/MRT_Column';
import GridDataBound from '@root/app/types/GridDataBound';
import { DateTimeViewer } from '@root/utils/DateViewer';

export default function SearchTermDataGrid() {
  const t = useTranslations('');
  const { data: session } = useSession();
  const jwt = session?.accessToken;
  const service = useMemo(() => new SearchTermService(jwt ?? ''), [jwt]);

  const [activeTab, setActiveTab] = useState<number>(0);
  const [isNew, setIsNew] = useState(true);
  const [open, setOpen] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [row, setRow] = useState<MRT_Row<SearchTermModel>>();
  const [refetch, setRefetch] = useState<number | undefined>(undefined);

  const columns = useMemo<MRT_Column<SearchTermModel>[]>(
    () => [
      {
        accessorKey: 'keyword',
        header: t('fields.searchTerm.keyword'),
        enableClickToCopy: true,
        type: 'string',
        Cell: ({ cell }) => (
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {cell.getValue<string>()}
          </Typography>
        )
      },
      {
        accessorKey: 'count',
        header: t('fields.searchTerm.count'),
        type: 'number',
        Cell: ({ cell }) => (
          <Chip
            size="small"
            color="primary"
            variant="outlined"
            label={cell.getValue<number>().toLocaleString()}
          />
        )
      },
      {
        accessorKey: 'lastResultCount',
        header: t('fields.searchTerm.lastResultCount'),
        type: 'number',
        Cell: ({ row: currentRow }) => {
          const resultCount = currentRow.original.lastResultCount;
          if (resultCount > 0) {
            return (
              <Chip
                size="small"
                color="success"
                variant="outlined"
                label={`${resultCount.toLocaleString()} ${t('fields.productTag.products') || 'products'}`}
              />
            );
          }
          return (
            <Chip
              size="small"
              color="warning"
              icon={<WarningAmberIcon />}
              label={t('fields.searchTerm.zeroResults') || '0 (No Products)'}
            />
          );
        }
      },
      {
        accessorKey: 'lastSearchedOnUtc',
        header: t('fields.searchTerm.lastSearchedOnUtc'),
        type: 'string',
        Cell: ({ cell }) => {
          const value = cell.getValue<string>();
          if (!value || value.startsWith('0001-01-01')) return '-';
          return DateTimeViewer(value);
        }
      }
    ],
    [t]
  );

  const handleNewRow = () => {
    setIsNew(true);
    setOpen(true);
  };

  const handleEditRow = (selectedRow: MRT_Row<SearchTermModel>) => {
    setIsNew(false);
    setRow(selectedRow);
    setOpen(true);
  };

  const handleDeleteRow = (selectedRow: MRT_Row<SearchTermModel>) => {
    setRow(selectedRow);
    setOpenDelete(true);
  };

  const handleRefetch = () => {
    setRefetch(Date.now());
  };

  const handleTabChange = (_: React.SyntheticEvent, newTab: number) => {
    setActiveTab(newTab);
    handleRefetch();
  };

  const handleSearchTermList = useCallback(
    async (filters: GridDataBound) => {
      if (activeTab === 1) {
        return await service.getZeroResultSearchTerms(filters);
      }
      return await service.getSearchTermList(filters);
    },
    [service, activeTab]
  );

  const AddRow = useCallback(
    () => (
      <Button
        color="primary"
        onClick={handleNewRow}
        variant="contained"
        startIcon={<SearchIcon />}
      >
        {t('buttons.searchTerm.add')}
      </Button>
    ),
    [t]
  );

  const DeleteOrEdit = useCallback(
    ({ row: actionRow }: { row: MRT_Row<SearchTermModel> }) => (
      <Box sx={{ display: 'flex', gap: '0.5rem' }}>
        <Tooltip arrow placement="top-start" title={t('buttons.searchTerm.edit')}>
          <IconButton color="primary" onClick={() => handleEditRow(actionRow)}>
            <Edit />
          </IconButton>
        </Tooltip>
        <Tooltip arrow placement="top-start" title={t('buttons.searchTerm.delete')}>
          <IconButton color="error" onClick={() => handleDeleteRow(actionRow)}>
            <Delete />
          </IconButton>
        </Tooltip>
      </Box>
    ),
    [t]
  );

  return (
    <>
      <MainCard
        title={
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              textColor="primary"
              indicatorColor="primary"
              aria-label="search term tabs"
            >
              <Tab
                icon={<FormatListBulletedIcon />}
                iconPosition="start"
                label={t('fields.searchTerm.allTerms')}
              />
              <Tab
                icon={<WarningAmberIcon />}
                iconPosition="start"
                label={t('fields.searchTerm.zeroResults')}
              />
            </Tabs>
            <AddRow />
          </Box>
        }
      >
        <TableCard>
          <MaterialTable
            key={`search-terms-tab-${activeTab}`}
            refetch={refetch}
            columns={columns}
            dataApi={handleSearchTermList}
            enableRowActions
            renderRowActions={DeleteOrEdit}
          />
        </TableCard>
      </MainCard>

      <AddOrEditSearchTerm
        isNew={isNew}
        open={open}
        row={row}
        setOpen={setOpen}
        refetch={handleRefetch}
      />

      <DeleteSearchTerm
        open={openDelete}
        row={row}
        setOpen={setOpenDelete}
        refetch={handleRefetch}
      />
    </>
  );
}
