# -*- coding: utf-8 -*-
# Short de guía. Comprobado el 02/12/2026 (desde la 1.21, Java y Bedrock; Sportskeeda, esports.net, thespike.gg, Minecraft Wiki):
# - El capitán de una patrulla (saqueador con estandarte) suelta una botella ominosa si lo matas fuera de una incursión.
# - Al beberla obtienes Mal presagio; al entrar en una aldea pasa a Presagio de incursión y a los 30 s empieza la incursión.
# - Oleadas: 3 en fácil, 5 en normal y 7 en difícil.
# - Recompensas: efecto Héroe de la aldea (descuentos con los aldeanos); los evocadores sueltan el tótem de la inmortalidad.
SHORT = dict(
    slug="033-incursiones",
    date="2026-12-03",
    theme="superficie",
    title="Cómo ganar una INCURSIÓN en Minecraft (y sus premios) ⚔️ #minecraft #shorts",
    desc="Cómo se empieza una incursión desde la 1.21 (botella ominosa), cuántas oleadas tiene según la dificultad y qué ganas: el tótem de la inmortalidad y descuentos de héroe.",
    tags=["minecraft", "incursiones minecraft", "raid minecraft", "botella ominosa", "heroe de la aldea", "totem de la inmortalidad", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #incursion",
    scenes=[
        dict(t="title", h="INCURSIONES", badge="GUÍA", splash="¡Defiende!", hero=("sprite", "ominous_bottle"),
             say="Así se gana una incursión en Minecraft, y estos son sus premios."),
        dict(t="scene", anim="mob", mob="saqueador", held="bow", action="walk", mob_pos=(0.0, 0.5, 0.0),
             badge="PASO 1", h="EL CAPITÁN", s="El saqueador con estandarte suelta una botella ominosa",
             say="Primero, derrota al capitán de una patrulla de saqueadores, el que lleva el estandarte. Te soltará una botella ominosa."),
        dict(t="scene", anim="build", blocks=[(-1, 1, -1, "planks"), (0, 1, -1, "planks"), (1, 1, -1, "planks"), (-1, 2, -1, "planks"), (1, 2, -1, "planks"),
                                             (-1, 1, 0, "planks"), (-1, 2, 0, "planks"), (0, 2, -1, "log_top", "log")], char_pos=(0.9, 0.5, 1.2),
             badge="PASO 2", h="BÉBELA EN UNA ALDEA", s="A los 30 segundos empieza la incursión",
             say="Bébetela y entra en una aldea. A los treinta segundos, empieza la incursión."),
        dict(t="scene", anim="horde", mob="saqueador", waves=2, per_wave=3, held="sword_iron",
             badge="¡DEFIENDE!", h="LLEGAN POR OLEADAS", s="Fácil: 3 · Normal: 5 · Difícil: 7",
             say="Los enemigos llegan por oleadas: tres en fácil, cinco en normal y siete en difícil. Protege a los aldeanos hasta acabar con todos."),
        dict(t="card", badge="PREMIO", h="TÓTEM DE LA INMORTALIDAD", s="Lo sueltan los evocadores: te salva de morir", hero=("sprite", "totem"),
             say="El premio: los evocadores sueltan el tótem de la inmortalidad, que te salva de morir una vez."),
        dict(t="card", badge="Y ADEMÁS", h="HÉROE DE LA ALDEA", s="Descuentazos con los aldeanos", hero=("sprite", "emerald"),
             say="Y al ganar, eres el héroe de la aldea: los aldeanos te harán grandes descuentos. Sígueme para más guías."),
    ],
)
