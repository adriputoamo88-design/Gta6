# -*- coding: utf-8 -*-
"""Episodio del viernes 04/12/2026.
Fuentes: GTABoom, NewGameNetwork, gta6track, BigGo, Journal Arta (Digital Foundry: sin recorte gráfico; el parche arregló el clima
atascado y las nubes vuelven a moverse, lo que cambia la iluminación); Nacionale (Rockstar no ha comentado; las notas mencionan
arreglos gráficos, según el medio); Insider Gaming (actualización 1.003.000 por fases).
Seguimiento/aclaración de e16 (03/12).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e17-no-hubo-downgrade": "Viernes 04/12 · 18:00", "s17-parche-por-fases": "Viernes 04/12 · 21:00"}

VIDEOS = [
dict(
 slug="e17-no-hubo-downgrade",
 theme="ocean",
 title="GTA 6 NO ha empeorado sus gráficos: ERAN LAS NUBES (Digital Foundry lo explica)",
 thumb=dict(top="GTA 6", big="ERAN LAS\nNUBES", tag="NO HUBO\nRECORTE", icon="search"),
 tags=["gta 6 graficos","gta 6 downgrade","gta 6 digital foundry","gta 6 parche graficos","gta 6 nubes","gta 6 clima","gta 6 1.003","gta 6 desmentido","gta 6 actualizacion","gta 6 español"],
 desc="Ayer te contamos las quejas por un posible recorte gráfico tras los parches de GTA 6. Hoy, el seguimiento: el análisis de Digital Foundry concluye que no hubo recorte. El parche arregló el clima atascado y las nubes vuelven a moverse, cambiando la luz. Rockstar no ha hecho declaraciones.",
 scenes=[
  dict(t="title", h="¿PEORES GRÁFICOS? NO", s="Eran las nubes",
       say="Ayer te contamos que muchos jugadores denunciaban peores gráficos en GTA 6 después de los parches. Hoy toca el seguimiento, porque ya hay respuesta, y no es la que mucha gente esperaba."),
  dict(t="icon", icon="search", h="EL ANÁLISIS", s="Digital Foundry comparó antes y después",
       say="Digital Foundry, el equipo de análisis técnico más conocido, comparó el juego del lanzamiento con el del parche, y su conclusión es clara.", chapter="El análisis"),
  dict(t="bullets", h="SIN CAMBIOS EN…", items=["Sombras", "Iluminación global", "Texturas", "Cantidad de gente"],
       say="Las sombras, la iluminación, las texturas y la cantidad de gente en la calle son las mismas que el día del lanzamiento. No hay recorte.", chapter="Sin cambios"),
  dict(t="icon", icon="globe", h="¿ENTONCES QUÉ?", s="El parche arregló el clima atascado",
       say="¿Entonces qué ha pasado? ¿Recuerdas el fallo del clima que se quedaba atascado? El parche lo arregló, y ahora las nubes vuelven a moverse y a cambiar con normalidad.", chapter="La causa"),
  dict(t="icon", icon="star", h="LAS NUBES CAMBIAN LA LUZ", s="Por eso las capturas parecen distintas",
       say="Y con nubes, la luz cambia muchísimo: las sombras se suavizan, los colores se apagan. Por eso, al comparar capturas tomadas con tiempo distinto, parecía que el juego se veía peor."),
  dict(t="icon", icon="question", h="¿Y ROCKSTAR?", s="Sin declaraciones",
       say="¿Y Rockstar? No ha dicho nada públicamente. Y ojo: el análisis cubre el lanzamiento y el primer parche, y es una opinión técnica independiente, no un comunicado oficial.", chapter="Rockstar"),
  dict(t="icon", icon="swap", h="LA LECCIÓN", s="Compara con el mismo tiempo y hora",
       say="La lección: si comparas gráficos, hazlo a la misma hora del día y con el mismo tiempo. Y nosotros también tomamos nota para contarlo con más cautela."),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s17-parche-por-fases",
 theme="sunset", short=True, short_title="¿No te llega el parche de GTA 6?",
 title="¿NO te llega el PARCHE de GTA 6? Es normal ⏳",
 thumb=dict(top="GTA 6", big="¿Y MI\nPARCHE?", tag="ES NORMAL", icon="disk"),
 tags=["gta 6","gta 6 parche","gta 6 1.003","gta 6 actualizacion no llega","gta 6 shorts","gta 6 update"],
 desc="La actualización 1.003.000 de GTA 6 se distribuye por fases, así que no llega a todos los jugadores a la vez.",
 scenes=[
  dict(t="icon", icon="disk", h="¿Y MI PARCHE?", s="La 1.003 no llega a todos a la vez",
       say="¿No te llega el último parche de GTA 6? Tranquilo, es normal."),
  dict(t="icon", icon="clock", h="POR FASES", s="Rockstar lo distribuye poco a poco",
       say="Rockstar lo está distribuyendo por fases, así que a unos jugadores les llega antes que a otros."),
  dict(t="icon", icon="bell", h="TRUCO", s="Busca actualizaciones a mano",
       say="Mientras tanto, busca actualizaciones a mano desde el menú del juego de vez en cuando. Sígueme para más de GTA 6."),
 ]),
]
