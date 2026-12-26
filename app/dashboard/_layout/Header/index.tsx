import PropTypes from 'prop-types';

// material-ui
import { useTheme } from '@mui/material/styles';
import { Box, Toolbar, useMediaQuery } from '@mui/material';

// project import
import HeaderContent from './HeaderContent';
import Breadcrumbs from '@dashboard/_components/@extended/Breadcrumbs';
import navigation from '@dashboard/_lib/menu-items';
import { dashboardCompactBreakpoint } from '@root/config';

// ==============================|| MAIN LAYOUT - HEADER ||============================== //

const Header = ({ open, handleDrawerToggle }: { open: any; handleDrawerToggle: any }) => {
  const theme = useTheme();
  const isCompactLayout = useMediaQuery(theme.breakpoints.down(dashboardCompactBreakpoint));

  return (
    <Box
      component="header"
      sx={{
        position: 'relative',
        top: 0,
        zIndex: theme.zIndex.appBar,
        flexShrink: 0,
        bgcolor: 'transparent',
        backgroundImage: 'none'
      }}
    >
      <Toolbar
        disableGutters
        sx={{
          gap: { xs: 1.5, md: 1.5 },
          minHeight: { xs: 64, sm: 72, md: 72 },
          // Match main content gutter so breadcrumbs align with page content
          px: { xs: 2, sm: 3, md: 3 },
          pt: { xs: 2, sm: 2.5, md: 3 },
          pb: { xs: 1, sm: 1.25, md: 1 },
          alignItems: 'center'
        }}
      >
        {!isCompactLayout && (
          <Box sx={{ flexGrow: 1, minWidth: 0, display: 'flex', alignItems: 'center' }}>
            <Breadcrumbs navigation={navigation} title variant="header" />
          </Box>
        )}

        <Box
          sx={{
            width: { xs: '100%', sm: '100%', md: isCompactLayout ? '100%' : 'auto' },
            minWidth: 0,
            flexShrink: { md: 0 },
            ml: { md: isCompactLayout ? 0 : 'auto' }
          }}
        >
          <HeaderContent open={open} handleDrawerToggle={handleDrawerToggle} />
        </Box>
      </Toolbar>
    </Box>
  );
};

Header.propTypes = {
  open: PropTypes.bool,
  handleDrawerToggle: PropTypes.func
};

export default Header;
