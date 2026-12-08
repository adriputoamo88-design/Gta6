# NOTAS — decisiones tomadas

El encargo pedía no hacer preguntas. Cuando algo no estaba claro, tomé la decisión más razonable y la dejo anotada aquí.

## Referencias y estilo
- **Referencias de animación:** con el encargo solo llegó el audio, sin ningún vídeo ni imagen de referencia. El estilo sale de tus indicaciones:
  - todo en planos 3D;
  - un personaje único, a color, en un mundo de bloques tipo Minecraft;
  - pantalla limpia, sin rótulos en los bordes;
  - edición «de profesional», con textos y gráficos solo donde ayudan.
- **Planos:** todo es 3D real (three.js dentro de Remotion), sin ilustraciones planas. Hay:
  - grúa y picado;
  - contrapicado con la cámara inclinada;
  - travelling lateral y frontal;
  - primeros planos;
  - temblores de cámara y acercamientos rápidos.
- **Montaje:**
  - Una escena por frase, 21 en total.
  - «Y otro.» dura menos de un segundo, así que es un corte seco a un chillador que se enciende.
  - El vídeo empieza con un primer plano de la cara del Warden, y el último plano vuelve a ese mismo encuadre. Así el Short se puede ver en bucle sin salto.
- **Pantalla limpia:**
  - Como mucho, un texto a la vez, en la zona superior central.
  - Nada en los bordes: ni nombres de plano, ni marcas de canal, ni subtítulos continuos.
  - Los textos solo subrayan palabras clave de la voz:
    - ¿OYES ESO?, ESTÁS MUERTO, SIN OJOS;
    - EL WARDEN, CIEGO, ENORME, BUSCÁNDOLO;
    - VE AGACHADO, RUIDO LEJOS, ¡Y HUYE!;
    - ¿TE QUEDARÍAS A LUCHAR?, DÍMELO, y el botón ¡SÍGUEME!
- **Nicho «Tecnología» y contenido de Minecraft:** el guion y tus indicaciones son de Minecraft. El nicho lo apliqué a la estética: un HUD de sonar, con cian sobre negro azulado, ámbar de alarma, medidores, gráficos limpios y tipografía gruesa. El campo `nicho` de `data/guion.json` dice «Tecnología», como pediste.

## Paleta (data/guion.json → config.colores)
| Uso | Color | Por qué |
|---|---|---|
| fondo | `#04070F` | Negro azulado de la oscuridad profunda. Viñetas y fundidos. |
| principal | `#29D8FF` | Cian sonar, el mismo tono que brilla en el sculk y en las ondas de sonido. Titulares informativos y consejos. |
| acento | `#FFA21F` | Ámbar de alarma: peligro (ESTÁS MUERTO, EL WARDEN, ENORME), la cuarta casilla del aviso, la distancia y el botón. Contrasta con el cian sin parecer del mismo grupo. |
| texto | `#EEF4FF` | Blanco frío para los textos secundarios. |

## Gráficos
- **Aviso de chillidos:** cuatro casillas con forma de chillador, en la zona del titular. Se encienden una a una con cada chillido; la cuarta, en ámbar.
- **Ondas de sonido:** el ruido se ve como anillos cian que se abren por el suelo (pasos, sensores, la bola de nieve). Cada chillido son anillos que suben desde el bloque.
- **Medidor de ruido:** nueve barras con lectura en dB.
  - En «se agachó y no se movió» baja hasta casi cero.
  - En «se fue, agachado» oscila muy bajo con cada paso.
- **Distancia:** una etiqueta «N BLOQUES» entre Pico y el Warden, que va bajando mientras el Warden se acerca.
- **¡PLOF!:** un estallido de cómic sobre el punto donde cae la bola de nieve.
- **Check:** sobre el sensor que no detecta a Pico cuando camina agachado.
- **Peligro:** una viñeta ámbar que late como un corazón cuando el Warden está cerca.
- **Oscuridad:** cuando chilla el primer chillador, la luz baja, la niebla se acerca y una viñeta oscura late sobre la imagen.

