# Assets y Ajustes Necesarios para el Dashboard

## ⚠️ AJUSTES CRÍTICOS ANTES DE USAR

### 1. Nombres de Assets en flotantes/

**DEBES revisar y actualizar** en `/constants/dashboardConfig.ts`:

Actualmente el código tiene nombres **genéricos** que necesitas reemplazar con los nombres REALES de tus archivos:

```typescript
// EJEMPLO ACTUAL (INCORRECTO - solo placeholder)
spring: {
  elements: [
    require('../assets/flotantes/primavera/flor1.png'),
    require('../assets/flotantes/primavera/mariposa.png'),
    require('../assets/flotantes/primavera/pajaro.png'),
  ]
}
```

**LO QUE DEBES HACER:**

1. Ve a tu carpeta `/assets/flotantes/primavera/`
2. Mira los nombres exactos de los archivos
3. Actualiza el código con esos nombres

**Ejemplo si tus archivos son:**
- `primavera_flor_rosa.png`
- `primavera_mariposa_azul.png`
- `primavera_pajaro_amarillo.png`

Entonces el código debe ser:
```typescript
spring: {
  elements: [
    require('../assets/flotantes/primavera/primavera_flor_rosa.png'),
    require('../assets/flotantes/primavera/primavera_mariposa_azul.png'),
    require('../assets/flotantes/primavera/primavera_pajaro_amarillo.png'),
  ]
}
```

**Repite esto para las 4 estaciones:**
- `primavera/`
- `verano/`
- `otono/`
- `invierno/`

---

## 📂 Estructura de Assets Esperada

```
/assets/
  ├── casitas/
  │   ├── casita 1.png  ← Casa Acogedora
  │   ├── casita 2.png  ← Casa del Saber (BIBLIOTECA)
  │   ├── casita 3.png  ← Casa de los Sueños
  │   ├── casita 4.png  ← Casa Moderna (TALLER)
  │   ├── casita 5.png  ← Casa del Bosque
  │   ├── casita 6.png  ← Casa del Mar
  │   └── casita 7.png  ← Casa de las Flores
  │
  ├── ground.png        ← Césped/suelo
  │
  ├── elementos-flotantes/
  │   ├── sol_reloj.png ← Sol para el reloj
  │   └── Luna.png      ← Luna para el reloj
  │
  └── flotantes/
      ├── primavera/
      │   ├── [archivo1].png  ← Usado para flores (suelo)
      │   ├── [archivo2].png  ← Usado para nubes
      │   └── [archivo3].png  ← Usado para pájaros/mariposas
      │
      ├── verano/
      │   ├── [archivo1].png
      │   ├── [archivo2].png
      │   └── [archivo3].png
      │
      ├── otono/
      │   ├── [archivo1].png
      │   ├── [archivo2].png
      │   └── [archivo3].png
      │
      └── invierno/
          ├── [archivo1].png
          ├── [archivo2].png
          └── [archivo3].png
```

---

## 🎯 Uso de Elementos Flotantes

El componente `FloatingElements.tsx` usa los elementos en este orden:

```typescript
seasonAssets[0] // → Flores/plantas en el suelo
seasonAssets[1] // → Nubes flotando horizontalmente
seasonAssets[2] // → Pájaros/mariposas volando
```

**Recomendaciones por estación:**

### Primavera
- `[0]` → Flor colorida, tulipán, diente de león
- `[1]` → Nube blanca suave
- `[2]` → Mariposa, abeja, pájaro cantando

### Verano
- `[0]` → Flor de verano, girasol, margarita
- `[1]` → Nube blanca/amarillenta
- `[2]` → Pájaro, libélula, mariposa

### Otoño
- `[0]` → Hoja caída, calabaza pequeña, seta
- `[1]` → Nube grisácea
- `[2]` → Pájaro migrando, hoja volando

### Invierno
- `[0]` → Planta con nieve, flor de invierno, piedra nevada
- `[1]` → Nube oscura/gris
- `[2]` → Copo de nieve, pájaro invernal

---

## 🖼️ Especificaciones Técnicas de Assets

### Casitas
- **Formato:** PNG con transparencia
- **Tamaño recomendado:** 400x400px
- **Peso máximo:** 200KB cada una
- **Background:** Transparente
- **Estilo:** Acuarela, ilustración suave

### Ground (Césped)
- **Formato:** PNG
- **Tamaño recomendado:** 1500x800px
- **Peso máximo:** 300KB
- **Contenido:** Césped, vegetación de base
- **Nota:** Se usa como `cover`, así que puede recortarse

### Sol y Luna (Reloj)
- **Formato:** PNG con transparencia
- **Tamaño recomendado:** 200x200px
- **Peso máximo:** 50KB cada uno
- **Background:** Transparente
- **Estilo:** Acuarela suave, mismo estilo que casitas

### Elementos Flotantes
- **Formato:** PNG con transparencia
- **Tamaño recomendado:** 100-300px (según el elemento)
- **Peso máximo:** 100KB cada uno
- **Background:** Transparente
- **Nota:** Deben ser elementos individuales, no grupos

---

## 🔄 Cómo Cambiar los Assets Después

Si quieres cambiar algún asset después de la integración:

### Cambiar una Casita Fija (Biblioteca o Taller)

En `/constants/dashboardConfig.ts`:
```typescript
export const ASSET_PATHS = {
  library: require('../assets/casitas/casita X.png'), // Cambia el número
  workshop: require('../assets/casitas/casita Y.png'), // Cambia el número
  // ...
};
```

