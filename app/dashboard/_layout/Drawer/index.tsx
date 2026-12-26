'use client';
import PropTypes from 'prop-types';
import { useMemo } from 'react';

// material-ui
import { useTheme } from '@mui/material/styles';
import { Box, Drawer, useMediaQuery } from '@mui/material';

// project import
import DrawerHeader from './DrawerHeader';
import DrawerContent from './DrawerContent';
import MiniDrawerStyled from './MiniDrawerStyled';
import { dashboardCompactBreakpoint, drawerWidth } from '@root/config';

// ==============================|| MAIN LAYOUT - DRAWER ||============================== //
interface MainDrawerProps { 
  open: boolean, 
  handleDrawerToggle: any
  handleDrawerOpen: any, 
  handleDrawerClose: any,
  window?: () => Window 
}
const MainDrawer = ({ open, handleDrawerToggle, handleDrawerOpen, handleDrawerClose, window }: MainDrawerProps ) => {
  const theme = useTheme();
  const isCompactLayout = useMediaQuery(theme.breakpoints.down(dashboardCompactBreakpoint));
  
  // responsive drawer container
  const container = window !== undefined ? () => window().document.body : undefined;

  // header content
  const drawerContent = useMemo(() => <DrawerContent />, []);
  const drawerHeader = useMemo(
    () => <DrawerHeader open={open} handleDrawerToggle={handleDrawerToggle} />,
    [open, handleDrawerToggle]
  );

  return (
    <Box
      component="nav"
      sx={{ flexShrink: { [dashboardCompactBreakpoint]: 0 }, zIndex: 1300 }}
      aria-label="Drawer"
      // onMouseEnter={handleDrawerOpen}
      // onMouseLeave={handleDrawerClose}
    >
      {!isCompactLayout ? (
        <MiniDrawerStyled variant="permanent" open={open}>
          {drawerHeader}
          {drawerContent}
        </MiniDrawerStyled>
      ) : (
        <Drawer
          container={container}
          variant="temporary"
          open={open}
          onClose={handleDrawerToggle}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', [dashboardCompactBreakpoint]: 'none' },
            '& .MuiDrawer-paper': {
              boxSizing: 'border-box',
              width: drawerWidth,
              borderWidth: 0,
              backgroundImage: 'none',
              backgroundColor: theme.palette.background.paper,
              boxShadow: theme.shadows[1],
            }
          }}
        >
          {open && drawerHeader}
          {open && drawerContent}
        </Drawer>
      )}
    </Box>
  );
};

MainDrawer.propTypes = {
  open: PropTypes.bool,
  handleDrawerToggle: PropTypes.func,
  window: PropTypes.object
};

export default MainDrawer;
