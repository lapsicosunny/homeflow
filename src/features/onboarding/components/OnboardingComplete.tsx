import React, { useState, useEffect } from 'react';
import { GetStartedModal } from './GetStartedModal';
import { HouseAvatarModal } from './HouseAvatarModal';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../../shared/store';

export const OnboardingComplete: React.FC = () => {
  const [showGetStartedModal, setShowGetStartedModal] = useState(false);
  const [showHouseAvatarModal, setShowHouseAvatarModal] = useState(false);
  const navigate = useNavigate();
  const setSelectedHouseAvatar = useAppStore((s) => s.setSelectedHouseAvatar);
  const setOnboardingComplete = useAppStore((s) => s.setOnboardingComplete);

  // ✅ Marcar onboarding como completado al montar el componente
  useEffect(() => {
    setOnboardingComplete();
    console.log('✅ Onboarding marked as complete in store');
  }, [setOnboardingComplete]);

  const handleBeginClick = () => {
    // Primero mostrar el modal de selección de casa
    setShowHouseAvatarModal(true);
  };

  const handleHouseSelected = (houseId: number) => {
    setSelectedHouseAvatar(houseId);
    setShowHouseAvatarModal(false);
    // Después mostrar el modal de GetStarted
    setTimeout(() => {
      setShowGetStartedModal(true);
    }, 300);
  };

  const handleCloseModal = () => {
    setShowGetStartedModal(false);
    // ✅ Navegar al dashboard después de cerrar el modal
    navigate('/dashboard');
  };

  const handleSkip = () => {
    // ✅ Ir directamente al dashboard
    navigate('/dashboard');
  };


  return (
    <div className="your-content">
      {/* Tu contenido existente */}

      {/* Botón "Comenzar a usar Homeflow" */}
      <button
        onClick={handleBeginClick}
        className="your-button-classes"
      >
        Comenzar a usar Homeflow
      </button>

      {/* Modal de selección de casa */}
      <HouseAvatarModal
        isOpen={showHouseAvatarModal}
        onClose={() => setShowHouseAvatarModal(false)}
        onSelectHouse={handleHouseSelected}
      />

      {/* Modal de GetStarted */}
      <GetStartedModal
        isOpen={showGetStartedModal}
        onClose={handleCloseModal}
      />
    </div>
  );
};


