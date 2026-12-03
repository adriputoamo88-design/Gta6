# NOTAS — decisiones tomadas

El encargo pedía no hacer preguntas. Cuando algo no estaba claro, tomé la decisión más razonable y la dejo anotada aquí.

## Referencias y estilo
- **Referencias de animación:** con el encargo solo llegó el audio, ningún vídeo ni imagen de referencia. Por eso el estilo sale de tus indicaciones:
  - todo en planos 3D;
  - un personaje único, a color, en un mundo de bloques tipo Minecraft;
  - pantalla limpia, sin rótulos en los bordes;
  - edición «de profesional».
- **Planos:** todo es 3D real (three.js dentro de Remotion). No hay ilustraciones planas.
  - Primera persona, con mano, mira, corazones y barra de objetos, cuando la historia «te» pasa a ti.
  - Tercera persona, con movimientos de cámara (grúa, picado, contrapicado, travelling y cámara rápida), para contar lo que le pasa a Pico.
- **Pantalla limpia:**
  - Como mucho, un texto a la vez en la zona superior central.
  - Nada en los bordes: ni nombres de plano, ni marcas de canal, ni subtítulos continuos.
  - Los textos solo subrayan palabras clave de la voz: 12 DIAMANTES, MORTAL, PICO, NUNCA HAGAS ESTO, LAVA, los objetos que se queman tachados, SOLO SE SALVA LA NETHERITA, SIN NADA, UNA LECCIÓN, BAJA EN ESCALERA, CUBO DE AGUA, OBSIDIANA / ROCA, ¿TE HA PASADO?, CUÉNTAMELO y el botón ¡SÍGUEME!
  - La barra de objetos y los corazones solo salen en los planos en primera persona, como en el juego.
- **Nicho «Tecnología» y contenido de Minecraft:** el guion y tus indicaciones son claramente de Minecraft. El nicho lo apliqué a la estética: paleta de neón turquesa, interfaz de juego limpia y tipografía gruesa. El campo `nicho` de `data/guion.json` dice «Tecnología», como pediste.

## Paleta (data/guion.json → config.colores)
| Uso | Color | Por qué |
|---|---|---|
| fondo | `#0B1020` | Azul noche casi negro: fondo de la maqueta y del charco, y color de las viñetas. |
| principal | `#3FE0F0` | Turquesa neón, el tono «tecnología», del mismo color que el diamante y el casco de Pico. Titulares informativos. |
| acento | `#FF6B1A` | Naranja lava: peligro (MORTAL, LAVA, NUNCA…) y botón de seguir. |
| texto | `#F4F7FB` | Blanco frío para los textos secundarios. |

Además hay una tinta oscura (`#0A0E1A`) para los contornos de los textos, para que se lean sobre la lava y sobre la roca.

## Personaje: «Pico» (original)
- Minero hecho de bloques, diseñado para este vídeo. No copia a ningún personaje existente.
- **Aspecto:**
  - casco turquesa con lámpara que ilumina de verdad el escenario;
  - barba castaña;
  - chaleco naranja con dos bandas reflectantes, camisa azul y peto vaquero;
  - armadura de hierro (peto y hombreras), que pierde en la lava;
  - pico de diamante.
- **Animación:** parpadea y mueve la boca con la voz (`public/timing/boca.json`, calculado del audio). Tiene poses para andar, picar, picar hacia abajo, caer, pensar, encogerse de hombros, levantar el dedo y saludar.
- **Diseño propio:** todas las texturas, los bloques y los objetos (diamante, pico, armadura, lingote de netherita y cubo de agua) son pixel art original, dibujado por código. No se usa ningún recurso del juego.

## Audio
- **Narración:** tu MP3 se copió a `public/audio/narracion.mp3`, con nombre sin espacios ni acentos.
  - Está normalizado a −15,5 LUFS integrados, con pico real de −1,6 dBTP, en dos pasadas de loudnorm.
  - Dura 49,189 s, así que cada composición tiene 1476 fotogramas a 30 fps.
  - El audio no tenía silencio al principio, así que no se recortó.
- **Música de fondo** (`public/audio/musica.mp3`), original y sintetizada para el vídeo. Sigue la historia por secciones:

  | Tramo | Música |
  |---|---|
  | Galería (0–21,6 s) | Bajo de pulso en re menor y caja de música. |
  | Caída y lava | Golpes graves y un racimo oscuro con trémolo. |
  | Reaparición y lección (29,8–36,9 s) | Colchón luminoso y campanas. |
  | Consejos y cierre | Arpegio alegre con batería. |

  Cuando habla la voz, la música baja automáticamente (ducking), y se funde al final.
- **Efectos** (`public/audio/efectos/`), también originales y sintetizados: picar, romper, recoger, caída, lava, arder, latido, reaparecer, agua, paso, acierto y error.

