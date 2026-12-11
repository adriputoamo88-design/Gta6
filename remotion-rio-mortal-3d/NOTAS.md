# NOTAS — decisiones tomadas

El encargo pedía no hacer preguntas. Cuando algo no estaba claro, tomé la decisión más razonable y la dejo anotada aquí.

## Referencias y estilo
- **Referencias de animación:** con el encargo solo llegó el audio, ningún vídeo ni imagen de referencia. Por eso el estilo sale de tus indicaciones:
  - todo en planos 3D;
  - un personaje único, a color, en un mundo de bloques tipo Minecraft;
  - pantalla limpia, sin nada escrito en los bordes;
  - edición «de profesional», con textos y gráficos solo donde ayudan;
  - música de fondo que acompañe la historia.
- **Planos:** todo es 3D real (three.js dentro de Remotion), sin ilustraciones planas. Hay:
  - un plano a ras del agua de noche que, en «mortal», se hunde bajo la superficie y descubre dos ojos en el fondo (el gancho, y también el final del bucle);
  - un ahogado que sale del agua y lanza su tridente directo a la cámara, con un destello rojo al impactar;
  - travellings a ras del agua junto a Pico mientras nada;
  - planos bajo el agua con niebla verde azulada, rayos de luz que bajan de la superficie y motas flotando: la mano que roza el pie de Pico, la sombra que sube del fondo, el retrato del ahogado girando a su alrededor y los ojos que se encienden detrás;
  - un plano por encima del hombro de Pico mientras el ahogado levanta el tridente, y un plano lateral a cámara lenta del tridente contra el escudo;
  - un amanecer en plano lateral mirando al este, con el sol saliendo por detrás de Pico y el ahogado;
  - un plano alto del río en el que una flecha mide los 20 bloques, y otro en el que se construye el puente.
- **Montaje:**
  - Una escena por frase del guion, 21 en total, en el mismo orden.
  - Los cortes caen en las palabras: el cambio a bajo el agua en «algo le rozó», el corte a la cara de Pico en «el pie», el lanzamiento en «lanzó», el ¡CLANG! en «¡Clang!» y el sol en «salió el sol».
  - El vuelo del tridente se reparte entre dos escenas: empieza al final de la escena 10 y sigue a cámara lenta en la 11, hasta que choca con el escudo justo cuando la voz dice «¡Clang!».
  - En los golpes hay sacudida de cámara y un destello (rojo cuando el tridente alcanza la cámara, blanco cuando choca con el escudo, naranja cálido al salir el sol).
- **Pantalla limpia:**
  - Como mucho, un titular a la vez, siempre en la zona superior central. Si una línea es larga, la letra se reduce sola para no acercarse a los bordes.
  - Nada en los bordes: ni nombres de plano, ni marcas de canal, ni subtítulos continuos. Las etiquetas que señalan algo del mundo se recolocan solas para no salirse de los márgenes.
  - Los titulares solo subrayan ideas clave de la voz: ALGO MORTAL, AHOGADO, SIN ESCUDO…, ARDE CON EL SOL, BAJO EL AGUA NO ARDEN, HAZ UN PUENTE, ¿SABÍAS QUE…?, DE ZOMBI A AHOGADO, ¿TE HABRÍAS METIDO?, DÍMELO, Y ESTA NOCHE… y ESCUCHA…
  - «BAJO EL AGUA NO ARDEN» (escena 16) es un dato añadido en pantalla que explica por qué los demás ahogados se quedan abajo esperando.
