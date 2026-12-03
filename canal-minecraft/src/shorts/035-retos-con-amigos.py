# -*- coding: utf-8 -*-
# Short de entretenimiento (idea del usuario: guion 2 de guiones/guiones-1-minuto.md). Comprobado el 03/12/2026.
# Son retos inventados por los jugadores, no modos oficiales del juego; las reglas son sugerencias.
# Datos del juego que se mencionan (Minecraft Wiki: "Ender Dragon", "Diamond Ore", "Creative"; Java y Bedrock):
# - El modo creativo existe en las dos ediciones.
# - El Ender Dragon es el jefe del End; la mena de diamante suelta 1 diamante sin Fortuna.
SHORT = dict(
    slug="035-retos-con-amigos",
    date="2026-12-04",
    theme="superficie",
    title="5 RETOS de Minecraft para jugar con tus AMIGOS 🎮 #minecraft #shorts",
    desc="Escondite en una aldea, batalla de construcción, carrera de diamantes, la caza y supervivencia con una regla absurda: cinco retos para jugar con amigos en Minecraft.",
    tags=["minecraft", "retos minecraft", "minecraft con amigos", "juegos minecraft", "minecraft multijugador", "ideas minecraft", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #retosminecraft",
    scenes=[
        dict(t="title", h="5 RETOS CON AMIGOS", badge="RETOS", splash="¡A jugar!", hero=("sprite", "firework"),
             say="¿Os aburrís en Minecraft? Probad estos cinco retos con amigos. El último es el más difícil."),
        dict(t="tip", n="1", badge="ESCONDITE", h="Escondite en una aldea", s="Uno cuenta hasta 60 · Prohibido cavar", hero=("sprite", "bell"),
             say="Uno: escondite en una aldea. Uno cuenta hasta sesenta y los demás se esconden. Eso sí: prohibido cavar."),
        dict(t="scene", anim="build", end_frac=0.75, char_pos=(-1.7, 0.5, 1.7),
             blocks=[(-1, 1, -1, "log_top", "log"), (1, 1, -1, "log_top", "log"), (0, 1, -1, "planks"), (-1, 1, 0, "planks"), (1, 1, 0, "planks"),
                     (-1, 2, -1, "log_top", "log"), (1, 2, -1, "log_top", "log"), (0, 2, -1, "glass"), (-1, 2, 0, "glass"), (1, 2, 0, "glass"),
                     (-1, 3, -1, "bricks"), (0, 3, -1, "bricks"), (1, 3, -1, "bricks"), (-1, 3, 0, "bricks"), (0, 3, 0, "bricks"), (1, 3, 0, "bricks"),
                     (0, 4, -1, "bricks")],
             badge="2 · A CONTRARRELOJ", h="BATALLA DE CONSTRUCCIÓN", s="5 minutos · un tema · y votáis",
             say="Dos: batalla de construcción. Cinco minutos, un tema, por ejemplo un dragón, y modo creativo. Luego votáis, pero nadie puede votarse a sí mismo."),
        dict(t="scene", anim="mine", ground="deep", block=("deep_diamond_ore", None), drop="diamond", count=1, tool="pick_iron",
             badge="3 · CARRERA", h="CARRERA DE DIAMANTES", s="Mundo nuevo · gana el primero con 5",
             say="Tres: carrera de diamantes. Mundo nuevo, todos empiezan a la vez, y el primero que consiga cinco diamantes, gana."),
        dict(t="tip", n="4", badge="LA CAZA", h="Uno contra todos", s="Uno va a por el dragón; los demás, a por él", hero=("sprite", "eye_ender"),
             say="Cuatro: la caza. Uno intenta derrotar al Ender Dragon, y los demás tienen que cazarlo antes de que lo consiga."),
        dict(t="scene", anim="torch", badge="5 · EL MÁS DIFÍCIL", h="UNA REGLA ABSURDA", s="Sin saltar, o comiendo solo pan",
             say="Y cinco: supervivencia con una regla absurda. Por ejemplo, no poder saltar, o comer solo pan. ¿Aguantaríais una noche? Sígueme para más retos."),
    ],
)
