# -*- coding: utf-8 -*-
# Short de curiosidades. Comprobado el 29/11/2026 (Minecraft Wiki; Java y Bedrock):
# - Andamio: se sube saltando, se baja agachado; si se rompe el de abajo, cae toda la columna.
# - Barril: misma capacidad que un cofre normal y se abre aunque tenga un bloque encima.
# - Compostador: semillas, hojas y otras plantas -> polvo de hueso.
# - Alto horno (minerales) y ahumador (comida): el doble de rápidos que el horno.
# - Magnetita: una brújula usada en ella apunta a ella, también en el Nether.
SHORT = dict(
    slug="028-bloques-utiles",
    date="2026-11-30",
    theme="superficie",
    title="5 BLOQUES que casi nadie usa (y son muy útiles) 🧱 #minecraft #shorts",
    desc="El andamio, el barril, el compostador, el alto horno y el ahumador, y la magnetita: cinco bloques que te facilitan la vida en Minecraft.",
    tags=["minecraft", "bloques utiles minecraft", "andamio", "barril", "compostador", "magnetita", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #trucos",
    scenes=[
        dict(t="title", h="5 BLOQUES ÚTILES", badge="CURIOSIDADES", splash="¡Úsalos!", hero=("cube", "barrel_top", "barrel_side"),
             say="Cinco bloques que casi nadie usa, y que te van a facilitar la vida."),
        dict(t="tip", n="1", badge="ANDAMIO", h="Sube saltando", s="Baja agachado. Rompe el de abajo y cae toda la torre", hero=("cube", "scaffolding"),
             say="Uno: el andamio. Subes saltando, bajas agachado, y si rompes el de abajo, se cae toda la torre."),
        dict(t="tip", n="2", badge="BARRIL", h="Un cofre mejor", s="Se abre aunque tenga un bloque encima", hero=("cube", "barrel_top", "barrel_side"),
             say="Dos: el barril. Guarda lo mismo que un cofre, pero se abre aunque tenga un bloque encima."),
        dict(t="tip", n="3", badge="COMPOSTADOR", h="Plantas a abono", s="Semillas y hojas = polvo de hueso", hero=("cube", "composter_top", "composter_side"),
             say="Tres: el compostador. Echa semillas, hojas o plantas, y te dará polvo de hueso para tus cultivos."),
        dict(t="tip", n="4", badge="ALTO HORNO Y AHUMADOR", h="El doble de rápido", s="Minerales y comida", hero=("cube", "stone_bricks"),
             say="Cuatro: el alto horno y el ahumador. Funden minerales y cocinan comida el doble de rápido que un horno normal."),
        dict(t="tip", n="5", badge="MAGNETITA", h="Brújula a medida", s="Apunta a ella, incluso en el Nether", hero=("sprite", "compass"),
             say="Y cinco: la magnetita. Úsala con una brújula, y la brújula apuntará a ella, incluso en el Nether. Sígueme para más trucos."),
    ],
)
