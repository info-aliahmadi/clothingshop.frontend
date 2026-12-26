'use client';
import { Box, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Add / edit page: a title field, a tall editor, and action buttons.
export default function Loading() {
  return (
    <MainCard>
      <Stack spacing={2.5}>
        <Stack spacing={0.75}>
          <Skeleton animation="wave" variant="text" width={120} height={18} />
          <Skeleton animation="wave" variant="rounded" height={48} />
        </Stack>
        <Stack spacing={0.75}>
          <Skeleton animation="wave" variant="text" width={100} height={18} />
          <Skeleton animation="wave" variant="rounded" height={220} />
        </Stack>
        <Stack spacing={0.75}>
          <Skeleton animation="wave" variant="text" width={130} height={18} />
          <Skeleton animation="wave" variant="rounded" height={48} />
        </Stack>
      </Stack>
      <Box sx={{ display: 'flex', gap: 2, mt: 3 }}>
        <Skeleton animation="wave" variant="rounded" width={120} height={42} />
        <Skeleton animation="wave" variant="rounded" width={110} height={42} />
        <Skeleton animation="wave" variant="rounded" width={100} height={42} />
      </Box>
    </MainCard>
  );
}
