# -*- coding: utf-8 -*-
"""Episodio del lunes 07/12/2026.
Fuentes: PC Gamer, Dexerto, Beebom, GamesRadar (Rob Nelson: se planteó tener cuatro / tres protagonistas; Jason y Lucía fue el
"momento clave"; no se puede cambiar libremente de personaje por la historia); TechRadar (romance opcional que hay que cuidar);
Dexerto / Washington Post (una historia secundaria muy querida casi se recorta por tiempo; sin spoilers).
Short: TweakTown (filtración no verificada en X: online por 40 $ por separado); Rockstar no ha anunciado ni fecha ni precio.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e20-como-se-hizo": "Lunes 07/12 · 18:00", "s20-online-40-dolares": "Lunes 07/12 · 21:00"}

VIDEOS = [
dict(
 slug="e20-como-se-hizo",
 theme="sunset",
 title="GTA 6 casi tuvo CUATRO protagonistas: lo que ha contado ROCKSTAR (sin spoilers)",
 thumb=dict(top="GTA 6", big="¿4 PROTAS?", tag="SIN\nSPOILERS", icon="duo"),
 tags=["gta 6 protagonistas","gta 6 cuatro protagonistas","gta 6 rob nelson","gta 6 desarrollo","gta 6 curiosidades","gta 6 jason y lucia","gta 6 romance","gta 6 cambiar personaje","gta 6 entrevista rockstar","gta 6 español"],
 desc="Rob Nelson, de Rockstar North, ha contado en varias entrevistas cómo se hizo GTA 6: casi tuvo cuatro protagonistas, por qué no puedes cambiar entre Jason y Lucía cuando quieras y cómo funciona la relación entre ellos. Sin spoilers de la historia.",
 scenes=[
  dict(t="title", h="CÓMO SE HIZO GTA 6", s="Lo que ha contado Rockstar · sin spoilers",
       say="Tras el lanzamiento, Rockstar ha empezado a contar cómo se hizo GTA 6. Y hay decisiones muy curiosas. Todo sin spoilers de la historia."),
  dict(t="stat", big="4", label="Protagonistas que se plantearon", small="Según Rob Nelson, de Rockstar North", icon="duo",
       say="La primera: GTA 6 llegó a plantearse con cuatro protagonistas. Según Rob Nelson, de Rockstar North, les preocupaba que el jugador pasara demasiado poco tiempo con cada uno.", chapter="Cuatro protagonistas"),
  dict(t="icon", icon="star", h="EL MOMENTO CLAVE", s="Jason y Lucía, una pareja",
       say="Al final, la idea de una pareja, Jason y Lucía, fue lo que Nelson describe como el momento clave. Y de ahí salió todo lo demás.", chapter="Jason y Lucía"),
  dict(t="icon", icon="swap", h="¿POR QUÉ NO PUEDO CAMBIAR?", s="La historia manda",
       say="¿Por qué no puedes cambiar entre Jason y Lucía cuando quieras, como en GTA 5? Según Rockstar, porque rompería el ritmo natural de la historia. Así que el juego decide en muchos momentos con quién juegas.", chapter="Cambiar de personaje"),
  dict(t="icon", icon="duo", h="UNA RELACIÓN OPCIONAL", s="Si quieres que florezca, cuídala",
       say="Otra curiosidad: la relación entre los dos es algo que tú puedes cuidar, o no. Rockstar dice que es completamente opcional, y que no quieren imponérsela al jugador.", chapter="La relación"),
  dict(t="icon", icon="clock", h="CASI SE QUEDA FUERA", s="Una historia muy querida, por falta de tiempo",
       say="Y una más: una de las historias secundarias más populares del juego estuvo a punto de recortarse por falta de tiempo, según contó Nelson al Washington Post. No te digo cuál, para no destripar nada.", chapter="Casi recortada"),
  dict(t="icon", icon="question", h="¿QUÉ PREFERIRÍAS?", s="¿Dos protagonistas o cuatro?",
       say="¿Tú qué preferirías: dos protagonistas, o cuatro? Déjamelo en los comentarios."),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s20-online-40-dolares",
 theme="danger", short=True, short_title="¿GTA 6 Online por 40 dólares?",
 title="¿GTA 6 ONLINE costará 40 DÓLARES? Cuidado con este rumor ⚠️",
 thumb=dict(top="GTA 6", big="¿40 $?", tag="RUMOR", icon="warning"),
 tags=["gta 6","gta 6 online","gta 6 online precio","gta 6 online rumor","gta 6 shorts","gta 6 online de pago"],
 desc="Circula una supuesta filtración que dice que GTA 6 Online se venderá por separado por 40 dólares. No está verificada: Rockstar no ha anunciado ni fecha ni precio para el online.",
 scenes=[
  dict(t="icon", icon="warning", h="¿40 DÓLARES?", s="Una supuesta filtración en redes",
       say="¿GTA 6 Online costará cuarenta dólares por separado? Eso dice una supuesta filtración que corre por redes."),
  dict(t="icon", icon="search", h="SIN VERIFICAR", s="Rockstar no ha dicho nada",
       say="Pero no está verificada. Rockstar no ha anunciado ni la fecha ni el precio del online. Ni siquiera su nombre."),
  dict(t="icon", icon="bell", h="TE AVISAMOS", s="Cuando sea oficial",
       say="Así que, de momento, es solo un rumor. Sígueme y te aviso cuando sea oficial."),
 ]),
]
