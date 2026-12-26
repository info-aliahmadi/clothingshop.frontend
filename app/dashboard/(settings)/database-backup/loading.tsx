'use client';
import { Box, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

const COLUMN_WIDTHS = ['32%', '16%', '24%', '16%', '12%'];
const ROW_COUNT = 6;

// Database backup: automated scheduler card above a table of backup files.
export default function Loading() {
  return (
    <>
      <MainCard sx={{ mb: 3 }}>
        <Grid container spacing={2} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
              <Skeleton animation="wave" variant="rounded" width={40} height={40} />
              <Stack spacing={0.5}>
                <Skeleton animation="wave" variant="text" width={180} height={22} />
                <Skeleton animation="wave" variant="text" width={240} height={16} />
              </Stack>
            </Stack>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={2}
              sx={{
                alignItems: { xs: 'flex-start', sm: 'center' },
                justifyContent: { xs: 'flex-start', sm: 'flex-end' },
              }}
            >
              <Skeleton animation="wave" variant="rounded" width={100} height={28} />
              <Skeleton animation="wave" variant="rounded" width={150} height={36} />
            </Stack>
          </Grid>
        </Grid>
      </MainCard>

      <MainCard
        title={
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <Skeleton animation="wave" variant="rounded" width={150} height={36} />
          </Box>
        }
      >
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
    </>
  );
}
