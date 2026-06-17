import React from 'react';
import { Link as RouterLink, Outlet, useLocation } from 'react-router-dom';
import Box from '@mui/material/Box';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import GavelIcon from '@mui/icons-material/Gavel';
import { appSettings } from '../config/appSettings.js';


/**

* Layout for admin-only routes: header with nav to Dashboard and Disputes. 

**/

export function AdminLayout() {
  const location = useLocation();
  const isDashboard = location.pathname === '/admin' || location.pathname === '/admin/';
  const isDisputes = location.pathname.startsWith('/admin/disputes');

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'grey.50' }}>
      <AppBar position="static" color="inherit" elevation={1} sx={{ bgcolor: 'background.paper', color: 'text.primary' }}>
        <Toolbar>
          <Link component={RouterLink} to="/admin" color="inherit" underline="none" sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
            <AdminPanelSettingsIcon />
            <Typography variant="h6">Admin</Typography>
          </Link>
          <Button
            component={RouterLink}
            to="/admin"
            color={isDashboard ? 'primary' : 'inherit'}
            variant={isDashboard ? 'contained' : 'text'}
            startIcon={<AdminPanelSettingsIcon />}
            sx={{ mr: 1 }}
          >
            Dashboard
          </Button>
          <Button
            component={RouterLink}
            to="/admin/disputes"
            color={isDisputes ? 'primary' : 'inherit'}
            variant={isDisputes ? 'contained' : 'text'}
            startIcon={<GavelIcon />}
          >
            Disputes
          </Button>
        </Toolbar>
      </AppBar>

      <Box component="main" sx={{ flex: 1, p: { xs: 2, sm: 3 }, maxWidth: 960, mx: 'auto', width: '100%' }}>
        <Outlet />
      </Box>
    </Box>
  );
}
