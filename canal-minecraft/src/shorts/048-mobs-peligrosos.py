# -*- coding: utf-8 -*-
# Short de curiosidades (temas.md, «Los mobs más peligrosos, del menos al más letal»). Escrito el 09/12/2026.
# Se adelanta a «Los mobs más raros de encontrar», que queda pendiente: aún no hay animaciones 3D de esos mobs
# (oveja rosa, ajolote azul, champiñaca marrón…) y cada Short necesita al menos 3 escenas animadas.
# Datos de Java Edition en dificultad normal (Minecraft Wiki: Zombie, Drowned, Vindicator, Creeper, Warden, Health):
# - Tu vida: 20 puntos = 10 corazones.
# - Zombi: 3 de daño (1,5 corazones) por golpe. Aparecen en grupos.
# - Ahogado: su tridente lanzado hace 8 de daño (4 corazones).
# - Vindicador con hacha de hierro: 13 de daño (6,5 corazones).
# - Creeper: hasta 43 de daño (21,5 corazones) si explota justo a tu lado y no llevas armadura.
# - Warden: 30 de daño (15 corazones) cuerpo a cuerpo; 500 de vida (250 corazones); su ataque sónico atraviesa los bloques.
# - Sin armadura, el creeper (a quemarropa) y el Warden te matan de un golpe: hacen más de 20 de daño.
RING = [(x, z) for x in range(-2, 3) for z in range(-2, 3) if abs(x) + abs(z) >= 3]
SHORT = dict(
    slug="048-mobs-peligrosos",
    date="2026-12-10",
    theme="noche",
    title="5 mobs que te MATAN de un golpe (o casi) en Minecraft 💀 #minecraft #shorts",
    desc="Los 5 mobs más peligrosos de Minecraft, del menos al más peligroso, con el daño que te hacen en dificultad normal: zombi, ahogado, vindicador, creeper y Warden.",
    tags=["minecraft", "mobs mas peligrosos", "warden minecraft", "creeper", "vindicador", "minecraft curiosidades", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #warden",
    scenes=[
        dict(t="title", h="5 MOBS PELIGROSOS", badge="TOP 5", splash="¡Cuidado!", hero=("sprite", "skull"),
             say="¿Sabías que hay mobs que te matan de un solo golpe? Aquí tienes cinco, del menos al más peligroso."),
        dict(t="scene", anim="mob", mob="zombi", action="walk", hero=True, hero_held="sword_iron",
             mob_pos=(-1.0, 0.5, 0.7), mob_yaw=-30, hero_pos=(1.1, 0.5, -0.7), hero_yaw=150,
             badge="5 · ZOMBI", h="1,5 CORAZONES", s="Por golpe, en dificultad normal",
             say="Cinco: el zombi. Te quita corazón y medio por golpe, pero suele venir en grupo."),
        dict(t="scene", anim="mob", mob="ahogado", held="trident", action="throw", projectile="trident", hero=True, water=RING,
             mob_pos=(-1.0, 0.5, 0.7), mob_yaw=-30, hero_pos=(1.1, 0.5, -0.7), hero_yaw=150,
             badge="4 · AHOGADO", h="4 CORAZONES", s="Si te lanza su tridente",
             say="Cuatro: el ahogado con tridente. Si te lo lanza, son cuatro corazones de golpe."),
        dict(t="scene", anim="horde", bs=161, oy=0.561, mob="saqueador", mob_held="axe_iron", waves=2, per_wave=2, held="sword_iron", hero_pos=(1.6, 0.5, 0.3),
             badge="3 · VINDICADOR", h="6,5 CORAZONES", s="Por cada hachazo",
             say="Tres: el vindicador. Con su hacha de hierro, te quita seis corazones y medio por golpe."),
        dict(t="scene", anim="explode", wall=[(-2, 1, 0, "planks"), (-2, 2, 0, "planks"), (0, 1, -2, "planks"), (1, 1, -2, "stone_bricks")],
             char_pos=(1.1, 0.5, -0.3), hero=True, boom_t=4.2, badge="2 · CREEPER", h="MÁS DE 20 CORAZONES", s="Si explota pegado a ti, sin armadura",
             say="Dos: el creeper. Si explota pegado a ti y no llevas armadura, te quita más de veinte corazones. Y solo tienes diez."),
        dict(t="card", warn=True, badge="1 · WARDEN", h="15 CORAZONES POR GOLPE", s="Y su ataque sónico atraviesa paredes", hero=("sprite", "skull"), glowcol=(60, 200, 210),
             say="Y uno: el Warden. Quita quince corazones por golpe, tiene doscientos cincuenta de vida y su ataque sónico atraviesa las paredes. Sígueme para más."),
    ],
)
