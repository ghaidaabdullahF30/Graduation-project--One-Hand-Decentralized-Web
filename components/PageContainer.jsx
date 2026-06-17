import React from 'react';
import Box from '@mui/material/Box';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';

/**
 * Page layout with optional AppBar-style header (like AdminLayout): icon, title, subtitle, and actions in the bar.
 * Content area below has max-width. Pass `actions` (e.g. buttons, filters) to show them in the toolbar.
 */
export function PageContainer({
  children,
  title,
  subtitle,
  icon,
  actions,
  maxWidth = 960,
  sx = {},
}) {
  const showBar = title != null && title !== '';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, ...sx }}>
      {showBar && (
        <AppBar
          position="static"
          color="inherit"
          elevation={1}
          sx={{ bgcolor: 'background.paper', color: 'text.primary' }}
        >
          <Toolbar sx={{ flexWrap: 'wrap', py: 1.5, gap: 1.5 }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, flexGrow: 1, minWidth: 0 }}>
              {icon && (
                <Box sx={{ display: 'flex', alignItems: 'center', pt: 0.25 }}>
                  {icon}
                </Box>
              )}
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="h6" fontWeight={600}>
                  {title}
                </Typography>
                {subtitle && (
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                    {subtitle}
                  </Typography>
                )}
              </Box>
            </Box>
            {actions && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexShrink: 0 }}>
                {actions}
              </Box>
            )}
          </Toolbar>
        </AppBar>
      )}

      <Box
        component="main"
        sx={{
          flex: 1,
          maxWidth,
          mx: 'auto',
          width: '100%',
          py: { xs: 2, sm: 3 },
          px: { xs: 2, sm: 3 },
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
