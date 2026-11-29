# -*- coding: utf-8 -*-
# Short de truco. Comprobado el 29/11/2026 (Minecraft Wiki "Obsidian" y "Nether portal"; Java y Bedrock):
# - El agua que toca una fuente de lava la convierte en obsidiana.
# - El marco mínimo del portal es de 4x5 sin esquinas = 10 bloques de obsidiana.
# - Método del molde: se hace la forma del marco con bloques normales, se pone lava en cada hueco y se vierte agua encima.
# - Se enciende con mechero (o carga ígnea). Los portales en ruinas ya traen parte de la obsidiana.
SHORT = dict(
    slug="027-portal-sin-diamante",
    date="2026-11-30",
    theme="nether",
    title="Portal al NETHER sin PICO DE DIAMANTE (truco del agua y la lava) 🔥 #minecraft #shorts",
    desc="Cómo hacer la obsidiana del portal del Nether con agua y lava, sin necesitar un pico de diamante.",
    tags=["minecraft", "portal del nether", "portal sin pico de diamante", "obsidiana con agua y lava", "como hacer un portal al nether", "minecraft trucos", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #nether",
    scenes=[
        dict(t="title", h="PORTAL SIN DIAMANTE", badge="TRUCO", splash="¡Sin picar!", hero=("sprite", "nether_portal"),
             say="Cómo hacer un portal al Nether sin pico de diamante, aunque no puedas picar obsidiana."),
        dict(t="card", badge="EL TRUCO", h="AGUA + LAVA", s="Si el agua toca una fuente de lava, se convierte en obsidiana", hero=("cube", "obsidian"),
             say="El truco: cuando el agua toca una fuente de lava, la convierte en obsidiana."),
        dict(t="stat", big="10", label="de obsidiana", small="Marco de 4x5 sin esquinas. Hazlo junto a un lago de lava", hero=("sprite", "bucket_lava"),
             say="El marco necesita diez bloques: cuatro de ancho por cinco de alto, sin las esquinas. Lo más fácil es hacerlo junto a un lago de lava."),
        dict(t="card", badge="PASO A PASO", h="HAZ UN MOLDE", s="Lava en cada hueco del marco y agua por encima", hero=("cube", "dirt"),
             say="Haz un molde con bloques normales, con la forma del marco. Vierte lava en cada hueco y échale agua por encima: se convierte en obsidiana. Luego recoge el agua y quita el molde."),
        dict(t="card", badge="¡LISTO!", h="ENCIÉNDELO", s="Con un mechero. Los portales en ruinas ya traen obsidiana", hero=("sprite", "nether_portal"),
             say="Enciéndelo con un mechero. Y un truco extra: los portales en ruinas que encuentras por el mundo ya tienen parte de la obsidiana. Sígueme para más trucos."),
    ],
)
