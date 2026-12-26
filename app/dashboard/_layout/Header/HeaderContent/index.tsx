'use client';
// material-ui
import { Box, IconButton, Tooltip, useMediaQuery, useTheme } from '@mui/material';

// project import
import Search from './Search';
import Profile from './Profile';
import HeaderInboxIcons from './HeaderInboxIcons';
import Brightness4Icon from '@mui/icons-material/Brightness4';
import Brightness7Icon from '@mui/icons-material/Brightness7';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import AccountService from '@root/app/dashboard/(auth)/_service/AccountService';
import ThemeType from '@root/app/types/enums/ThemeType';
import { dashboardCompactBreakpoint } from '@root/config';

// ==============================|| HEADER - CONTENT ||============================== //

const HeaderContent = ({
  handleDrawerToggle
}: {
  open?: boolean;
  handleDrawerToggle?: () => void;
}) => {
  const isCompactLayout = useMediaQuery((theme: any) =>
    theme.breakpoints.down(dashboardCompactBreakpoint)
  );
  // sm and smaller (theme sm = 560, so down('md') covers xs+sm)
  const isSmDown = useMediaQuery((theme: any) => theme.breakpoints.down('md'));

  const t = useTranslations('');
  const { data: session, update } = useSession();

  const jwt = session?.accessToken;

  var accountService = new AccountService(jwt ?? '');

  const theme = useTheme();

  const handleThemeMode = async (mode: ThemeType) => {
    try {
      await accountService.setDefaultTheme(mode);
      await update({ user: { defaultTheme: mode } });
    } catch {
      // Keep current theme if persistence fails
    }
  };

  const iconSx = {
    color: 'text.secondary',
    width: 34,
    height: 34,
    p: 0.5,
    flexShrink: 0
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 0.5, sm: 0.75, md: 0.75 },
        width: isSmDown || isCompactLayout ? '100%' : 'auto',
        minWidth: 0,
        // Match inset around search + avatar (avatar is 34px)
        px: 1,
        py: 0.75,
        borderRadius: '30px',
        bgcolor: theme.palette.mode === 'dark' ? 'background.paper' : '#fff',
        boxShadow:
          theme.palette.mode === 'dark'
            ? '0 4px 24px rgba(0, 0, 0, 0.3)'
            : '0px 18px 40px rgba(112, 144, 176, 0.12)',
        border: '1px solid',
        borderColor:
          theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.06)' : 'transparent'
      }}
    >
      {/* Mobile only — desktop toggle lives beside the logo in the sidebar */}
      {isCompactLayout && handleDrawerToggle && (
        <Tooltip title="Open the Sidebar">
          <IconButton
            aria-label="open drawer"
            onClick={handleDrawerToggle}
            color="secondary"
            sx={iconSx}
          >
            <MenuRoundedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}

      {/* Search grows to fill the pill on sm and smaller */}
      <Box
        sx={{
          flex: isSmDown || isCompactLayout ? 1 : 'none',
          width: isSmDown || isCompactLayout ? 'auto' : 220,
          minWidth: 0,
          display: 'flex',
          mr: { md: 0.25 }
        }}
      >
        <Search />
      </Box>

      {/* Theme + inbox icons grouped tightly */}
      <Box sx={{ display: 'flex', alignItems: 'center', flexShrink: 0, gap: 0 }}>
        {theme.palette.mode == 'light' ? (
          <Tooltip title={t('tooltips.switch-to-darkmode')}>
            <IconButton
              aria-label="switch theme"
              onClick={() => handleThemeMode(ThemeType.Dark)}
              color="secondary"
              sx={iconSx}
            >
              <Brightness4Icon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        ) : (
          <Tooltip title={t('tooltips.switch-to-lightmode')}>
            <IconButton
              aria-label="switch theme"
              onClick={() => handleThemeMode(ThemeType.Light)}
              color="secondary"
              sx={iconSx}
            >
              <Brightness7Icon sx={{ fontSize: 18 }} />
            </IconButton>
          </Tooltip>
        )}
        <HeaderInboxIcons />
      </Box>
      <Profile compact />
    </Box>
  );
};

export default HeaderContent;
