# NOTAS — decisiones tomadas

El encargo pedía no hacer preguntas. Cuando algo no estaba claro, tomé la decisión más razonable y la dejo anotada aquí.

## Referencias y estilo
- **Referencias de animación:** con el encargo solo llegó el audio, ningún vídeo ni imagen de referencia. Por eso el estilo sale de tus indicaciones:
  - todo en planos 3D;
  - un personaje único, a color, en un mundo de bloques tipo Minecraft;
  - pantalla limpia, sin nada escrito en los bordes;
  - edición «de profesional», con textos y gráficos solo donde ayudan;
  - música de fondo que acompañe la historia.
- **Estilo elegido: «terror de fortaleza».** Toda la historia pasa bajo tierra, en una sala de una fortaleza iluminada solo por antorchas y por la lámpara del casco de Pico. Lo que está vivo brilla en violeta: los ojos de las lepismas, las piedras infestadas cuando despiertan y el encantamiento de la espada. Así el espectador aprende enseguida que «violeta = peligro escondido», y el color une el gancho, el nudo y el final.
- **Planos:** todo es 3D real (three.js dentro de Remotion), sin ilustraciones planas. Hay:
  - un plano por encima del hombro de Pico ante la pared, con el pico en alto (el gancho, y también el final del bucle);
  - planos a ras del suelo para las lepismas, que son pequeñas: la que corre hacia su bota, la que asoma del hueco con los ojos encendidos y su retrato;
  - un plano general de la sala que avanza hasta la pared y la «atraviesa» para enseñar la sala del portal del End;
  - tres cortes al ritmo de «Un bloque, otro, otro más»;
  - planos altos de la sala cuando despiertan las piedras y salen las 20 lepismas;
  - un plano cenital que gira mientras el corro muerde a Pico;
  - un contrapicado heroico cuando levanta la espada encantada;
  - una cámara que gira alrededor de Pico mientras acaba con ellas una a una;
  - un vuelo fuera de la fortaleza hasta un acantilado de unas montañas nevadas, de día.
- **Montaje:**
  - Una escena por frase del guion, 21 en total, en el mismo orden.
  - Los cortes y golpes caen en las palabras: «vivas», «mortal», «rompió», «golpe», «error», «despierta», «Una. Cinco. Veinte.», «Perdición», «un solo golpe» y «viva».
  - En los golpes hay sacudida de cámara y un destello (rojo en «mortal» y en cada mordisco, cálido cuando a Pico se le ocurre la idea).
  - En «muy rápida» hay un corte seco del primer plano de la lepisma a un plano general, para que se note la velocidad.
- **Pantalla limpia:**
  - Como mucho, un titular a la vez, siempre en la zona superior central. Si una línea es larga, la letra se reduce sola para no acercarse a los bordes.
  - Nada en los bordes: ni nombres de plano, ni marcas de canal, ni subtítulos continuos. Las etiquetas que señalan algo del mundo se recolocan solas para no salirse de los márgenes.
  - Los titulares solo subrayan ideas clave de la voz: PIEDRAS VIVAS, TRAMPA MORTAL, NUNCA VIENEN SOLAS, LEPISMA, ¡MUY RÁPIDA!, SU ERROR, ¡DESPIERTAN!, 1 · 5 · 20, PERDICIÓN DE LOS ARTRÓPODOS, NO LA DEJES HERIDA, ¡OJO!, ¿TÚ HABRÍAS SEGUIDO PICANDO? y ¿ESTÁ VIVA?
- **Gráficos** (pixel art y formas dibujadas por código; los que señalan algo del mundo 3D van anclados a él y se mueven con la cámara):
  - **Barra de vida de Pico** (10 corazones), como la del juego, centrada abajo pero lejos del borde: pierde medio corazón en el primer mordisco (−½) y baja hasta 3 corazones, que parpadean.
  - **Vida de la lepisma** (4 corazones) flotando sobre ella: pierde 2 con el golpe del pico y los 4 de una vez con la espada.
  - **Grietas** que crecen en el bloque mientras Pico pica, como en el juego.
  - **Brillo violeta** en las piedras infestadas cuando están «vivas», y **ondas** que salen de la lepisma herida cuando llama a las demás.
  - **Señales y etiquetas:** PICO, PORTAL DEL END, PEQUEÑA, GRIS, ESPADA DE HIERRO, DE UN GOLPE, ALÉJATE, FORTALEZAS y MONTAÑAS.
  - **Aspa roja** sobre la lepisma herida y **marcas verdes** en los dos consejos.
  - **¡ZAS!** en el tajo de la espada.
  - **Botón ¡SÍGUEME!** en el cierre.
  - **Viñeta violeta y roja de peligro** que late cuando las lepismas están cerca.
