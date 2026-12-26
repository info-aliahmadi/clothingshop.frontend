'use client';
import { Box, Skeleton } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

const COLUMN_WIDTHS = ['18%', '12%', '28%', '14%', '14%', '14%'];
const ROW_COUNT = 8;

// Product list: header buttons over a table of placeholder rows.
export default function Loading() {
  return (
    <MainCard
      title={
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Skeleton animation="wave" variant="rounded" width={150} height={36} />
          <Skeleton animation="wave" variant="rounded" width={120} height={36} />
        </Box>
      }
    >
      <Box sx={{ display: 'flex', gap: 2, px: 1, py: 1.5 }}>
        {COLUMN_WIDTHS.map((width, i) => (
          <Skeleton animation="wave" key={i} variant="text" width={width} height={20} />
        ))}
      </Box>
      {Array.from({ length: ROW_COUNT }).map((_, row) => (
        <Box key={row} sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 1, py: 1 }}>
          <Skeleton animation="wave" variant="rounded" width={45} height={45} />
          {COLUMN_WIDTHS.slice(1).map((width, i) => (
            <Skeleton animation="wave" key={i} variant="text" width={width} height={24} />
          ))}
        </Box>
      ))}
    </MainCard>
  );
}
