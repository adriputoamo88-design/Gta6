# -*- coding: utf-8 -*-
# Short guía (temas.md, «Cómo encontrar una mansión del bosque»). Escrito el 08/12/2026.
# Datos estables desde hace años (Minecraft Wiki: Woodland Mansion, Cartographer, Vindicator, Evoker):
# - Las mansiones del bosque aparecen en los bosques oscuros. Son de las estructuras más raras y suelen estar a
#   miles de bloques del punto de inicio.
# - El aldeano cartógrafo vende un mapa de explorador del bosque que lleva a la mansión más cercana.
# - Dentro hay illagers: vindicadores (con hachas de hierro) e invocadores. Cada invocador suelta siempre un
#   tótem de la inmortalidad, que te salva de morir una vez si lo llevas en la mano.
SHORT = dict(
    slug="046-mansion-del-bosque",
    date="2026-12-09",
    theme="noche",
    title="La estructura MÁS RARA de Minecraft regala TÓTEMS: la mansión del bosque 🌲 #minecraft #shorts",
    desc="Dónde aparece la mansión del bosque, el truco del cartógrafo para encontrarla, qué enemigos hay dentro y por qué merece la pena: cada invocador suelta un tótem de la inmortalidad.",
    tags=["minecraft", "mansion del bosque", "como encontrar una mansion del bosque", "totem de la inmortalidad", "invocador minecraft", "minecraft guia", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #mansiondelbosque",
    scenes=[
        dict(t="title", h="MANSIÓN DEL BOSQUE", badge="GUÍA", splash="¡Tótems!", hero=("sprite", "totem"),
             say="¿Sabías que la estructura más rara de Minecraft te regala tótems de la inmortalidad? Te digo cómo encontrarla."),
        dict(t="scene", anim="walk", bs=158, oy=0.479, dark=0.3, fade_left=-2.2,
             props=[(2, 1, ("log_top", "log")), (5, 1, ("leaves", None)), (8, 1, ("log_top", "log")), (11, 1, ("leaves", None))],
             badge="DÓNDE", h="EN EL BOSQUE OSCURO", s="Suele estar a miles de bloques",
             say="Aparece en los bosques oscuros, y es de las estructuras más raras: suele estar a miles de bloques del inicio."),
        dict(t="card", badge="EL TRUCO", h="EL MAPA DEL CARTÓGRAFO", s="Te lleva a la mansión más cercana", hero=("sprite", "map"),
             say="El truco: el aldeano cartógrafo vende un mapa que te lleva hasta ella."),
        dict(t="scene", anim="build", bs=118, oy=0.62, night=0.72, end_frac=0.78, drop=1.0, char_pos=(-1.9, 0.5, 1.9),
             blocks=[(-2, 1, 0, "stone"), (-1, 1, 0, "stone"), (0, 1, 0, "stone"), (1, 1, 0, "stone"), (2, 1, 0, "stone"),
                     (-2, 2, 0, "log_top", "log"), (2, 2, 0, "log_top", "log"), (0, 2, 0, "planks"),
                     (-2, 3, 0, "log_top", "log"), (2, 3, 0, "log_top", "log"), (0, 3, 0, "planks"),
                     (-2, 4, 0, "deepslate"), (-1, 4, 0, "deepslate"), (0, 4, 0, "deepslate"), (1, 4, 0, "deepslate"), (2, 4, 0, "deepslate"),
                     (-1, 2, 0, "glass_lit"), (1, 2, 0, "glass_lit"), (-1, 3, 0, "glass_lit"), (1, 3, 0, "glass_lit")],
             badge="LA MANSIÓN", h="ENORME Y DE NOCHE", s="Llena de illagers",
             say="Es enorme, y por dentro está llena de illagers."),
        dict(t="scene", anim="horde", bs=161, oy=0.561, mob="saqueador", mob_held="axe_iron", waves=2, per_wave=2, held="sword_iron",
             badge="PELIGRO", h="LOS VINDICADORES", s="Con hachas que pegan muy fuerte",
             say="Los vindicadores te atacan con hachas que pegan muy fuerte. Entra con buena armadura."),
        dict(t="card", badge="EL PREMIO", h="TÓTEM DE LA INMORTALIDAD", s="Cada invocador suelta uno", hero=("sprite", "totem"), glint=True,
             say="¿El premio? Cada invocador suelta un tótem de la inmortalidad, que te salva de morir una vez. Sígueme para más guías."),
    ],
)
