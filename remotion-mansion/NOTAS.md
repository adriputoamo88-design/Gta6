# Notas y decisiones

1. **Referencias de animación.** En el chat solo llegó el audio; no llegó ninguna imagen ni vídeo de referencia. Por eso he seguido tus indicaciones anteriores:
   - todos los planos en 2D;
   - un personaje único y a color;
   - la pantalla sin sobrecargar;
   - nada escrito en los bordes (ni nombres de plano, ni marca de agua, ni barras);
   - textos y gráficos solo cuando aportan.

   Si después me pasas referencias, se puede ajustar el estilo en `src/componentes.tsx` y `src/Animaciones.tsx`.
2. **Estilo visual.** Es un 2D plano de tipo plano técnico de construcción:
   - fondo azul noche con una cuadrícula técnica que se desplaza;
   - bloques planos con contorno;
   - un plano azul para la planta;
   - titulares grandes con contorno.

   Encaja con el nicho de Tecnología y con un tutorial de construcción.
3. **Paleta (4 colores, en `data/guion.json`):**
   - fondo `#0E1A2B` (azul noche);
   - principal `#2EC4F1` (cian técnico);
   - acento `#FFB703` (ámbar);
   - texto `#F5F7FA`.

   Los materiales de la mansión (piedra, roble, tablones, pizarra…) usan colores propios armonizados con esa paleta.
4. **Personaje.** Es una mascota original: un constructor con la cabeza en forma de cubo y un brote verde, chaqueta ámbar y bufanda cian. Parpadea, gesticula y mueve la boca según el nivel de la voz (`public/timing/boca.json`).
5. **Canal y fecha.** Uso el nombre del canal que ya teníamos (BLOQUE A BLOQUE) y la fecha 2026-12-02. Ninguno de los dos aparece en pantalla, para no escribir en los bordes.
6. **Frases.** El guion se divide en 18 frases. Corto en los finales de frase (. ? !); los «…» de mitad de frase no cortan. Hay una escena por frase, en el mismo orden.
7. **Tiempos.**
   - Duración medida con ffprobe: 70,635 s.
   - Silencios detectados con `silencedetect` (−35 dB, mínimo 0,25 s): 27.
   - Cada frase se asigna a un tramo con programación dinámica: se compara la duración hablada de cada frase con la esperada según su número de letras, sin permitir más pausas internas de las que dan sus comas y dos puntos.
   - Si no hubiera silencios suficientes, el script reparte el tiempo en proporción al número de palabras.
   - Cada tramo empieza donde acaba el anterior, el corte cae en mitad de la pausa y la última escena termina al final del audio.
   - He comprobado a mano que las 18 frases coinciden con sus pausas reales.
8. **Versiones.** Remotion 4.0.548, igual en todos los paquetes `@remotion/*` y sin ^ ni ~; React 18.3.1.
9. **Formatos.** Uso un escenario cuadrado de 1080 que se recoloca según el formato:
   - en vertical, el texto va arriba y la escena debajo, fuera de las zonas que tapan los botones de Shorts, Reels y TikTok;
   - en horizontal, el texto va a la izquierda y la escena a la derecha.
10. **Tipografía.** Montserrat Black (licencia OFL, en `public/fonts`), cargada con `staticFile()` y `@remotion/fonts`.
11. **Audio.**
    - La narración original llegaba muy baja (unos −25 LUFS). La he normalizado a −14 LUFS, el nivel de YouTube y Shorts, sin tocar la voz. Los tiempos se recalcularon después y coinciden.
    - He añadido una música de fondo original, sin derechos de terceros (`public/audio/musica.mp3`, en `config.musica`). Es suave, con un filtro para no competir con la voz.
    - La música baja automáticamente cuando hablas (ducking según `boca.json`), sube un poco en las pausas, entra con un fundido y sale con otro al final.
    - Para quitarla, borra la línea de la música en `src/Video.tsx`.
12. **Comprobado antes de entregar.**
    - `npx tsc --noEmit` no da errores y `npm run validar` da OK.
    - Las composiciones Horizontal y Vertical se renderizaron completas sin errores.
