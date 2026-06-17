import React from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { theme } from './theme.js';
import { WalletProvider } from './context/index.js';
import { Routes } from './routes.jsx';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <WalletProvider>
        <Routes />
      </WalletProvider>
    </ThemeProvider>
  );
}
