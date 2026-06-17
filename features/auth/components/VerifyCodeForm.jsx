import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Alert from '@mui/material/Alert';
import Typography from '@mui/material/Typography';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import { appSettings } from '../../../config/appSettings.js';
import { TAIBAH_EMAIL_SUFFIX } from '../../../config/constants.js';
import { useUserContract } from '../../account/hooks/useUserContract.js';

const profileStorageKey = (walletAddress) => `onehand:profile:${String(walletAddress || '').toLowerCase()}`;

function saveVerifiedEmail(walletAddress, email) {
  if (!walletAddress || typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(profileStorageKey(walletAddress));
    const prev = raw ? JSON.parse(raw) : {};
    const next = { ...prev, email: String(email || '').trim().toLowerCase() };
    window.localStorage.setItem(profileStorageKey(walletAddress), JSON.stringify(next));
  } catch {
    // Ignore localStorage issues; verification flow should still complete.
  }
}

/**
 * Virtual verification: validate taibahu email + code, then register on-chain.
 */
export function VerifyCodeForm({ walletAddress }) {
  const navigate = useNavigate();
  const { registerOnChain } = useUserContract(walletAddress || null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [modalError, setModalError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isCodeModalOpen, setIsCodeModalOpen] = useState(false);
  const [verified, setVerified] = useState(false);

  const validateProfileInputs = () => {
    if (!walletAddress) return 'Connect your wallet first.';
    if (!name.trim()) return 'Enter your full name.';
    const emailValue = email.trim().toLowerCase();
    if (!emailValue || !emailValue.endsWith(TAIBAH_EMAIL_SUFFIX)) {
      return `Only ${TAIBAH_EMAIL_SUFFIX} email addresses are allowed.`;
    }
    return null;
  };

  const handleProfileSubmit = (e) => {
    e.preventDefault();
    setError('');
    const validationError = validateProfileInputs();
    if (validationError) {
      setError(validationError);
      return;
    }
    setCode('');
    setModalError('');
    setIsCodeModalOpen(true);
  };

  const handleVerifyCode = async () => {
    setModalError('');
    if (!code.trim()) {
      setModalError('Enter the verification code');
      return;
    }
    setLoading(true);
    try {
      if (String(code).trim() !== appSettings.verificationCode) {
        throw new Error('Invalid verification code');
      }
      await registerOnChain(name.trim(), '');
      saveVerifiedEmail(walletAddress, email);
      setIsCodeModalOpen(false);
      setVerified(true);
    } catch (err) {
      setModalError(err.message || 'Invalid code. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!verified) return;
    const t = setTimeout(() => navigate('/', { replace: true }), 1500);
    return () => clearTimeout(t);
  }, [verified, navigate]);

  if (verified) {
    return (
      <Alert severity="success" sx={{ mt: 2 }}>
        Email verified! Redirecting you to the home page…
      </Alert>
    );
  }

  return (
    <Box component="form" onSubmit={handleProfileSubmit} noValidate sx={{ mt: 2 }}>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Enter your name and university email
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <TextField
        fullWidth
        label="Full name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Your name"
        autoComplete="name"
        margin="normal"
        autoFocus
      />

      <TextField
        fullWidth
        label="Taibah university email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={`your.name${TAIBAH_EMAIL_SUFFIX}`}
        autoComplete="email"
        margin="normal"
      />

      <Button
        type="submit"
        fullWidth
        variant="contained"
        size="large"
        disabled={loading || !name.trim() || !email.trim()}
        sx={{ mt: 3, py: 1.5 }}
      >
        Submit
      </Button>

      <Dialog
        open={isCodeModalOpen}
        onClose={loading ? undefined : () => setIsCodeModalOpen(false)}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Enter verification code</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2, mt: 0.5 }}>
            A verification code was sent to {email.trim() || 'your email'} (virtual). For demo use: <strong>{appSettings.verificationCode}</strong>
          </Typography>

          {modalError && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={() => setModalError('')}>
              {modalError}
            </Alert>
          )}

          <TextField
            fullWidth
            label="Verification code"
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
            placeholder="123456"
            inputProps={{ maxLength: 6, inputMode: 'numeric', pattern: '[0-9]*' }}
            autoComplete="one-time-code"
            autoFocus
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setIsCodeModalOpen(false)} disabled={loading}>
            Cancel
          </Button>
          <Button onClick={handleVerifyCode} variant="contained" disabled={loading || !code.trim()}>
            {loading ? 'Verifying…' : 'Continue'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
