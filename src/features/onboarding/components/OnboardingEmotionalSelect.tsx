import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { EmotionalSelector } from '../../../shared/components/EmotionalSelector';
import { EmotionalState } from '../../../shared/types/emotions';
import { useAppStore } from '../../../shared/store';

/**
 * Componente de selección emocional para onboarding
 * Usa EmotionalSelector directamente (sin modal)
 */
export const OnboardingEmotionalSelect: React.FC = () => {
  const navigate = useNavigate();
  const setEmotionalState = useAppStore((state) => state.setEmotionalState);
  const [selected, setSelected] = useState<EmotionalState | null>(null);

  const handleComplete = () => {
    if (selected) {
      setEmotionalState(selected);
      navigate('/onboarding/empathy');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-sage-50 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <EmotionalSelector
          selected={selected}
          onSelect={setSelected}
          title="¿Cómo te sientes con tu hogar ahora mismo?"
          subtitle="Tu compañero de organización del hogar"
          layout="grid"
          showContinueButton
          onContinue={handleComplete}
        />
      </div>
    </div>
  );
};
