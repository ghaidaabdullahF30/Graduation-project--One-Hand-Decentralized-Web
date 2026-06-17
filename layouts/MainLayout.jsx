import React from 'react';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Alert from '@mui/material/Alert';
import Chip from '@mui/material/Chip';

const navLinkSx = {
  color: 'inherit',
  underline: 'none',
  px: 2,
  py: 1,
  borderRadius: 1,
  fontWeight: 500,
  '&:hover': { bgcolor: 'rgba(255,255,255,0.08)' },
};
import { WalletConnectButton } from '../features/auth/components/WalletConnectButton.jsx';
import { VerifiedBadge } from '../features/auth/components/VerifiedBadge.jsx';
import { useWalletContext } from '../context/index.js';
import { useUserContract } from '../features/account/hooks/useUserContract.js';
import { useAdmin } from '../features/admin/hooks/useAdmin.js';
import { appSettings } from '../config/appSettings.js';

/**
 * Main app layout: header with nav, wallet status, and route outlet.
 */
export function MainLayout() {
  const { address, wrongNetwork, switchChain } = useWalletContext();
  const { onChainProfile, isRegisteredOnChain } = useUserContract(address || null);
  const { isAdmin } = useAdmin(address);
  const location = useLocation();
  const isConnectPage = location.pathname === '/connect-wallet';

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="static">
        <Toolbar>
          <Link component={RouterLink} to="/" color="inherit" underline="none" sx={{ flexGrow: 1 }}>
            <Typography variant="h6">{appSettings.appName}</Typography>
          </Link>
          <Link component={RouterLink} to="/services" sx={navLinkSx}>
            Browse
          </Link>
          <Link component={RouterLink} to="/requests" sx={navLinkSx}>
            My Requests
          </Link>
          <Link component={RouterLink} to="/requests/incoming" sx={navLinkSx}>
            Incoming
          </Link>
          {isAdmin && (
            <Link component={RouterLink} to="/admin" sx={{ ...navLinkSx, color: 'rgba(255,255,255,0.95)' }}>
              Admin
            </Link>
          )}
          {address && (
            <Link component={RouterLink} to="/profile" sx={navLinkSx}>
              Profile
            </Link>
          )}

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, ml: 2 }}>

            {!isConnectPage && <WalletConnectButton />}
          </Box>
        </Toolbar>
      </AppBar>

      {wrongNetwork && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" onClick={switchChain}>
              Switch network
            </Button>
          }
          sx={{ borderRadius: 0 }}
        >
          Wrong network. Please switch to the correct chain.
        </Alert>
      )}

      <Box component="main" sx={{ flex: 1, bgcolor: 'background.default', minHeight: 'calc(100vh - 64px)' }}>
        <Outlet />
      </Box>
    </Box>
  );
}
