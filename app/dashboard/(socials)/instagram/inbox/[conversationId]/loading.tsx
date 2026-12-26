'use client';
import { Box, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Instagram conversation detail: back header, alternating message bubbles, and reply composer.
export default function Loading() {
  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <Skeleton animation="wave" variant="circular" width={36} height={36} />
          <Skeleton animation="wave" variant="text" width={160} height={24} />
        </Stack>
      </Grid>
      <Grid size={12}>
        <MainCard>
          <Stack spacing={2}>
            <Box sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
              <Stack spacing={1.5}>
                {Array.from({ length: 5 }).map((_, i) => {
                  const mine = i % 2 === 1;
                  return (
                    <Stack
                      key={i}
                      direction="row"
                      spacing={1}
                      sx={{ justifyContent: mine ? 'flex-end' : 'flex-start' }}
                    >
                      {!mine && <Skeleton animation="wave" variant="circular" width={32} height={32} />}
                      <Skeleton
                        animation="wave"
                        variant="rounded"
                        width={mine ? '42%' : '52%'}
                        height={56}
                      />
                    </Stack>
                  );
                })}
              </Stack>
            </Box>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <Skeleton animation="wave" variant="rounded" height={72} sx={{ flex: 1 }} />
              <Skeleton
                animation="wave"
                variant="rounded"
                width={120}
                height={40}
                sx={{ alignSelf: { sm: 'flex-end' } }}
              />
            </Stack>
          </Stack>
        </MainCard>
      </Grid>
    </Grid>
  );
}
