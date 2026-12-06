# -*- coding: utf-8 -*-
"""Episodio del domingo 06/12/2026.
Fuentes: Gamereactor, Gamerhub, Gameluster, Archyde, TweakTown, GameRant (notificación DMCA de Take-Two del 3/12/2026 que menciona
una compilación de PC "antes del lanzamiento comercial de Take-Two"; insinuación, no anuncio; web oficial: solo PS5 y Xbox Series).
Short: Game Rant, Gfinity, gtaviceguides, Gamer.org (móvil: se abre con arriba en la cruceta; WhatUp mensajes; WAiNK escanea coches;
RydeMe viajes rápidos con coste). Detalles exactos varían según la guía.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e19-pc-insinua-take-two": "Domingo 06/12 · 12:00", "s19-apps-movil": "Domingo 06/12 · 20:00"}

VIDEOS = [
dict(
 slug="e19-pc-insinua-take-two",
 theme="neon",
 title="¿GTA 6 en PC? Take-Two lo INSINÚA en un documento legal",
 thumb=dict(top="GTA 6", big="¿PC?", tag="TAKE-TWO LO\nINSINÚA", icon="search"),
 tags=["gta 6 pc","gta 6 pc fecha","gta 6 pc confirmado","gta 6 take-two dmca","gta 6 pc version","gta 6 steam","gta 6 port pc","gta 6 noticias","gta 6 pc 2027","gta 6 español"],
 desc="En una notificación de retirada de contenido, Take-Two habla de una versión de PC de GTA 6 'antes de su lanzamiento comercial'. ¿Es una confirmación? Te explicamos qué dice exactamente, qué no dice y por qué no hay fecha. Rockstar no ha anunciado oficialmente la versión de PC.",
 scenes=[
  dict(t="title", h="¿GTA 6 EN PC?", s="Lo que insinúa Take-Two",
       say="Muchos titulares dicen que GTA 6 está confirmado para PC. La realidad es un poco más complicada. Te explico qué ha pasado exactamente."),
  dict(t="icon", icon="search", h="UN DOCUMENTO LEGAL", s="Una retirada de contenido del 3 de diciembre",
       say="El tres de diciembre, Take-Two presentó notificaciones para retirar de GitHub proyectos que intentaban hacer funcionar GTA 6 en PC a partir de versiones de consola filtradas.", chapter="Qué ha pasado"),
  dict(t="icon", icon="warning", h="LA FRASE CLAVE", s="“…antes del lanzamiento comercial de Take-Two”",
       say="Y en ese documento, Take-Two describe esos proyectos como una versión de PC no autorizada, creada antes de su lanzamiento comercial. Esa frase es la que ha encendido internet.", chapter="La frase"),
  dict(t="vs", h="¿QUÉ SIGNIFICA?", lt="LO QUE DICE", rt="LO QUE NO DICE", left=["Habla de un lanzamiento", "comercial en PC"], right=["No hay fecha", "No hay anuncio oficial"],
       say="Lo que dice: da a entender que habrá un lanzamiento comercial en PC. Lo que no dice: cuándo. Y no es un anuncio oficial: la web de GTA 6 sigue mostrando solo PS5 y Xbox Series.", chapter="Qué significa"),
  dict(t="stat", big="2015", label="GTA 5 llegó a PC", small="Año y medio después de la versión original", icon="clock",
       say="Si sirve de referencia, GTA 5 llegó a PC en dos mil quince, año y medio después de su lanzamiento original. Pero cada juego es distinto.", chapter="Historia"),
  dict(t="icon", icon="warning", h="NO DESCARGUES PORTS", s="Siguen circulando versiones piratas",
       say="Y mientras tanto, cuidado: siguen circulando ports no oficiales y versiones piratas. Pueden traer virus, y Take-Two las está retirando una tras otra."),
  dict(t="icon", icon="bell", h="TE AVISAMOS", s="En cuanto haya anuncio oficial",
       say="En cuanto Rockstar anuncie la versión de PC de forma oficial, con fecha, te lo contamos aquí."),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s19-apps-movil",
 theme="money", short=True, short_title="3 apps del móvil de GTA 6 que debes usar",
 title="3 APPS del móvil de GTA 6 que TIENES que usar 📱",
 thumb=dict(top="GTA 6", big="3 APPS", tag="DEL MÓVIL", icon="phone"),
 tags=["gta 6","gta 6 movil","gta 6 apps","gta 6 telefono","gta 6 shorts","gta 6 consejos"],
 desc="Tres apps del móvil de GTA 6 que conviene usar: la de mensajes, la que escanea coches y la de viajes. Se abre pulsando arriba en la cruceta.",
 scenes=[
  dict(t="steps", h="3 APPS CLAVE", items=["Mensajes: misiones y encargos", "Escáner de coches", "App de viajes rápidos"],
       say="Tres apps del móvil de GTA 6 que tienes que usar. Primero, la de mensajes: ahí te llegan misiones y encargos."),
  dict(t="icon", icon="car", h="ESCANEA COCHES", s="Alarma, rastreador y valor",
       say="Segundo, el escáner de vehículos: te dice si un coche tiene alarma o rastreador, y cuánto vale, antes de robarlo."),
  dict(t="icon", icon="bell", h="VIAJES RÁPIDOS", s="Cuestan dinero, pero ahorran tiempo",
       say="Y tercero, la app de viajes: te lleva rápido a cualquier sitio, aunque cuesta dinero. El móvil se abre con arriba en la cruceta. Sígueme para más."),
 ]),
]
