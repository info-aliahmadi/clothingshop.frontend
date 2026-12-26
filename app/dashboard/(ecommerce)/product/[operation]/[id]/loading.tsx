'use client';
import { Box, Grid, Skeleton } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Add / edit product: tab strip over a two-column form of field placeholders.
export default function Loading() {
  return (
    <MainCard>
      <Box sx={{ display: 'flex', gap: 3, mb: 3 }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton animation="wave" key={i} variant="text" width={110} height={32} />
        ))}
      </Box>
      <Grid container columnSpacing={3}>
        <Grid container spacing={2} size={{ xs: 12, lg: 8 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <Grid key={i} size={12}>
              <Skeleton animation="wave" variant="text" width={140} height={18} sx={{ mb: 0.5 }} />
              <Skeleton animation="wave" variant="rounded" height={i === 5 ? 120 : 48} />
            </Grid>
          ))}
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <Skeleton animation="wave" variant="rounded" height={280} />
        </Grid>
      </Grid>
      <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
        <Skeleton animation="wave" variant="rounded" width={130} height={42} />
        <Skeleton animation="wave" variant="rounded" width={110} height={42} />
        <Skeleton animation="wave" variant="rounded" width={100} height={42} />
      </Box>
    </MainCard>
  );
}