- **Gráficos** (pixel art y formas dibujadas por código; los que señalan algo del mundo 3D van anclados a él y se mueven con la cámara):
  - **Barra de vida de 10 corazones**, como la del juego, centrada en la parte de abajo pero lejos del borde. En el gancho, los 4 corazones de la derecha parpadean en rojo en «4 corazones» y se rompen en «golpe» (−4). En «habría perdido 4 corazones» se rompen otra vez y vuelven a llenarse con un destello verde: el escudo le salvó.
  - **Medida del río:** una flecha discontinua de orilla a orilla con un contador que sube hasta 20 BLOQUES.
  - **Señales** (punto, línea y etiqueta): PICO, CASA, ALGAS, TRIDENTE y ZOMBI.
  - **¡CLANG!:** una estrella de cómic en el escudo, con chispas.
  - **Cronómetro:** un anillo que se llena y cuenta de 0 a 30 s mientras el zombi camina bajo el agua.
  - **Rayos de sol** que salen del sol en el amanecer.
  - **Marca verde** al terminar el puente.
  - **Ondas** que salen de las burbujas en «escucha».
  - **Botón ¡SÍGUEME!** en el cierre.
  - **Viñeta verde azulada de peligro** que late cuando los ahogados están cerca, y **viñeta y rayos de luz** en todos los planos bajo el agua.
- **Nicho «Historia»:** el guion es un relato de Minecraft, así que interpreté «Historia» como «historia contada» (un cuento de miedo junto al río) y no como la asignatura:
  - el vídeo sigue la estructura de un relato: gancho, presentación de Pico, nudo (la sombra, los ahogados, el tridente), desenlace (el sol), moraleja (haz un puente), dato curioso y pregunta;
  - la paleta y la música son de cuento nocturno: agua oscura, ojos turquesa y la luz cálida de los faroles y del sol.

  El campo `nicho` de `data/guion.json` dice «Historia», como pediste.
- **Bucle:** el vídeo termina en «Y esta noche, cuando cruces el río… escucha.» con la cámara bajando hasta ras del agua, con burbujas que suben y ondas en «escucha».
  - El último fotograma tiene exactamente el mismo encuadre que el primero, con las mismas burbujas y el mismo ahogado en el fondo. Al repetirse se lee como «…escucha. Hay algo mortal escondido en este río…» y enlaza sin corte.
  - Por eso no hay fundido a negro al final.
  - La música termina con las mismas gotas y el mismo dron con los que empieza.

## Paleta (data/guion.json → config.colores)
| Uso | Color | Por qué |
|---|---|---|
| fondo | `#071A24` | Azul petróleo casi negro, el del río de noche. Fondo de la barra de vida y del cronómetro. |
| principal | `#3CE6C8` | Turquesa brillante: el color de los ojos de los ahogados y del tridente. Titulares del peligro (AHOGADO, BAJO EL AGUA NO ARDEN, DE ZOMBI A AHOGADO, ESCUCHA…), la etiqueta PICO y la señal TRIDENTE. |
| acento | `#FFB23E` | Ámbar cálido de los faroles y del amanecer: lo que salva a Pico. Titulares principales, la medida de 20 bloques, las señales CASA y ALGAS, el ¡CLANG! y el botón de seguir. |
| texto | `#F4F7F2` | Blanco roto para el resto del texto. |

## Guion
- Se usó tu texto palabra por palabra, una escena por frase.
- Datos del juego que aparecen en la historia, según lo que se sabe del juego (no se han vuelto a comprobar en una fuente durante este encargo):
  - los ahogados viven en ríos y océanos y son zombis cubiertos de algas;
  - algunos llevan tridente y lo lanzan; en dificultad normal, un tridente lanzado por un ahogado quita 8 puntos de vida, es decir, 4 corazones (en fácil quita menos y en difícil, más);
  - el escudo bloquea el tridente;
  - con la luz del sol arden, salvo si están en el agua;
  - un zombi que pasa 30 segundos bajo el agua empieza a convertirse en ahogado (tiembla durante la conversión). Esa cifra es la de Java Edition; en otras ediciones puede cambiar.
- **Simplificaciones para que se entienda a la primera:**
  - Los 20 bloques son la anchura del río de esta historia, no una regla del juego.
  - El ahogado que arde desaparece en una nube al final de su escena, para cerrar ese momento; en el juego tardaría algo más en morir.
  - El puente aparece bloque a bloque a toda velocidad, como un «time-lapse».

