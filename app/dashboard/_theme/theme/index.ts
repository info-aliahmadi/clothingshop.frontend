// ==============================|| PRESET THEME - THEME SELECTOR ||============================== //

import { PalettesProps } from "@ant-design/colors";

const Theme = (colors : PalettesProps, mode?: 'light' | 'dark') => {
  const { blue, red, gold, cyan, green, grey } = colors;
  const isDark = mode === 'dark';
  const greyColors = {
    0: grey[0],
    50: grey[1],
    100: grey[2],
    200: grey[3],
    300: grey[4],
    400: grey[5],
    500: grey[6],
    600: grey[7],
    700: grey[8],
    800: grey[9],
    900: grey[10],
    A50: grey[15],
    A100: grey[11],
    A200: grey[12],
    A400: grey[13],
    A700: grey[14],
    A800: grey[16]
  };
  const contrastText = '#fff';

  return {
    // Dark mode lifts the violet: #4318FF sits too close in luminance to the
    // slate surfaces (#111827 / #1f2937) and loses contrast. Same hue, brighter.
    primary: isDark ? {
      lighter: "#2A2156",
      100: blue[1],
      200: blue[2],
      light: "#A78BFA",
      400: blue[4],
      main: "#7C5CFF",
      dark: "#5B3CF5",
      700: blue[7],
      darker: "#4318FF",
      900: blue[9],
      contrastText
    } : {
      lighter: "#E0DAFD",
      100: blue[1],
      200: blue[2],
      light: "#7551FF",
      400: blue[4],
      main: "#4318FF",
      dark: "#3311DB",
      700: blue[7],
      darker: "#2200B7",
      900: blue[9],
      contrastText
    },
    secondary: isDark ? {
      lighter: "rgba(148, 163, 184, 0.15)",
      100: greyColors[100],
      200: greyColors[200],
      light: "#E2E8F0",
      400: greyColors[400],
      main: "#94A3B8",
      600: greyColors[600],
      dark: "#64748B",
      800: greyColors[800],
      darker: "#475569",
      A100: greyColors[0],
      A200: greyColors.A400,
      A300: greyColors.A700,
      contrastText: "#FFFFFF"
    } : {
      lighter: "#F1F5F9",
      100: greyColors[100],
      200: greyColors[200],
      light: "#94A3B8",
      400: greyColors[400],
      main: "#475569",
      600: greyColors[600],
      dark: "#334155",
      800: greyColors[800],
      darker: "#1E293B",
      A100: greyColors[0],
      A200: greyColors.A400,
      A300: greyColors.A700,
      contrastText: "#FFFFFF"
    },
    error: {
      lighter: "#fecdd5",
      light: "#ef505a",
      main: "#e63341",
      dark: "#d4293a",
      darker: "#b81427",
      contrastText
    },
    warning: {
      lighter: "#fff8c2",
      light: "#fdd62c",
      main: "#FBBF24",
      dark: "#f9a61c",
      darker: "#f67c0d",
      contrastText: "#1B254B"
    },
    info: {
      lighter: "#E6FAFF",
      light: "#6AD2FF",
      main: "#6AD2FF",
      dark: "#3BA8D9",
      darker: "#1F7AA8",
      contrastText: "#1B254B"
    },
    success: {
      lighter:"#D7F8EF",
      light: "#4AE3B5",
      main: "#05CD99",
      dark: "#04A87D",
      darker: "#037A5B",
      contrastText
    },
    grey: greyColors
  };
};

export default Theme;
