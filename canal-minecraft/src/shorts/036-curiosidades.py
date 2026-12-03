# -*- coding: utf-8 -*-
# Short de curiosidades (idea del usuario: guion 1 de guiones/guiones-1-minuto.md). Comprobado el 03/12/2026.
# Fuentes (Minecraft Wiki):
# - "Java Edition pre-Classic": el primer nombre fue "Cave Game"; después "Minecraft: Order of the Stone" y, al final, "Minecraft".
# - "Creeper": nació de un error al programar el cerdo (Notch confundió el alto con el largo) y salió alto y delgado.
# - "Ghast": sus sonidos son del gato de C418 (Daniel Rosenfeld), el compositor de la música del juego.
# - "Daylight cycle": un día completo dura 20 minutos: 10 de día, 1,5 de atardecer, 7 de noche y 1,5 de amanecer.
# - "World border": en Java el borde está a 29.999.984 bloques del centro. Andando (4,317 bloques/s) son unos 80 días sin parar.
#   En Bedrock no hay borde del mundo, por eso se dice "en Java".
SHORT = dict(
    slug="036-curiosidades",
    date="2026-12-04",
    theme="cueva",
    title="5 CURIOSIDADES de Minecraft que casi nadie sabe 🤯 #minecraft #shorts",
    desc="Su primer nombre, el error que creó al creeper, de dónde salen los sonidos del ghast, cuánto dura un día y dónde está el borde del mundo.",
    tags=["minecraft", "curiosidades minecraft", "datos minecraft", "creeper", "ghast", "historia de minecraft", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #curiosidades",
    scenes=[
        dict(t="title", h="5 CURIOSIDADES", badge="CURIOSIDADES", splash="¿Lo sabías?", hero=("cube", "grass_top", "grass_side"),
             say="¿Sabías que Minecraft no siempre se llamó Minecraft? Cinco curiosidades que casi nadie sabe."),
        dict(t="scene", anim="mine", ground="stone", block=("coal_ore", None), drop="xp", count=1, plus=False, tool="pick_iron",
             badge="1 · SU NOMBRE", h="SE LLAMABA «CAVE GAME»", s="Después, «Order of the Stone»",
             say="Uno: al principio se llamaba Cave Game, el juego de la cueva. Después, Minecraft: Order of the Stone. Y al final, solo Minecraft."),
        dict(t="scene", anim="explode", wall=[(-2, 1, 0, "planks"), (-2, 2, 0, "planks"), (0, 1, -2, "planks"), (1, 1, -2, "stone_bricks")],
             char_pos=(1.8, 0.5, 1.8), badge="2 · UN ERROR", h="EL CREEPER IBA A SER UN CERDO", s="Notch confundió el alto con el largo",
             say="Dos: el creeper nació de un error. Notch quería hacer el cerdo, confundió el alto con el largo, y le salió alto y delgado."),
        dict(t="card", badge="3 · SONIDO", h="EL GHAST SUENA A GATO", s="Sus sonidos son del gato de C418, el compositor", hero=("sprite", "disc"),
             say="Tres: los sonidos del ghast son de un gato: el de C418, el compositor de la música del juego."),
        dict(t="scene", anim="torch", badge="4 · EL TIEMPO", h="UN DÍA = 20 MINUTOS", s="10 de sol · 7 de noche · el resto, amanecer y atardecer",
             say="Cuatro: un día dura veinte minutos. Diez son de sol, y la noche, con sus monstruos, unos siete."),
        dict(t="scene", anim="walk", fade_left=-2.2, props=[(2, 1, ("leaves", None)), (5, 1, ("stone", None)), (8, 1, ("log_top", "log")), (11, 1, ("coal_ore", None))],
             badge="5 · EL BORDE", h="30 MILLONES DE BLOQUES", s="En Java: más de 2 meses andando hasta el borde",
             say="Y cinco: en Java, el borde del mundo está a casi treinta millones de bloques del centro. Andando sin parar, tardarías más de dos meses. Sígueme para más curiosidades."),
    ],
)
