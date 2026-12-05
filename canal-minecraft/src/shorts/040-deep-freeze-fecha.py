# -*- coding: utf-8 -*-
# Short de noticia. Comprobado el 05/12/2026:
# - Mojang, minecraft.net: artículo «deep-freeze-official-release-date» ("Play the Deep Freeze on December 8"),
#   publicado el 04/12/2026. Lo recogen también minecraft.pl ("Minecraft 26.4 Deep Freeze: release on December 8"),
#   Beebom, Sportskeeda, Neoteo y otros. (Desde el contenedor no se pudo abrir la página directamente; la fecha
#   y las versiones coinciden en todas las fuentes.)
# - Sale el martes 8 de diciembre de 2026 a la vez en Java (26.4) y en Bedrock (26.70), en todas las plataformas.
#   No se ha dado una hora.
# - La Release Candidate 1 de la 26.4 salió el 03/12 (Short 038).
# - Contenido (ver src/videos/001-the-deep-freeze-novedades.py y Short 001): cuevas de hielo, carámbanos, hielo
#   quebradizo que se rompe si te quedas encima, el Frostbite (zombi congelado que lanza bolas de hielo) y bloques
#   nuevos de hielo compacto, nieve y calcita.
SHORT = dict(
    slug="040-deep-freeze-fecha",
    date="2026-12-06",
    theme="hielo",
    title="¡YA ES OFICIAL! The Deep Freeze sale el 8 de diciembre 🧊 #minecraft #shorts",
    desc="Mojang ha confirmado la fecha de The Deep Freeze: el martes 8 de diciembre, a la vez en Java y en Bedrock. Qué llega: cuevas de hielo, hielo quebradizo, el Frostbite y bloques nuevos.",
    tags=["minecraft", "the deep freeze", "fecha the deep freeze", "minecraft 26.4", "minecraft noticias", "actualizacion minecraft", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #thedeepfreeze",
    scenes=[
        dict(t="title", h="¡YA TIENE FECHA!", badge="NOTICIA", splash="¡Es oficial!", hero=("cube", "packed_ice"),
             say="¿Sabías que The Deep Freeze ya tiene fecha oficial? Prepárate, porque llega este mismo martes."),
        dict(t="scene", anim="build", ground="ice", end_frac=0.7, char_pos=(-1.7, 0.5, 1.7),
             blocks=[(0, 1, 0, "packed_ice"), (1, 1, 0, "ice_bricks"), (0, 1, 1, "snow_bricks"), (0, 2, 0, "packed_ice"), (1, 2, 0, "ice_bricks"), (0, 3, 0, "packed_ice")],
             badge="OFICIAL", h="MARTES 8 DE DICIEMBRE", s="Lo ha anunciado Mojang",
             say="Mojang lo ha confirmado: The Deep Freeze sale el martes 8 de diciembre."),
        dict(t="card", badge="JAVA Y BEDROCK", h="EL MISMO DÍA", s="Java 26.4 y Bedrock 26.70, en todas las plataformas", hero=("cube", "grass_top", "grass_side"),
             say="Y llega el mismo día a Java y a Bedrock, en todas las plataformas."),
        dict(t="scene", anim="walk", ground="ice", fade_left=-2.2,
             props=[(2, 1, ("packed_ice", None)), (5, 1, ("ice", None)), (8, 1, ("calcite", None)), (11, 1, ("packed_ice", None))],
             badge="NUEVO BIOMA", h="CUEVAS DE HIELO", s="Con carámbanos y hielo que se rompe",
             say="Trae las cuevas de hielo, con carámbanos y un hielo quebradizo que se rompe si te quedas encima."),
        dict(t="scene", anim="mob", ground="ice", mob="frostbite", action="throw", projectile="iceball", hero=True, hero_held="sword_iron",
             mob_pos=(-1.0, 0.5, 0.7), mob_yaw=-30, hero_pos=(1.1, 0.5, -0.7), hero_yaw=150,
             badge="NUEVO ENEMIGO", h="EL FROSTBITE", s="Un zombi congelado que lanza bolas de hielo",
             say="Y el Frostbite, un zombi congelado que te lanza bolas de hielo."),
        dict(t="scene", anim="build", ground="ice", end_frac=0.75, char_pos=(-1.6, 0.5, 1.6),
             blocks=[(-1, 1, -1, "ice_bricks"), (0, 1, -1, "ice_bricks"), (1, 1, -1, "ice_bricks"), (-1, 2, -1, "snow_bricks"), (0, 2, -1, "snow_bricks"),
                     (1, 2, -1, "snow_bricks"), (1, 1, 0, "calcite"), (1, 1, 1, "calcite")],
             badge="PARA CONSTRUIR", h="BLOQUES NUEVOS", s="Ladrillos de hielo y de nieve, y calcita",
             say="Además, trae bloques nuevos para construir: ladrillos de hielo compacto y de nieve, y bloques de calcita."),
        dict(t="card", warn=True, h="HORA SIN CONFIRMAR", s="Mojang solo ha dado el día", hero=("sprite", "hourglass"), glowcol=(140, 210, 255),
             say="¿La hora? Mojang todavía no la ha dicho. Sígueme y te aviso en cuanto salga."),
    ],
)
