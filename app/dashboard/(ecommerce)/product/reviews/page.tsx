'use client';

import {Grid} from '@mui/material';
import ProductReviewDataGrid from '../../_components/Product/ProductReviewDataGrid';

export default function ProductReviewsPage() {
  return (
    <Grid container direction="row" sx={{justifyContent: 'center', alignItems: 'flex-start'}}>
      <Grid container spacing={3} size={12}>
        <Grid size={12}>
          <ProductReviewDataGrid />
        </Grid>
      </Grid>
    </Grid>
  );
}