## Personajes y mundo (originales)
- **Pico:** el minero del canal, para que el personaje sea reconocible de un vídeo a otro.
  - Casco turquesa con una lámpara que ilumina de verdad el escenario nocturno (también bajo el agua), barba, chaleco naranja con bandas reflectantes y peto vaquero.
  - Nuevo en esta historia: un **escudo** propio, de tablones con borde de hierro y la franja naranja de su chaleco, que lleva colgado a un lado y levanta delante del pecho.
  - Nada en la superficie (brazos que reman, piernas que patalean, sube y baja con las olas), trepa a la orilla y, mojado, se ve más oscuro y sin sombra.
  - Caras: normal, susto y contento. Parpadea.
- **Los ahogados:** construidos bloque a bloque con colores y texturas propios. No usan ningún recurso del juego.
  - Piel verde azulada, camisa y pantalón desteñidos, algas como pelo y mechones que se mecen.
  - Ojos turquesa que brillan y dan una luz débil a su alrededor; de lejos y en el fondo solo se ven como una sombra con dos ojos.
  - Tridente de bloques con un halo turquesa; lo levantan, lo lanzan y vuela con la punta por delante.
  - Pueden ser una silueta, gruñir (boca abierta), temblar, teñirse de rojo al recibir daño y arder con el sol hasta desaparecer.
  - Para el dato curioso, el mismo modelo pasa de **zombi** (piel verde, camisa azul y ojos apagados) a **ahogado** cambiando de color mientras tiembla.
- **El mundo:** todas las texturas son pixel art original dibujado por código.
  - **El río:** 20 bloques de ancho, cada vez más hondo hacia el centro (hasta 5 bloques), con fondo de arena, grava y arcilla, hierba marina y kelp, y juncos en las orillas.
  - **El agua:** una superficie con olas que se mueven, que refleja la luz de los faroles, de la lámpara de Pico y de la luna, y que deja ver lo que hay debajo. Desde dentro se ve la superficie brillando arriba.
  - **Bajo el agua:** niebla verde azulada (casi negra de noche y clara de día), sin cielo, con rayos de luz y motas.
  - **La casa de Pico** en la orilla norte, con ventanas encendidas y un farol en la puerta; un farol en la orilla sur; caminos de tierra, flores, árboles y colinas alrededor.
  - **El puente** de tablones que se construye en la escena 17 y sobre el que Pico saluda en la 20.
  - Un cielo que cambia con la hora: noche estrellada con luna cuadrada, amanecer naranja por el este y día azul con sol cuadrado.
  - Partículas nuevas: burbujas que suben y revientan, salpicaduras, gotas que caen de los cuerpos mojados, motas en el agua y chispas de metal.

## Audio
- **Narración:** tu MP3 se copió a `public/audio/narracion.mp3`, con nombre sin espacios ni acentos.
  - Llegó muy bajo (−25,2 LUFS integrados, pico de −2,9 dBFS), así que se subió a −17,1 LUFS con pico real de −1,3 dBTP para que se oiga bien en el móvil. No se recortó ni se aceleró: dura lo mismo.
  - Dura 62,459 s, así que cada composición tiene 1874 fotogramas a 30 fps.
- **Música de fondo** (`public/audio/musica.mp3`), original y sintetizada para el vídeo, en re menor. El tema del río es un arpegio lento de «gotas» (campanas suaves con eco) sobre un dron grave con un filtro que respira, como oído bajo el agua. Sigue la historia por secciones:

  | Tramo | Música |
  |---|---|
  | «Hay algo mortal…» (0–5,6 s) | Gotas y dron; golpe grave y racimo disonante en «mortal»; latido que se acelera hasta el golpe del tridente. |
  | Pico, la casa y los 20 bloques (5,6–13,0 s) | Noche tranquila: gotas y un colchón suave. |
  | «…algo le rozó el pie» (13,0–15,7 s) | Las gotas se cortan en el roce, sube la disonancia y golpe de susto en su cara. |
  | La sombra, el ahogado y «venían más» (15,7–24,6 s) | Dron profundo, latido lento que se acelera, cuerdas que crecen y golpes en la sombra y en «más». |
  | La huida y el tridente (24,6–33,4 s) | Tambores a 150 pulsaciones por minuto que bajan a la mitad mientras el tridente vuela a cámara lenta, y un golpe en el ¡clang! |
  | «Sin escudo…» (33,4–36,4 s) | Alivio: un colchón suave y tres gotas al curarse los corazones. |
  | Sale del agua y retrocede (36,4–42,2 s) | Trémolo que crece y latido rápido… hasta que sale el sol: acorde mayor que se abre y gotas brillantes. |
  | Arde y los demás esperan (42,2–47,7 s) | Sigue el acorde del amanecer; brillo en el ¡puf!; colchón suave bajo el agua. |
  | «Haz un puente» (47,7–50,3 s) | Pizzicato que avanza con los bloques y gotas al terminar. |
  | «¿Sabías que…?» (50,3–55,5 s) | Tic-tac durante los 30 segundos, brillo extraño en la conversión y golpe al ser ahogado. |
  | Pregunta y «sígueme» (55,5–59,1 s) | Pizzicato juguetón. |
  | «Y esta noche… escucha» (59,1 s–final) | Vuelven el dron y las gotas del principio; enlaza con el inicio del bucle. |

  Cuando habla la voz, la música baja automáticamente (ducking).
