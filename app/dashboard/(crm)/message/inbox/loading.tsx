'use client';
import { Box, Skeleton } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

const COLUMN_WIDTHS = ['24%', '30%', '22%', '24%'];
const ROW_COUNT = 8;

// Message inbox: header actions, a tab strip, then a table of placeholder rows.
export default function Loading() {
  return (
    <MainCard
      title={
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Skeleton animation="wave" variant="rounded" width={130} height={36} />
            <Skeleton animation="wave" variant="rounded" width={120} height={36} />
          </Box>
          <Skeleton animation="wave" variant="rounded" width={110} height={36} />
        </Box>
      }
    >
      <Box sx={{ display: 'flex', gap: 3, mb: 2, borderBottom: 1, borderColor: 'divider', pb: 1 }}>
        <Skeleton animation="wave" variant="text" width={130} height={30} />
        <Skeleton animation="wave" variant="text" width={120} height={30} />
      </Box>
      <Box sx={{ display: 'flex', gap: 2, px: 1, py: 1.5 }}>
        {COLUMN_WIDTHS.map((width, i) => (
          <Skeleton animation="wave" key={i} variant="text" width={width} height={20} />
        ))}
      </Box>
      {Array.from({ length: ROW_COUNT }).map((_, row) => (
        <Box key={row} sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 1, py: 1.25 }}>
          {COLUMN_WIDTHS.map((width, i) => (
            <Skeleton animation="wave" key={i} variant="text" width={width} height={24} />
          ))}
        </Box>
      ))}
    </MainCard>
  );
}
