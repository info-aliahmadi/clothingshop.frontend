'use client';
import { Box, Skeleton, Stack } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

// Common list: three collapsed accordion panels for state, tax category, and tax rate.
export default function Loading() {
  return (
    <Stack spacing={1.5}>
      {Array.from({ length: 3 }).map((_, i) => (
        <MainCard key={i} contentSX={{ py: 1.5 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Skeleton animation="wave" variant="text" width={180} height={26} />
            <Skeleton animation="wave" variant="circular" width={22} height={22} />
          </Box>
        </MainCard>
      ))}
    </Stack>
  );
}
