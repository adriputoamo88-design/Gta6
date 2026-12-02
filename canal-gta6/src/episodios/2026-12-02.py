# -*- coding: utf-8 -*-
"""Episodio del miércoles 02/12/2026.
Fuentes: comunicado de Rockstar/Take-Two del 20/11/2026 (adjunto al Form 8-K de Take-Two en la SEC; take2games.com/ir):
32,5 M de unidades antes del lanzamiento y 3.790 M$ en ventas minoristas el primer día (estimación de la compañía hasta el 19/11);
The Escapist, Wccftech (contexto, Sensor Tower ~24,5 M). Banda sonora original de Justice el 11/12/2026, 30 temas (Rockstar vía GamingBolt, DJ Mag, GTABoom).
CORRIGE el dato de e14 (30/11), que decía que no había cifras oficiales.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e15-ventas-oficiales": "Miércoles 02/12 · 18:00", "s15-banda-sonora-justice": "Miércoles 02/12 · 21:00"}

VIDEOS = [
dict(
 slug="e15-ventas-oficiales",
 theme="money",
 title="OFICIAL: GTA 6 vendió 32,5 MILLONES antes de salir y 3.790 MILLONES el primer día",
 thumb=dict(top="GTA 6", big="3.790\nMILLONES", tag="CIFRAS\nOFICIALES", icon="money"),
 tags=["gta 6 ventas","gta 6 ventas oficiales","gta 6 32 millones","gta 6 record","gta 6 take-two","gta 6 3790 millones","gta 6 lanzamiento record","gta 6 copias vendidas","gta 6 noticias","gta 6 español"],
 desc="Take-Two y Rockstar publicaron las cifras oficiales de GTA 6: 32,5 millones de unidades vendidas antes del lanzamiento y 3.790 millones de dólares en ventas el primer día, el mayor estreno de entretenimiento de la historia. Corrección: en nuestro resumen del 30/11 dijimos que no había cifras oficiales; sí las había desde el 20 de noviembre.",
 scenes=[
  dict(t="title", h="CIFRAS OFICIALES", s="Lo que ha vendido GTA 6, según Take-Two",
       say="Ya tenemos las cifras oficiales de ventas de GTA 6. Y antes de nada, una corrección: en nuestro resumen del lunes dijimos que no había cifras oficiales. Sí las había, desde el veinte de noviembre. Fallo nuestro."),
  dict(t="stat", big="32,5 M", label="Unidades antes del lanzamiento", small="Comunicado oficial · 20 de noviembre", icon="chart",
       say="Según el comunicado de Rockstar y Take-Two, GTA 6 vendió treinta y dos coma cinco millones de unidades antes incluso de salir. Un récord en todas las plataformas.", chapter="Copias"),
  dict(t="stat", big="3.790 M$", label="Ventas el primer día", small="Estimación de la compañía hasta el 19/11", icon="money",
       say="Y el primer día: tres mil setecientos noventa millones de dólares en ventas. Es una estimación de la propia compañía, y se refiere a lo que pagaron los compradores, no a lo que se queda Take-Two.", chapter="Primer día"),
  dict(t="icon", icon="trophy", h="RÉCORD ABSOLUTO", s="El mayor estreno de entretenimiento de la historia",
       say="Con eso, según Take-Two, es el mayor estreno de entretenimiento de la historia: por delante de cualquier videojuego, película o disco.", chapter="El récord"),
  dict(t="vs", h="ANTES Y AHORA", lt="GTA 5", rt="GTA 6", left=["2013", "~800 M$ en 24 h"], right=["2026", "3.790 M$ el primer día"],
       say="Para compararlo: GTA 5 hizo unos ochocientos millones de dólares en sus primeras veinticuatro horas en dos mil trece. GTA 6 lo ha multiplicado por más de cuatro."),
  dict(t="icon", icon="search", h="¿Y LAS ESTIMACIONES?", s="Eran más bajas que la cifra oficial",
       say="Las estimaciones que circulaban antes, como las de Sensor Tower, eran más bajas: hablaban de unos veinticinco millones de copias. La cifra oficial las supera de largo.", chapter="Estimaciones"),
  dict(t="icon", icon="question", h="¿QUÉ FALTA?", s="Sin reparto por plataforma",
       say="Lo que todavía no sabemos: cuántas copias son de PlayStation y cuántas de Xbox. Take-Two no ha dado ese desglose."),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s15-banda-sonora-justice",
 theme="retro", short=True, short_title="La banda sonora de GTA 6 es de Justice",
 title="La BANDA SONORA de GTA 6 la ha hecho JUSTICE 🎧",
 thumb=dict(top="GTA 6", big="JUSTICE", tag="11 DE\nDICIEMBRE", icon="star"),
 tags=["gta 6","gta 6 banda sonora","gta 6 justice","gta 6 musica","gta 6 shorts","gta 6 original score"],
 desc="La banda sonora original de GTA 6, compuesta por el dúo francés Justice, sale el 11 de diciembre con 30 temas, según Rockstar. Es distinta del álbum de canciones del juego.",
 scenes=[
  dict(t="icon", icon="star", h="JUSTICE", s="Autores de la banda sonora original",
       say="¿Sabías que la música original de GTA 6 la ha compuesto Justice, el dúo francés de música electrónica?"),
  dict(t="stat", big="11 DIC", label="Sale la banda sonora", small="30 temas, según Rockstar", icon="clock",
       say="Rockstar la publica el once de diciembre, con treinta temas. Es distinta del álbum de canciones de las emisoras."),
  dict(t="icon", icon="bell", h="¿LA ESCUCHARÁS?", s="Sígueme para más de GTA 6",
       say="¿La vas a escuchar? Sígueme para más de GTA 6."),
 ]),
]
