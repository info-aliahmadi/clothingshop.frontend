'use client';

// material-ui
import { Chip, IconButton, Stack, Tooltip, useTheme } from '@mui/material';

// project import
import DrawerHeaderStyled from './DrawerHeaderStyled';
import Logo from '@dashboard/_components/Logo/Logo';
import CONFIG from '@root/config';

// assets
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import MenuOpenRoundedIcon from '@mui/icons-material/MenuOpenRounded';

// ==============================|| DRAWER HEADER ||============================== //

const DrawerHeader = ({
  open,
  handleDrawerToggle
}: {
  open: boolean;
  handleDrawerToggle?: () => void;
}) => {
  const theme = useTheme();
  const direction = theme.direction;

  return (
    <DrawerHeaderStyled open={open}>
      <Stack
        direction="row"
        spacing={1}
        sx={{
          alignItems: 'center',
          width: '100%',
          justifyContent: open ? 'space-between' : 'center',
          px: open ? 0 : 0.5
        }}
      >
        {open && (
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', minWidth: 0 }}>
            <Logo />
            <Chip
              label={CONFIG.APP_VERSION}
              size="small"
              sx={{ height: 16, '& .MuiChip-label': { fontSize: '0.625rem', py: 0.25 } }}
              component="a"
              href="https://github.com/info-aliahmadi/Ecommerce.Next"
              target="_blank"
              clickable
            />
          </Stack>
        )}

        {handleDrawerToggle && (
          <Tooltip title={open ? 'Minimize the Sidebar' : 'Open the Sidebar'}>
            <IconButton
              aria-label="toggle drawer"
              onClick={handleDrawerToggle}
              color="secondary"
              size="small"
              sx={{ color: 'text.secondary', flexShrink: 0 }}
            >
              {!open ? (
                <MenuRoundedIcon fontSize="small" />
              ) : (
                <MenuOpenRoundedIcon
                  fontSize="small"
                  sx={{ transform: direction === 'rtl' ? 'rotate(180deg)' : undefined }}
                />
              )}
            </IconButton>
          </Tooltip>
        )}
      </Stack>
    </DrawerHeaderStyled>
  );
};

export default DrawerHeader;