- **Nicho «historias de minecraf»:** lo interpreté como «Historias de Minecraft», así que el vídeo sigue la estructura de un relato: gancho, presentación de Pico, nudo (la lepisma herida que despierta a las demás), desenlace (la espada encantada), consejo, pregunta y final en bucle. En `data/guion.json` el nicho aparece escrito como «Historias de Minecraft».
- **Bucle:** el vídeo termina en «Y la próxima vez que rompas una piedra… mira bien si está viva.» con Pico ante la pared y el pico en alto.
  - El último plano tiene el mismo encuadre que el primero, con la misma grieta y la misma piedra latiendo en violeta. Al repetirse se lee como «…mira bien si está viva. ¿Sabías que en Minecraft hay piedras vivas?» y enlaza sin corte.
  - Por eso no hay fundido a negro al final.
  - La música termina con el mismo dron y el mismo tema con los que empieza.

## Paleta (data/guion.json → config.colores)
| Uso | Color | Por qué |
|---|---|---|
| fondo | `#12141A` | Gris piedra casi negro, el de la fortaleza en penumbra. Fondo de las barras de vida y de las etiquetas. |
| principal | `#A98BFF` | Violeta: los ojos de las lepismas, las piedras vivas y el encantamiento. Titulares del peligro y de la magia (PIEDRAS VIVAS, LEPISMA, ¡DESPIERTAN!, PERDICIÓN DE LOS ARTRÓPODOS…). |
| acento | `#FFB347` | Ámbar de las antorchas: lo cálido, lo que es de Pico. La etiqueta PICO, los números, ¡MUY RÁPIDA!, ¡ZAS! y el botón de seguir. |
| texto | `#F2F0EA` | Blanco roto para el resto del texto. |

El rojo (`#FF4D5E`) solo aparece en lo que hace daño: TRAMPA MORTAL, NUNCA VIENEN SOLAS, SU ERROR, el 20 y el aspa.

## Guion
- Se usó tu texto palabra por palabra, una escena por frase.
- Datos del juego que aparecen en la historia, según lo que se sabe del juego (no se han vuelto a comprobar en una fuente durante este encargo):
  - la lepisma (en inglés, *silverfish*) se esconde en bloques infestados, que parecen piedra o ladrillos de piedra normales; al romperlos, sale;
  - tiene 8 puntos de vida, es decir, 4 corazones;
  - cada mordisco quita 1 punto (medio corazón) en dificultad normal;
  - cuando una lepisma recibe daño y no muere, despierta a las que hay escondidas en los bloques de alrededor, que salen a atacar;
  - Perdición de los artrópodos I suma 2,5 de daño contra artrópodos; con una espada de hierro (6 de daño en Java Edition) llega a 8,5 y la mata de un golpe, siempre que el golpe esté cargado del todo; con una espada de piedra no llega;
  - hay bloques infestados en las fortalezas (incluida la sala del portal del End, que además tiene un generador de lepismas, la jaula que se ve en la escena 3) y en la piedra de las montañas.
- **Simplificaciones para que se entienda a la primera:**
  - En el juego, un bloque infestado es idéntico a uno normal. El brillo violeta es un gráfico del vídeo para que el espectador vea qué piedras están vivas.
  - Las 20 lepismas y los 3 corazones son los de esta historia, no una regla del juego.
  - Cada lepisma desaparece en una nube en cuanto recibe el tajo, como en el juego, pero sin la animación de caer de lado, para que el ritmo sea más rápido.

## Personajes y mundo (originales)
- **Pico:** el minero del canal, para que el personaje sea reconocible de un vídeo a otro.
  - Casco turquesa con una lámpara que ilumina de verdad la fortaleza, barba, chaleco naranja con bandas reflectantes y peto vaquero.
  - Nuevo en esta historia: un **pico de hierro** y una **espada de hierro** propios. Cuando la espada se encanta, se tiñe de violeta, late y lleva un halo de luz.
  - Pica con un movimiento completo (levanta, golpea y rebota), se asusta, se encoge al recibir mordiscos, da tajos de lado a lado, levanta la espada y saluda.
  - Caras: normal, susto y contento. Parpadea.
