'use client';
import { Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

const DIRECTORY_COUNT = 5;

// File storage root: card header above a vertical list of directory rows.
export default function Loading() {
  return (
    <MainCard title={<Skeleton animation="wave" variant="text" width={160} height={28} />}>
      <Stack spacing={1.5} sx={{ width: '100%', maxWidth: 360, py: 0.5 }}>
        {Array.from({ length: DIRECTORY_COUNT }).map((_, i) => (
          <Stack key={i} direction="row" spacing={2} sx={{ alignItems: 'center', px: 1, py: 0.75 }}>
            <Skeleton animation="wave" variant="circular" width={40} height={40} />
            <Stack spacing={0.5}>
              <Skeleton animation="wave" variant="text" width={130} height={20} />
              <Skeleton animation="wave" variant="text" width={160} height={16} />
            </Stack>
          </Stack>
        ))}
      </Stack>
    </MainCard>
  );
}
