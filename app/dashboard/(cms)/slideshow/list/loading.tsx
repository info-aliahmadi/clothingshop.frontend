'use client';
import { Box, Skeleton } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

const COLUMN_WIDTHS = ['16%', '28%', '20%', '18%', '18%'];
const ROW_COUNT = 6;

// Slideshow list: header actions over rows that lead with an image placeholder.
export default function Loading() {
  return (
    <MainCard
      title={
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Skeleton animation="wave" variant="rounded" width={140} height={36} />
          <Skeleton animation="wave" variant="rounded" width={110} height={36} />
        </Box>
      }
    >
      <Box sx={{ display: 'flex', gap: 2, px: 1, py: 1.5 }}>
        {COLUMN_WIDTHS.map((width, i) => (
          <Skeleton animation="wave" key={i} variant="text" width={width} height={20} />
        ))}
      </Box>
      {Array.from({ length: ROW_COUNT }).map((_, row) => (
        <Box key={row} sx={{ display: 'flex', alignItems: 'center', gap: 2, px: 1, py: 1.25 }}>
          <Skeleton animation="wave" variant="rounded" width={72} height={48} />
          {COLUMN_WIDTHS.slice(1).map((width, i) => (
            <Skeleton animation="wave" key={i} variant="text" width={width} height={24} />
          ))}
        </Box>
      ))}
    </MainCard>
  );
}
