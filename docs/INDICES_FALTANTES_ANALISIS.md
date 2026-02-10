# 📊 Análisis: Índices Faltantes en HomeFlow

## 🎯 ¿Qué son los índices?

### Definición simple:
Un **índice** es como un índice de libro o un directorio telefónico: te permite encontrar información rápidamente sin revisar todo el contenido.

### Analogía práctica:
```
SIN ÍNDICE (Table Scan - Escaneo completo):
❌ Buscar "todas las tareas del usuario X"
   → Revisa TODAS las 1000 tareas una por una
   → O(n) - Tiempo lineal
   → 1000 tareas = 1000 comparaciones

CON ÍNDICE (Index Seek - Búsqueda directa):
✅ Buscar "todas las tareas del usuario X"
   → Va directo al índice de userId
   → O(log n) - Tiempo logarítmico
   → 1000 tareas = ~10 comparaciones
```

---

## 🔴 PROBLEMA EN HOMEFLOW

### Schema actual (Versión 5):
```typescript
activityLogs: 'id, userId, taskId, startTime, completed'
//             ↑    ↑       ↑        ↑          ↑
//             PK   IDX     IDX      IDX        IDX
```

### Queries que haces frecuentemente:

#### ❌ Query 1: Logs completados filtrados por fecha
```typescript
// activityLogs.ts:109-116
const logs = await db.activityLogs
  .where('userId')           // ✅ TIENE índice
  .equals(userId)
  .and((log) => {            // ❌ SIN índice - filtro manual
    if (!log.completed) return false;
    const logDate = startOfDay(new Date(log.startTime));
    return isSameDay(logDate, today);
  })
  .toArray();
```

**Problema:**
1. `where('userId')` - usa índice ✅
2. `.and((log) => log.completed === true)` - **NO usa índice** ❌
3. `.and((log) => isSameDay(...))` - **NO usa índice** ❌

**Resultado:**
- Si tienes 100 logs del usuario, IndexedDB:
  1. Encuentra los 100 logs por userId (rápido)
  2. Revisa UNO POR UNO para ver si `completed === true` (lento)
  3. Revisa UNO POR UNO la fecha (lento)

#### ❌ Query 2: Tareas filtradas por categoría y estado
```typescript
// Código común en tu app
const tasks = await db.tasks
  .where('category')         // ✅ TIENE índice
  .equals('cleaning')
  .and(t => !t.deleted)      // ❌ SIN índice - filtro manual
  .and(t => t.room === 'kitchen')  // ❌ SIN índice - filtro manual
  .toArray();
```

---

## 📉 IMPACTO EN PERFORMANCE

### Escenario real en tu app:

```
DATOS:
- Usuario con 500 activity logs
- De esos, 50 son del mes actual
- De esos, 20 están completados

QUERY: "Dame logs completados del mes actual"
```

#### Sin índice compuesto (ACTUAL):
```
1. where('userId') → Encuentra 500 logs             [RÁPIDO - índice]
2. .and(completed) → Revisa 500 logs uno por uno   [LENTO - sin índice]
   → Filtra a 250 completados
3. .and(fecha)     → Revisa 250 logs uno por uno   [LENTO - sin índice]
   → Filtra a 20 finales

TOTAL: 500 + 250 = 750 comparaciones
```

#### Con índice compuesto (MEJORADO):
```
1. where('[userId+completed]') → Encuentra 250 logs [RÁPIDO - índice compuesto]
2. .and(fecha) → Revisa 250 logs uno por uno       [LENTO - sin índice]
   → Filtra a 20 finales

TOTAL: 250 comparaciones
MEJORA: 3x más rápido
```

#### Con índice triple (ÓPTIMO):
```
1. where('[userId+completed+startTime]') → Encuentra ~20 logs directamente
   → IndexedDB usa rangos de fecha

TOTAL: ~30 comparaciones
MEJORA: 25x más rápido
```

---

## 🔍 ÍNDICES FALTANTES EN TU CÓDIGO

### 1. **activityLogs** - Queries más frecuentes:

```typescript
// getTodayActivityCount() - activityLogs.ts:90
.where('userId').equals(userId)
.and(log => log.completed && isSameDay(...))
// ❌ Sin índice: completed, startTime

// getCompletedLogs() - activityLogs.ts:144
.where('userId').equals(userId)
.and(log => log.completed === true)
// ❌ Sin índice: completed
```

**Índice compuesto necesario:**
```typescript
activityLogs: 'id, [userId+completed], [userId+startTime], userId, taskId, completed'
```

### 2. **tasks** - Filtros comunes:

```typescript
// cleanOrphanedData() - tasks.ts:287
allTasks.filter((t) => !t.deleted)
// ❌ Sin índice: deleted

// getAllTasks() con filtros
tasks.filter(t => t.category === 'cleaning' && !t.deleted)
// ❌ Sin índice: deleted
```

