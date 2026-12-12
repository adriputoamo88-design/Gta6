# NOTAS — decisiones tomadas

El encargo pedía no hacer preguntas. Cuando algo no estaba claro, tomé la decisión más razonable y la dejo anotada aquí.

## Referencias y estilo
- **Referencias de animación:** con el encargo solo llegó el audio, sin vídeo ni imágenes de referencia. Por eso el estilo sale de tus indicaciones:
  - todo en planos 3D;
  - un personaje único, a color, en un mundo de bloques tipo Minecraft;
  - pantalla limpia, sin nada escrito en los bordes;
  - edición «de profesional», con textos y gráficos solo donde ayudan;
  - música de fondo que acompañe la historia.
- **Nicho «Tecnología»:** el guion es una historia de construcción en Minecraft, así que lo traté como un vídeo de ingeniería contado con bloques. Cada problema tiene una solución técnica con un dato concreto (luz 14, 24 bloques, ×12 de resistencia…). En `data/guion.json` el nicho figura como «Tecnología (contado como una historia de Minecraft)».
- **Estilo elegido: «construir por capas».** El guion es una cadena de «Pero…» (un problema) y «Entonces…» (una solución). El vídeo usa siempre el mismo sitio del mundo, de modo que se ve crecer la base etapa a etapa:
  - hoyo, cueva, túnel y antorchas;
  - casa de tierra, de madera y de piedra;
  - puerta de madera, puerta de hierro y botón;
  - cama;
  - muralla, borde y castillo.

  Cada etapa aparece bloque a bloque con un pequeño rebote y las anteriores se quedan (o se rompen, se queman o explotan cuando toca).
- **Código de color de los titulares:** los problemas («Pero…») van en rojo y las soluciones («Entonces…») en verde. Así el espectador sigue el ritmo de la historia aunque vea el vídeo sin sonido.
- **Planos:** todo es 3D real (three.js dentro de Remotion), sin ilustraciones planas. Hay:
  - **cortes del terreno:** el suelo se corta para ver por dentro el hoyo, la cueva y la casa, como una maqueta;
  - **corte de perfil de la muralla:** muestra el borde que sobresale y la araña que no puede pasar;
  - **un plano subterráneo largo:** recorre el túnel hasta Pico, a más de 24 bloques;
  - **contrapicados:** los phantoms en el cielo nocturno;
  - **planos generales:** la casa con los monstruos rondando, la muralla y el castillo;
  - **el plano final:** baja desde el castillo, atraviesa el suelo y llega al hoyo de la primera noche.
- **Luz y hora del día:**
  - **Cueva:** a oscuras, con luz solo de la lámpara de Pico y de las antorchas.
  - **Atardecer:** el enderman y el incendio de la madera.
  - **Noches:** la tormenta con el rayo, el zombi en la puerta y los phantoms.
  - **Amanecer:** cuando Pico duerme.
  - **Día:** el creeper, la muralla, las arañas y el castillo.
- **Montaje:** una escena por frase, 32 en total, en el mismo orden que el guion. Los golpes caen en las palabras:
  - «tapas», «no cabe», «a oscuras» y «zombie»;
  - cada antorcha;
  - «llevárselos»;
  - «se quema», «rayo» y «salta»;
  - «a golpes» (la puerta se rompe en el último);
  - «botón»;
  - «phantoms»;
  - el contador que baja a cero;
  - «explota»;
  - «trepan», «borde», «pegadas» y «castillo».

  En los golpes hay sacudida de cámara y, en el rayo y la explosión, un destello.
- **Pantalla limpia:**
  - Como mucho, un titular a la vez, siempre en la zona superior central.
  - Nada en los bordes: ni nombres de plano, ni marcas de canal, ni subtítulos continuos.
  - Las etiquetas que señalan algo del mundo van ancladas a él y se recolocan solas para no salirse de los márgenes.
- **Titulares:**
  - TU PRIMERA BASE, NO CABE NADA, A OSCURAS, DESDE LA 1.18, EN TU CUEVA y ¡UN ZOMBI!;
  - NINGÚN MONSTRUO, CASITA DE TIERRA, ¡SE LO LLEVA! y DE MADERA;
  - SE QUEMA, ¡UN RAYO!, ¡SALTA!, NO ARDE, DIFICULTAD DIFÍCIL y NI CON LA MANO;
  - SOLO SI NO DUERMES, ¡CREEPER!, ¡SE ROMPE!, QUE NO LLEGUEN y MURALLA;
  - ¡TREPAN!, UN BORDE, ¡PEGADAS! y ¡CASTILLO!
