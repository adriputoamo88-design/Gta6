# -*- coding: utf-8 -*-
# Short guía (temas.md, «La mejor armadura y cómo encantarla»). Escrito el 09/12/2026.
# Datos estables desde hace años (Minecraft Wiki: Armor, Protection, Respiration, Aqua Affinity, Swift Sneak,
# Feather Falling, Depth Strider, Unbreaking, Mending; nombres oficiales en español del archivo es_es.json del juego):
# - Diamante y netherita son las mejores armaduras (la netherita, además, resiste el empuje: ver el Short 037).
# - Protección (máx. IV) reduce casi todos los tipos de daño y va en las cuatro piezas. No se combina con las
#   otras protecciones (contra el fuego, las explosiones o los proyectiles).
# - Casco: Respiración (máx. III) alarga el tiempo bajo el agua; Afinidad acuática quita la penalización al picar
#   bajo el agua.
# - Grebas: Sigilo veloz (máx. III) aumenta la velocidad al ir agachado. Solo se consigue en los cofres de las
#   ciudades antiguas (oscuridad profunda, donde aparece el Warden): no sale en la mesa ni en los aldeanos.
# - Botas: Caída de pluma (máx. IV) reduce el daño por caída; Agilidad acuática (máx. III) te hace más rápido en el agua.
# - Irrompibilidad (máx. III) y Reparación (la experiencia repara el objeto) van en todas las piezas.
D = ("sprite", "diamond")
SHORT = dict(
    slug="047-armadura-perfecta",
    date="2026-12-10",
    theme="superficie",
    title="La ARMADURA PERFECTA de Minecraft: el encantamiento de cada pieza 🛡️ #minecraft #shorts",
    desc="Qué encantamientos poner en cada pieza de la armadura: Protección IV, Respiración y Afinidad acuática en el casco, Sigilo veloz en las grebas, Caída de pluma y Agilidad acuática en las botas, e Irrompibilidad y Reparación en todas.",
    tags=["minecraft", "mejor armadura minecraft", "encantamientos armadura", "sigilo veloz", "proteccion iv", "minecraft guia", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #encantamientos",
    scenes=[
        dict(t="title", h="LA ARMADURA PERFECTA", badge="GUÍA", splash="¡Pieza a pieza!", hero=("sprite", "chestplate"), glint=True,
             say="¿Crees que tu armadura está completa? Hay un encantamiento que solo está en un lugar muy peligroso. Te digo qué va en cada pieza."),
        dict(t="scene", anim="craft", grid=[D, None, D, D, D, D, D, D, D], result=("sprite", "chestplate"),
             badge="1 · LA BASE", h="DIAMANTE O NETHERITA", s="Y en las cuatro piezas, Protección IV",
             say="La base: diamante o netherita. Y en las cuatro piezas, Protección cuatro, que reduce casi todo el daño."),
        dict(t="tip", n="2", badge="CASCO", h="Respiración III", s="+ Afinidad acuática", hero=("cube", "water"), glint=True,
             say="En el casco, Respiración tres y Afinidad acuática, para aguantar y picar bajo el agua."),
        dict(t="scene", anim="walk", bs=158, oy=0.479, dark=0.45, fade_left=-2.2, ground="sculk",
             props=[(2, 1, ("sculk", None)), (5, -1, ("deepslate", None)), (8, 1, ("sculk", None)), (11, -1, ("deepslate", None))],
             badge="3 · GREBAS", h="SIGILO VELOZ III", s="Solo en las ciudades antiguas",
             say="En las grebas, Sigilo veloz tres: agachado vas mucho más rápido. Y solo está en los cofres de las ciudades antiguas, donde aparece el Warden."),
        dict(t="tip", n="4", badge="BOTAS", h="Caída de pluma IV", s="+ Agilidad acuática III", hero=("sprite", "boots"), glint=True,
             say="En las botas, Caída de pluma cuatro, para las caídas, y Agilidad acuática tres, para nadar rápido."),
        dict(t="scene", anim="mine", ground="stone", block=("coal_ore", None), drop="xp", count=1, plus=False, tool="pick_iron",
             badge="5 · EN TODAS", h="IRROMPIBILIDAD + REPARACIÓN", s="La experiencia arregla tu armadura",
             say="Y en todas, Irrompibilidad tres y Reparación: la experiencia que recoges arregla tu armadura."),
        dict(t="scene", anim="mob", mob="zombi", action="walk", hero=True, hero_held="sword_diamond",
             mob_pos=(-1.0, 0.5, 0.7), mob_yaw=-30, hero_pos=(1.1, 0.5, -0.7), hero_yaw=150,
             badge="LISTO", h="ARMADURA PERFECTA", s="¿A la tuya le falta alguno?",
             say="¿A la tuya le falta alguno? Sígueme para más guías."),
    ],
)
