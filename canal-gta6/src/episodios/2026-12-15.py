# -*- coding: utf-8 -*-
"""Episodio del martes 15/12/2026.
Fuentes: Kotaku (9/12/2026) vía dlcompare.com / dlcompare.de (GTA 6 Online: verano de 2027 el plazo más probable; el rumor de un
lanzamiento a finales de diciembre es falso; sin anuncio oficial de Rockstar); Action Network (Rockstar sin fecha ni precio; la ficha de
la tienda sigue indicando solo un jugador). Short: Golem.de (restricciones de chat de 2 días a jugadores de Xbox al terminar el
capítulo 2 por el texto de un logro; Microsoft las levantó).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e28-online-verano-2027": "Martes 15/12 · 18:00", "s28-xbox-chat-logro": "Martes 15/12 · 21:00"}

VIDEOS = [
dict(
 slug="e28-online-verano-2027",
 theme="ocean",
 title="¿Cuándo sale GTA 6 ONLINE? Un informe apunta a VERANO de 2027",
 thumb=dict(top="GTA 6", big="ONLINE:\n¿2027?", tag="LO QUE SE\nSABE", icon="globe"),
 tags=["gta 6 online","gta 6 online fecha","gta 6 online 2027","cuando sale gta 6 online","gta 6 multijugador","gta 6 online kotaku","gta 6 online diciembre","gta 6 online rumor","gta 6 noticias","gta 6 español"],
 desc="¿Cuándo llegará GTA 6 Online? Un informe de Kotaku apunta a verano de 2027 como fecha más probable y desmiente el rumor de un lanzamiento a finales de diciembre. Rockstar no ha anunciado nada oficial.",
 scenes=[
  dict(t="title", h="¿Y EL ONLINE?", s="Lo que se sabe de GTA 6 Online",
       say="Es la pregunta que más nos hacéis: ¿cuándo sale GTA 6 Online? Hay novedades, aunque no oficiales. Te lo cuento."),
  dict(t="icon", icon="globe", h="LO OFICIAL", s="GTA 6 salió solo con modo historia",
       say="Lo oficial: GTA 6 salió solo con modo historia, y Rockstar no ha anunciado ni fecha, ni nombre, ni precio para su modo online.", chapter="Lo oficial"),
  dict(t="stat", big="VERANO 2027", label="Fecha más probable", small="Según un informe de Kotaku", icon="clock",
       say="La novedad: un informe de Kotaku apunta a que el verano de dos mil veintisiete es ahora mismo el plazo más probable para el online.", chapter="El informe"),
  dict(t="icon", icon="warning", h="DICIEMBRE: FALSO", s="El rumor de un online por Navidad",
       say="Ese mismo informe desmiente un rumor que corría por redes: que el online llegaría a finales de diciembre. Según Kotaku, eso es falso.", chapter="Rumor desmentido"),
  dict(t="icon", icon="search", h="RECUERDA", s="Es un informe, no un anuncio",
       say="Recuerda: es un informe periodístico, no un anuncio de Rockstar. Las fechas pueden cambiar."),
  dict(t="icon", icon="question", h="¿Y LOS 40 DÓLARES?", s="Sigue sin verificar",
       say="¿Y el rumor de que costaría cuarenta dólares por separado? Sigue sin verificar. Te lo contamos hace unos días."),
  dict(t="icon", icon="bell", h="TE AVISAMOS", s="En cuanto Rockstar lo anuncie",
       say="En cuanto Rockstar anuncie algo oficial sobre el online, te lo contamos aquí. ¿Tú lo esperas con ganas, o prefieres más historia?"),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s28-xbox-chat-logro",
 theme="danger", short=True, short_title="Xbox bloqueó el chat por un logro de GTA 6",
 title="Xbox BLOQUEÓ el chat a jugadores por un LOGRO de GTA 6 😅",
 thumb=dict(top="GTA 6", big="CHAT\nBLOQUEADO", tag="POR UN LOGRO", icon="controller"),
 tags=["gta 6","gta 6 xbox","gta 6 logro","gta 6 baneo","gta 6 shorts","gta 6 curiosidades"],
 desc="Según Golem.de, algunos jugadores de Xbox recibieron restricciones de chat de dos días tras desbloquear un logro de GTA 6 por el texto de ese logro. Microsoft las levantó.",
 scenes=[
  dict(t="icon", icon="controller", h="¿CHAT BLOQUEADO?", s="Al terminar el capítulo 2",
       say="Algunos jugadores de Xbox se quedaron sin chat dos días… por terminar el segundo capítulo de GTA 6."),
  dict(t="icon", icon="trophy", h="LA CULPA: UN LOGRO", s="Su texto activó los filtros",
       say="La culpa fue de un logro: su texto era tan malsonante que otros jugadores lo denunciaron, y saltaron las restricciones."),
  dict(t="icon", icon="bell", h="YA SOLUCIONADO", s="Microsoft levantó los bloqueos",
       say="Tranquilo: según la prensa, Microsoft ya ha levantado esos bloqueos. Sígueme para más de GTA 6."),
 ]),
]
