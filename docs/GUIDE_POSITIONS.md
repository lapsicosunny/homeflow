# Guía de Posicionamiento de Casas

## Coordenadas de Referencia

La pantalla va de:
- X: 0% (izquierda) → 100% (derecha)
- Y: 0% (arriba) → 100% (abajo)

## Layout Actual

```
     15%        35%        50%        65%        85%
      |          |          |          |          |
25% - [Progress] [Routines]           [Planning] [Tasks]    ← Fila superior (pequeñas)


50% -            [Library] [Mi Casa]  [Blog]               ← Fila media (grandes)


72% -                      [Shopping]                      ← Fila inferior
```

## Tamaños Actuales

- **Fila superior**: 100x120px (pequeñas)
- **Fila media**:
  - Library/Blog: 140x160px (medianas)
  - Mi Casa: 180x200px (grande - centro)
- **Fila inferior**: 120x140px (mediana)

## Tips para Ajustar

1. **Activar DEBUG_MODE** en `src/components/FixedHouse.tsx` (línea 33)
2. Las casas se centran desde su punto (transform: translate(-50%, -50%))
3. Deja al menos 5-10% de separación horizontal entre casas
4. Deja al menos 10-15% de separación vertical entre filas

## Ajustes Comunes

- **Mover a la izquierda**: Disminuir X (ej: 50% → 45%)
- **Mover a la derecha**: Aumentar X (ej: 50% → 55%)
- **Mover arriba**: Disminuir Y (ej: 50% → 45%)
- **Mover abajo**: Aumentar Y (ej: 50% → 55%)
- **Hacer más grande**: Aumentar width y height
- **Hacer más pequeña**: Disminuir width y height

## Cartelitos

Los cartelitos se posicionan con offset desde el centro de la casa:
- **Offset negativo X**: Mueve el cartelito a la izquierda
- **Offset negativo Y**: Mueve el cartelito hacia arriba
- Valores típicos: `{ x: -10 a -20, y: -20 a -35 }`
