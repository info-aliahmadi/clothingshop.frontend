'use client';
import { Box, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

export default function Loading() {
  return (
    <Stack spacing={3}>
      {/* Top Command Bar Skeleton */}
      <MainCard contentSX={{ p: { xs: 2, sm: 2.5 }, '&:last-child': { pb: { xs: 2, sm: 2.5 } } }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 2 }}>
          <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
            <Skeleton animation="wave" variant="rounded" width={36} height={36} />
            <Skeleton animation="wave" variant="text" width={160} height={28} />
            <Skeleton animation="wave" variant="rounded" width={76} height={24} />
          </Stack>
          <Stack direction="row" spacing={1.25}>
            <Skeleton animation="wave" variant="rounded" width={120} height={36} />
            <Skeleton animation="wave" variant="rounded" width={110} height={36} />
          </Stack>
        </Box>
      </MainCard>

      {/* Main 2-Column Editorial Workspace Skeleton */}
      <Grid container spacing={3} sx={{ alignItems: 'flex-start' }}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <Stack spacing={3}>
            {/* Manuscript Card */}
            <MainCard>
              <Stack spacing={2.5}>
                <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center', pb: 2, borderBottom: 1, borderColor: 'divider' }}>
                  <Skeleton animation="wave" variant="rounded" width={36} height={36} />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton animation="wave" variant="text" width={150} height={22} />
                    <Skeleton animation="wave" variant="text" width={260} height={16} />
                  </Box>
                </Stack>
                <Stack spacing={0.75}>
                  <Skeleton animation="wave" variant="text" width={90} height={18} />
                  <Skeleton animation="wave" variant="rounded" height={48} />
                </Stack>
                <Stack spacing={0.75}>
                  <Skeleton animation="wave" variant="text" width={80} height={18} />
                  <Skeleton animation="wave" variant="rounded" height={340} />
                </Stack>
              </Stack>
            </MainCard>

            {/* SEO Card */}
            <MainCard>
              <Stack spacing={2.5}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 2, borderBottom: 1, borderColor: 'divider' }}>
                  <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
                    <Skeleton animation="wave" variant="rounded" width={36} height={36} />
                    <Box>
                      <Skeleton animation="wave" variant="text" width={200} height={22} />
                      <Skeleton animation="wave" variant="text" width={280} height={16} />
                    </Box>
                  </Stack>
                  <Skeleton animation="wave" variant="rounded" width={170} height={36} />
                </Box>
                <Skeleton animation="wave" variant="rounded" height={96} />
                <Skeleton animation="wave" variant="rounded" height={44} />
                <Skeleton animation="wave" variant="rounded" height={84} />
                <Skeleton animation="wave" variant="rounded" height={44} />
              </Stack>
            </MainCard>
          </Stack>
        </Grid>

        {/* Right Publishing Rail */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={3}>
            <MainCard>
              <Stack spacing={2}>
                <Skeleton animation="wave" variant="text" width={160} height={24} />
                <Skeleton animation="wave" variant="rounded" height={48} />
                <Skeleton animation="wave" variant="rounded" height={60} />
              </Stack>
            </MainCard>

            <MainCard>
              <Stack spacing={2}>
                <Skeleton animation="wave" variant="text" width={140} height={24} />
                <Skeleton animation="wave" variant="rounded" height={190} />
              </Stack>
            </MainCard>

            <MainCard>
              <Stack spacing={2}>
                <Skeleton animation="wave" variant="text" width={150} height={24} />
                <Skeleton animation="wave" variant="rounded" height={44} />
                <Skeleton animation="wave" variant="rounded" height={44} />
              </Stack>
            </MainCard>
          </Stack>
        </Grid>
      </Grid>
    </Stack>
  );
}
