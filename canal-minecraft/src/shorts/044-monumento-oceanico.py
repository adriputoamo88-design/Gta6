# -*- coding: utf-8 -*-
# Short guía (temas.md, «Cómo encontrar un monumento oceánico y qué hay dentro»). Escrito el 07/12/2026.
# Datos estables desde hace años (Minecraft Wiki: Ocean Monument, Elder Guardian, Cartographer, Mining Fatigue):
# - Los monumentos oceánicos aparecen en los biomas de océano profundo.
# - El aldeano cartógrafo vende un mapa de explorador oceánico que lleva al monumento más cercano.
# - Los defienden guardianes y tres guardianes ancianos. Los guardianes ancianos ponen Fatiga minera III a los
#   jugadores cercanos (unos 50 bloques), y la leche quita los efectos.
# - Respiración (casco) da más tiempo bajo el agua; Afinidad acuática quita la penalización al picar bajo el agua;
#   la poción de respiración acuática deja respirar bajo el agua.
# - En la sala del tesoro hay 8 bloques de oro dentro de prismarina oscura. Hay salas con esponjas mojadas, y los
#   guardianes ancianos también sueltan una esponja mojada.
SHORT = dict(
    slug="044-monumento-oceanico",
    date="2026-12-08",
    theme="cueva",
    title="Hay 8 BLOQUES DE ORO escondidos bajo el mar: el monumento oceánico 🌊 #minecraft #shorts",
    desc="Cómo encontrar un monumento oceánico (o comprar el mapa al cartógrafo), qué llevar para no ahogarte ni quedarte sin poder picar, y el premio: 8 bloques de oro y salas de esponjas.",
    tags=["minecraft", "monumento oceanico", "como encontrar un monumento oceanico", "guardian anciano", "esponjas minecraft", "minecraft guia", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #monumentooceanico",
    scenes=[
        dict(t="title", h="MONUMENTO OCEÁNICO", badge="GUÍA", splash="¡8 bloques de oro!", hero=("cube", "gold_block"),
             say="¿Sabías que en el fondo del mar hay un templo con ocho bloques de oro escondidos? Te digo cómo encontrarlo."),
        dict(t="scene", anim="build", bs=146, oy=0.592, ground="sand", night=0.55, end_frac=0.75, char=False,
             blocks=[(-1, 1, -1, "prismarine_bricks"), (0, 1, -1, "prismarine_bricks"), (1, 1, -1, "prismarine_bricks"),
                     (-1, 1, 0, "prismarine_bricks"), (1, 1, 0, "prismarine_bricks"), (-1, 1, 1, "prismarine_bricks"), (1, 1, 1, "prismarine_bricks"),
                     (0, 1, 1, "dark_prismarine"), (0, 1, 0, "sea_lantern"),
                     (-1, 2, -1, "prismarine"), (1, 2, -1, "prismarine"), (0, 2, -1, "sea_lantern"), (0, 2, 0, "prismarine"), (0, 3, -1, "prismarine")],
             badge="DÓNDE", h="EN EL OCÉANO PROFUNDO", s="O cómprale el mapa al cartógrafo",
             say="Aparece en los océanos profundos. Y si no quieres buscar, el aldeano cartógrafo vende un mapa que te lleva al más cercano."),
        dict(t="scene", anim="mine", bs=178, oy=0.528, ground="sand", block=("prismarine_bricks", None), count=0, plus=False, break_t=4.6, dark=0.25,
             badge="PELIGRO", h="FATIGA MINERA", s="Te la ponen los 3 guardianes ancianos",
             say="Dentro te esperan los guardianes y tres guardianes ancianos, que te ponen fatiga minera: picar se vuelve lentísimo."),
        dict(t="hotbar", h="LLÉVATE ESTO",
             items=[(("sprite", "potion"), "POCIÓN", "De respiración acuática"),
                    (("sprite", "bucket_milk"), "LECHE", "Quita la fatiga minera"),
                    (("sprite", "book"), "CASCO ENCANTADO", "Respiración y Afinidad acuática")],
             say="Lleva pociones de respiración acuática, leche para quitarte la fatiga, y un casco con Respiración y Afinidad acuática."),
        dict(t="scene", anim="build", bs=154, oy=0.577, ground="sand", end_frac=0.75, char_pos=(-1.7, 0.5, 1.6), drop=1.2,
             blocks=[(-1, 1, -1, "dark_prismarine"), (0, 1, -1, "dark_prismarine"), (1, 1, -1, "dark_prismarine"), (-1, 2, -1, "dark_prismarine"), (1, 2, -1, "dark_prismarine"),
                     (0, 1, 0, "gold_block"), (1, 1, 0, "gold_block"), (0, 1, 1, "gold_block"), (1, 1, 1, "gold_block"),
                     (0, 2, 0, "gold_block"), (1, 2, 0, "gold_block"), (0, 2, 1, "gold_block"), (1, 2, 1, "gold_block")],
             badge="EL PREMIO", h="8 BLOQUES DE ORO", s="Dentro de prismarina oscura · y salas de esponjas",
             say="¿El premio? En la sala central hay ocho bloques de oro, escondidos dentro de prismarina oscura. Y en otras salas, esponjas."),
        dict(t="card", badge="¿YA LO HAS VISTO?", h="CUÉNTAMELO", s="Más guías de Minecraft, aquí", hero=("cube", "sea_lantern"), glint=True,
             say="¿Has entrado alguna vez en uno? Cuéntamelo en los comentarios. Sígueme para más guías."),
    ],
)
