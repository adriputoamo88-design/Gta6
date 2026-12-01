# -*- coding: utf-8 -*-
# Short de supervivencia. Comprobado el 01/12/2026 (Minecraft Wiki; Java y Bedrock):
# - Los monstruos hostiles aparecen en zonas sin luz de bloques.
# - Los mobs no pueden saltar vallas ni muros.
# - Los creepers huyen de los gatos (y ocelotes).
# - La piedra y los ladrillos resisten las explosiones mejor que la madera o la tierra.
# - El escudo bloquea el daño de una explosión que llega de frente.
EDGE = [(x, 1, z, "fence") for x in range(-2, 3) for z in range(-2, 3) if (abs(x) == 2 or abs(z) == 2) and not (x == 2 and z == 0)]
SHORT = dict(
    slug="032-proteger-casa-creepers",
    date="2026-12-02",
    theme="noche",
    title="5 formas de proteger tu casa de los CREEPERS 💣 #minecraft #shorts",
    desc="Luz, vallas, gatos, bloques resistentes y el escudo: cinco formas de que los creepers no te vuelen la casa en Minecraft.",
    tags=["minecraft", "creepers", "proteger casa minecraft", "como evitar creepers", "minecraft supervivencia", "trucos minecraft", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #creeper",
    scenes=[
        dict(t="title", h="ANTI-CREEPERS", badge="SUPERVIVENCIA", splash="¡Boom no!", hero=("cube", "stone_bricks"),
             say="Cinco formas de proteger tu casa de los creepers."),
        dict(t="scene", anim="torch", badge="1 · LUZ", h="ILUMÍNALO TODO", s="Los monstruos aparecen en la oscuridad",
             say="Uno: ilumina tu casa y los alrededores. Los creepers, como los demás monstruos, aparecen en la oscuridad."),
        dict(t="scene", anim="build", blocks=EDGE, char_pos=(0.0, 0.5, 0.0), badge="2 · VALLAS", h="VALLAS O MUROS", s="Los mobs no pueden saltarlos",
             say="Dos: rodea tu base con vallas o muros. Los creepers no pueden saltarlos."),
        dict(t="scene", anim="build", blocks=[(-1, 1, -1, "planks"), (0, 1, -1, "planks"), (-1, 2, -1, "planks")], cat=True, char_pos=(-0.6, 0.5, 1.0),
             cat_pos=(1.0, 0.5, 0.8), badge="3 · MASCOTA", h="TEN UN GATO", s="Los creepers huyen de ellos",
             say="Tres: ten un gato. Los creepers huyen de ellos."),
        dict(t="scene", anim="explode", wall=[(-2, 1, 0, "planks"), (-2, 2, 0, "planks"), (-2, 1, 1, "planks"), (0, 1, -2, "stone_bricks"), (0, 2, -2, "stone_bricks"), (1, 1, -2, "stone_bricks")],
             char_pos=(1.8, 0.5, 1.8), badge="4 · MATERIALES", h="PIEDRA Y LADRILLO", s="La madera salta por los aires; la piedra aguanta",
             say="Cuatro: construye con piedra o ladrillos. Aguantan las explosiones mucho mejor que la madera o la tierra."),
        dict(t="scene", anim="explode", shield=True, badge="5 · DEFENSA", h="ESCUDO A MANO", s="Bloquea la explosión si lo miras de frente",
             say="Y cinco: si uno se acerca, levanta el escudo mirándolo. Bloquea el daño. Sígueme para más trucos."),
    ],
)