- **Gráficos** (dibujados por código):
  - **Medidas:** 1 × 1, 5 × 5 y +24 BLOQUES.
  - **Etiquetas:**
    - LUZ 0, LUZ 14 y HUECO;
    - SIN TOCARLA, MADERA y ¡CRAC!;
    - HIERRO, BOTÓN, CAMA, TIERRA y HACIA FUERA.
  - **Marcas verdes y aspas rojas** cuando algo funciona o falla.
  - **Tres lunas** para las tres noches sin dormir.
  - **Contador NOCHES SIN DORMIR**, que baja de 3 a 0 al dormir.
  - **Barras de resistencia a explosiones** (TIERRA 0,5 contra PIEDRA 6, con la etiqueta ×12).
  - **Viñeta roja de peligro** que late cuando hay un monstruo cerca.
- **Bucle:** el vídeo termina en «Y debajo de todo sigue el hoyo de la primera noche.» con Pico en la cueva iluminada.
  - Al repetirse, enlaza con «Si cavas tres bloques hacia abajo…», que empieza en ese mismo hoyo.
  - Por eso no hay fundido a negro al final.
  - La música acaba con la misma cajita de música con la que empieza.

## Paleta (data/guion.json → config.colores)
| Uso | Color | Por qué |
|---|---|---|
| fondo | `#141A24` | Azul noche casi negro: el cielo de las noches y el fondo de las etiquetas y las barras. |
| principal | `#7CD65A` | Verde hierba: las soluciones («Entonces…»), las marcas de acierto y el contador a 0. |
| acento | `#FFB347` | Ámbar de antorcha: lo cálido y lo que es de Pico (CASITA DE TIERRA, la etiqueta ×12, la luz). |
| texto | `#F4F1E8` | Blanco roto para el resto del texto. |

El rojo (`#FF5A5F`) solo aparece en los problemas («Pero…»), en las aspas y en el contador mientras no está a cero.

## Guion
- **Texto:** se usó tu texto palabra por palabra, una escena por frase.
- **Marcas «[música]»:** las del guion son marcas de la transcripción, no texto que se lea. No se han puesto en las escenas.
- **«zombie»:** se mantiene tal como lo escribiste en la narración. En pantalla, el titular dice ¡UN ZOMBI! (la forma recomendada en español).
- **Datos del juego que aparecen en la historia,** según lo que se sabe del juego (Java Edition). No se han vuelto a comprobar en una fuente durante este encargo:
  - **Aparición de monstruos:** desde la versión 1.18, los monstruos solo aparecen en bloques con luz de bloque 0, y no a menos de 24 bloques del jugador.
  - **Antorchas:** dan luz 14.
  - **Enderman:** pueden coger bloques de tierra y de hierba (y otros, como arena o grava), pero no tablones.
  - **Fuego:**
    - un rayo puede prender fuego;
    - la lava puede encender bloques inflamables cercanos sin tocarlos;
    - el fuego se extiende de un bloque inflamable a otro.
  - **Puertas:** en dificultad difícil, los zombis pueden romper puertas de madera. Las de hierro no las rompen, ni se abren con la mano: hace falta redstone, como un botón.
  - **Phantoms:** aparecen cuando llevas tres días o más sin dormir. Dormir en una cama pone ese contador a cero.
  - **Resistencia a explosiones:** la tierra tiene 0,5 y la piedra (y el roquedo) 6, es decir, 12 veces más. La explosión de un creeper puede romper piedra cerca del centro.
  - **Arañas:** trepan paredes verticales, pero no caminan por debajo de un techo, así que un borde que sobresale hacia fuera las detiene.
- **Simplificaciones para que se entienda a la primera:**
  - Los cambios de material de la casa son instantáneos, bloque a bloque, sin que Pico tenga que romper la anterior.
  - El círculo de luz de las antorchas y las motas rojas «donde puede aparecer algo» son gráficos del vídeo, no del juego.
  - El enderman que intenta coger un tablón y no puede está exagerado para que se entienda: en el juego, simplemente nunca lo coge.

## Personajes y mundo (originales)
- **Pico:** el minero del canal, para que el personaje sea reconocible de un vídeo a otro.
  - Casco turquesa con una lámpara que ilumina de verdad la cueva, barba, chaleco naranja con bandas reflectantes y peto vaquero.
  - **Acciones:**
    - pica, coloca bloques y pulsa el botón;
    - bosteza, mira al cielo y se encoge de hombros;
    - celebra, salta y se tumba a dormir.
  - **Caras:** normal, susto, contento, cansado (con ojeras), bostezo y dormido. Parpadea.
  - **En la mano** puede llevar el pico o un bloque (tierra, tablones, piedra, antorcha, cama o botón).
