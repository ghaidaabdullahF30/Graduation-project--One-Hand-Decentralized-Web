import React, { useState, useCallback, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import MuiCard from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';
import EditIcon from '@mui/icons-material/Edit';
import EmailIcon from '@mui/icons-material/Email';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
import ListAltIcon from '@mui/icons-material/ListAlt';
import { useProfile } from '../hooks/useProfile.js';
import { ProfileForm } from '../components/ProfileForm.jsx';
import { Button } from '../../../components/Button.jsx';
import { ErrorMessage } from '../../../components/ErrorMessage.jsx';
import { VerifiedBadge } from '../../auth/components/VerifiedBadge.jsx';
import { formatAddress } from '../../../utils/formatAddress.js';

const AVATAR_SIZE_VIEW = 112;

/**
 * Profile page: view mode (default) with option to switch to edit mode.
 * UI only: uses useProfile for all data and actions; no business logic here.
 */
export function ProfilePage() {
  const {
    profile,
    error,
    loading,
    activityLoading,
    servicesCount,
    requestsCount,
    saving,
    saveProfile,
    refetch,
    isRegisteredOnChain,
  } = useProfile();

  const [isEditing, setIsEditing] = useState(false);
  const [avatarError, setAvatarError] = useState(false);

  const showAvatarImage = profile.avatarUrl && !avatarError;

  useEffect(() => {
    setAvatarError(false);
  }, [profile.avatarUrl]);

  const handleSaveProfile = useCallback(
    async (name, bio, avatarUrl) => {
      await saveProfile(name, bio, avatarUrl);
      setIsEditing(false);
    },
    [saveProfile]
  );

  const handleCancelEdit = useCallback(() => {
    setIsEditing(false);
  }, []);

  return (
    <Box data-profile-page className="profile-page" sx={{ maxWidth: 680, mx: 'auto', py: { xs: 2, sm: 3 }, px: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, flexWrap: 'wrap', mb: 2 }}>
        <Typography variant="h4" fontWeight={600}>
          Profile
        </Typography>
        <Typography variant="body2" color="text.secondary">
          View & edit your info · Photo, name, bio
        </Typography>
      </Box>

      {error && (
        <ErrorMessage
          message={error}
          onRetry={refetch}
          retryLabel="Retry"
          sx={{ mb: 2 }}
        />
      )}
      <MuiCard
        sx={{
          overflow: 'hidden',
          borderRadius: 3,
          boxShadow: 3,
          bgcolor: 'background.paper',
        }}
      >
        <Box sx={{ position: 'relative' }}>
          <Box
            sx={(theme) => ({
              height: 120,
              minHeight: 120,
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
            })}
          />

          <Box
            sx={{
              position: 'absolute',
              left: '50%',
              bottom: 0,
              transform: 'translate(-50%, 50%)',
            }}
          >
            {showAvatarImage ? (
              <Box
                component="img"
                src={profile.avatarUrl}
                alt="Profile"
                onError={() => setAvatarError(true)}
                sx={{
                  width: AVATAR_SIZE_VIEW,
                  height: AVATAR_SIZE_VIEW,
                  borderRadius: '50%',
                  objectFit: 'cover',
                  border: '4px solid',
                  borderColor: 'background.paper',
                  boxShadow: 3,
                  bgcolor: 'grey.200',
                  display: 'block',
                }}
              />
            ) : (
              <Box
                sx={{
                  width: AVATAR_SIZE_VIEW,
                  height: AVATAR_SIZE_VIEW,
                  borderRadius: '50%',
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '4px solid',
                  borderColor: 'background.paper',
                  boxShadow: 3,
                  typography: 'h3',
                  fontWeight: 600,
                }}
              >
                {(profile.displayName[0] || '?').toUpperCase()}
              </Box>
            )}
          </Box>
        </Box>

        <CardContent sx={{ pt: 8, pb: 3, px: { xs: 2, sm: 3 } }}>
          {loading && (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
              <CircularProgress size={24} />
            </Box>
          )}

          {isEditing ? (
            <ProfileForm
              initialName={profile.displayName === '—' ? '' : profile.displayName}
              initialBio={profile.bio}
              initialAvatarUrl={profile.avatarUrl}
              onSave={handleSaveProfile}
              onCancel={handleCancelEdit}
              saving={saving}
            />
          ) : (
            <>
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                <Button variant="contained" startIcon={<EditIcon />} onClick={() => setIsEditing(true)}>
                  Edit profile
                </Button>
              </Box>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {isRegisteredOnChain && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <VerifiedBadge size="small" />
                  </Box>
                )}
                {profile.email && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <EmailIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                    <Typography variant="body2" color="text.secondary">
                      {profile.email}
                    </Typography>
                  </Box>
                )}
                {profile.walletAddress && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <AccountBalanceWalletIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                    <Typography variant="body2" color="text.secondary">
                      {formatAddress(profile.walletAddress)}
                    </Typography>
                  </Box>
                )}
              </Box>

              <Divider sx={{ my: 2 }} />
              <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                About
              </Typography>
              <Box
                sx={{
                  bgcolor: 'grey.50',
                  border: '1px solid',
                  borderColor: 'divider',
                  borderRadius: 2,
                  p: 2,
                }}>
                <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', color: 'text.primary' }}>
                  {profile.bio || 'No bio yet. Edit profile to add one.'}
                </Typography>
              </Box>

              {!isRegisteredOnChain && profile.walletAddress && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="caption" color="text.secondary">
                    Not yet registered on-chain. Edit profile and save to register your wallet.
                  </Typography>
                </Box>
              )}
            </>
          )}
        </CardContent>
      </MuiCard>

      <Box sx={{ mt: 3, display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
        <MuiCard sx={{ borderRadius: 3, boxShadow: 1 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <WorkOutlineIcon fontSize="small" color="primary" />
              <Typography variant="subtitle2" color="text.secondary">
                Services
              </Typography>
            </Box>
            <Typography variant="h4" fontWeight={700}>
              {activityLoading ? '…' : servicesCount}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Services you created
            </Typography>
          </CardContent>
        </MuiCard>

        <MuiCard sx={{ borderRadius: 3, boxShadow: 1 }}>
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
              <ListAltIcon fontSize="small" color="primary" />
              <Typography variant="subtitle2" color="text.secondary">
                Requests
              </Typography>
            </Box>
            <Typography variant="h4" fontWeight={700}>
              {activityLoading ? '…' : requestsCount}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Requests you made
            </Typography>
          </CardContent>
        </MuiCard>
      </Box>
    </Box>
  );
}
