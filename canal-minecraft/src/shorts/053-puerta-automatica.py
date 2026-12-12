# -*- coding: utf-8 -*-
# Short guía (temas.md, «Redstone para principiantes: puerta automática»).
# Escrito el 12/12/2026 para publicar el 13/12/2026.
# Fuentes (búsqueda web del 12/12/2026; Minecraft Wiki «Iron Door», «Pressure Plate» y «Button», y guías de redstone):
# - La puerta de hierro se fabrica con 6 lingotes de hierro en dos columnas de 3 en la mesa de trabajo. No se dice
#   cuántas puertas salen, porque las fuentes consultadas no lo confirman.
# - La puerta de hierro no se abre con la mano: necesita una señal de redstone (placa, botón, palanca…).
# - La placa de presión de piedra la activan los jugadores y los mobs (no los objetos). Por eso un zombi que pisa la
#   placa de fuera abre la puerta.
# - La placa de presión de madera la activa casi cualquier entidad, objetos sueltos incluidos.
# - El botón de piedra solo lo pueden pulsar los jugadores: los mobs no pulsan botones.
_WALL = [(x, y, 0, "stone_bricks") for y in (1, 2) for x in (-2, -1, 1, 2)]
_DOOR = [(0, 1, 0, "door")]
_COMMON = dict(t="scene", anim="build", ground="grass", bs=165, oy=0.56, drop=1.5, end_frac=0.25, prebuilt=len(_WALL) + 1)

SHORT = dict(
    slug="053-puerta-automatica",
    date="2026-12-13",
    theme="superficie",
    title="Puerta AUTOMÁTICA con 3 cosas (y el error que deja entrar a los zombis) 🚪 #minecraft #shorts",
    desc="Cómo hacer una puerta de hierro que se abre sola con placas de presión, el error peligroso que deja entrar a los zombis y cómo evitarlo con un botón.",
    tags=["minecraft", "puerta automatica minecraft", "redstone para principiantes", "puerta de hierro", "placa de presion", "boton minecraft", "minecraft trucos", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #redstone",
    scenes=[
        dict(t="title", h="PUERTA AUTOMÁTICA", badge="REDSTONE FÁCIL", splash="¡Solo 3 cosas!", hero=("sprite", "iron_door"),
             say="¿Sabías que puedes hacer una puerta que se abre sola? Pero hay un error peligroso que deja entrar a los zombis."),
        dict(t="scene", anim="craft", grid=[("sprite", "iron_ingot"), ("sprite", "iron_ingot"), None] * 3, result=("sprite", "iron_door"),
             badge="1 · LA PUERTA", h="PUERTA DE HIERRO", s="6 lingotes de hierro",
             say="Primero, la puerta de hierro: seis lingotes de hierro en la mesa de trabajo."),
        dict(_COMMON, blocks=_WALL + _DOOR,
             walkers=[dict(path=[(0.0, 1.4, 2.6), (0.3, 0.05, 1.0), (0.32, 0.05, 1.0, -90), (1.0, 0.05, 1.0, -90)], punch=[0.42, 0.56, 0.7])],
             badge="2 · NO SE ABRE CON LA MANO", h="NECESITA REDSTONE", s="Una señal: placa, botón o palanca",
             say="Esta puerta no se abre con la mano. Necesita una señal de redstone."),
        dict(_COMMON, blocks=_WALL + _DOOR + [(0, 1, 1, "plate"), (0, 1, -1, "plate")],
             walkers=[dict(path=[(0.0, 0.3, 2.7), (0.28, 0.0, 1.0), (0.45, 0.0, 1.0), (0.7, 0.0, -1.0), (0.85, 0.2, -1.9)])],
             badge="3 · PLACAS DE PRESIÓN", h="LA PISAS Y SE ABRE", s="Una de piedra a cada lado",
             say="Pon una placa de presión de piedra a cada lado. La pisas, y se abre sola."),
        dict(_COMMON, blocks=_WALL + _DOOR + [(0, 1, 1, "plate"), (0, 1, -1, "plate")], dark=0.35, warn=True,
             walkers=[dict(skin="zombi", path=[(0.0, 1.6, 2.7), (0.38, 0.0, 1.0), (0.5, 0.0, 1.0), (0.8, 0.0, -1.0), (0.95, -0.3, -1.9)])],
             badge="⚠ EL ERROR", h="LOS ZOMBIS TAMBIÉN PISAN", s="La placa de fuera les abre la puerta",
             say="Y aquí está el error: los zombis también pisan las placas. Si hay una fuera, les abres la puerta."),
        dict(_COMMON, blocks=_WALL + _DOOR + [(1, 1.6, 0, "button"), (0, 1, -1, "plate")],
             walkers=[dict(path=[(0.0, 1.5, 2.7), (0.25, 0.9, 1.15), (0.27, 0.9, 1.15, -90), (0.4, 0.9, 1.15, -90), (0.45, 0.1, 0.9),
                                 (0.6, 0.0, -1.0), (0.78, 0.2, -1.9)], press=[0.33])],
             badge="4 · LA SOLUCIÓN", h="FUERA, UN BOTÓN", s="Los monstruos no pulsan botones",
             say="La solución: fuera, pon un botón. Los monstruos no pueden pulsarlo. Dentro, deja la placa."),
        dict(_COMMON, blocks=_WALL + _DOOR + [(0, 1, 1, "plate", "wood")], char=False,
             items=[dict(name="apple", pos=(0, 0.75, 1), t0=1.6, size=0.5)],
             badge="TRUCO", h="LA PLACA DE MADERA", s="La activa hasta un objeto",
             say="Y ojo: la placa de madera la activa hasta un objeto que caiga encima. Sígueme para más trucos de redstone."),
    ],
)
