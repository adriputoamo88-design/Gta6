# -*- coding: utf-8 -*-
"""Episodio del domingo 29/11/2026.
Fuentes: KeenGamer, timesaver.gg, GTA6Bugs, Gamemapa, BoostingFactory, PowerPyx vía guías (55 trofeos: 1 platino, 2 oro, 6 plata,
46 bronce; ~200 h; trofeo del 100 % el más difícil; un posible perdible en el capítulo 1 según una guía);
Insider Gaming, esports.gg, GTABoom, Sacnilk (récord de espectadores en directo: entre ~6,4 y ~7,9 millones según el recuento; Valorant ~1,74 M).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e13-trofeos-platino": "Domingo 29/11 · 12:00", "s13-record-directos": "Domingo 29/11 · 20:00"}

VIDEOS = [
dict(
 slug="e13-trofeos-platino",
 theme="money",
 title="TROFEOS de GTA 6: cuánto cuesta el PLATINO y el trofeo MÁS DIFÍCIL",
 thumb=dict(top="GTA 6", big="PLATINO", tag="GUÍA DE\nTROFEOS", icon="trophy"),
 tags=["gta 6 trofeos","gta 6 platino","gta 6 logros","gta 6 achievements","gta 6 trofeo mas dificil","gta 6 100%","gta 6 trofeos perdibles","gta 6 guia trofeos","gta 6 cuanto dura platino","gta 6 español"],
 desc="Guía rápida de los trofeos y logros de GTA 6: cuántos hay, cuántas horas lleva el platino, cuál es el más difícil y el único que podrías perderte. Algunos trofeos ocultos aún no tienen método confirmado.",
 scenes=[
  dict(t="title", h="TROFEOS DE GTA 6", s="Cuánto cuesta el platino",
       say="¿Vas a por el platino de GTA 6? Antes de lanzarte, esto es lo que necesitas saber: cuántos trofeos hay, cuánto tiempo lleva, y cuál es el que más se resiste."),
  dict(t="stat", big="55", label="Trofeos en total", small="1 platino · 2 oro · 6 plata · 46 bronce", icon="trophy",
       say="GTA 6 tiene cincuenta y cinco trofeos: un platino, dos de oro, seis de plata y cuarenta y seis de bronce. En Xbox, cincuenta y cinco logros por mil puntos.", chapter="Cuántos hay"),
  dict(t="stat", big="~200 H", label="Para el platino", small="Estimación de las guías", icon="clock",
       say="¿Cuánto se tarda? Las guías calculan alrededor de doscientas horas. Mucho, pero la dificultad es moderada.", chapter="Cuánto se tarda"),
  dict(t="icon", icon="star", h="SIN DIFICULTAD", s="No hay niveles de dificultad que elegir",
       say="Una buena noticia: el juego no tiene selector de dificultad, así que ningún trofeo te obliga a jugar en modo difícil."),
  dict(t="icon", icon="warning", h="EL MÁS DIFÍCIL", s="El oro por completar el juego al 100 %",
       say="El más difícil, según todas las guías, es el trofeo de oro por completar el juego al cien por cien. Implica decenas de requisitos, como sacar oro en todos los desafíos de tiro o en las pruebas de dron.", chapter="El más difícil"),
  dict(t="icon", icon="clock", h="¿HAY PERDIBLES?", s="Uno posible en el capítulo 1",
       say="¿Hay trofeos que se pueden perder? Según una de las guías, hay uno: una meditación en el balcón durante el primer capítulo. Si estás empezando, hazla antes de terminar ese capítulo, por si acaso.", chapter="Perdibles"),
  dict(t="icon", icon="phone", h="Y LOS TRUCOS…", s="Usarlos desactiva los trofeos",
       say="Y recuerda: usar trucos desactiva los trofeos. Guarda en otra ranura antes de probarlos."),
  dict(t="icon", icon="question", h="TROFEOS OCULTOS", s="Algunos aún sin método confirmado",
       say="Algunos trofeos ocultos todavía no tienen un método claro. Cuando estén confirmados, te los cuento."),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s13-record-directos",
 theme="neon", short=True, short_title="El récord de GTA 6 en directos",
 title="GTA 6 rompió el RÉCORD de directos 📺",
 thumb=dict(top="GTA 6", big="RÉCORD\nEN DIRECTO", tag="~8 MILLONES", icon="star"),
 tags=["gta 6","gta 6 record","gta 6 twitch","gta 6 streaming","gta 6 shorts","gta 6 espectadores"],
 desc="El lanzamiento de GTA 6 reunió a cerca de 8 millones de espectadores simultáneos en directos, según los recuentos publicados. El récord anterior de un lanzamiento rondaba los 1,7 millones.",
 scenes=[
  dict(t="stat", big="~8 M", label="Espectadores a la vez", small="En directos del lanzamiento", icon="star",
       say="El lanzamiento de GTA 6 reunió a casi ocho millones de personas viendo directos a la vez, según los recuentos publicados."),
  dict(t="stat", big="1,7 M", label="Récord anterior", small="Lanzamiento de Valorant", icon="chart",
       say="El récord anterior de un lanzamiento lo tenía Valorant, con alrededor de un millón setecientas mil. Más de cuatro veces más."),
  dict(t="icon", icon="bell", h="¿LO VISTE EN DIRECTO?", s="Cuéntamelo en comentarios",
       say="¿Tú lo viste en directo? Sígueme para más de GTA 6."),
 ]),
]
