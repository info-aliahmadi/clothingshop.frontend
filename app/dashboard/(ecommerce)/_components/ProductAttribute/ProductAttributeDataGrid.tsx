// material-ui
import {useAttributeTypes} from '@root/app/types/useAttributeTypes';
import { Box, Button, IconButton, Tooltip, Typography, Chip } from '@mui/material';

// project import
import MainCard from '@dashboard/_components/MainCard';
import TableCard from '@dashboard/_components/TableCard';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import MaterialTable from '@dashboard/_components/MaterialTable/MaterialTable';
import { Delete, Edit } from '@mui/icons-material';
import AddIcon from '@mui/icons-material/Add';
import DeleteProductAttribute from './DeleteProductAttribute';
import AddOrEditProductAttribute from './AddOrEditProductAttribute';
import { useSession } from 'next-auth/react';
import ProductAttributeService from '../../_service/ProductAttributeService';
import ProductAttributeModel from '../../_types/Product/ProductAttributeModel';
import { MRT_Column } from '@root/app/types/MRT_Column';

import { MRT_Row } from 'material-react-table';



export default function ProductAttributeDataGrid() {
  const t = useTranslations("");
  const { data: session } = useSession();
  const jwt = session?.accessToken;
  const service = new ProductAttributeService(jwt ?? '');
  const [isNew, setIsNew] = useState(true);
  const [rowId, setRowId] = useState(0);
  const [open, setOpen] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [row, setRow] = useState<MRT_Row<ProductAttributeModel>>();
  const [productAttributeList, setProductAttributeList] = useState<ProductAttributeModel[]>([]);
  const [refetch, setRefetch] = useState<number | undefined>(undefined);
  const [fieldsName, buttonName] = ['fields.productAttribute.', 'buttons.productAttribute.'];

  const {types, label: typeLabel} = useAttributeTypes();
  const columns = useMemo<MRT_Column<ProductAttributeModel>[]>(
    () => [
      {
        accessorKey: 'displayName',
        header: t(fieldsName + 'displayName'),
        enableClickToCopy: true,
        type: 'string'
      },
      {
        accessorKey: 'key',
        header: t(fieldsName + 'key'),
        enableClickToCopy: true,
        type: 'string'
      },
      {
        accessorKey: 'attributeType',
        header: t(fieldsName + 'attributeType'),
        enableClickToCopy: true,
        type: 'string',
        Cell: ({ row }) => {

          return (
            <Chip
              label={typeLabel(row.original.attributeType)}
              color="primary"
              size="small"
              variant="outlined"
              sx={{
                fontWeight: 'medium',
                minWidth: '80px'
              }}
            />
          );
        }
      },
      {
        accessorKey: 'description',
        header: t(fieldsName + 'description'),
        enableClickToCopy: true,
        type: 'string'
      },
      {
        accessorKey: 'showOnHomepage',
        header: t(fieldsName + 'showOnHomepage'),
        enableClickToCopy: false,
        type: 'boolean'
      }
    ],
    [types, t]
  );

  useEffect(() => {
    handleProductAttributeList();
  }, []);

  const handleNewRow = () => {
    setIsNew(true);
    setRowId(0);
    setOpen(true);
  };

  const handleEditRow = (row: MRT_Row<ProductAttributeModel>) => {
    let productAttributeId = row.original.id;
    setIsNew(false);
    setRowId(productAttributeId);
    setOpen(true);
  };

  const handleDeleteRow = (row: MRT_Row<ProductAttributeModel>) => {
    setRow(row);
    setOpenDelete(true);
  };

  const handleRefetch = () => {
    setRefetch(Date.now());
  };

  const handleProductAttributeList = async () => {
    const result = await service.getProductAttributeList();
    if (result.succeeded) {
      setProductAttributeList(result.data ?? []);
    }
    return result;
  };

  const AddRow = useCallback(
    () => (
      <Button color="primary" onClick={handleNewRow} variant="contained" startIcon={<AddIcon />}>
        {t(buttonName + 'add')}
      </Button>
    ),
    []
  );

  const DeleteOrEdit = useCallback(
    ({ row }: { row: MRT_Row<ProductAttributeModel> }) => (
      <Box sx={{ display: 'flex', gap: '1rem' }}>
        <Tooltip arrow placement="top-start" title={t(buttonName + 'delete')}>
          <IconButton color="error" onClick={() => handleDeleteRow(row)}>
            <Delete />
          </IconButton>
        </Tooltip>
        <Tooltip arrow placement="top-start" title={t(buttonName + 'edit')}>
          <IconButton onClick={() => handleEditRow(row)}>
            <Edit />
          </IconButton>
        </Tooltip>
      </Box>
    ),
    []
  );

  return (
    <>
      <MainCard title={<AddRow />}>
        <TableCard>
          <MaterialTable
            refetch={refetch}
            columns={columns}
            dataSet={productAttributeList}
            enableRowActions
            renderRowActions={DeleteOrEdit}
            pageSize={50}
            displayColumnDefOptions={{
              'mrt-row-actions': {
                size: 120,
                minSize: 120,
                maxSize: 120,
              },
            }}
          />
        </TableCard>
      </MainCard>
      <AddOrEditProductAttribute isNew={isNew} productAttributeId={rowId} open={open} setOpen={setOpen} refetch={handleProductAttributeList} />
      <DeleteProductAttribute row={row} open={openDelete} setOpen={setOpenDelete} refetch={handleProductAttributeList} />
    </>
  );
}

