'use client';
import { Box, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Profile form: an avatar over two columns of fields.
export default function Loading() {
  return (
    <Grid container sx={{ justifyContent: 'center' }}>
      <Grid size={{ xs: 12, lg: 10, xl: 7 }}>
        <MainCard>
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
            <Skeleton animation="wave" variant="circular" width={85} height={85} />
          </Box>
          <Grid container spacing={3}>
            {Array.from({ length: 4 }).map((_, i) => (
              <Grid key={i} size={{ xs: 12, md: 6 }}>
                <Stack spacing={0.75}>
                  <Skeleton animation="wave" variant="text" width={110} height={18} />
                  <Skeleton animation="wave" variant="rounded" height={48} />
                </Stack>
              </Grid>
            ))}
          </Grid>
          <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
            <Skeleton animation="wave" variant="rounded" width={120} height={42} />
          </Box>
        </MainCard>
      </Grid>
    </Grid>
  );
}
