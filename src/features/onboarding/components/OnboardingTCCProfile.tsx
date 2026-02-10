import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles, Brain } from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { useAppStore } from '../../../shared/store';
import { db } from '../../../db/database';
import { TCC_QUESTIONS, type TCCQuestionOption } from '../../../shared/types/tccProfile';
import type { UserTCCProfile } from '../../../db/database';
import { getOrCreateUser } from '../../../db/operations/users';

export const OnboardingTCCProfile: React.FC = () => {
  const navigate = useNavigate();
  const userId = useAppStore((state) => state.userId);
  const [currentStep, setCurrentStep] = useState(0);
  const [showNote, setShowNote] = useState(false);
  const [selectedNote, setSelectedNote] = useState('');

  // ✅ V7: Estado del perfil TCC (solo cuestionario inicial)
  const [profile, setProfile] = useState<Partial<UserTCCProfile>>({
    userId: userId || 'default-user',
    effectiveTechniques: [],
    activeGoals: [],
    customTips: [],
    createdAt: new Date(),
    lastUpdated: new Date()
  });

  const currentQuestion = TCC_QUESTIONS[currentStep];
  const isLastQuestion = currentStep === TCC_QUESTIONS.length - 1;
  const progress = ((currentStep + 1) / TCC_QUESTIONS.length) * 100;

  const handleOptionSelect = (option: TCCQuestionOption) => {
    // Actualizar el perfil con la selección
    setProfile((prev) => ({
      ...prev,
      [currentQuestion.id]: option.value
    }));

    // Mostrar nota TCC
    setSelectedNote(option.tccNote);
    setShowNote(true);
  };

  const handleContinue = () => {
    setShowNote(false);

    if (isLastQuestion) {
      handleComplete();
    } else {
      setCurrentStep((prev) => prev + 1);
      setSelectedNote('');
    }
  };

  const handleComplete = async () => {
    try {
      // ✅ V8: Crear usuario en tabla central PRIMERO
      await getOrCreateUser(userId || 'default-user');

      // Guardar perfil en la base de datos
      await db.userTCCProfiles.add(profile as UserTCCProfile);

      // Establecer un estado emocional por defecto basado en el perfil TCC
      // Esto es necesario para compatibilidad con el flujo de onboarding existente
      const defaultEmotionalState = profile.mainDifficulty === 'energy' ? 'overwhelmed' : 'good';
      useAppStore.getState().setEmotionalState(defaultEmotionalState);
      useAppStore.getState().setOnboardingData({ emotionalState: defaultEmotionalState });

      // Navegar al siguiente paso del onboarding (configuración de habitaciones)
      navigate('/onboarding/rooms/step1');
    } catch (error) {
      console.error('Error saving TCC profile:', error);
      // Continuar de todos modos con estado por defecto
      useAppStore.getState().setEmotionalState('good');
      useAppStore.getState().setOnboardingData({ emotionalState: 'good' });
      navigate('/onboarding/rooms/step1');
    }
  };

  const handleBack = () => {
    if (showNote) {
      setShowNote(false);
    } else if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
      setSelectedNote('');
    } else {
      navigate(-1);
    }
  };

  const selectedValue = profile[currentQuestion.id as keyof UserTCCProfile] as string | undefined;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header con progreso */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 mt-4"
        >
          <button
            onClick={handleBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Volver</span>
          </button>

          {/* Barra de progreso */}
          <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-gray-600">
                Pregunta {currentStep + 1} de {TCC_QUESTIONS.length}
              </span>
              <span className="text-sm font-medium text-gray-600">
                {Math.round(progress)}%
              </span>
            </div>
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* Icono y título */}
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', delay: 0.1 }}
              className="inline-block mb-4"
            >
              <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-2xl flex items-center justify-center">
                <Brain className="w-8 h-8 text-white" />
              </div>
            </motion.div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              Conociendo tu perfil
            </h1>
            <p className="text-gray-600">
              Esto nos ayuda a personalizar las técnicas TCC para ti
            </p>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {!showNote ? (
            // PANTALLA 1: Pregunta con opciones
            <motion.div
              key={`question-${currentStep}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="bg-white rounded-3xl shadow-xl p-6 mb-6">
                <h2 className="text-xl font-bold text-gray-800 mb-2">
                  {currentQuestion.question}
                </h2>
                <p className="text-sm text-gray-500 mb-6">
                  {currentQuestion.subtitle}
                </p>

                <div className="space-y-3">
                  {currentQuestion.options.map((option, index) => (
                    <motion.button
                      key={option.value}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 + index * 0.05 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleOptionSelect(option)}
                      className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                        selectedValue === option.value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 bg-white hover:border-blue-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span className="text-3xl flex-shrink-0">{option.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="font-semibold text-gray-800 mb-1">
                            {option.label}
                          </div>
                          <div className="text-sm text-gray-600">
                            {option.subtitle}
                          </div>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          ) : (
            // PANTALLA 2: Nota TCC personalizada
            <motion.div
              key={`note-${currentStep}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 rounded-3xl shadow-2xl p-8 text-white mb-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.1 }}
                  className="text-6xl mb-6 text-center"
                >
                  💡
                </motion.div>

                <h2 className="text-2xl font-bold mb-4 text-center">
                  Perfecto, entiendo
                </h2>

                <div className="bg-white/20 backdrop-blur-sm rounded-xl p-5 mb-6">
                  <p className="text-lg leading-relaxed">
                    {selectedNote}
                  </p>
                </div>

                <div className="flex items-center gap-2 text-sm bg-white/10 rounded-lg p-3">
                  <Sparkles className="w-4 h-4 flex-shrink-0" />
                  <span>
                    {isLastQuestion
                      ? '¡Listo! Ya puedo empezar a personalizar tu experiencia'
                      : 'Vamos con la siguiente pregunta'}
                  </span>
                </div>
              </div>

              <Button onClick={handleContinue} className="w-full" size="lg">
                {isLastQuestion ? 'Completar perfil' : 'Siguiente pregunta'}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Nota educativa al final */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="bg-sage-50 rounded-xl p-4 mt-6"
        >
          <p className="text-xs text-sage-700 text-center">
            <strong>Nota:</strong> Este perfil evoluciona con el tiempo. El sistema aprenderá
            de tus patrones reales y ajustará las recomendaciones automáticamente.
          </p>
        </motion.div>
      </div>
    </div>
  );
};
