// ==============================|| OVERRIDES - BUTTON ||============================== //

import { alpha } from '@mui/material/styles';

// Raised look: light highlight along the top edge, dark lip along the bottom,
// a tight contact shadow, and a soft glow tinted with the button's own color.
// Dark mode uses a soft frosted silver bevel (inset 0 3px 0 #9999994f) and -3px bottom lip.
const buttonShadow = (color: string, isDark: boolean) =>
  isDark
    ? `inset 0 3px 0 #9999994f, inset 0 -3px 0 #0003, 0 1px 2px #0006, 0 8px 24px -6px ${color}`
    : `inset 0 1px 0 #ffffff59, inset 0 -2px 0 #0003, 0 1px 2px #0006, 0 8px 24px -6px ${color}`;

// Neumorphic shadows for outlined buttons tailored for a clean white background
// Uses dual-level elevation + inner bevel highlight and colored bloom
const outlinedNeumorphicShadow = (color: string, isDark: boolean) =>
  isDark
    ? `-3px -3px 7px rgba(255, 255, 255, 0.05), 3px 3px 8px rgba(0, 0, 0, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 0 10px -3px ${alpha(color, 0.35)}`
    : `inset 0 1px 1px #ffffff, inset 0 -1px 1px rgba(0, 0, 0, 0.04), 0 2px 4px rgba(0, 0, 0, 0.04), 2px 6px 14px rgba(112, 144, 176, 0.18), 0 4px 14px -3px ${alpha(color, 0.28)}`;

const outlinedNeumorphicHoverShadow = (color: string, isDark: boolean) =>
  isDark
    ? `-4px -4px 9px rgba(255, 255, 255, 0.08), 4px 4px 12px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 0 16px -2px ${alpha(color, 0.5)}`
    : `inset 0 1px 1px #ffffff, 0 4px 8px rgba(0, 0, 0, 0.06), 2px 8px 18px rgba(112, 144, 176, 0.24), 0 6px 18px -2px ${alpha(color, 0.38)}`;

const outlinedNeumorphicActiveShadow = (isDark: boolean) =>
  isDark
    ? 'inset 2px 2px 5px rgba(0, 0, 0, 0.55), inset -2px -2px 5px rgba(255, 255, 255, 0.05)'
    : 'inset 2px 2px 5px rgba(112, 144, 176, 0.22), inset -1px -1px 3px rgba(0, 0, 0, 0.05), inset 0 1px 2px rgba(0, 0, 0, 0.08)';

