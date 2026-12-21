import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { dashboardPath, useAuth } from '../context/AuthContext';
import { PageLoader } from './ui';
import type { Role } from '../types';

/** Requires login. While the session is being restored we wait instead of redirecting. */
export function PrivateRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />;
  return <Outlet />;
}

export function RoleRoute({ role }: { role: Role }) {
  const { user } = useAuth();
  if (!user) return null;
  if (user.role !== role) return <Navigate to={dashboardPath(user.role)} replace />;
  return <Outlet />;
}

export function DashboardIndex() {
  const { user } = useAuth();
  return <Navigate to={dashboardPath(user!.role)} replace />;
}

/** Login / register should not be shown to logged-in users */
export function GuestRoute() {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (user) return <Navigate to={dashboardPath(user.role)} replace />;
  return <Outlet />;
}