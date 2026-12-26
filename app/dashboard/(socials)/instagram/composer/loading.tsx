'use client';
import { Box, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Instagram composer: alert banner, media type selector, file dropzone, caption, schedule, and publish buttons.
export default function Loading() {
  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <Skeleton animation="wave" variant="text" width={260} height={20} />
      </Grid>
      <Grid size={{ xs: 12, md: 8 }}>
        <MainCard>
          <Stack spacing={2.5}>
            <Skeleton animation="wave" variant="rounded" height={48} />
            <Skeleton animation="wave" variant="rounded" height={52} />
            <Box>
              <Skeleton animation="wave" variant="text" width={120} height={20} sx={{ mb: 1 }} />
              <Skeleton animation="wave" variant="rounded" height={140} />
            </Box>
            <Skeleton animation="wave" variant="rounded" height={100} />
            <Box>
              <Skeleton animation="wave" variant="rounded" height={52} />
              <Skeleton animation="wave" variant="text" width={220} height={16} sx={{ mt: 0.75 }} />
            </Box>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <Skeleton animation="wave" variant="rounded" width={130} height={38} />
              <Skeleton animation="wave" variant="rounded" width={120} height={38} />
            </Stack>
          </Stack>
        </MainCard>
      </Grid>
    </Grid>
  );
}
