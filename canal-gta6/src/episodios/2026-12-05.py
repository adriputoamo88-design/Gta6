# -*- coding: utf-8 -*-
"""Episodio del sábado 05/12/2026.
Fuentes: ComicBook, GameSpot, GamingBible, WikiGTAVI (easter eggs del lanzamiento: abducción OVNI cerca de Port Gellhorn con trofeo
oculto, Skunk Ape, edificio que recuerda al de Dexter, perro rescatador en moto de agua, nido con huevos);
guías de secretos (vicecity-central, gtaviceguides, gta6map.city) para contexto; ubicaciones exactas y códigos no coinciden: se omiten.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e18-secretos-leonida": "Sábado 05/12 · 12:00", "s18-perro-rescatador": "Sábado 05/12 · 20:00"}

VIDEOS = [
dict(
 slug="e18-secretos-leonida",
 theme="retro",
 title="5 SECRETOS de GTA 6 que los jugadores ya han encontrado (OVNI incluido)",
 thumb=dict(top="GTA 6", big="5\nSECRETOS", tag="OVNI\nINCLUIDO", icon="search"),
 tags=["gta 6 secretos","gta 6 easter eggs","gta 6 ovni","gta 6 bigfoot","gta 6 skunk ape","gta 6 dexter","gta 6 misterios","gta 6 curiosidades","gta 6 trofeo oculto","gta 6 español"],
 desc="Rockstar siempre esconde secretos, y GTA 6 no es una excepción. Repasamos 5 easter eggs que los jugadores ya han encontrado en Leonida: un OVNI con trofeo oculto, el Skunk Ape, un guiño a Dexter y más. Las ubicaciones exactas varían según la guía.",
 scenes=[
  dict(t="title", h="5 SECRETOS DE LEONIDA", s="Lo que ya han encontrado los jugadores",
       say="Rockstar siempre esconde secretos en sus juegos, y en GTA 6 los jugadores ya han encontrado unos cuantos. Estos son cinco de los más curiosos, sin spoilers de la historia."),
  dict(t="tip", label="SECRETO", n=1, h="Abducción OVNI", s="Cerca de Port Gellhorn, de madrugada",
       say="Uno. Una abducción extraterrestre. Según las guías, si esperas en las afueras de Port Gellhorn de madrugada, pasa algo muy raro… y te llevas un trofeo oculto.", chapter="1. OVNI"),
  dict(t="tip", label="SECRETO", n=2, h="El Skunk Ape", s="El 'pie grande' de los pantanos",
       say="Dos. El Skunk Ape, la versión de Florida del pie grande, aparece en los pantanos. Y según los que lo han visto, huele igual de mal que su leyenda.", chapter="2. Skunk Ape"),
  dict(t="tip", label="SECRETO", n=3, h="Un guiño a Dexter", s="Un edificio muy familiar en Vice City",
       say="Tres. En Vice City hay un edificio que se parece muchísimo al apartamento de Dexter, la serie del forense de Miami. No se puede entrar, pero el guiño está ahí.", chapter="3. Dexter"),
  dict(t="tip", label="SECRETO", n=4, h="El perro rescatador", s="Con gafas y chaleco salvavidas",
       say="Cuatro. Si te quedas tirado en el mar, puede venir a rescatarte un perro con gafas y chaleco salvavidas… en moto de agua.", chapter="4. Perro"),
  dict(t="tip", label="SECRETO", n=5, h="El huevo de Pascua literal", s="En lo alto de una torre de radio",
       say="Y cinco. El huevo de Pascua más literal: un nido con huevos pintados en lo alto de una torre de radio de Vice City.", chapter="5. Huevo"),
  dict(t="icon", icon="question", h="¿VERDAD O BULO?", s="Cuidado con los códigos y bunkers inventados",
       say="Un aviso: circulan muchas listas de bunkers secretos, laboratorios y códigos que no coinciden entre sí. Si no aparece en varias fuentes, desconfía."),
  dict(t="icon", icon="bell", h="¿CUÁL HAS ENCONTRADO?", s="Cuéntamelo en comentarios",
       say="¿Has encontrado alguno? ¿Conoces otro? Déjamelo en los comentarios y lo verificamos para un próximo vídeo."),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s18-perro-rescatador",
 theme="ocean", short=True, short_title="El perro que te rescata en GTA 6",
 title="En GTA 6 te puede RESCATAR un PERRO… en moto de agua 🐶",
 thumb=dict(top="GTA 6", big="PERRO\nSOCORRISTA", tag="EASTER EGG", icon="star"),
 tags=["gta 6","gta 6 perro","gta 6 easter egg","gta 6 moto de agua","gta 6 shorts","gta 6 secretos"],
 desc="Uno de los easter eggs favoritos de GTA 6: si te quedas tirado en el mar, puede rescatarte un perro con gafas y chaleco salvavidas en moto de agua.",
 scenes=[
  dict(t="icon", icon="globe", h="¿PERDIDO EN EL MAR?", s="Tranquilo, viene ayuda",
       say="¿Te has quedado tirado en el mar en GTA 6? Puede que venga a rescatarte alguien muy especial."),
  dict(t="icon", icon="star", h="UN PERRO SOCORRISTA", s="Con gafas, chaleco… y moto de agua",
       say="Un perro. Con gafas, chaleco salvavidas, y conduciendo una moto de agua."),
  dict(t="icon", icon="bell", h="¿LO HAS VISTO?", s="Más secretos cada semana",
       say="¿Lo has visto? Sígueme para más secretos de GTA 6."),
 ]),
]
