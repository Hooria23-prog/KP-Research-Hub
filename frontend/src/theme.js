import { createTheme } from '@mui/material/styles';

const common = {
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, "Fira Sans", "Droid Sans", "Helvetica Neue", Arial, sans-serif',
    h4: { fontWeight: 700 },
    h5: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 14,
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
          transition: 'box-shadow 0.2s ease',
          '&:hover': { boxShadow: '0 8px 20px rgba(0,0,0,0.12)' },
        },
      },
    },
    MuiAppBar: {
      defaultProps: { elevation: 1 },
      styleOverrides: {
        root: { backgroundImage: 'linear-gradient(90deg, #1565c0 0%, #1e88e5 100%)' },
      },
    },
  },
};

export default function getTheme(mode = 'light') {
  const light = {
    palette: {
      mode: 'light',
      primary: { main: '#1e88e5', dark: '#1565c0', light: '#42a5f5', contrastText: '#ffffff' },
      secondary: { main: '#00acc1', dark: '#00838f', light: '#26c6da', contrastText: '#ffffff' },
      success: { main: '#2e7d32' },
      warning: { main: '#ff9800' },
      background: { default: '#f3f5f9', paper: '#ffffff' },
    },
  };

  const dark = {
    palette: {
      mode: 'dark',
      primary: { main: '#90caf9' },
      secondary: { main: '#80deea' },
      background: { default: '#0e1117', paper: '#121723' },
    },
    components: {
      MuiAppBar: {
        styleOverrides: { root: { backgroundImage: 'linear-gradient(90deg, #0d47a1 0%, #1565c0 100%)' } },
      },
    },
  };

  const base = mode === 'dark' ? dark : light;
  return createTheme({ ...common, ...base });
}
