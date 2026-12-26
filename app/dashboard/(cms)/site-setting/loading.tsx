'use client';
import { Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Site settings: a stack of full-width fields, the last two tall for the HTML editors.
export default function Loading() {
  return (
    <Grid container sx={{ justifyContent: 'center' }}>
      <Grid size={{ xs: 12, md: 10, lg: 8, xl: 7 }}>
        <MainCard>
          <Stack spacing={2.5}>
            {Array.from({ length: 6 }).map((_, i) => (
              <Stack key={i} spacing={0.75}>
                <Skeleton animation="wave" variant="text" width={150} height={18} />
                <Skeleton animation="wave" variant="rounded" height={i >= 3 && i <= 4 ? 110 : 48} />
              </Stack>
            ))}
            <Skeleton animation="wave" variant="rounded" width={130} height={42} />
          </Stack>
        </MainCard>
      </Grid>
    </Grid>
  );
}
