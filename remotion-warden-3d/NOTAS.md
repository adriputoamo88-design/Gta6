# NOTAS — decisiones tomadas

El encargo pedía no hacer preguntas. Cuando algo no estaba claro, tomé la decisión más razonable y la dejo anotada aquí.

## Referencias y estilo
- **Referencias de animación:** con el encargo solo llegó el audio, ningún vídeo ni imagen de referencia. Por eso el estilo sale de tus indicaciones:
  - todo en planos 3D;
  - un personaje único, a color, en un mundo de bloques tipo Minecraft;
  - pantalla limpia, sin rótulos en los bordes;
  - edición «de profesional», con textos y gráficos solo donde ayudan.
- **Planos:** todo es 3D real (three.js dentro de Remotion), sin ilustraciones planas. Hay grúa, picado, contrapicado con la cámara inclinada, travelling lateral y frontal, temblores de cámara y acercamientos rápidos.
- **Montaje:**
  - Una escena por frase, 14 en total.
  - «Otro chillido.» y «Y otro.» son frases muy cortas (1,1 s y 0,9 s). Las monté como cortes rápidos a cada chillador para dar ritmo antes de que salga el Warden.
- **Pantalla limpia:**
  - Como mucho, un texto a la vez en la zona superior central.
  - Nada en los bordes: ni nombres de plano, ni marcas de canal, ni subtítulos continuos.
  - Los textos solo subrayan palabras clave de la voz: MORTAL, CIUDAD ANTIGUA, CHILLADOR DE SCULK, EL WARDEN, ES CIEGO, CAMINA AGACHADO, BOLA DE NIEVE, ¿TE HAS CRUZADO CON EL WARDEN?, CUÉNTAMELO y el botón ¡SÍGUEME!
- **Gráficos:**
  - **Aviso de chillidos:** cuatro casillas con forma de chillador, en la zona del titular. Se encienden una a una con cada chillido; la cuarta, en rojo.
  - **Ondas de sonido:** el ruido se dibuja como anillos turquesa que se abren por el suelo (pasos, sensores, la bola de nieve). Cada chillido son anillos azules que suben desde el bloque.
  - **Oscuridad:** cuando chilla el primer chillador, la luz baja, la niebla se acerca y una viñeta oscura late sobre la imagen.
  - **Check:** sobre el sensor que no detecta a Pico cuando camina agachado.
- **Nicho «Tecnología» y contenido de Minecraft:** el guion y tus indicaciones son claramente de Minecraft. El nicho lo apliqué a la estética: neón turquesa sobre negro azulado, gráficos limpios y tipografía gruesa. El campo `nicho` de `data/guion.json` dice «Tecnología», como pediste.

## Paleta (data/guion.json → config.colores)
| Uso | Color | Por qué |
|---|---|---|
| fondo | `#060B12` | Negro azulado de la oscuridad profunda. Color de las viñetas y del fundido. |
| principal | `#2DE2D0` | Turquesa sculk, el mismo tono que brilla en los bloques y en el pecho del Warden. Titulares informativos y consejos. |
| acento | `#FF3D6E` | Rojo alarma: peligro (MORTAL, EL WARDEN, ES CIEGO), la cuarta casilla del aviso y el botón de seguir. |
| texto | `#EEF6F7` | Blanco frío para los textos secundarios. |

## Personajes (originales)
- **Pico:** el mismo minero del vídeo anterior del canal, para que el personaje sea reconocible de una historia a otra.
  - Casco turquesa con lámpara que ilumina de verdad el escenario, barba, chaleco naranja con bandas reflectantes y peto vaquero.
  - Mueve la boca con la voz (`public/timing/boca.json`, calculado del audio) y parpadea.
  - Poses nuevas para este vídeo: correr, andar agachado, lanzar, mirar al suelo, susto (con cara de susto), encogerse de hombros y saludar.
- **El Warden:** construido bloque a bloque con colores y texturas propios. No usa ningún recurso del juego.
  - Casi tres bloques de alto y piel verde azulada muy oscura.
  - Cara sin ojos, porque es ciego.
  - Pecho abierto donde laten unas almas de luz, con doble latido.
  - Dos tentáculos en la cabeza que se abren y se iluminan cuando percibe una vibración.
  - Animaciones: salir del suelo, rugir, olfatear, andar y golpear.
- **El mundo:** todas las texturas son pixel art original dibujado por código: pizarra profunda, ladrillos, pizarra reforzada, sculk, sensores, chilladores, cofres, faroles de almas y nieve.
  - La ciudad está en una gran caverna: calle de baldosas, gran puerta de pizarra reforzada, torres, muros, un arco de entrada y un mirador desde donde Pico la descubre.
  - El gancho baja por un corte del terreno (hierba, tierra, piedra, una bolsa de lava, pizarra con sculk) hasta una ciudad diminuta en el fondo.

## Audio
- **Narración:** tu MP3 se copió a `public/audio/narracion.mp3`, con nombre sin espacios ni acentos.
  - Está normalizado a −16,5 LUFS integrados, con pico real de −1,6 dBTP, en dos pasadas de loudnorm.
  - Dura 46,785 s, así que cada composición tiene 1404 fotogramas a 30 fps.
  - El audio no tenía silencio al principio, así que no se recortó.
