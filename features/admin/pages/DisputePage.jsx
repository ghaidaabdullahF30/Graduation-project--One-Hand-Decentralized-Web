import React, { useState, useCallback } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { DisputeRequestCard } from '../components/DisputeRequestCard.jsx';
import { LoadingSpinner, ErrorMessage, EmptyState } from '../../../components/index.js';
import { useAdmin } from '../hooks/useAdmin.js';
import { useWalletContext } from '../../../context/WalletContext.jsx';
import { useDisputeRequests } from '../hooks/useDisputeRequests.js';
import { RequestStatus } from '../../../models/enums.js';
import { getRequestStatusLabel } from '../../../models/enums.js';

const STATUS_TABS = [
  { value: RequestStatus.ACCEPTED, label: 'Accepted' },
  { value: RequestStatus.IN_PROGRESS, label: 'In progress' },
  { value: RequestStatus.DELIVERED, label: 'Delivered' },
  { value: RequestStatus.DISPUTED, label: 'Disputed' },
];

/**
 * Admin dispute resolution: tabs by status, each request shown in a card with full info and actions.
 */
export function DisputePage() {
  const { address } = useWalletContext();
  const { adminRelease, adminRefund } = useAdmin(address);
  const {
    loading: listLoading,
    error: listError,
    requestsByStatus,
  } = useDisputeRequests();

  const [tabValue, setTabValue] = useState(RequestStatus.ACCEPTED);
  const [actionLoading, setActionLoading] = useState(null);
  const [actionError, setActionError] = useState(null);

  const requestsForTab = requestsByStatus[tabValue] ?? [];

  const handleTabChange = useCallback((_, newValue) => {
    setTabValue(newValue);
    setActionError(null);
  }, []);

  const handleRelease = useCallback(
    async (requestId) => {
      setActionLoading({ requestId, action: 'release' });
      setActionError(null);
      try {
        await adminRelease(requestId);
      } catch (err) {
        setActionError(err.message || 'Release failed.');
      } finally {
        setActionLoading(null);
      }
    },
    [adminRelease]
  );

  const handleRefund = useCallback(
    async (requestId) => {
      setActionLoading({ requestId, action: 'refund' });
      setActionError(null);
      try {
        await adminRefund(requestId);
      } catch (err) {
        setActionError(err.message || 'Refund failed.');
      } finally {
        setActionLoading(null);
      }
    },
    [adminRefund]
  );

  return (
    <Box>
      <Typography variant="h5" fontWeight={600} gutterBottom>
        Resolve dispute
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Choose a status tab. Each card shows the request with service and user info. Release to provider or refund to requester.
      </Typography>

      {listLoading ? (
        <LoadingSpinner message="Loading requests…" />
      ) : (
        <>
          <Tabs value={tabValue} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
            {STATUS_TABS.map(({ value, label }) => (
              <Tab key={value} value={value} label={label} />
            ))}
          </Tabs>

          <Typography variant="subtitle2" color="text.secondary" gutterBottom>
            {getRequestStatusLabel(tabValue)} ({requestsForTab.length})
          </Typography>

          {listError && <ErrorMessage message={listError} sx={{ mb: 2 }} />}
          {actionError && <ErrorMessage message={actionError} sx={{ mb: 2 }} />}

          {requestsForTab.length === 0 ? (
            <EmptyState
              title="No requests"
              message={`No requests with status "${getRequestStatusLabel(tabValue)}".`}
            />
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {requestsForTab.map((r) => (
                <DisputeRequestCard
                  key={r.requestId}
                  request={r}
                  onRelease={handleRelease}
                  onRefund={handleRefund}
                  actionLoading={actionLoading}
                />
              ))}
            </Box>
          )}
        </>
      )}
    </Box>
  );
}
