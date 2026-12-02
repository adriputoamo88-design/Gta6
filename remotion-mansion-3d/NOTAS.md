# Notas y decisiones

Esta es la versión «como si lo estuviera jugando». La versión 2D anterior sigue en la carpeta `remotion-mansion`.

1. **Estilo visual.** Todo ocurre dentro de un mundo de bloques en 3D, construido con three.js dentro de Remotion. Hay dos tipos de plano:
   - **Primera persona**, como en una partida: se ve la mano con el bloque que llevas, la mira en el centro, el contorno del bloque al que apuntas y la barra de objetos. Al principio la barra solo tiene tablones (el error de usar un solo material); después del «Hoy lo arreglamos» se llena de materiales.
   - **Tercera persona**, con cámara de cine: grúa, travelling, dron y primeros planos.
2. **Texturas y sonidos originales.** No he usado texturas, sonidos ni interfaz de ningún juego. Todos los bloques tienen texturas de píxeles 16×16 generadas por código (`src/mundo/texturas.ts`). Lo mismo los efectos de sonido (pasos, colocar bloque, derrumbe) y la música, que también son originales. Así el vídeo no corre riesgo de reclamaciones por derechos.
3. **Personaje.** Es Brote, una mascota original del canal hecha de bloques:
   - cabeza cúbica con un brote verde, chaqueta ámbar y bufanda cian;
   - mueve la boca con la voz (`public/timing/boca.json`) y parpadea;
   - en primera persona su manga ámbar es la mano que ves: el jugador eres tú, siendo Brote.
4. **Paleta (4 colores, en `data/guion.json`).** Es la paleta del canal y se usa en titulares, número de paso y cotas:
   - fondo `#0E1A2B`;
   - principal `#2EC4F1` (también la lana cian con la que se marca la planta);
   - acento `#FFB703` (también la chaqueta de Brote);
   - texto `#F5F7FA`.

   Los materiales del mundo usan sus propios colores naturales.
5. **La mansión.** Se construye bloque a bloque, sincronizada con cada frase:
   - planta en U de 21 × 15 con dos alas;
   - cimientos de piedra un bloque por encima del terreno;
   - pilares de roble oscuro cada 4 bloques y paredes de tablones claros;
   - ventanas de dos de alto con contraventanas que se abren;
   - segundo piso que sobresale un bloque;
   - tejado plano que se derrumba y, después, el tejado de pizarra en pendiente con dos buhardillas;
   - balcón, chimenea con humo, faroles, camino y setos.

   El calendario de obra está en `src/mundo/crono.ts`.
6. **Texto en pantalla.** Los titulares van arriba y centrados, nunca en los bordes, y no hay nombres de plano ni marcas de agua. La barra de objetos es parte de la interfaz del juego: solo aparece en los planos en primera persona y queda separada del borde inferior.
7. **Formatos.**
   - En **vertical**, los planos en tercera persona se alejan (y la imagen baja un poco) para que la mansión no se corte y quede sitio para los titulares.
   - Los planos en primera persona abren el campo de visión.
   - En vertical, la barra de objetos sube por encima de la zona que tapan los botones de Shorts, Reels y TikTok.
8. **Canal y fecha.** BLOQUE A BLOQUE, 2026-12-02 (en `config`). No aparecen en pantalla.
9. **Frases y tiempos.** Son los mismos que en la versión 2D:
   - el guion se divide en 18 frases y hay una escena por frase;
   - la duración se midió con ffprobe: 70,635 s;
   - cada frase se asignó a un tramo con los silencios detectados por `silencedetect`;
   - los tramos son contiguos y el último termina al final del audio.
10. **Audio.**
    - La narración se ha normalizado a −14 LUFS.
    - La música de fondo original baja automáticamente cuando hablas y entra y sale con un fundido.
    - Los efectos de sonido van suaves para no tapar la voz.
11. **Versiones.**
    - Remotion 4.0.548, igual en todos los paquetes `@remotion/*` y sin ^ ni ~.
    - React 18.3.1, three 0.169.0, @react-three/fiber 8.17.14.
    - El archivo `.npmrc` (`legacy-peer-deps=true`) evita que npm intente instalar extras opcionales de @react-three/fiber para móviles, que no hacen falta.
12. **Render.**
    - `remotion.config.ts` usa el renderizador OpenGL «angle», que aprovecha la tarjeta gráfica.
    - Si en tu equipo el render sale en negro, añade `-- --gl=swangle` al comando: es más lento, pero funciona sin tarjeta gráfica.
13. **Comprobado antes de entregar.**
    - `npx tsc --noEmit` no da errores y `npm run validar` da OK.
    - Las composiciones Horizontal y Vertical se renderizaron completas sin errores.
