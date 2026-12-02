# Cómo construir una mansión paso a paso · Remotion (mundo de bloques 3D)

Vídeo en un mundo de bloques en 3D, como si lo estuvieras jugando: primera persona con mano, mira y barra de objetos, y planos de cámara en tercera persona con el personaje. Se genera en horizontal (1920×1080) y en vertical (1080×1920), a 30 fps, sobre la narración de `public/audio/narracion.mp3`.

## Requisitos
- Node.js 18 o superior.
- Conexión a internet la primera vez: `npm install` descarga las dependencias y el primer render descarga el navegador que usa Remotion.
- Se recomienda tarjeta gráfica. Sin ella también funciona, pero el render va más lento.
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

Si el render sale en negro o falla por WebGL, prueba `npm run render -- --gl=swangle` (usa el procesador en lugar de la tarjeta gráfica).

## Estructura
```
data/guion.json          ← configuración (canal, fecha, colores, audio, efectos) y una escena por frase
data/animaciones.json    ← registro de animaciones (nombre → descripción)
public/audio/            ← narración, música de fondo y efectos de sonido (originales)
public/fonts/            ← tipografía Montserrat (licencia OFL)
public/timing/guion.json ← tramo de cada escena (inicio y fin en segundos)
public/timing/boca.json  ← nivel de la voz por fotograma (mueve la boca del personaje)
scripts/                 ← render, validación y cálculo de tiempos
src/Root.tsx             ← composiciones Horizontal y Vertical
src/Video.tsx            ← montaje: mundo 3D, interfaz, textos, audio y efectos
src/Animaciones.tsx      ← una animación por escena: cámara, mano, personaje, textos y sonidos (+ mapa ANIMACIONES)
src/componentes.tsx      ← titulares, número de paso, cotas, cruces y barra de objetos
src/estilo.ts            ← paleta y zona de titulares en horizontal y vertical
src/mundo/               ← el mundo 3D: texturas, bloques, mansión, calendario de obra, cámara y personaje
```

## Cambiar cosas
- **Colores de los textos:** `data/guion.json` → `config.colores` (fondo, principal, acento, texto).
- **Textos en pantalla:** en la `Capa` de cada animación de `src/Animaciones.tsx` (componentes `Titular` y `Paso`).
- **Cámara de una escena:** en el `plano` de su animación (`pos` = dónde está la cámara, `mira` = hacia dónde mira).
- **Cuándo se construye cada parte:** `src/mundo/crono.ts` (`ETAPAS`, en fracciones de cada escena).
- **La mansión:** `src/mundo/mansion.ts`.
- **Otra narración:** sustituye `public/audio/narracion.mp3` (mismo nombre), edita las frases de `data/guion.json` y ejecuta `npm run timing` y `npm run validar`.
- **Nueva escena:** añádela en `data/guion.json`, crea su animación en `src/Animaciones.tsx` (y en el mapa `ANIMACIONES`), regístrala en `data/animaciones.json` y ejecuta `npm run timing`.
