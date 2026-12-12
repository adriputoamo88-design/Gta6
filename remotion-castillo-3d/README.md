# De hoyo a castillo · Remotion (mundo de bloques 3D)

Si cavas tres bloques hacia abajo y tapas el hueco, ya tienes una base en Minecraft… pero no cabe nada. **Pico**, el minero del canal, va resolviendo un problema tras otro:
- agranda la cueva y pone antorchas para que no aparezcan monstruos en la oscuridad;
- sale a la superficie y se hace una casa de tierra, luego de madera y luego de piedra, porque un enderman se lleva la tierra y la madera arde;
- cambia la puerta de madera por una de hierro con botón;
- duerme para que no bajen los phantoms;
- levanta una muralla contra los creepers, con un borde que sobresale para que las arañas se queden pegadas.

Al final tiene un castillo, y debajo de todo sigue el hoyo de la primera noche, que enlaza en bucle con el principio.

Todo pasa en un mundo de bloques en 3D que se construye por etapas, con cortes del terreno para ver por dentro, planos de cine y música de fondo original. El vídeo se genera en dos formatos, los dos a 30 fps y sincronizados con la narración de `public/audio/narracion.mp3`:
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
data/cortes.json         ← cortes revisados entre escenas (segundos) que usa npm run timing
public/audio/            ← narración, música de fondo y efectos de sonido (originales)
public/fonts/            ← tipografía Montserrat Black (licencia OFL)
public/timing/guion.json ← tramo de cada escena (inicio y fin en segundos)
public/timing/boca.json  ← nivel de la voz por fotograma (baja la música cuando habla la voz)
scripts/                 ← render, validación y cálculo de tiempos
src/Root.tsx             ← composiciones Horizontal y Vertical (duración tomada del timing)
src/Video.tsx            ← montaje: mundo 3D, viñeta de peligro, destellos, textos, música con ducking y efectos
src/Animaciones.tsx      ← una animación por escena: etapa de la obra, cámara, Pico, monstruos, textos y efectos
src/componentes.tsx      ← titulares, etiquetas, medidas, marcas, lunas, contador y barras de resistencia
src/estilo.ts            ← paleta y zona de titulares en horizontal y vertical
src/mundo/               ← el mundo 3D: texturas, bloques, mapa por etapas, luz, cámara, objetos, Pico y los monstruos
```

## Cambiar cosas
- **Colores de los textos:** `data/guion.json` → `config.colores` (fondo, principal, acento, texto).
- **Textos en pantalla:** en la `Capa` de cada animación de `src/Animaciones.tsx`.
- **Cámara de una escena:** en el `plano` de su animación.
  - `pos` es dónde está la cámara y `mira` hacia dónde mira.
  - En vertical, `kV` aleja la cámara, `fovV` cambia el ángulo de visión y `miraV` cambia el punto al que mira.
  - `corte` y `corteX` cortan el terreno y las construcciones para ver por dentro.
- **La obra:** en el `plano`, `etapa` dice qué parte de la base existe (los nombres están en `ETAPA`, en `src/mundo/mapa.ts`) y `obra` (de 0 a 1) cuánto de esa etapa se ha construido ya. `quitados` quita bloques sueltos y `arden` hace que un bloque arda y se carbonice.
- **Los personajes:**
  - Pico: `src/mundo/Pico3D.tsx` (`COLORES_PICO`).
  - Los monstruos: `Zombi3D`, `Ender3D`, `Phantom3D`, `Creeper3D` y `Arana3D`, en `src/mundo/`.
- **El escenario:** `src/mundo/mapa.ts` (terreno, hoyo y cueva, casa en sus tres materiales, puertas, cama, muralla, borde y castillo).
- **Volumen de música y efectos:** `src/Video.tsx` (música) y `sonidos` de cada animación (efectos).
- **Otra narración:**
  1. Sustituye `public/audio/narracion.mp3`, con el mismo nombre.
  2. Edita las frases de `data/guion.json`.
  3. Borra `data/cortes.json` (son los cortes de esta narración).
  4. Ejecuta `npm run timing` y después `npm run validar`.
- **Nueva escena:**
  1. Añádela en `data/guion.json`.
  2. Crea su animación en `src/Animaciones.tsx` y añádela al mapa `ANIMACIONES`.
  3. Regístrala en `data/animaciones.json`.
  4. Ejecuta `npm run timing`.

Las decisiones tomadas durante el encargo están en `NOTAS.md`.