- **Efectos** (`public/audio/efectos/`), también originales y sintetizados (20): burbujas, chapoteo, nado, gruñido, tridente, clang, roce, golpe, daño, susto, latido, paso, brillo, pop, acierto, amanecer, fuego, bloque, zumbido y viento.

## Tiempos (public/timing/guion.json)
- **Cómo se calculan** (`npm run timing`):
  1. ffprobe mide la duración exacta.
  2. `silencedetect` (−35 dB, 0,2 s) encuentra las pausas de la voz.
  3. Una programación dinámica elige, en orden, las pausas que mejor encajan con el reparto proporcional al número de palabras.
  4. Si faltaran pausas, el reparto sería proporcional a las palabras.
- **Tramos:** se encontraron 33 pausas y las 21 escenas encajan en ellas (método «silencios»). Los tramos son contiguos, el primero empieza en 0 y el último acaba exactamente en el final del audio (62,459 s).

| Escena | Animación | Frase | Tramo (s) |
|---|---|---|---|
| e01 | AlgoMortal | Hay algo mortal escondido en este río… y te quita 4 corazones de un solo golpe. | 0,00 – 5,62 |
| e02 | PeorManera | Pico lo descubrió de la peor manera. | 5,62 – 8,03 |
| e03 | CruzarRio | Quería cruzar el río para volver a casa. | 8,03 – 10,28 |
| e04 | VeinteBloques | Era de noche, pero solo eran 20 bloques. | 10,28 – 12,98 |
| e05 | RozaElPie | A mitad del río, algo le rozó el pie. | 12,98 – 15,66 |
| e06 | SombraDelFondo | Miró abajo: una sombra subía desde el fondo. | 15,66 – 19,13 |
| e07 | EraUnAhogado | Era un ahogado, un zombi cubierto de algas. | 19,13 – 22,51 |
| e08 | VeniaMas | Y detrás venían más. | 22,51 – 24,56 |
| e09 | NadaALaOrilla | Pico nadó con todas sus fuerzas hasta la orilla. | 24,56 – 27,22 |
| e10 | ElTridente | Uno de ellos levantó un tridente… y lo lanzó. | 27,22 – 30,34 |
| e11 | Escudo | Pico sacó su escudo justo a tiempo. ¡Clang! | 30,34 – 33,36 |
| e12 | CuatroCorazones | Sin escudo, habría perdido 4 corazones. | 33,36 – 36,37 |
| e13 | SaleDelAgua | Pero el ahogado salió del agua a por él. | 36,37 – 38,54 |
| e14 | SaleElSol | Pico retrocedió… y justo entonces salió el sol. | 38,54 – 42,24 |
| e15 | Arde | Con la luz, el ahogado empezó a arder. | 42,24 – 44,76 |
| e16 | Esperando | Los demás se quedaron abajo, esperando. | 44,76 – 47,74 |
| e17 | HazUnPuente | Si cruzas de noche, haz un puente. | 47,74 – 50,33 |
| e18 | TreintaSegundos | ¿Sabías que si un zombi pasa 30 segundos bajo el agua, empieza a convertirse en ahogado? | 50,33 – 55,48 |
| e19 | TeHabriasMetido | ¿Tú te habrías metido en el agua? | 55,48 – 57,16 |
| e20 | DimeloSigueme | Dímelo en comentarios y sígueme. | 57,16 – 59,09 |
| e21 | Escucha | Y esta noche, cuando cruces el río… escucha. | 59,09 – 62,46 |

