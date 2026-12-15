# -*- coding: utf-8 -*-
# Short de curiosidades (tema nuevo: qué aguanta una explosión; el Short 032 ya dijo que la piedra aguanta más que
# la madera o la tierra).
# Escrito el 15/12/2026 para publicar el 16/12/2026.
# Fuentes (búsqueda web del 15/12/2026; Minecraft Wiki «Blast Resistance», «TNT» y «Explosion», y guías de
# Sportskeeda y CyberPost):
# - La dinamita (y el creeper) que explota dentro del agua no rompe bloques, pero sí hace daño a los seres vivos.
#   Es igual en Java y en Bedrock (la «dinamita submarina» de Bedrock es otra cosa, de las funciones de Educación).
# - La obsidiana aguanta la explosión de la dinamita y de los creepers (resistencia a explosiones 1200 en Java). Solo
#   la rompen los ataques del Wither (no se dice en el guion). Las fuentes no coinciden en la cifra exacta.
# - La roca madre no la rompe ninguna explosión.
# - La madera y la tierra saltan con cualquier explosión.
SHORT = dict(
    slug="060-que-aguanta-explosion",
    date="2026-12-16",
    theme="superficie",
    title="El SITIO SECRETO donde la dinamita NO rompe NADA en Minecraft 🧨 #minecraft #shorts",
    desc="Qué bloques aguantan una explosión en Minecraft: la madera y la tierra saltan, la obsidiana aguanta, la roca madre es indestructible… y bajo el agua la dinamita no rompe nada.",
    tags=["minecraft", "dinamita minecraft", "tnt minecraft", "obsidiana", "resistencia a explosiones", "creeper", "minecraft curiosidades", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #dinamita",
    scenes=[
        dict(t="title", h="¿QUÉ AGUANTA LA DINAMITA?", badge="SECRETO", splash="¡Boom!", hero=("cube", "crate_top", "crate_side"),
             say="¿Sabías que hay un sitio secreto donde la dinamita explota… y no rompe ni un solo bloque?"),
        dict(t="scene", anim="explode", wall=[(-2, 1, 0, "planks"), (-2, 2, 0, "planks"), (-2, 1, 1, "planks"), (0, 1, -2, "dirt"), (1, 1, -2, "dirt"), (0, 2, -2, "dirt")],
             badge="NO AGUANTAN", h="MADERA Y TIERRA", s="Salen volando",
             say="La madera y la tierra salen volando con cualquier explosión."),
        dict(t="scene", anim="explode", wall=[(-2, 1, 0, "obsidian"), (-2, 2, 0, "obsidian"), (-2, 1, 1, "obsidian"), (0, 1, -2, "obsidian"), (1, 1, -2, "obsidian"), (0, 2, -2, "obsidian")],
             badge="AGUANTA", h="LA OBSIDIANA", s="Ni la dinamita ni los creepers",
             say="Pero la obsidiana aguanta la dinamita y los creepers, aunque exploten justo al lado."),
        dict(t="scene", anim="explode", in_water=True, crate=(0, 0.75, 0), bs=175, oy=0.55, water=[(x, z) for x in (-1, 0, 1) for z in (-1, 0, 1)],
             wall=[(-2, 1, 0, "planks"), (-2, 2, 0, "planks"), (-2, 1, 1, "planks"), (0, 1, -2, "dirt"), (1, 1, -2, "dirt"), (0, 2, -2, "dirt")],
             badge="EL SECRETO", h="BAJO EL AGUA", s="No rompe nada… pero sí hace daño",
             say="Y el secreto: si la dinamita, o un creeper, explota dentro del agua, no rompe ni un bloque. Eso sí, te sigue haciendo daño."),
        dict(t="card", badge="INDESTRUCTIBLE", h="LA ROCA MADRE", s="Ninguna explosión la rompe", hero=("cube", "bedrock"),
             say="Y la roca madre, el fondo del mundo, no la rompe ninguna explosión."),
        dict(t="card", h="¿LO SABÍAS?", s="Dímelo en comentarios", hero=("cube", "obsidian"),
             say="¿Lo sabías? Dímelo en comentarios, y sígueme para más secretos."),
    ],
)
