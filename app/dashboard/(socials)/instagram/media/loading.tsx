'use client';
import { Box, Card, CardContent, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

const CARD_COUNT = 8;

// Instagram media: refresh button, two-tab strip, and remote media card grid.
export default function Loading() {
  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <Stack direction="row" sx={{ justifyContent: 'flex-end', alignItems: 'center' }}>
          <Skeleton animation="wave" variant="rounded" width={95} height={32} />
        </Stack>
      </Grid>
      <Grid size={12}>
        <MainCard>
          <Box sx={{ display: 'flex', gap: 3, mb: 2 }}>
            <Skeleton animation="wave" variant="text" width={120} height={32} />
            <Skeleton animation="wave" variant="text" width={120} height={32} />
          </Box>
          <Grid container spacing={2}>
            {Array.from({ length: CARD_COUNT }).map((_, i) => (
              <Grid key={i} size={{ xs: 12, sm: 6, md: 4, lg: 3 }}>
                <Card variant="outlined">
                  <Skeleton animation="wave" variant="rectangular" height={160} />
                  <CardContent>
                    <Stack spacing={0.75}>
                      <Skeleton animation="wave" variant="rounded" width={64} height={22} />
                      <Skeleton animation="wave" variant="text" width="85%" height={18} />
                      <Skeleton animation="wave" variant="text" width="50%" height={15} />
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </MainCard>
      </Grid>
    </Grid>
  );
}
