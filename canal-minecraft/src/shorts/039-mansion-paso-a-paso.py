# -*- coding: utf-8 -*-
# Short de construcción (idea del usuario: guion 4 de guiones/guiones-1-minuto.md, «Cómo construir una mansión
# paso a paso», versión con gancho y final intrigante). Escrito el 05/12/2026.
# Son consejos de diseño, no mecánicas del juego: no hay datos que comprobar más allá de que los bloques existen
# (ladrillos de piedra, troncos y tablones de roble oscuro, cristal, trampillas, escaleras de pizarra profunda, faroles).
# Cambios respecto al guion original, para que dure menos de 50 s:
# - Los pasos 1 y 2 van en la misma escena, y cada paso se dice más corto (sin las medidas 21x15, sin "cada cuatro
#   bloques", sin trampillas ni buhardillas).
# - "faroles en la entrada" -> "luces en la entrada" (la animación muestra antorchas).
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
             say="¿Tu casa de Minecraft parece una caja? Casi todos cometemos el mismo error, y el secreto son seis pasos."),
        dict(t="scene", anim="build", end_frac=0.7, char_pos=(0.0, 0.5, 1.3),
             blocks=[(-2, 1, -2, "stone_bricks"), (-1, 1, -2, "stone_bricks"), (0, 1, -2, "stone_bricks"), (1, 1, -2, "stone_bricks"), (2, 1, -2, "stone_bricks"),
                     (-2, 1, -1, "stone_bricks"), (2, 1, -1, "stone_bricks"), (-2, 1, 0, "stone_bricks"), (2, 1, 0, "stone_bricks")],
             badge="PASOS 1 Y 2", h="PLANTA EN U", s="Sobre cimientos de piedra",
             say="Uno: nada de cuadrados, haz la planta en forma de U. Dos: levántala con cimientos de piedra."),
        dict(t="scene", anim="build", end_frac=0.75, bs=150, drop=1.5, char_pos=(-1.6, 0.5, 1.6),
             blocks=[(-2, 1, 0, "stone_bricks"), (-1, 1, 0, "stone_bricks"), (0, 1, 0, "stone_bricks"), (1, 1, 0, "stone_bricks"), (2, 1, 0, "stone_bricks"),
                     (-2, 2, 0, "log_top", "log"), (2, 2, 0, "log_top", "log"), (-2, 3, 0, "log_top", "log"), (2, 3, 0, "log_top", "log"),
                     (-1, 2, 0, "planks"), (0, 2, 0, "planks"), (1, 2, 0, "planks"), (-1, 3, 0, "planks"), (0, 3, 0, "planks"), (1, 3, 0, "planks")],
             badge="PASO 3", h="MATERIALES", s="Pilares de tronco y paredes de tablones",
             say="Tres: mezcla materiales. Pilares de roble oscuro y, entre ellos, tablones claros."),
        dict(t="scene", anim="build", end_frac=0.75, bs=150, drop=1.0, char_pos=(-1.6, 0.5, 1.6),
             blocks=[(-2, 1, 0, "stone_bricks"), (-1, 1, 0, "stone_bricks"), (0, 1, 0, "stone_bricks"), (1, 1, 0, "stone_bricks"), (2, 1, 0, "stone_bricks"),
                     (-2, 2, 0, "log_top", "log"), (2, 2, 0, "log_top", "log"), (-1, 2, 0, "planks"), (1, 2, 0, "planks"), (0, 2, 0, "glass"),
                     (-2, 3, 0, "log_top", "log"), (2, 3, 0, "log_top", "log"), (-1, 3, 0, "planks"), (1, 3, 0, "planks"), (0, 3, 0, "glass"),
                     (-2, 4, 1, "planks"), (-1, 4, 1, "planks"), (0, 4, 1, "planks"), (1, 4, 1, "planks"), (2, 4, 1, "planks")],
             badge="PASO 4", h="PROFUNDIDAD", s="Ventanas altas y un piso que sobresale",
             say="Cuatro: ventanas de dos de alto, y que el piso de arriba sobresalga un bloque."),
        dict(t="scene", anim="build", end_frac=0.8, bs=145, drop=1.0, char_pos=(-1.6, 0.5, 1.7),
             blocks=[(-1, 1, 0, "planks"), (0, 1, 0, "glass"), (1, 1, 0, "planks"), (-1, 2, 0, "planks"), (0, 2, 0, "planks"), (1, 2, 0, "planks"),
                     (0, 3, 0, "planks"),
                     (-2, 2, 0, "deepslate"), (-2, 2, 1, "deepslate"), (2, 2, 0, "deepslate"), (2, 2, 1, "deepslate"),
                     (-1, 3, 0, "deepslate"), (-1, 3, 1, "deepslate"), (1, 3, 0, "deepslate"), (1, 3, 1, "deepslate"),
                     (0, 4, 0, "deepslate"), (0, 4, 1, "deepslate")],
             badge="PASO 5", h="EL TEJADO", s="En pendiente, con pizarra profunda",
             say="Cinco: nada de tejados planos. Escaleras de pizarra profunda, en pendiente."),
        dict(t="scene", anim="build", end_frac=0.8, bs=160, drop=1.5, char_pos=(0.1, 0.5, 2.0),
             blocks=[(-1, 1, -1, "planks"), (0, 1, -1, "glass"), (1, 1, -1, "planks"), (-1, 2, -1, "planks"), (0, 2, -1, "planks"), (1, 2, -1, "planks"),
                     (1, 3, -1, "bricks"), (-1, 3, 0, "fence"), (0, 3, 0, "fence"),
                     (-1, 1, 1, "torch"), (1, 1, 1, "torch"), (-2, 1, 1, "leaves"), (-2, 1, 2, "leaves"), (2, 1, 1, "leaves")],
             badge="PASO 6", h="LOS DETALLES", s="Balcón, chimenea, luces y setos",
             say="Seis: los detalles. Balcón, chimenea, luces en la entrada y setos."),
        dict(t="card", badge="EL SECRETO", h="PROFUNDIDAD Y CONTRASTE", s="Parte 2: el truco de luz para la noche", hero=("cube", "glowstone"), glint=True,
             say="Ese es el secreto: profundidad y contraste. Pero hay un truco de luz que casi nadie usa. Sígueme para verlo en la parte dos."),
    ],
)
