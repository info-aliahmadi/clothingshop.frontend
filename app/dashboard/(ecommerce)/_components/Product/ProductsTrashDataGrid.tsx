import { Avatar, Box, Chip, IconButton, Tooltip } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';
import TableCard from '@dashboard/_components/TableCard';
import { ReactNode, useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import MaterialTable from '@dashboard/_components/MaterialTable/MaterialTable';
import { DeleteSweep, RestorePage } from '@mui/icons-material';
import RemoveProduct from './RemoveProduct';
import ProductService from '@dashboard/(ecommerce)/_service/ProductService';
import ProductDetail from './ProductDetail';
import { useSession } from 'next-auth/react';
import { MRT_Row } from 'material-react-table';
import Notify from '@root/app/dashboard/_components/@extended/Notify';
import ProductModel from '../../_types/Product/ProductModel';
import { MRT_Column } from '@root/app/types/MRT_Column';
import GridDataBound from '@root/app/types/GridDataBound';
import { GetImage } from '@root/app/(home)/_lib/utils';

export default function ProductsTrashDataGrid() {
  const t = useTranslations('');
  const { data: session } = useSession();
  const jwt = session?.accessToken;

  const [openDelete, setOpenDelete] = useState(false);
  const [row, setRow] = useState<MRT_Row<ProductModel>>();
  const [refetch, setRefetch] = useState<number | undefined>(undefined);
  const [notify, setNotify] = useState<NotifyProps>({ open: false });

  const productService = new ProductService(jwt ?? '');

  const [fieldsName] = ['fields.product.'];

  const columns = useMemo<MRT_Column<ProductModel>[]>(
    () => [
      {
        accessorKey: 'imagePreview',
        header: t(fieldsName + 'imagePreviewId'),
        type: 'object',
        size: 56,
        minSize: 48,
        maxSize: 72,
        Cell: ({ row }: { row: MRT_Row<ProductModel> }) => (
          <Avatar
            variant="rounded"
            alt={row.original.name}
            src={GetImage(row.original.imagePreview, true)}
            sx={{ width: 40, height: 40 }}
          />
        )
      },
      {
        accessorKey: 'sku',
        header: t(fieldsName + 'sku'),
        enableClickToCopy: true,
        type: 'string',
        size: 100,
        minSize: 80,
        maxSize: 140
      },
      {
        accessorKey: 'name',
        header: t(fieldsName + 'name'),
        enableClickToCopy: true,
        type: 'string',
        size: 180,
        minSize: 120,
        Cell: ({ row }: { row: MRT_Row<ProductModel> }) => (
          <Box
            sx={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              maxWidth: '100%'
            }}
            title={row.original.name}
          >
            {row.original.name}
          </Box>
        )
      },
      {
        accessorKey: 'published',
        header: t(fieldsName + 'published'),
        type: 'boolean',
        enableResizing: true,
        size: 90,
        minSize: 70,
        maxSize: 110,
        Cell: ({ renderedCellValue }: { renderedCellValue: ReactNode }) => (
          <Chip
            variant="outlined"
            color={renderedCellValue == true ? 'primary' : 'warning'}
            label={renderedCellValue == true ? t(fieldsName + 'published') : t(fieldsName + 'draft')}
            size="small"
          />
        )
      },
      {
        accessorKey: 'updatedOnUtc',
        header: t(fieldsName + 'updatedOnUtc'),
        type: 'dateTime',
        size: 130,
        minSize: 110,
        maxSize: 160
      },
      {
        accessorKey: 'createdOnUtc',
        header: t(fieldsName + 'createdOnUtc'),
        type: 'dateTime',
        size: 130,
        minSize: 110,
        maxSize: 160
      }
    ],
    []
  );

  const handleDeleteRow = (row: MRT_Row<ProductModel>) => {
    setRow(row);
    setOpenDelete(true);
  };

  const handleRestoreRow = (row: MRT_Row<ProductModel>) => {
    let productId = row.original.id;
    productService
      .restoreProduct(productId ?? 0)
      .then((result) => {
        if (result.succeeded !== true) {
          const errorDescription =
            result.errors?.map((x) => x.description).filter(Boolean).join('\n') ||
            result.message ||
            t('notification.error-description');
          setNotify({ open: true, type: 'error', description: errorDescription });
          return;
        }
        handleRefetch();
      })
      .catch((error) => {
        setNotify({
          open: true,
          type: 'error',
          description: error?.message || error || t('notification.error-description')
        });
      });
  };

  const handleRefetch = () => {
    setRefetch(Date.now());
  };

  const handleProductList = useCallback(async (filters: GridDataBound) => {
    return await productService.getProductTrashList(filters);
  }, []);

  const RemoveOrRestore = useCallback(
    ({ row }: { row: MRT_Row<ProductModel> }) => (
      <Box sx={{ display: 'flex', gap: '1rem' }}>
        <Tooltip arrow placement="top-start" title={t('buttons.remove')}>
          <IconButton color="error" onClick={() => handleDeleteRow(row)}>
            <DeleteSweep />
          </IconButton>
        </Tooltip>
        <Tooltip arrow placement="top-start" title={t('buttons.restore')}>
          <IconButton onClick={() => handleRestoreRow(row)} color="success">
            <RestorePage />
          </IconButton>
        </Tooltip>
      </Box>
    ),
    []
  );

  return (
    <>
      <Notify notify={notify} setNotify={setNotify}></Notify>
      <MainCard title={t('pages.cards.productsTrash-list')}>
        <TableCard>
          <MaterialTable
            refetch={refetch}
            columns={columns}
            dataApi={handleProductList}
            enableRowActions
            defaultDensity="compact"
            renderRowActions={RemoveOrRestore}
            renderDetailPanel={({ row }) => <ProductDetail row={row} />}
            displayColumnDefOptions={{
              'mrt-row-actions': {
                size: 100,
                minSize: 90,
                maxSize: 120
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
      <RemoveProduct row={row} open={openDelete} setOpen={setOpenDelete} refetch={handleRefetch} />
    </>
  );
}
