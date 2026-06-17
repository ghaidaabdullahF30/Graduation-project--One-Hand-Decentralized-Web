import React from 'react';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { MainLayout, AdminLayout } from './layouts/index.js';
import { RequireWallet, RequireVerified, RequireAdmin } from './middleware/index.js';
import { HomePage } from './features/home/pages/HomePage.jsx';
import { VerifyEmailPage } from './features/auth/pages/VerifyEmailPage.jsx';
import { ConnectWalletPage } from './features/auth/pages/ConnectWalletPage.jsx';
import { ProfilePage } from './features/account/pages/ProfilePage.jsx';
import { BrowseServicesPage } from './features/services/pages/BrowseServicesPage.jsx';
import { ServiceDetailPage } from './features/services/pages/ServiceDetailPage.jsx';
import { CreateServicePage } from './features/services/pages/CreateServicePage.jsx';
import { EditServicePage } from './features/services/pages/EditServicePage.jsx';
import { MyRequestsPage } from './features/requests/pages/MyRequestsPage.jsx';
import { IncomingRequestsPage } from './features/requests/pages/IncomingRequestsPage.jsx';
import { AdminDashboardPage } from './features/admin/pages/AdminDashboardPage.jsx';
import { DisputePage } from './features/admin/pages/DisputePage.jsx';

const router = createBrowserRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'connect-wallet', element: <ConnectWalletPage /> },
      { path: 'verify-email', element: <VerifyEmailPage /> },
      { path: 'services', element: <BrowseServicesPage /> },
      { path: 'services/create', element: <RequireWallet><RequireVerified><CreateServicePage /></RequireVerified></RequireWallet> },
      { path: 'services/:id/edit', element: <RequireWallet><RequireVerified><EditServicePage /></RequireVerified></RequireWallet> },
      { path: 'services/:id', element: <ServiceDetailPage /> },
      { path: 'requests', element: <RequireWallet><RequireVerified><MyRequestsPage /></RequireVerified></RequireWallet> },
      { path: 'requests/incoming', element: <RequireWallet><RequireVerified><IncomingRequestsPage /></RequireVerified></RequireWallet> },
      { path: 'profile', element: <RequireWallet> <RequireVerified><ProfilePage/></RequireVerified></RequireWallet> },
      {
        path: 'admin',
        element: <RequireWallet><RequireAdmin><AdminLayout /></RequireAdmin></RequireWallet>,
        children: [
          { index: true, element: <AdminDashboardPage /> },
          { path: 'disputes', element: <DisputePage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);

export function Routes() {
  return <RouterProvider router={router} />;
}
