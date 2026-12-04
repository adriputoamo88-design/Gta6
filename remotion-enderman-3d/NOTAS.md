# NOTAS — decisiones tomadas

El encargo pedía no hacer preguntas. Cuando algo no estaba claro, tomé la decisión más razonable y la dejo anotada aquí.

## Referencias y estilo
- **Referencias de animación:** con el encargo solo llegó el audio, ningún vídeo ni imagen de referencia. Por eso el estilo sale de tus indicaciones:
  - todo en planos 3D;
  - un personaje único, a color, en un mundo de bloques tipo Minecraft;
  - pantalla limpia, sin nada escrito en los bordes;
  - edición «de profesional», con textos y gráficos solo donde ayudan.
- **Planos:** todo es 3D real (three.js dentro de Remotion), sin ilustraciones planas. Hay:
  - primerísimos planos de los ojos;
  - planos por encima del hombro y contraplanos;
  - grúa y plano general con la luna;
  - contrapicados del enderman;
  - travelling lateral durante la persecución;
  - un zoom rápido a los ojos en «ojos morados»;
  - sacudidas de cámara en los sustos, el chillido y el chapuzón.
- **Montaje:**
  - Una escena por frase del guion, 19 en total, en el mismo orden.
  - Las frases muy cortas («Era de noche.», «Pico la miró.», «Corrió.») son cortes rápidos que dan ritmo.
  - El gancho abre con los ojos en la oscuridad y, tras la pausa de la voz, enseña un adelanto de la persecución.
- **Pantalla limpia:**
  - Como mucho, un texto a la vez, siempre en la zona superior central.
  - Nada en los bordes: ni nombres de plano, ni marcas de canal, ni subtítulos continuos.
  - Los textos solo subrayan ideas clave de la voz: NUNCA LO MIRES A LOS OJOS, PRESA, OJOS MORADOS, ¡JUSTO DETRÁS!, ¡MÁS CERCA!, EL AGUA LE HACE DAÑO, BUSCA AGUA, ¿SIN PELIGRO?, CALABAZA TALLADA, ¿TÚ LO HABRÍAS MIRADO?, DÍMELO, Y RECUERDA… y el botón ¡SÍGUEME!
- **Gráficos** (todos anclados a la escena 3D, no flotando en los bordes):
  - **Reloj «0,5 s»:** se llena con «medio segundo»; al completarse, al enderman se le encienden los ojos.
  - **Diana:** se cierra sobre Pico en «presa».
  - **Regla de altura «CASI 3 BLOQUES»:** junto al enderman, en «altísima».
  - **Línea de la mirada:** puntos morados de los ojos de Pico a los del enderman en «Pico la miró». En la escena de la calabaza la línea es verde, con un check: ya puede mirarlo sin peligro.
  - **Viñeta morada de peligro:** se intensifica cuando el enderman está cerca.
  - **Destellos:** morados en los teletransportes y rojo cuando el agua le hace daño.
- **Nicho «Historia»:** lo apliqué como relato con estructura de cuento corto:
  1. gancho;
  2. planteamiento (Pico, de noche, sin saber nada);
  3. nudo (la mirada, el susto y la persecución);
  4. desenlace (el río);
  5. moraleja práctica (agua y calabaza);
  6. pregunta final.

  El campo `nicho` de `data/guion.json` dice «Historia», como pediste.
- **Bucle:** el vídeo termina en «Y recuerda…» con la cámara acercándose a los ojos del enderman. Acaba en el mismo encuadre con el que empieza «Nunca lo mires a los ojos», así que al repetirse enlaza sin corte.
  - Por eso no hay fundido a negro al final.
  - La música termina con el mismo dron con el que empieza.

## Paleta (data/guion.json → config.colores)
| Uso | Color | Por qué |
|---|---|---|
| fondo | `#0B0817` | Negro violáceo de la noche. Color base de las viñetas y del fondo de los textos. |
| principal | `#C77DFF` | Morado de los ojos del enderman. Titulares del peligro, la línea de la mirada y las partículas de teletransporte. |
| acento | `#FF9F1C` | Naranja calabaza, que también es la solución del vídeo. Palabras clave (PRESA, DAÑO, CALABAZA), el reloj lleno, la regla y el botón de seguir. |
| texto | `#F4F0FF` | Blanco con un toque lila para el resto del texto. |

## Guion
- Se usó tu versión final palabra por palabra. La única corrección es «pico» → «Pico» con mayúscula, porque es el nombre del personaje.
- «Medio segundo» se mantiene tal cual. En el juego el enderman reacciona incluso antes (alrededor de un cuarto de segundo), así que la frase no es incorrecta: medio segundo le basta de sobra.
- Datos que se muestran y que coinciden con el juego:
  - el enderman mide 2,9 bloques («casi 3 bloques»);
  - se enfada si lo miras a la cara, tiembla y abre la boca;
  - se teletransporta;
  - el agua le hace daño;
  - una calabaza tallada en la cabeza permite mirarlo sin que se enfade.

