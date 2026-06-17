import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Grid from '@mui/material/Grid';
import SearchIcon from '@mui/icons-material/Search';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import ListAltIcon from '@mui/icons-material/ListAlt';
import InboxIcon from '@mui/icons-material/Inbox';
import PersonIcon from '@mui/icons-material/Person';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import { PageContainer } from '../../../components/PageContainer.jsx';
import { usePageTitle } from '../../../hooks/usePageTitle.js';
import { useAdmin } from '../../admin/hooks/useAdmin.js';
import { useWalletContext } from '../../../context/WalletContext.jsx';
import { useUserContract } from '../../account/hooks/useUserContract.js';
import { appSettings } from '../../../config/appSettings.js';

const quickActions = [
  { to: '/services', label: 'Browse services', icon: SearchIcon, description: 'Find help from other students' },
  { to: '/services/create', label: 'Create service', icon: AddCircleOutlineIcon, description: 'Offer your skills' },
  { to: '/requests', label: 'My requests', icon: ListAltIcon, description: 'Track your requests' },
  { to: '/requests/incoming', label: 'Incoming requests', icon: InboxIcon, description: 'Requests for your services' },
  { to: '/profile', label: 'Profile', icon: PersonIcon, description: 'View and edit your profile' },
];

export function HomePage() {
  usePageTitle('Home');
  const { address } = useWalletContext();
  const { onChainProfile } = useUserContract(address || null);
  const { isAdmin } = useAdmin(address);

  return (
    <PageContainer maxWidth={960} title={null} subtitle={null}>
      <Box sx={{ textAlign: { xs: 'left', md: 'center' }, mb: 4 }}>
        <Typography component="h1" variant="h3" fontWeight={700} gutterBottom sx={{ letterSpacing: '-0.02em' }}>
          {appSettings.appName}
        </Typography>
        <Typography variant="h6" color="text.secondary" fontWeight={400} sx={{ maxWidth: 480, mx: { xs: 0, md: 'auto' } }}>
          {appSettings.appTagline}
        </Typography>
        {onChainProfile?.name && (
          <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
            Welcome, {onChainProfile.name}
          </Typography>
        )}
      </Box>

      <Grid container spacing={2}>
        {quickActions.map(({ to, label, icon: Icon, description }) => (
          <Grid item xs={12} sm={6} md={4} key={to}>
            <Card variant="outlined" sx={{ height: '100%', borderColor: 'divider' }}>
              <CardActionArea component={RouterLink} to={to} sx={{ height: '100%', display: 'flex', alignItems: 'stretch' }}>
                <CardContent sx={{ width: '100%', py: 2.5, px: 2.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                    <Icon color="primary" sx={{ fontSize: 28 }} />
                    <Typography variant="subtitle1" fontWeight={600}>
                      {label}
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    {description}
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        ))}
        {isAdmin && (
          <Grid item xs={12} sm={6} md={4}>
            <Card variant="outlined" sx={{ height: '100%', borderColor: 'divider' }}>
              <CardActionArea component={RouterLink} to="/admin" sx={{ height: '100%', display: 'flex', alignItems: 'stretch' }}>
                <CardContent sx={{ width: '100%', py: 2.5, px: 2.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                    <AdminPanelSettingsIcon color="primary" sx={{ fontSize: 28 }} />
                    <Typography variant="subtitle1" fontWeight={600}>
                      Admin
                    </Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary">
                    Disputes and moderation
                  </Typography>
                </CardContent>
              </CardActionArea>
            </Card>
          </Grid>
        )}
      </Grid>
    </PageContainer>
  );
}