## Personajes (originales)
- **Pico:** el minero del canal, el mismo personaje de los vídeos anteriores para que sea reconocible.
  - Casco con lámpara que ilumina el escenario de verdad, barba, chaleco naranja con bandas reflectantes y peto vaquero.
  - Mueve la boca con la voz (`public/timing/boca.json`, calculado del audio) y parpadea.
  - Poses: andar, correr, sigilo, agachado, mirar al suelo, susto, mirar alrededor, guardia, lanzar (también agachado) y saludar.
- **El Warden:** construido bloque a bloque con colores y texturas propios. No usa ningún recurso del juego.
  - Casi tres bloques de alto, piel verde azulada muy oscura y cara sin ojos.
  - En el pecho laten unas almas de luz.
  - Dos tentáculos en la cabeza que se iluminan cuando percibe una vibración.
  - Animaciones: salir de la tierra, rugir, olfatear, acechar y andar.
- **El mundo:** todas las texturas son pixel art original dibujado por código: pizarra profunda, sculk, alfombras de sculk, sensores, chilladores, espeleotemas, antorchas y nieve.
  - Pico baja por un túnel en escalera, iluminado por dos antorchas.
  - Al final del túnel hay una gran cueva cubierta de sculk, con columnas, estalactitas y estalagmitas.
  - La cueva tiene cuatro chilladores en el camino y sensores repartidos por el suelo.

## Audio
- **Narración:** tu MP3 se copió a `public/audio/narracion.mp3`, con un nombre sin espacios ni acentos.
  - Se normalizó con loudnorm a unos −17 LUFS integrados (−16,9 medidos), con un pico de −1,6 dBFS.
  - Dura 54,700 s, así que cada composición tiene 1641 fotogramas a 30 fps.
- **Música de fondo** (`public/audio/musica.mp3`): original, sintetizada para este vídeo. Sigue la historia por secciones:

  | Tramo | Música |
  |---|---|
  | Gancho (e01–e02) | Dron grave en do menor, latidos y un golpe en «estás muerto». |
  | Bajada y sculk (e03–e04) | Campanitas frías con eco que se apagan hacia «silencioso». |
  | Chilladores (e05–e09) | Latido que se acelera, un racimo disonante y un silbido que sube. |
  | El Warden (e10–e11) | Golpes graves al salir y al rugir, y un racimo oscuro con trémolo. |
  | Sigilo (e12–e16) | Casi silencio: un pulso grave, un tic de reloj y pizzicato de puntillas. |
  | Consejos (e17–e19) | Pulso más firme, todavía en menor. |
  | «Dímelo y sígueme» (e20) | Un arpegio corto y luminoso en do mayor. |
  | Final (e21) | Vuelven la oscuridad y el latido del principio, para que el bucle enlace. |

  Cuando habla la voz, la música baja automáticamente (ducking).
- **Efectos** (`public/audio/efectos/`): también originales y sintetizados.
  - chillido, latido, retumbo, rugido, olfateo y golpe;
  - paso, pasoSuave, lanzar, plof, sensor y acierto;
  - bajada, brillo, oscuridad y susto.

## Tiempos (public/timing/guion.json)
- **Cómo se calculan** (`npm run timing`):
  1. ffprobe mide la duración exacta.
  2. `silencedetect` (−35 dB, 0,2 s) encuentra las pausas de la voz.
  3. Una programación dinámica elige, en orden, las pausas que mejor encajan con el reparto proporcional al número de palabras. Las pausas que coinciden con signos de puntuación del guion pesan más; así los cortes caen entre frases y no a mitad de una.
  4. Si faltaran pausas, el reparto sería proporcional a las palabras.
- **Tramos:** son contiguos. El primero empieza en 0 y el último acaba exactamente al final del audio.

