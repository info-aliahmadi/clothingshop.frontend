'use client';
import { Box, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Sent message view: a subject line, recipient row, and a body block.
export default function Loading() {
  return (
    <MainCard>
      <Stack spacing={2}>
        <Skeleton animation="wave" variant="text" width="55%" height={34} />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Skeleton animation="wave" variant="circular" width={40} height={40} />
          <Stack spacing={0.25} sx={{ flex: 1 }}>
            <Skeleton animation="wave" variant="text" width={180} height={20} />
            <Skeleton animation="wave" variant="text" width={120} height={16} />
          </Stack>
          <Skeleton animation="wave" variant="text" width={140} height={18} />
        </Box>
        <Skeleton animation="wave" variant="rounded" height={220} />
      </Stack>
    </MainCard>
  );
}
