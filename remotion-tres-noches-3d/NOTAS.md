# NOTAS — decisiones tomadas

El encargo pedía no hacer preguntas. Cuando algo no estaba claro, tomé la decisión más razonable y la dejo anotada aquí.

## Referencias y estilo
- **Referencias de animación:** con el encargo solo llegó el audio, ningún vídeo ni imagen de referencia. Por eso el estilo sale de tus indicaciones:
  - todo en planos 3D;
  - un personaje único, a color, en un mundo de bloques tipo Minecraft;
  - pantalla limpia, sin nada escrito en los bordes;
  - edición «de profesional», con textos y gráficos solo donde ayudan.
- **Planos:** todo es 3D real (three.js dentro de Remotion), sin ilustraciones planas. Hay:
  - una luna enorme con una silueta que la cruza y abre unos ojos verdes (el gancho, y también el final del bucle);
  - un phantom que se lanza en picado contra la cámara;
  - un plano de cada lugar de trabajo de Pico: la mina, el campo de trigo y la casa nueva en obras;
  - el interior de la mina a la luz de las antorchas;
  - panorámica desde la nuca de Pico hacia el cielo y plano cenital que gira con las sombras pasando entre la cámara y Pico;
  - una sombra que pasa junto a la cámara y, al entrar en la luz, se descubre como phantom;
  - cámara que persigue a un phantom en pleno picado, y planos bajos en los golpes, con sacudida;
  - travelling lateral sobre el trigo mientras Pico huye;
  - plano por encima del hombro de Pico hacia el gato y plano bajo y lateral con el gato en primer término cuando bufa;
  - cámara rápida de la noche al amanecer y de tres días y tres noches sobre todo el mundo;
  - plano cenital de la habitación, con Pico durmiendo y su gato en la alfombra.
- **Montaje:**
  - Una escena por frase del guion, 21 en total, en el mismo orden.
  - Las frases cortas («La segunda noche, tampoco.», «Uno bajó en picado y le golpeó.», «Luego otro. Y otro más.») son cortes rápidos que dan ritmo; en los golpes hay sacudida de cámara y un destello rojo suave.
  - El gancho termina con el phantom llegando a la cámara y un destello verde en «a por ti».
- **Pantalla limpia:**
  - Como mucho, un titular a la vez, siempre en la zona superior central. Si una línea es larga, la letra se reduce sola para no acercarse a los bordes.
  - Nada en los bordes: ni nombres de plano, ni marcas de canal, ni subtítulos continuos. Las etiquetas que señalan algo del mundo se recolocan solas para no salirse de los márgenes.
  - Los titulares solo subrayan ideas clave de la voz: ¿SABÍAS QUE…?, SOLO SI NO DUERMES, BAJA DEL CIELO, ¡A POR TI!, MUCHO TRABAJO, 1ª NOCHE, 2ª NOCHE, TAMPOCO, 3ª NOCHE, PHANTOMS, NO SE CANSAN, POR FIN, ARDEN CON EL SOL, 3 DÍAS SIN DORMIR, ¡APARECEN!, CUENTA A CERO, ¿CUÁNTAS NOCHES AGUANTAS TÚ?, DÍMELO, Y ESTA NOCHE… y RECUERDA…
- **Gráficos** (pixel art dibujado por código; los que señalan algo del mundo 3D van anclados a él y se mueven con la cámara):
  - **Contador de tres lunas:** se enciende una por noche sin dormir; en la tercera se vuelven verdes y tiemblan (alerta). En «la cuenta a cero» se apagan una a una.
  - **Etiquetas de lugar:** LA MINA, LOS CULTIVOS y LA CASA NUEVA, sobre cada sitio.
  - **Bocadillo de pensamiento** «MAÑANA…» sobre Pico.
  - **Señales** (punto, línea y etiqueta) que apuntan al ala y a los ojos del phantom (ALAS GRISES, OJOS VERDES), a la membrana y a los élitros.
  - **Ondas:** verdes en el chillido, naranjas cuando el gato bufa.
  - **Corazones** sobre la cabeza de Pico: pierde uno en cada golpe.
  - **Zetas** sobre la cama cuando Pico duerme.
  - **Rayos de sol** que salen del sol en el amanecer.
  - **Barra de durabilidad** de los élitros, que pasa de rojo a verde cuando la membrana los repara.
  - **Botón ¡SÍGUEME!** en el cierre.
  - **Viñeta verde de peligro** que se intensifica cuando los phantoms están cerca, y destellos (verde, rojo y naranja) en los golpes de efecto.
