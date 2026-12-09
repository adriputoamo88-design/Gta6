# NOTAS — decisiones tomadas

El encargo pedía no hacer preguntas. Cuando algo no estaba claro, tomé la decisión más razonable y la dejo anotada aquí.

## Referencias y estilo
- **Referencias de animación:** con el encargo solo llegó el audio, sin ningún vídeo ni imagen de referencia. El estilo sale de tus indicaciones:
  - todo en planos 3D;
  - un personaje único, a color, en un mundo de bloques tipo Minecraft;
  - pantalla limpia, sin nada escrito en los bordes;
  - edición «de profesional», con textos y gráficos solo donde ayudan.
- **Planos:** todo es 3D real (three.js dentro de Remotion), sin ilustraciones planas. Hay:
  - grúa sobre la casa al atardecer;
  - contrapicados del tejado y del Enderman;
  - planos por encima del hombro y contraplanos;
  - primerísimos planos de los ojos y de la cara de Pico;
  - zoom a la figura entre los árboles;
  - plano desde el río en el salto;
  - travelling por el bosque hasta los ojos del final;
  - sacudidas de cámara en el chillido, el susto y el chapuzón.
- **Del atardecer a la noche:** «al anochecer» marca la historia.
  - El cielo empieza naranja y morado, con el sol bajo detrás del bosque.
  - Mientras Pico mira al Enderman, va oscureciendo.
  - Cuando el Enderman aparece detrás de Pico ya es de noche, con luna y estrellas.
  - El gancho (e01–e02) es un adelanto de la noche.
- **Montaje:**
  - Una escena por frase, 21 en total, en el mismo orden del guion.
  - «Una y otra vez.» son dos cortes rápidos: el Enderman reaparece delante de Pico dos veces más (×2 y ×3).
  - La historia empieza y acaba con la casa: Pico no puede poner el último bloque y, al final, en «Dímelo en comentarios», el bloque encaja y la casa queda terminada.
- **Pantalla limpia:**
  - Como mucho, un texto a la vez en la zona superior central.
  - Nada en los bordes: ni nombres de plano, ni marcas de canal, ni subtítulos continuos.
  - Los textos solo subrayan ideas clave de la voz:
    - NO LE MIRES A LOS OJOS, NUNCA, NO HAY ESCAPE, ENDERMAN, ¡DETRÁS!;
    - ODIAN EL AGUA, ¡LE QUEMA!, NO CABE, CALABAZA, SIN PELIGRO;
    - ¿TÚ LE HABRÍAS MIRADO?, DÍMELO y el botón ¡SÍGUEME!
- **Bucle:** el último plano viaja por el bosque hasta los ojos del Enderman y termina en el mismo encuadre con el que empieza el vídeo. Por eso no hay fundido a negro al final, y la música termina con el mismo dron y el mismo latido con los que empieza.
- **Nicho «Tecnología» y contenido de Minecraft:** el guion y tus indicaciones son de Minecraft. El nicho lo apliqué a la estética de los gráficos, que parecen un HUD:
  - contorno de selección de bloque discontinuo y brillante;
  - reglas de altura con marcas por bloque;
  - la línea de la mirada como un láser de puntos;
  - contadores (×2, ×3);
  - todo en neón violeta y cian sobre azul noche.

  El campo `nicho` de `data/guion.json` dice «Tecnología», como pediste.

## Paleta (data/guion.json → config.colores)
| Uso | Color | Por qué |
|---|---|---|
| fondo | `#07051A` | Azul noche casi negro, el de la escena. |
| principal | `#B26BFF` | Violeta neón, el de los ojos del Enderman: el peligro (titulares del Enderman, la mirada, el contorno del hueco, la regla «CASI 3 BLOQUES»). |
| acento | `#33D1FF` | Cian agua: la solución (ODIAN EL AGUA, ¡LE QUEMA!, NO CABE, CALABAZA, «FALTA 1» y el botón de seguir). Contrasta con el violeta y separa «peligro» de «solución». |
| texto | `#F1EEFF` | Blanco con un toque lila para el resto del texto. |

Además, el verde `#4ADE80` marca «sin peligro» (la mirada con la calabaza y los checks), y un destello rojo marca la quemadura del agua.

## Guion
- Se usó tu texto palabra por palabra, con «Enderman» en mayúscula, como lo escribiste.
- Datos que se muestran y que coinciden con el juego:
  - el Enderman mide casi 3 bloques;
  - se enfada si lo miras a la cara, tiembla, abre la boca y se teletransporta;
  - el agua le hace daño;
  - no cabe por un hueco de 2 bloques de alto;
  - con una calabaza tallada en la cabeza puedes mirarle sin que se enfade.

