# -*- coding: utf-8 -*-
# Short de comparación (idea del usuario: guion 5 de guiones/guiones-1-minuto.md, «Java vs. Bedrock»).
# Escrito el 06/12/2026. Datos (Minecraft Wiki y minecraft.net, estables desde hace años):
# - Desde junio de 2022, comprar Minecraft en PC (Windows) da «Minecraft: Java & Bedrock Edition»: las dos ediciones.
# - Java: Windows, macOS y Linux. Mods gratuitos (Fabric, Forge, NeoForge) y los servidores más grandes (Hypixel es
#   de Java).
# - Bedrock: Windows, Xbox, PlayStation, Switch, Android e iOS, con juego cruzado entre todas. Tiene el Marketplace
#   (mapas, skins y packs de pago, con Minecoins) y los add-ons.
# - Combate: en Java hay tiempo de recarga del ataque desde la 1.9; en Bedrock no.
# - Redstone: hay diferencias (por ejemplo, la «cuasiconectividad» de los pistones solo existe en Java).
# - The Deep Freeze sale el martes 8 de diciembre de 2026 a la vez en Java (26.4) y en Bedrock (26.70)
#   (fuentes en el Short 040).
SHORT = dict(
    slug="042-java-vs-bedrock",
    date="2026-12-07",
    theme="superficie",
    title="¿Juegas a la edición EQUIVOCADA? Java vs Bedrock: las diferencias que importan ⚔️ #minecraft #shorts",
    desc="Java y Bedrock no son iguales: dónde se juega cada una, mods y servidores, juego cruzado, Marketplace, el combate y la redstone. Y cuál te conviene según con quién juegues.",
    tags=["minecraft", "java vs bedrock", "minecraft java", "minecraft bedrock", "diferencias java bedrock", "que minecraft comprar", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #javavsbedrock",
    scenes=[
        dict(t="title", h="JAVA O BEDROCK", badge="COMPARACIÓN", splash="¿Cuál es la tuya?", hero=("cube", "grass_top", "grass_side"),
             say="¿Juegas a la edición equivocada de Minecraft? Elegir mal te puede dejar sin jugar con tus amigos."),
        dict(t="scene", anim="build", end_frac=0.6, bs=152, oy=0.574, drop=1.0, char_pos=(-2.0, 0.5, 0.8),
             blocks=[(-1, 1, -1, "dirt"), (-1, 2, -1, "grass_top", "grass_side"), (1, 1, -1, "bedrock"), (1, 2, -1, "bedrock")],
             badge="EN PC", h="TE LLEVAS LAS DOS", s="Java y Bedrock en la misma compra",
             say="Lo primero: en PC, al comprar Minecraft te llevas las dos ediciones."),
        dict(t="scene", anim="build", end_frac=0.75, bs=139, oy=0.6, drop=1.2, char_pos=(-1.6, 0.5, 1.7),
             blocks=[(-2, 1, 0, "stone_bricks"), (-1, 1, 0, "stone_bricks"), (0, 1, 0, "stone_bricks"), (1, 1, 0, "stone_bricks"), (2, 1, 0, "stone_bricks"),
                     (-2, 2, 0, "stone_bricks"), (-1, 2, 0, "stone_bricks"), (0, 2, 0, "gold_block"), (1, 2, 0, "stone_bricks"), (2, 2, 0, "stone_bricks"),
                     (-2, 3, 0, "stone_bricks"), (0, 3, 0, "stone_bricks"), (2, 3, 0, "stone_bricks")],
             badge="JAVA", h="MODS Y SERVIDORES", s="Solo en ordenador",
             say="Java solo funciona en ordenador, pero tiene mods gratis y los servidores más grandes."),
        dict(t="scene", anim="walk", bs=150, oy=0.47, fade_left=-2.2, props=[(2, 1, ("bedrock", None)), (5, 1, ("grass_top", "grass_side")), (8, 1, ("emerald_block", None)), (11, 1, ("bedrock", None))],
             badge="BEDROCK", h="CONSOLA, MÓVIL Y PC", s="Todos juntos · Marketplace y add-ons",
             say="Bedrock está en consolas, móvil y PC, y todos juegan juntos. Además, tiene el Marketplace y los add-ons."),
        dict(t="scene", anim="horde", bs=160, oy=0.558, mob="zombi", waves=2, per_wave=2, held="sword_iron",
             badge="EL COMBATE", h="LA ESPADA RECARGA", s="En Java sí, en Bedrock no",
             say="Hasta el combate cambia: en Java, la espada tiene que recargar entre golpes; en Bedrock, no. Y la redstone también funciona distinto."),
        dict(t="vs", h="¿CUÁL ELIJO?", lt="JAVA", rt="BEDROCK", left=["Mods", "Servidores", "Redstone técnica"], right=["Consola y móvil", "Juego cruzado", "Marketplace"],
             lhero=("cube", "grass_top", "grass_side"), rhero=("cube", "bedrock"),
             say="¿Quieres mods, servidores y redstone técnica? Java. ¿Tus amigos juegan en consola o en el móvil? Bedrock."),
        dict(t="card", badge="EL MARTES", h="¿TÚ CUÁL JUEGAS?", s="The Deep Freeze llega a las dos el día 8", hero=("cube", "packed_ice"),
             say="¿Tú cuál juegas? Dímelo en comentarios. Sígueme, que el martes llega The Deep Freeze a las dos."),
    ],
)