- **Nicho «Tecnología»:** el guion es un relato de Minecraft, así que el nicho lo apliqué a la forma y no al tema:
  - una paleta de neón sobre azul noche, como la de una pantalla;
  - gráficos de interfaz (contador, señales, barra de durabilidad, botón);
  - y un cierre con «datos del juego» explicados como mecánicas (contador de noches, cuenta a cero, reparar objetos).

  El campo `nicho` de `data/guion.json` dice «Tecnología», como pediste.
- **Bucle:** el vídeo termina en «Y esta noche, antes de jugar, recuerda…» con la cámara saliendo de la ventana de Pico, subiendo y mirando al cielo, donde la silueta cruza la luna enorme. Es exactamente el encuadre con el que empieza el vídeo, y la silueta sigue el mismo recorrido sin salto, así que al repetirse se lee como «…recuerda: ¿sabías que hay un monstruo…?» y enlaza sin corte.
  - Por eso no hay fundido a negro al final.
  - La música termina con la misma nana con la que empieza.

## Paleta (data/guion.json → config.colores)
| Uso | Color | Por qué |
|---|---|---|
| fondo | `#0B1026` | Azul noche muy oscuro, como el cielo de las tres noches. Fondo de las viñetas, de los titulares y de la barra de durabilidad. |
| principal | `#5CF2B0` | Verde menta de neón: el color de los ojos de los phantoms y de una pantalla encendida. Titulares del peligro (SOLO SI NO DUERMES, ¡A POR TI!, PHANTOMS, ¡APARECEN!), las lunas en alerta y la viñeta. |
| acento | `#FF8A3D` | Naranja cálido del farol, del sol y del fuego: lo que salva a Pico. Etiquetas de lugar, palabras clave, rayos, ondas del gato y el botón de seguir. |
| texto | `#F5F7FF` | Blanco frío, como la luz de la luna, para el resto del texto. |

## Guion
- Se usó tu texto palabra por palabra, una escena por frase, con una sola corrección: la primera frase se escribe «¿Sabías que hay un monstruo en Minecraft que solo aparece si no duermes?», con tilde y signos de interrogación, porque es una pregunta. La voz no cambia.
- Datos del juego que aparecen en la historia, según lo que se sabe del juego (no se han vuelto a comprobar en una fuente durante este encargo):
  - los phantoms aparecen de noche cuando el jugador lleva tres o más días sin dormir;
  - dormir en una cama pone ese contador a cero;
  - atacan bajando en picado;
  - tienen alas grises y ojos verdes que brillan;
  - huyen de los gatos;
  - arden con la luz del sol;
  - al derrotarlos sueltan membranas, que sirven para reparar los élitros.
- **Simplificación:** en el juego, la membrana repara los élitros en un yunque. En pantalla se muestra como la membrana volando hasta los élitros y la barra de durabilidad llenándose, sin el yunque, para no cargar el plano. La voz no dice cómo se repara, así que no contradice al juego.

## Personajes y mundo (originales)
- **Pico:** el minero del canal, para que el personaje sea reconocible de un vídeo a otro.
  - Casco turquesa con una lámpara que ilumina de verdad el escenario nocturno, barba, chaleco naranja con bandas reflectantes y peto vaquero.
  - Mueve la boca con la voz (`public/timing/boca.json`, calculado del audio) y parpadea.
  - Herramientas y objetos propios para esta historia: azada, pico, bloque de tablones, espada, membrana y élitros (sprites originales).
  - Caras: cansado (con ojeras), bostezo, susto, dormido y contento. Poses: colocar un bloque, cavar, picar piedra, bostezar, mirar al cielo, recibir un golpe, correr, pensar, rascarse la cabeza, saludar y tumbarse en la cama.
