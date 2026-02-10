# 🚧 Migración V7 - Estado Actual

## ✅ Completado:

1. **Rediseño de interfaces** (database.ts):
   - ✅ `UserPatterns`: Solo datos detectados automáticamente
   - ✅ `UserTCCProfile`: Solo cuestionario inicial
   - ✅ Eliminados campos duplicados
   - ✅ Documentación clara de responsabilidades

2. **Migración de datos** (Versión 7):
   - ✅ Schema V7 creado
   - ✅ Migración automática de campos:
     - `bestTimeOfDay` → `detectedEnergyPeakTime`
     - `avoidsTasksWith` → `avoidedTaskTypes`
     - `energyPeakTime` → `reportedEnergyPeakTime`
   - ✅ Inicialización de nuevos campos

3. **Actualización parcial de operaciones**:
   - ✅ `userPatterns.ts` actualizado completamente

## ❌ Pendiente - Errores de Compilación:

Hay **58 errores de TypeScript** en 5 archivos que todavía usan la estructura antigua:

### 1. `RouteOverwhelmed.tsx` (8 errores)
**Problema**: Usa `UserTCCProfile` para datos que ahora están en `UserPatterns`

```typescript
// ❌ ANTES (usa UserTCCProfile incorrectamente):
const profile = userTCCProfiles.where('userId').equals(userId).first();
const preferredTypes = profile.preferredTaskTypes;  // ❌ Ya no está en TCC
const energyPattern = profile.actualEnergyPattern;  // ❌ Ya no está en TCC
const consistency = profile.consistencyScore;       // ❌ Ya no está en TCC

// ✅ AHORA (debe usar UserPatterns):
const patterns = await db.userPatterns.get(userId);
const preferredTypes = patterns.preferredTaskTypes;     // ✅ Está en Patterns
const energyPeak = patterns.detectedEnergyPeakTime;     // ✅ Está en Patterns
const consistency = patterns.consistencyScore;          // ✅ Está en Patterns
```

### 2. `OnboardingTCCProfile.tsx` (2 errores)
**Problema**: Intenta crear perfil TCC con campos que ya no existen

```typescript
// ❌ ANTES:
completedTasksCount: 0,
energyPeakTime: selectedValues.energyPeakTime,

// ✅ AHORA:
reportedEnergyPeakTime: selectedValues.energyPeakTime,
// (completedTasksCount ya no va aquí, va a UserPatterns)
```

### 3. `taskRecommendationService.ts` (7 errores)
**Problema**: Usa UserTCCProfile para obtener patrones detectados

```typescript
// ❌ ANTES:
const tccProfile = await db.userTCCProfiles.where('userId').equals(userId).first();
const preferred = tccProfile.preferredTaskTypes;
const avoided = tccProfile.avoidedTaskTypes;
const energyPattern = tccProfile.actualEnergyPattern;

// ✅ AHORA:
const patterns = await db.userPatterns.get(userId);
const preferred = patterns.preferredTaskTypes;
const avoided = patterns.avoidedTaskTypes;
const energyPeak = patterns.detectedEnergyPeakTime;

// Y ADEMÁS usar TCC para cuestionario:
const tccProfile = await db.userTCCProfiles.where('userId').equals(userId).first();
const reportedEnergy = tccProfile.reportedEnergyPeakTime;  // Lo que DIJO
// Comparar con patterns.detectedEnergyPeakTime  // Lo que HACE
```

### 4. `tccProfileLearning.ts` (41 errores - ARCHIVO MÁS AFECTADO)
**Problema**: Todo el archivo asume que UserTCCProfile tiene campos detectados

Este archivo necesita **refactoring completo** porque:
- Actualiza `completedTasksCount`, `preferredTaskTypes`, `avoidedTaskTypes` → Debe actualizar `UserPatterns`
- Actualiza `actualEnergyPattern`, `emotionalTrends` → Debe actualizar `UserPatterns`
- Actualiza `consistencyScore` → Debe actualizar `UserPatterns`

**Debe convertirse en**:
```typescript
// Nuevo nombre: userPatternsLearning.ts
// Solo actualiza UserPatterns (datos detectados)
// UserTCCProfile queda inmutable después del onboarding
```

---

## 🎯 Plan de Acción:

### Opción A: Refactoring Completo (RECOMENDADO)

1. **Actualizar RouteOverwhelmed.tsx**:
   - Cambiar queries de `userTCCProfiles` a `userPatterns`
   - Usar nuevos nombres de campos

2. **Actualizar OnboardingTCCProfile.tsx**:
   - Crear perfil TCC solo con cuestionario inicial
   - Inicializar UserPatterns por separado

3. **Actualizar taskRecommendationService.ts**:
   - Usar `userPatterns` para datos detectados
   - Usar `userTCCProfiles` solo para cuestionario inicial
   - Comparar declaración vs realidad para insights

4. **Refactorizar tccProfileLearning.ts**:
   - Renombrar a `userPatternsLearning.ts`
   - Mover toda lógica a actualización de `UserPatterns`
   - Eliminar referencias a campos de TCC

**Tiempo estimado**: ~30-45 minutos

**Beneficios**:
- ✅ Eliminación completa de duplicación
- ✅ Separación clara de responsabilidades
- ✅ Código más mantenible
- ✅ Permite comparar "lo que dice vs lo que hace"

---

### Opción B: Rollback (NO RECOMENDADO)

Revertir todos los cambios de V7 y mantener la duplicación.

**Consecuencias**:
- ❌ Mantiene problema de duplicación
- ❌ Riesgo de inconsistencias
- ❌ Más difícil de mantener

---

## 📊 Resumen de Cambios Necesarios:

| Archivo | Errores | Cambio Principal |
|---------|---------|------------------|
| RouteOverwhelmed.tsx | 8 | Cambiar de `userTCCProfiles` a `userPatterns` |
| OnboardingTCCProfile.tsx | 2 | Usar `reportedEnergyPeakTime` |
| taskRecommendationService.ts | 7 | Usar ambas tablas correctamente |
| tccProfileLearning.ts | 41 | Refactorizar completamente → `userPatternsLearning.ts` |
| **TOTAL** | **58** | **4 archivos** |

---

## 🔍 Archivos que Permanecen Sin Cambios:

- ✅ `userPatterns.ts` - Ya actualizado
- ✅ `database.ts` - Interfaces listas
- ✅ `activityLogs.ts` - No usa estos campos
- ✅ `tasks.ts` - No usa estos campos

---

## ¿Continuar con Opción A (Refactoring Completo)?

Si apruebas, continuaré actualizando los 4 archivos restantes.
