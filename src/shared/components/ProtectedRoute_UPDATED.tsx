import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAppStore } from '../store';

interface ProtectedRouteProps {
  children: ReactNode;
}

export const ProtectedRoute = ({ children }: ProtectedRouteProps) => {
  const location = useLocation();
  const hasCompletedOnboarding = useAppStore(state => state.hasCompletedOnboarding);
  
  // Si no ha completado onboarding y está intentando acceder a rutas protegidas
  if (!hasCompletedOnboarding) {
    // Si está en la raíz (/), redirigir a intro
    if (location.pathname === '/') {
      return <Navigate to="/intro" replace />;
    }
    
    // Si está intentando acceder a /welcome directamente, redirigir a intro
    if (location.pathname === '/welcome') {
      return <Navigate to="/intro" replace />;
    }
    
    // Para cualquier otra ruta protegida, redirigir a intro
    return <Navigate to="/intro" replace />;
  }
  
  // Si ya completó onboarding, permitir acceso
  return <>{children}</>;
};
