# -*- coding: utf-8 -*-
# Short guía (tema nuevo: encantamientos de nivel 30; el Short 003 contó los mejores encantamientos y el 004 el
# truco del atril; los temas de temas.md siguen aplazados).
# Escrito el 16/12/2026 para publicar el 17/12/2026.
# Fuentes (búsqueda web del 16/12/2026; Minecraft Wiki «Enchanting Table» y «Enchanting mechanics», y guías de
# Prima Games, Shockbyte, Destructoid y CurseForge; Java y Bedrock):
# - Mesa de encantamientos: 1 libro, 2 diamantes y 4 de obsidiana.
# - Estantería: 6 tablas y 3 libros.
# - Hacen falta 15 estanterías alrededor de la mesa, a un bloque de distancia y sin nada en medio, para ver las
#   opciones de nivel 30. Más de 15 no sirven de nada.
# - La opción de abajo pide tener nivel 30, pero solo gasta 3 niveles y 3 lapislázuli.
_P = ("cube", "planks"); _B = ("sprite", "book"); _D = ("sprite", "diamond"); _O = ("cube", "obsidian")
_SHELVES = [(x, y, -2, "bookshelf") for y in (1, 2) for x in (-1, 0, 1)] + [(-2, y, z, "bookshelf") for y in (1, 2) for z in (-1, 0, 1)] \
           + [(-2, 1, -2, "bookshelf"), (-2, 2, -2, "bookshelf"), (2, 1, -2, "bookshelf")]
SHORT = dict(
    slug="061-encantamientos-nivel-30",
    date="2026-12-17",
    theme="cueva",
    title="Tu mesa de ENCANTAMIENTOS está a MEDIO GAS (el truco del nivel 30) 📚 #minecraft #shorts",
    desc="Cómo conseguir encantamientos de nivel 30 en Minecraft: la mesa, las 15 estanterías, dónde ponerlas y lo que de verdad cuesta encantar.",
    tags=["minecraft", "mesa de encantamientos", "encantamientos nivel 30", "15 estanterias", "como encantar minecraft", "lapislazuli", "minecraft guia", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #encantamientos",
    scenes=[
        dict(t="title", h="ENCANTAMIENTOS DE NIVEL 30", badge="GUÍA", splash="¡Al máximo!", hero=("cube", "ench_top", "ench_side"),
             say="¿Sabías que tu mesa de encantamientos está a medio gas? Sin este truco secreto, nunca verás los encantamientos de nivel treinta."),
        dict(t="scene", anim="craft", grid=[None, _B, None, _D, _O, _D, _O, _O, _O], result=("cube", "ench_top", "ench_side"),
             badge="1 · LA MESA", h="LA MESA", s="1 libro, 2 diamantes y 4 de obsidiana",
             say="Primero, la mesa: un libro, dos diamantes y cuatro bloques de obsidiana."),
        dict(t="scene", anim="craft", grid=[_P, _P, _P, _B, _B, _B, _P, _P, _P], result=("cube", "bookshelf"),
             badge="2 · LAS ESTANTERÍAS", h="15 ESTANTERÍAS", s="Cada una: 6 tablas y 3 libros",
             say="Después, quince estanterías. Cada una lleva seis tablas y tres libros."),
        dict(t="scene", anim="build", ground="stone", bs=150, oy=0.6, blocks=[(0, 1, 0, "ench_top", "ench_side")] + _SHELVES, prebuilt=1,
             drop=2.0, end_frac=0.7, char_pos=(1.3, 0.5, 1.3),
             badge="3 · ALREDEDOR", h="A UN BLOQUE", s="Un hueco libre entre la mesa y los libros",
             say="Ponlas alrededor de la mesa, dejando un bloque libre en medio, sin nada que estorbe. Más de quince no sirven."),
        dict(t="stat", big="3", label="niveles", small="El de nivel 30 solo gasta 3 niveles y 3 lapislázuli", hero=("sprite", "lapis"),
             say="Y el secreto: el encantamiento de nivel treinta solo te gasta tres niveles y tres lapislázuli. Eso sí, tienes que tener nivel treinta."),
        dict(t="card", h="¿QUÉ ENCANTAS PRIMERO?", s="Dímelo en comentarios", hero=("sprite", "book"),
             say="¿Qué encantarías primero? Dímelo en comentarios, y sígueme para más guías."),
    ],
)
