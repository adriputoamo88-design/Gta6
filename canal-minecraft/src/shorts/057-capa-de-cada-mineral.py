# -*- coding: utf-8 -*-
# Short guía (tema nuevo: la capa de cada mineral; los temas de temas.md siguen aplazados).
# Escrito el 14/12/2026 para publicar el 15/12/2026.
# Fuentes (búsqueda web del 14/12/2026; guías de distribución de minerales desde la 1.18 que coinciden entre sí:
# xgamingserver, supercraft, beebom, berrybyte, craftapedia; Java y Bedrock):
# - Desde la 1.18 el mundo va de la capa Y -64 a la 320 y cada mineral tiene una capa donde sale más (pico).
# - Hierro: pico en la Y 16 y un segundo pico en la Y 232, que solo existe en las montañas.
# - Oro: pico en la Y -16. En las tierras baldías hay oro extra entre la Y 32 y la 256.
# - Diamante y redstone: Y -59 en la práctica (la roca madre ocupa de la -64 a la -60).
# - Esmeralda: solo en biomas de montaña, con pico en la Y 232. Es el mineral más raro.
# - En Java la capa se ve con F3; en Bedrock, activando «Mostrar coordenadas».
# - No se da la capa del carbón: las fuentes no coinciden (95, 96 o 136).
SHORT = dict(
    slug="057-capa-de-cada-mineral",
    date="2026-12-15",
    theme="cueva",
    title="La CAPA SECRETA de cada mineral en Minecraft (el oro NO está donde crees) ⛏️ #minecraft #shorts",
    desc="En qué capa sale más cada mineral en Minecraft desde la 1.18: hierro, oro, diamante, redstone y esmeralda. Y cómo ver en qué capa estás.",
    tags=["minecraft", "capa de cada mineral", "mejor capa para minar", "donde encontrar oro minecraft", "capa diamantes", "esmeralda minecraft", "minecraft guia", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #mineria",
    scenes=[
        dict(t="title", h="LA CAPA DE CADA MINERAL", badge="GUÍA", splash="¡Apunta!", hero=("sprite", "pick_diamond"),
             say="¿Sabías que cada mineral tiene una capa secreta donde sale muchísimo más? Y el oro no está donde crees."),
        dict(t="card", badge="ANTES DE NADA", h="MIRA TU CAPA (Y)", s="F3 en Java · Coordenadas en Bedrock", hero=("sprite", "compass"),
             say="Primero, mira en qué capa estás: pulsa efe tres en Java, o activa las coordenadas en Bedrock. Es el número Y."),
        dict(t="scene", anim="mine", bs=178, oy=0.528, ground="stone", block=("iron_ore", None), drop="raw_iron", count=1, tool="pick_stone",
             badge="HIERRO", h="CAPA 16", s="Y en las montañas, en la 232",
             say="Hierro: en la capa dieciséis. Y en las montañas, también arriba, en la doscientos treinta y dos."),
        dict(t="scene", anim="mine", bs=178, oy=0.528, ground="deep", block=("deep_gold_ore", None), drop="raw_gold", count=1, tool="pick_iron",
             badge="ORO", h="CAPA -16", s="Y muchísimo más en las tierras baldías",
             say="Oro: en la capa menos dieciséis, bajo tierra. Y en las tierras baldías, sale muchísimo más."),
        dict(t="scene", anim="mine", bs=178, oy=0.528, ground="deep", block=("deep_diamond_ore", None), drop="diamond", count=1, tool="pick_iron",
             badge="DIAMANTE Y REDSTONE", h="CAPA -59", s="Justo encima de la roca madre",
             say="Diamante y redstone: en la capa menos cincuenta y nueve, justo encima de la roca madre."),
        dict(t="scene", anim="mine", bs=178, oy=0.528, ground="ice", block=("emerald_ore", None), drop="emerald", count=1, tool="pick_iron",
             badge="ESMERALDA", h="CAPA 232", s="Solo en las montañas",
             say="Y la esmeralda, la más rara: solo en las montañas, en la capa doscientos treinta y dos."),
        dict(t="card", h="¿CUÁL BUSCAS TÚ?", s="Dímelo en comentarios", hero=("sprite", "diamond"),
             say="¿Cuál buscas tú? Dímelo en comentarios, y sígueme para más guías."),
    ],
)
