# Algo te está escuchando · Remotion (mundo de bloques 3D)

**Pico**, el minero original del canal, baja a la oscuridad profunda: una cueva enorme cubierta de sculk. Pisa un chillador, luego otro, y otro… y al cuarto sale de la tierra el Warden: ciego, enorme y buscándolo. Pico se agacha, lanza una bola de nieve lejos y se escapa paso a paso. Al final, dos consejos para sobrevivir y una pregunta para los comentarios.

Todo es 3D real (three.js dentro de Remotion): planos de cámara en tercera persona, grúas, contrapicados y travellings. El vídeo se genera en dos formatos, los dos a 30 fps y sincronizados con la narración de `public/audio/narracion.mp3`:
- horizontal, 1920×1080;
- vertical, 1080×1920.

## Requisitos
- Node.js 18 o superior.
- Conexión a internet la primera vez. `npm install` descarga las dependencias y el primer render descarga el navegador que usa Remotion.
- Tarjeta gráfica recomendada. Sin ella también funciona, pero el render va más lento.
- Solo para volver a calcular los tiempos (`npm run timing`): `ffmpeg` y `ffprobe` instalados y en el PATH.

## Comandos
| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias (solo la primera vez). |
| `npm run preview` | Abre Remotion Studio para revisar el vídeo. |
| `npm run render` | Renderiza la composición **Horizontal** en `out/video-horizontal.mp4`. |
| `npm run render -- Vertical` | Renderiza la composición **Vertical** en `out/video-vertical.mp4`. |
| `npm run validar` | Comprueba el guion, las animaciones, los tramos y los archivos. Muestra `OK` si todo está bien. |
| `npm run timing` | Vuelve a medir el audio y regenera `public/timing/guion.json` y `public/timing/boca.json`. |

Si el render sale en negro o falla por WebGL, usa la tarjeta gráfica emulada por el procesador:
`npm run render -- --gl=swangle` (o `npm run render -- Vertical --gl=swangle`).

## Estructura
```
data/guion.json          ← configuración (canal, fecha, colores, audio, efectos) y una escena por frase (21)
data/animaciones.json    ← registro de animaciones (nombre → descripción)
public/audio/            ← narración, música de fondo y efectos de sonido (originales)
public/fonts/            ← tipografía Montserrat Black (licencia OFL)
public/timing/guion.json ← tramo de cada escena (inicio y fin en segundos)
public/timing/boca.json  ← nivel de la voz por fotograma (mueve la boca de Pico y baja la música)
scripts/                 ← render, validación y cálculo de tiempos
src/Root.tsx             ← composiciones Horizontal y Vertical (duración tomada del timing)
src/Video.tsx            ← montaje: mundo 3D, oscuridad, peligro, textos, música con ducking y efectos
src/Animaciones.tsx      ← una animación por escena: cámara, Pico, el Warden, ondas de sonido, textos y efectos
src/componentes.tsx      ← titulares, aviso de chillidos, medidor de ruido, distancia, «¡PLOF!», check y botón
src/estilo.ts            ← paleta y zonas seguras de los textos en horizontal y vertical
src/mundo/               ← el mundo 3D: texturas, bloques, mapa, luz, cámara, Pico y el Warden
```

## Cambiar cosas
- **Colores de los textos y gráficos:** `data/guion.json` → `config.colores` (fondo, principal, acento, texto).
- **Textos en pantalla:** en la `Capa` de cada animación de `src/Animaciones.tsx`.
- **Cámara de una escena:** en el `plano` de su animación.
  - `pos` es dónde está la cámara y `mira` hacia dónde mira.
  - En vertical, `kV` aleja la cámara, `fovV` cambia el ángulo de visión y `miraV` cambia el punto al que mira.
- **Los personajes:** `src/mundo/Pico3D.tsx` (`COLORES_PICO`) y `src/mundo/Warden3D.tsx` (`COLORES_WARDEN`).
- **La cueva:** `src/mundo/mapa.ts` (escalera de bajada, forma de la cueva, columnas, sculk, sensores, chilladores, estalactitas y luces).
- **Volumen de música y efectos:** `src/Video.tsx` (música) y `sonidos` de cada animación (efectos).
- **Otra narración:**
  1. Sustituye `public/audio/narracion.mp3`, con el mismo nombre.
  2. Edita las frases de `data/guion.json`.
  3. Ejecuta `npm run timing` y después `npm run validar`.
- **Nueva escena:**
  1. Añádela en `data/guion.json`.
  2. Crea su animación en `src/Animaciones.tsx` y añádela al mapa `ANIMACIONES`.
  3. Regístrala en `data/animaciones.json`.
  4. Ejecuta `npm run timing`.
