# Producción diaria: 2 Shorts al día

Este es el proceso que se sigue cada día para sacar los 2 Shorts. Sirve igual si lo hace Claude con la tarea programada o si lo haces tú a mano.

**Tarea programada:** se ejecuta cada día a las 8:41 (hora de España) y prepara los 2 Shorts **del día siguiente**. Así siempre tienes un día de margen para revisarlos y programarlos.

## 0. Preparar el entorno (solo si el contenedor es nuevo)
```bash
pip install kokoro-onnx soundfile scipy pillow numpy
mkdir -p /home/user/tts && cd /home/user/tts
curl -sSLO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
curl -sSLO https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
```

## 1. Elegir los temas
1. Busca novedades de Minecraft de las últimas 24-48 h (snapshots, Preview de Bedrock, anuncios de Mojang). Si hay algo importante, uno de los dos vídeos es la noticia.
2. El resto sale de `temas.md`, en orden. Alterna guía y noticia o curiosidad.

## 2. Escribir el guion del Short (formato principal)
- Un archivo por Short: `src/shorts/NNN-slug.py` (dict `SHORT`). Copia uno existente.
- Pon las fuentes en un comentario. **Nada inventado**: lo que no esté confirmado se dice como tal. Las palabras en inglés se pronuncian según `PRON` (`src/audio.py`).
- **Duración: 30-50 s** (6-8 escenas de una o dos frases). La primera frase es el gancho: un error común, una promesa o un dato que sorprenda.
- **El gancho (primera frase) cumple estas tres cosas a la vez:**
  1. **Abre una incógnita** que solo se resuelve viendo el vídeo. Ej.: «Lo que había debajo era mortal».
  2. **Habla al espectador** con una pregunta o con «tú». Ej.: «¿Sabías que…?», «Imagina que…», «Si tienes…».
  3. **Usa una palabra con fuerza:** peligroso, secreto, imposible, el mayor, mortal… Sin inventar: si dices «el mayor» o «el más», tiene que ser verdad.
- **Cada Short debe tener al menos 3 escenas animadas** (`t="scene"`), además del título. Las tarjetas (`card`, `tip`, `stat`, `bullets`) completan la información.
- Escenas animadas 3D (`t="scene"`, con `badge`, `h`, `s` y `anim`), definidas en `src/anim.py`:
  - `mine`: el minero pica un bloque, se agrieta, se rompe y salen objetos. Parámetros: `ground` (grass, stone, deep, ice, nether, end, sand, sculk), `block=(arriba, lado)`, `drop` (sprite), `count`, `tool`.
  - `build`: los bloques caen uno a uno. `blocks=[(x, y, z, textura[, lado])]` (x y z van de -2 a 2; y de 1 hacia arriba; también admite "fence" y "torch"), `effect` ("portal" con `portal=(x0, x1, y0, y1, z)`, o "beam" con `beam=(x, y, z)`), `char`, `char_pos`, `cat=True`, `lava`, `water`. `night=0.75` (de noche, con luces) y `dawn=(t0, t1)`: entre esos segundos se hace de día (para «/time set day»). Texturas de cofre (`chest_top`, `chest_side`) y de caja de shulker (`shulker_top`, `shulker_side`).
    - Redstone sencilla: `(x, y, z, "door")` puerta de hierro de 2 bloques, `(x, y, z, "plate")` placa de presión de piedra (`"plate", "wood"` de madera: también la activa un objeto de `items` que cae encima) y `(x, y, z, "button")` botón en la cara delantera del bloque. La puerta se abre sola mientras alguien pisa una placa o durante 1 s tras pulsar el botón.
    - `walkers=[dict(skin="minero" o "zombi"…, path=[(fracción, x, z[, yaw]), …], press=[fracción], punch=[fracción])]`: personajes que caminan por la escena (las fracciones son de la duración de la escena). `press` pulsa el botón; `punch` golpea con la mano.
    - `prebuilt=N`: los N primeros bloques ya están puestos al empezar (`True`: todos).
  - `torch`: isla a oscuras con monstruos; se colocan antorchas y los monstruos desaparecen.
  - `explode`: una caja explosiva estalla. `wall=[...]`: la madera, la tierra y el cristal salen volando y la piedra aguanta. `shield=True`: el minero se protege con el escudo. `hero=True` (sin escudo): el minero no aguanta la explosión y desaparece en una nube de humo. `boom_t`: segundo en que explota; `char_pos`: dónde está el minero.
  - `mob`: un mob en la isla. `mob` (zombi, ahogado o frostbite), `held` (sprite), `action` (idle, walk, throw o storm), `projectile`, `hero=True`, `shield`, `water`, `mob_pos`, `mob_yaw`, `hero_pos` y `hero_yaw`. Con `action="storm"`: `act_t` (segundo del rayo) y `clear_t` (segundo en que para la lluvia).
  - `walk`: el minero camina y el paisaje pasa. `props=[(x, z, "tree" o (arriba, lado))]`. `fade_left=-2.2` difumina la tira por arriba a la izquierda para que no pase por detrás del texto.
  - `horde`: oleadas de enemigos (`mob`: saqueador, zombi…; `waves`, `per_wave`) que caen ante el minero (`held`, `hero_pos` para moverlo y que no se solape con los enemigos). `sweep=True`: los de cada oleada caen a la vez (barrido); `labels=False`: sin el letrero «OLEADA».
  - `mob` con `thrower="hero"` (el minero lanza el proyectil) y `cure=True` (el aldeano zombi se cura y pasa a aldeano).
  - `craft`: mesa de trabajo animada. `grid` (9 casillas con ("sprite", nombre), ("cube", textura) o None), `result` y `count`.
