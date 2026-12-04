# -*- coding: utf-8 -*-
# Short de noticia. Comprobado el 04/12/2026:
# - Minecraft Wiki, "Java Edition 26.4 Release Candidate 1": publicada el 03/12/2026 (26.4-rc-1 en el lanzador).
#   Es la primera release candidate de la 26.4 (The Deep Freeze). Corrige 2 errores: MC-313701 (los dispensadores que
#   disparaban proyectiles con muchísima potencia podían colgar el servidor) y MC-313660 (sonido de romper la cama de paja).
# - minecraft.pl, "Minecraft 26.4 Release Candidate 1: the last step before Deep Freeze": si no aparecen errores
#   críticos, será la versión final de la 26.4. (Es la fórmula habitual de Mojang en sus release candidates.)
# - Antes salieron la Pre-Release 1 (24/11), la 2 (27/11) y la 3 (01/12).
# - Fecha: Mojang no ha anunciado el día. Se mantiene lo dicho en el Short 019: lo oficial es "antes de fin de año".
# - Contenido de The Deep Freeze: ver src/shorts/001-the-deep-freeze.py (cuevas de hielo, carámbanos, hielo
#   quebradizo y el Frostbite, que lanza bolas de hielo).
SHORT = dict(
    slug="038-deep-freeze-release-candidate",
    date="2026-12-05",
    theme="hielo",
    title="THE DEEP FREEZE, a un paso: sale la Release Candidate 🧊 #minecraft #shorts",
    desc="Mojang ha publicado la Release Candidate 1 de Minecraft 26.4 (The Deep Freeze) para Java: la última prueba antes de la versión final. Qué significa, qué arregla y qué se sabe de la fecha.",
    tags=["minecraft", "the deep freeze", "minecraft 26.4", "release candidate", "minecraft noticias", "actualizacion minecraft", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #thedeepfreeze",
    scenes=[
        dict(t="title", h="¡ÚLTIMA PRUEBA!", badge="NOTICIA", splash="¡Release Candidate!", hero=("cube", "packed_ice"),
             say="¿Sabías que The Deep Freeze ya está en su última prueba antes de salir? Te cuento qué significa."),
        dict(t="scene", anim="build", ground="ice", end_frac=0.7, char_pos=(-1.7, 0.5, 1.7),
             blocks=[(0, 1, 0, "packed_ice"), (1, 1, 0, "ice_bricks"), (0, 1, 1, "snow_bricks"), (0, 2, 0, "packed_ice"), (1, 2, 0, "ice_bricks"), (0, 3, 0, "packed_ice")],
             badge="3 DE DICIEMBRE", h="26.4 RELEASE CANDIDATE 1", s="Para Java Edition",
             say="El 3 de diciembre, Mojang publicó la Release Candidate 1 de la 26.4 para Java."),
        dict(t="card", badge="¿QUÉ SIGNIFICA?", h="LA VERSIÓN CANDIDATA", s="Si no aparecen errores graves, será la versión final", hero=("sprite", "hourglass"),
             say="Es la versión candidata: si no aparecen errores graves, será la versión final. Solo corrige dos fallos."),
        dict(t="scene", anim="walk", ground="ice", fade_left=-2.2,
             props=[(2, 1, ("packed_ice", None)), (5, 1, ("ice", None)), (8, 1, ("calcite", None)), (11, 1, ("packed_ice", None))],
             badge="LO QUE LLEGA", h="CUEVAS DE HIELO", s="Con carámbanos y hielo que se rompe",
             say="Y con ella llegan las cuevas de hielo, con carámbanos que caen y hielo que se rompe bajo tus pies."),
        dict(t="scene", anim="mob", ground="ice", mob="frostbite", action="throw", projectile="iceball", hero=True, hero_held="sword_iron",
             mob_pos=(-1.0, 0.5, 0.7), mob_yaw=-30, hero_pos=(1.1, 0.5, -0.7), hero_yaw=150,
             badge="NUEVO ENEMIGO", h="EL FROSTBITE", s="Un zombi congelado que lanza bolas de hielo",
             say="Y el Frostbite, un zombi congelado que te lanza bolas de hielo."),
        dict(t="card", warn=True, h="FECHA SIN CONFIRMAR", s="Lo oficial: antes de que acabe el año", hero=("sprite", "hourglass"), glowcol=(140, 210, 255),
             say="¿La fecha? Mojang todavía no la ha dado. Lo oficial es que llega antes de fin de año. Sígueme y te aviso en cuanto salga."),
    ],
)
