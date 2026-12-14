# -*- coding: utf-8 -*-
"""Episodio del lunes 14/12/2026.
Fuentes: Al Jazeera, Khaleej Times, CTV News, Beebom, Rockstar Intel, Fox19 (Irak: la Comisión de Comunicaciones y Medios prohíbe la
venta y distribución de GTA VI ~9/12/2026 por "contenido digital dañino"; protección de menores; multas a comercios de 30 millones de
dinares, ~20.000 $; no prohíbe necesariamente poseer o jugar copias ya compradas; Irak ya bloqueó otros juegos como Roblox).
Short: ComicBook (Metascore baja de 99 a 98 tras una reseña de 7/10; podría volver a 99).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e27-irak-prohibe-gta6": "Lunes 14/12 · 18:00", "s27-metacritic-98": "Lunes 14/12 · 21:00"}

VIDEOS = [
dict(
 slug="e27-irak-prohibe-gta6",
 theme="neon",
 title="IRAK PROHÍBE GTA 6: el primer país que lo veta (y por qué)",
 thumb=dict(top="GTA 6", big="PROHIBIDO", tag="EN IRAK", icon="warning"),
 tags=["gta 6 prohibido","gta 6 irak","gta 6 ban","gta 6 censura","gta 6 polemica","gta 6 prohibicion","gta 6 noticias","gta 6 contenido","gta 6 menores","gta 6 español"],
 desc="Irak se ha convertido en el primer país en prohibir la venta de GTA 6. Su regulador habla de contenido dañino para menores. Te explicamos qué prohíbe exactamente, las multas para las tiendas y si afecta a quien ya lo tiene.",
 scenes=[
  dict(t="title", h="IRAK PROHÍBE GTA 6", s="El primer país que lo veta",
       say="GTA 6 ya tiene su primera prohibición a nivel nacional. Irak ha vetado su venta. Te cuento qué ha pasado y qué significa."),
  dict(t="icon", icon="warning", h="LA DECISIÓN", s="Comisión de Comunicaciones y Medios de Irak",
       say="Fue la Comisión de Comunicaciones y Medios de Irak la que anunció la prohibición, alrededor del nueve de diciembre, por lo que describe como contenido digital dañino.", chapter="La decisión"),
  dict(t="bullets", h="SUS MOTIVOS", items=["Proteger a los menores", "Escenas de crímenes y violencia", "Contenido contrario a la moral pública"],
       say="Sus motivos: proteger a niños y menores, y el contenido del juego, con escenas que simulan crímenes y violencia, y material que, según el regulador, va contra la moral pública.", chapter="Motivos"),
  dict(t="stat", big="~20.000 $", label="Multa para las tiendas", small="30 millones de dinares iraquíes", icon="money",
       say="La prohibición afecta a la venta y distribución. Las tiendas que lo sigan vendiendo se arriesgan a multas de treinta millones de dinares, unos veinte mil dólares.", chapter="Multas"),
  dict(t="icon", icon="question", h="¿Y SI YA LO TIENES?", s="No prohíbe necesariamente jugarlo",
       say="¿Y quien ya lo tiene? Según la prensa, la prohibición no impide necesariamente tener o jugar copias ya compradas. Y muchos jugadores iraquíes dudan de que funcione, porque se puede comprar por internet.", chapter="¿Afecta a quien lo tiene?"),
  dict(t="icon", icon="search", h="NO ES LA PRIMERA VEZ", s="Irak ya había bloqueado otros juegos",
       say="No es la primera vez: Irak ya había restringido otros juegos antes, como la plataforma Roblox."),
  dict(t="icon", icon="globe", h="ES UN JUEGO PARA ADULTOS", s="Revisa siempre la clasificación por edad",
       say="Y un recordatorio: GTA 6 es un juego pensado para adultos. Si en casa hay menores, revisa siempre la clasificación por edad y los controles parentales de la consola.", chapter="Clasificación"),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s27-metacritic-98",
 theme="money", short=True, short_title="GTA 6 ya no tiene un 99 en Metacritic",
 title="GTA 6 ya NO tiene un 99 en Metacritic 📉",
 thumb=dict(top="GTA 6", big="DE 99\nA 98", tag="METACRITIC", icon="trophy"),
 tags=["gta 6","gta 6 metacritic","gta 6 nota","gta 6 98","gta 6 shorts","gta 6 analisis"],
 desc="La nota de GTA 6 en Metacritic ha bajado de 99 a 98 tras la llegada de un análisis con un 7 sobre 10. Podría volver a subir con nuevas críticas.",
 scenes=[
  dict(t="stat", big="DE 99 A 98", label="Nota en Metacritic", small="Tras una reseña de 7 sobre 10", icon="trophy",
       say="GTA 6 ya no tiene un noventa y nueve en Metacritic. Ha bajado a noventa y ocho."),
  dict(t="icon", icon="search", h="¿POR QUÉ?", s="Una nueva reseña de 7 sobre 10",
       say="¿El motivo? Ha llegado un nuevo análisis que le pone un siete sobre diez, y la media ha bajado un punto."),
  dict(t="icon", icon="bell", h="PUEDE VOLVER", s="Aún llegan más críticas",
       say="Aún pueden llegar más críticas, así que podría volver al noventa y nueve. Sígueme y te lo cuento."),
 ]),
]