- **Los monstruos:** modelos originales construidos bloque a bloque, con colores y texturas propios. No usan ningún recurso del juego.
  - **El zombi:** gruñe, golpea la puerta y aparece de una nube negra.
  - **El enderman:** se teletransporta entre partículas moradas, alarga los brazos y lleva el bloque bajo el brazo. Tiembla de rabia cuando no puede cargar un tablón.
  - **Los phantoms:** baten las alas y vuelan en círculo. Arden al amanecer.
  - **El creeper:** anda, se hincha parpadeando en blanco y explota.
  - **Las arañas:** ocho patas articuladas y ocho ojos rojos. Andan, trepan por la pared girando todo el cuerpo, forcejean bajo el borde y se asoman por encima de la muralla.
- **El mundo:** todas las texturas son pixel art original dibujado por código.
  - **El terreno:** una pradera con colinas, árboles, hierba alta y flores, que se puede cortar para ver por dentro la tierra, la piedra con carbón y hierro y la pizarra profunda.
  - **Un solo mapa por etapas:**
    - cada bloque sabe en qué etapa aparece y en cuál desaparece, y dentro de cada etapa en qué orden se construye;
    - así la misma casa pasa de tierra a madera y a piedra;
    - el hueco del enderman, la madera quemada y el cráter del creeper se quedan hasta que se reparan.
  - **Construcciones:** puerta de madera, puerta de hierro (cerrada y abierta), botón, cama, mesa, cofre y ventanas. Además, la muralla con su borde, las almenas, cuatro torres, una torre central y banderas.
  - **Efectos:** rayo con su halo, lluvia, lava, bloques que arden y se carbonizan, explosión con cascotes, humo, chispas, partículas moradas y confeti.

## Audio
- **Narración:** tu MP3 se copió a `public/audio/narracion.mp3`, con nombre sin espacios ni acentos.
  - Llegó bajo (−24,5 LUFS integrados), así que se subió a unos −16,5 LUFS, con pico de −1,6 dBFS, para que se oiga bien en el móvil.
  - No se recortó ni se aceleró: dura 115,096 s, así que cada composición tiene 3453 fotogramas a 30 fps.
- **Música de fondo** (`public/audio/musica.mp3`): original y sintetizada para el vídeo, en sol mayor a 100 pulsaciones por minuto.
  - **La idea:** la música se construye igual que la base. Cada «Entonces…» suma una capa al ritmo y cada «Pero…» la corta o la oscurece.
  - **El orden de las capas:** primero una cajita de música; luego el bajo, los arpegios, la percusión suave, la melodía de marimba y la caja; al final, acordes de metales.

  | Tramo | Música |
  |---|---|
  | El hoyo (0–9,2 s) | El tema de la cajita de música; dos notas que caen en «no cabe nada». |
  | La cueva y la oscuridad (9,2–29,3 s) | Entra el bajo; con la oscuridad, un dron grave en menor, gotas con eco y un tic-tac; golpe con el zombi y latido. |
  | Antorchas y casa de tierra (29,3–38,6 s) | Se abre un acorde mayor y entran los arpegios y la percusión. |
  | El enderman (38,6–45,6 s) | Solo el bajo, con un colchón raro de tonos enteros. |
  | Madera (45,6–50,2 s) | Vuelve todo y entra la melodía. |
  | El fuego (50,2–58,8 s) | Corte en seco, ostinato rápido en menor y una subida hasta la piedra. |
  | Piedra, puertas y botón (58,8–73,9 s) | Entra la caja; en la puerta de madera, menor y pulso grave mientras el zombi golpea. |
  | Tres noches sin dormir (73,9–79,9 s) | Sin ritmo: menor nocturno con campanitas lentas. |
  | La cama (79,9–83,5 s) | Nana de cajita de música; acorde de amanecer cuando el contador llega a 0. |
  | El creeper (83,5–91,8 s) | Tic-tac que acelera, subida y silencio tras la explosión; después, un dron grave. |
  | La muralla (91,8–95,9 s) | Vuelve todo, con acordes de metales. |
  | Las arañas (95,9–99,0 s) | Pizzicato cromático sobre el bajo. |
  | El borde y las arañas pegadas (99,0–108,8 s) | Ritmo completo y subida hacia el castillo. |
  | ¡Castillo! (108,8–111,1 s) | Acorde heroico con platillo, junto con la fanfarria. |
  | El hoyo sigue (111,1 s–final) | Solo la cajita del principio, para que enlace en bucle. |

  Cuando habla la voz, la música baja automáticamente (ducking).
