'use client';

import Box from '@mui/material/Box';
import {
  Chip,
  IconButton,
  Link,
  Rating,
  Tooltip,
  Typography,
} from '@mui/material';
import {EditOutlined} from '@mui/icons-material';
import MainCard from '@dashboard/_components/MainCard';
import TableCard from '@dashboard/_components/TableCard';
import MaterialTable from '@dashboard/_components/MaterialTable/MaterialTable';
import {ReactNode, useCallback, useMemo, useState} from 'react';
import {useTranslations} from 'next-intl';
import {useSession} from 'next-auth/react';
import {MRT_Row} from 'material-react-table';
import {MRT_Column} from '@root/app/types/MRT_Column';
import GridDataBound from '@root/app/types/GridDataBound';
import {DateTimeViewer} from '@root/utils/DateViewer';
import CONFIG from '@root/config';
import ProductReviewService from '../../_service/ProductReviewService';
import ProductReviewModel from '../../_types/Product/ProductReviewModel';
import ProductReviewEditDialog from './ProductReviewEditDialog';

function ProductReviewDataGrid() {
  const t = useTranslations('');
  const {data: session} = useSession();
  const jwt = session?.accessToken;
  const defaultLanguage = session?.user.defaultLanguage ?? CONFIG.DEFAULT_LANGUAGE;
  const service = new ProductReviewService(jwt ?? '');

  const [refetch, setRefetch] = useState<number | undefined>(undefined);
  const [editOpen, setEditOpen] = useState(false);
  const [selected, setSelected] = useState<ProductReviewModel | undefined>();

  const cols = 'pages.productReviews.columns.';

  const columns = useMemo<MRT_Column<ProductReviewModel>[]>(
    () => [
      {
        accessorKey: 'id',
        header: 'Id',
        enableClickToCopy: true,
        type: 'number',
        size: 70,
        Cell: ({renderedCellValue}) => <span># {renderedCellValue}</span>,
      },
      {
        accessorKey: 'title',
        header: t(cols + 'title'),
        type: 'string',
        size: 220,
        Cell: ({row}: {row: MRT_Row<ProductReviewModel>}) => (
          <Box sx={{minWidth: 0}}>
            <Typography variant="body2" noWrap sx={{fontWeight: 600}}>
              {row.original.title || '—'}
            </Typography>
            {row.original.reviewText && (
              <Typography
                variant="caption"
                color="text.secondary"
                noWrap
                sx={{display: 'block'}}
              >
                {row.original.reviewText}
              </Typography>
            )}
          </Box>
        ),
      },
      {
        accessorKey: 'productId',
        header: t(cols + 'productId'),
        type: 'number',
        size: 110,
        Cell: ({row}: {row: MRT_Row<ProductReviewModel>}) => (
          <Link
            href={`/products/${row.original.productId}`}
            underline="hover"
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
          >
            #{row.original.productId}
          </Link>
        ),
      },
      {
        accessorKey: 'rating',
        header: t(cols + 'rating'),
        type: 'number',
        size: 140,
        Cell: ({row}: {row: MRT_Row<ProductReviewModel>}) => (
          <Rating value={row.original.rating} readOnly size="small" />
        ),
      },
      {
        accessorKey: 'replyText',
        header: t(cols + 'reply'),
        type: 'string',
        size: 200,
        Cell: ({renderedCellValue}: {renderedCellValue: ReactNode}) => (
          <Typography variant="body2" noWrap sx={{maxWidth: 200}}>
            {(renderedCellValue as string) || '—'}
          </Typography>
        ),
      },
      {
        accessorKey: 'isApproved',
        header: t(cols + 'approved'),
        type: 'boolean',
        size: 120,
        Cell: ({renderedCellValue}: {renderedCellValue: ReactNode}) => (
          <Chip
            size="small"
            color={renderedCellValue === true ? 'success' : 'default'}
            label={
              renderedCellValue === true
                ? t('pages.productReviews.approved')
                : t('pages.productReviews.pending')
            }
          />
        ),
      },
      {
        accessorKey: 'createdOnUtc',
        header: t(cols + 'created'),
        type: 'dateTime',
        size: 150,
        Cell: ({row}) => DateTimeViewer(defaultLanguage, row.original.createdOnUtc),
      },
    ],
    [t, defaultLanguage],
  );

  const handleList = useCallback(async (filters: GridDataBound) => {
    return await service.getProductReviewList(filters);
  }, []);

  const handleRefetch = () => {
    setRefetch(Date.now());
  };

  const handleEdit = (row: MRT_Row<ProductReviewModel>) => {
    setSelected(row.original);
    setEditOpen(true);
  };

  const RowActions = useCallback(
    ({row}: {row: MRT_Row<ProductReviewModel>}) => (
      <Box sx={{display: 'flex', gap: '0.5rem'}}>
        <Tooltip arrow placement="top" title={t('pages.productReviews.editReply')}>
          <IconButton onClick={() => handleEdit(row)}>
            <EditOutlined />
          </IconButton>
        </Tooltip>
      </Box>
    ),
    [t],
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
            defaultDensity="compact"
            renderRowActions={RowActions}
            displayColumnDefOptions={{
              'mrt-row-actions': {
                size: 80,
                minSize: 70,
                maxSize: 100,
              },
            }}
          />
        </TableCard>
      </MainCard>
      <ProductReviewEditDialog
        open={editOpen}
        setOpen={setEditOpen}
        review={selected}
        refetch={handleRefetch}
      />
    </>
  );
}

export default ProductReviewDataGrid;
