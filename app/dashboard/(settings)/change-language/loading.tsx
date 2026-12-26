'use client';
import { Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Change language: centered card with a single language selector field.
export default function Loading() {
  return (
    <Grid container sx={{ justifyContent: 'center' }}>
      <Grid size={{ xs: 12, md: 6 }}>
        <MainCard>
          <Grid container sx={{ justifyContent: 'center' }}>
            <Grid size={{ xs: 12, md: 8, lg: 6 }}>
              <Stack spacing={0.75}>
                <Skeleton animation="wave" variant="text" width={130} height={18} />
                <Skeleton animation="wave" variant="rounded" height={48} />
              </Stack>
            </Grid>
          </Grid>
        </MainCard>
      </Grid>
    </Grid>
  );
}
