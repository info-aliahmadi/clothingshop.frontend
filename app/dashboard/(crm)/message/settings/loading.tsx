'use client';
import { Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Message settings: a stack of full-width fields inside a centered card.
export default function Loading() {
  return (
    <Grid container sx={{ justifyContent: 'center' }}>
      <Grid size={{ xs: 12, md: 10, lg: 8, xl: 7 }}>
        <MainCard>
          <Stack spacing={2.5}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Stack key={i} spacing={0.75}>
                <Skeleton animation="wave" variant="text" width={180} height={18} />
                <Skeleton animation="wave" variant="rounded" height={i % 2 === 0 ? 48 : 90} />
              </Stack>
            ))}
            <Skeleton animation="wave" variant="rounded" width={130} height={42} />
          </Stack>
        </MainCard>
      </Grid>
    </Grid>
  );
}
