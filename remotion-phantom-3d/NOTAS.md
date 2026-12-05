# NOTAS — decisiones tomadas

El encargo pedía no hacer preguntas. Cuando algo no estaba claro, tomé la decisión más razonable y la dejo anotada aquí.

## Referencias y estilo
- **Referencias de animación:** con el encargo solo llegó el audio, ningún vídeo ni imagen de referencia. Por eso el estilo sale de tus indicaciones:
  - todo en planos 3D;
  - un personaje único, a color, en un mundo de bloques tipo Minecraft;
  - pantalla limpia, sin nada escrito en los bordes;
  - edición «de profesional», con textos y gráficos solo donde ayudan.
- **Planos:** todo es 3D real (three.js dentro de Remotion), sin ilustraciones planas. Hay:
  - contrapicados al cielo estrellado y un phantom que se lanza contra la cámara;
  - cámara rápida (pasan tres días y tres noches mientras crece la torre);
  - panorámica desde la cabeza de Pico hacia el cielo y plano cenital con los phantoms dando vueltas;
  - cámara que persigue a un phantom en pleno picado;
  - planos de perfil en los golpes, con sacudida de cámara;
  - interior de la casa con la luz del amanecer entrando por la ventana;
  - plano a dos de Pico y el gato.
- **Montaje:**
  - Una escena por frase del guion, 20 en total, en el mismo orden.
  - Las frases muy cortas («Duerme.», «Uno le golpeó.», «Luego otro.») son cortes rápidos que dan ritmo.
  - El gancho («Si no, algo mortal bajará del cielo a por ti») termina con el phantom llegando a la cámara y un destello verde.
- **Pantalla limpia:**
  - Como mucho, un texto a la vez, siempre en la zona superior central. Si una línea es larga, la letra se reduce sola para no acercarse a los bordes.
  - Nada en los bordes: ni nombres de plano, ni marcas de canal, ni subtítulos continuos.
  - Los textos solo subrayan ideas clave de la voz: DUERME, UNA VEZ, CADA 3 NOCHES, ALGO MORTAL, 3 NOCHES, OJOS VERDES, PHANTOMS, BAJO TECHO, ¡ARDIERON!, TEN UN GATO, LE TIENEN MIEDO, ¿CUÁNTAS NOCHES AGUANTAS TÚ?, DÍMELO, Y ESTA NOCHE…, HAZME CASO y el botón ¡SÍGUEME!
- **Gráficos** (pixel art dibujado por código, anclados a la escena cuando señalan algo del mundo 3D):
  - **Tres lunas** que se encienden una a una: «cada tres noches» y la cámara rápida de la torre.
  - **«CAMA» tachado** sobre la cama vacía: «sin pisar la cama».
  - **Ondas** que bajan del cielo en el chillido; ondas naranjas cuando el gato bufa.
  - **Corazones** sobre la cabeza de Pico: pierde uno en cada golpe.
  - **Bombilla** sobre Pico en «un truco».
  - **Rayos de sol** que salen del sol en el amanecer.
  - **Zetas** sobre Pico cuando duerme.
  - **Viñeta verde de peligro:** se intensifica cuando los phantoms están cerca.
  - **Destellos:** verde cuando el phantom llega a la cámara, rojo en los golpes y naranja con el sol.
- **Nicho «Historia»:** lo apliqué como relato con estructura de cuento corto:
  1. gancho (la advertencia);
  2. planteamiento (Pico, tres noches sin dormir);
  3. nudo (el chillido, los phantoms, los golpes y la huida);
  4. desenlace (el amanecer los quema);
  5. moraleja práctica (duerme; y ten un gato);
  6. pregunta final.

  El campo `nicho` de `data/guion.json` dice «Historia», como pediste.
- **Bucle:** el vídeo termina en «Y esta noche, hazme caso…» con Pico metiéndose en la cama y el gato acurrucándose a sus pies. La cámara acaba en el mismo encuadre con el que empieza «Duerme», así que al repetirse se lee como «Y esta noche, hazme caso… duerme» y enlaza sin corte.
  - Por eso no hay fundido a negro al final.
  - La música termina con la misma nana con la que empieza.

