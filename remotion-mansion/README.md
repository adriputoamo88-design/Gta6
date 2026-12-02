# Cómo construir una mansión paso a paso · Remotion

Vídeo animado en 2D (horizontal 1920×1080 y vertical 1080×1920, 30 fps) montado sobre la narración de `public/audio/narracion.mp3`.

## Requisitos
- Node.js 18 o superior.
- Conexión a internet la primera vez: `npm install` descarga las dependencias y el primer render descarga el navegador que usa Remotion.
- Solo si quieres volver a calcular los tiempos (`npm run timing`): `ffmpeg` y `ffprobe` instalados y en el PATH.

## Comandos
| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias (solo la primera vez). |
| `npm run preview` | Abre Remotion Studio para revisar el vídeo. |
| `npm run render` | Renderiza la composición **Horizontal** en `out/video-horizontal.mp4`. |
| `npm run render -- Vertical` | Renderiza la composición **Vertical** en `out/video-vertical.mp4`. |
| `npm run validar` | Comprueba el guion, las animaciones, los tramos y los archivos. Muestra `OK` si todo está bien. |
| `npm run timing` | Vuelve a medir el audio y regenera `public/timing/guion.json` y `public/timing/boca.json`. |

## Estructura
```
data/guion.json          ← configuración (canal, fecha, colores) y una escena por frase
data/animaciones.json    ← registro de animaciones (nombre → descripción)
public/audio/            ← narración y música de fondo
public/fonts/            ← tipografía Montserrat (licencia OFL)
public/timing/guion.json ← tramo de cada escena (inicio y fin en segundos)
public/timing/boca.json  ← nivel de la voz por fotograma (mueve la boca del personaje)
scripts/                 ← render, validación y cálculo de tiempos
src/Root.tsx             ← composiciones Horizontal y Vertical
src/Video.tsx            ← montaje: fondo, audio y una Sequence por escena
src/Animaciones.tsx      ← una animación por escena (+ mapa ANIMACIONES)
src/Mansion.tsx          ← la mansión que se construye por etapas
src/componentes.tsx      ← personaje, bloques, titulares, fondo y efectos
src/estilo.ts            ← paleta, colores de materiales y disposición horizontal/vertical
```

## Cambiar cosas
- **Colores:** `data/guion.json` → `config.colores` (fondo, principal, acento, texto).
- **Textos en pantalla:** en cada animación de `src/Animaciones.tsx` (componentes `Titular` y `Paso`).
- **Otra narración:** sustituye `public/audio/narracion.mp3` (mismo nombre), edita las frases de `data/guion.json` y ejecuta `npm run timing` y `npm run validar`.
- **Nueva escena:** añádela en `data/guion.json`, crea su animación en `src/Animaciones.tsx` (y en el mapa `ANIMACIONES`), regístrala en `data/animaciones.json` y ejecuta `npm run timing`.
