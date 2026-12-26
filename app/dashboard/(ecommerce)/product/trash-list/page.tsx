'use client';
import ProductsTrashDataGrid from '@dashboard/(ecommerce)/_components/Product/ProductsTrashDataGrid';
import { Grid, Typography } from '@mui/material';
import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import CONFIG from '@root/config';

function ProductsTrashList() {
  const t = useTranslations('');
  useEffect(() => {
    document.title = t('pages.productsTrash') + ' - ' + CONFIG.APP_HEADER;
  }, [t]);
  return (
    <Grid container direction="row" sx={{ justifyContent: 'center', alignItems: 'flex-start' }}>
      <Grid container spacing={3} size={12}>
        <Grid size={12}>
          <ProductsTrashDataGrid />
        </Grid>
      </Grid>
    </Grid>
  );
}

export default ProductsTrashList;
