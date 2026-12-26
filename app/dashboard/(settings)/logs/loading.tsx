'use client';

import {Box, Grid, Skeleton, Stack} from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

const LINE_WIDTHS = [
  '62%',
  '78%',
  '54%',
  '84%',
  '47%',
  '71%',
  '66%',
  '89%',
  '58%',
  '74%',
  '52%',
  '80%',
];

export default function Loading() {
  return (
    <MainCard>
      <Grid
        container
        spacing={2}
        sx={{alignItems: 'center', justifyContent: 'space-between', mb: 2}}>
        <Grid size={{xs: 12, md: 5}}>
          <Skeleton animation="wave" variant="rounded" height={40} />
        </Grid>
        <Grid size={{xs: 12, md: 7}}>
          <Stack
            direction="row"
            spacing={1}
            sx={{
              flexWrap: 'wrap',
              justifyContent: {xs: 'flex-start', md: 'flex-end'},
              gap: 1,
            }}>
            <Skeleton animation="wave" variant="rounded" width={68} height={30} />
            <Skeleton animation="wave" variant="rounded" width={68} height={30} />
            <Skeleton animation="wave" variant="rounded" width={68} height={30} />
            <Skeleton animation="wave" variant="rounded" width={92} height={34} />
            <Skeleton animation="wave" variant="rounded" width={92} height={34} />
          </Stack>
        </Grid>
      </Grid>

      <Box
        dir="ltr"
        style={{
          direction: 'ltr',
          textAlign: 'left',
          unicodeBidi: 'isolate',
        }}
        sx={{
          borderRadius: 2,
          overflow: 'hidden',
          bgcolor: '#0F172A',
          border: '1px solid #1E293B',
        }}>
        <Box
          style={{direction: 'ltr', textAlign: 'left'}}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2,
            py: 1.25,
            bgcolor: '#1E293B',
          }}>
          <Skeleton
            animation="wave"
            variant="rounded"
            width={130}
            height={18}
            sx={{bgcolor: 'rgba(255,255,255,0.12)'}}
          />
          <Skeleton
            animation="wave"
            variant="rounded"
            width={90}
            height={18}
            sx={{bgcolor: 'rgba(255,255,255,0.12)'}}
          />
        </Box>
        <Box style={{direction: 'ltr', textAlign: 'left'}} sx={{p: 2}}>
          {LINE_WIDTHS.map((width, idx) => (
            <Box
              key={idx}
              style={{direction: 'ltr', textAlign: 'left'}}
              sx={{display: 'flex', alignItems: 'center', gap: 1.5, py: 0.5}}>
              <Skeleton
                animation="wave"
                variant="text"
                width={64}
                height={18}
                sx={{bgcolor: 'rgba(255,255,255,0.08)'}}
              />
              <Skeleton
                animation="wave"
                variant="rounded"
                width={38}
                height={16}
                sx={{bgcolor: 'rgba(255,255,255,0.1)'}}
              />
              <Skeleton
                animation="wave"
                variant="text"
                width={width}
                height={18}
                sx={{bgcolor: 'rgba(255,255,255,0.08)'}}
              />
            </Box>
          ))}
        </Box>
      </Box>
    </MainCard>
  );
}
