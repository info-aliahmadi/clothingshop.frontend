'use client';
import { Box, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

const COLUMN_WIDTHS = ['18%', '22%', '16%', '10%', '14%', '20%'];
const ROW_COUNT = 6;

// Instagram comment rules: subtitle + action buttons over a rules table.
export default function Loading() {
  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Skeleton animation="wave" variant="text" width={240} height={20} />
          <Stack direction="row" spacing={1}>
            <Skeleton animation="wave" variant="rounded" width={100} height={32} />
            <Skeleton animation="wave" variant="rounded" width={95} height={32} />
          </Stack>
        </Stack>
      </Grid>
      <Grid size={12}>
        <MainCard>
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
      </Grid>
    </Grid>
  );
}
