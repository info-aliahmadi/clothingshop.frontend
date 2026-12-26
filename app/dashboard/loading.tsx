'use client';
import { Box, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from './_components/MainCard';

const ORDER_TABLE_COLUMNS = ['16%', '26%', '16%', '20%', '22%'];
const BAR_WIDTHS = ['90%', '75%', '62%', '48%', '36%'];

function CardHeaderSkeleton({ titleWidth = 150, actionWidth }: { titleWidth?: number; actionWidth?: number }) {
  return (
    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <Skeleton animation="wave" variant="circular" width={36} height={36} />
        <Skeleton animation="wave" variant="text" width={titleWidth} height={22} />
      </Stack>
      {actionWidth ? <Skeleton animation="wave" variant="rounded" width={actionWidth} height={28} /> : null}
    </Stack>
  );
}

function FeedRowsSkeleton({ count = 5 }: { count?: number }) {
  return (
    <Stack>
      {Array.from({ length: count }).map((_, i) => (
        <Stack
          key={i}
          direction="row"
          spacing={1.5}
          sx={{
            alignItems: 'center',
            px: 2,
            py: 1.5,
            borderBottom: i < count - 1 ? '1px solid' : 'none',
            borderColor: 'divider',
          }}
        >
          <Skeleton animation="wave" variant="circular" width={44} height={44} />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Skeleton animation="wave" variant="text" width="60%" height={20} />
            <Skeleton animation="wave" variant="text" width="38%" height={16} />
          </Box>
          <Skeleton animation="wave" variant="text" width={72} height={18} />
        </Stack>
      ))}
    </Stack>
  );
}

// Dashboard home: 4 KPI cards, growth gauges, breakdown charts, area/bar series, recent orders, activity feeds, and sales report.
export default function Loading() {
  return (
    <Grid container spacing={2.75}>
      {Array.from({ length: 4 }).map((_, i) => (
        <Grid key={i} size={{ xs: 12, sm: 6, md: 3, lg: 3 }}>
          <MainCard contentSX={{ p: 2.25 }}>
            <Stack direction="row" sx={{ alignItems: 'flex-start', justifyContent: 'space-between' }} spacing={1}>
              <Stack spacing={0.75} sx={{ flex: 1 }}>
                <Skeleton animation="wave" variant="text" width={110} height={18} />
                <Skeleton animation="wave" variant="text" width={95} height={34} />
                <Skeleton animation="wave" variant="rounded" width={64} height={24} />
              </Stack>
              <Skeleton animation="wave" variant="circular" width={56} height={56} />
            </Stack>
            <Box sx={{ pt: 2.25 }}>
              <Skeleton animation="wave" variant="text" width="70%" height={16} />
            </Box>
          </MainCard>
        </Grid>
      ))}

      <Grid size={{ xs: 12 }}>
        <MainCard>
          <Box sx={{ mb: 2 }}>
            <CardHeaderSkeleton titleWidth={160} />
          </Box>
          <Grid container spacing={2.75}>
            {Array.from({ length: 4 }).map((_, i) => (
              <Grid key={i} size={{ xs: 6, md: 3 }}>
                <Stack spacing={1} sx={{ alignItems: 'center', py: 1 }}>
                  <Skeleton animation="wave" variant="circular" width={120} height={120} />
                  <Skeleton animation="wave" variant="text" width={100} height={18} />
                </Stack>
              </Grid>
            ))}
          </Grid>
        </MainCard>
      </Grid>

      {Array.from({ length: 2 }).map((_, i) => (
        <Grid key={i} size={{ xs: 12, md: 4 }}>
          <MainCard content={false}>
            <Box sx={{ p: 2, pb: 0 }}>
              <CardHeaderSkeleton titleWidth={165} />
            </Box>
            <Stack spacing={2} sx={{ alignItems: 'center', p: 2.5 }}>
              <Skeleton animation="wave" variant="circular" width={180} height={180} />
              <Stack direction="row" spacing={1.5}>
                <Skeleton animation="wave" variant="text" width={60} height={18} />
                <Skeleton animation="wave" variant="text" width={60} height={18} />
                <Skeleton animation="wave" variant="text" width={60} height={18} />
              </Stack>
            </Stack>
          </MainCard>
        </Grid>
      ))}

      <Grid size={{ xs: 12, md: 4 }}>
        <MainCard content={false}>
          <Box sx={{ p: 2, pb: 0 }}>
            <CardHeaderSkeleton titleWidth={140} />
          </Box>
          <Stack spacing={2} sx={{ p: 2.5 }}>
            {BAR_WIDTHS.map((width, i) => (
              <Stack key={i} spacing={0.5}>
                <Skeleton animation="wave" variant="text" width="45%" height={16} />
                <Skeleton animation="wave" variant="rounded" width={width} height={20} />
              </Stack>
            ))}
          </Stack>
        </MainCard>
      </Grid>

      <Grid size={{ xs: 12, md: 8 }}>
        <MainCard content={false}>
          <Box sx={{ p: 2, pb: 0 }}>
            <CardHeaderSkeleton titleWidth={160} />
          </Box>
          <Box sx={{ p: 2 }}>
            <Skeleton animation="wave" variant="rounded" height={280} />
          </Box>
        </MainCard>
      </Grid>
      <Grid size={{ xs: 12, md: 4 }}>
        <MainCard content={false}>
          <Box sx={{ p: 2, pb: 0 }}>
            <CardHeaderSkeleton titleWidth={140} />
          </Box>
          <Box sx={{ p: 2 }}>
            <Skeleton animation="wave" variant="rounded" height={280} />
          </Box>
        </MainCard>
      </Grid>

      <Grid size={{ xs: 12, md: 8 }}>
        <MainCard content={false}>
          <Box sx={{ p: 2, pb: 0 }}>
            <CardHeaderSkeleton titleWidth={155} actionWidth={140} />
          </Box>
          <Box sx={{ p: 2 }}>
            <Skeleton animation="wave" variant="rounded" height={300} />
          </Box>
        </MainCard>
      </Grid>
      <Grid size={{ xs: 12, md: 4 }}>
        <MainCard content={false}>
          <Box sx={{ p: 2, pb: 0 }}>
            <Box sx={{ mb: 1.5 }}>
              <CardHeaderSkeleton titleWidth={145} />
            </Box>
            <Stack spacing={0.75}>
              <Skeleton animation="wave" variant="text" width={130} height={18} />
              <Skeleton animation="wave" variant="text" width={150} height={36} />
            </Stack>
          </Box>
          <Box sx={{ p: 2 }}>
            <Skeleton animation="wave" variant="rounded" height={225} />
          </Box>
        </MainCard>
      </Grid>

      <Grid size={{ xs: 12, md: 8 }}>
        <MainCard content={false}>
          <Box sx={{ p: 2, pb: 1 }}>
            <CardHeaderSkeleton titleWidth={145} actionWidth={90} />
          </Box>
          <Box sx={{ px: 2, pb: 2 }}>
            <Box sx={{ display: 'flex', gap: 2, py: 1.25 }}>
              {ORDER_TABLE_COLUMNS.map((width, i) => (
                <Skeleton animation="wave" key={i} variant="text" width={width} height={20} />
              ))}
            </Box>
            {Array.from({ length: 5 }).map((_, row) => (
              <Box key={row} sx={{ display: 'flex', gap: 2, py: 1 }}>
                {ORDER_TABLE_COLUMNS.map((width, i) => (
                  <Skeleton animation="wave" key={i} variant="text" width={width} height={24} />
                ))}
              </Box>
            ))}
          </Box>
        </MainCard>
      </Grid>
      <Grid size={{ xs: 12, md: 4 }}>
        <MainCard content={false}>
          <Box sx={{ p: 2, pb: 1 }}>
            <CardHeaderSkeleton titleWidth={135} actionWidth={90} />
          </Box>
          <FeedRowsSkeleton count={5} />
        </MainCard>
      </Grid>

      {Array.from({ length: 2 }).map((_, i) => (
        <Grid key={i} size={{ xs: 12, md: 6 }}>
          <MainCard content={false}>
            <Box sx={{ p: 2, pb: 1 }}>
              <CardHeaderSkeleton titleWidth={165} />
            </Box>
            <FeedRowsSkeleton count={5} />
          </MainCard>
        </Grid>
      ))}

      <Grid size={{ xs: 12 }}>
        <MainCard>
          <Box sx={{ mb: 1.5 }}>
            <CardHeaderSkeleton titleWidth={145} actionWidth={130} />
          </Box>
          <Stack spacing={0.75} sx={{ mb: 1.5 }}>
            <Skeleton animation="wave" variant="text" width={80} height={18} />
            <Skeleton animation="wave" variant="text" width={160} height={34} />
          </Stack>
          <Skeleton animation="wave" variant="rounded" height={280} />
        </MainCard>
      </Grid>
    </Grid>
  );
}