- **Los phantoms:** construidos bloque a bloque con colores y texturas propios. No usan ningún recurso del juego.
  - Cuerpo plano y alargado azul pizarra, alas de membrana en dos tramos que baten y una cola que ondula.
  - Ojos verdes que brillan y dan una luz verde débil a su alrededor.
  - De lejos, contra la luna, se ven como siluetas negras; al acercarse a la luz se descubre su color.
  - Al recibir un golpe se tiñen de rojo; al derrotarlos desaparecen en una nube blanca; con el sol se vuelven fuego, sueltan llamas y humo y acaban en ceniza.
- **El gato de Pico:** naranja atigrado, con el pecho y las patas blancas y ojos amarillos. Puede estar sentado, andando, acurrucado (dormido) o erizado (bufando).
- **El mundo:** todas las texturas son pixel art original dibujado por código. Para esta historia se construyeron los tres «trabajos» de Pico:
  - **La mina:** una boca en la ladera de una colina, con postes y vigas de madera, raíles, antorchas, faroles en la entrada y menas de hierro y carbón.
  - **Los cultivos:** un campo de tierra arada con trigo maduro y trigo verde, un canal de agua en medio, borde de troncos y un farol.
  - **La casa nueva:** una casa de tablones claros con esquinas de tronco y base de piedra que crece capa a capa; al lado, un montón de material, un cofre, una mesa de trabajo y un farol.
  - **Su casa:** suelo de tablones, ventanas, cama, alfombra, mesa con farol, cofre y una puerta que se abre y se cierra.
  - Caminos de tierra entre los tres sitios, hierba alta, flores, árboles y colinas alrededor.
  - Un cielo que cambia con la hora: noche estrellada con luna cuadrada (enorme en el gancho y en el final), amanecer naranja por el este y día azul con sol cuadrado.
  - La luz es «de bloques»: el cielo, los faroles, las antorchas, la lámpara de Pico, los ojos de los phantoms y su fuego, que se apaga con la distancia.

## Audio
- **Narración:** tu MP3 se copió a `public/audio/narracion.mp3`, con nombre sin espacios ni acentos.
  - Llegó muy bajo (−25,3 LUFS integrados, pico real de −3,8 dBTP), así que se subió a −17 LUFS con pico de −1,6 dBFS para que se oiga bien en el móvil. No se recortó ni se aceleró: dura lo mismo.
  - Dura 63,269 s, así que cada composición tiene 1899 fotogramas a 30 fps.
- **Música de fondo** (`public/audio/musica.mp3`), original y sintetizada para el vídeo. Sigue la historia por secciones:

  | Tramo | Música |
  |---|---|
  | «¿Sabías que…?» (0–4,0 s) | Nana en re menor en cajita de música, con un dron grave; golpe cuando se abren los ojos y una nota triste sobre la cama vacía. |
  | «Y cuando llega… baja del cielo» (4,0–7,3 s) | Silbido que sube y golpe cuando el phantom llega a la cámara. |
  | «Pico tenía mucho trabajo…» (7,3–12,1 s) | Pizzicato juguetón en re mayor. |
  | Las noches sin dormir (12,1–17,5 s) | Colchón cansado y un tic-tac de reloj que se va acelerando. |
  | El chillido (17,5–20,8 s) | Trémolo disonante que crece. |
  | Las sombras y los phantoms (20,8–27,7 s) | Arpegio que da vueltas sin terminar nunca, como ellos, sobre un dron; golpe en «phantoms». |
  | Picado, golpes y huida (27,7–35,6 s) | Tambores a 168 pulsaciones por minuto, con un golpe en cada impacto, hasta que aparece el gato. |
  | El gato y el bufido (35,6–39,7 s) | Acorde cálido; golpe en el bufido. |
  | «Por fin durmió» (39,7–43,4 s) | La nana, ahora en mayor. |
  | El amanecer (43,4–46,9 s) | Acorde de amanecer y golpe brillante en «ardieron». |
  | «Tres días sin dormir» (46,9–50,1 s) | Reloj que se acelera sobre un dron; golpe en «aparecen». |
  | «La cuenta a cero» (50,1–52,6 s) | Campanilla en «cero». |
  | Membranas, pregunta y «sígueme» (52,6–60,3 s) | Pizzicato; destello en «reparan». |
  | «Y esta noche…» (60,3 s–final) | Vuelve la nana del principio, en menor; la última nota enlaza con la primera del bucle. |

  Cuando habla la voz, la música baja automáticamente (ducking).