## Tiempos (public/timing/guion.json)
- **Cómo se calculan** (`npm run timing`):
  1. ffprobe mide la duración exacta.
  2. `silencedetect` (−35 dB, 0,25 s) encuentra 22 pausas.
  3. Una programación dinámica elige, en orden, las pausas que mejor encajan con el reparto proporcional al número de palabras.
  4. Si faltaran pausas, el reparto sería proporcional a las palabras.
- **Tramos:** son contiguos, el primero empieza en 0 y el último acaba exactamente en el final del audio.

| Escena | Animación | Tramo (s) |
|---|---|---|
| e01 | DoceDiamantes | 0.00 – 4.89 |
| e02 | DebajoMortal | 4.89 – 7.30 |
| e03 | ConocePico | 7.30 – 8.78 |
| e04 | TardeDeDiamantes | 8.78 – 13.37 |
| e05 | UnoMas | 13.37 – 16.13 |
| e06 | PicaDebajo | 16.13 – 21.58 |
| e07 | HabiaCueva | 21.58 – 23.44 |
| e08 | AlFondoLava | 23.44 – 25.27 |
| e09 | TodoArdio | 25.27 – 29.78 |
| e10 | SoloNetherita | 29.78 – 32.69 |
| e11 | Reaparece | 32.69 – 35.05 |
| e12 | LaLeccion | 35.05 – 36.89 |
| e13 | BajaEnEscalera | 36.89 – 40.48 |
| e14 | CuboDeAgua | 40.48 – 44.72 |
| e15 | TeHaPasado | 44.72 – 46.00 |
| e16 | Siguenos | 46.00 – 49.19 |

- **Sincronía con palabras:** dentro de cada escena, las acciones caen en palabras concretas de la voz, medidas con las pausas internas.
  - «y rompes» → empieza a picar.
  - «un solo bloque» → el bloque se rompe.
  - «mortal» → titular y latido.
  - «Uno más y me voy» → bocadillo.
  - «picar» → primer golpe hacia abajo.
  - «lava» → titular.
  - «los diamantes / el pico / la armadura» → cada objeto arde y se tacha.
  - «sin nada» → titular.
  - «baja en escalera» → Pico baja los escalones.
  - «convierte… obsidiana… roca» → el agua enfría cada celda.
  - «sígueme» → botón.

  Los fotogramas exactos están comentados en `src/Animaciones.tsx`.
- **Si cambias la voz,** ejecuta `npm run timing`. Los tramos se recalculan solos, pero los fotogramas de sincronía de cada escena hay que revisarlos a mano.

## Formatos
- **Horizontal 1920×1080 y Vertical 1080×1920**, ambos a 30 fps. La duración se toma de `public/timing/guion.json`.
- **En vertical,** la misma escena se reencuadra sola para que no se corte nada importante:
  - la cámara de los planos en tercera persona se aleja (`kV`, 1,6 por defecto) o abre el ángulo (`fovV`);
  - la imagen baja un poco para dejar sitio al titular;
  - los textos usan una zona de titular propia, más alta y estrecha;
  - la barra de objetos y el botón se recolocan.
- **Interiores** (túnel, cueva, habitación): alejar la cámara la metería dentro de la roca. Ahí se usa `kV: 1` con un ángulo más abierto.
- **Escenas con su propia regla:** algunas escenas comprueban el formato y colocan sus gráficos de otra forma; por ejemplo, el check de la netherita va al lado en horizontal y debajo en vertical.

## Versiones
- Versiones exactas, sin `^` ni `~`: `remotion`, `@remotion/cli`, `@remotion/three` y `@remotion/fonts` 4.0.548 (las cuatro idénticas); three 0.169.0; @react-three/fiber 8.17.14; React 18.3.1; TypeScript 5.6.3.
- `.npmrc` incluye `legacy-peer-deps=true` para que `npm install` no se detenga por avisos de dependencias entre React y three.
- Todos los recursos se cargan con `staticFile()` y rutas relativas. Ningún archivo tiene espacios ni acentos en el nombre.

## Render
- `remotion.config.ts` usa el renderizador OpenGL «angle», con salida H.264, CRF 18 y fotogramas JPEG al 92 %.
- Si un equipo sin tarjeta gráfica da error de WebGL o fotogramas en negro, añade `--gl=swangle`. Así se probó aquí: `npm run render -- --gl=swangle` y `npm run render -- Vertical --gl=swangle`.

## Qué se ha comprobado
- `npm run validar` muestra `OK`. Comprueba:
  - que cada escena tiene su animación registrada en `data/animaciones.json` y exportada en `src/Animaciones.tsx`;
  - que cada escena tiene su tramo;
  - que los tramos no se solapan;
  - que existen todos los archivos de `public/` a los que se hace referencia.
- `tsc --noEmit` pasa sin errores.
- Se revisaron fotogramas de todas las escenas en horizontal y en vertical: encuadres, textos sin tocar los bordes, legibilidad sobre la lava y que la mano de Pico no tape su cara.
- Se hicieron los dos renders completos y se comprobaron la duración y el audio.
