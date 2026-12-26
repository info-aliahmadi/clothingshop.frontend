import {alpha, Theme} from '@mui/material/styles';

/**
 * Shared stylish scrollbars for the admin dashboard (Horizon-soft look).
 * Applied via GlobalStyles so page, cards, drawers, dialogs, and tables match.
 */
export default function dashboardScrollbarStyles(theme: Theme) {
  const isDark = theme.palette.mode === 'dark';
  const thumb = isDark
    ? alpha(theme.palette.common.white, 0.22)
    : alpha(theme.palette.common.black, 0.16);
  const thumbHover = isDark
    ? alpha(theme.palette.common.white, 0.38)
    : alpha(theme.palette.primary.main, 0.42);
  const thumbActive = isDark
    ? alpha(theme.palette.common.white, 0.52)
    : alpha(theme.palette.primary.main, 0.55);

  const scrollRules = {
    scrollbarWidth: 'thin' as const,
    scrollbarColor: `${thumb} transparent`,
    '&::-webkit-scrollbar': {
      width: 7,
      height: 7,
    },
    '&::-webkit-scrollbar-track': {
      backgroundColor: 'transparent',
      marginBlock: 4,
      marginInline: 4,
    },
    '&::-webkit-scrollbar-thumb': {
      backgroundColor: thumb,
      borderRadius: 999,
      border: '2px solid transparent',
      backgroundClip: 'content-box',
      minHeight: 32,
      transition: 'background-color 0.2s ease',
    },
    '&::-webkit-scrollbar-thumb:hover': {
      backgroundColor: thumbHover,
      border: '2px solid transparent',
      backgroundClip: 'content-box',
    },
    '&::-webkit-scrollbar-thumb:active': {
      backgroundColor: thumbActive,
      border: '2px solid transparent',
      backgroundClip: 'content-box',
    },
    '&::-webkit-scrollbar-corner': {
      backgroundColor: 'transparent',
    },
  };

  const selectors = [
    'html',
    'body',
    '.scroll',
    '.scroll-dark',
    '.dashboard-scroll',
    '.MuiTableContainer-root',
    '.MuiDialogContent-root',
    '.MuiDrawer-paper',
    '.MuiMenu-paper',
    '.MuiPopover-paper',
    '.MuiAutocomplete-listbox',
    '.MuiDataGrid-virtualScroller',
    '.MuiNativeSelect-select',
    '.simplebar-content-wrapper',
  ].join(', ');

  return {
    [selectors]: scrollRules,
  };
}
