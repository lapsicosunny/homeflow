import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../../shared/store';

/**
 * Hook personalizado para navegar al "home" correcto según el estado del usuario
 * Siempre navega a /mi-casa (DashboardScreen) después de completar flujos
 */
export const useNavigateHome = () => {
  const navigate = useNavigate();

  const navigateHome = () => {
    navigate('/mi-casa');
  };

  return navigateHome;
};
