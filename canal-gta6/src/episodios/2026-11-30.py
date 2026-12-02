# -*- coding: utf-8 -*-
"""Episodio del lunes 30/11/2026.
Resumen con datos ya verificados en episodios anteriores (ver sus fuentes): Metacritic 99 (Notebookcheck), nota usuarios ~5
(GTABase/GGRecon), ventas estimadas Sensor Tower, parche 01.002.002 (notas oficiales 23/11), ports de PC retirados (GamesRadar/PCGH),
trucos tras la historia (GameSpot/GamesRadar), récord de directos (Insider Gaming), banda sonora con 23 temas extra (gta6times).
Short: PC Gamer, KeenGamer, GTABoom (armas únicas gratis; pistola con silenciador en Permit Keys; ubicación exacta varía según guía).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e14-noticias-que-te-perdiste": "Lunes 30/11 · 18:00", "s14-pistola-silenciador": "Lunes 30/11 · 21:00"}

VIDEOS = [
dict(
 slug="e14-noticias-que-te-perdiste",
 theme="sunset",
 title="8 NOTICIAS de GTA 6 que quizá te PERDISTE (resumen de sus primeras semanas)",
 thumb=dict(top="GTA 6", big="8\nNOTICIAS", tag="QUE QUIZÁ TE\nPERDISTE", icon="phone"),
 tags=["gta 6 noticias","gta 6 resumen","gta 6 novedades","gta 6 ultima hora","gta 6 parche","gta 6 ventas","gta 6 metacritic","gta 6 pc","gta 6 trucos","gta 6 español"],
 desc="Si has estado jugando sin mirar internet, aquí tienes las 8 noticias más importantes de GTA 6 desde su lanzamiento: notas, ventas, el primer parche, los ports de PC, los trucos, el récord de directos y más.",
 scenes=[
  dict(t="title", h="8 NOTICIAS DE GTA 6", s="Que quizá te perdiste mientras jugabas",
       say="Si has estado tan metido en Leonida que no te has enterado de nada, tranquilo. Aquí tienes las ocho noticias más importantes de GTA 6 desde que salió."),
  dict(t="tip", label="NOTICIA", n=1, h="Un 99 en Metacritic", s="Empata el récord histórico",
       say="Uno. La crítica le dio un noventa y nueve en Metacritic, empatando con Ocarina of Time como el juego mejor valorado de la historia.", chapter="1. La nota"),
  dict(t="tip", label="NOTICIA", n=2, h="Pero los usuarios: ~5", s="Posible review bombing, sin confirmar",
       say="Dos. Pero la nota de los usuarios ronda el cinco, con sospechas de review bombing. En la PlayStation Store, donde solo votan compradores, está cerca del cuatro coma ocho sobre cinco.", chapter="2. Usuarios"),
  dict(t="tip", label="NOTICIA", n=3, h="Ventas de récord", s="Oficial: 3.790 M$ el primer día",
       say="Tres. Según las cifras oficiales de Take-Two, vendió treinta y dos coma cinco millones de unidades antes de salir, y tres mil setecientos noventa millones de dólares el primer día.", chapter="3. Ventas"),
  dict(t="tip", label="NOTICIA", n=4, h="Récord en directos", s="Casi 8 millones viéndolo a la vez",
       say="Cuatro. El lanzamiento reunió a casi ocho millones de personas viendo directos a la vez, un récord."),
  dict(t="tip", label="NOTICIA", n=5, h="Primer parche", s="Cierres, autoguardado y llamadas",
       say="Cinco. Llegó el primer parche, que arregla cierres, el autoguardado y las llamadas que bloqueaban la historia.", chapter="5. Parche"),
  dict(t="tip", label="NOTICIA", n=6, h="Trucos tras la historia", s="61 trucos, y sí, hay de dinero",
       say="Seis. Hay sesenta y un trucos, incluido uno de dinero, pero solo se desbloquean al terminar la historia.", chapter="6. Trucos"),
  dict(t="tip", label="NOTICIA", n=7, h="Ports de PC retirados", s="Sigue sin versión oficial",
       say="Siete. Los ports no oficiales para PC se han cerrado tras las peticiones de Take-Two. Sigue sin haber versión oficial para ordenador.", chapter="7. PC"),
  dict(t="tip", label="NOTICIA", n=8, h="Banda sonora ampliada", s="23 temas extra en plataformas",
       say="Y ocho. El álbum oficial de la banda sonora sumó veintitrés temas extra en las plataformas de música.", chapter="8. Música"),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s14-pistola-silenciador",
 theme="danger", short=True, short_title="Pistola con silenciador gratis en GTA 6",
 title="PISTOLA con SILENCIADOR GRATIS al principio de GTA 6 🔫",
 thumb=dict(top="GTA 6", big="ARMA\nGRATIS", tag="CON\nSILENCIADOR", icon="search"),
 tags=["gta 6","gta 6 armas","gta 6 arma gratis","gta 6 silenciador","gta 6 shorts","gta 6 armas unicas"],
 desc="Según PC Gamer y otras guías, en los Cayos de Permit hay una pistola única con silenciador que puedes conseguir gratis al principio de GTA 6. La ubicación exacta varía según la guía.",
 scenes=[
  dict(t="icon", icon="search", h="ARMAS ÚNICAS", s="Escondidas y gratis",
       say="GTA 6 esconde armas únicas que puedes conseguir gratis desde el principio."),
  dict(t="map", h="PERMIT KEYS", hl=[1],
       say="Una de las mejores: una pistola con silenciador en los Cayos de Permit, al sur. Las guías no coinciden en el punto exacto, así que explora la costa."),
  dict(t="icon", icon="bell", h="MÁS SECRETOS", s="Sígueme para más",
       say="Sígueme para más armas y secretos de GTA 6."),
 ]),
]
