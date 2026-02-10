import React from 'react';
import { motion } from 'framer-motion';
import { Button } from './Button';
import {
  EmotionalState,
  EmotionalOption,
  EMOTIONAL_OPTIONS
} from '../types/emotions';

// ============================================================================
// INTERFACES
// ============================================================================

interface EmotionalOptionCardProps {
  option: EmotionalOption;
  selected: boolean;
  onSelect: (state: EmotionalState) => void;
  delay: number;
  layout: 'grid' | 'stack';
}

interface EmotionalSelectorProps {
  // Configuración de opciones
  options?: EmotionalOption[];

  // Estado actual
  selected: EmotionalState | null;
  onSelect: (state: EmotionalState) => void;

  // Personalización visual
  title?: string;
  subtitle?: string;
  icon?: string;

  // Layout
  layout?: 'grid' | 'stack';

  // Comportamiento
  disabled?: boolean;
  showContinueButton?: boolean;
  onContinue?: () => void;

  // Estilo
  className?: string;
}

// ============================================================================
// COMPONENTE: EmotionalOptionCard
// ============================================================================

const EmotionalOptionCard: React.FC<EmotionalOptionCardProps> = ({
  option,
  selected,
  onSelect,
  delay,
  layout,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={{ x: layout === 'stack' ? 5 : 0, scale: layout === 'grid' ? 1.02 : 1 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(option.state)}
      className={`
        bg-white border-2 rounded-xl p-5 cursor-pointer
        transition-all duration-300 flex items-center gap-4
        ${
          selected
            ? 'border-primary-500 bg-primary-50 shadow-lg'
            : 'border-gray-200 hover:border-primary-500 hover:bg-gray-50'
        }
      `}
    >
      <div className="text-5xl min-w-[60px] text-center">{option.icon}</div>
      <div className="flex-1 text-left">
        <h3 className="text-lg font-semibold text-gray-800 mb-1">
          {option.title}
        </h3>
        <p className="text-sm text-gray-600">{option.subtitle}</p>
      </div>
    </motion.div>
  );
};

// ============================================================================
// COMPONENTE PRINCIPAL: EmotionalSelector
// ============================================================================

export const EmotionalSelector: React.FC<EmotionalSelectorProps> = ({
  options = EMOTIONAL_OPTIONS,
  selected,
  onSelect,
  title,
  subtitle,
  icon = '🏠',
  layout = 'grid',
  disabled = false,
  showContinueButton = false,
  onContinue,
  className = '',
}) => {
  const handleContinue = () => {
    if (selected && onContinue) {
      onContinue();
    }
  };

  return (
    <div className={className}>
      {/* Header */}
      {(title || subtitle || icon) && (
        <div className="text-center mb-8">
          {icon && (
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{
                type: 'spring',
                stiffness: 260,
                damping: 20,
              }}
              className="text-6xl mb-4"
            >
              {icon}
            </motion.div>
          )}

          {title && (
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-3xl font-bold text-gray-800 mb-3"
            >
              {title}
            </motion.h2>
          )}

          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-lg text-gray-600"
            >
              {subtitle}
            </motion.p>
          )}
        </div>
      )}

      {/* Options */}
      <div
        className={
          layout === 'grid'
            ? 'grid grid-cols-1 md:grid-cols-2 gap-4 mb-8'
            : 'space-y-4 mb-8'
        }
      >
        {options.map((option, index) => (
          <EmotionalOptionCard
            key={option.state}
            option={option}
            selected={selected === option.state}
            onSelect={disabled ? () => {} : onSelect}
            delay={0.4 + index * 0.1}
            layout={layout}
          />
        ))}
      </div>

      {/* Continue Button */}
      {showContinueButton && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <Button
            onClick={handleContinue}
            disabled={!selected || disabled}
            fullWidth
            size="lg"
          >
            Continuar
          </Button>
        </motion.div>
      )}

      {/* Helper Text */}
      {showContinueButton && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="text-sm text-gray-500 text-center mt-4"
        >
          Puedes cambiar tu estado en cualquier momento
        </motion.p>
      )}
    </div>
  );
};
