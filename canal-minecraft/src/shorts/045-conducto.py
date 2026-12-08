# -*- coding: utf-8 -*-
# Short guía (temas.md, «Cómo hacer un conducto (conduit) y para qué sirve»). Escrito el 08/12/2026.
# Datos estables desde hace años (Minecraft Wiki: Conduit, Heart of the Sea, Nautilus Shell, Buried Treasure):
# - Receta: 1 corazón del mar en el centro y 8 caparazones de nautilo alrededor, en la mesa de trabajo.
# - El corazón del mar sale en los cofres de tesoro enterrado (siempre uno); esos tesoros se encuentran con los
#   mapas del tesoro de los naufragios y de las ruinas del océano.
# - Caparazones de nautilo: algunos ahogados aparecen con uno en la mano; también se pescan como tesoro y los vende
#   el vendedor ambulante.
# - Se activa bajo el agua, rodeado de agua, con un marco de bloques de prismarina (prismarina, ladrillos de
#   prismarina, prismarina oscura y linternas marinas): mínimo 16 bloques, completo con 42.
# - Da «Poder del conducto»: respirar bajo el agua, ver mejor bajo el agua y picar más rápido bajo el agua.
#   Con el marco completo, además ataca a los monstruos cercanos que estén en el agua.
FRAME = ([(x, 1, 0, "prismarine_bricks") for x in (-1, 0, 1)] + [(x, 5, 0, "prismarine_bricks") for x in (-1, 0, 1)]
         + [(-2, y, 0, "prismarine") for y in (2, 3, 4)] + [(2, y, 0, "prismarine") for y in (2, 3, 4)]
         + [(-2, 1, 0, "sea_lantern"), (2, 1, 0, "sea_lantern"), (-2, 5, 0, "sea_lantern"), (2, 5, 0, "sea_lantern")])
SHELL = ("sprite", "nautilus_shell")
SHORT = dict(
    slug="045-conducto",
    date="2026-12-09",
    theme="cueva",
    title="Respira bajo el agua SIN pociones: cómo hacer un CONDUCTO en Minecraft 🌊 #minecraft #shorts",
    desc="Cómo conseguir el corazón del mar y los caparazones de nautilo, la receta del conducto y cómo activarlo con un marco de prismarina para respirar, ver y picar más rápido bajo el agua.",
    tags=["minecraft", "conducto minecraft", "como hacer un conducto", "corazon del mar", "caparazon de nautilo", "minecraft guia", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #conducto",
    scenes=[
        dict(t="title", h="EL CONDUCTO", badge="GUÍA", splash="¡Sin pociones!", hero=("sprite", "conduit"),
             say="¿Quieres respirar bajo el agua sin gastar ni una poción? Con un conducto puedes, y te digo cómo hacerlo."),
        dict(t="scene", anim="mine", bs=178, oy=0.528, ground="sand", block=("sand", None), drop="heart_sea", count=1,
             badge="PASO 1", h="EL CORAZÓN DEL MAR", s="En los tesoros enterrados",
             say="Primero, el corazón del mar. Está en los tesoros enterrados, y los encuentras con los mapas de los naufragios y las ruinas del océano."),
        dict(t="scene", anim="mob", bs=181, oy=0.522, mob="ahogado", held="nautilus_shell", action="walk", mob_pos=(0.0, 0.5, 0.0), ground="sand",
             water=[(x, z) for x in range(-2, 3) for z in range(-2, 3) if abs(x) + abs(z) >= 3],
             badge="PASO 2", h="8 CAPARAZONES DE NAUTILO", s="Ahogados, pesca o vendedor ambulante",
             say="Después, ocho caparazones de nautilo. Algunos ahogados los llevan en la mano, y también salen pescando o se los compras al vendedor ambulante."),
        dict(t="scene", anim="craft", grid=[SHELL] * 4 + [("sprite", "heart_sea")] + [SHELL] * 4, result=("sprite", "conduit"),
             badge="PASO 3", h="LA RECETA", s="8 caparazones + 1 corazón del mar",
             say="Ponlos en la mesa de trabajo, con el corazón del mar en el centro."),
        dict(t="scene", anim="build", bs=110, oy=0.66, ground="sand", night=0.5, end_frac=0.7, char=False, drop=1.0,
             blocks=FRAME, items=[dict(name="conduit", pos=(0, 3, 0), size=0.75, glow=(120, 220, 255))],
             badge="PASO 4", h="ACTÍVALO", s="Bajo el agua, con 16 bloques de prismarina",
             say="Colócalo bajo el agua y rodéalo con un marco de prismarina: con dieciséis bloques ya se activa."),
        dict(t="card", badge="PODER DEL CONDUCTO", h="RESPIRA, VE Y PICA", s="Y con el marco completo, ataca a los monstruos", hero=("sprite", "conduit"), glint=True,
             say="Bajo el agua respiras, ves mejor y picas más rápido. Y con el marco completo, ataca a los monstruos que se acerquen. Sígueme para más guías."),
    ],
)
