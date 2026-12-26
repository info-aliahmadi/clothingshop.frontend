'use client';
import { Box, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

const COLUMN_WIDTHS = ['22%', '20%', '18%', '20%', '20%'];

// Credit wallet: a summary card beside a tabbed ledger table.
export default function Loading() {
  return (
    <Stack spacing={2}>
      <Skeleton animation="wave" variant="rounded" width={100} height={36} />
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <MainCard
            title={<Skeleton animation="wave" variant="text" width={120} height={26} />}
          >
            <Stack spacing={2}>
              {Array.from({ length: 4 }).map((_, row) => (
                <Box key={row}>
                  <Skeleton animation="wave" variant="text" width={100} height={16} />
                  <Skeleton animation="wave" variant="text" width="70%" height={22} />
                </Box>
              ))}
            </Stack>
          </MainCard>
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <MainCard>
            <Box sx={{ display: 'flex', gap: 3, mb: 2 }}>
              <Skeleton animation="wave" variant="text" width={120} height={30} />
              <Skeleton animation="wave" variant="text" width={110} height={30} />
            </Box>
            <Box sx={{ display: 'flex', gap: 2, px: 1, py: 1 }}>
              {COLUMN_WIDTHS.map((width, i) => (
                <Skeleton animation="wave" key={i} variant="text" width={width} height={18} />
              ))}
            </Box>
            {Array.from({ length: 6 }).map((_, row) => (
              <Box key={row} sx={{ display: 'flex', gap: 2, px: 1, py: 1 }}>
                {COLUMN_WIDTHS.map((width, i) => (
                  <Skeleton animation="wave" key={i} variant="text" width={width} height={22} />
                ))}
              </Box>
            ))}
          </MainCard>
        </Grid>
      </Grid>
    </Stack>
  );
}
