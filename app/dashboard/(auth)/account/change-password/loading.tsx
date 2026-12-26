'use client';
import { Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Change password: three stacked password fields.
export default function Loading() {
  return (
    <Grid container sx={{ justifyContent: 'center' }}>
      <Grid size={{ xs: 12, md: 10, lg: 8, xl: 6 }}>
        <MainCard>
          <Stack spacing={2.5}>
            {Array.from({ length: 3 }).map((_, i) => (
              <Stack key={i} spacing={0.75}>
                <Skeleton animation="wave" variant="text" width={140} height={18} />
                <Skeleton animation="wave" variant="rounded" height={48} />
              </Stack>
            ))}
            <Skeleton animation="wave" variant="rounded" width={140} height={42} />
          </Stack>
        </MainCard>
      </Grid>
    </Grid>
  );
}
