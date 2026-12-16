# -*- coding: utf-8 -*-
# Short de curiosidades (tema nuevo: por qué algunos zombis no arden al sol; los temas de temas.md siguen aplazados).
# Escrito el 16/12/2026 para publicar el 17/12/2026.
# Fuentes (búsqueda web del 16/12/2026; Minecraft Wiki «Zombie», «Husk» y «Undead», y guías de Sportskeeda y
# games.gg; Java y Bedrock):
# - Los zombis y los esqueletos arden de día al sol, hasta morir.
# - Si llevan casco no arden, pero el casco se va gastando al sol y, cuando se rompe, arden.
# - Si están en el agua no arden.
# - Si están bajo un bloque sólido (a la sombra) no arden.
# - El zombi momificado (el del desierto) no arde nunca al sol.
# - No se dice nada de la lluvia ni de los bebés zombi: las fuentes consultadas no lo dejan claro.
SHORT = dict(
    slug="062-zombis-al-sol",
    date="2026-12-17",
    theme="superficie",
    title="Hay ZOMBIS que el sol NO puede matar en Minecraft (4 secretos) ☀️ #minecraft #shorts",
    desc="Por qué algunos zombis no arden al sol en Minecraft: el casco, el agua, la sombra y el zombi momificado del desierto.",
    tags=["minecraft", "zombis minecraft", "zombi al sol", "zombi momificado", "por que no arden los zombis", "secretos minecraft", "minecraft curiosidades", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #zombis",
    scenes=[
        dict(t="title", h="¿POR QUÉ NO ARDE?", badge="4 SECRETOS", splash="¡El sol!", hero=("sprite", "zombie_gen"),
             say="¿Sabías que hay zombis que el sol no puede matar? Te cuento sus cuatro secretos."),
        dict(t="scene", anim="mob", mob="zombi", action="idle", mob_pos=(0.0, 0.5, 0.0), burn=True, burn_t=0.5, die_t=3.2, nx=1, nz=1, bs=230, oy=0.52,
             badge="DE DÍA", h="ARDEN AL SOL", s="Zombis y esqueletos",
             say="De día, los zombis y los esqueletos arden al sol hasta morir. Pero no todos."),
        dict(t="scene", anim="mob", mob="zombi", action="walk", mob_pos=(0.0, 0.5, 0.0), helmet=(206, 206, 212), nx=1, nz=1, bs=230, oy=0.52,
             badge="1 · EL CASCO", h="CON CASCO, NO", s="Hasta que el sol lo rompe",
             say="Uno: si lleva casco, no arde. Hasta que el sol desgasta el casco y lo rompe."),
        dict(t="scene", anim="mob", mob="zombi", action="idle", mob_pos=(0.0, 0.5, 0.0), water=[(x, z) for x in (-1, 0, 1) for z in (-1, 0, 1) if x + z < 1], nx=1, nz=1, bs=230, oy=0.52,
             badge="2 · EL AGUA", h="EN EL AGUA, NO", s="El agua lo protege",
             say="Dos: si está metido en el agua, tampoco arde."),
        dict(t="scene", anim="build", ground="grass", nx=1, nz=1, bs=150, oy=0.66, drop=1.0, end_frac=0.45,
             blocks=[(x, y, z, "log_top", "log") for (x, z) in ((-1, -1), (1, -1), (-1, 1)) for y in (1, 2, 3)] + [(x, 4, z, "planks") for x in (-1, 0, 1) for z in (-1, 0, 1)],
             prebuilt=9, walkers=[dict(skin="zombi", path=[(0.0, 0.2, 0.2, 45), (1.0, 0.2, 0.2, 45)])],
             badge="3 · LA SOMBRA", h="BAJO TECHO, NO", s="Bajo un bloque sólido",
             say="Tres: a la sombra, bajo un techo o un bloque sólido, el sol no le toca."),
        dict(t="scene", anim="mob", mob="momificado", action="walk", ground="sand", mob_pos=(0.0, 0.5, 0.0), nx=1, nz=1, bs=230, oy=0.52,
             badge="4 · EL MOMIFICADO", h="NUNCA ARDE", s="El zombi del desierto",
             say="Y cuatro: el zombi momificado, el del desierto, nunca arde al sol."),
        dict(t="card", h="¿LO SABÍAS?", s="Dímelo en comentarios", hero=("sprite", "zombie_gen"),
             say="¿Lo sabías? Dímelo en comentarios, y sígueme para más secretos."),
    ],
)