- **Efectos** (`public/audio/efectos/`), también originales y sintetizados (27):
  - **De construcción y golpes:** picar, romper, pop, golpe, crac, metal, clic, temblor y paso.
  - **De los monstruos:** grunido, tele, chillido, aleteo, siseo (la mecha del creeper), explosion y arana.
  - **Del tiempo y el fuego:** trueno, lluvia, fuego y viento.
  - **De la historia:** susto, puf, dormir, acierto, error, brillo y fanfarria.

## Tiempos (public/timing/guion.json)
- **Cómo se calculan** (`npm run timing`):
  1. ffprobe mide la duración exacta.
  2. `silencedetect` (−35 dB, 0,2 s) encuentra las pausas de la voz: en este audio, 33.
  3. Si existe `data/cortes.json` con un corte válido entre cada par de escenas (31 cortes en orden creciente), se usan esos cortes.
  4. Si no, el reparto se hace con las pausas que mejor encajan con la longitud de cada frase y, si faltaran, en proporción a las palabras.
- **Por qué hay cortes revisados (`data/cortes.json`):**
  - El ritmo de esta narración es rápido. Varias pausas caen dentro de las frases (por ejemplo, en «Y desde la versión 1.18… [pausa] …de ti»).
  - Algunos cambios de frase no tienen pausa (por ejemplo, «…a golpes. Entonces pones…»).
  - Por eso alineé el texto con el audio:
    1. Sinteticé el guion con una voz de referencia.
    2. La comparé con tu narración por su timbre (alineamiento DTW).
    3. Ajusté cada corte a la pausa más cercana o, si no había, al punto de menos energía entre las dos palabras.
  - Tres cortes no caen en una pausa: 66,62 s, 85,30 s y 98,96 s.
- **Tramos:** son contiguos, el primero empieza en 0 y el último acaba exactamente al final del audio (115,096 s).

| Escena | Animación | Frase | Tramo (s) |
|---|---|---|---|
| e01 | HoyoTresBloques | Si cavas tres bloques hacia abajo y tapas el hueco de arriba, ya tienes una base en Minecraft. | 0,00 – 6,30 |
| e02 | NoCabeNada | Pero es un hoyo de un bloque y no cabe nada. | 6,30 – 9,16 |
| e03 | LaAgrandas | Entonces cavas hacia los lados y la agrandas. | 9,16 – 11,83 |
| e04 | CuevaOscura | Pero mientras te vas a minar lejos, tu cueva se queda a oscuras. | 11,83 – 16,19 |
| e05 | LuzCero | Y desde la versión 1.18 los monstruos aparecen en cualquier bloque con luz cero que esté a más de 24 bloques de ti, aunque sea dentro de tu propia cueva. | 16,19 – 26,29 |
| e06 | ZombieEsperando | Vuelves y hay un zombie esperándote. | 26,29 – 29,27 |
| e07 | Antorchas | Entonces pones antorchas, dan luz 14 y donde llega su luz ningún monstruo puede aparecer. | 29,27 – 35,20 |
| e08 | CasitaDeTierra | Te cansas de vivir bajo tierra y te haces una casita de tierra. | 35,20 – 38,58 |
| e09 | EndermanSeLaLleva | Pero los Enderman pueden agarrar los bloques de tierra y de pasto que ven y llevárselos y te dejan un hueco en la pared. | 38,58 – 45,63 |
| e10 | CasaDeMadera | Entonces la haces de tablas de madera que los Enderman no pueden cargar. | 45,63 – 50,23 |
| e11 | LaMaderaArde | Pero la madera se quema. | 50,23 – 51,62 |
| e12 | RayoYLava | Un rayo prende fuego y la lava puede encender la madera que tiene cerca sin tocarla. | 51,62 – 56,48 |
| e13 | FuegoSalta | El fuego salta de bloque en bloque. | 56,48 – 58,77 |
| e14 | CasaDePiedra | Entonces la haces de piedra que no arde. | 58,77 – 61,15 |
| e15 | PuertaDeMadera | Pero la puerta sigue siendo de madera y en dificultad difícil un zombie la tumba a golpes. | 61,15 – 66,62 |
| e16 | PuertaDeHierro | Entonces pones una puerta de hierro. | 66,62 – 68,50 |
| e17 | NadieLaAbre | Ningún zombie la rompe y ni tú la abres con la mano. | 68,50 – 72,52 |
| e18 | UnBoton | Necesitas un botón. | 72,52 – 73,86 |
| e19 | TresNoches | Pero llevas tres noches sin dormir y del cielo bajan los phantoms. | 73,86 – 77,71 |
| e20 | SoloInsomnes | Solo vienen por los que no duermen. | 77,71 – 79,91 |
| e21 | UnaCama | Entonces te haces una cama. | 79,91 – 81,44 |
| e22 | ContadorACero | Dormir pone ese contador en cero. | 81,44 – 83,52 |
| e23 | LlegaUnCreeper | Pero llega un Creeper y explota. | 83,52 – 85,30 |
| e24 | Explosion | Su explosión arranca la tierra como nada y aún la piedra que aguanta 12 veces más se rompe. | 85,30 – 91,77 |
| e25 | QueNoLleguen | Entonces no dejas que lleguen a la casa. | 91,77 – 94,02 |
| e26 | Muralla | Levantas una muralla alrededor. | 94,02 – 95,87 |
| e27 | AranasTrepan | Pero las arañas trepan cualquier muro recto hasta arriba. | 95,87 – 98,96 |
| e28 | BordeSaliente | Entonces le pones arriba un borde que sobresale hacia fuera. | 98,96 – 102,56 |
| e29 | NoBajoTecho | Las arañas trepan paredes, pero no caminan por debajo de un techo. | 102,56 – 106,33 |
| e30 | Pegadas | Llegan al borde y se quedan pegadas ahí. | 106,33 – 108,81 |
| e31 | Castillo | Felicidades, construiste un castillo. | 108,81 – 111,13 |
| e32 | ElHoyoSigue | Y debajo de todo sigue el hoyo de la primera noche. | 111,13 – 115,10 |

