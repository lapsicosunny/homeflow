/**
 * CardOptionsModal Component
 * Modal para mostrar opciones después de voltear una carta
 */

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export interface CardOption {
  id: string;
  icon: string;
  title: string;
  description: string;
  route: string;
}

interface CardOptionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  subtitle: string;
  options: CardOption[];
  onSelectOption: (route: string) => void;
  gradientColors: string[];
}

export const CardOptionsModal: React.FC<CardOptionsModalProps> = ({
  isOpen,
  onClose,
  title,
  subtitle,
  options,
  onSelectOption,
  gradientColors
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={styles.overlay}
            onClick={onClose}
          />

          {/* Modal Container */}
          <div style={styles.modal}>
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 50 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 50 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              style={{
                ...styles.modalContent,
                background: `linear-gradient(135deg, ${gradientColors[0]}, ${gradientColors[1]})`,
              }}
            >
              {/* Close button */}
              <motion.button
                style={styles.closeButton}
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
              >
                <X size={24} color="#4A5568" />
              </motion.button>

              {/* Header */}
              <motion.div
                style={styles.header}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <h2 style={styles.title}>{title}</h2>
                <p style={styles.subtitle}>{subtitle}</p>
              </motion.div>

              {/* Options grid */}
              <div style={styles.optionsGrid}>
                {options.map((option, index) => (
                  <motion.button
                    key={option.id}
                    style={styles.optionCard}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 + index * 0.1 }}
                    whileHover={{
                      scale: 1.02,
                      boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onSelectOption(option.route)}
                  >
                    {/* Icon */}
                    <motion.div
                      style={styles.optionIcon}
                      animate={{
                        y: [0, -3, 0],
                      }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        delay: index * 0.3
                      }}
                    >
                      {option.icon}
                    </motion.div>

                    {/* Text */}
                    <h3 style={styles.optionTitle}>{option.title}</h3>
                    <p style={styles.optionDescription}>{option.description}</p>
                  </motion.button>
                ))}
              </div>

              {/* Decorative elements */}
              <motion.div
                style={styles.decorCircle1}
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 4, repeat: Infinity }}
              />
              <motion.div
                style={styles.decorCircle2}
                animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 4, repeat: Infinity, delay: 2 }}
              />
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

const styles: Record<string, React.CSSProperties> = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    backdropFilter: 'blur(8px)',
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modal: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1001,
    pointerEvents: 'none',
  },
  modalContent: {
    position: 'relative',
    width: '90%',
    maxWidth: 420,
    maxHeight: '85vh',
    borderRadius: 24,
    padding: 25,
    boxShadow: '0 25px 60px rgba(0,0,0,0.3)',
    border: '3px solid rgba(255,255,255,0.5)',
    overflow: 'auto',
    pointerEvents: 'auto',
  },
  closeButton: {
    position: 'absolute',
    top: 15,
    right: 15,
    width: 40,
    height: 40,
    borderRadius: '50%',
    border: 'none',
    backgroundColor: 'rgba(255,255,255,0.8)',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  header: {
    textAlign: 'center',
    marginBottom: 25,
  },
  title: {
    fontSize: 28,
    fontWeight: 700,
    color: '#2D3748',
    margin: 0,
    textShadow: '0 2px 4px rgba(255,255,255,0.5)',
  },
  subtitle: {
    fontSize: 14,
    color: '#4A5568',
    margin: '8px 0 0 0',
  },
  optionsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: 15,
  },
  optionCard: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 16,
    border: 'none',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
    transition: 'all 0.3s ease',
  },
  optionIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: 600,
    color: '#2D3748',
    margin: 0,
  },
  optionDescription: {
    fontSize: 12,
    color: '#718096',
    margin: '4px 0 0 0',
    textAlign: 'center',
  },
  decorCircle1: {
    position: 'absolute',
    top: -50,
    left: -50,
    width: 150,
    height: 150,
    borderRadius: '50%',
    backgroundColor: 'rgba(255,255,255,0.2)',
    pointerEvents: 'none',
  },
  decorCircle2: {
    position: 'absolute',
    bottom: -30,
    right: -30,
    width: 100,
    height: 100,
    borderRadius: '50%',
    backgroundColor: 'rgba(255,255,255,0.2)',
    pointerEvents: 'none',
  },
};

export default CardOptionsModal;
