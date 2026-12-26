// ==============================|| OVERRIDES - SKELETON ||============================== //

import { Theme } from '@mui/material';
import { alpha, lighten } from '@mui/material/styles';

export default function Skeleton(theme: Theme) {
  const { palette } = theme;
  const isDark = palette.mode === 'dark';

  // The default pulse sits too close to the card surface and reads as a flat fill.
  // A gradient sweeping across a clearly lighter base makes the loading state obvious.
  const base = isDark
    ? lighten(palette.background.paper, 0.08)
    : alpha(palette.grey[900], 0.08);
  const highlight = isDark
    ? lighten(palette.background.paper, 0.2)
    : alpha(palette.common.white, 0.9);

  return {
    MuiSkeleton: {
      defaultProps: {
        animation: 'wave'
      },
      styleOverrides: {
        root: {
          backgroundColor: base,
          '&::after': {
            background: `linear-gradient(90deg, transparent, ${highlight}, transparent)`
          }
        }
      }
    }
  };
}
