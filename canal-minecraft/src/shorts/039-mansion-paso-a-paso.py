# -*- coding: utf-8 -*-
# Short de construcción (idea del usuario: guion 4 de guiones/guiones-1-minuto.md, «Cómo construir una mansión
# paso a paso», versión con gancho y final intrigante). Escrito el 05/12/2026.
# Son consejos de diseño, no mecánicas del juego: no hay datos que comprobar más allá de que los bloques existen
# (ladrillos de piedra, troncos y tablones de roble oscuro, cristal, trampillas, escaleras de pizarra profunda, faroles).
# Cambios respecto al guion original, para que dure menos de 50 s:
# - Los pasos 1 y 2 van en la misma escena.
# - "faroles en la entrada" -> "faroles o antorchas en la entrada" (la animación muestra antorchas).
# - El final promete la parte dos con el truco de luz: se añade a temas.md para cumplirlo.
SHORT = dict(
    slug="039-mansion-paso-a-paso",
    date="2026-12-06",
    theme="superficie",
    title="Tu casa de Minecraft parece una CAJA: haz una MANSIÓN en 6 pasos 🏰 #minecraft #shorts",
    desc="El error que casi todos cometemos al construir (casas planas y de un solo material) y cómo arreglarlo en 6 pasos: planta en U, cimientos, pilares, ventanas con profundidad, tejado en pendiente y detalles.",
    tags=["minecraft", "mansion minecraft", "como construir una mansion", "casa minecraft", "construccion minecraft", "minecraft tutorial", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #construccion",
    scenes=[
        dict(t="title", h="DE CAJA A MANSIÓN", badge="CONSTRUCCIÓN", splash="¡En 6 pasos!", hero=("cube", "stone_bricks"),
             say="¿Tu casa de Minecraft parece una caja de cartón? Casi todos cometemos el mismo error, y el secreto para arreglarlo son seis pasos."),
        dict(t="scene", anim="build", end_frac=0.7, char_pos=(0.0, 0.5, 1.3),
             blocks=[(-2, 1, -2, "stone_bricks"), (-1, 1, -2, "stone_bricks"), (0, 1, -2, "stone_bricks"), (1, 1, -2, "stone_bricks"), (2, 1, -2, "stone_bricks"),
                     (-2, 1, -1, "stone_bricks"), (2, 1, -1, "stone_bricks"), (-2, 1, 0, "stone_bricks"), (2, 1, 0, "stone_bricks")],
             badge="PASOS 1 Y 2", h="PLANTA EN U", s="Con cimientos de piedra, un bloque por encima del suelo",
             say="Uno: olvida el cuadrado. Haz la planta en forma de U, con un ala a cada lado. Dos: levántala del suelo con cimientos de piedra."),
        dict(t="scene", anim="build", end_frac=0.75, char_pos=(-1.6, 0.5, 1.6),
             blocks=[(-2, 1, -1, "stone_bricks"), (-1, 1, -1, "stone_bricks"), (0, 1, -1, "stone_bricks"), (1, 1, -1, "stone_bricks"), (2, 1, -1, "stone_bricks"),
                     (-2, 2, -1, "log_top", "log"), (2, 2, -1, "log_top", "log"), (-2, 3, -1, "log_top", "log"), (2, 3, -1, "log_top", "log"),
                     (-1, 2, -1, "planks"), (0, 2, -1, "planks"), (1, 2, -1, "planks"), (-1, 3, -1, "planks"), (0, 3, -1, "planks"), (1, 3, -1, "planks")],
             badge="PASO 3", h="MEZCLA MATERIALES", s="Pilares de tronco y paredes de tablones",
             say="Tres: mezcla materiales. Pilares de roble oscuro cada cuatro bloques y, entre ellos, tablones claros."),
        dict(t="scene", anim="build", end_frac=0.75, char_pos=(-1.6, 0.5, 1.6),
             blocks=[(-2, 1, -1, "stone_bricks"), (-1, 1, -1, "stone_bricks"), (0, 1, -1, "stone_bricks"), (1, 1, -1, "stone_bricks"), (2, 1, -1, "stone_bricks"),
                     (-2, 2, -1, "log_top", "log"), (2, 2, -1, "log_top", "log"), (-1, 2, -1, "planks"), (1, 2, -1, "planks"), (0, 2, -1, "glass"),
                     (-2, 3, -1, "log_top", "log"), (2, 3, -1, "log_top", "log"), (-1, 3, -1, "planks"), (1, 3, -1, "planks"), (0, 3, -1, "glass"),
                     (-2, 4, 0, "planks"), (-1, 4, 0, "planks"), (0, 4, 0, "planks"), (1, 4, 0, "planks"), (2, 4, 0, "planks")],
             badge="PASO 4", h="DALE PROFUNDIDAD", s="Ventanas de 2 de alto y el piso de arriba, un bloque hacia fuera",
             say="Cuatro: dale profundidad. Ventanas de dos de alto con trampillas como contraventanas, y que el segundo piso sobresalga un bloque."),
        dict(t="scene", anim="build", end_frac=0.8, char_pos=(-1.6, 0.5, 1.7),
             blocks=[(-1, 1, -1, "planks"), (0, 1, -1, "glass"), (1, 1, -1, "planks"), (-1, 2, -1, "planks"), (0, 2, -1, "planks"), (1, 2, -1, "planks"),
                     (-2, 3, -1, "deepslate"), (-2, 3, 0, "deepslate"), (2, 3, -1, "deepslate"), (2, 3, 0, "deepslate"),
                     (-1, 4, -1, "deepslate"), (-1, 4, 0, "deepslate"), (1, 4, -1, "deepslate"), (1, 4, 0, "deepslate"),
                     (0, 5, -1, "deepslate"), (0, 5, 0, "deepslate")],
             badge="PASO 5", h="TEJADO EN PENDIENTE", s="Escaleras de pizarra profunda, nunca plano",
             say="Cinco: nada de tejados planos. Escaleras de pizarra profunda en pendiente y un par de buhardillas."),
        dict(t="scene", anim="build", end_frac=0.8, char_pos=(1.5, 0.5, 1.7),
             blocks=[(-1, 1, -2, "planks"), (0, 1, -2, "glass"), (1, 1, -2, "planks"), (-1, 2, -2, "planks"), (0, 2, -2, "planks"), (1, 2, -2, "planks"),
                     (1, 3, -2, "bricks"), (1, 4, -2, "bricks"), (-1, 3, -1, "fence"), (0, 3, -1, "fence"),
                     (-1, 1, 0, "torch"), (1, 1, 0, "torch"), (-2, 1, 1, "leaves"), (-2, 1, 2, "leaves"), (2, 1, 1, "leaves")],
             badge="PASO 6", h="LOS DETALLES", s="Balcón, chimenea, luces y setos",
             say="Seis: los detalles. Un balcón, una chimenea, faroles o antorchas en la entrada y unos setos."),
        dict(t="card", badge="EL SECRETO", h="PROFUNDIDAD Y CONTRASTE", s="Parte 2: el truco de luz para la noche", hero=("cube", "glowstone"), glint=True,
             say="Ese es el secreto: profundidad y contraste. Pero hay un truco de luz que casi nadie usa. Sígueme para verlo en la parte dos."),
    ],
)
