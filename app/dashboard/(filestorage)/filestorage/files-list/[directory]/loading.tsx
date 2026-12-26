'use client';
import { Box, Card, Grid, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

const CARD_COUNT = 12;

// Directory files list: breadcrumb + upload chip header, selection toolbar, and responsive media card grid.
export default function Loading() {
  return (
    <MainCard
      title={
        <Stack spacing={1}>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
            <Skeleton animation="wave" variant="text" width={95} height={20} />
            <Skeleton animation="wave" variant="text" width={85} height={20} />
          </Stack>
          <Skeleton animation="wave" variant="rounded" width={130} height={32} sx={{ borderRadius: '16px' }} />
        </Stack>
      }
    >
      <Stack direction="row" spacing={2} sx={{ alignItems: 'center', flexWrap: 'wrap', rowGap: 1, mb: 2 }}>
        <Skeleton animation="wave" variant="rounded" width={150} height={28} />
        <Skeleton animation="wave" variant="text" width={90} height={20} />
        <Skeleton animation="wave" variant="rounded" width={140} height={36} />
      </Stack>

      <Grid container spacing={3}>
        {Array.from({ length: CARD_COUNT }).map((_, i) => (
          <Grid key={i} size={{ xs: 12, sm: 6, md: 3, lg: 3, xl: 2 }}>
            <Card>
              <Skeleton animation="wave" variant="rectangular" height={194} />
              <Box sx={{ p: 2 }}>
                <Skeleton animation="wave" variant="text" width="75%" height={18} />
                <Skeleton animation="wave" variant="text" width="45%" height={15} />
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 1.5, pb: 1.5 }}>
                <Stack direction="row" spacing={1}>
                  <Skeleton animation="wave" variant="circular" width={28} height={28} />
                  <Skeleton animation="wave" variant="circular" width={28} height={28} />
                  <Skeleton animation="wave" variant="circular" width={28} height={28} />
                </Stack>
                <Skeleton animation="wave" variant="circular" width={28} height={28} />
              </Box>
            </Card>
          </Grid>
        ))}
      </Grid>
    </MainCard>
  );
}
