'use client';
import { Box, Grid, Paper, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

const FILTER_SIZES = [3, 2, 2, 2, 3, 3] as const;
const COLUMN_WIDTHS = ['16%', '14%', '10%', '24%', '12%', '7%', '7%', '10%'];
const ROW_COUNT = 8;

// Activity history: title + subtitle, filter panel, and paginated activity table.
export default function Loading() {
  return (
    <MainCard title={<Skeleton animation="wave" variant="text" width={180} height={28} />}>
      <Skeleton animation="wave" variant="text" width={320} height={20} sx={{ mb: 2 }} />

      <Paper sx={{ p: 2, mb: 2 }}>
        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          {FILTER_SIZES.map((md, i) => (
            <Grid key={i} size={{ xs: 12, sm: 6, md }}>
              <Skeleton animation="wave" variant="rounded" height={40} />
            </Grid>
          ))}
          <Grid size={12}>
            <Stack direction="row" spacing={1}>
              <Skeleton animation="wave" variant="rounded" width={90} height={36} />
              <Skeleton animation="wave" variant="rounded" width={90} height={36} />
            </Stack>
          </Grid>
        </Grid>
      </Paper>

      <Box sx={{ display: 'flex', gap: 2, px: 1, py: 1.5 }}>
        {COLUMN_WIDTHS.map((width, i) => (
          <Skeleton animation="wave" key={i} variant="text" width={width} height={20} />
        ))}
      </Box>
      {Array.from({ length: ROW_COUNT }).map((_, row) => (
        <Box key={row} sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 1, py: 1 }}>
          {COLUMN_WIDTHS.map((width, i) => (
            <Skeleton animation="wave" key={i} variant="text" width={width} height={24} />
          ))}
        </Box>
      ))}
    </MainCard>
  );
}
