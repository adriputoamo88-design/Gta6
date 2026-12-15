# -*- coding: utf-8 -*-
# Short guía (tema nuevo: cómo invocar al Wither; los temas de temas.md siguen aplazados).
# Escrito el 15/12/2026 para publicar el 16/12/2026.
# Fuentes (búsqueda web del 15/12/2026; Minecraft Wiki «Wither» y guías de Windows Central, Beebom, Sportskeeda y
# Pro Game Guides; Java y Bedrock):
# - Se invoca con 4 bloques de arena de almas (o tierra de almas) en forma de T y 3 cabezas de esqueleto wither
#   encima. El último bloque que se pone tiene que ser una cabeza.
# - Las cabezas las sueltan los esqueletos wither (fortalezas del Nether) solo el 2,5 % de las veces. Con Botín
#   salen más (no se da la cifra exacta: las fuentes consultadas no la confirman).
# - Al aparecer, el Wither suelta una gran explosión y rompe todo lo que encuentra: hay que invocarlo lejos de casa.
# - Al derrotarlo suelta una estrella del Nether, que hace falta para el faro (ver el Short 012).
_T = [(0, 1, 0, "soul_sand"), (-1, 2, 0, "soul_sand"), (0, 2, 0, "soul_sand"), (1, 2, 0, "soul_sand")]
SHORT = dict(
    slug="059-invocar-wither",
    date="2026-12-16",
    theme="nether",
    title="Así se INVOCA al jefe más PELIGROSO de Minecraft (con solo 7 bloques) 💀 #minecraft #shorts",
    desc="Cómo invocar al Wither en Minecraft: dónde conseguir las 3 cabezas, la forma de T con arena de almas, la explosión al aparecer y el premio: la estrella del Nether.",
    tags=["minecraft", "wither", "como invocar al wither", "cabeza de esqueleto wither", "estrella del nether", "jefes minecraft", "minecraft guia", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #wither",
    scenes=[
        dict(t="title", h="INVOCA AL WITHER", badge="GUÍA", splash="¡Peligro!", hero=("sprite", "wither_skull"),
             say="¿Sabías que puedes invocar al jefe más peligroso de Minecraft con solo siete bloques? Así se hace."),
        dict(t="scene", anim="horde", ground="nether", bs=150, oy=0.6, mob="esqueleto_wither", mob_held="sword_stone", waves=2, per_wave=2,
             held="sword_diamond", labels=False, hero_pos=(1.7, 0.5, -0.3),
             badge="1 · LAS 3 CABEZAS", h="SOLO UN 2,5 %", s="En las fortalezas del Nether",
             say="Primero, tres cabezas de esqueleto wither. Están en las fortalezas del Nether, y solo sueltan la cabeza un dos coma cinco por ciento de las veces. Con Botín, caen más."),
        dict(t="scene", anim="build", ground="grass", bs=150, oy=0.6, dark=0.25, blocks=_T, drop=2.0, end_frac=0.35, char_pos=(-1.6, 0.5, 1.8),
             items=[dict(name="wither_skull", pos=(-1, 2.95, 0), t0=0.45), dict(name="wither_skull", pos=(1, 2.95, 0), t0=0.55), dict(name="wither_skull", pos=(0, 2.95, 0), t0=0.65)],
             badge="2 · LA FORMA", h="FORMA DE T", s="4 de arena de almas + 3 cabezas",
             say="Pon cuatro bloques de arena de almas en forma de T, y encima, las tres cabezas. La última que pongas tiene que ser una cabeza."),
        dict(t="scene", anim="explode", no_crate=True, crate=(0, 1.6, 0), boom_t=2.6, weak=["planks", "soul_sand", "log"], dark=0.25,
             wall=_T + [(-2, 1, -2, "planks"), (-2, 2, -2, "planks"), (-1, 1, -2, "planks"), (2, 1, -1, "log"), (2, 2, -1, "log")],
             badge="3 · CUIDADO", h="¡EXPLOTA!", s="Invócalo lejos de tu casa",
             say="Cuidado: al aparecer, suelta una gran explosión y rompe todo a su paso. Invócalo lejos de tu casa."),
        dict(t="scene", anim="build", ground="grass", bs=150, oy=0.6, night=0.6, char_pos=(-1.6, 0.5, 1.8),
             blocks=[(x, 1, z, "iron_block") for x in (-1, 0, 1) for z in (-1, 0, 1)] + [(0, 2, 0, "beacon")], prebuilt=9,
             effect="beam", beam=(0, 2, 0),
             badge="EL PREMIO", h="¡UN FARO!", s="Su estrella del Nether es para el faro",
             say="Si lo derrotas, suelta una estrella del Nether: justo lo que necesitas para hacer un faro."),
        dict(t="card", h="¿TE ATREVES?", s="Dímelo en comentarios", hero=("sprite", "wither_skull"),
             say="¿Te atreverías a invocarlo? Dímelo en comentarios, y sígueme para más guías."),
    ],
)
