# -*- coding: utf-8 -*-
# Short de supervivencia. Comprobado el 01/12/2026 (Minecraft Wiki; Java y Bedrock):
# - Los monstruos hostiles aparecen en zonas sin luz de bloques.
# - Los mobs no pueden saltar vallas ni muros.
# - Los creepers huyen de los gatos (y ocelotes).
# - La piedra y los ladrillos resisten las explosiones mejor que la madera o la tierra.
# - El escudo bloquea el daño de una explosión que llega de frente.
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
        dict(t="tip", n="1", badge="LUZ", h="Ilumínalo todo", s="Los monstruos aparecen en la oscuridad", hero=("sprite", "torch"),
             say="Uno: ilumina tu casa y los alrededores. Los creepers, como los demás monstruos, aparecen en la oscuridad."),
        dict(t="tip", n="2", badge="VALLAS", h="Vallas o muros", s="Los mobs no pueden saltarlos", hero=("cube", "planks"),
             say="Dos: rodea tu base con vallas o muros. Los creepers no pueden saltarlos."),
        dict(t="tip", n="3", badge="MASCOTA", h="Ten un gato", s="Los creepers huyen de ellos", hero=("sprite", "heart"),
             say="Tres: ten un gato. Los creepers huyen de ellos."),
        dict(t="tip", n="4", badge="MATERIALES", h="Piedra y ladrillo", s="Aguantan mejor que la madera o la tierra", hero=("cube", "stone_bricks"),
             say="Cuatro: construye con piedra o ladrillos. Aguantan las explosiones mucho mejor que la madera o la tierra."),
        dict(t="tip", n="5", badge="DEFENSA", h="Escudo a mano", s="Bloquea la explosión si lo miras de frente", hero=("sprite", "shield"),
             say="Y cinco: si uno se acerca, levanta el escudo mirándolo. Bloquea el daño. Sígueme para más trucos."),
    ],
)
