'use client';

import { Grid } from '@mui/material';
import SearchTermDataGrid from '../../_components/SearchTerm/SearchTermDataGrid';

export default function SearchTermListPage() {
  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <SearchTermDataGrid />
      </Grid>
    </Grid>
  );
}