### Cambiar el Césped

En `/constants/dashboardConfig.ts`:
```typescript
export const ASSET_PATHS = {
  // ...
  ground: require('../assets/NUEVO_NOMBRE.png'),
  // ...
};
```

### Cambiar Elementos Flotantes

En `/constants/dashboardConfig.ts`, sección `floating`:
```typescript
spring: {
  elements: [
    require('../assets/flotantes/primavera/NUEVO1.png'),
    require('../assets/flotantes/primavera/NUEVO2.png'),
    require('../assets/flotantes/primavera/NUEVO3.png'),
  ]
}
```

---

## 🎨 Consejos de Optimización

### Comprimir Imágenes

Usa herramientas como:
- **TinyPNG:** https://tinypng.com/
- **ImageOptim:** https://imageoptim.com/
- **Squoosh:** https://squoosh.app/

**Meta:** Todas las imágenes bajo 200KB sin perder calidad visible

### Formato Ideal

- **PNG-8:** Para elementos con pocos colores (nubes, flores simples)
- **PNG-24:** Para elementos detallados (casitas)
- **WebP:** Si tu versión de React Native lo soporta bien

### Resolución

No uses imágenes más grandes de lo necesario:
- Casitas: Máximo 400x400px (se escalan a 150-200px en pantalla)
- Elementos flotantes: Máximo 300x300px
- Ground: Máximo 1500x800px

---

## 🐛 Problemas Comunes con Assets

### Error: "Unable to resolve module '../assets/...'"

**Causa:** Nombre de archivo incorrecto o path incorrecto

**Solución:**
1. Verifica que el archivo existe en esa ruta
2. Verifica que el nombre es exacto (incluyendo espacios)
3. Verifica la extensión (.png, .jpg, etc.)

### Error: "Require cycles are allowed, but can result in uninitialized values"

**Causa:** Problema de importación circular

**Solución:** 
- Mueve los `require()` directamente a donde se usan
- O usa importaciones dinámicas

### Las Imágenes se Ven Pixeladas

**Causa:** Imágenes muy pequeñas siendo escaladas

**Solución:**
- Usa imágenes al doble del tamaño mostrado
- Para 200px en pantalla → usa 400px de imagen

### Las Imágenes Tardan en Cargar

**Causa:** Archivos muy pesados

**Solución:**
- Comprime las imágenes
- Usa PNG-8 en lugar de PNG-24 cuando sea posible
- Considera lazy loading para elementos flotantes

---

## 📝 Checklist Pre-Integración

Antes de integrar el Dashboard, verifica:

- [ ] Todos los archivos de casitas existen (casita 1 a 7)
- [ ] El archivo `ground.png` existe
- [ ] Los archivos `sol_reloj.png` y `Luna.png` existen
- [ ] Las 4 carpetas de estaciones existen con contenido
- [ ] Has listado los nombres REALES de los archivos flotantes
- [ ] Has actualizado `dashboardConfig.ts` con esos nombres
- [ ] Todas las imágenes están optimizadas (< 200KB)
- [ ] Todas las imágenes tienen transparencia donde corresponde

---

## 🔍 Cómo Listar tus Assets Flotantes

Para ver qué archivos tienes en cada estación:

**En Terminal/CMD:**

```bash
# Primavera
ls src/assets/flotantes/primavera/

# Verano
ls src/assets/flotantes/verano/

# Otoño
ls src/assets/flotantes/otono/

# Invierno
ls src/assets/flotantes/invierno/
```

**En Windows:**
```cmd
dir src\assets\flotantes\primavera\
dir src\assets\flotantes\verano\
dir src\assets\flotantes\otono\
dir src\assets\flotantes\invierno\
```

Copia los nombres exactos y actualiza el archivo de configuración.

---

## 💾 Ejemplo Completo con Nombres Reales

**Supongamos que tus archivos son:**

```
flotantes/
  primavera/
    - flor_rosa.png
    - nube_blanca.png
    - mariposa_azul.png
  verano/
    - girasol.png
    - nube_amarilla.png
    - abeja.png
  otono/
    - hoja_naranja.png
    - nube_gris.png
    - pajaro_marron.png
  invierno/
    - copo_nieve.png
    - nube_oscura.png
    - estrella_hielo.png
```

**Entonces en dashboardConfig.ts:**

```typescript
floating: {
  spring: {
    elements: [
      require('../assets/flotantes/primavera/flor_rosa.png'),
      require('../assets/flotantes/primavera/nube_blanca.png'),
      require('../assets/flotantes/primavera/mariposa_azul.png'),
    ]
  },
  summer: {
    elements: [
      require('../assets/flotantes/verano/girasol.png'),
      require('../assets/flotantes/verano/nube_amarilla.png'),
      require('../assets/flotantes/verano/abeja.png'),
    ]
  },
  autumn: {
    elements: [
      require('../assets/flotantes/otono/hoja_naranja.png'),
      require('../assets/flotantes/otono/nube_gris.png'),
      require('../assets/flotantes/otono/pajaro_marron.png'),
    ]
  },
  winter: {
    elements: [
      require('../assets/flotantes/invierno/copo_nieve.png'),
      require('../assets/flotantes/invierno/nube_oscura.png'),
      require('../assets/flotantes/invierno/estrella_hielo.png'),
    ]
  }
}
```

---

¡Ya estás listo para integrar! Solo actualiza los nombres de assets y todo funcionará perfectamente 🎨
