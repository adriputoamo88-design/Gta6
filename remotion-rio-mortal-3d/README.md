# Algo mortal en el río · Remotion (mundo de bloques 3D)

Hay algo mortal escondido en este río… y te quita 4 corazones de un solo golpe. **Pico**, el minero del canal, quiere cruzar un río de noche para volver a casa: solo son 20 bloques. A mitad del río algo le roza el pie. Mira abajo y una sombra sube desde el fondo: es un ahogado, y detrás vienen más. Pico nada hasta la orilla, uno de ellos le lanza un tridente y Pico lo para con su escudo justo a tiempo. El ahogado sale del agua a por él… y justo entonces sale el sol y empieza a arder. Cierra con un consejo (haz un puente), un dato curioso (el zombi que se convierte en ahogado a los 30 segundos bajo el agua) y una pregunta para los comentarios. El final enlaza en bucle con el principio.

Todo pasa en un mundo de bloques en 3D, con planos de cámara de cine por encima y por debajo del agua y música de fondo original. El vídeo se genera en dos formatos, los dos a 30 fps y sincronizados con la narración de `public/audio/narracion.mp3`:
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
data/guion.json          ← configuración (canal, fecha, colores, audio, efectos) y una escena por frase
data/animaciones.json    ← registro de animaciones (nombre → descripción)
public/audio/            ← narración, música de fondo y efectos de sonido (originales)
public/fonts/            ← tipografía Montserrat Black (licencia OFL)
public/timing/guion.json ← tramo de cada escena (inicio y fin en segundos)
public/timing/boca.json  ← nivel de la voz por fotograma (baja la música cuando habla la voz)
scripts/                 ← render, validación y cálculo de tiempos
src/Root.tsx             ← composiciones Horizontal y Vertical (duración tomada del timing)
src/Video.tsx            ← montaje: mundo 3D, viñetas (peligro y bajo el agua), destellos, textos, música con ducking y efectos
src/Animaciones.tsx      ← una animación por escena: cámara, hora del día, Pico, los ahogados, el tridente, textos y efectos
src/componentes.tsx      ← titulares, barra de vida, medida, cronómetro, ¡CLANG!, señales, etiquetas, ondas, rayos de sol y botón de seguir
src/estilo.ts            ← paleta y zona de titulares en horizontal y vertical
src/mundo/               ← el mundo 3D: texturas, bloques, mapa, río, cielo y luz, cámara, objetos, Pico y los ahogados
```

## Cambiar cosas
- **Colores de los textos:** `data/guion.json` → `config.colores` (fondo, principal, acento, texto).
- **Textos en pantalla:** en la `Capa` de cada animación de `src/Animaciones.tsx`.
- **Cámara de una escena:** en el `plano` de su animación.
  - `pos` es dónde está la cámara y `mira` hacia dónde mira. Si la cámara queda por debajo de la superficie del río, el plano se ve bajo el agua (niebla verde azulada); `submarino` añade los rayos de luz y la viñeta.
  - En vertical, `kV` aleja la cámara, `fovV` cambia el ángulo de visión y `miraV` cambia el punto al que mira.
- **Hora del día:** `hora` en el `plano` (0 = medianoche, 0,25 = amanecer por el este, 0,5 = mediodía). El cielo, las estrellas, el sol, la luna, la luz ambiente y el color del agua se calculan solos (`src/mundo/luz.ts`).
- **Los personajes:** `src/mundo/Pico3D.tsx` (`COLORES_PICO`, también el escudo) y `src/mundo/Ahogado3D.tsx` (`COLORES_AHOGADO`, también el tridente).
- **El escenario:** `src/mundo/mapa.ts` (el río y su profundidad, el fondo con kelp y hierba marina, las orillas, la casa de Pico, los faroles, el puente, los caminos, los árboles y las colinas). La superficie del agua está en `src/mundo/Mundo.tsx` (`Rio`).
- **El puente:** `obra` en el `plano` (0 = no hay puente, 20 = terminado; cada bloque aparece con un rebote).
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

Las decisiones tomadas durante el encargo están en `NOTAS.md`.