- **Música de fondo** (`public/audio/musica.mp3`), original y sintetizada para el vídeo. Sigue la historia por secciones:

  | Tramo | Música |
  |---|---|
  | Gancho y ciudad (0–11,9 s) | Dron grave en do menor y campanitas de sculk con eco. |
  | Chilladores (11,9–23,7 s) | Latido que se acelera, racimo disonante y un silbido que sube. |
  | El Warden (23,7–32,1 s) | Golpes graves al salir, al rugir y al atacar, y un racimo oscuro con trémolo. |
  | Consejos (32,1–41,3 s) | Pizzicato sigiloso, de puntillas. |
  | Cierre (41,3 s–final) | Arpegio luminoso en do mayor que se funde. |

  Cuando habla la voz, la música baja automáticamente (ducking), y se funde al final.
- **Efectos** (`public/audio/efectos/`), también originales y sintetizados: chillido, latido, retumbo, rugido, paso, golpe, muerte, lanzar, nieve, acierto, error, zumbido, sensor y brillo.

## Tiempos (public/timing/guion.json)
- **Cómo se calculan** (`npm run timing`):
  1. ffprobe mide la duración exacta.
  2. `silencedetect` (−35 dB, 0,25 s) encuentra las pausas de la voz.
  3. Una programación dinámica elige, en orden, las pausas que mejor encajan con el reparto proporcional al número de palabras.
  4. Si faltaran pausas, el reparto sería proporcional a las palabras.
- **Tramos:** son contiguos, el primero empieza en 0 y el último acaba exactamente en el final del audio.

| Escena | Animación | Tramo (s) |
|---|---|---|
| e01 | CiudadBajoTusPies | 0.00 – 5.87 |
| e02 | CiudadAntigua | 5.87 – 11.93 |
| e03 | PisaChillador | 11.93 – 16.67 |
| e04 | TodoMasOscuro | 16.67 – 19.45 |
| e05 | SiguioCorriendo | 19.45 – 21.76 |
| e06 | OtroChillido | 21.76 – 22.84 |
| e07 | YOtro | 22.84 – 23.71 |
| e08 | SaleElWarden | 23.71 – 27.46 |
| e09 | EsCiego | 27.46 – 29.75 |
| e10 | SinOportunidad | 29.75 – 32.07 |
| e11 | CaminaAgachado | 32.07 – 36.86 |
| e12 | BolaDeNieve | 36.86 – 41.32 |
| e13 | TeHasCruzado | 41.32 – 43.42 |
| e14 | Siguenos | 43.42 – 46.79 |

- **Sincronía con palabras:** dentro de cada escena, las acciones caen en palabras concretas de la voz, medidas con las pausas internas.
  - «muy por debajo de tus pies» → la cámara se hunde bajo el suelo.
  - «un solo ruido» → un anillo de sonido en la ciudad diminuta.
  - «mortal» → titular y latido.
  - «cofres con botín» → los cofres brillan.
  - «pisó» → Pico pisa el chillador.
  - «Chilló» → primer chillido, primera casilla del aviso.
  - «más oscuro» → baja la luz.
  - «Otro chillido» / «Y otro» → segunda y tercera casilla.
  - «Al cuarto» → cuarta casilla en rojo.
  - «el suelo tembló» → temblor y fragmentos.
  - «salió el Warden» → sale del suelo y ruge.
  - «por el ruido» → los tentáculos se iluminan.
  - «ninguna oportunidad» → el golpe.
  - «no te detecta» → check.
  - «lanza» → lanzamiento.
  - «lejos» → la bola cae.
  - «irá a buscar el ruido» → el Warden va hacia allí.
  - «sígueme» → botón.

  Los fotogramas exactos están comentados en `src/Animaciones.tsx`.
- **Si cambias la voz,** ejecuta `npm run timing`. Los tramos se recalculan solos, pero los fotogramas de sincronía de cada escena hay que revisarlos a mano.

## Formatos
- **Horizontal 1920×1080 y Vertical 1080×1920**, ambos a 30 fps. La duración se toma de `public/timing/guion.json`.
- **En vertical,** la misma escena se reencuadra sola para que no se corte nada importante:
  - la cámara se aleja (`kV`, 1,6 por defecto) o abre el ángulo (`fovV`);
  - algunas escenas miran a otro punto (`miraV`) para que entren los dos personajes, o para que el botón final no tape a Pico;
  - la imagen baja un poco para dejar sitio al titular, que tiene su propia zona, más alta y estrecha.
- **Dentro de la caverna,** alejar demasiado la cámara la metería en la roca. En esos planos se usa `kV` bajo con un ángulo más abierto.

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
- Se revisaron fotogramas de todas las escenas en horizontal y en vertical:
  - que ningún bloque tape la cámara;
  - que los textos no toquen los bordes ni tapen la cara de los personajes;
  - que el Warden se lea sobre el fondo oscuro;
  - que el botón final no tape a Pico.
- Se hicieron los dos renders completos y se comprobaron:
  - duración de 46,8 s (1404 fotogramas) en los dos formatos;
  - mezcla final a −15,9 LUFS con pico de −1,4 dBFS, sin saturar en los golpes ni en el rugido.
