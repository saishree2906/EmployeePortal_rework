import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from './store/authStore';
import PortalLayout from './components/PortalLayout';
import LoginPage from './pages/Login';
import PortalIndex from './pages/portal/index';
import ProfilePage from './pages/portal/profile';
import LeavePage from './pages/portal/leave';
import PayslipPage from './pages/portal/payslip';
import ShiftsPage from './pages/portal/shifts';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 1000 * 60 * 5, retry: 2 } },
});

function RequireAuth() {
  const { isAuthenticated, userRole } = useAuthStore();
  const allowedRoles = ['Employee', 'Manager', 'HR', 'Admin'];

  if (!isAuthenticated || !userRole || !allowedRoles.includes(userRole)) {
    return <Navigate to="/login" replace />;
  }
  return <PortalLayout />;
}

const router = createBrowserRouter([
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/',
    element: <Navigate to="/portal" replace />,
  },
  {
    path: '/portal',
    element: <RequireAuth />,
    children: [
      { index: true,        element: <PortalIndex /> },
      { path: 'profile',    element: <ProfilePage /> },
      { path: 'leave',      element: <LeavePage /> },
      { path: 'payslip',    element: <PayslipPage /> },
      { path: 'shifts',     element: <ShiftsPage /> },
      { path: '*',          element: <Navigate to="/portal/profile" replace /> },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/portal" replace />,
  },
]);

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}