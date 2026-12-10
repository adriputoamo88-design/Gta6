# -*- coding: utf-8 -*-
"""Episodio del jueves 10/12/2026.
Fuentes: PC Gamer, Beebom, Dot Esports, FanBolt (The Game Awards: 10/12, preshow 19:30 ET, gala 20:00 ET; gratis en YouTube y Twitch).
Conversión horaria propia: España (CET) 02:00 del 11/12; México (CDMX, CST) 19:00 del 10/12; Argentina 22:00 del 10/12.
Nominaciones: VGC, Push Square (8 nominaciones). PC: aroundprague.cz y otros (más de 30 entradas de Steam sin nombre ligadas a
Rockstar North el 9/12; especulación, sin anuncio).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e23-game-awards-esta-noche": "Jueves 10/12 · 18:00", "s23-ver-gala-gratis": "Jueves 10/12 · 21:00"}

VIDEOS = [
dict(
 slug="e23-game-awards-esta-noche",
 theme="retro",
 title="THE GAME AWARDS es ESTA NOCHE: horarios, dónde verlo y qué se juega GTA 6",
 thumb=dict(top="GTA 6", big="ESTA\nNOCHE", tag="THE GAME\nAWARDS", icon="trophy"),
 tags=["the game awards 2026","game awards hora españa","game awards horario mexico","gta 6 game awards","gta 6 goty","game awards donde ver","gta 6 pc steam","gta 6 noticias","game awards 2026 en vivo","gta 6 español"],
 desc="The Game Awards 2026 es esta noche y GTA 6 llega como el juego más nominado, con 8 candidaturas. Te contamos a qué hora empieza en España, México y Argentina, dónde verlo gratis y por qué hay rumores sobre la versión de PC.",
 scenes=[
  dict(t="title", h="THE GAME AWARDS", s="Es esta noche · horarios y qué esperar",
       say="Esta noche se celebra The Game Awards, los premios más importantes del año, y GTA 6 llega como el gran favorito. Te cuento a qué hora es en tu país y qué se juega."),
  dict(t="bullets", h="HORARIOS DE LA GALA", items=["España: 02:00 (madrugada del viernes)", "México (CDMX): 19:00 del jueves", "Argentina: 22:00 del jueves", "Previa: media hora antes"],
       say="Los horarios de la gala principal: en España, a las dos de la madrugada del viernes. En Ciudad de México, a las siete de la tarde del jueves. Y en Argentina, a las diez de la noche. La previa empieza media hora antes.", chapter="Horarios"),
  dict(t="icon", icon="globe", h="DÓNDE VERLO", s="Gratis en YouTube y Twitch",
       say="Puedes verlo gratis en los canales oficiales de The Game Awards en YouTube y en Twitch. No hace falta ninguna suscripción.", chapter="Dónde verlo"),
  dict(t="stat", big="8", label="Nominaciones de GTA 6", small="Incluida la de Juego del Año", icon="trophy",
       say="GTA 6 llega con ocho nominaciones, más que nadie, incluida la de juego del año, y la de mejor interpretación para Manni L. Perez, la actriz de Lucía.", chapter="GTA 6"),
  dict(t="icon", icon="search", h="¿Y EL PC?", s="Más de 30 entradas misteriosas en Steam",
       say="Y hay más: este miércoles aparecieron en Steam más de treinta entradas sin nombre vinculadas a Rockstar North. Eso ha disparado los rumores de un anuncio para PC.", chapter="Rumor PC"),
  dict(t="icon", icon="question", h="PURO RUMOR", s="Rockstar no ha anunciado nada",
       say="Ojo: es pura especulación. Rockstar no ha anunciado nada, y las entradas de Steam no dicen qué son. Si esta noche hay sorpresa, te lo contamos mañana."),
  dict(t="icon", icon="bell", h="MAÑANA, LOS RESULTADOS", s="Repaso completo el viernes",
       say="Mañana tienes aquí el repaso completo: si GTA 6 gana el juego del año, sus otros premios, y cualquier anuncio sorpresa. Activa la campanita."),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s23-ver-gala-gratis",
 theme="sunset", short=True, short_title="Cómo ver The Game Awards gratis",
 title="Cómo ver THE GAME AWARDS GRATIS esta noche 🏆",
 thumb=dict(top="GTA 6", big="GRATIS", tag="THE GAME\nAWARDS", icon="trophy"),
 tags=["gta 6","the game awards","game awards gratis","game awards hora","gta 6 shorts","game awards 2026"],
 desc="The Game Awards 2026 se puede ver gratis en YouTube y Twitch. En España empieza a las 02:00, en México a las 19:00 y en Argentina a las 22:00.",
 scenes=[
  dict(t="icon", icon="trophy", h="THE GAME AWARDS", s="Esta noche · GTA 6 con 8 nominaciones",
       say="¿Quieres ver The Game Awards esta noche? Es gratis."),
  dict(t="bullets", h="A QUÉ HORA", items=["España: 02:00", "México: 19:00", "Argentina: 22:00"],
       say="En España empieza a las dos de la madrugada, en México a las siete de la tarde y en Argentina a las diez de la noche."),
  dict(t="icon", icon="globe", h="DÓNDE", s="YouTube y Twitch, sin pagar",
       say="Lo puedes ver gratis en YouTube y en Twitch. Y mañana, los resultados aquí. Sígueme."),
 ]),
]
