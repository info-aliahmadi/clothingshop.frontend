'use client';
import { Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Instagram share product: subtitle over product autocomplete selector card.
export default function Loading() {
  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <Skeleton animation="wave" variant="text" width={260} height={20} />
      </Grid>
      <Grid size={12}>
        <MainCard>
          <Stack spacing={2}>
            <Skeleton animation="wave" variant="rounded" height={52} />
            <Skeleton animation="wave" variant="text" width={220} height={20} />
          </Stack>
        </MainCard>
      </Grid>
    </Grid>
  );
}