- **Las lepismas:** un modelo original, construido bloque a bloque con colores y texturas propios. No usan ningún recurso del juego.
  - Cuerpo de seis segmentos grises que se estrechan hacia la cola, con placas en el lomo, dos púas, antenas, tres pares de patas y dos puntas en la cola.
  - Ojos que se encienden en violeta, con un halo, cuando acechan (en el hueco del que sale la primera y cuando la herida llama a las demás), para que se vean en la oscuridad.
  - Corren ondulando el cuerpo y haciendo eses, levantan la cabeza para sisear, saltan, se dan la vuelta al recibir un golpe y se tiñen de rojo con el daño.
  - Salen de los bloques: asoman, caen al suelo si el bloque está en alto y corren hacia Pico.
- **El mundo:** todas las texturas son pixel art original dibujado por código.
  - **La sala de la fortaleza:** paredes de ladrillos de piedra (normales, con musgo, agrietados y cincelados), columnas en las esquinas, barrotes de hierro, telarañas, escombros y ocho antorchas en la pared con llamas y luz que parpadea. Una puerta al este da a un pasillo.
  - **La sala del portal del End:** detrás de la pared norte, con escaleras, un foso de lava, el marco del portal con ojos y la jaula de un generador.
  - **Las montañas:** de día, con picos nevados, laderas de piedra y grava, hierba y abetos. Una piedra del acantilado está infestada.
  - Partículas nuevas: trozos de piedra al romper, nube blanca cuando sale una lepisma, polvo que cae del techo, motas de polvo en el aire, runas del encantamiento y llamas de las antorchas.

## Audio
- **Narración:** tu MP3 se copió a `public/audio/narracion.mp3`, con nombre sin espacios ni acentos.
  - Llegó bajo (−24,9 LUFS integrados, pico real de −1,4 dBTP), así que se subió a unos −17,4 LUFS con pico real de −1,6 dBTP para que se oiga bien en el móvil. No se recortó ni se aceleró: dura lo mismo.
  - Dura 69,094 s, así que cada composición tiene 2073 fotogramas a 30 fps.
- **Música de fondo** (`public/audio/musica.mp3`), original y sintetizada para el vídeo, en mi menor con el fa natural (modo frigio), que le da un aire inquietante. El tema de la fortaleza es un arpegio de cuerdas pulsadas con eco, como si sonara en una sala de piedra, sobre un dron grave con un filtro que respira. Sigue la historia por secciones:

  | Tramo | Música |
  |---|---|
  | «¿Sabías que… piedras vivas?» (0–6,0 s) | Dron y el tema; golpe grave en «vivas»; latido que se acelera y golpe fuerte en «mortal». |
  | «Medio corazón… nunca vienen solas» (6,0–10,9 s) | El tema, más lento; golpe en el mordisco; disonancia que crece en «nunca vienen solas». |
  | Pico pica en la fortaleza (10,9–17,1 s) | Ostinato misterioso a 100 pulsaciones por minuto con un colchón suave; campanas en el portal del End. |
  | «…y algo salió de dentro» (17,1–20,7 s) | Todo se corta al romper la piedra; golpes al encenderse los ojos y en la cara de susto. |
  | «Una lepisma» (20,7–24,5 s) | Notas agudas y rápidas, como patitas sobre la piedra. |
  | «…pero no murió. Y ese fue su error» (24,5–28,5 s) | Golpe seco, disonancia y un golpe muy grave en «error». |
  | «…despierta a las que hay escondidas» (28,5–32,4 s) | Latido que se acelera y cuerdas que crecen hasta un gran golpe en «despierta». |
  | Paredes, «Una. Cinco. Veinte.», tres corazones (32,4–38,5 s) | Tambores a 140 pulsaciones por minuto, golpes en cada número; en «tres corazones» se apagan y solo queda el latido. |
  | La espada y el golpe (38,5–48,3 s) | Se abre un acorde mayor con la idea; brillo mágico en «Perdición»; subida heroica hasta el tajo. |
  | «Una tras otra, hasta la última» (48,3–50,5 s) | Tambores y una nota que sube con cada lepisma; acorde final. |
  | «…quietas» (50,5–52,7 s) | Calma: acorde mayor suave. |
  | Los consejos (52,7–61,9 s) | Pizzicato tranquilo; en las montañas, viento y un colchón amplio. |
  | Pregunta y «sígueme» (61,9–65,2 s) | Pizzicato juguetón. |
  | «…mira bien si está viva» (65,2 s–final) | Vuelven el dron y el tema del principio; enlaza con el inicio del bucle. |

  Cuando habla la voz, la música baja automáticamente (ducking).
