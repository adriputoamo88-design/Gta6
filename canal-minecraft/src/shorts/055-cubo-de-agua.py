# -*- coding: utf-8 -*-
# Short guía (temas.md, «5 usos del cubo de agua que te salvan»).
# Escrito el 13/12/2026 para publicar el 14/12/2026.
# Fuentes (búsqueda web del 13/12/2026; Minecraft Wiki «Water», «Water Bucket», «Bubble Column», «Soul Sand»,
# «Obsidian» y «Nether portal»; Java y Bedrock):
# - Caer en agua de cualquier profundidad anula el daño de caída, desde cualquier altura. Por eso, si pones el agua
#   justo antes de tocar el suelo, no te haces daño.
# - Agua infinita: un bloque de agua que fluye y toca 2 o más fuentes (sobre un bloque sólido) se convierte en
#   fuente. Con un hoyo de 2x2 y dos cubos en esquinas opuestas se llena solo, y lo que sacas se vuelve a llenar.
# - Si el agua toca una fuente de lava (lava quieta), la lava se convierte en obsidiana. Con este truco se hace el
#   marco del portal en su sitio, sin pico de diamante (ver el Short 027).
# - La arena de almas debajo de una columna de fuentes de agua crea una columna de burbujas que empuja hacia arriba
#   (el bloque de magma, al revés, tira hacia abajo).
# - Meterse en el agua apaga el fuego del jugador al momento.
# - No se dice que el agua se evapore en el Nether ni nada sobre la lava infinita: no hace falta y no se comprobó aquí.
_RING = [(x, 1, z, "grass_top", "grass_side") for x in (-1, 0, 1, 2) for z in (-1, 0, 1, 2) if not (x in (0, 1) and z in (0, 1))]
_FRAME = [(0, 1, -1, "obsidian"), (1, 1, -1, "obsidian")] + [(x, y, -1, "obsidian") for y in (2, 3, 4) for x in (-1, 2)] \
         + [(0, 5, -1, "obsidian"), (1, 5, -1, "obsidian")]
_TUBE = [(-1, y, 0, "glass") for y in range(1, 6)] + [(0, y, -1, "glass") for y in range(1, 6)]
SHORT = dict(
    slug="055-cubo-de-agua",
    date="2026-12-14",
    theme="superficie",
    title="5 USOS SECRETOS del cubo de agua (el 1º te salva de una caída MORTAL) 🪣 #minecraft #shorts",
    desc="Cinco usos del cubo de agua que te salvan la partida en Minecraft: caídas sin daño, agua infinita, obsidiana para el portal, ascensor de burbujas y apagar el fuego.",
    tags=["minecraft", "cubo de agua", "trucos minecraft", "agua infinita minecraft", "ascensor de burbujas", "obsidiana con agua y lava", "minecraft supervivencia", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #trucosminecraft",
    scenes=[
        dict(t="title", h="5 USOS DEL CUBO DE AGUA", badge="GUÍA", splash="¡El 1º salva vidas!", hero=("sprite", "bucket_water"),
             say="¿Sabías que un simple cubo de agua te salva de una caída mortal, desde cualquier altura? Te enseño cinco usos que te salvan la partida."),
        dict(t="scene", anim="build", bs=120, oy=0.7, water=[(0, 0), (1, 0), (0, 1)], blocks=[(-1, y, -1, "stone") for y in range(1, 6)], prebuilt=True,
             tool="bucket_water", char_path=[(0.0, -1.0, 5.5, -1.0), (0.3, -1.0, 5.5, -1.0), (0.36, -0.5, 5.9, -0.5), (0.55, 0.4, 0.5, 0.4)],
             char_depth=3.0, char_yaw=45, splash=[0.55],
             badge="1 · CAÍDAS", h="AGUA ABAJO: 0 DAÑO", s="Da igual la altura",
             say="Uno: si caes desde muy alto, pon el agua justo antes de tocar el suelo. Caer en agua no hace daño, da igual la altura."),
        dict(t="scene", anim="build", bs=150, oy=0.6, blocks=_RING + [(0, 1, 0, "water"), (1, 1, 1, "water"), (1, 1, 0, "water", "fill"), (0, 1, 1, "water", "fill")],
             prebuilt=len(_RING), at=[0.2, 0.38, 0.52, 0.52], drop=1.5, tool="bucket_water", char_pos=(-1.6, 0.5, 2.6),
             badge="2 · AGUA INFINITA", h="HOYO DE 2×2", s="2 cubos en esquinas opuestas",
             say="Dos: agua infinita. Cava un hoyo de dos por dos y echa dos cubos en esquinas opuestas. Se llena solo, y nunca se acaba."),
        dict(t="scene", anim="build", bs=120, oy=0.7, lava=[(0, 1), (1, 1)], water=[(-1, 1)], blocks=_FRAME, drop=2.0, end_frac=0.55,
             effect="portal", portal=(0, 1, 2, 4, -1), tool="bucket_water", char_pos=(-1.6, 0.5, 1.8),
             badge="3 · OBSIDIANA", h="AGUA + LAVA = OBSIDIANA", s="El portal, sin pico de diamante",
             say="Tres: echa agua sobre lava quieta y se convierte en obsidiana. Así haces el portal del Nether sin pico de diamante."),
        dict(t="scene", anim="build", bs=120, oy=0.7, blocks=_TUBE + [(0, 1, 0, "soul_sand")] + [(0, y, 0, "water", "fill") for y in range(2, 6)],
             prebuilt=len(_TUBE), at=[0.12, 0.25, 0.29, 0.33, 0.37], drop=2.0, bubbles=(0, 0, 1.5, 5.5),
             char_path=[(0.0, 0.0, 1.5, 0.0), (0.45, 0.0, 1.5, 0.0), (0.8, 0.0, 6.0, 0.0)], char_depth=4.0, char_yaw=45,
             badge="4 · ASCENSOR", h="ASCENSOR DE BURBUJAS", s="Arena de almas abajo: ¡sube!",
             say="Cuatro: pon arena de almas debajo de una columna de agua, y tendrás un ascensor de burbujas que te sube a toda velocidad."),
        dict(t="card", badge="5 · FUEGO", h="¿EN LLAMAS? ¡AL AGUA!", s="El agua te apaga al momento", hero=("sprite", "bucket_water"), glowcol=(90, 160, 255),
             say="Cinco: si estás en llamas, pon agua a tus pies y el fuego se apaga al momento."),
        dict(t="card", h="¿CUÁL NO CONOCÍAS?", s="Dímelo en comentarios", hero=("sprite", "bucket_water"),
             say="¿Cuál no conocías? Dímelo en comentarios, y sígueme para más trucos."),
    ],
)
