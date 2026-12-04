# -*- coding: utf-8 -*-
# Short de comparación (idea del usuario: guion 3 de guiones/guiones-1-minuto.md). Comprobado el 04/12/2026.
# Fuentes (Minecraft Wiki: "Netherite Pickaxe", "Diamond Pickaxe", "Netherite Sword", "Netherite Armor",
#          "Netherite Ingot", "Netherite Upgrade Smithing Template", "Item (entity)"):
# - Durabilidad del pico: diamante 1561, netherita 2031 (Java y Bedrock). 2031 / 1561 = 1,30 -> "casi un tercio más".
# - Velocidad de minado: diamante 8, netherita 9 -> "un poco más rápido".
# - Espada: la de netherita hace 1 punto más de daño que la de diamante (Java 7 -> 8; Bedrock 8 -> 9).
# - Armadura: los mismos puntos de armadura por pieza; cada pieza de netherita da 10 % de resistencia al empuje
#   (40 % con las cuatro) y 3 de dureza (diamante: 2).
# - Los objetos de netherita no se queman en el fuego ni en la lava: flotan en la lava. Los de diamante se destruyen.
# - Lingote: 4 restos de netherita + 4 lingotes de oro. La mejora se hace en la mesa de herrería con la
#   plantilla de mejora de netherita, que se encuentra en los cofres de los bastiones (y se puede duplicar con 7 diamantes).
# Ajuste del guion original: "casi no te mueven los golpes" se cambió por el dato exacto (un 40 % menos de empuje).
SHORT = dict(
    slug="037-diamante-vs-netherita",
    date="2026-12-05",
    theme="nether",
    title="DIAMANTE vs NETHERITA: ¿merece la pena mejorar? ⚔️ #minecraft #shorts",
    desc="Durabilidad, velocidad, daño, armadura y la gran ventaja de la netherita: no se quema en la lava. Y lo que cuesta mejorar tu equipo.",
    tags=["minecraft", "diamante vs netherita", "netherita minecraft", "equipo de netherita", "mejorar a netherita", "minecraft guia", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #netherita",
    scenes=[
        dict(t="title", h="DIAMANTE VS NETHERITA", badge="COMPARACIÓN", splash="¿Merece la pena?", hero=("sprite", "netherite_ingot"),
             say="¿Tu equipo de diamante es suficiente? Hay un peligro del que solo te salva la netherita."),
        dict(t="scene", anim="mine", ground="deep", block=("deep_diamond_ore", None), drop="diamond", count=1, plus=False, tool="pick_netherite",
             badge="1 · DURABILIDAD", h="DE 1561 A 2031 USOS", s="El de netherita dura casi un tercio más",
             say="Un pico de diamante aguanta mil quinientos sesenta y un usos. Uno de netherita, dos mil treinta y uno. Y pica un poco más rápido."),
        dict(t="scene", anim="mob", mob="zombi", action="walk", hero=True, hero_held="sword_netherite",
             mob_pos=(-1.0, 0.5, 0.7), mob_yaw=-30, hero_pos=(1.1, 0.5, -0.7), hero_yaw=150,
             badge="2 · DAÑO", h="+1 DE DAÑO", s="La espada de netherita pega un punto más",
             say="La espada de netherita hace un punto más de daño."),
        dict(t="stat", big="-40", label="por ciento de empuje", small="Misma armadura, pero cada pieza de netherita resiste el empuje", hero=("sprite", "chestplate"),
             say="La armadura protege lo mismo, pero con el set de netherita, los golpes te empujan un cuarenta por ciento menos."),
        dict(t="scene", anim="build", ground="nether", lava=((0, 0), (1, 0), (0, 1), (1, 1)), end_frac=0.25, bs=190,
             blocks=[(-2, 1, -2, "netherrack"), (2, 1, -2, "netherrack")], char_pos=(-1.0, 0.5, 2.1),
             items=[dict(pos=(0.0, 0.75, 0.3), name="sword_diamond", t0=0.7, burn=True, burn_after=1.3, size=0.85),
                    dict(pos=(1.0, 0.75, 1.0), name="sword_netherite", t0=1.1, size=0.85)],
             badge="3 · EL PELIGRO", h="LA NETHERITA NO SE QUEMA", s="El diamante arde, la netherita flota",
             say="Y aquí está el peligro: si tu espada de diamante cae en la lava, se quema. La de netherita flota, y la recuperas."),
        dict(t="scene", anim="craft", grid=[("sprite", "netherite_scrap"), ("sprite", "gold_ingot")] * 4 + [None],
             result=("sprite", "netherite_ingot"), badge="LO MALO", h="ES CARA", s="4 restos de netherita + 4 lingotes de oro",
             say="¿Lo malo? Es cara: cada lingote son cuatro restos de netherita y cuatro de oro, más una plantilla que hay en los bastiones."),
        dict(t="card", badge="VEREDICTO", h="AL FINAL, NETHERITA", s="Para empezar, el diamante sobra", hero=("sprite", "netherite_ingot"), glint=True,
             say="Para empezar, el diamante sobra. Para el final del juego, netherita sin dudar. Sígueme para más comparaciones."),
    ],
)
