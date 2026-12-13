# -*- coding: utf-8 -*-
"""Episodio del domingo 13/12/2026.
Fuentes: aroundprague.cz (rumor viral de 5 capítulos en enero y regreso de Niko Bellic; Rockstar/Take-Two no lo han anunciado);
TweakTown / HotHardware (filtración no verificada del online a 40 $); Gamereactor, Gameluster, Hypebeast (notificación DMCA que insinúa
una versión de PC; sin anuncio oficial). Short: Rockstar (página oficial de música), GamingBolt, GTABoom, Gamerfuzion (banda sonora
de Justice, 11/12, 30 temas + extras digitales; single "Pusher" con Gesaffelstein; en plataformas, CD y vinilo).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e26-rumores-verdad-o-mentira": "Domingo 13/12 · 12:00", "s26-banda-sonora-ya-disponible": "Domingo 13/12 · 20:00"}

VIDEOS = [
dict(
 slug="e26-rumores-verdad-o-mentira",
 theme="danger",
 title="3 RUMORES de GTA 6 que circulan: ¿VERDAD o MENTIRA? (Niko Bellic, Online, PC)",
 thumb=dict(top="GTA 6", big="¿VERDAD O\nMENTIRA?", tag="3 RUMORES", icon="question"),
 tags=["gta 6 rumores","gta 6 niko bellic","gta 6 dlc","gta 6 nuevos capitulos","gta 6 online precio","gta 6 pc","gta 6 bulos","gta 6 expansion","gta 6 enero","gta 6 español"],
 desc="Repasamos tres rumores de GTA 6 que se están haciendo virales: cinco capítulos nuevos en enero con Niko Bellic, un online de pago por 40 dólares y la versión de PC. Te contamos qué hay de cierto en cada uno.",
 scenes=[
  dict(t="title", h="¿VERDAD O MENTIRA?", s="3 rumores de GTA 6 que circulan",
       say="Estas semanas circulan muchos rumores sobre GTA 6. Vamos a repasar los tres más virales, y a separar lo que es verdad de lo que no."),
  dict(t="tip", label="RUMOR", n=1, h="5 capítulos en enero", s="…y el regreso de Niko Bellic",
       say="Rumor uno: que en enero llegan cinco capítulos nuevos de historia, con el regreso de Niko Bellic, el protagonista de GTA 4.", chapter="Rumor 1"),
  dict(t="icon", icon="warning", h="VEREDICTO: SIN BASE", s="Ni Rockstar ni Take-Two han anunciado nada",
       say="Veredicto: no hay ninguna base. Ni Rockstar ni Take-Two han anunciado ninguna expansión de historia. Si lo ves en un vídeo, desconfía."),
  dict(t="tip", label="RUMOR", n=2, h="Online por 40 dólares", s="Vendido por separado",
       say="Rumor dos: que GTA 6 Online se venderá por separado, por cuarenta dólares, con partidas de hasta cien jugadores.", chapter="Rumor 2"),
  dict(t="icon", icon="search", h="VEREDICTO: SIN VERIFICAR", s="Viene de una filtración en redes",
       say="Veredicto: sin verificar. Viene de una supuesta filtración en redes sociales. Rockstar no ha anunciado ni fecha ni precio para el online."),
  dict(t="tip", label="RUMOR", n=3, h="GTA 6 en PC", s="Que ya está confirmado",
       say="Rumor tres: que la versión de PC ya está confirmada.", chapter="Rumor 3"),
  dict(t="icon", icon="question", h="VEREDICTO: INSINUADO", s="Take-Two lo da a entender, pero sin anuncio",
       say="Veredicto: a medias. Take-Two lo da a entender en sus documentos legales contra los ports piratas, pero no hay anuncio oficial ni fecha. La web del juego sigue mostrando solo PS5 y Xbox."),
  dict(t="icon", icon="bell", h="NUESTRA REGLA", s="Si no lo dice Rockstar, es rumor",
       say="Nuestra regla en este canal: si no lo dice Rockstar o Take-Two, es un rumor. Y te lo contaremos siempre como tal."),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s26-banda-sonora-ya-disponible",
 theme="retro", short=True, short_title="Ya puedes escuchar la música de GTA 6",
 title="Ya puedes ESCUCHAR la banda sonora de GTA 6 🎧",
 thumb=dict(top="GTA 6", big="YA ESTÁ", tag="BANDA SONORA\nDE JUSTICE", icon="star"),
 tags=["gta 6","gta 6 banda sonora","gta 6 justice","gta 6 musica","gta 6 shorts","gta 6 original score"],
 desc="La banda sonora original de GTA 6, compuesta por Justice, ya está disponible en plataformas de música, CD y vinilo desde el 11 de diciembre.",
 scenes=[
  dict(t="icon", icon="star", h="YA DISPONIBLE", s="La banda sonora original de Justice",
       say="Ya puedes escuchar la banda sonora original de GTA 6, compuesta por Justice."),
  dict(t="stat", big="30", label="Temas principales", small="Más temas extra en digital", icon="clock",
       say="Treinta temas, más algunos extra en digital, y está en plataformas de música, en CD y en vinilo."),
  dict(t="icon", icon="bell", h="¿LA HAS ESCUCHADO?", s="Cuéntame tu tema favorito",
       say="¿Cuál es tu tema favorito? Sígueme para más de GTA 6."),
 ]),
]
