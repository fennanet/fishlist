import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './AuthContext';

export default function RequireAuth() {
  const { user, loading } = useAuth();

  if (loading) return <p>aan het laden...</p>;
  if (!user) return <Navigate to="/login" replace />;

  return <Outlet />;
}