'use client';

import Dialog, { DialogProps } from '@mui/material/Dialog';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import { dashboardCompactBreakpoint } from '@root/config';

/**
 * Dialog that goes fullScreen below the dashboard compact breakpoint.
 * Pass fullScreen explicitly to override the responsive default.
 */
export default function ResponsiveDialog({
  fullScreen,
  scroll = 'paper',
  ...props
}: DialogProps) {
  const theme = useTheme();
  const isCompactLayout = useMediaQuery(theme.breakpoints.down(dashboardCompactBreakpoint), {
    noSsr: true
  });

  return (
    <Dialog
      fullScreen={fullScreen ?? isCompactLayout}
      scroll={scroll}
      {...props}
    />
  );
}