- Plantillas de tarjeta: `title`, `card`, `tip`, `stat`, `bullets`, `vs`, `mob`, `hotbar`, `ylevel`, `branch`. Opciones: `warn=True` (franjas de peligro) y `glint=True` (brillo de encantamiento).
- Para ver una escena antes de renderizar, saca un fotograma con `render_short.build_scene(...)` o usa la hoja de contactos con ffmpeg.
- La última frase termina con "Sígueme…": el botón «¡Sígueme!» aparece solo al final.
- Título de 100 caracteres como máximo, con un emoji, `#minecraft #shorts`.
- Renderizar: `python3 render_short.py NNN NNN` y `python3 branding.py shorts NNN NNN`.

## 2b. Vídeo largo (opcional)
- Un archivo por vídeo: `src/videos/NNN-slug.py`. Copia uno existente como plantilla y sigue la numeración.
- Al principio del archivo, en un comentario, pon las fuentes y la fecha en que se comprobó la información.
- **Nada inventado.** Lo que solo se ha visto en versiones de prueba se dice como tal ("en las snapshots…"). Si un dato no se puede comprobar, no entra.
- Duración: 1:45-3:00 (11-14 escenas). Los primeros 5 segundos tienen que enganchar: un problema, una promesa o un dato sorprendente.
- El texto de `say` es lo que dice la voz y aparece como subtítulo. Para las palabras en inglés, añade cómo se pronuncian en `PRON` (en `src/audio.py`).
- Plantillas de escena (`t`): `title`, `news`, `bullets`, `stat`, `tip`, `icon`, `vs`, `mob`, `hotbar`, `ylevel`, `branch`, `outro`.
  - Visuales disponibles: cubos `("cube", "textura")` y sprites `("sprite", "nombre")`. Puedes ver la lista en `src/art.py` (`tex()` y `SPRITE_MAPS`).
- Termina siempre con una escena `outro` que haga una pregunta para los comentarios + `OUTRO`.

## 3. Renderizar el vídeo largo (opcional)
```bash
cd src
python3 render.py NNN NNN      # vídeo(s) en videos/, subtítulos en subtitulos/
python3 branding.py NNN NNN    # miniatura en miniaturas/ y metadatos en metadatos/
```
Tarda unos 5-8 minutos por vídeo. Puedes lanzar los dos a la vez.

## Voz
- La voz se genera frase a frase con pausas naturales (`audio.speak_natural`), a velocidad 1.04, y pasa por una cadena de estudio (`audio.VOICE_FX`): ecualización, de-esser, compresión y una sala sutil.

## 4. Revisar antes de publicar
- Saca fotogramas de cada escena y comprueba que no haya textos cortados ni elementos que se solapen.
- Comprueba que el título, la miniatura y lo que se dice en el vídeo coinciden.
- Revisa la duración y los capítulos en `metadatos/NNN-....txt`.

## 5. Entregar
- Marca los temas como publicados en `temas.md`.
- Haz commit y push de: `src/shorts/`, `shorts/` (vídeos, portadas, subtítulos y metadatos) y `temas.md`.

## Horario de publicación recomendado (España)
| Vídeo | Hora | Por qué |
|---|---|---|
| 1 (guía) | 14:00 | Hora de comer y salida de clase |
| 2 (noticia o curiosidad) | 19:00 | Pico de audiencia de la tarde |

En YouTube Studio puedes subir los dos a la vez y programarlos con "Programar".
