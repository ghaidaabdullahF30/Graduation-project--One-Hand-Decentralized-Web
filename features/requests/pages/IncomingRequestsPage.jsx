import React from 'react';
import Box from '@mui/material/Box';
import InboxIcon from '@mui/icons-material/Inbox';
import { useIncomingRequests } from '../hooks/useIncomingRequests.js';
import { RequestCard } from '../components/RequestCard.jsx';
import { LoadingSpinner, ErrorMessage, EmptyState, PageContainer } from '../../../components/index.js';
import { usePageTitle } from '../../../hooks/usePageTitle.js';

export function IncomingRequestsPage() {
  usePageTitle('Incoming requests');
  const {
    walletAddress,
    requests,
    loading,
    error,
    accept,
    decline,
    submitDeliveryAction,
    reportDispute,
    actionLoading,
  } = useIncomingRequests();

  if (!walletAddress) {
    return (
      <PageContainer
        maxWidth={720}
        title="Incoming requests"
        subtitle="Connect your wallet to see requests for your services."
        icon={<InboxIcon />}
      />
    );
  }

  if (loading) {
    return <LoadingSpinner message="Loading incoming requests…" fullPage />;
  }

  return (
    <PageContainer
      maxWidth={720}
      title="Incoming requests"
      subtitle="Requests for your services. Accept or decline; after accepting, submit delivery when done."
      icon={<InboxIcon />}
    >
      {error && (
        <Box sx={{ mb: 2 }}>
          <ErrorMessage message={error} />
        </Box>
      )}

      {requests.length === 0 ? (
        <EmptyState
          title="No incoming requests"
          message="When someone requests one of your services, it will appear here."
        />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {requests.map(({ request, serviceSummary }) => (
            <RequestCard
              key={request.requestId}
              request={request}
              serviceSummary={serviceSummary}
              role="provider"
              onAccept={accept}
              onDecline={decline}
              onSubmitDelivery={submitDeliveryAction}
              onReportDispute={reportDispute}
              loading={actionLoading}
            />
          ))}
        </Box>
      )}
    </PageContainer>
  );
}