- **Sincronía con palabras:** dentro de cada escena, las acciones caen en palabras concretas de la voz, medidas con el nivel de la voz y las pausas internas.
  - «mortal» → la cámara se hunde y se encienden los ojos del fondo; «4 corazones» → los corazones parpadean; «golpe» → el tridente llega a la cámara y se rompen.
  - «de la peor manera» → la cámara se acerca de golpe a la cara de Pico.
  - «casa» → señal CASA; «20 bloques» → la flecha cuenta hasta 20.
  - «algo le rozó» → la mano del fondo le roza el pie; «el pie» → corte a su cara de susto.
  - «Miró abajo» → baja la cabeza; «una sombra subía desde el fondo» → los ojos suben hacia la cámara.
  - «ahogado» → titular; «zombi» → gruñido; «algas» → señal.
  - «venían más» → cuatro pares de ojos más, uno a uno.
  - «hasta la orilla» → Pico trepa a la orilla.
  - «tridente» → señal y brillo; «lanzó» → lo lanza.
  - «sacó su escudo» → lo levanta; «¡Clang!» → choque, chispas y estrella.
  - «Sin escudo» → titular; «4 corazones» → se rompen y vuelven.
  - «salió el sol» → el sol asoma, rayos y destello cálido.
  - «a arder» → llamas y titular.
  - «esperando» → un ahogado gira la cabeza hacia la cámara.
  - «haz un puente» → el puente cruza el río.
  - «30 segundos» → el cronómetro; «empieza a convertirse» → el zombi tiembla y cambia de color.
  - «sígueme» → botón.
  - «escucha» → ondas desde las burbujas.

  Los fotogramas exactos están comentados en `src/Animaciones.tsx`.
- **Si cambias la voz,** ejecuta `npm run timing`. Los tramos se recalculan solos, pero los fotogramas de sincronía de cada escena hay que revisarlos a mano.

## Formatos
- **Horizontal 1920×1080 y Vertical 1080×1920**, ambos a 30 fps. La duración se toma de `public/timing/guion.json`.
- **En vertical,** la misma escena se reencuadra sola para que no se corte nada importante:
  - la cámara se aleja (`kV`) o abre el ángulo (`fovV`);
  - varias escenas miran a otro punto (`miraV`) para que el sujeto quede en el centro, por ejemplo el tridente contra el escudo, el puente y Pico nadando;
  - la imagen baja un poco para dejar sitio al titular, que tiene su propia zona, más alta y estrecha;
  - las señales, la barra de vida y el cronómetro se recolocan para no salirse de los márgenes.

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
  - que ningún árbol, junco o pared tape la cámara;
  - que se vea la cara de Pico en los momentos clave (susto, mirar abajo, la pregunta, el saludo);
  - que los textos, señales, la barra de vida y el cronómetro no toquen los bordes ni tapen a los personajes;
  - que los ojos y la silueta se lean bien en el agua oscura;
  - que el último fotograma enlace con el primero.
- Se renderizaron las dos versiones completas (1874 fotogramas, 62,47 s cada una) y se revisaron fotograma a fotograma. Después de esa revisión se hicieron estos ajustes:
  - escena 9: la cámara sube cuando Pico sale del agua, para que no se le corte la cabeza;
  - escena 17: el plano del puente ya no tiene la copa de un árbol en la esquina;
  - escena 21, solo en vertical: «Y esta noche…» y «Escucha…» van sobre el agua, porque arriba la luna quedaba justo detrás de las letras;
  - escena 11: el «¡clang!» baja de volumen (0,95 → 0,75). Al coincidir con la voz, el pico llegaba a +0,1 dB. Ahora la mezcla queda en unos −15,8 LUFS con picos de −0,5 dB.
