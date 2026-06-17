import React from 'react';
import Box from '@mui/material/Box';
import ListAltIcon from '@mui/icons-material/ListAlt';
import { useMyRequests } from '../hooks/useMyRequests.js';
import { RequestCard } from '../components/RequestCard.jsx';
import { LoadingSpinner, ErrorMessage, EmptyState, PageContainer } from '../../../components/index.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';

export function MyRequestsPage() {
  usePageTitle('My requests');
  const {
    walletAddress,
    requests,
    loading,
    error,
    fundEscrow,
    confirmCompletionAction,
    reportDispute,
    actionLoading,
  } = useMyRequests();

  if (!walletAddress) {
    return (
      <PageContainer
        maxWidth={720}
        title="My requests"
        subtitle="Connect your wallet to see your requests."
        icon={<ListAltIcon />}
      />
    );
  }

  if (loading) {
    return <LoadingSpinner message="Loading your requests…" fullPage />;
  }

  return (
    <PageContainer
      maxWidth={720}
      title="My requests"
      subtitle="Requests you made. Fund escrow after creating, then confirm completion when the provider delivers."
      icon={<ListAltIcon />}
    >
      {error && (
        <Box sx={{ mb: 2 }}>
          <ErrorMessage message={error} />
        </Box>
      )}

      {requests.length === 0 ? (
        <EmptyState
          title="No requests yet"
          message="Request a service from the service detail page to see it here."
        />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {requests.map(({ request, serviceSummary }) => (
            <RequestCard
              key={request.requestId}
              request={request}
              serviceSummary={serviceSummary}
              role="requester"
              onFundEscrow={fundEscrow}
              onConfirmCompletion={confirmCompletionAction}
              onReportDispute={reportDispute}
              loading={actionLoading}
            />
          ))}
        </Box>
      )}
    </PageContainer>
  );
}
