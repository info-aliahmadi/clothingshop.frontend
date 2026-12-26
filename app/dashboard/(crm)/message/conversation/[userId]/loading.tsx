'use client';
import { Box, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Conversation: a header with an avatar, alternating message bubbles, and a composer.
export default function Loading() {
  return (
    <MainCard>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
        <Skeleton animation="wave" variant="circular" width={44} height={44} />
        <Stack spacing={0.25}>
          <Skeleton animation="wave" variant="text" width={160} height={22} />
          <Skeleton animation="wave" variant="text" width={110} height={16} />
        </Stack>
      </Box>
      <Stack spacing={1.5}>
        {Array.from({ length: 5 }).map((_, i) => (
          <Box key={i} sx={{ display: 'flex', justifyContent: i % 2 === 0 ? 'flex-start' : 'flex-end' }}>
            <Skeleton animation="wave" variant="rounded" width={i % 2 === 0 ? '55%' : '40%'} height={56} />
          </Box>
        ))}
      </Stack>
      <Skeleton animation="wave" variant="rounded" height={72} sx={{ mt: 3 }} />
    </MainCard>
  );
}
