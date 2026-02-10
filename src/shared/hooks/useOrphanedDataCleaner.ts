import { useEffect, useRef } from 'react';
import { cleanOrphanedData } from '../../db/operations/tasks';

/**
 * Hook que ejecuta limpieza automática de datos huérfanos
 *
 * Ejecuta la limpieza:
 * - Una vez al montar el componente
 * - Cada 24 horas mientras la app esté abierta
 *
 * @param enabled - Si false, desactiva la limpieza automática (default: true)
 * @param intervalHours - Intervalo de limpieza en horas (default: 24)
 */
export function useOrphanedDataCleaner(
  enabled: boolean = true,
  intervalHours: number = 24
): void {
  const hasRunOnce = useRef(false);

  useEffect(() => {
    if (!enabled) return;

    const runCleanup = async () => {
      try {
        const result = await cleanOrphanedData();

        // Solo loguear si encontró datos huérfanos
        if (result.orphanedLogs > 0 || result.orphanedHighImpact > 0) {
          console.log('🧹 Limpieza automática completada:', result);
        }
      } catch (error) {
        console.error('❌ Error en limpieza automática:', error);
      }
    };

    // Ejecutar una vez al montar (después de 5 segundos para no afectar la carga inicial)
    if (!hasRunOnce.current) {
      const initialTimeout = setTimeout(() => {
        runCleanup();
        hasRunOnce.current = true;
      }, 5000);

      // Luego ejecutar periódicamente
      const intervalMs = intervalHours * 60 * 60 * 1000;
      const interval = setInterval(runCleanup, intervalMs);

      return () => {
        clearTimeout(initialTimeout);
        clearInterval(interval);
      };
    }
  }, [enabled, intervalHours]);
}
export default useOrphanedDataCleaner;  