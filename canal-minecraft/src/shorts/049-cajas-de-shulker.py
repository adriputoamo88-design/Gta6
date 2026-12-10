# -*- coding: utf-8 -*-
# Short guía (temas.md, «Cajas de shulker: cómo conseguirlas y por qué cambian el juego»). Escrito el 10/12/2026.
# Datos estables desde hace años (Minecraft Wiki: Shulker, Shulker Shell, Shulker Box, End City, End Gateway;
# nombres oficiales en español del archivo es_es.json del juego):
# - Los shulkers solo aparecen de forma natural en las ciudades del End. Para llegar: al vencer al dragón aparece
#   un nexo del End; lanzando una perla de ender a él viajas a las islas exteriores, donde están las ciudades.
# - Cerrados parecen bloques de purpur. Disparan proyectiles que dan Levitación.
# - Al morir, sueltan un caparazón de shulker con un 50 % de probabilidad (más con Botín).
# - Receta: 2 caparazones de shulker + 1 cofre (caparazón, cofre, caparazón, en vertical).
# - La caja tiene 27 huecos y, al romperla, conserva todo lo que lleva dentro. Se puede teñir de 16 colores.
SHELL = ("sprite", "shulker_shell")
BOX = ("cube", "shulker_top", "shulker_side")
SHORT = dict(
    slug="049-cajas-de-shulker",
    date="2026-12-11",
    theme="end",
    title="La CAJA que te da 27 huecos MÁS: así se consigue una caja de shulker 📦 #minecraft #shorts",
    desc="Dónde están los shulkers, cómo llegar a las ciudades del End, la receta de la caja de shulker y por qué cambia el juego: 27 huecos que te llevas llenos al romperla.",
    tags=["minecraft", "caja de shulker", "como conseguir una caja de shulker", "shulker", "ciudad del end", "minecraft guia", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #shulker",
    scenes=[
        dict(t="title", h="CAJAS DE SHULKER", badge="GUÍA", splash="¡27 huecos más!", hero=BOX, glint=True,
             say="¿Tu inventario siempre está lleno? Hay una caja que cabe en un hueco y guarda veintisiete, pero tendrás que quitársela a un mob peligroso."),
        dict(t="scene", anim="walk", bs=158, oy=0.479, dark=0.2, fade_left=-2.2, ground="end",
             props=[(2, 1, ("purpur", None)), (5, -1, ("end_stone", None)), (8, 1, ("purpur", None)), (11, -1, ("purpur", None))],
             badge="1 · EL VIAJE", h="CIUDADES DEL END", s="Tras vencer al dragón",
             say="Primero, vence al dragón. Lanza una perla de ender al nexo del End que aparece y llegarás a las ciudades del End."),
        dict(t="scene", anim="build", bs=140, oy=0.6, end_frac=0.78, drop=1.0, ground="end", char_pos=(-1.9, 0.5, 1.9),
             blocks=[(-1, 1, 0, "purpur"), (0, 1, 0, "purpur"), (1, 1, 0, "purpur"),
                     (-1, 2, 0, "purpur"), (1, 2, 0, "purpur"), (0, 2, 0, "shulker_top", "shulker_side"),
                     (-1, 3, 0, "purpur"), (0, 3, 0, "purpur"), (1, 3, 0, "purpur"),
                     (0, 4, 0, "shulker_top", "shulker_side")],
             badge="2 · LOS SHULKERS", h="PARECEN BLOQUES", s="Y sus balas te hacen levitar",
             say="Allí viven los shulkers. Se esconden entre los bloques de purpur y te disparan balas que te hacen levitar."),
        dict(t="scene", anim="mine", bs=178, oy=0.528, ground="end", block=("shulker_top", "shulker_side"), drop="shulker_shell", count=1, plus=False, tool="sword_diamond",
             badge="3 · EL BOTÍN", h="CAPARAZÓN DE SHULKER", s="Lo sueltan la mitad de las veces",
             say="Cada shulker suelta un caparazón la mitad de las veces. Necesitas dos."),
        dict(t="scene", anim="craft", grid=[None, SHELL, None, None, ("cube", "chest_top", "chest_side"), None, None, SHELL, None],
             result=BOX, badge="4 · LA RECETA", h="2 CAPARAZONES + 1 COFRE", s="Y ya tienes tu caja de shulker",
             say="Dos caparazones y un cofre, y ya tienes tu caja de shulker."),
        dict(t="card", badge="LO MEJOR", h="NO PIERDE NADA", s="Al romperla, te la llevas llena", hero=BOX, glint=True,
             say="Lo mejor: al romperla, no se cae nada. Te la llevas llena, con veintisiete huecos dentro de uno solo."),
        dict(t="stat", big="16", label="colores", small="Tíñelas para ordenarlo todo", hero=BOX,
             say="Y puedes teñirla de dieciséis colores para ordenarlo todo. Sígueme para más guías."),
    ],
)