- **Efectos** (`public/audio/efectos/`), también originales y sintetizados (21): chillido, aleteo, picado, golpe, daño, fuego, maullido, bufido, puerta, bloque, bostezo, latido, viento, paso, carrera, brillo, pop, acierto, susto, zumbido y amanecer.

## Tiempos (public/timing/guion.json)
- **Cómo se calculan** (`npm run timing`):
  1. ffprobe mide la duración exacta.
  2. `silencedetect` (−35 dB, 0,2 s) encuentra las pausas de la voz.
  3. Una programación dinámica elige, en orden, las pausas que mejor encajan con el reparto proporcional al número de palabras.
  4. Si faltaran pausas, el reparto sería proporcional a las palabras.
- **Tramos:** se encontraron 35 pausas y las 21 escenas encajan en ellas (método «silencios»). Los tramos son contiguos, el primero empieza en 0 y el último acaba exactamente en el final del audio (63,269 s).

| Escena | Animación | Frase | Tramo (s) |
|---|---|---|---|
| e01 | SabiasQue | ¿Sabías que hay un monstruo en Minecraft que solo aparece si no duermes? | 0,00 – 4,02 |
| e02 | BajaDelCielo | Y cuando llega… baja del cielo a por ti. | 4,02 – 7,27 |
| e03 | MuchoTrabajo | Pico tenía mucho trabajo: la mina, los cultivos, la casa nueva. | 7,27 – 12,10 |
| e04 | PrimeraNoche | La primera noche no durmió. «Mañana», pensó. | 12,10 – 15,49 |
| e05 | SegundaNoche | La segunda noche, tampoco. | 15,49 – 17,51 |
| e06 | Chillido | La tercera noche oyó un chillido, muy arriba. | 17,51 – 20,79 |
| e07 | Sombras | Miró al cielo… y vio sombras dando vueltas. | 20,79 – 24,07 |
| e08 | EranPhantoms | Eran phantoms: alas grises y ojos verdes. | 24,07 – 27,69 |
| e09 | EnPicado | Uno bajó en picado y le golpeó. | 27,69 – 29,56 |
| e10 | OtroYOtro | Luego otro. Y otro más. | 29,56 – 31,39 |
| e11 | CorreACasa | Pico corrió hacia su casa, pero los phantoms no se cansan. | 31,39 – 34,76 |
| e12 | ElGato | Entonces vio a su gato en la puerta. | 34,76 – 36,90 |
| e13 | SeAlejan | Los phantoms dieron la vuelta… y se alejaron. | 36,90 – 39,70 |
| e14 | PorFinDurmio | Pico entró, se metió en la cama… y por fin durmió. | 39,70 – 43,38 |
| e15 | Amanecer | Al amanecer, los phantoms que quedaban ardieron con el sol. | 43,38 – 46,91 |
| e16 | TresDias | Porque si pasas tres días sin dormir, aparecen. | 46,91 – 50,12 |
| e17 | CuentaACero | Dormir en una cama pone la cuenta a cero. | 50,12 – 52,55 |
| e18 | Membranas | Y si los derrotas, sueltan membranas, que reparan tus élitros. | 52,55 – 56,33 |
| e19 | CuantasNoches | ¿Tú cuántas noches aguantas sin dormir? | 56,33 – 58,46 |
| e20 | DimeloSigueme | Dímelo en comentarios y sígueme. | 58,46 – 60,32 |
| e21 | AntesDeJugar | Y esta noche, antes de jugar, recuerda… | 60,32 – 63,27 |