| Escena | Animación | Tramo (s) |
|---|---|---|
| e01 | OyesEso | 0.00 – 3.35 |
| e02 | MonstruoSinOjos | 3.35 – 7.92 |
| e03 | PicoBaja | 7.92 – 10.10 |
| e04 | TodoSculk | 10.10 – 13.19 |
| e05 | PisaBloqueRaro | 13.19 – 15.99 |
| e06 | OscuridadVista | 15.99 – 17.84 |
| e07 | OtroChillido | 17.84 – 20.09 |
| e08 | YOtro | 20.09 – 20.91 |
| e09 | SueloTiembla | 20.91 – 23.22 |
| e10 | SaleElWarden | 23.22 – 25.97 |
| e11 | CiegoEnorme | 25.97 – 28.99 |
| e12 | SeAgacha | 28.99 – 31.01 |
| e13 | Olfatea | 31.01 – 33.90 |
| e14 | LanzaBola | 33.90 – 36.24 |
| e15 | Plof | 36.24 – 38.76 |
| e16 | SeVaAgachado | 38.76 – 41.95 |
| e17 | VeAgachado | 41.95 – 44.79 |
| e18 | RuidoLejosHuye | 44.79 – 47.96 |
| e19 | QuedarteALuchar | 47.96 – 49.58 |
| e20 | DimeloSigueme | 49.58 – 51.45 |
| e21 | AlgoTeEscucha | 51.45 – 54.70 |

- **Sincronía con palabras:** dentro de cada escena, las acciones caen en palabras concretas de la voz, medidas con las pausas internas:
  - «si haces ruido» → onda de sonido;
  - «estás muerto» → el Warden se gira, ruge y sale el titular;
  - «sin ojos» → titular;
  - «azul» → el sculk se enciende;
  - «pisó» → Pico pisa el bloque;
  - «un chillido» → primera casilla del aviso;
  - «Otro chillido» / «Y otro» → segunda y tercera casilla;
  - «Al cuarto» → cuarta casilla en ámbar;
  - «temblar» → temblor;
  - «el Warden» → sale de la tierra y ruge;
  - «Ciego» / «Enorme» / «Y buscándolo» → un titular cada uno;
  - «no se movió» → el medidor cae a cero;
  - «cada vez más cerca» → la distancia baja;
  - «lanzó» → lanzamiento;
  - «¡Plof!» → la bola cae y aparece el estallido;
  - «se giró» → el Warden se gira hacia el ruido;
  - «agachado» → titular y check;
  - «huye» → Pico huye;
  - «sígueme» → botón;
  - «escuchando» → la cámara llega a la cara del Warden y sus tentáculos se iluminan.

  Los fotogramas exactos están en las constantes `R1`…`R21` de `src/Animaciones.tsx`.
- **Si cambias la voz,** ejecuta `npm run timing`. Los tramos se recalculan solos, pero los fotogramas de sincronía de cada escena hay que revisarlos a mano.

## Formatos
- **Horizontal 1920×1080 y Vertical 1080×1920**, ambos a 30 fps. La duración se toma de `public/timing/guion.json`.
- **En vertical,** la misma escena se reencuadra sola para que no se corte nada importante:
  - la cámara se aleja (`kV`) o abre el ángulo (`fovV`);
  - algunas escenas miran a otro punto (`miraV`) para que entren los dos personajes, o para que el botón final no tape a Pico;
  - la imagen baja un poco para dejar sitio al titular, que tiene su propia zona, más alta y estrecha.
- **Dentro de la cueva,** alejar demasiado la cámara la metería en la roca. En esos planos se usa un `kV` bajo con un ángulo más abierto. Un script de comprobación recorrió todos los fotogramas de los dos formatos para confirmar que la cámara nunca queda dentro de un bloque.

## Versiones
- Versiones exactas, sin `^` ni `~`:
  - `remotion`, `@remotion/cli`, `@remotion/three` y `@remotion/fonts` 4.0.548 (las cuatro idénticas);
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
- La cámara nunca queda dentro de la roca, en ningún fotograma de los dos formatos.
- Se revisaron fotogramas de todas las escenas en horizontal y en vertical:
  - que los textos no toquen los bordes ni tapen la cara de los personajes;
  - que el Warden y la bola de nieve se lean sobre el fondo oscuro;
  - que el botón final no tape a Pico.
- Se hicieron los dos renders completos y se comprobaron:
  - duración de 54,7 s (1641 fotogramas) en los dos formatos;
  - mezcla final a −16,1 LUFS, sin saturar. El «¡Plof!» llegaba a −0,3 dBFS, así que se bajó su volumen; ahora el pico queda por debajo de −1 dBFS.
