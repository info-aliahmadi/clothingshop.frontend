'use client';
import { Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// AI settings: master toggle banner, provider/model/parameter grid, cache & image sections, action buttons.
export default function Loading() {
  return (
    <Grid container sx={{ justifyContent: 'center' }}>
      <Grid size={{ xs: 12, xl: 9 }}>
        <MainCard title={<Skeleton animation="wave" variant="text" width={160} height={28} />}>
          <Grid container spacing={3}>
            <Grid size={12}>
              <Skeleton animation="wave" variant="rounded" height={72} />
            </Grid>
            {Array.from({ length: 4 }).map((_, i) => (
              <Grid key={i} size={{ xs: 12, md: 6 }}>
                <Stack spacing={0.75}>
                  <Skeleton animation="wave" variant="text" width={130} height={18} />
                  <Skeleton animation="wave" variant="rounded" height={48} />
                </Stack>
              </Grid>
            ))}
            {Array.from({ length: 3 }).map((_, i) => (
              <Grid key={i} size={{ xs: 12, sm: 4 }}>
                <Stack spacing={0.75}>
                  <Skeleton animation="wave" variant="text" width={110} height={18} />
                  <Skeleton animation="wave" variant="rounded" height={48} />
                </Stack>
              </Grid>
            ))}
            <Grid size={12}>
              <Skeleton animation="wave" variant="rounded" height={96} />
            </Grid>
            <Grid size={12}>
              <Skeleton animation="wave" variant="rounded" height={220} />
            </Grid>
            <Grid size={12}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ pt: 1 }}>
                <Skeleton animation="wave" variant="rounded" width={120} height={42} />
                <Skeleton animation="wave" variant="rounded" width={160} height={42} />
              </Stack>
            </Grid>
          </Grid>
        </MainCard>
      </Grid>
    </Grid>
  );
}
