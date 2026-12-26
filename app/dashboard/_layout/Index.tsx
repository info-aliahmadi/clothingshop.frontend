'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

// material-ui
import { useTheme } from '@mui/material/styles';
import Box from '@mui/material/Box';
import useMediaQuery from '@mui/material/useMediaQuery';

// project import
import navigation from '@dashboard/_lib/menu-items';
import { dashboardCompactBreakpoint } from '@root/config';

// types
import Header from './Header';
import MainDrawer from './Drawer';
import Breadcrumbs from '@dashboard/_components/@extended/Breadcrumbs';
import useDrawerState from '../_hooks/useDrawerState';

// ==============================|| MAIN LAYOUT ||============================== //

export default function DashboardLayout({ children }: { children: any }) {
  const theme = useTheme();
  const isCompactLayout = useMediaQuery(theme.breakpoints.down(dashboardCompactBreakpoint), {
    noSsr: true
  });

  const { drawerOpen, toggleDrawer, openDrawerState, closeDrawerState } =
    useDrawerState(isCompactLayout);

  const pathname = usePathname();
  useEffect(() => {
    if (isCompactLayout && drawerOpen) closeDrawerState();
  }, [pathname]);

  return (
    <Box sx={{ display: 'flex', width: '100%', minHeight: '100vh' }}>
      <MainDrawer
        open={drawerOpen}
        handleDrawerToggle={toggleDrawer}
        handleDrawerOpen={openDrawerState}
        handleDrawerClose={closeDrawerState}
      />
      <Box
        sx={{
          width: '100%',
          flexGrow: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'background.default'
        }}
      >
        <Header open={drawerOpen} handleDrawerToggle={toggleDrawer} />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            minWidth: 0,
            overflowX: 'auto',
            // Same horizontal gutter as Header toolbar (breadcrumbs)
            px: { xs: 2, sm: 3, md: 3 },
            pb: { xs: 2, sm: 3 },
            pt: { xs: 1, sm: 1.5 }
          }}
        >
          {isCompactLayout && (
            <Box sx={{ mb: 2, mt: 1 }}>
              <Breadcrumbs navigation={navigation} title variant="header" />
            </Box>
          )}
          {children}
        </Box>
      </Box>
    </Box>
  );
}
