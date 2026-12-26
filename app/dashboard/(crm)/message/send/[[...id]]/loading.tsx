'use client';
import { Box, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Send message: recipient, subject, a tall editor, and action buttons.
export default function Loading() {
  return (
    <MainCard>
      <Stack spacing={2.5}>
        {Array.from({ length: 2 }).map((_, i) => (
          <Stack key={i} spacing={0.75}>
            <Skeleton animation="wave" variant="text" width={120} height={18} />
            <Skeleton animation="wave" variant="rounded" height={48} />
          </Stack>
        ))}
        <Stack spacing={0.75}>
          <Skeleton animation="wave" variant="text" width={100} height={18} />
          <Skeleton animation="wave" variant="rounded" height={220} />
        </Stack>
      </Stack>
      <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
        <Skeleton animation="wave" variant="rounded" width={110} height={42} />
        <Skeleton animation="wave" variant="rounded" width={120} height={42} />
        <Skeleton animation="wave" variant="rounded" width={100} height={42} />
      </Box>
    </MainCard>
  );
}
