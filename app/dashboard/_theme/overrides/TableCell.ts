// ==============================|| OVERRIDES - TABLE CELL ||============================== //

import { Theme } from "@mui/material";

export default function TableCell(theme: Theme) {
  return {
    MuiTableCell: {
      styleOverrides: {
        root: {
          fontSize: '0.875rem',
          padding: 12,
          borderColor:
            theme.palette.mode === 'dark'
              ? theme.palette.grey[400]
              : theme.palette.grey[200],
        },
        head: {
          fontWeight: 600,
          paddingTop: 10,
          paddingBottom: 10
        }
      }
    }
  };
}
