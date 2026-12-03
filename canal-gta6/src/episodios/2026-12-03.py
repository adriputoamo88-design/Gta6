# -*- coding: utf-8 -*-
"""Episodio del jueves 03/12/2026.
Fuentes: Digital Trends, HotHardware (Digital Foundry), PC Games, Hardwareluxx, Android Headlines (actualización del 30/11:
1.003.000 en PS5 / 1.0.3.0 en Xbox, más de 100 arreglos según el medio, quejas de recorte visual; parches menores el 1-2/12);
Sportskeeda (rumor de referencias a PC 2027, sin confirmar). Kotaku vía BGR, Notebookcheck (Stephen Donkin, casinos cerrados).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e16-segundo-parche-graficos": "Jueves 03/12 · 18:00", "s16-casinos-cerrados": "Jueves 03/12 · 21:00"}

VIDEOS = [
dict(
 slug="e16-segundo-parche-graficos",
 theme="danger",
 title="NUEVO PARCHE de GTA 6: +100 arreglos… ¿y PEORES GRÁFICOS?",
 thumb=dict(top="GTA 6", big="¿PEORES\nGRÁFICOS?", tag="NUEVO\nPARCHE", icon="disk"),
 tags=["gta 6 parche","gta 6 actualizacion","gta 6 1.003","gta 6 graficos peores","gta 6 downgrade","gta 6 digital foundry","gta 6 bugs arreglados","gta 6 update diciembre","gta 6 pc 2027","gta 6 español"],
 desc="Rockstar ha publicado una nueva actualización de GTA 6 con más de 100 correcciones, pero muchos jugadores denuncian un recorte gráfico. Te explicamos qué arregla, qué ha cambiado en los gráficos y qué hay del rumor de PC. Algunos detalles varían según el medio.",
 scenes=[
  dict(t="title", h="NUEVO PARCHE", s="Más de 100 arreglos… y polémica",
       say="Rockstar ha lanzado la segunda gran actualización de GTA 6, con más de cien arreglos. Pero muchos jugadores dicen que los gráficos han empeorado. Vamos por partes."),
  dict(t="stat", big="30 NOV", label="Fecha de la actualización", small="PS5: 1.003.000 · Xbox: 1.0.3.0", icon="clock",
       say="La actualización llegó el treinta de noviembre, y se está distribuyendo por fases. En PS5 aparece como la uno punto cero cero tres.", chapter="Qué es"),
  dict(t="bullets", h="LO QUE ARREGLA", items=["Misiones que se bloqueaban", "Cierres del juego", "Clima en bucle", "Problemas de autoguardado"],
       say="Según los medios, arregla misiones que se quedaban bloqueadas, más cierres del juego, el clima que se quedaba en bucle, y nuevos problemas de autoguardado. Las cifras van de cien a ciento veinte arreglos según quién lo cuente.", chapter="Lo que arregla"),
  dict(t="icon", icon="warning", h="LA POLÉMICA", s="Jugadores denuncian un recorte gráfico",
       say="Y ahora, la polémica: muchos jugadores denuncian que después del parche hay texturas y sombras de menos calidad, y menos peatones y tráfico en las calles.", chapter="La polémica"),
  dict(t="icon", icon="search", h="LO HAN ANALIZADO", s="Comparación fotograma a fotograma",
       say="Digital Foundry ha comparado imágenes antes y después fotograma a fotograma, y según lo que recoge la prensa, las propias notas del parche apuntan a la causa. Rockstar no ha comentado nada más por ahora."),
  dict(t="icon", icon="disk", h="¿DEBO ACTUALIZAR?", s="En general sí: arregla bloqueos",
       say="¿Debes actualizar? En general, sí: normalmente hacen falta para seguir jugando, y si tenías una misión bloqueada, este es el que lo arregla.", chapter="¿Actualizar?"),
  dict(t="icon", icon="question", h="¿Y LO DE PC 2027?", s="Rumor sin confirmar",
       say="Y un rumor: hay quien dice que el parche esconde referencias a una versión de PC en dos mil veintisiete. No está confirmado, y Rockstar no ha anunciado nada para PC.", chapter="Rumor PC"),
  dict(t="icon", icon="bell", h="TE LO CONTAMOS", s="Si Rockstar responde a las quejas",
       say="Si Rockstar responde a las quejas sobre los gráficos, te lo contamos aquí. ¿Tú has notado la diferencia? Déjalo en los comentarios."),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s16-casinos-cerrados",
 theme="neon", short=True, short_title="¿Por qué los casinos de GTA 6 están cerrados?",
 title="¿Por qué los CASINOS de GTA 6 están CERRADOS? 🎰",
 thumb=dict(top="GTA 6", big="CASINOS\nCERRADOS", tag="EL MOTIVO", icon="question"),
 tags=["gta 6","gta 6 casino","gta 6 casinos cerrados","gta 6 contenido futuro","gta 6 shorts","gta 6 rockstar"],
 desc="Stephen Donkin, vicepresidente de diseño de Rockstar, explicó a Kotaku que el juego no encajaba con la historia de Jason y Lucía, y que algunas zonas del mapa se reservan para el futuro, sin nada confirmado.",
 scenes=[
  dict(t="icon", icon="question", h="¿POR QUÉ ESTÁN CERRADOS?", s="Los casinos de Leonida",
       say="¿Por qué los casinos de GTA 6 están cerrados? Rockstar lo ha explicado."),
  dict(t="icon", icon="search", h="NO ENCAJABA", s="Ni con la historia ni con la economía",
       say="Según Stephen Donkin, de Rockstar, el juego de apuestas no encajaba con la historia de Jason y Lucía, ni con el equilibrio de la economía del juego."),
  dict(t="icon", icon="bell", h="¿PARA EL FUTURO?", s="Zonas reservadas · nada confirmado",
       say="Eso sí: dice que algunas zonas del mapa se guardan para el futuro. ¿Abrirán con el online? Nada confirmado. Sígueme y te lo cuento."),
 ]),
]
