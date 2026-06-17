import { createTheme } from '@mui/material/styles';
import { appColors } from './config/appColors.js';

const CONTENT_MAX_WIDTH = 960;

export const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: appColors.primary.main,
      light: appColors.primary.light,
      dark: appColors.primary.dark,
      contrastText: appColors.primary.contrast,
    },
    secondary: {
      main: appColors.secondary.main,
      light: appColors.secondary.light,
      dark: appColors.secondary.dark,
      contrastText: appColors.secondary.contrast,
    },
    background: {
      default: appColors.background.default,
      paper: appColors.background.paper,
    },
    success: { main: appColors.success },
    error: { main: appColors.error },
    warning: { main: appColors.warning },
    info: { main: appColors.info },
  },
  typography: {
    fontFamily: '"Inter", "Segoe UI", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontSize: '2rem', fontWeight: 700, letterSpacing: '-0.02em' },
    h2: { fontSize: '1.75rem', fontWeight: 700, letterSpacing: '-0.02em' },
    h3: { fontSize: '1.5rem', fontWeight: 600 },
    h4: { fontSize: '1.25rem', fontWeight: 600 },
    h5: { fontSize: '1.125rem', fontWeight: 600 },
    h6: { fontSize: '1rem', fontWeight: 600 },
    subtitle1: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 10 },
  spacing: 8,
  components: {
    MuiButton: {
      styleOverrides: {
        root: { borderRadius: 10, padding: '8px 20px' },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8 },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { borderRadius: 12 },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: { boxShadow: '0 1px 0 rgba(0,0,0,0.06)' },
      },
    },
  },
});

export { CONTENT_MAX_WIDTH };
export default theme;