## Paleta (data/guion.json → config.colores)
| Uso | Color | Por qué |
|---|---|---|
| fondo | `#070C1C` | Azul noche muy oscuro. Color base de las viñetas y del fondo de los textos. |
| principal | `#8CFF6B` | Verde de los ojos de los phantoms. Titulares del peligro (ALGO MORTAL, OJOS VERDES, PHANTOMS), la viñeta y las ondas del chillido. |
| acento | `#FFB238` | Naranja del sol y del fuego, que también es la solución de la historia. Palabras clave (DUERME, ¡ARDIERON!, GATO), los rayos y el botón de seguir. |
| texto | `#F2F6FF` | Blanco frío, como la luz de la luna, para el resto del texto. |

## Guion
- Se usó tu texto palabra por palabra, una escena por frase.
- Datos del juego que aparecen en la historia, según lo que se sabe del juego (no se han vuelto a comprobar en una fuente durante este encargo):
  - los phantoms aparecen de noche cuando el jugador lleva tres o más noches sin dormir;
  - atacan bajando en picado;
  - arden con la luz del sol;
  - tienen ojos verdes que brillan;
  - huyen de los gatos.

## Personajes y mundo (originales)
- **Pico:** el minero del canal, para que el personaje sea reconocible de un vídeo a otro.
  - Casco turquesa con una lámpara que ilumina de verdad el escenario nocturno, barba, chaleco naranja con bandas reflectantes y peto vaquero.
  - Mueve la boca con la voz (`public/timing/boca.json`, calculado del audio) y parpadea.
  - Caras nuevas para esta historia: cansado (con ojeras), bostezo, susto, dormido y contento.
  - Poses: colocar un bloque, bostezar, mirar al cielo, susto, recibir un golpe, correr, correr mirando atrás, tener una idea, pensar, saludar y tumbarse en la cama.
- **Los phantoms:** construidos bloque a bloque con colores y texturas propios. No usan ningún recurso del juego.
  - Cuerpo plano y alargado azul pizarra con una cresta, alas de membrana en dos tramos que baten y una cola que ondula.
  - Ojos verdes que brillan y dan una luz verde débil a su alrededor.
  - Al salir el sol se vuelven fuego que parpadea, sueltan llamas y humo y acaban en ceniza.
- **El gato:** naranja atigrado, con el pecho y las patas blancas y ojos amarillos. Puede estar sentado, andando, acurrucado (dormido) o erizado (bufando).
- **El mundo:** todas las texturas son pixel art original dibujado por código.
  - La torre de piedra de Pico, que crece capa a capa, con un montón de ladrillos y una mesa de trabajo al lado.
  - Su casa: suelo de tablones, ventanas, cama, alfombra, mesa con farol, cofre y una puerta que se abre y se cierra.
  - Un camino de tierra, hierba alta, flores, árboles y colinas alrededor.
  - Un cielo que cambia con la hora: noche estrellada con luna cuadrada, amanecer naranja por el este y día azul con sol cuadrado.
  - La luz es «de bloques»: el cielo, los faroles, la lámpara de Pico, los ojos de los phantoms y su fuego, que se apaga con la distancia.

## Audio
- **Narración:** tu MP3 se copió tal cual a `public/audio/narracion.mp3`, con nombre sin espacios ni acentos.
  - No se tocó el volumen: ya viene a −19,5 LUFS integrados, con pico de −0,7 dBFS.
  - Dura 42,919 s, así que cada composición tiene 1288 fotogramas a 30 fps.
  - El audio no tenía silencio al principio, así que no se recortó.
