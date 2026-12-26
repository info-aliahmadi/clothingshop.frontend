'use client';
import { Box, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Gift card detail: a back button over two cards of rows and a full-width purchase card.
export default function Loading() {
  return (
    <Stack spacing={2}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Skeleton animation="wave" variant="rounded" width={100} height={36} />
        <Skeleton animation="wave" variant="rounded" width={130} height={36} />
      </Box>
      <Grid container spacing={2}>
        {Array.from({ length: 2 }).map((_, card) => (
          <Grid key={card} size={{ xs: 12, md: 6 }}>
            <MainCard
              title={<Skeleton animation="wave" variant="text" width={140} height={26} />}
            >
              <Stack spacing={2}>
                {Array.from({ length: 5 }).map((_, row) => (
                  <Box key={row}>
                    <Skeleton animation="wave" variant="text" width={110} height={16} />
                    <Skeleton animation="wave" variant="text" width="65%" height={22} />
                  </Box>
                ))}
              </Stack>
            </MainCard>
          </Grid>
        ))}
        <Grid size={12}>
          <MainCard
            title={<Skeleton animation="wave" variant="text" width={140} height={26} />}
          >
            <Grid container spacing={2}>
              {Array.from({ length: 5 }).map((_, row) => (
                <Grid key={row} size={{ xs: 12, sm: 4 }}>
                  <Skeleton animation="wave" variant="text" width={100} height={16} />
                  <Skeleton animation="wave" variant="text" width="70%" height={22} />
                </Grid>
              ))}
            </Grid>
          </MainCard>
        </Grid>
      </Grid>
    </Stack>
  );
}
