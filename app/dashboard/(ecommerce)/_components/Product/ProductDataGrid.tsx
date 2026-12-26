import {
  Avatar,
  Box,
  Button,
  Chip,
  Grid,
  IconButton,
  Tooltip
} from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';
import { ReactNode, useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import ProductsService from '@dashboard/(ecommerce)/_service/ProductService';
import { Delete, Edit, Link, RestoreFromTrash } from '@mui/icons-material';
import AddBusinessOutlinedIcon from '@mui/icons-material/AddBusinessOutlined';
import MaterialTable from '@dashboard/_components/MaterialTable/MaterialTable';
import TableCard from '@dashboard/_components/TableCard';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import DeleteProduct from './DeleteProduct';
import ProductDetail from './ProductDetail';
import { MRT_Row } from 'material-react-table';
import ProductModel from '../../_types/Product/ProductModel';
import { MRT_Column } from '@root/app/types/MRT_Column';
import GridDataBound from '@root/app/types/GridDataBound';
import { GetImage } from '@root/app/(home)/_lib/utils';

// ===============================|| COLOR BOX ||=============================== //

export default function ProductDataGrid() {
  const t = useTranslations("");

  const [refetch, setRefetch] = useState<number | undefined>(undefined);
  const [openDelete, setOpenDelete] = useState(false);
  const [row, setRow] = useState<MRT_Row<ProductModel>>();
  const { data: session } = useSession();

  const jwt = session?.accessToken;

  const service = new ProductsService(jwt ?? '');
  const router = useRouter();

  const [fieldsName, buttonName] = ['fields.product.', 'buttons.product.'];

  const columns = useMemo<MRT_Column<ProductModel>[]>(
    () => [
      {
        accessorKey: 'imagePreview',
        header: t(fieldsName + 'imagePreviewId'),
        type: 'object',
        size: 56,
        minSize: 48,
        maxSize: 72,
        enableResizing: true,
        Cell: ({ row }: { row: MRT_Row<ProductModel> }) => (
          <Avatar
            variant="rounded"
            alt={row.original.name}
            src={GetImage(row.original.imagePreview, true)}
            sx={{ width: 45, height: 45 }}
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
        accessorKey: 'variants.productInventory.stockQuantity',
        header: t(fieldsName + 'stockQuantity'),
        enableClickToCopy: true,
        type: 'number',
        enableResizing: true,
        size: 80,
        minSize: 60,
        maxSize: 110,
        Cell: ({ row }) => {
          const totalStock = row.original.variants?.reduce((sum, v) => sum + ((v.productInventory?.stockQuantity - v.productInventory?.reservedQuantity) || 0), 0) || 0;
          return totalStock;
        }
      },
      {
        accessorKey: 'variants',
        header: t(fieldsName + 'variants.sellPrice'),
        type: 'number',
        enableResizing: true,
        size: 110,
        minSize: 90,
        maxSize: 160,
        Cell: ({ row }) => {
          const variants = row.original.variants || [];
          if (variants.length === 0) return (0).toCurrency(row.original.currencyType);
          const prices = variants.map((v) => v.sellPrice || 0).filter((p) => p > 0);
          if (prices.length === 0) return (0).toCurrency(row.original.currencyType);
          const minPrice = Math.min(...prices);
          const maxPrice = Math.max(...prices);
          if (minPrice === maxPrice) return minPrice.toCurrency(row.original.currencyType);
          return `${minPrice.toCurrency(row.original.currencyType)}-${maxPrice.toCurrency(row.original.currencyType)}`;
        }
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
  const handleRefetch = () => {
    setRefetch(Date.now());
  };
  const handleProductList = useCallback(async (filters: GridDataBound) => {
    return await service.getProductList(filters);
  }, []);
  const AddRow = useCallback(
    () => (
      <Button
        color="primary"
        variant="contained"
        onClick={() => {
          router.push('/dashboard/product/add/0');
        }}
        startIcon={<AddBusinessOutlinedIcon />}
      >
        {t(buttonName + 'add')}
      </Button>
    ),
    []
  );

  const DeleteOrEdit = useCallback(
    ({ row }: { row: MRT_Row<ProductModel> }) => (
      <Box sx={{ display: 'flex', gap: '5px' }}>
        <Tooltip arrow placement="top-start" title={t(buttonName + 'delete')}>
          <IconButton color="error" onClick={() => handleDeleteRow(row)}>
            <Delete />
          </IconButton>
        </Tooltip>
        <Tooltip arrow placement="top-start" title={t(buttonName + 'edit')}>
          <IconButton onClick={() => router.push('/dashboard/product/edit/' + row.original.id)}>
            <Edit />
          </IconButton>
        </Tooltip>
        <Tooltip arrow placement="top-start" title={t('buttons.visitorlink')}>
          <IconButton
            target='_blank'
            href={"/products/" + (row.original.slug || row.original.id)}>
            <Link />
          </IconButton>
        </Tooltip>
      </Box>
    ),
    []
  );

  const ProductHeader = () => {
    return (
      <Grid container direction="row" spacing={1} sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <Grid>
          <AddRow />
        </Grid>
        <Grid>
        <Button
            color="error"
            variant="outlined"
            href="/dashboard/product/trash-list"
            startIcon={<RestoreFromTrash />}
          >
            {t(buttonName + 'trash')}
          </Button>
        </Grid>
      </Grid>
    );
  };

  return (
    <>
      <MainCard title={<ProductHeader />}>
        <TableCard>
          <MaterialTable
            refetch={refetch}
            columns={columns}
            dataApi={handleProductList}
            enableRowActions
            defaultDensity="compact"
            renderRowActions={DeleteOrEdit}
            renderDetailPanel={({ row }) => <ProductDetail row={row} />}
            displayColumnDefOptions={{
              'mrt-row-actions': {
                size: 130,
                minSize: 130,
                maxSize: 130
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
      <DeleteProduct row={row} open={openDelete} setOpen={setOpenDelete} refetch={handleRefetch} />
    </>
  );
}
