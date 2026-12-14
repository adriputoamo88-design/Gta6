# -*- coding: utf-8 -*-
# Short de curiosidades (tema nuevo: secretos de la lava; los temas de temas.md siguen aplazados).
# Escrito el 14/12/2026 para publicar el 15/12/2026.
# Fuentes (búsqueda web del 14/12/2026; Minecraft Wiki «Lava» y «Netherite» y su réplica, informes de Mojang
# MC-171025 y MCPE-65417):
# - Los objetos de netherita (y la chatarra y los restos antiguos) no se queman en el fuego ni en la lava: Mojang lo
#   dio como «funciona como se espera». En Java flotan; en Bedrock hay informes de que se hunden, así que el guion
#   solo dice que no se queman.
# - Un cubo de lava en el horno dura 1000 segundos: funde 100 objetos. Es el combustible que más dura.
# - En el Nether la lava llega más lejos: 8 bloques contando la fuente, frente a 4 en el mundo normal (la wiki).
#   Que fluya más rápido no se dice: hay fuentes que lo discuten.
# - La poción de resistencia al fuego evita el daño del fuego y de la lava.
SHORT = dict(
    slug="058-secretos-de-la-lava",
    date="2026-12-15",
    theme="superficie",
    title="Lo ÚNICO que la LAVA no puede quemar en Minecraft (y 3 secretos más) 🔥 #minecraft #shorts",
    desc="Cuatro secretos de la lava en Minecraft: lo único que no se quema, el mejor combustible, por qué en el Nether llega el doble de lejos y cómo nadar en ella.",
    tags=["minecraft", "lava minecraft", "netherita", "secretos minecraft", "resistencia al fuego", "nether", "minecraft curiosidades", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #curiosidadesminecraft",
    scenes=[
        dict(t="title", h="LA LAVA", badge="4 SECRETOS", splash="¡El 1º sorprende!", hero=("sprite", "bucket_lava"),
             say="¿Sabías que hay un material imposible de quemar, ni siquiera con lava? Te cuento este y tres secretos más."),
        dict(t="scene", anim="build", ground="nether", bs=170, oy=0.55, lava=[(x, z) for x in (-1, 0, 1) for z in (-1, 0, 1)],
             blocks=[(-2, 1, -2, "netherrack"), (2, 1, -2, "netherrack"), (-2, 1, -1, "netherrack")], prebuilt=True, char_pos=(-1.6, 0.5, 1.7),
             items=[dict(name="sword_diamond", pos=(-0.4, 0.7, 0.4), t0=0.7, burn=True, burn_after=1.3), dict(name="sword_netherite", pos=(0.6, 0.7, -0.3), t0=2.6)],
             badge="1 · NETHERITA", h="NO SE QUEMA", s="Ni en el fuego ni en la lava",
             say="Uno: si tiras una espada de diamante a la lava, se quema. Pero los objetos de netherita no se queman nunca."),
        dict(t="card", badge="2 · COMBUSTIBLE", h="100 OBJETOS", s="Con un solo cubo de lava en el horno", hero=("sprite", "bucket_lava"), glowcol=(255, 140, 40),
             say="Dos: un solo cubo de lava en el horno funde cien objetos. Es el combustible que más dura."),
        dict(t="scene", anim="build", ground="nether", bs=118, oy=0.6, nx=4, nz=1, char=False,
             blocks=[(-4, 0, 0, "lava")] + [(x, 0, 0, "lava", "fill") for x in range(-3, 4)], prebuilt=1,
             at=[0.15 + 0.08 * i for i in range(7)],
             badge="3 · EN EL NETHER", h="¡EL DOBLE!", s="8 bloques en el Nether, 4 en el mundo normal",
             say="Tres: en el Nether, la lava llega el doble de lejos. Ocho bloques, y en el mundo normal, solo cuatro. Cuidado al picar."),
        dict(t="scene", anim="build", ground="nether", bs=165, oy=0.56, lava=[(x, z) for x in (-1, 0, 1) for z in (-1, 0, 1)],
             blocks=[(-2, 1, 2, "netherrack"), (2, 1, -2, "netherrack")], prebuilt=True,
             walkers=[dict(skin="minero", held="potion_fire", aura=(255, 150, 50), path=[(0.0, -2.0, -1.6, 0), (0.12, -2.0, -1.6), (0.8, 1.8, 1.2), (1.0, 1.8, 1.2, 45)])],
             badge="4 · NADAR EN LAVA", h="¡SIN DAÑO!", s="Con poción de resistencia al fuego",
             say="Cuatro: con una poción de resistencia al fuego, la lava no te hace daño. Puedes hasta nadar en ella."),
        dict(t="card", h="¿CUÁL NO SABÍAS?", s="Dímelo en comentarios", hero=("sprite", "bucket_lava"),
             say="¿Cuál no sabías? Dímelo en comentarios, y sígueme para más secretos."),
    ],
)