- **Sincronía con palabras:** dentro de cada escena, las acciones caen en palabras concretas de la voz, medidas con el nivel de la voz y las pausas internas.
  - «monstruo» → se abren los ojos verdes de la silueta; «si no duermes» → corte a la cama vacía y titular.
  - «baja del cielo» → el phantom se lanza; «a por ti» → llega a la cámara.
  - «la mina», «los cultivos», «la casa nueva» → un plano de cada sitio con su etiqueta.
  - «la primera noche» → primera luna; «Mañana» → bocadillo.
  - «tampoco» → bostezo y titular.
  - «la tercera noche» → la tercera luna se pone verde; «chillido» → ondas, susto y sacudida; «muy arriba» → la cámara sube al cielo.
  - «sombras dando vueltas» → plano cenital que gira.
  - «phantoms» → titular; «alas grises» y «ojos verdes» → señales sobre el ala y los ojos.
  - «le golpeó», «Luego otro», «Y otro más» → golpes, destello rojo y un corazón menos cada vez.
  - «no se cansan» → titular, con los phantoms bajando una y otra vez.
  - «su gato» → corte al gato en la puerta, que maúlla.
  - «dieron la vuelta» → el gato bufa (ondas) y los phantoms se van.
  - «por fin durmió» → titular y zetas.
  - «ardieron con el sol» → rayos, titular y los phantoms en llamas hasta la ceniza.
  - «tres días» → cámara rápida con las tres lunas; «aparecen» → titular y phantoms sobre Pico.
  - «a cero» → las lunas se apagan una a una.
  - «si los derrotas» → espadazos y nube; «membranas» → señal; «reparan tus élitros» → la barra se llena.
  - «sígueme» → botón.
  - «recuerda…» → la silueta vuelve a cruzar la luna, como al principio.

  Los fotogramas exactos están comentados en `src/Animaciones.tsx`.
- **Si cambias la voz,** ejecuta `npm run timing`. Los tramos se recalculan solos, pero los fotogramas de sincronía de cada escena hay que revisarlos a mano.

## Formatos
- **Horizontal 1920×1080 y Vertical 1080×1920**, ambos a 30 fps. La duración se toma de `public/timing/guion.json`.
- **En vertical,** la misma escena se reencuadra sola para que no se corte nada importante:
  - la cámara se aleja (`kV`) o abre el ángulo (`fovV`);
  - varias escenas miran a otro punto (`miraV`) o tienen su propia posición de cámara, por ejemplo la mina, el gato en la puerta y los élitros, para que el sujeto quede en el centro y ninguna pared tape el plano;
  - la imagen baja un poco para dejar sitio al titular, que tiene su propia zona, más alta y estrecha;
  - las señales y etiquetas se recolocan para no salirse de los márgenes.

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
  - que ninguna pared, poste, árbol o montón de material tape la cámara;
  - que se vea la cara de Pico en los momentos clave (bostezo, susto, golpes, gato, cama);
  - que los textos, señales y la barra no toquen los bordes ni tapen a los personajes;
  - que la silueta y los ojos se lean bien contra la luna enorme;
  - que el último fotograma enlace con el primero.
- Se hicieron los dos renders completos (con `--gl=swangle`) y se comprobaron fotograma a fotograma:
  - 1899 fotogramas a 30 fps (63,3 s) en los dos formatos;
  - mezcla final a −15,9 LUFS con pico real de −1,2 dBFS, sin saturar en los golpes ni en el fuego;
  - el bucle: el último fotograma y el primero tienen el mismo encuadre de la luna y la silueta.
- Tras esa revisión se mejoraron cuatro planos, comprobados después con fotogramas sueltos en los dos formatos:
  - el gato que bufa (escena 13): ahora se ve de lado y en primer término, y los phantoms se alejan por el cielo;
  - la cuenta a cero (escena 17): las lunas ya no tapan a Pico;
  - en vertical, el segundo golpe (escena 10): la cámara ya no queda dentro del trigo;
  - en vertical, las etiquetas del phantom (escena 8): «ALAS GRISES» va debajo del ala para no pisar a «OJOS VERDES».