## Personajes y mundo (originales)
- **Pico:** el minero del canal, para que el personaje sea reconocible de un vídeo a otro.
  - Casco turquesa con una lámpara que ilumina de verdad el escenario nocturno, barba, chaleco naranja con bandas reflectantes y peto vaquero.
  - Mueve la boca con la voz (`public/timing/boca.json`, calculado del audio) y parpadea.
  - Poses para este vídeo: pasear, mirar, mirar alrededor, susto, correr, correr mirando atrás, tirarse de cabeza, nadar, pensar y saludar.
  - En el desenlace lleva la calabaza tallada: cae girando y se le encaja en la cabeza, y la lámpara del casco se apaga.
- **El enderman:** construido bloque a bloque con colores y texturas propios. No usa ningún recurso del juego.
  - Casi tres bloques de alto, con piernas y brazos larguísimos y la piel casi negra, con un toque morado para que se lea sobre la noche.
  - Ojos morados que brillan y dan una luz morada débil a su alrededor.
  - Animaciones:
    - **temblar:** vibra con la cámara;
    - **abrir la boca:** el cráneo se separa de la mandíbula y se ve el interior brillante;
    - **teletransportarse:** se estira, se vuelve luz y estalla en partículas moradas;
    - **andar y correr;**
    - **dolor:** se pone rojo y retrocede.
- **El mundo:** todas las texturas son pixel art original dibujado por código.
  - Bosque nocturno con un camino de tierra y hierba alta.
  - Un río con agua animada y orillas de arena y grava.
  - Una pequeña loma con la casa de Pico (ventanas encendidas y un farol) y un huerto de calabazas.
  - El cielo tiene luna cuadrada con halo y estrellas que titilan.
  - La luz es «de bloques»: luna, ventanas, farol, la lámpara de Pico y los ojos del enderman, que se apaga con la distancia.

## Audio
- **Narración:** tu MP3 se copió a `public/audio/narracion.mp3`, con nombre sin espacios ni acentos.
  - Está normalizado a −17 LUFS integrados, con pico de −1,7 dBFS, en dos pasadas de loudnorm.
  - Dura 42,136 s, así que cada composición tiene 1265 fotogramas a 30 fps.
  - El audio no tenía silencio al principio, así que no se recortó.
- **Música de fondo** (`public/audio/musica.mp3`), original y sintetizada para el vídeo. Sigue la historia por secciones:

  | Tramo | Música |
  |---|---|
  | Gancho (0–7,5 s) | Dron grave en mi menor con notas de cristal. |
  | «Y Pico no lo sabía» (7,5–9,3 s) | Caja de música inocente. |
  | Noche y la figura (9,3–15,0 s) | Grillos y un colchón suave; a partir de 11,6 s, un latido. |
  | «Pico la miró» (15,0–16,0 s) | Tono que sube, de tensión. |
  | Tiembla y desaparece (16,0–19,6 s) | Racimo disonante con trémolo. |
  | Se da la vuelta (19,6–20,9 s) | Solo el latido. |
  | «Justo detrás» (20,9 s) | Golpe. |
  | Persecución (22,5–28,9 s) | Percusión a 160 pulsaciones por minuto con un silbido que sube. |
  | El río y el agua (29,2–34,3 s) | Colchón tranquilo, de alivio. |
  | La calabaza (34,3–38,2 s) | Pizzicato juguetón. |
  | Cierre (38,2 s–final) | Vuelve el dron del principio con las notas de cristal y sube hacia el bucle. |

  Cuando habla la voz, la música baja automáticamente (ducking).
- **Efectos** (`public/audio/efectos/`), también originales y sintetizados (15): teletransporte, chillido, temblor, latido, golpe, susto, chapuzón, daño, paso, carrera, brillo, pop, acierto, viento y zumbido.

## Tiempos (public/timing/guion.json)
- **Cómo se calculan** (`npm run timing`):
  1. ffprobe mide la duración exacta.
  2. `silencedetect` (−35 dB, 0,25 s) encuentra las pausas de la voz.
  3. Una programación dinámica elige, en orden, las pausas que mejor encajan con el reparto proporcional al número de palabras.
  4. Si faltaran pausas, el reparto sería proporcional a las palabras.
- **Tramos:** se encontraron 21 pausas y las 19 escenas encajan en ellas (método «silencios»). Los tramos son contiguos, el primero empieza en 0 y el último acaba exactamente en el final del audio (42,136 s).

