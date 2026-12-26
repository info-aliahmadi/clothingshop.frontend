'use client';
import { Box, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Order detail: header card, a tabbed panel, and a summary sidebar.
export default function Loading() {
  return (
    <Stack spacing={2.5}>
      <MainCard>
        <Stack direction="row" spacing={2} sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Skeleton animation="wave" variant="rounded" width={80} height={32} />
            <Skeleton animation="wave" variant="text" width={160} height={32} />
          </Stack>
          <Stack direction="row" spacing={1}>
            <Skeleton animation="wave" variant="rounded" width={110} height={36} />
            <Skeleton animation="wave" variant="rounded" width={110} height={36} />
          </Stack>
        </Stack>
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton animation="wave" key={i} variant="rounded" width={90} height={26} />
          ))}
        </Stack>
      </MainCard>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <MainCard>
            <Box sx={{ display: 'flex', gap: 3, mb: 3 }}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton animation="wave" key={i} variant="text" width={100} height={32} />
              ))}
            </Box>
            <Stack spacing={2}>
              {Array.from({ length: 4 }).map((_, i) => (
                <Box key={i}>
                  <Skeleton animation="wave" variant="text" width={140} height={18} sx={{ mb: 0.5 }} />
                  <Skeleton animation="wave" variant="rounded" height={48} />
                </Box>
              ))}
            </Stack>
          </MainCard>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <MainCard>
            <Skeleton animation="wave" variant="text" width={120} height={26} sx={{ mb: 2 }} />
            <Stack spacing={1.5}>
              {Array.from({ length: 6 }).map((_, i) => (
                <Stack key={i} direction="row" sx={{ justifyContent: 'space-between' }}>
                  <Skeleton animation="wave" variant="text" width="40%" height={20} />
                  <Skeleton animation="wave" variant="text" width="30%" height={20} />
                </Stack>
              ))}
            </Stack>
          </MainCard>
        </Grid>
      </Grid>
    </Stack>
  );
}
