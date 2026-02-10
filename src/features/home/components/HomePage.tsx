  import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../../../shared/store';
import { EmotionalCheckModal } from '../../../shared/components/EmotionalCheckModal';
import { isDateToday } from '../../../shared/utils/dateUtils';
import type { EmotionalState } from '../../../shared/types/emotions';


export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const dailyEmotionalState = useAppStore((s) => s.dailyEmotionalState);
  const lastEmotionalCheckDate = useAppStore((s) => s.lastEmotionalCheckDate);
  const setDailyEmotionalState = useAppStore((s) => s.setDailyEmotionalState);
  const [showEmotionalCheck, setShowEmotionalCheck] = useState(false);

  // Verificar si necesita seleccionar estado emocional
  useEffect(() => {
    const needsEmotionalCheck =
      !dailyEmotionalState ||
      !lastEmotionalCheckDate ||
      !isDateToday(lastEmotionalCheckDate);

    setShowEmotionalCheck(needsEmotionalCheck);
  }, [dailyEmotionalState, lastEmotionalCheckDate]);

  // Redirigir al flujo correspondiente según estado emocional
  const handleEmotionalStateComplete = (state: EmotionalState) => {
    setDailyEmotionalState(state);
    setShowEmotionalCheck(false);

    // Redirigir al flujo correspondiente
    switch (state) {
      case 'overwhelmed':
        navigate('/route/overwhelmed');
        break;
      case 'hardtostart':
        navigate('/route/hardtostart');
        break;
      case 'tengoalgodeenergia':
        navigate('/route/haveenergy');
        break;
      case 'good':
        navigate('/route/good');
        break;
      default:
        // Si no hay match, quedarse en home
        break;
    }
  };

  const getEmotionalStateLabel = (state: string) => {
    switch (state) {
      case 'overwhelmed':
        return '😰 Abrumado/a';
      case 'hardtostart':
        return '😓 Me cuesta empezar';
      case 'tengoalgodeenergia':
        return '⚡ Tengo algo de energía';
      case 'good':
        return '😊 Bien';
      default:
        return 'Sin seleccionar';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-sage-50 p-4">
      {/* Modal de check emocional diario */}
      <EmotionalCheckModal
        isOpen={showEmotionalCheck}
        onComplete={handleEmotionalStateComplete}
        context="daily"
      />

            
    </div>
  );};


 
  

 

export default HomePage;