| Escena | Animación | Frase | Tramo (s) |
|---|---|---|---|
| e01 | NuncaLoMires | Nunca lo mires a los ojos, si no quieres que te pase como a Pico. | 0,00 – 3,61 |
| e02 | MedioSegundo | A este mob le basta con medio segundo para elegirte como presa. | 3,61 – 7,47 |
| e03 | PicoNoLoSabia | Y Pico no lo sabía. | 7,47 – 9,28 |
| e04 | EraDeNoche | Era de noche. | 9,28 – 10,29 |
| e05 | FiguraEntreArboles | Entre los árboles, una figura negra, altísima, de ojos morados. | 10,29 – 14,96 |
| e06 | PicoLaMiro | Pico la miró. | 14,96 – 15,98 |
| e07 | TemblaYDesaparece | El enderman tembló, abrió la boca… y desapareció. | 15,98 – 19,64 |
| e08 | SeDaLaVuelta | Pico se dio la vuelta. | 19,64 – 20,93 |
| e09 | JustoDetras | Lo tenía justo detrás. | 20,93 – 22,53 |
| e10 | Corrio | Corrió. | 22,53 – 23,19 |
| e11 | Teletransportes | Pero el enderman se teletransportaba una y otra vez, cada vez más cerca. | 23,19 – 27,41 |
| e12 | SaltaAlRio | Pico vio un río y saltó. | 27,41 – 29,22 |
| e13 | AguaLeHaceDano | El enderman no lo siguió: el agua le hace daño. | 29,22 – 32,25 |
| e14 | BuscaAgua | Si ya lo has mirado, busca agua. | 32,25 – 34,31 |
| e15 | SinPeligro | ¿Y para mirarlo sin peligro? | 34,31 – 36,02 |
| e16 | CalabazaTallada | Una calabaza tallada en la cabeza. | 36,02 – 38,22 |
| e17 | TuLoHabriasMirado | ¿Tú lo habrías mirado? | 38,22 – 39,41 |
| e18 | DimeloYSigueme | Dímelo en comentarios y sígueme. | 39,41 – 41,21 |
| e19 | YRecuerda | Y recuerda… | 41,21 – 42,14 |

- **Sincronía con palabras:** dentro de cada escena, las acciones caen en palabras concretas de la voz, medidas con el nivel de la voz y las pausas internas.
  - «a los ojos» → primerísimo plano de los ojos y titular.
  - «medio segundo» → el reloj se llena y se encienden los ojos.
  - «presa» → la diana se cierra sobre Pico.
  - «una figura negra» → latidos.
  - «altísima» → regla de altura.
  - «de ojos morados» → zoom a los ojos.
  - «Pico la miró» → la línea de la mirada.
  - «tembló» → temblor.
  - «abrió la boca» → chillido.
  - «desapareció» → estallido morado.
  - «se dio la vuelta» → el enderman aparece detrás de Pico, y luego Pico se gira.
  - «detrás» → titular.
  - «se teletransportaba una y otra vez, cada vez más cerca» → seis teletransportes, cada uno más cerca.
  - «y saltó» → zambullida y chapuzón.
  - «le hace daño» → se pone rojo y huye.
  - «busca agua» → titular y check.
  - «calabaza tallada» → cae la calabaza.
  - «sígueme» → botón.

  Los fotogramas exactos están comentados en `src/Animaciones.tsx`.
- **Si cambias la voz,** ejecuta `npm run timing`. Los tramos se recalculan solos, pero los fotogramas de sincronía de cada escena hay que revisarlos a mano.

## Formatos
- **Horizontal 1920×1080 y Vertical 1080×1920**, ambos a 30 fps. La duración se toma de `public/timing/guion.json`.
- **En vertical,** la misma escena se reencuadra sola para que no se corte nada importante:
  - la cámara se aleja (`kV`) o abre el ángulo (`fovV`);
  - muchas escenas miran a otro punto (`miraV`) para que entren Pico y el enderman a la vez, o para que el botón final no tape a Pico;
  - la imagen baja un poco para dejar sitio al titular, que tiene su propia zona, más alta y estrecha.
- **Cerca de la orilla,** alejar la cámara la metería en la loma. En ese plano se usa `kV` 1 con un ángulo más abierto.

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
- Se revisaron fotogramas de todas las escenas en horizontal y en vertical:
  - que ningún árbol ni bloque tape la cámara;
  - que Pico no tape al enderman cuando los dos tienen que verse;
  - que los textos no toquen los bordes ni tapen la cara de los personajes;
  - que el enderman se lea sobre la noche;
  - que el botón final no tape a Pico.
- Se hicieron los dos renders completos y se comprobaron:
  - duración de 42,2 s (1265 fotogramas) en los dos formatos;
  - mezcla final a −16 LUFS con pico de −2 dBFS, sin saturar en los golpes ni en el chapuzón.
