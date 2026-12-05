# Algo baja del cielo · Remotion (mundo de bloques 3D)

**Pico**, el minero del canal, lleva tres noches sin dormir construyendo su torre. Entonces oye un chillido allá arriba: unos ojos verdes dan vueltas sobre él. Son phantoms. Bajan en picado, le golpean dos veces y Pico corre a esconderse en su casa. Aguanta hasta el amanecer, y con el primer rayo de sol los phantoms arden. Cierra con dos consejos (duerme; y si ya están ahí, ten un gato, porque le tienen miedo) y una pregunta para los comentarios. El final enlaza en bucle con el principio.

Todo pasa en un mundo de bloques en 3D, con planos de cámara de cine. El vídeo se genera en dos formatos, los dos a 30 fps y sincronizados con la narración de `public/audio/narracion.mp3`:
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
public/timing/boca.json  ← nivel de la voz por fotograma (mueve la boca de Pico y baja la música)
scripts/                 ← render, validación y cálculo de tiempos
src/Root.tsx             ← composiciones Horizontal y Vertical (duración tomada del timing)
src/Video.tsx            ← montaje: mundo 3D, viñeta de peligro, destellos, textos, música con ducking y efectos
src/Animaciones.tsx      ← una animación por escena: cámara, hora del día, Pico, los phantoms, el gato, textos y efectos
src/componentes.tsx      ← titulares, lunas, corazones, ondas, zetas, bombilla, rayos de sol, etiqueta y botón de seguir
src/estilo.ts            ← paleta y zona de titulares en horizontal y vertical
src/mundo/               ← el mundo 3D: texturas, bloques, mapa, cielo y luz, cámara, Pico, los phantoms y el gato
```

## Cambiar cosas
- **Colores de los textos:** `data/guion.json` → `config.colores` (fondo, principal, acento, texto).
- **Textos en pantalla:** en la `Capa` de cada animación de `src/Animaciones.tsx`.
- **Cámara de una escena:** en el `plano` de su animación.
  - `pos` es dónde está la cámara y `mira` hacia dónde mira.
  - En vertical, `kV` aleja la cámara, `fovV` cambia el ángulo de visión y `miraV` cambia el punto al que mira.
- **Hora del día:** `hora` en el `plano` (0 = medianoche, 0,25 = amanecer por el este, 0,5 = mediodía). El cielo, las estrellas, el sol, la luna y la luz ambiente se calculan solos (`src/mundo/luz.ts`).
- **Los personajes:** `src/mundo/Pico3D.tsx` (`COLORES_PICO`), `src/mundo/Phantom3D.tsx` (`COLORES_PHANTOM`) y `src/mundo/Gato3D.tsx`.
- **El escenario:** `src/mundo/mapa.ts` (la torre, la casa por dentro y por fuera, el camino, los árboles, las colinas y los faroles).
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
