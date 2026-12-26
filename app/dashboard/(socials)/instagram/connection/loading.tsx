'use client';
import { Box, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Instagram connection: account avatar, status chips, metadata rows, and connect/disconnect button.
export default function Loading() {
  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <Skeleton animation="wave" variant="text" width={260} height={20} />
      </Grid>
      <Grid size={{ xs: 12, md: 8, lg: 6 }}>
        <MainCard>
          <Stack spacing={2.5}>
            <Stack direction="row" spacing={2} sx={{ alignItems: 'center' }}>
              <Skeleton animation="wave" variant="circular" width={64} height={64} />
              <Box>
                <Skeleton animation="wave" variant="text" width={160} height={24} />
                <Skeleton animation="wave" variant="text" width={120} height={18} />
                <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                  <Skeleton animation="wave" variant="rounded" width={80} height={24} />
                  <Skeleton animation="wave" variant="rounded" width={75} height={24} />
                </Stack>
              </Box>
            </Stack>
            <Box>
              <Skeleton animation="wave" variant="text" width={110} height={16} />
              <Skeleton animation="wave" variant="text" width={180} height={22} />
            </Box>
            <Box>
              <Skeleton animation="wave" variant="text" width={110} height={16} />
              <Skeleton animation="wave" variant="text" width={160} height={22} />
            </Box>
            <Skeleton animation="wave" variant="rounded" width={140} height={38} />
          </Stack>
        </MainCard>
      </Grid>
    </Grid>
  );
}