- **Música de fondo** (`public/audio/musica.mp3`), original y sintetizada para el vídeo. Sigue la historia por secciones:

  | Tramo | Música |
  |---|---|
  | «Duerme. Aunque sea una vez cada tres noches.» (0–3,2 s) | Nana en cajita de música, en re mayor, con un colchón cálido. |
  | «Si no, algo mortal…» (3,2–6,5 s) | La nana se corta: dron grave en re menor, golpe en «mortal» y silbido que sube hasta que el phantom llega a la cámara. |
  | Las noches sin dormir (6,5–11,7 s) | Colchón cansado; en la cámara rápida, un tic-tac que se acelera; una nota triste sobre la cama vacía. |
  | El chillido (13,0–14,3 s) | Trémolo disonante que crece. |
  | Los ojos verdes (14,3–19,2 s) | Arpegio en re menor que da vueltas sin terminar nunca, como ellos; golpe en «phantoms». |
  | Picado, golpes y huida (19,2–24,1 s) | Tambores a 168 pulsaciones por minuto, un golpe en cada impacto y un silbido que sube hasta el portazo. |
  | Escondido (24,1–26,5 s) | Latido sordo; poco a poco entra un acorde mayor, como la luz. |
  | El amanecer (26,5–29,8 s) | El acorde se abre; golpe brillante y cascada de cajita en «ardieron». |
  | «Si no quieres verlos, duerme» (29,8–32,0 s) | Calma y un trozo de la nana en «duerme». |
  | El truco del gato (32,0–40,8 s) | Pizzicato juguetón en re mayor. |
  | «Y esta noche, hazme caso…» (40,8 s–final) | Vuelve la nana del principio: enlaza en bucle. |

  Cuando habla la voz, la música baja automáticamente (ducking).
- **Efectos** (`public/audio/efectos/`), también originales y sintetizados (21): chillido, aleteo, picado, golpe, daño, fuego, maullido, bufido, puerta, bloque, bostezo, latido, viento, paso, carrera, brillo, pop, acierto, susto, zumbido y amanecer.

## Tiempos (public/timing/guion.json)
- **Cómo se calculan** (`npm run timing`):
  1. ffprobe mide la duración exacta.
  2. `silencedetect` (−35 dB, 0,2 s) encuentra las pausas de la voz.
  3. Una programación dinámica elige, en orden, las pausas que mejor encajan con el reparto proporcional al número de palabras.
  4. Si faltaran pausas, el reparto sería proporcional a las palabras.
- **Ajuste para esta voz:** con pausas mínimas de 0,25 s no se detectaba la pausa entre «Uno le golpeó.» y «Luego otro.», que dura justo 0,25 s. Se bajó a 0,2 s. También se rebajó la penalización por pausas internas, para que «Entonces» no se quedara en la escena anterior.
- **Tramos:** se encontraron 27 pausas y las 20 escenas encajan en ellas (método «silencios»). Los tramos son contiguos, el primero empieza en 0 y el último acaba exactamente en el final del audio (42,919 s).

| Escena | Animación | Frase | Tramo (s) |
|---|---|---|---|
| e01 | Duerme | Duerme. | 0,00 – 0,77 |
| e02 | CadaTresNoches | Aunque sea una vez cada tres noches. | 0,77 – 3,16 |
| e03 | AlgoMortal | Si no, algo mortal bajará del cielo a por ti. | 3,16 – 6,48 |
| e04 | PicoNoDurmio | Pico no durmió. | 6,48 – 8,03 |
| e05 | TresNochesTorre | Llevaba tres noches construyendo su torre, sin pisar la cama. | 8,03 – 11,72 |
| e06 | UnChillido | Entonces oyó un chillido allá arriba. | 11,72 – 14,34 |
| e07 | OjosVerdes | Miró al cielo: unos ojos verdes daban vueltas sobre él. | 14,34 – 17,83 |
| e08 | EranPhantoms | Eran phantoms. | 17,83 – 19,18 |
| e09 | EnPicado | Bajaron en picado. | 19,18 – 20,41 |
| e10 | UnoLeGolpeo | Uno le golpeó. | 20,41 – 21,40 |
| e11 | LuegoOtro | Luego otro. | 21,40 – 22,31 |
| e12 | BajoTecho | Pico corrió a su casa y se escondió bajo techo. | 22,31 – 24,80 |
| e13 | HastaElAmanecer | Aguantó hasta el amanecer. | 24,80 – 26,48 |
| e14 | Ardieron | Con el primer rayo de sol, los phantoms ardieron. | 26,48 – 29,77 |
| e15 | SiNoQuieresVerlos | Si no quieres verlos, duerme. | 29,77 – 31,98 |
| e16 | TenUnGato | Y si ya están ahí, un truco: ten un gato. | 31,98 – 34,59 |
| e17 | LeTienenMiedo | Los phantoms le tienen miedo. | 34,59 – 36,61 |
| e18 | CuantasNoches | ¿Cuántas noches aguantas tú sin dormir? | 36,61 – 38,91 |
| e19 | DimeloYSigueme | Dímelo en comentarios y sígueme. | 38,91 – 40,77 |
| e20 | HazmeCaso | Y esta noche, hazme caso… | 40,77 – 42,92 |

