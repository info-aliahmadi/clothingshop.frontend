'use client';
import { Box, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

const ROW_COUNT = 6;

// Instagram inbox: connection button over a list of DM conversation rows.
export default function Loading() {
  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <Stack direction="row" sx={{ justifyContent: 'flex-end', alignItems: 'center' }}>
          <Skeleton animation="wave" variant="rounded" width={160} height={32} />
        </Stack>
      </Grid>
      <Grid size={12}>
        <MainCard>
          <Stack>
            {Array.from({ length: ROW_COUNT }).map((_, i) => (
              <Stack
                key={i}
                direction="row"
                spacing={2}
                sx={{
                  alignItems: 'center',
                  py: 1.5,
                  px: 1,
                  borderBottom: i < ROW_COUNT - 1 ? '1px solid' : 'none',
                  borderColor: 'divider',
                }}
              >
                <Skeleton animation="wave" variant="circular" width={40} height={40} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
                    <Skeleton animation="wave" variant="text" width={140} height={20} />
                    <Skeleton animation="wave" variant="text" width={70} height={16} />
                  </Stack>
                  <Skeleton animation="wave" variant="text" width="55%" height={18} />
                </Box>
              </Stack>
            ))}
          </Stack>
        </MainCard>
      </Grid>
    </Grid>
  );
}
