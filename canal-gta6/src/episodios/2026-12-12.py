# -*- coding: utf-8 -*-
"""Episodio del sábado 12/12/2026.
Fuentes: Noobfeed, Player.one, Gameranx, FandomWire (pistas: anuncios de radio de temporada aparecidos tras el lanzamiento, que según
Game Informer no estaban antes; casa muy decorada cerca de la de Jason en los Cayos; archivos de nieve, no concluyentes);
GamesRadar, PC Gamer (eventos navideños de GTA Online desde 2013). Rockstar no ha anunciado nada.
Short: NBC News, Variety (GTA VI gana 8 de las 9 categorías a las que optaba; Rockstar suma un récord de 10 premios históricos).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e25-navidad-en-gta6": "Sábado 12/12 · 12:00", "s25-record-game-awards": "Sábado 12/12 · 20:00"}

VIDEOS = [
dict(
 slug="e25-navidad-en-gta6",
 theme="ocean",
 title="¿Habrá NAVIDAD en GTA 6? Las PISTAS que han encontrado los jugadores",
 thumb=dict(top="GTA 6", big="¿NAVIDAD?", tag="LAS PISTAS", icon="star"),
 tags=["gta 6 navidad","gta 6 evento navidad","gta 6 nieve","gta 6 christmas","gta 6 actualizacion navidad","gta 6 secretos","gta online navidad","gta 6 radio","gta 6 diciembre","gta 6 español"],
 desc="¿Tendrá GTA 6 un evento de Navidad? Rockstar no ha anunciado nada, pero los jugadores han encontrado pistas: anuncios de radio de temporada, una casa decorada en los Cayos y archivos de nieve. Te contamos qué hay y qué no.",
 scenes=[
  dict(t="title", h="¿NAVIDAD EN GTA 6?", s="Las pistas que han encontrado los jugadores",
       say="Se acerca la Navidad y la pregunta es inevitable: ¿habrá un evento navideño en GTA 6? Rockstar no ha dicho nada, pero los jugadores han encontrado algunas pistas."),
  dict(t="tip", label="PISTA", n=1, h="Anuncios de radio nuevos", s="Aparecieron después del lanzamiento",
       say="Pista uno: en las radios del juego han empezado a sonar anuncios de temporada que, según el análisis de Game Informer, no estaban antes del lanzamiento. Eso sugiere que el juego puede cambiar según las fechas reales.", chapter="Pista 1"),
  dict(t="tip", label="PISTA", n=2, h="Una casa muy navideña", s="Cerca de la de Jason, en los Cayos",
       say="Pista dos: cerca de la casa de Jason, en los Cayos, hay una vivienda cargada de luces de Navidad, con un perro navideño en el jardín. Puede ser solo decoración… o un guiño.", chapter="Pista 2"),
  dict(t="tip", label="PISTA", n=3, h="Nieve en los archivos", s="Pero no parece un evento",
       say="Pista tres: la nieve que se encontró en los archivos. Pero ojo: los análisis dicen que no parece estar preparada para un evento de invierno.", chapter="Pista 3"),
  dict(t="stat", big="2013", label="Navidad en GTA Online", small="Nieve y regalos cada diciembre", icon="clock",
       say="Lo que sí sabemos es la tradición: desde dos mil trece, Rockstar ha llenado de nieve, decoración y regalos GTA Online cada diciembre. Pero eso era el modo online, y GTA 6 aún no lo tiene.", chapter="La tradición"),
  dict(t="icon", icon="question", h="¿ENTONCES?", s="Posible, pero sin confirmar",
       say="Así que: es posible, pero no hay nada confirmado. Desconfía de los vídeos que aseguran que ya está confirmado."),
  dict(t="icon", icon="bell", h="TE AVISAMOS", s="Si llega algo, lo contamos",
       say="Si Rockstar anuncia algo, o si aparece algo nuevo en el juego estas semanas, te lo contamos aquí. ¿Tú qué te gustaría ver en una Navidad en Leonida?"),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s25-record-game-awards",
 theme="money", short=True, short_title="El récord de GTA 6 en The Game Awards",
 title="GTA 6 ROMPIÓ un RÉCORD en The Game Awards 🏆",
 thumb=dict(top="GTA 6", big="8 DE 9", tag="RÉCORD", icon="trophy"),
 tags=["gta 6","gta 6 game awards","gta 6 record","gta 6 goty","gta 6 shorts","game awards 2026"],
 desc="GTA 6 ganó 8 de las 9 categorías a las que estaba nominado en The Game Awards 2026, incluido el Juego del Año, y Rockstar alcanzó un récord de premios en la historia de la gala.",
 scenes=[
  dict(t="stat", big="8 DE 9", label="Categorías ganadas", small="The Game Awards 2026", icon="trophy",
       say="GTA 6 ganó ocho de las nueve categorías a las que estaba nominado en The Game Awards. Incluido el juego del año."),
  dict(t="icon", icon="star", h="RÉCORD", s="Según Variety",
       say="Y según Variety, eso ha llevado a GTA 6 a un récord de premios en la historia de la gala."),
  dict(t="icon", icon="bell", h="¿MERECIDO?", s="Cuéntamelo en comentarios",
       say="¿Merecido? Sígueme para más de GTA 6."),
 ]),
]