- **Sincronía con palabras:** dentro de cada escena, las acciones caen en palabras concretas de la voz, medidas con el nivel de la voz y las pausas internas.
  - «cada tres noches» → se encienden las tres lunas.
  - «algo» → se abren unos ojos verdes en el cielo; «mortal» → titular; «a por ti» → el phantom llega a la cámara.
  - «no durmió» → Pico coloca un bloque y bosteza.
  - «tres noches construyendo su torre» → cámara rápida; «sin pisar la cama» → la cama vacía, con «CAMA» tachado.
  - «chillido» → ondas, susto y sacudida; «allá arriba» → Pico mira al cielo.
  - «ojos verdes» → titular; «daban vueltas sobre él» → plano cenital.
  - «phantoms» → titular, con uno pasando junto a la cámara.
  - «golpeó» y «Luego otro» → golpes, destello rojo y un corazón menos cada vez.
  - «corrió a su casa» → huida; «se escondió» → se cierra la puerta; «bajo techo» → titular.
  - «amanecer» → la luz naranja entra por la ventana.
  - «primer rayo de sol» → rayos; «los phantoms» → empiezan a arder; «ardieron» → titular y ceniza.
  - «duerme» → Pico se duerme.
  - «un truco» → bombilla; «ten un gato» → aparece el gato y maúlla.
  - «miedo» → los phantoms huyen del gato, que bufa.
  - «sígueme» → botón.

  Los fotogramas exactos están comentados en `src/Animaciones.tsx`.
- **Si cambias la voz,** ejecuta `npm run timing`. Los tramos se recalculan solos, pero los fotogramas de sincronía de cada escena hay que revisarlos a mano.

## Formatos
- **Horizontal 1920×1080 y Vertical 1080×1920**, ambos a 30 fps. La duración se toma de `public/timing/guion.json`.
- **En vertical,** la misma escena se reencuadra sola para que no se corte nada importante:
  - la cámara se aleja (`kV`) o abre el ángulo (`fovV`);
  - varias escenas miran a otro punto (`miraV`): en el amanecer, para que entren a la vez la casa y el sol; en el cierre, para que el botón quede debajo de Pico y del gato;
  - la imagen baja un poco para dejar sitio al titular, que tiene su propia zona, más alta y estrecha.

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
  - que ninguna pared, puerta o árbol tape la cámara;
  - que se vea la cara de Pico en los momentos clave (bostezo, golpes, amanecer, cama);
  - que los textos no toquen los bordes ni tapen a los personajes ni a los phantoms;
  - que el sol y la casa entren a la vez en el amanecer vertical;
  - que el botón final no tape a Pico ni al gato.
- Se hicieron los dos renders completos (con `--gl=swangle`) y se comprobaron:
  - 1288 fotogramas a 30 fps (42,9 s) en los dos formatos;
  - mezcla final a −17,7 LUFS con pico de −2,6 dBFS, sin saturar en los golpes ni en el fuego.
