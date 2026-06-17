import React from 'react';
import { Link as RouterLink } from 'react-router-dom';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardActionArea from '@mui/material/CardActionArea';
import GavelIcon from '@mui/icons-material/Gavel';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { appSettings } from '../../../config/appSettings.js';

/**
 * Admin dashboard: quick links to dispute resolution and hide-service info.
 */
export function AdminDashboardPage() {
  return (
    <Box>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        Admin dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {appSettings.appName} — platform administration
      </Typography>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
        <Card sx={{ flex: 1, borderRadius: 2, boxShadow: 2 }}>
          <CardActionArea component={RouterLink} to="/admin/disputes">
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                <GavelIcon sx={{ fontSize: 40, color: 'primary.main' }} />
                <Typography variant="h6" fontWeight={600}>
                  Dispute resolution
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Resolve stuck requests: release escrow to provider or refund to requester by request ID.
              </Typography>
            </CardContent>
          </CardActionArea>
        </Card>

        <Card sx={{ flex: 1, borderRadius: 2, boxShadow: 2 }}>
          <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
              <VisibilityOffIcon sx={{ fontSize: 40, color: 'text.secondary' }} />
              <Typography variant="h6" fontWeight={600}>
                Hide service
              </Typography>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Open any service detail page and use the &quot;Hide service&quot; button to remove it from the browse list.
            </Typography>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
