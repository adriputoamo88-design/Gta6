# -*- coding: utf-8 -*-
# Short de construcción, parte 2 de la mansión (idea del usuario, prometida al final del Short 039: «el truco de
# luz para que de noche parezca de película»). Escrito el 06/12/2026.
# Son consejos de diseño; las mecánicas que se mencionan son conocidas y estables (Minecraft Wiki):
# - La piedra luminosa (glowstone) da luz de nivel 15.
# - Las alfombras no bloquean la luz: un bloque de luz debajo de una alfombra sigue iluminando la habitación.
# - Las hojas dejan pasar la luz de bloques, así que una piedra luminosa metida en un seto o en la copa de un árbol
#   ilumina alrededor sin que se vea.
# - Los faroles (lanterns) se pueden colgar debajo de un bloque o de una cadena desde la 1.16.
# No se dice nada sobre niveles de luz para que aparezcan monstruos (cambió en la 1.18 y depende de la edición):
# por eso el consejo final habla de «zonas brillantes y zonas suaves» y no de dejar rincones a oscuras.
NIGHT = 0.8
SHORT = dict(
    slug="041-mansion-truco-luz",
    date="2026-12-07",
    theme="noche",
    title="Tu mansión de Minecraft brilla de noche SIN antorchas: el truco de la luz escondida ✨ #minecraft #shorts",
    desc="Parte 2 de la mansión: cómo iluminarla para que de noche parezca de película sin que se vea ni una antorcha. Piedra luminosa bajo alfombras, luz escondida en setos y árboles, ventanas encendidas y faroles con cadenas.",
    tags=["minecraft", "mansion minecraft", "iluminacion minecraft", "luz escondida minecraft", "piedra luminosa", "construccion minecraft", "minecraft trucos", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #construccion",
    scenes=[
        dict(t="title", h="LA LUZ ESCONDIDA", badge="MANSIÓN · PARTE 2", splash="¡Sin antorchas!", hero=("cube", "glowstone"),
             say="¿Sabes por qué las mejores mansiones brillan de noche sin que veas ni una antorcha? Es luz escondida, y te enseño cómo."),
        dict(t="scene", anim="build", night=NIGHT, end_frac=0.75, bs=170, oy=0.539, char_pos=(-1.9, 0.5, 1.9),
             blocks=[(-1, 0, -1, "planks"), (0, 0, -1, "planks"), (1, 0, -1, "planks"), (-1, 0, 1, "planks"), (0, 0, 1, "planks"), (1, 0, 1, "planks"),
                     (-1, 0, 0, "glowstone"), (0, 0, 0, "glowstone"), (1, 0, 0, "glowstone"),
                     (-1, 1, 0, "carpet", "wool_red"), (0, 1, 0, "carpet", "wool_red"), (1, 1, 0, "carpet", "wool_red")],
             badge="TRUCO 1", h="BAJO LA ALFOMBRA", s="La luz atraviesa las alfombras",
             say="Uno: pon piedra luminosa en el suelo y una alfombra encima. La luz pasa a través de la alfombra."),
        dict(t="scene", anim="build", night=NIGHT, end_frac=0.75, bs=139, oy=0.601, drop=1.0, char_pos=(-1.9, 0.5, 2.0),
             blocks=[(0, 1, -2, "log_top", "log"),
                     (-1, 1, 0, "glowstone"), (1, 1, 0, "glowstone"), (0, 2, -2, "glowstone"),
                     (-2, 1, 0, "leaves"), (0, 1, 0, "leaves"), (2, 1, 0, "leaves"), (-1, 1, 1, "leaves"), (1, 1, 1, "leaves"),
                     (-1, 2, 0, "leaves"), (1, 2, 0, "leaves"),
                     (-1, 2, -2, "leaves"), (1, 2, -2, "leaves"), (0, 2, -1, "leaves"), (0, 3, -2, "leaves")],
             badge="TRUCO 2", h="DENTRO DE LOS SETOS", s="Y en la copa de los árboles",
             say="Dos: esconde más piedra luminosa dentro de los setos y de los árboles."),
        dict(t="scene", anim="build", night=NIGHT, end_frac=0.78, bs=124, oy=0.631, drop=1.0, char_pos=(-1.7, 0.5, 1.7),
             blocks=[(-1, 1, 0, "stone_bricks"), (0, 1, 0, "stone_bricks"), (1, 1, 0, "stone_bricks"),
                     (-2, 1, 0, "log_top", "log"), (2, 1, 0, "log_top", "log"), (-2, 2, 0, "log_top", "log"), (2, 2, 0, "log_top", "log"),
                     (-2, 3, 0, "log_top", "log"), (2, 3, 0, "log_top", "log"), (0, 2, 0, "planks"), (0, 3, 0, "planks"),
                     (-2, 4, 0, "deepslate"), (-1, 4, 0, "deepslate"), (0, 4, 0, "deepslate"), (1, 4, 0, "deepslate"), (2, 4, 0, "deepslate"),
                     (-1, 2, 0, "glass_lit"), (-1, 3, 0, "glass_lit"), (1, 2, 0, "glass_lit"), (1, 3, 0, "glass_lit")],
             badge="TRUCO 3", h="VENTANAS ENCENDIDAS", s="Ilumina bien el interior",
             say="Tres: ilumina bien por dentro, y de noche las ventanas brillarán desde fuera."),
        dict(t="scene", anim="build", night=NIGHT, end_frac=0.75, bs=146, oy=0.586, drop=1.2, char_pos=(-2.0, 0.5, 1.9),
             blocks=[(-1, 1, 0, "stone_bricks"), (1, 1, 0, "stone_bricks"), (-1, 2, 0, "stone_bricks"), (1, 2, 0, "stone_bricks"),
                     (0, 1, 0, "planks"), (0, 2, 0, "planks"),
                     (-1, 3, 0, "stone_bricks"), (0, 3, 0, "stone_bricks"), (1, 3, 0, "stone_bricks"),
                     (-1, 3, 1, "planks"), (0, 3, 1, "planks"), (1, 3, 1, "planks"),
                     (-1, 1, 1, "lantern", 1), (1, 1, 1, "lantern", 1)],
             badge="TRUCO 4", h="FAROLES CON CADENAS", s="En la entrada, en vez de antorchas",
             say="Cuatro: en la entrada, cambia las antorchas por faroles colgados de cadenas."),
        dict(t="card", badge="EL TOQUE FINAL", h="MEZCLA LUCES", s="Zonas brillantes y zonas suaves", hero=("cube", "glowstone"), glint=True,
             say="Y el toque final: no lo ilumines todo igual. Mezcla zonas brillantes y zonas suaves; ese contraste es el efecto de película. Sígueme para más trucos."),
    ],
)
