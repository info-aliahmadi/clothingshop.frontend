'use client';
import { Box, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

const FIELD_HEIGHTS = [48, 84, 96, 115, 115];

// Settings hub: four-tab bar over the default site settings form fields.
export default function Loading() {
  return (
    <Grid container sx={{ justifyContent: 'center' }}>
      <Grid size={{ xs: 12, xl: 10 }}>
        <MainCard content={false}>
          <Box sx={{ display: 'flex', gap: 3, borderBottom: 1, borderColor: 'divider', px: 2, py: 1.5 }}>
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton animation="wave" key={i} variant="text" width={120} height={32} />
            ))}
          </Box>
          <Box sx={{ p: 2, pt: 4 }}>
            <Stack spacing={2.5}>
              {FIELD_HEIGHTS.map((height, i) => (
                <Stack key={i} spacing={0.75}>
                  <Skeleton animation="wave" variant="text" width={150} height={18} />
                  <Skeleton animation="wave" variant="rounded" height={height} />
                </Stack>
              ))}
              <Box sx={{ width: { xs: '100%', md: '33%' } }}>
                <Stack spacing={0.75}>
                  <Skeleton animation="wave" variant="text" width={150} height={18} />
                  <Skeleton animation="wave" variant="rounded" height={48} />
                </Stack>
              </Box>
              <Skeleton animation="wave" variant="rounded" width={130} height={42} />
            </Stack>
          </Box>
        </MainCard>
      </Grid>
    </Grid>
  );
}
