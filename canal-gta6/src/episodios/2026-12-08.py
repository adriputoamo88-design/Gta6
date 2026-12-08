# -*- coding: utf-8 -*-
"""Episodio del martes 08/12/2026.
Fuentes: VGC, TrueAchievements, Push Square, Forbes, timesaver.gg (The Game Awards 2026: GTA 6 el más nominado con 8, incluido GOTY,
dirección, narrativa, dirección de arte, banda sonora, diseño de audio y mejor interpretación para Manni L. Perez como Lucía;
gala el 10 de diciembre; también en la lista del voto del público). Instant Gaming News (nieve en los archivos, hallazgo de un modder, sin confirmar).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e21-game-awards": "Martes 08/12 · 18:00", "s21-nieve-vice-city": "Martes 08/12 · 21:00"}

VIDEOS = [
dict(
 slug="e21-game-awards",
 theme="money",
 title="GTA 6 es el MÁS NOMINADO de The Game Awards 2026: ¿se lleva el GOTY?",
 thumb=dict(top="GTA 6", big="8\nNOMINACIONES", tag="THE GAME\nAWARDS", icon="trophy"),
 tags=["gta 6 game awards","the game awards 2026","gta 6 goty","gta 6 juego del año","gta 6 nominaciones","gta 6 lucia actriz","manni l perez","gta 6 premios","game awards 10 diciembre","gta 6 español"],
 desc="GTA 6 es el juego con más nominaciones de The Game Awards 2026: ocho, incluida la de Juego del Año. Repasamos todas sus candidaturas, sus rivales y cuándo es la gala, el 10 de diciembre.",
 scenes=[
  dict(t="title", h="THE GAME AWARDS 2026", s="GTA 6, el más nominado",
       say="GTA 6 llega a los premios más importantes del año como el gran favorito. Es el juego con más nominaciones de The Game Awards dos mil veintiséis."),
  dict(t="stat", big="8", label="Nominaciones", small="Más que ningún otro juego este año", icon="trophy",
       say="Ocho nominaciones en total, más que ningún otro juego. Le siguen Resident Evil Requiem y Control Resonant, con seis cada uno.", chapter="Nominaciones"),
  dict(t="bullets", h="SUS CANDIDATURAS", items=["Juego del Año", "Dirección y narrativa", "Dirección de arte", "Banda sonora y audio"],
       say="Está nominado a juego del año, mejor dirección, mejor narrativa, mejor dirección de arte, mejor banda sonora y mejor diseño de audio.", chapter="Categorías"),
  dict(t="card", who="lucia", name="LUCÍA", role="Mejor interpretación",
       lines=["Manni L. Perez", "Nominada por su papel", "como Lucía Caminos"],
       say="Y una de las más especiales: Manni L. Perez, la actriz que da vida a Lucía, está nominada a mejor interpretación.", chapter="Lucía"),
  dict(t="bullets", h="SUS RIVALES AL GOTY", items=["007 First Light", "Control Resonant", "Phantom Blade Zero", "Resident Evil Requiem", "Zelda: Ocarina of Time"],
       say="Sus rivales al juego del año: 007 First Light, Control Resonant, Phantom Blade Zero, Resident Evil Requiem, y la nueva versión de Zelda: Ocarina of Time.", chapter="Rivales"),
  dict(t="stat", big="10 DIC", label="La gala", small="Jueves 10 de diciembre", icon="clock",
       say="La gala es el jueves diez de diciembre. Y además, GTA 6 también está en la lista para el premio que vota el público.", chapter="Cuándo"),
  dict(t="icon", icon="question", h="¿GANARÁ?", s="Déjanos tu apuesta en comentarios",
       say="¿Crees que se lo llevará? ¿O le ganará otro? Déjame tu pronóstico en los comentarios, y el viernes repasamos los resultados."),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s21-nieve-vice-city",
 theme="ocean", short=True, short_title="¿Nieve en Vice City?",
 title="¿NIEVE en Vice City? Lo han encontrado en los archivos de GTA 6 ❄️",
 thumb=dict(top="GTA 6", big="¿NIEVE?", tag="EN VICE CITY", icon="globe"),
 tags=["gta 6","gta 6 nieve","gta 6 navidad","gta 6 secretos","gta 6 shorts","gta 6 archivos"],
 desc="Un modder asegura haber encontrado nieve en los archivos de GTA 6. El efecto no está terminado y Rockstar no ha anunciado nada. Información sin confirmar.",
 scenes=[
  dict(t="icon", icon="globe", h="¿NIEVE EN VICE CITY?", s="En los archivos del juego",
       say="¿Nieve en Vice City? Un modder asegura haberla encontrado escondida en los archivos de GTA 6."),
  dict(t="icon", icon="search", h="SIN TERMINAR", s="El efecto tiene fallos",
       say="El efecto no está terminado y tiene fallos, así que no se puede ver jugando normalmente."),
  dict(t="icon", icon="bell", h="¿NAVIDAD EN LEONIDA?", s="Rockstar no ha dicho nada",
       say="¿Llegará alguna vez nevando a Leonida? Rockstar no ha dicho nada. Sígueme y te lo cuento si pasa."),
 ]),
]