## Personajes y mundo (originales)
- **Pico:** el minero del canal, el mismo de los vídeos anteriores para que el personaje sea reconocible.
  - Casco turquesa con lámpara, barba, chaleco naranja con bandas reflectantes y peto vaquero.
  - Mueve la boca con la voz (`public/timing/boca.json`, calculado del audio) y parpadea.
  - Lleva en la mano el último bloque del tejado: un objeto nuevo, un bloque de tablones en perspectiva.
  - Poses de este vídeo:
    - poner bloques y levantar el último bloque;
    - mirar, mirar alrededor, susto y correr;
    - tener una idea (el dedo arriba, con un «!»);
    - tirarse de cabeza y nadar;
    - estar a salvo bajo el techo;
    - saludar.
  - La calabaza cae girando y se le encaja en la cabeza, tapando el casco; la lleva puesta hasta el final.
- **El Enderman:** construido bloque a bloque con colores y texturas propios. No usa ningún recurso del juego.
  - Casi tres bloques de alto, con piernas y brazos larguísimos y ojos violetas que brillan y dan luz.
  - Tiembla, abre la boca y chilla.
  - Se teletransporta con un estallido de partículas.
  - Anda, se quema con el agua (se pone rojo, echa humo y se dobla de dolor).
  - Choca con el techo del refugio.
- **El mundo:** todas las texturas son pixel art original dibujado por código.
  - Un bosque con un camino de tierra y hierba alta.
  - Un río con agua animada y orillas de arena.
  - La casa de Pico, de troncos y tablones, con ventanas encendidas, un farol y la puerta hacia el río. El tejado tiene un hueco en el alero: el último bloque, que aparece con un pequeño rebote cuando por fin se coloca.
  - Un huerto de calabazas entre la casa y el río.
  - Un refugio con el techo a dos bloques del suelo, para el consejo.
  - El cielo es nuevo en este vídeo: una bóveda que pasa del naranja y morado del atardecer, con el sol cuadrado, a la noche con luna cuadrada y estrellas que titilan.

## Audio
- **Narración:** tu MP3 se copió a `public/audio/narracion.mp3`, con un nombre sin espacios ni acentos.
  - Llegó bastante bajo (−25,3 LUFS). Se normalizó con loudnorm en dos pasadas a unos −17 LUFS integrados (−16,9 medidos), con un pico de −1,6 dBFS.
  - Dura 59,742 s, así que cada composición tiene 1793 fotogramas a 30 fps.
- **Música de fondo** (`public/audio/musica.mp3`): original, sintetizada para este vídeo. Sigue la historia por secciones:

  | Tramo | Música |
  |---|---|
  | Gancho (e01–e02) | Dron grave en mi menor, notas de cristal, un golpe en «Nunca» y un latido. |
  | Atardecer (e03–e04) | Una cajita de música tranquila en mi mayor y un colchón cálido. |
  | «Entonces lo vio» (e05–e07) | La cajita se desafina, entra el dron y un latido lento; un golpe en «Un Enderman» y un tono agudo que sube en la mirada. |
  | Tiembla y chilla (e08–e10) | Un racimo disonante con trémolo crece hasta que desaparece; silencio con latido y un golpe en «Lo tenía detrás». |
  | Persecución (e11–e14) | Pulso a 160 por minuto con tambores. Baja mientras Pico piensa y sube con un silbido hasta el salto. |
  | El agua (e15–e16) | Un colchón suave, un golpe en «le quemó» y calma. |
  | Consejos (e17–e18) | Pizzicato juguetón. |
  | Pregunta y «sígueme» (e19–e20) | Una nota suspendida y un arpegio luminoso. |
  | Final (e21) | Vuelven el dron, las notas de cristal y el latido del principio, para que el bucle enlace. |

  Cuando habla la voz, la música baja automáticamente (ducking).
- **Efectos** (`public/audio/efectos/`), también originales y sintetizados (17):
  - teletransporte, chillido, temblor, latido, golpe, susto, zumbido;
  - paso, carrera, chapuzón, daño, viento;
  - brillo, pop, acierto;
  - dos nuevos para este vídeo: **colocar** (el «toc» de madera al poner un bloque) y **quemadura** (el siseo del agua sobre el Enderman).

## Tiempos (public/timing/guion.json)
- **Cómo se calculan** (`npm run timing`):
  1. ffprobe mide la duración exacta.
  2. `silencedetect` (−35 dB, 0,2 s) encuentra las pausas de la voz.
  3. Una programación dinámica elige, en orden, las pausas que mejor encajan con el reparto proporcional al número de palabras. Las pausas que coinciden con signos del guion (puntos, dos puntos, puntos suspensivos, interrogaciones) pesan más, así los cortes caen entre frases y no a mitad de una.
  4. Si faltaran pausas, el reparto sería proporcional a las palabras.
- **Tramos:** se encontraron 36 pausas y las 21 escenas encajan en ellas (método «silencios»). Los tramos son contiguos: el primero empieza en 0 y el último acaba exactamente en el final del audio (59,742 s).

