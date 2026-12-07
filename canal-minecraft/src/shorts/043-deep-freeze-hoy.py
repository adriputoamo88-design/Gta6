# -*- coding: utf-8 -*-
# Short de noticia para el día del lanzamiento. Escrito el 07/12/2026. Comprobado ese día (búsqueda web):
# - The Deep Freeze sale el martes 8 de diciembre de 2026 en Java (26.4) y Bedrock (26.70), en todas las plataformas.
#   Fuentes: anuncio de Mojang en minecraft.net del 04/12 (ver Short 040), Minecraft Wiki («Java Edition 26.4»:
#   lanzamiento previsto el 8 de diciembre de 2026), Sportskeeda, BisectHosting y otros.
# - Mojang no ha dado una hora: por eso el guion no da ninguna.
# - La Release Candidate 1 (03/12) sigue siendo la última versión de prueba de Java.
# Contenido (fuentes en src/videos/001-the-deep-freeze-novedades.py y Shorts 038 y 040):
# - El Frostbite vive en las partes más oscuras de las cuevas de hielo; sus golpes congelan y lanza bolas de hielo.
# - Hielo quebradizo (Brittle Ice): al pisarlo se agrieta y, si no te apartas, caes al barranco de abajo.
# - Ladrillos de hielo compacto y de nieve, y bloques de calcita.
# No se dice que las antorchas impidan que aparezca el Frostbite (no está comprobado): solo que vive en lo más oscuro.
SHORT = dict(
    slug="043-deep-freeze-hoy",
    date="2026-12-08",
    theme="hielo",
    title="¡HOY sale The Deep Freeze! 3 consejos para no MORIR en las cuevas de hielo 🧊 #minecraft #shorts",
    desc="The Deep Freeze sale hoy, martes 8 de diciembre, en Java (26.4) y Bedrock (26.70). Tres consejos para tu primera cueva de hielo: antorchas, el hielo quebradizo y el Frostbite.",
    tags=["minecraft", "the deep freeze", "minecraft 26.4", "cuevas de hielo", "frostbite minecraft", "actualizacion minecraft", "minecraft noticias", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #thedeepfreeze",
    scenes=[
        dict(t="title", h="¡HOY SALE!", badge="THE DEEP FREEZE", splash="¡Martes 8!", hero=("cube", "packed_ice"),
             say="¿Estás listo? Hoy sale The Deep Freeze, y te digo cómo no morir en tu primera cueva de hielo."),
        dict(t="card", badge="JAVA Y BEDROCK", h="LLEGA HOY", s="Java 26.4 · Bedrock 26.70 · hora sin confirmar", hero=("cube", "grass_top", "grass_side"),
             say="Llega hoy a Java y a Bedrock. Mojang no ha dicho la hora: si todavía no te sale, vuelve a mirar más tarde."),
        dict(t="scene", anim="torch", bs=189, oy=0.504, ground="ice", mob="frostbite", mobs=[(-1.8, -1.6, 200), (1.8, -1.6, 220), (1.8, 1.6, 250)], torches=[(-1.0, -0.9), (1.0, -1.1), (1.0, 0.9)],
             badge="CONSEJO 1", h="LLEVA ANTORCHAS", s="El Frostbite vive en lo más oscuro",
             say="Uno: lleva muchas antorchas. El Frostbite vive en las zonas más oscuras de las cuevas."),
        dict(t="scene", anim="mine", bs=178, oy=0.528, ground="ice", block=("ice", None), count=0, plus=False,
             badge="CONSEJO 2", h="SI CRUJE, APÁRTATE", s="El hielo quebradizo se rompe",
             say="Dos: si el hielo empieza a agrietarse, apártate rápido. Es hielo quebradizo, y debajo hay un barranco."),
        dict(t="scene", anim="mob", bs=176, oy=0.531, ground="ice", mob="frostbite", action="throw", projectile="iceball", hero=True, hero_held="sword_iron",
             mob_pos=(-1.0, 0.5, 0.7), mob_yaw=-30, hero_pos=(1.1, 0.5, -0.7), hero_yaw=150,
             badge="CONSEJO 3", h="OJO AL FROSTBITE", s="Te congela y te lanza bolas de hielo",
             say="Tres: no te confíes con el Frostbite. Sus golpes te congelan, y desde lejos te lanza bolas de hielo."),
        dict(t="card", badge="¿BAJAS HOY?", h="LAS CUEVAS DE HIELO", s="Más guías de The Deep Freeze, aquí", hero=("cube", "ice_bricks"),
             say="¿Vas a bajar hoy a las cuevas de hielo? Sígueme para más guías de The Deep Freeze."),
    ],
)