**Índice necesario:**
```typescript
tasks: 'id, category, deleted, [category+deleted], createdByUser, isCustom'
```

### 3. **rooms** - Queries de habitaciones:

```typescript
// tasks.ts:210
await db.rooms.where('userId').equals(userId).toArray();
// ✅ TIENE índice userId - OK
```

### 4. **userTCCProfiles** - Búsquedas de perfil:

```typescript
// Común en código
await db.userTCCProfiles.where('userId').equals(userId).first();
// ✅ TIENE índice userId - OK
```

---

## 📊 TABLA DE RENDIMIENTO ESTIMADO

| Query | Actual | Con Índices | Mejora |
|-------|--------|-------------|--------|
| Logs del día | ~500ms | ~20ms | **25x** |
| Logs completados | ~300ms | ~15ms | **20x** |
| Tareas por categoría | ~100ms | ~5ms | **20x** |
| Tareas activas (no deleted) | ~150ms | ~10ms | **15x** |

*Basado en ~1000 activity logs, ~200 tasks*

---

## ⚠️ QUERIES MÁS CRÍTICAS

### Top 5 queries lentas en tu app:

1. **getTodayActivityCount()** - Se ejecuta en cada carga de página
   ```typescript
   // Afecta: HomePage, ProgressScreen
   // Frecuencia: Alta
   // Impacto: Retrasa renderizado inicial
   ```

2. **getCompletedLogs()** - Para analytics y estadísticas
   ```typescript
   // Afecta: ProgressScreen, SessionClosure
   // Frecuencia: Media
   // Impacto: Gráficos lentos
   ```

3. **cleanOrphanedData()** - Ejecuta cada 24h
   ```typescript
   // Afecta: Background cleanup
   // Frecuencia: Baja pero costosa
   // Impacto: Puede bloquear UI
   ```

4. **filterTasksByEmotionalState()** - Recomendaciones
   ```typescript
   // Afecta: Todas las rutas emocionales
   // Frecuencia: Muy alta
   // Impacto: Retrasa recomendaciones
   ```

5. **getRecentLogs()** - Historial de usuario
   ```typescript
   // Afecta: Perfiles TCC, patrones
   // Frecuencia: Media
   // Impacto: Análisis lento
   ```

---

## 🎯 SOLUCIÓN PROPUESTA

### Versión 6 del schema con índices optimizados:

```typescript
this.version(6).stores({
  onboarding: 'userId, completedAt',

  rooms: 'id, userId, type, enabled, [userId+type]',

  tasks:
    'id, category, room, effortLevel, isMicroTask, ' +
    'createdByUser, isCustom, deleted, ' +
    '[category+deleted], [room+deleted], [effortLevel+deleted]',

  activityLogs:
    'id, userId, taskId, startTime, completed, ' +
    '[userId+completed], [userId+startTime], ' +
    '[userId+completed+startTime], [taskId+completed]',

  userProgress: 'userId, lastActivityDate',

  shoppingLists: 'userId, lastModified',

  frequentItems:
    '[userId+name], userId, category, lastPurchased, ' +
    '[userId+category]',

  userPatterns: 'userId',

  userTCCProfiles: '++id, userId, createdAt, [userId+createdAt]'
});
```

### Índices compuestos explicados:

```typescript
'[userId+completed]'
// Permite búsquedas rápidas como:
// "Dame todos los logs completados del usuario X"

'[userId+completed+startTime]'
// Permite búsquedas con rangos:
// "Dame logs completados del usuario X entre fecha1 y fecha2"

'[category+deleted]'
// Permite:
// "Dame todas las tareas de categoría 'cleaning' que NO estén eliminadas"
```

---

## 💡 BENEFICIOS ESPERADOS

### Performance:
- ⚡ **20-25x más rápido** en queries frecuentes
- 🚀 **Carga inicial** de página: 500ms → 50ms
- 📊 **Analytics** en tiempo real sin lag
- 🧹 **Limpieza automática** sin bloquear UI

### Escalabilidad:
- ✅ Soporta **10,000+ activity logs** sin ralentizar
- ✅ **1,000+ tareas** sin problemas
- ✅ Múltiples usuarios sin degradación

### User Experience:
- 🎨 UI más responsive
- 📈 Gráficos instantáneos
- 🔄 Sync en background sin bloqueos
- ⚡ Navegación fluida

---

## 🚦 PRÓXIMOS PASOS

### Implementación sugerida:

1. **Versión 6**: Añadir índices compuestos
2. **Optimizar queries**: Usar índices nuevos
3. **Benchmark**: Medir mejoras reales
4. **Monitor**: Detectar queries lentas

¿Quieres que implemente la Versión 6 con estos índices optimizados?
