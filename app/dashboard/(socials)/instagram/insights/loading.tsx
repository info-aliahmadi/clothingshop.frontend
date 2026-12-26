'use client';
import { Box, Card, CardContent, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

const TABLE_COLUMNS = ['28%', '24%', '24%', '24%'];

// Instagram insights: account metrics cards, best-times table, and top posts grid.
export default function Loading() {
  return (
    <Grid container spacing={3}>
      <Grid size={12}>
        <Stack direction="row" sx={{ justifyContent: 'space-between', alignItems: 'center' }}>
          <Skeleton animation="wave" variant="text" width={240} height={20} />
          <Skeleton animation="wave" variant="rounded" width={95} height={32} />
        </Stack>
      </Grid>
      <Grid size={12}>
        <MainCard>
          <Stack spacing={3}>
            <Skeleton animation="wave" variant="text" width={200} height={24} />

            <Box>
              <Skeleton animation="wave" variant="text" width={150} height={26} sx={{ mb: 1 }} />
              <Grid container spacing={2}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <Grid key={i} size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card variant="outlined">
                      <CardContent>
                        <Skeleton animation="wave" variant="text" width={90} height={16} />
                        <Skeleton animation="wave" variant="text" width={80} height={36} />
                        <Skeleton animation="wave" variant="text" width={60} height={14} />
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>

            <Box>
              <Skeleton animation="wave" variant="text" width={140} height={26} sx={{ mb: 1 }} />
              <Box sx={{ display: 'flex', gap: 2, px: 1, py: 1 }}>
                {TABLE_COLUMNS.map((width, i) => (
                  <Skeleton animation="wave" key={i} variant="text" width={width} height={20} />
                ))}
              </Box>
              {Array.from({ length: 4 }).map((_, row) => (
                <Box key={row} sx={{ display: 'flex', gap: 2, px: 1, py: 0.75 }}>
                  {TABLE_COLUMNS.map((width, i) => (
                    <Skeleton animation="wave" key={i} variant="text" width={width} height={22} />
                  ))}
                </Box>
              ))}
            </Box>

            <Box>
              <Skeleton animation="wave" variant="text" width={130} height={26} sx={{ mb: 1 }} />
              <Grid container spacing={2}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <Grid key={i} size={{ xs: 12, sm: 6, md: 3 }}>
                    <Card variant="outlined">
                      <Skeleton animation="wave" variant="rectangular" height={160} />
                      <CardContent>
                        <Stack spacing={1}>
                          <Skeleton animation="wave" variant="text" width="85%" height={18} />
                          <Stack direction="row" spacing={0.5} sx={{ flexWrap: 'wrap' }}>
                            <Skeleton animation="wave" variant="rounded" width={62} height={22} />
                            <Skeleton animation="wave" variant="rounded" width={58} height={22} />
                            <Skeleton animation="wave" variant="rounded" width={68} height={22} />
                          </Stack>
                          <Skeleton animation="wave" variant="text" width="50%" height={15} />
                        </Stack>
                      </CardContent>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            </Box>
          </Stack>
        </MainCard>
      </Grid>
    </Grid>
  );
}
