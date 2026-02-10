/**
 * BodyScanExercise - Escaneo Corporal Guiado
 *
 * Guía al usuario a través de diferentes zonas del cuerpo
 * para liberar tensión y aumentar la conciencia corporal.
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Activity,
  Play,
  Pause,
  SkipForward,
  Check,
} from 'lucide-react';
import { Button } from '../../../shared/components/Button';
import { useAppStore } from '../../../shared/store';
import { BODY_SCAN_ZONES, type BodyZone } from '../types';
import {
  startRelaxationSession,
  completeRelaxationSession,
} from '../../../db/operations/relaxation';

// ============================================================================
// TIPOS
// ============================================================================

type FlowPhase =
  | 'intro'       // Introducción
  | 'checkin'     // Check-in de ansiedad
  | 'exercise'    // El ejercicio
  | 'complete';   // Completado

// ============================================================================
// COMPONENTE DE SILUETA CORPORAL
// ============================================================================

interface BodySilhouetteProps {
  activeZone: string;
  completedZones: string[];
}

const BodySilhouette: React.FC<BodySilhouetteProps> = ({ activeZone, completedZones }) => {
  const getZoneColor = (zoneId: string) => {
    if (activeZone === zoneId) return 'fill-violet-400 animate-pulse';
    if (completedZones.includes(zoneId)) return 'fill-emerald-400';
    return 'fill-gray-300';
  };

  return (
    <svg viewBox="0 0 100 200" className="w-32 h-64 mx-auto">
      {/* Cabeza - neck_face */}
      <ellipse
        cx="50"
        cy="20"
        rx="15"
        ry="18"
        className={`transition-all duration-500 ${getZoneColor('neck_face')}`}
      />

      {/* Cuello */}
      <rect
        x="45"
        y="38"
        width="10"
        height="10"
        className={`transition-all duration-500 ${getZoneColor('neck_face')}`}
      />

      {/* Pecho y espalda - chest_back */}
      <ellipse
        cx="50"
        cy="70"
        rx="25"
        ry="25"
        className={`transition-all duration-500 ${getZoneColor('chest_back')}`}
      />

      {/* Brazos - arms_hands */}
      <ellipse
        cx="20"
        cy="70"
        rx="8"
        ry="25"
        className={`transition-all duration-500 ${getZoneColor('arms_hands')}`}
      />
      <ellipse
        cx="80"
        cy="70"
        rx="8"
        ry="25"
        className={`transition-all duration-500 ${getZoneColor('arms_hands')}`}
      />

      {/* Manos */}
      <circle
        cx="20"
        cy="100"
        r="6"
        className={`transition-all duration-500 ${getZoneColor('arms_hands')}`}
      />
      <circle
        cx="80"
        cy="100"
        r="6"
        className={`transition-all duration-500 ${getZoneColor('arms_hands')}`}
      />

      {/* Abdomen - hips_abdomen */}
      <ellipse
        cx="50"
        cy="110"
        rx="20"
        ry="18"
        className={`transition-all duration-500 ${getZoneColor('hips_abdomen')}`}
      />

      {/* Piernas - feet_legs */}
      <ellipse
        cx="38"
        cy="155"
        rx="10"
        ry="30"
        className={`transition-all duration-500 ${getZoneColor('feet_legs')}`}
      />
      <ellipse
        cx="62"
        cy="155"
        rx="10"
        ry="30"
        className={`transition-all duration-500 ${getZoneColor('feet_legs')}`}
      />

      {/* Pies */}
      <ellipse
        cx="38"
        cy="190"
        rx="8"
        ry="5"
        className={`transition-all duration-500 ${getZoneColor('feet_legs')}`}
      />
      <ellipse
        cx="62"
        cy="190"
        rx="8"
        ry="5"
        className={`transition-all duration-500 ${getZoneColor('feet_legs')}`}
      />
    </svg>
  );
};

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================

