# -*- coding: utf-8 -*-
"""Episodio del miércoles 09/12/2026.
Fuentes: notas oficiales de la actualización del 8/12/2026 recogidas por Vice, PlayStation LifeStyle, GameRant y ScreenRant
(bloqueos en tres misiones —Fully Catered, Power Play, The Cartel Heist—, autoguardado, quedar atrapado en el taller de Joey,
efectos gráficos como la distorsión por calor y cambios bruscos de detalle). Tamaño y número de versión varían según el medio.
Short: Washington Post vía GTABoom/Insider Gaming/Notebookcheck (33.000+ NPC únicos), New York Times vía PC Gamer y TechRadar
(más de 600.000 animaciones de NPC; GTA 5 ~55.000; RDR2 ~300.000).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e22-parche-1-003-001": "Miércoles 09/12 · 18:00", "s22-33000-npcs": "Miércoles 09/12 · 21:00"}

VIDEOS = [
dict(
 slug="e22-parche-1-003-001",
 theme="danger",
 title="PARCHE 1.003.001 de GTA 6: arregla las MISIONES que se BLOQUEABAN",
 thumb=dict(top="GTA 6", big="NUEVO\nPARCHE", tag="MISIONES\nDESBLOQUEADAS", icon="disk"),
 tags=["gta 6 parche","gta 6 1.003.001","gta 6 update diciembre","gta 6 mision bloqueada","gta 6 fully catered","gta 6 power play","gta 6 cartel heist","gta 6 bug","gta 6 patch notes","gta 6 español"],
 desc="Rockstar ha lanzado una nueva actualización de GTA 6 el 8 de diciembre. Arregla tres misiones que se podían quedar bloqueadas, más problemas de autoguardado, un fallo que te dejaba atrapado en un taller y varios errores gráficos. El tamaño y la numeración varían según la consola.",
 scenes=[
  dict(t="title", h="NUEVO PARCHE", s="Actualización del 8 de diciembre",
       say="Nuevo parche de GTA 6, y este es importante si tenías una misión atascada. Te cuento qué arregla."),
  dict(t="stat", big="8 DIC", label="Fecha de la actualización", small="PS5: 1.003.001 · Xbox: 1.0.3.1", icon="clock",
       say="Rockstar lo publicó el ocho de diciembre, con notas oficiales. En PS5 aparece como la uno punto cero cero tres punto cero cero uno.", chapter="Qué es"),
  dict(t="bullets", h="MISIONES DESBLOQUEADAS", items=["Fully Catered", "Power Play", "The Cartel Heist"],
       say="Lo más importante: arregla bloqueos en tres misiones que dejaban a mucha gente atascada. Una de ellas, además, aparecía dos veces en la lista o hacía que el juego se cerrara al completarla.", chapter="Misiones"),
  dict(t="bullets", h="TAMBIÉN ARREGLA", items=["Más fallos de autoguardado", "Quedarte atrapado en el taller", "Distorsión por calor", "Saltos bruscos de detalle"],
       say="También arregla más fallos de autoguardado, un error que te dejaba atrapado dentro de un taller de coches, y varios problemas gráficos, como la distorsión por calor o los saltos bruscos de detalle a lo lejos.", chapter="Más arreglos"),
  dict(t="icon", icon="disk", h="EL TAMAÑO", s="Varía según la consola y la fuente",
       say="En cuanto al tamaño, varía según la consola: los medios hablan de unos seiscientos megas en PS5 y algo más en Xbox. Toma las cifras como aproximadas."),
  dict(t="icon", icon="swap", h="SI SEGUÍAS ATASCADO", s="Actualiza y carga un guardado anterior",
       say="Si tenías una de estas misiones atascada: actualiza, reinicia el juego, y si sigue igual, carga un guardado de antes de empezarla.", chapter="Consejo"),
  dict(t="icon", icon="bell", h="TERCER PARCHE EN 3 SEMANAS", s="Rockstar sigue puliendo el juego",
       say="Con este, ya van tres actualizaciones importantes en tres semanas. Rockstar sigue puliendo el juego, y aquí te contamos cada una."),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s22-33000-npcs",
 theme="neon", short=True, short_title="GTA 6 tiene más de 33.000 personajes únicos",
 title="GTA 6 tiene más de 33.000 PERSONAJES ÚNICOS 🤯",
 thumb=dict(top="GTA 6", big="+33.000", tag="PERSONAJES\nÚNICOS", icon="duo"),
 tags=["gta 6","gta 6 npcs","gta 6 personajes","gta 6 animaciones","gta 6 shorts","gta 6 curiosidades"],
 desc="Según Rockstar, GTA 6 tiene más de 33.000 personajes no jugables únicos y más de 600.000 animaciones, frente a unas 55.000 de GTA 5.",
 scenes=[
  dict(t="stat", big="+33.000", label="Personajes únicos", small="Según Rob Nelson, de Rockstar", icon="duo",
       say="GTA 6 tiene más de treinta y tres mil personajes únicos por las calles de Leonida, según Rob Nelson, de Rockstar."),
  dict(t="stat", big="+600.000", label="Animaciones", small="GTA 5 tenía unas 55.000", icon="chart",
       say="Y más de seiscientas mil animaciones. GTA 5 tenía unas cincuenta y cinco mil."),
  dict(t="icon", icon="bell", h="UNO A UNO", s="Cada personaje, diseñado a mano",
       say="Según Rockstar, cada uno se diseñó a mano. Sígueme para más curiosidades de GTA 6."),
 ]),
]
