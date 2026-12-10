# Tres noches sin dormir · Remotion (mundo de bloques 3D)

¿Sabías que en Minecraft hay un monstruo que solo aparece si no duermes? **Pico**, el minero del canal, tiene tanto trabajo (la mina, los cultivos y su casa nueva) que pasa tres noches sin dormir. A la tercera oye un chillido: unas sombras dan vueltas delante de la luna. Son phantoms. Bajan en picado, le golpean una y otra vez y Pico huye hacia su casa, donde le espera su gato: los phantoms le tienen miedo y se alejan. Pico por fin duerme, y al amanecer los phantoms que quedan arden con el sol. Cierra con tres datos del juego (aparecen a los tres días sin dormir, la cama pone la cuenta a cero y sus membranas reparan los élitros) y una pregunta para los comentarios. El final enlaza en bucle con el principio.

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
src/Animaciones.tsx      ← una animación por escena: cámara, hora del día, Pico, los phantoms, el gato, objetos, textos y efectos
src/componentes.tsx      ← titulares, contador de lunas, bocadillo, señales, corazones, ondas, zetas, rayos de sol, barra de durabilidad, etiquetas y botón de seguir
src/estilo.ts            ← paleta y zona de titulares en horizontal y vertical
src/mundo/               ← el mundo 3D: texturas, bloques, mapa, cielo y luz, cámara, objetos, Pico, los phantoms y el gato
```

## Cambiar cosas
- **Colores de los textos:** `data/guion.json` → `config.colores` (fondo, principal, acento, texto).
- **Textos en pantalla:** en la `Capa` de cada animación de `src/Animaciones.tsx`.
- **Cámara de una escena:** en el `plano` de su animación.
  - `pos` es dónde está la cámara y `mira` hacia dónde mira.
  - En vertical, `kV` aleja la cámara, `fovV` cambia el ángulo de visión y `miraV` cambia el punto al que mira.
- **Hora del día:** `hora` en el `plano` (0 = medianoche, 0,25 = amanecer por el este, 0,5 = mediodía). El cielo, las estrellas, el sol, la luna y la luz ambiente se calculan solos (`src/mundo/luz.ts`).
- **Los personajes:** `src/mundo/Pico3D.tsx` (`COLORES_PICO`), `src/mundo/Phantom3D.tsx` (`COLORES_PHANTOM`) y `src/mundo/Gato3D.tsx`.
- **El escenario:** `src/mundo/mapa.ts` (la casa nueva en obras, la casa de Pico por dentro y por fuera, el campo de trigo, la mina, los caminos, los árboles, las colinas y los faroles).
- **Cuántos bloques tiene la casa nueva en cada plano:** `obra` en el `plano` (0 = sin empezar, 6 = terminada; con decimales, el siguiente bloque aparece con un rebote).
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
