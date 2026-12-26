// ==============================|| OVERRIDES - DIALOG ||============================== //

import { Theme } from '@mui/material';
import { dashboardCompactBreakpoint } from '@root/config';

export default function DialogContent(theme: Theme) {
  const compact = theme.breakpoints.down(dashboardCompactBreakpoint);

  return {
    MuiDialog: {
      defaultProps: {
        fullWidth: true
      },
      styleOverrides: {
        container: {
          [compact]: {
            height: '100%',
            alignItems: 'stretch'
          }
        },
        paper: {
          backgroundImage: 'none !important',
          borderRadius: '1.25rem',
          display: 'flex',
          flexDirection: 'column',
          [compact]: {
            margin: 0,
            width: '100%',
            maxWidth: '100%',
            height: '100%',
            maxHeight: '100%',
            borderRadius: 0
          }
        },
        paperScrollPaper: {
          [compact]: {
            maxHeight: '100%'
          }
        }
      }
    },
    MuiDialogContent: {
      styleOverrides: {
        root: {
          [compact]: {
            flex: '1 1 auto',
            overflowY: 'auto'
          }
        }
      }
    },
    MuiDialogActions: {
      styleOverrides: {
        root: {
          [compact]: {
            padding: theme.spacing(2),
            borderTop: `1px solid ${theme.palette.divider}`
          }
        }
      }
    }
  };
}