- **Sincronía con palabras:** dentro de cada escena, las acciones caen en palabras concretas de la voz. Los fotogramas exactos están comentados en `src/Animaciones.tsx`.
- **Si cambias la voz:**
  1. Borra o actualiza `data/cortes.json`.
  2. Ejecuta `npm run timing`.
  3. Revisa a mano los fotogramas de sincronía de cada escena.

## Formatos
- **Horizontal 1920×1080 y Vertical 1080×1920**, ambos a 30 fps. La duración se toma de `public/timing/guion.json`.
- **En vertical,** la misma escena se reencuadra sola para que no se corte nada importante:
  - la cámara se aleja un poco (`kV`) y abre el ángulo (`fovV`);
  - en los planos cerca de árboles o del suelo, la cámara se aleja menos o mira a otro punto (`miraV`), para no meterse en las hojas ni bajo tierra;
  - la imagen baja un poco para dejar sitio al titular, que tiene su propia zona, más alta y estrecha;
  - el contador pone la etiqueta encima del número y las barras de resistencia se estrechan;
  - las etiquetas y las marcas se recolocan para no salirse de los márgenes.

## Versiones
- **Versiones exactas,** sin `^` ni `~`:
  - `remotion`, `@remotion/cli`, `@remotion/three` y `@remotion/fonts`: 4.0.548, las cuatro idénticas;
  - three 0.169.0;
  - @react-three/fiber 8.17.14;
  - React 18.3.1;
  - TypeScript 5.6.3.
- **`.npmrc`:** incluye `legacy-peer-deps=true` para que `npm install` no se detenga por avisos de dependencias entre React y three.
- **Recursos:** todos se cargan con `staticFile()` y rutas relativas. Ningún archivo tiene espacios ni acentos en el nombre.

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
- **Fotogramas revisados:** se revisaron fotogramas de todas las escenas en horizontal y en vertical. Se comprobó que:
  - se vea bien cada etapa de la construcción;
  - Pico no tape lo importante;
  - los titulares, etiquetas, el contador y las barras no toquen los bordes ni se tapen entre sí;
  - el último plano enlace con el primero.
- **Cámaras:** un script recorrió todos los fotogramas de las 32 escenas en los dos formatos. Comprobó que la cámara no se mete en ningún bloque, no queda pegada a hojas de árbol ni bajo el suelo y no tiene un bloque delante que tape el plano. Con él se corrigieron cinco planos:
  - en vertical: el fuego que salta, la noche de los phantoms y el principio de la explosión;
  - en los dos formatos: la araña que trepa y las arañas pegadas.
- **Renders completos:** se renderizaron las dos versiones completas (3453 fotogramas, 115,1 s cada una) y se revisaron a un fotograma por segundo.
  - **Volumen de la mezcla:** queda en −15,4 LUFS.
  - **Saturación:** el trueno y la explosión saturaban un poco (pico de +0,3 dB), así que se bajó su volumen. Con ese cambio, el pico calculado queda por debajo de −1 dB.