| Escena | Animación | Tramo (s) |
|---|---|---|
| e01 | NoLeMires | 0,00 – 2,81 |
| e02 | NoHayEscape | 2,81 – 7,59 |
| e03 | TerminandoCasa | 7,59 – 10,23 |
| e04 | FaltaUnBloque | 10,23 – 12,44 |
| e05 | LoVio | 12,44 – 17,21 |
| e06 | UnEnderman | 17,21 – 18,42 |
| e07 | LeMiro | 18,42 – 21,57 |
| e08 | Tiembla | 21,57 – 23,32 |
| e09 | ChillaYDesaparece | 23,32 – 26,50 |
| e10 | LoTeniaDetras | 26,50 – 28,79 |
| e11 | CorreALaCasa | 28,79 – 31,62 |
| e12 | UnaYOtraVez | 31,62 – 33,01 |
| e13 | OdianElAgua | 33,01 – 36,90 |
| e14 | SaltaAlRio | 36,90 – 38,55 |
| e15 | ElAguaLeQuema | 38,55 – 41,17 |
| e16 | NoVolvio | 41,17 – 43,22 |
| e17 | TechoDosBloques | 43,22 – 48,25 |
| e18 | Calabaza | 48,25 – 51,64 |
| e19 | LeHabriasMirado | 51,64 – 52,86 |
| e20 | DimeloSigueme | 52,86 – 54,54 |
| e21 | EstaNoche | 54,54 – 59,74 |

- **Sincronía con palabras:** dentro de cada escena, las acciones caen en palabras concretas de la voz, medidas con las pausas internas:
  - «Nunca» → los ojos se encienden de golpe;
  - «viene a por ti» / «no hay forma de escapar» → teletransportes cada vez más cerca;
  - «terminando su casa» → Pico pone los tres últimos bloques del alero;
  - «un bloque» → contorno del hueco y Pico levanta el bloque;
  - «alto» → regla «CASI 3 BLOQUES»;
  - «quieto entre los árboles» → zoom a la figura;
  - «levantó la vista» → Pico levanta la cabeza;
  - «a los ojos» → la línea de la mirada llega a sus ojos;
  - «temblar» → temblor;
  - «Abrió la boca» → la boca se abre;
  - «chilló» → chillido y sacudida;
  - «desapareció» → estallido;
  - «Lo tenía detrás» → contraplano y susto;
  - «aparecía delante» → teletransporte delante de la puerta;
  - «Una y otra vez» → ×2 y ×3;
  - «se acordó de algo» → «!»;
  - «odian el agua» → el río brilla y aparece el titular;
  - «Saltó al río» → zambullida;
  - «le quemó» → humo, destello rojo y dolor;
  - «se teletransportó» → estallido;
  - «y no volvió» → plano general tranquilo;
  - «techo de dos bloques» → regla «2 BLOQUES»;
  - «no cabe» → choca con el techo y check;
  - «calabaza» → cae la calabaza;
  - «sin peligro» → mirada verde y check;
  - «sígueme» → botón;
  - «no le mires a los ojos» → llegada a los ojos (bucle).

  Los fotogramas exactos están comentados en cada escena de `src/Animaciones.tsx`.
- **Si cambias la voz,** ejecuta `npm run timing`. Los tramos se recalculan solos, pero los fotogramas de sincronía de cada escena hay que revisarlos a mano.

## Formatos
- **Horizontal 1920×1080 y Vertical 1080×1920**, ambos a 30 fps. La duración se toma de `public/timing/guion.json`.
- **En vertical,** la misma escena se reencuadra sola para que no se corte nada importante:
  - la cámara se aleja (`kV`) o abre el ángulo (`fovV`);
  - muchas escenas miran a otro punto (`miraV`) para que entren Pico y el Enderman a la vez, o para que el botón final no tape la cara de Pico;
  - la imagen baja un poco para dejar sitio al titular, que tiene su propia zona, más alta y estrecha;
  - en el refugio, la regla del techo dice solo «2» en vertical, y la regla del Enderman aparece un poco más tarde, cuando ya se ha acercado, para que ningún texto toque el borde.
- **Ningún plano atraviesa un bloque:** un script recorrió todos los fotogramas de los dos formatos y comprobó que la cámara nunca queda dentro de un árbol, una pared o el tejado. Para eso se quitaron dos árboles delante de la casa.

## Versiones
- Versiones exactas, sin `^` ni `~`:
  - `remotion`, `@remotion/cli`, `@remotion/three` y `@remotion/fonts`: 4.0.548, las cuatro idénticas;
  - three 0.169.0;
  - @react-three/fiber 8.17.14;
  - React 18.3.1;
  - TypeScript 5.6.3.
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
- Se renderizaron los dos vídeos completos y se revisaron enteros:
  - 1793 fotogramas cada uno (59,8 s), H.264 con audio AAC;
  - mezcla final de voz, música y efectos: −15,9 LUFS integrados, con un pico de −1,6 dBFS (no satura).
- La cámara no queda dentro de ningún bloque, en ningún fotograma de los dos formatos.
- Se revisaron fotogramas de todas las escenas en horizontal y en vertical:
  - que Pico no quede tapado cuando tiene que verse (por ejemplo, en «¡DETRÁS!» y en el refugio);
  - que los textos no toquen los bordes ni tapen la cara de los personajes;
  - que el Enderman se lea tanto con el cielo del atardecer como de noche;
  - que el botón final no tape la cara de Pico.