- **Efectos** (`public/audio/efectos/`), también originales y sintetizados (19): picar, romper, siseo, correteo, golpe, daño, susto, latido, espada, encantamiento, puf, pop, acierto, brillo, temblor, viento, zumbido, paso y error.

## Tiempos (public/timing/guion.json)
- **Cómo se calculan** (`npm run timing`):
  1. ffprobe mide la duración exacta.
  2. `silencedetect` (−35 dB, 0,2 s) encuentra las pausas de la voz.
  3. Una programación dinámica elige, en orden, las pausas que mejor encajan con el reparto proporcional a la longitud de cada frase (letras y palabras). Penaliza cortar en pausas muy cortas y cortar una frase en una pausa sin puntuación.
  4. Si faltaran pausas, el reparto sería proporcional a las palabras.
- **Ajuste para este audio:** en «Las paredes empezaron a moverse. / Una. Cinco. Veinte.», la palabra «Una» quedaba al final de la escena 10. Ahora el cálculo cuenta los puntos de dentro de una frase como pausas permitidas, y «Una» cae al principio de la escena 11, donde debe.
- **Tramos:** se encontraron 37 pausas y las 21 escenas encajan en ellas (método «silencios»). Los tramos son contiguos, el primero empieza en 0 y el último acaba exactamente en el final del audio (69,094 s).

| Escena | Animación | Frase | Tramo (s) |
|---|---|---|---|
| e01 | PiedrasVivas | ¿Sabías que en Minecraft hay piedras vivas? Rompe la equivocada… y caerás en una trampa mortal. | 0,00 – 5,98 |
| e02 | MedioCorazon | Cada una solo te quita medio corazón. El problema es que nunca vienen solas. | 5,98 – 10,86 |
| e03 | EnLaFortaleza | Pico estaba picando en una fortaleza, buscando el portal del End. | 10,86 – 14,38 |
| e04 | OtroBloque | Un bloque, otro, otro más. | 14,38 – 17,05 |
| e05 | AlgoSalio | Entonces rompió una piedra… y algo salió de dentro. | 17,05 – 20,73 |
| e06 | UnaLepisma | Una lepisma: pequeña, gris y muy rápida. | 20,73 – 24,46 |
| e07 | NoMurio | Pico le dio un golpe… pero no murió. | 24,46 – 26,88 |
| e08 | SuError | Y ese fue su error. | 26,88 – 28,45 |
| e09 | Despierta | Cuando una lepisma recibe un golpe, despierta a las que hay escondidas cerca. | 28,45 – 32,43 |
| e10 | ParedesVivas | Las paredes empezaron a moverse. | 32,43 – 34,28 |
| e11 | UnaCincoVeinte | Una. Cinco. Veinte. | 34,28 – 36,64 |
| e12 | TresCorazones | Pico bajó a tres corazones. | 36,64 – 38,49 |
| e13 | LaEspada | Entonces se acordó de su espada de hierro: tenía Perdición de los artrópodos. | 38,49 – 42,93 |
| e14 | UnSoloGolpe | Una lepisma solo tiene 4 corazones de vida. Con ese encantamiento, caían de un solo golpe. | 42,93 – 48,28 |
| e15 | HastaLaUltima | Una tras otra, hasta la última. | 48,28 – 50,51 |
| e16 | Quietas | Y las paredes se quedaron quietas. | 50,51 – 52,72 |
| e17 | NoLaDejesHerida | Si ves una lepisma, no la dejes herida: o la matas de un golpe, o te alejas. | 52,72 – 57,30 |
| e18 | Montanas | Y ojo: no solo viven en las fortalezas, también se esconden en las montañas. | 57,30 – 61,85 |
| e19 | SeguidoPicando | ¿Tú habrías seguido picando? | 61,85 – 63,36 |
| e20 | DimeloSigueme | Dímelo en comentarios y sígueme. | 63,36 – 65,17 |
| e21 | MiraSiEstaViva | Y la próxima vez que rompas una piedra… mira bien si está viva. | 65,17 – 69,09 |

