// material-ui
import {alpha, styled, useTheme} from '@mui/material/styles';
import {Box} from '@mui/material';

// third-party
import SimpleBar from 'simplebar-react';
import {BrowserView, MobileView} from 'react-device-detect';

const RootStyle = styled(BrowserView)({
  flexGrow: 1,
  height: '100%',
  overflowY: 'auto',
});

// scroll bar wrapper — matches dashboard GlobalStyles scrollbar look
const SimpleBarStyle = styled(SimpleBar)(({theme}) => {
  const isDark = theme.palette.mode === 'dark';
  const thumb = isDark
    ? alpha(theme.palette.common.white, 0.22)
    : alpha(theme.palette.common.black, 0.16);
  const thumbHover = isDark
    ? alpha(theme.palette.common.white, 0.38)
    : alpha(theme.palette.primary.main, 0.42);

  return {
    maxHeight: '100%',
    '& .simplebar-scrollbar': {
      '&:before': {
        backgroundColor: thumb,
        borderRadius: 999,
        left: 2,
        right: 2,
        transition: 'background-color 0.2s ease',
      },
      '&:hover:before, &.simplebar-visible:before': {
        backgroundColor: thumbHover,
        opacity: 1,
      },
      '&.simplebar-visible:before': {
        opacity: 1,
      },
    },
    '& .simplebar-track.simplebar-vertical': {
      width: 10,
      right: 0,
    },
    '& .simplebar-track.simplebar-horizontal': {
      height: 10,
    },
    '& .simplebar-track.simplebar-horizontal .simplebar-scrollbar': {
      height: 6,
    },
    '& .simplebar-mask': {
      zIndex: 'inherit',
    },
    '& .simplebar-placeholder': {
      height: '20px !important',
    },
  };
});

// ==============================|| SIMPLE SCROLL BAR  ||============================== //

import {ReactNode} from 'react';

export default function SimpleBarScroll({
  children,
  sx,
  ...other
}: Readonly<{children: ReactNode; sx?: object}>) {
  const theme = useTheme();
  const themeMode = theme.palette.mode;
  return (
    <>
      <RootStyle className={themeMode === 'light' ? 'scroll' : 'scroll-dark'}>
        <SimpleBarStyle clickOnTrack={false} sx={sx} {...other}>
          {children}
        </SimpleBarStyle>
      </RootStyle>
      <MobileView>
        <Box className="dashboard-scroll" sx={{overflowX: 'auto', ...sx}} {...other}>
          {children}
        </Box>
      </MobileView>
    </>
  );
}
