// ==============================|| OVERRIDES - CHIP ||============================== //

import { Theme } from "@mui/material";
import { alpha } from "@mui/material/styles";

export default function Chip(theme : Theme) {
  const { palette } = theme;
  const isDark = palette.mode === 'dark';

  // Contained (filled) chips: horizontal gradients derived directly from theme palette
  // In light mode: light -> main; in dark mode: main -> dark
  const containedColors = {
    warning: {
      light: isDark ? palette.warning.main : palette.warning.light,
      dark: isDark ? palette.warning.dark : (palette.warning.dark || palette.warning.main),
      text: palette.warning.contrastText || '#1B254B'
    },
    primary: {
      light: isDark ? palette.primary.main : palette.primary.light,
      dark: isDark ? palette.primary.dark : palette.primary.main,
      text: palette.primary.contrastText || '#ffffff'
    },
    success: {
      light: isDark ? palette.success.main : palette.success.light,
      dark: isDark ? palette.success.dark : palette.success.main,
      text: palette.success.contrastText || '#ffffff'
    },
    error: {
      light: isDark ? palette.error.main : palette.error.light,
      dark: isDark ? palette.error.dark : palette.error.main,
      text: palette.error.contrastText || '#ffffff'
    },
    info: {
      light: isDark ? palette.info.main : palette.info.light,
      dark: isDark ? palette.info.dark : (palette.info.dark || palette.info.main),
      text: isDark ? '#ffffff' : (palette.info.contrastText || '#1B254B')
    },
    secondary: {
      light: isDark ? palette.secondary.main : '#f0f0f0',
      dark: isDark ? palette.secondary.dark : '#d9d9d9',
      text: isDark ? '#ffffff' : '#1B254B'
    },
    default: {
      light: isDark ? '#394c66' : '#ecebed',
      dark: isDark ? '#394c66' : '#ecebed',
      text: isDark ? palette.text.primary : '#1B254B'
    }
  };

  // Outlined chips: crisp border in theme palette color, readable matching text, clean background
  const outlinedColors = {
    warning: {
      border: palette.warning.main,
      text: isDark ? palette.warning.light : (palette.warning.dark || '#b45309')
    },
    primary: {
      border: palette.primary.main,
      text: isDark ? palette.primary.light : palette.primary.main
    },
    success: {
      border: palette.success.main,
      text: isDark ? palette.success.light : (palette.success.dark || '#047857')
    },
    error: {
      border: palette.error.main,
      text: isDark ? palette.error.light : palette.error.main
    },
    info: {
      border: palette.info.main,
      text: isDark ? palette.info.light : (palette.info.dark || '#0284c7')
    },
    secondary: {
      border: isDark ? palette.secondary.light : palette.secondary.main,
      text: isDark ? palette.secondary.light : palette.secondary.main
    },
    default: {
      border: palette.grey[400] || '#cbd5e1',
      text: palette.text.primary || '#1B254B'
    }
  };

  const outlinedNeumorphicShadow = (color: string) =>
    isDark
      ? `inset -2px -2px 5px rgba(255, 255, 255, 0.04),inset  2px 2px 6px rgba(0, 0, 0, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.07), 0 0 8px -2px ${alpha(color, 0.3)}`
      : `inset 0 1px 1px #ffffff, inset 0 -1px 1px rgba(0, 0, 0, 0.03),inset  0 1px 3px rgba(0, 0, 0, 0.04), 1px 3px 8px rgba(112, 144, 176, 0.16), 0 2px 8px -2px ${alpha(color, 0.25)}`;

  const outlinedNeumorphicHoverShadow = (color: string) =>
    isDark
      ? `-3px -3px 6px rgba(255, 255, 255, 0.07), 3px 3px 8px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 0 12px -2px ${alpha(color, 0.45)}`
      : `inset 0 1px 1px #ffffff, 0 2px 5px rgba(0, 0, 0, 0.05), 2px 5px 12px rgba(112, 144, 176, 0.22), 0 3px 12px -2px ${alpha(color, 0.35)}`;

  const outlinedNeumorphicActiveShadow = () =>
    isDark
      ? 'inset 1px 1px 3px rgba(0, 0, 0, 0.5), inset -1px -1px 3px rgba(255, 255, 255, 0.04)'
      : 'inset 1px 1px 3px rgba(112, 144, 176, 0.2), inset -1px -1px 2px rgba(0, 0, 0, 0.04)';

  const createContainedStyle = (colors: { light: string; dark: string; text: string }) => ({
    background:
      colors.light === colors.dark
        ? `${colors.light} !important`
        : `linear-gradient(90deg, ${colors.light}, ${colors.dark}) !important`,
    color: `${colors.text} !important`,
    border: 'none !important'
  });

  const createOutlinedStyle = (colors: { border: string; text: string }) => ({
    backgroundColor: `${isDark ? alpha(colors.border, 0.06) : alpha(colors.border, 0.04)} !important`,
    color: `${colors.text} !important`,
    border: `1.5px solid ${colors.border} !important`,
    borderColor: `${colors.border} !important`,
    boxShadow: `${outlinedNeumorphicShadow(colors.border)} !important`,
    textShadow: 'none !important',
    transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1) !important',
    '&:hover': {
      boxShadow: `${outlinedNeumorphicHoverShadow(colors.border)} !important`,
      backgroundColor: `${alpha(colors.border, isDark ? 0.14 : 0.08)} !important`
    },
    '&:active': {
      translate: '0 1px !important',
      boxShadow: `${outlinedNeumorphicActiveShadow()} !important`
    }
  });

  return {
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          boxShadow: 'inset 1px 1px 2px 2px #00000014',
          textShadow: '0px 1px 2px #00000030',
          color: '#1B254B',
          '&:active': {
            boxShadow: 'none'
          },
          // Contained (filled) chips get the horizontal palette gradient
          '&.MuiChip-filled.MuiChip-colorWarning, &.MuiChip-colorWarning:not(.MuiChip-outlined)': createContainedStyle(containedColors.warning),
          '&.MuiChip-filled.MuiChip-colorPrimary, &.MuiChip-colorPrimary:not(.MuiChip-outlined)': createContainedStyle(containedColors.primary),
          '&.MuiChip-filled.MuiChip-colorSuccess, &.MuiChip-colorSuccess:not(.MuiChip-outlined)': createContainedStyle(containedColors.success),
          '&.MuiChip-filled.MuiChip-colorError, &.MuiChip-colorError:not(.MuiChip-outlined)': createContainedStyle(containedColors.error),
          '&.MuiChip-filled.MuiChip-colorInfo, &.MuiChip-colorInfo:not(.MuiChip-outlined)': createContainedStyle(containedColors.info),
          '&.MuiChip-filled.MuiChip-colorSecondary, &.MuiChip-colorSecondary:not(.MuiChip-outlined)': createContainedStyle(containedColors.secondary),
          '&.MuiChip-filled.MuiChip-colorDefault, &.MuiChip-colorDefault:not(.MuiChip-outlined)': {
            ...createContainedStyle(containedColors.default),
            '& .MuiChip-icon:not([class*="MuiSvgIcon-color"])': {
              color: alpha(containedColors.default.text, 0.75)
            },
            '& .MuiChip-deleteIcon': {
              color: alpha(containedColors.default.text, 0.45),
              '&:hover, &:active': {
                color: alpha(containedColors.default.text, 0.75)
              }
            }
          },

          // Outlined chips get clean transparent background with matching theme border and text
          '&.MuiChip-outlined.MuiChip-colorWarning': createOutlinedStyle(outlinedColors.warning),
          '&.MuiChip-outlined.MuiChip-colorPrimary': createOutlinedStyle(outlinedColors.primary),
          '&.MuiChip-outlined.MuiChip-colorSuccess': createOutlinedStyle(outlinedColors.success),
          '&.MuiChip-outlined.MuiChip-colorError': createOutlinedStyle(outlinedColors.error),
          '&.MuiChip-outlined.MuiChip-colorInfo': createOutlinedStyle(outlinedColors.info),
          '&.MuiChip-outlined.MuiChip-colorSecondary': createOutlinedStyle(outlinedColors.secondary),
          '&.MuiChip-outlined.MuiChip-colorDefault': createOutlinedStyle(outlinedColors.default)
        },
        sizeLarge: {
          fontSize: '1rem',
          height: 40
        },
        light: {
          ...createContainedStyle(containedColors.primary),
          '&.MuiChip-lightError': createContainedStyle(containedColors.error),
          '&.MuiChip-lightSuccess': createContainedStyle(containedColors.success),
          '&.MuiChip-lightWarning': createContainedStyle(containedColors.warning)
        }
      }
    }
  };
}
