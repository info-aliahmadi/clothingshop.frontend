'use client';
import { Box, Skeleton } from '@mui/material';
import MainCard from '@dashboard/_components/MainCard';

const COLUMN_WIDTHS = ['24%', '18%', '18%', '20%', '20%'];
const ROW_COUNT = 8;

// Discount list: an add button over a table of placeholder rows.
export default function Loading() {
  return (
    <MainCard
      title={<Skeleton animation="wave" variant="rounded" width={140} height={36} />}
    >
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
