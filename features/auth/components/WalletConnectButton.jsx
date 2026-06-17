import React, { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Menu from '@mui/material/Menu';
import Typography from '@mui/material/Typography';
import MenuItem from '@mui/material/MenuItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import LogoutIcon from '@mui/icons-material/Logout';
import { useWalletContext } from '../../../context/index.js';
import { formatAddress } from '../../../utils/formatAddress.js';
import { formatEthBalance } from '../../../utils/formatBalance.js';

/**
 * Header wallet button: "Connect Wallet" or truncated address with disconnect menu.
 */
export function WalletConnectButton() {
  const { address, isConnected, connect, disconnect, loading, hasWallet, getEthBalance   } = useWalletContext();

  const [ethBalance, setEthBalance] = useState(null);

  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);

  useEffect(() => {
      const fetchBalance = async () => {
        if (isConnected) {
          const balance = await getEthBalance();
          setEthBalance(balance);
        } else {
          setEthBalance(null);
        }
      };
  
      fetchBalance();
    }, [isConnected, getEthBalance]);

  const handleClick = (e) => {
    if (isConnected) setAnchorEl(e.currentTarget);
    else connect();
  };

  const handleClose = () => setAnchorEl(null);

  const handleDisconnect = () => {
    disconnect();
    handleClose();
  };

  if (!hasWallet) {
    return (
      <Button
        variant="outlined"
        color="warning"
        startIcon={<AccountBalanceWalletIcon />}
        href="https://metamask.io/download/"
        target="_blank"
        rel="noopener noreferrer"
      >
        Install MetaMask
      </Button>
    );
  }

  if (isConnected) {
    const shortAddress = formatAddress(address, 4);
    return (
      <>
        <Button
          variant="outlined"
          onClick={handleClick}
          startIcon={<AccountBalanceWalletIcon />}
          sx={{ textTransform: 'none', minWidth: 0 }}
          color="inherit"
        >
          {shortAddress}
          {ethBalance != null && (
            <Box component="span" sx={{ ml: 0.5, opacity: 0.9 }}>
              · {formatEthBalance(ethBalance)} ETH
            </Box>
          )}
        </Button>
        <Menu
          anchorEl={anchorEl}
          open={open}
          onClose={handleClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <MenuItem disabled sx={{ flexDirection: 'column', alignItems: 'flex-start' }}>
            <ListItemText primary={formatAddress(address)} secondary={ethBalance != null ? `${formatEthBalance(ethBalance)} ETH` : 'Connected'} />
            <Typography variant="caption" sx={{ wordBreak: 'break-all', mt: 0.5, color: 'text.secondary' }}>
              {address}
            </Typography>
          </MenuItem>
          <MenuItem onClick={handleDisconnect}>
            <ListItemIcon>
              <LogoutIcon fontSize="small" />
            </ListItemIcon>
            <ListItemText primary="Disconnect" />
          </MenuItem>
        </Menu>
      </>
    );
  }

  return (
    <Button
      variant="contained"
      onClick={connect}
      disabled={loading}
      startIcon={<AccountBalanceWalletIcon />}
    >
      {loading ? 'Connecting…' : 'Connect Wallet'}
    </Button>
  );
}
