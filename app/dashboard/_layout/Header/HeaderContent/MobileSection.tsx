import {useEffect, useRef, useState} from 'react';

// material-ui
import {alpha, useTheme} from '@mui/material/styles';
import {
  AppBar,
  Box,
  ClickAwayListener,
  IconButton,
  Paper,
  Popper,
  Toolbar,
} from '@mui/material';

// project import
import Search from './Search';
import Profile from './Profile';

// assets
import {MoreOutlined} from '@ant-design/icons';
import Transitions from '@dashboard/_components/@extended/Transitions';

// ==============================|| HEADER CONTENT - MOBILE ||============================== //

const MobileSection = () => {
  const theme = useTheme();

  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLButtonElement>(null);

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen);
  };

  const handleClose = (event: any) => {
    if (anchorRef.current?.contains(event.target)) {
      return;
    }

    setOpen(false);
  };

  const prevOpen = useRef(open);
  useEffect(() => {
    if (prevOpen.current === true && open === false) {
      anchorRef.current?.focus();
    }

    prevOpen.current = open;
  }, [open]);

  return (
    <>
      <Box sx={{flexShrink: 0, ml: 0.75}}>
        <IconButton
          component="span"
          disableRipple
          ref={anchorRef}
          aria-controls={open ? 'menu-list-grow' : undefined}
          aria-haspopup="true"
          onClick={handleToggle}
          color="inherit"
          sx={{
            width: 36,
            height: 36,
            color: 'text.primary',
            bgcolor: (t) =>
              alpha(t.palette.text.primary, open ? 0.1 : 0.04),
            border: 1,
            borderColor: (t) =>
              alpha(t.palette.text.primary, open ? 0.12 : 0.06),
            '&:hover': {
              bgcolor: (t) => alpha(t.palette.text.primary, 0.1),
            },
          }}>
          <MoreOutlined />
        </IconButton>
      </Box>
      <Popper
        placement="bottom-end"
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        transition
        disablePortal
        style={{
          width: '100%',
          zIndex: theme.zIndex.modal,
        }}
        popperOptions={{
          modifiers: [
            {
              name: 'offset',
              options: {
                offset: [0, 9],
              },
            },
          ],
        }}>
        {({TransitionProps}) => (
          <Transitions
            type="fade"
            in={open}
            position="top"
            others={{}}
            {...TransitionProps}>
            <Paper
              sx={{
                boxShadow: theme.shadows[2],
                borderRadius: 2,
                // Must stay visible so Search results + Profile popups are not clipped
                overflow: 'visible',
                border: 1,
                borderColor: (t) => alpha(t.palette.text.primary, 0.06),
                bgcolor: 'background.paper',
              }}>
              <ClickAwayListener onClickAway={handleClose}>
                <AppBar
                  color="inherit"
                  position="static"
                  elevation={0}
                  sx={{
                    bgcolor: 'background.paper',
                    overflow: 'visible',
                  }}>
                  <Toolbar
                    sx={{
                      gap: 1,
                      px: 1.5,
                      py: 1,
                      minHeight: 56,
                      overflow: 'visible',
                    }}>
                    <Search embedded />
                    <Profile />
                  </Toolbar>
                </AppBar>
              </ClickAwayListener>
            </Paper>
          </Transitions>
        )}
      </Popper>
    </>
  );
};

export default MobileSection;