export const BodyScanExercise: React.FC = () => {
  const navigate = useNavigate();
  const userId = useAppStore((state) => state.userId);

  // Estado del flujo
  const [flowPhase, setFlowPhase] = useState<FlowPhase>('intro');
  const [sessionId, setSessionId] = useState<number | null>(null);

  // Estado del check-in
  const [anxietyBefore, setAnxietyBefore] = useState<number>(5);

  // Estado del ejercicio
  const [currentZoneIndex, setCurrentZoneIndex] = useState(0);
  const [completedZones, setCompletedZones] = useState<string[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Estado del completado
  const [anxietyAfter, setAnxietyAfter] = useState<number>(3);
  const [feltCalmer, setFeltCalmer] = useState<boolean | null>(null);

  // Refs
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Zona actual
  const currentZone = BODY_SCAN_ZONES[currentZoneIndex];

  // ============================================================================
  // EFECTOS
  // ============================================================================

  useEffect(() => {
    if (flowPhase === 'exercise' && currentZone && !isPaused && !isTransitioning) {
      // Iniciar temporizador para esta zona
      setTimeRemaining(currentZone.duration);

      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            // Zona completada
            handleZoneComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
    }
  }, [flowPhase, currentZoneIndex, isPaused, isTransitioning]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleStartExercise = async () => {
    if (!userId) return;

    const id = await startRelaxationSession(
      userId,
      'body_scan',
      undefined,
      anxietyBefore
    );
    setSessionId(id);
    setFlowPhase('exercise');
  };

  const handleZoneComplete = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    setCompletedZones((prev) => [...prev, currentZone.id]);
    setIsTransitioning(true);

    // Pequeña pausa antes de la siguiente zona
    setTimeout(() => {
      if (currentZoneIndex < BODY_SCAN_ZONES.length - 1) {
        setCurrentZoneIndex((prev) => prev + 1);
        setIsTransitioning(false);
      } else {
        setFlowPhase('complete');
      }
    }, 1500);
  };

  const handleSkipZone = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    handleZoneComplete();
  };

  const handlePauseResume = () => {
    setIsPaused(!isPaused);
  };

  const handleComplete = async () => {
    if (!sessionId) return;

    // Calcular duración total
    const duration = BODY_SCAN_ZONES.reduce((sum, zone) => sum + zone.duration, 0);

    await completeRelaxationSession(sessionId, {
      duration,
      completed: true,
      anxietyAfter,
      feltCalmer: feltCalmer === true,
      wouldRepeat: feltCalmer !== false,
    });

    navigate('/relax');
  };

  // ============================================================================
  // RENDERS
  // ============================================================================

  // Fase: Introducción
  if (flowPhase === 'intro') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-violet-50 to-purple-100 flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-violet-500 to-purple-600 text-white p-6">
          <button
            onClick={() => navigate('/relax')}
            className="flex items-center gap-2 text-white/80 hover:text-white mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Volver</span>
          </button>

          <div className="flex items-center gap-3">
            <Activity className="w-8 h-8" />
            <div>
              <h1 className="text-xl font-bold">Escaneo Corporal</h1>
              <p className="text-white/80 text-sm">~5 minutos</p>
            </div>
          </div>
        </div>

        <div className="flex-1 p-6 flex flex-col justify-between">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-6 shadow-md mb-6"
            >
              <h2 className="font-semibold text-gray-800 mb-4 text-center">
                ¿Qué es el escaneo corporal?
              </h2>
              <p className="text-gray-600 mb-4 text-center">
                Una técnica de relajación donde recorres mentalmente cada parte
                de tu cuerpo, notando sensaciones y soltando tensión.
              </p>

              {/* Silueta preview */}
              <div className="my-6">
                <BodySilhouette activeZone="" completedZones={[]} />
              </div>

              <div className="space-y-2 text-sm text-gray-500">
                <p className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-violet-400" />
                  Zona activa
                </p>
                <p className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-emerald-400" />
                  Zona completada
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-violet-50 rounded-xl p-4 border border-violet-200"
            >
              <p className="text-violet-700 text-sm text-center">
                🧘 Busca un lugar cómodo donde puedas relajarte sin interrupciones.
              </p>
            </motion.div>
          </div>

          <Button
            onClick={() => setFlowPhase('checkin')}
            className="w-full"
          >
            Estoy listo/a
          </Button>
        </div>
      </div>
    );
  }

  // Fase: Check-in
  if (flowPhase === 'checkin') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-violet-50 to-purple-100 flex flex-col">
        <div className="bg-gradient-to-r from-violet-500 to-purple-600 text-white p-6">
          <h1 className="text-xl font-bold">Antes de empezar...</h1>
          <p className="text-white/80 text-sm mt-1">
            ¿Cuánta tensión sientes en tu cuerpo?
          </p>
        </div>

        <div className="flex-1 p-6 flex flex-col justify-between">
          <div>
            <p className="text-center text-gray-600 mb-8">
              En una escala del 1 al 10
            </p>

            <div className="flex justify-between items-center mb-4">
              <span className="text-sm text-gray-500">Muy relajado</span>
              <span className="text-sm text-gray-500">Muy tenso</span>
            </div>

            <div className="flex gap-2">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => (
                <button
                  key={value}
                  onClick={() => setAnxietyBefore(value)}
                  className={`flex-1 py-3 rounded-lg font-medium text-sm transition-all ${
                    anxietyBefore === value
                      ? 'bg-violet-500 text-white shadow-md scale-110'
                      : 'bg-white text-gray-600 border border-gray-200'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>

            <p className="text-center text-2xl mt-8">
              {anxietyBefore <= 3 ? '😌' : anxietyBefore <= 5 ? '😐' : anxietyBefore <= 7 ? '😣' : '😫'}
            </p>
          </div>

          <Button onClick={handleStartExercise} className="w-full">
            <Play className="w-5 h-5 mr-2" />
            Comenzar Escaneo
          </Button>
        </div>
      </div>
    );
  }

  // Fase: Ejercicio
  if (flowPhase === 'exercise' && currentZone) {
    const progress = ((currentZoneIndex + 1) / BODY_SCAN_ZONES.length) * 100;

    return (
      <div className="min-h-screen bg-gradient-to-b from-slate-900 via-violet-900 to-slate-900 flex flex-col">
        {/* Decoración */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute w-96 h-96 bg-violet-500/10 rounded-full blur-3xl -top-20 -right-20" />
          <div className="absolute w-96 h-96 bg-purple-500/10 rounded-full blur-3xl -bottom-20 -left-20" />
        </div>

        {/* Barra de progreso */}
        <div className="relative z-10 p-4">
          <div className="h-2 bg-white/10 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-violet-400 to-purple-500"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
          <p className="text-white/60 text-sm text-center mt-2">
            Zona {currentZoneIndex + 1} de {BODY_SCAN_ZONES.length}
          </p>
        </div>

        {/* Contenido principal */}
        <div className="relative z-10 flex-1 p-6 flex flex-col items-center justify-center">
          {/* Silueta */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-6"
          >
            <BodySilhouette
              activeZone={currentZone.id}
              completedZones={completedZones}
            />
          </motion.div>

          {/* Zona actual */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentZone.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center max-w-sm"
            >
              <div className="flex items-center justify-center gap-3 mb-4">
                <span className="text-4xl">{currentZone.emoji}</span>
                <h2 className="text-2xl font-bold text-white">
                  {currentZone.name}
                </h2>
              </div>

              <p className="text-white/80 text-lg mb-4">
                {currentZone.instruction}
              </p>

              {/* Tips */}
              <div className="bg-white/10 rounded-xl p-4 mb-6">
                {currentZone.tips.map((tip, index) => (
                  <p key={index} className="text-white/60 text-sm mb-1">
                    • {tip}
                  </p>
                ))}
              </div>

              {/* Temporizador */}
              <div className="flex items-center justify-center gap-2 text-white/60">
                <div className="w-16 h-16 rounded-full border-4 border-violet-400
                  flex items-center justify-center">
                  <span className="text-2xl font-bold text-white">
                    {timeRemaining}
                  </span>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Mensaje de transición */}
          <AnimatePresence>
            {isTransitioning && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 flex items-center justify-center bg-slate-900/80"
              >
                <div className="text-center">
                  <Check className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
                  <p className="text-white text-xl">Zona completada</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Controles */}
        <div className="relative z-10 p-6 flex justify-center gap-4">
          <button
            onClick={handlePauseResume}
            className="w-14 h-14 rounded-full bg-white/10 text-white flex items-center justify-center
              hover:bg-white/20 transition-colors"
          >
            {isPaused ? <Play className="w-6 h-6" /> : <Pause className="w-6 h-6" />}
          </button>

          <button
            onClick={handleSkipZone}
            className="w-14 h-14 rounded-full bg-white/10 text-white flex items-center justify-center
              hover:bg-white/20 transition-colors"
          >
            <SkipForward className="w-6 h-6" />
          </button>
        </div>
      </div>
    );
  }

  // Fase: Completado
  if (flowPhase === 'complete') {
    return (
      <div className="min-h-screen bg-gradient-to-b from-violet-50 to-purple-100 flex flex-col">
        <div className="bg-gradient-to-r from-violet-500 to-purple-600 text-white p-6">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Check className="w-6 h-6" />
            ¡Escaneo Completado!
          </h1>
          <p className="text-white/80 text-sm mt-1">
            Has recorrido todo tu cuerpo
          </p>
        </div>

        <div className="flex-1 p-6 flex flex-col justify-between">
          <div>
            {/* Resumen */}
            <div className="bg-white rounded-2xl p-5 shadow-md mb-6">
              <div className="text-center mb-4">
                <BodySilhouette activeZone="" completedZones={BODY_SCAN_ZONES.map(z => z.id)} />
              </div>
              <p className="text-center text-gray-600">
                Escaneaste {BODY_SCAN_ZONES.length} zonas de tu cuerpo
              </p>
            </div>

            {/* Check de tensión post */}
            <div className="mb-6">
              <p className="text-center text-gray-600 mb-4">
                ¿Cuánta tensión sientes ahora?
              </p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => (
                  <button
                    key={value}
                    onClick={() => setAnxietyAfter(value)}
                    className={`flex-1 py-2 rounded-lg text-sm transition-all ${
                      anxietyAfter === value
                        ? 'bg-violet-500 text-white shadow-md'
                        : 'bg-white text-gray-600 border border-gray-200'
                    }`}
                  >
                    {value}
                  </button>
                ))}
              </div>

              {anxietyBefore - anxietyAfter > 0 && (
                <p className="text-center text-violet-600 font-medium mt-4">
                  ¡Tu tensión bajó {anxietyBefore - anxietyAfter} puntos! 🎉
                </p>
              )}
            </div>

            {/* Pregunta de feedback */}
            <div>
              <p className="text-center text-gray-600 mb-4">
                ¿Te sientes más relajado/a?
              </p>
              <div className="flex gap-4">
                <button
                  onClick={() => setFeltCalmer(true)}
                  className={`flex-1 py-4 rounded-xl text-lg transition-all ${
                    feltCalmer === true
                      ? 'bg-violet-500 text-white shadow-md'
                      : 'bg-white text-gray-600 border border-gray-200'
                  }`}
                >
                  Sí 😌
                </button>
                <button
                  onClick={() => setFeltCalmer(false)}
                  className={`flex-1 py-4 rounded-xl text-lg transition-all ${
                    feltCalmer === false
                      ? 'bg-amber-500 text-white shadow-md'
                      : 'bg-white text-gray-600 border border-gray-200'
                  }`}
                >
                  No mucho 😕
                </button>
              </div>
            </div>
          </div>

          <Button
            onClick={handleComplete}
            disabled={feltCalmer === null}
            className="w-full"
          >
            Guardar y Terminar
          </Button>
        </div>
      </div>
    );
  }

  return null;
};

export default BodyScanExercise;