- **Sincronía con palabras:** dentro de cada escena, las acciones caen en palabras concretas de la voz, medidas con el nivel de la voz y las pausas internas.
  - «piedras vivas» → las piedras brillan y tiemblan; «Rompe la equivocada» → dos golpes de pico y la piedra se rompe; «trampa» → revientan las de alrededor; «mortal» → destello rojo.
  - «medio corazón» → el mordisco y −½; «nunca vienen solas» → salen muchas más.
  - «fortaleza» → plano general y etiqueta PICO; «portal del End» → la cámara atraviesa la pared.
  - «Un bloque, otro, otro más» → un bloque roto en cada palabra.
  - «rompió una piedra» → se rompe; «algo salió» → se encienden los ojos y asoma.
  - «lepisma», «pequeña», «gris» y «muy rápida» → un rótulo para cada una.
  - «golpe» → el pico la lanza; «no murió» → se levanta y sisea.
  - «error» → titular y golpe de música.
  - «despierta» → las piedras se encienden una a una.
  - «Una. Cinco. Veinte.» → salen 1, luego 4 más y luego 15 más.
  - «tres corazones» → la barra se queda en 3 y parpadea.
  - «espada de hierro» → la saca y la levanta; «Perdición de los artrópodos» → se encanta.
  - «4 corazones de vida» → la vida de la lepisma; «un solo golpe» → el tajo.
  - «Una tras otra» → una lepisma menos por cada golpe.
  - «no la dejes herida» → aspa; «la matas de un golpe» y «te alejas» → marcas verdes.
  - «fortalezas» y «montañas» → una marca para cada una.
  - «sígueme» → botón.
  - «mira bien si está viva» → la piedra late en violeta.

  Los fotogramas exactos están comentados en `src/Animaciones.tsx`.
- **Si cambias la voz,** ejecuta `npm run timing`. Los tramos se recalculan solos, pero los fotogramas de sincronía de cada escena hay que revisarlos a mano.

## Formatos
- **Horizontal 1920×1080 y Vertical 1080×1920**, ambos a 30 fps. La duración se toma de `public/timing/guion.json`.
- **En vertical,** la misma escena se reencuadra sola para que no se corte nada importante:
  - dentro de la fortaleza la cámara no se aleja (para no quedarse dentro de las paredes): abre el ángulo (`fovV`);
  - varias escenas miran a otro punto (`miraV`) para que el sujeto quede en el centro, por ejemplo la piedra del gancho, el hueco de donde sale la lepisma o la espada en alto;
  - la imagen baja un poco para dejar sitio al titular, que tiene su propia zona, más alta y estrecha;
  - las etiquetas, las barras de vida, el aspa y las marcas se recolocan para no salirse de los márgenes.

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
  - que la cámara no se meta en las paredes ni quede tapada por Pico;
  - que las lepismas se lean bien aunque sean pequeñas y grises (planos a ras del suelo, de perfil);
  - que se vea la cara de Pico en los momentos clave (susto, la idea, la pregunta, el saludo);
  - que los titulares, etiquetas, barras de vida, el aspa y las marcas no toquen los bordes ni tapen a los personajes;
  - que el último plano enlace con el primero.
- Se renderizaron las dos versiones completas (2073 fotogramas, 69,1 s cada una) y se revisaron fotograma a fotograma. La mezcla queda en −15,7 LUFS con picos de −1,1 dB. Después de esa revisión se hicieron estos ajustes, comprobados con fotogramas sueltos en los dos formatos:
  - escena 6: los rótulos PEQUEÑA y GRIS bajan y ya no se salen por arriba. Además, ahora todas las etiquetas ancladas al mundo se quedan siempre dentro de los márgenes;
  - escena 5, solo en vertical: el primer plano de la cara abre el ángulo para que se vea entera;
  - escena 14, solo en vertical: el primer plano de la lepisma se aleja para que se vea entera, con Pico y la espada detrás.
