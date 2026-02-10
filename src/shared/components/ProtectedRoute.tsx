import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppStore } from '../store';

interface ProtectedRouteProps {
  children: ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const hasCompletedOnboarding = useAppStore(state => state.hasCompletedOnboarding);

  // Si no ha completado onboarding, redirigir al inicio del onboarding
  if (!hasCompletedOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }

  // Si ya completó onboarding, permitir acceso
  return <>{children}</>;
};