export default function Button(theme: any) {
  const isDark = theme.palette.mode === 'dark';

  const disabledStyle = {
    '&.Mui-disabled': {
      backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : theme.palette.grey[200],
      color: isDark ? 'rgba(255, 255, 255, 0.3)' : theme.palette.grey[400],
      borderColor: isDark ? 'rgba(255, 255, 255, 0.1)' : theme.palette.grey[300],
      boxShadow: 'none !important',
      backgroundImage: 'none !important',
      translate: 'none !important'
    }
  };

  // Color-specific shadows, gradients, and contrast text for contained buttons.
  // Light mode retains the proven radiant gradient; dark mode features the customized
  // electric-to-deep-indigo gradient and sharpened bevel.
  const colorConfigs: Record<string, { shadowColor: string; bg: string; hoverBg: string; text?: string }> = {
    Primary: {
      shadowColor: isDark ? '#3815ce' : theme.palette.primary.main,
      bg: isDark
        ? 'linear-gradient(180deg, #4f41ff 0%, #3316ae 100%)'
        : 'linear-gradient(180deg, #5f3bf9 0%, #360fe2 100%)',
      hoverBg: isDark
        ? 'linear-gradient(180deg, #5f52ff 0%, #3d1cc4 100%)'
        : 'linear-gradient(180deg, #6e4dfa 0%, #4318ff 100%)',
      text: '#ffffff'
    },
    Secondary: {
      shadowColor: isDark ? '#273444' : theme.palette.secondary.main,
      bg: isDark
        ? 'linear-gradient(180deg, #475569 0%, #273444 100%)'
        : 'linear-gradient(180deg, #57677d 0%, #3e4b5d 100%)',
      hoverBg: isDark
        ? 'linear-gradient(180deg, #55657d 0%, #334155 100%)'
        : 'linear-gradient(180deg, #657791 0%, #475569 100%)',
      text: '#ffffff'
    },
    Error: {
      shadowColor: isDark ? '#c51b2c' : theme.palette.error.main,
      bg: isDark
        ? 'linear-gradient(180deg, #f04555 0%, #be1828 100%)'
        : 'linear-gradient(180deg, #ee4654 0%, #d62737 100%)',
      hoverBg: isDark
        ? 'linear-gradient(180deg, #f75565 0%, #d02030 100%)'
        : 'linear-gradient(180deg, #f55865 0%, #e02f3f 100%)',
      text: '#ffffff'
    },
    Success: {
      shadowColor: isDark ? '#04946e' : theme.palette.success.main,
      bg: isDark
        ? 'linear-gradient(180deg, #0dc794 0%, #038a66 100%)'
        : 'linear-gradient(180deg, #12dcab 0%, #03b082 100%)',
      hoverBg: isDark
        ? 'linear-gradient(180deg, #1ad8a4 0%, #049f76 100%)'
        : 'linear-gradient(180deg, #27e5b6 0%, #05c290 100%)',
      text: '#ffffff'
    },
    Warning: {
      shadowColor: isDark ? '#d67e07' : theme.palette.warning.main,
      bg: isDark
        ? 'linear-gradient(180deg, #f9be28 0%, #d47b06 100%)'
        : 'linear-gradient(180deg, #fcc838 0%, #f0ab1e 100%)',
      hoverBg: isDark
        ? 'linear-gradient(180deg, #fbc841 0%, #e5870b 100%)'
        : 'linear-gradient(180deg, #fcd359 0%, #f5b72e 100%)',
      text: '#1B254B'
    },
    Info: {
      shadowColor: isDark ? '#178abf' : theme.palette.info.main,
      bg: isDark
        ? 'linear-gradient(180deg, #4ebcf0 0%, #1580b0 100%)'
        : 'linear-gradient(180deg, #6ad2ff 0%, #20aef2 100%)',
      hoverBg: isDark
        ? 'linear-gradient(180deg, #68c8f4 0%, #1a92c8 100%)'
        : 'linear-gradient(180deg, #8adbfd 0%, #3ab7f5 100%)',
      text: '#1B254B'
    },
    Inherit: {
      shadowColor: isDark ? 'rgba(255, 255, 255, 0.35)' : 'rgba(0, 0, 0, 0.25)',
      bg: isDark
        ? 'linear-gradient(180deg, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0.1) 100%)'
        : 'linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, rgba(0, 0, 0, 0.1) 100%)',
      hoverBg: isDark
        ? 'linear-gradient(180deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.16) 100%)'
        : 'linear-gradient(180deg, rgba(255, 255, 255, 0.25) 0%, rgba(0, 0, 0, 0.15) 100%)'
    }
  };

  // Generate overrides for each MUI contained color utility class (e.g. .MuiButton-colorWarning)
  const containedColorOverrides = Object.entries(colorConfigs).reduce(
    (acc, [color, config]) => {
      const shadow = buttonShadow(config.shadowColor, isDark);
      const selector = `&.MuiButton-color${color}, &.MuiButton-contained${color}`;
      acc[selector] = {
        backgroundImage: `${config.bg} !important`,
        boxShadow: `${shadow} !important`,
        ...(config.text ? { color: `${config.text} !important` } : {}),
        '&:hover': {
          backgroundImage: `${config.hoverBg} !important`,
          boxShadow: `${shadow} !important`,
          ...(config.text ? { color: `${config.text} !important` } : {})
        },
        '&:active': {
          transition: 'all 0.1s ease-out !important'
        }
      };
      return acc;
    },
    {} as Record<string, any>
  );

  // Color configurations for outlined neumorphic buttons
  const outlinedColorConfigs: Record<
    string,
    { color: string; border: string; borderHover: string; glow: string }
  > = {
    Primary: {
      color: theme.palette.primary.main,
      border: theme.palette.primary.main,
      borderHover: theme.palette.primary.dark || theme.palette.primary.main,
      glow: theme.palette.primary.main
    },
    Secondary: {
      color: isDark ? '#F1F5F9' : theme.palette.secondary.main,
      border: isDark ? 'rgba(255, 255, 255, 0.25)' : theme.palette.secondary.light,
      borderHover: isDark ? 'rgba(255, 255, 255, 0.5)' : theme.palette.secondary.main,
      glow: theme.palette.secondary.main
    },
    Error: {
      color: theme.palette.error.main,
      border: theme.palette.error.main,
      borderHover: theme.palette.error.dark || theme.palette.error.main,
      glow: theme.palette.error.main
    },
    Success: {
      color: isDark ? theme.palette.success.main : '#04A87D',
      border: theme.palette.success.main,
      borderHover: theme.palette.success.dark || theme.palette.success.main,
      glow: theme.palette.success.main
    },
    Warning: {
      color: isDark ? '#fdd62c' : '#d97706',
      border: theme.palette.warning.main,
      borderHover: theme.palette.warning.dark || theme.palette.warning.main,
      glow: theme.palette.warning.main
    },
    Info: {
      color: isDark ? '#6AD2FF' : '#0284c7',
      border: theme.palette.info.main,
      borderHover: theme.palette.info.dark || theme.palette.info.main,
      glow: theme.palette.info.main
    },
    Inherit: {
      color: 'inherit',
      border: 'currentColor',
      borderHover: 'currentColor',
      glow: isDark ? '#ffffff' : '#000000'
    }
  };

  // Generate overrides for each MUI outlined color utility class (e.g. .MuiButton-outlinedWarning)
  const outlinedColorOverrides = Object.entries(outlinedColorConfigs).reduce(
    (acc, [color, config]) => {
      const shadow = outlinedNeumorphicShadow(config.glow, isDark);
      const hoverShadow = outlinedNeumorphicHoverShadow(config.glow, isDark);
      const selector = `&.MuiButton-color${color}, &.MuiButton-outlined${color}`;
      acc[selector] = {
        transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1) !important',
        color: `${config.color} !important`,
        border: `1.5px solid ${config.border} !important`,
        boxShadow: `${shadow} !important`,
        backgroundColor: isDark
          ? `${alpha(config.glow, 0.05)} !important`
          : `${alpha(config.glow, 0.05)} !important`,
        '&:hover': {
          border: `1.5px solid ${config.borderHover} !important`,
          boxShadow: `${hoverShadow} !important`,
          backgroundColor: isDark
            ? `${alpha(config.glow, 0.14)} !important`
            : `${alpha(config.glow, 0.10)} !important`
        },
        '&:active': {
          backgroundColor: isDark
            ? `${alpha(config.glow, 0.20)} !important`
            : `${alpha(config.glow, 0.16)} !important`,
          boxShadow: `${outlinedNeumorphicActiveShadow(isDark)} !important`,
          transition: 'all 0.1s ease-out !important'
        }
      };
      return acc;
    },
    {} as Record<string, any>
  );

  return {
    MuiButton: {
      defaultProps: {
        disableElevation: false
      },
      styleOverrides: {
        root: {
          fontWeight: 500,
          borderRadius: '0.75rem',
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1) !important',
          '&:active': {
            translate: '0 1px !important',
            boxShadow: 'inset 2px 4px #0004 !important',
            filter: 'brightness(0.93)',
            transition: 'all 0.1s ease-out !important'
          },
          ...disabledStyle
        },
        contained: {
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1) !important',
          backgroundImage: colorConfigs.Primary.bg,
          boxShadow: buttonShadow(colorConfigs.Primary.shadowColor, isDark),
          '&:hover': {
            backgroundImage: colorConfigs.Primary.hoverBg,
            boxShadow: buttonShadow(colorConfigs.Primary.shadowColor, isDark)
          },
          '&:active': {
            translate: '0 1px !important',
            boxShadow: 'inset 2px 4px #0004 !important',
            filter: 'brightness(0.93)',
            transition: 'all 0.1s ease-out !important'
          },
          ...containedColorOverrides,
          '&.MuiButton-colorSecondary, &.MuiButton-containedSecondary': {
            ...containedColorOverrides['&.MuiButton-colorSecondary, &.MuiButton-containedSecondary'],
            backgroundColor: isDark ? 'rgba(255, 255, 255, 0.12)' : theme.palette.secondary.main,
            border: isDark ? '1px solid rgba(255, 255, 255, 0.16)' : 'none'
          },
          ...disabledStyle
        },
        outlined: {
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1) !important',
          backgroundColor: isDark
            ? alpha(outlinedColorConfigs.Primary.glow, 0.05)
            : alpha(outlinedColorConfigs.Primary.glow, 0.05),
          border: `1.5px solid ${outlinedColorConfigs.Primary.border}`,
          color: outlinedColorConfigs.Primary.color,
          boxShadow: outlinedNeumorphicShadow(outlinedColorConfigs.Primary.glow, isDark),
          '&:hover': {
            boxShadow: outlinedNeumorphicHoverShadow(outlinedColorConfigs.Primary.glow, isDark),
            backgroundColor: isDark
              ? alpha(outlinedColorConfigs.Primary.glow, 0.14)
              : alpha(outlinedColorConfigs.Primary.glow, 0.10)
          },
          '&:active': {
            translate: '0 1px !important',
            boxShadow: `${outlinedNeumorphicActiveShadow(isDark)} !important`,
            backgroundColor: isDark
              ? `${alpha(outlinedColorConfigs.Primary.glow, 0.20)} !important`
              : `${alpha(outlinedColorConfigs.Primary.glow, 0.16)} !important`,
            transition: 'all 0.1s ease-out !important'
          },
          ...outlinedColorOverrides,
          ...disabledStyle
        },
        text: {
          ...disabledStyle,
          '&:active': {
            translate: '0 1px !important',
            boxShadow: 'inset 2px 4px #0004 !important'
          },
          '&.MuiButton-textSecondary': {
            color: isDark ? '#E2E8F0' : theme.palette.secondary.main,
            '&:hover': {
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(71, 85, 105, 0.05)',
              color: isDark ? '#FFFFFF' : theme.palette.secondary.dark
            }
          }
        }
      }
    }
  };
}
