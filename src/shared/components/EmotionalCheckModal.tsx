import React, { useState } from 'react';
import { Modal } from './Modal';
import { EmotionalSelector } from './EmotionalSelector';
import { EmotionalState } from '../types/emotions';

// ============================================================================
// INTERFACES
// ============================================================================

interface EmotionalCheckModalProps {
  isOpen: boolean;
  onComplete: (state: EmotionalState) => void;
  context: 'onboarding' | 'daily';
  title?: string;
  subtitle?: string;
  onClose?: () => void;
}

// ============================================================================
// COMPONENTE: EmotionalCheckModal
// ============================================================================

export const EmotionalCheckModal: React.FC<EmotionalCheckModalProps> = ({
  isOpen,
  onComplete,
  context,
  title,
  subtitle,
  onClose,
}) => {
  const [selected, setSelected] = useState<EmotionalState | null>(null);

  const defaultTitle =
    context === 'onboarding'
      ? '¿Cómo te sientes con tu hogar ahora mismo?'
      : '¿Cómo te sientes hoy?';

  const defaultSubtitle =
    context === 'onboarding'
      ? 'Tu compañero de organización del hogar'
      : 'Tus tareas se adaptarán a tu estado de ánimo';

  const handleComplete = () => {
    if (selected) {
      onComplete(selected);
      setSelected(null); // Reset para próxima vez
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose || (() => {})}
      closeOnBackdrop={false}
      showCloseButton={false}
      size="lg"
    >
      <EmotionalSelector
        selected={selected}
        onSelect={setSelected}
        title={title || defaultTitle}
        subtitle={subtitle || defaultSubtitle}
        layout="grid"
        showContinueButton
        onContinue={handleComplete}
      />
    </Modal>
  );
};
