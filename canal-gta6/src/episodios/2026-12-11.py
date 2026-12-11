# -*- coding: utf-8 -*-
"""Episodio del viernes 11/12/2026.
Fuentes: VGC, Deadline, Variety, NPR, ComicBook, CBR, Beebom, ScreenRant, Nintendo Life, GamesRadar (The Game Awards 2026, 10/12,
Peacock Theater de Los Ángeles: GTA VI Juego del Año; mejor narrativa; mejor interpretación para Manni L. Perez; también premio del
público; ~8 premios según VGC y Deadline; dirección, banda sonora y diseño de audio según varios medios; mejor dirección de arte para
Zelda: Ocarina of Time; sin anuncio de PC).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e24-gta6-goty": "Viernes 11/12 · 18:00", "s24-lucia-mejor-actriz": "Viernes 11/12 · 21:00"}

VIDEOS = [
dict(
 slug="e24-gta6-goty",
 theme="money",
 title="GTA 6 GANA el GOTY: todos sus premios en The Game Awards 2026",
 thumb=dict(top="GTA 6", big="¡GOTY!", tag="JUEGO DEL\nAÑO 2026", icon="trophy"),
 tags=["gta 6 goty","gta 6 juego del año","the game awards 2026 ganadores","gta 6 game awards","gta 6 premios","manni l perez","gta 6 lucia premio","game awards 2026 resultados","gta 6 mejor narrativa","gta 6 español"],
 desc="Es oficial: GTA 6 es el Juego del Año en The Game Awards 2026. Repasamos todos sus premios, incluida mejor narrativa y mejor interpretación para Manni L. Perez como Lucía, qué se le escapó y si hubo anuncio de PC.",
 scenes=[
  dict(t="title", h="¡GTA 6 ES EL GOTY!", s="The Game Awards 2026",
       say="Ya es oficial: GTA 6 es el juego del año en The Game Awards dos mil veintiséis. Te cuento todos sus premios y lo que pasó en la gala."),
  dict(t="stat", big="GOTY", label="Juego del Año 2026", small="Peacock Theater, Los Ángeles · 10 de diciembre", icon="trophy",
       say="En la gala del diez de diciembre en Los Ángeles, GTA 6 se llevó el gran premio de la noche, por delante de 007 First Light, Control Resonant, Phantom Blade Zero, Resident Evil Requiem y Zelda.", chapter="Juego del Año"),
  dict(t="stat", big="~8", label="Premios en total", small="Según VGC y Deadline", icon="star",
       say="En total, alrededor de ocho premios, según medios como VGC y Deadline. Fue el gran dominador de la noche.", chapter="Premios"),
  dict(t="bullets", h="SUS PREMIOS", items=["Juego del Año", "Mejor narrativa", "Mejor interpretación (Lucía)", "Premio del público"],
       say="Entre ellos: juego del año, mejor narrativa, mejor interpretación para la actriz de Lucía, y el premio que vota el público. Varios medios añaden también mejor dirección, banda sonora y diseño de audio.", chapter="La lista"),
  dict(t="card", who="lucia", name="MANNI L. PEREZ", role="Mejor interpretación",
       lines=["Actriz de Lucía Caminos", "Premio a mejor interpretación", "Por delante de RE Requiem y 007"],
       say="Uno de los momentos de la noche: Manni L. Perez, la actriz que da vida a Lucía, ganó el premio a mejor interpretación.", chapter="Lucía"),
  dict(t="icon", icon="search", h="LO QUE SE LE ESCAPÓ", s="Dirección de arte: para Zelda",
       say="¿Qué se le escapó? La mejor dirección de arte, que se llevó la nueva versión de Zelda: Ocarina of Time."),
  dict(t="icon", icon="question", h="¿Y EL PC?", s="Ningún anuncio en la gala",
       say="¿Y la versión de PC? Pese a los rumores de esta semana, Rockstar no anunció nada en la gala. Seguimos esperando.", chapter="¿PC?"),
  dict(t="icon", icon="bell", h="¿MERECIDO?", s="Déjalo en comentarios",
       say="¿Te parece merecido? ¿O se lo habrías dado a otro? Déjalo en los comentarios."),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s24-lucia-mejor-actriz",
 theme="sunset", short=True, short_title="La actriz de Lucía, mejor interpretación",
 title="La actriz de LUCÍA gana MEJOR INTERPRETACIÓN en The Game Awards 🏆",
 thumb=dict(top="GTA 6", big="LUCÍA\nGANA", tag="MEJOR\nINTERPRETACIÓN", icon="trophy"),
 tags=["gta 6","manni l perez","gta 6 lucia","game awards 2026","gta 6 shorts","mejor interpretacion"],
 desc="Manni L. Perez, la actriz de Lucía Caminos en GTA 6, gana el premio a mejor interpretación en The Game Awards 2026. GTA 6 se llevó además el premio al Juego del Año.",
 scenes=[
  dict(t="card", who="lucia", name="MANNI L. PEREZ", role="Mejor interpretación",
       lines=["Actriz de Lucía", "The Game Awards 2026"],
       say="Manni L. Perez, la actriz que da vida a Lucía en GTA 6, ha ganado el premio a mejor interpretación en The Game Awards."),
  dict(t="stat", big="GOTY", label="Y GTA 6, Juego del Año", small="The Game Awards 2026", icon="trophy",
       say="Y la misma noche, GTA 6 se llevó el premio gordo: juego del año."),
  dict(t="icon", icon="bell", h="¿MERECIDO?", s="Cuéntamelo en comentarios",
       say="¿Merecido? Sígueme para más de GTA 6."),
 ]),
]
