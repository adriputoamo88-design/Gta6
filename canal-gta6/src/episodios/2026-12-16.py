# -*- coding: utf-8 -*-
"""Episodio del miércoles 16/12/2026.
Fuentes: NME, DJ Mag, WeRaveYou, CircoLoco Records en X (Vice City Dreamin': recopilatorio de la emisora CircoLoco Records Radio de
GTA VI, marzo de 2027, ~26 temas, single "Addicted" de Larry Latenight; tercer lanzamiento musical tras el álbum del juego y la banda
sonora de Justice); aroundprague.cz (aclara que no es la versión de PC). Short: estimación de Alinea Analytics (~60 M en 21 días,
vía aroundprague.cz; no oficial) y comunicado oficial de Take-Two (32,5 M antes del lanzamiento).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from content import OUTRO_SAY

PUBLICAR = {"e29-marzo-2027-es-un-disco": "Miércoles 16/12 · 18:00", "s29-60-millones": "Miércoles 16/12 · 21:00"}

VIDEOS = [
dict(
 slug="e29-marzo-2027-es-un-disco",
 theme="retro",
 title="Lo de GTA 6 en MARZO de 2027 NO es el PC: es esto",
 thumb=dict(top="GTA 6", big="MARZO\n2027", tag="NO ES EL PC", icon="star"),
 tags=["gta 6 marzo 2027","gta 6 pc marzo","vice city dreamin","circoloco records","gta 6 musica","gta 6 album","gta 6 radio","gta 6 nuevo lanzamiento","gta 6 bulo pc","gta 6 español"],
 desc="Muchos titulares hablan de un 'nuevo lanzamiento de GTA 6 en marzo de 2027'. No es la versión de PC ni un DLC: es 'Vice City Dreamin'', un disco con la música de la emisora CircoLoco Records Radio del juego. Te lo explicamos.",
 scenes=[
  dict(t="title", h="¿GTA 6 EN MARZO DE 2027?", s="No es lo que parece",
       say="Estos días hay titulares que hablan de un nuevo lanzamiento de GTA 6 en marzo de dos mil veintisiete. Mucha gente ha pensado que es la versión de PC. No lo es."),
  dict(t="icon", icon="star", h="ES UN DISCO", s="“Vice City Dreamin’”",
       say="Es un disco: se llama Vice City Dreamin', y recopila la música de una de las emisoras del juego.", chapter="Qué es"),
  dict(t="icon", icon="globe", h="CIRCOLOCO RECORDS RADIO", s="La emisora de house y techno del juego",
       say="En concreto, de CircoLoco Records Radio, la emisora de música house y techno de Leonida. Tendrá unos veintiséis temas, con un single nuevo, Addicted, de Larry Latenight.", chapter="La emisora"),
  dict(t="bullets", h="LA MÚSICA DE GTA 6", items=["El álbum del juego (19 nov)", "Banda sonora de Justice (11 dic)", "Vice City Dreamin’ (marzo 2027)"],
       say="Con este, ya son tres lanzamientos musicales de GTA 6: el álbum de canciones que salió con el juego, la banda sonora original de Justice del once de diciembre, y este disco en marzo.", chapter="Los tres discos"),
  dict(t="icon", icon="warning", h="¿Y EL PC?", s="Sigue sin anuncio oficial",
       say="¿Y la versión de PC? Sigue sin anuncio oficial ni fecha. Take-Two lo ha insinuado en documentos legales, pero nada más."),
  dict(t="icon", icon="search", h="CUIDADO CON LOS TITULARES", s="Lee más allá del título",
       say="La lección de hoy: no te quedes con el titular. Un nuevo lanzamiento puede ser un disco, una colección de cartas o un DLC. Mira siempre qué es exactamente."),
  dict(t="icon", icon="bell", h="TE LO CONTAMOS", s="Lo que sea, cuando sea oficial",
       say="Aquí te contaremos cada lanzamiento de verdad, sea un parche, un disco o el ansiado PC."),
  dict(t="outro", say=OUTRO_SAY),
 ]),
dict(
 slug="s29-60-millones",
 theme="money", short=True, short_title="¿60 millones de copias de GTA 6?",
 title="¿GTA 6 ya ha vendido 60 MILLONES? 💰",
 thumb=dict(top="GTA 6", big="¿60\nMILLONES?", tag="EN 3 SEMANAS", icon="chart"),
 tags=["gta 6","gta 6 ventas","gta 6 60 millones","gta 6 copias","gta 6 shorts","gta 6 record"],
 desc="Una estimación de la consultora Alinea habla de unos 60 millones de copias de GTA 6 en 21 días. No es una cifra oficial: lo último oficial son 32,5 millones vendidos antes del lanzamiento.",
 scenes=[
  dict(t="stat", big="~60 M", label="Copias en 21 días", small="Estimación de Alinea · no oficial", icon="chart",
       say="¿GTA 6 ya ha vendido sesenta millones de copias? Eso estima la consultora Alinea, en solo tres semanas."),
  dict(t="stat", big="32,5 M", label="Dato oficial", small="Vendidas antes del lanzamiento", icon="trophy",
       say="Ojo, no es oficial. Lo último que ha confirmado Take-Two son treinta y dos coma cinco millones vendidos antes de salir."),
  dict(t="icon", icon="bell", h="TE AVISAMOS", s="Cuando haya nueva cifra oficial",
       say="Cuando haya nueva cifra oficial, te lo cuento. Sígueme."),
 ]),
]
