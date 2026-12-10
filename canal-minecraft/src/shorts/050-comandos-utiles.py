# -*- coding: utf-8 -*-
# Short de curiosidades (temas.md, «Los comandos más útiles para mundos de un jugador»). Escrito el 10/12/2026.
# Se adelanta a «Los mobs más raros» (aplazado: faltan animaciones de esos mobs) y a «Java vs Bedrock» (ya hecho
# en el Short 042).
# Datos (Minecraft Wiki: Commands, /gamerule, /locate, /time, /weather; nombres del archivo es_es.json del juego):
# - Para usar comandos en un mundo de un jugador hay que activar «Permitir trucos» al crearlo (en Java también al
#   abrirlo en LAN). En Bedrock, activar los trucos desactiva los logros de ese mundo.
# - /gamerule keepInventory true: al morir conservas el inventario y la experiencia (regla «Mantener inventario tras morir»).
# - /locate structure <estructura>: da las coordenadas de la más cercana y a cuántos bloques está (Java 1.19+ y Bedrock).
# - /time set day: pone el reloj del mundo por la mañana (en la escena, la noche se va con dawn).
# - /weather clear: quita la lluvia y la tormenta.
SHORT = dict(
    slug="050-comandos-utiles",
    date="2026-12-11",
    theme="noche",
    title="4 COMANDOS que te SALVAN la partida en Minecraft (el 1º evita perderlo todo) ⌨️ #minecraft #shorts",
    desc="Los comandos más útiles para tu mundo de un jugador: no perder nada al morir, encontrar cualquier estructura, hacer de día y quitar la tormenta. Y cómo activarlos.",
    tags=["minecraft", "comandos minecraft", "keepinventory", "comando locate", "trucos minecraft", "minecraft curiosidades", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #comandos",
    scenes=[
        dict(t="title", h="4 COMANDOS ÚTILES", badge="TRUCOS", splash="¡Salva tu partida!", hero=("sprite", "book"), glint=True,
             say="¿Sabías que hay un comando para no perder nada al morir? Aquí tienes cuatro que te salvan la partida."),
        dict(t="card", badge="ANTES DE NADA", h="PERMITIR TRUCOS", s="Al crear el mundo. En Bedrock, sin logros", hero=("sprite", "book"),
             say="Antes de nada, activa Permitir trucos al crear el mundo. Ojo: en Bedrock, eso desactiva los logros."),
        dict(t="scene", anim="explode", wall=[(-2, 1, 0, "planks"), (-2, 2, 0, "planks"), (0, 1, -2, "planks"), (1, 1, -2, "stone_bricks")],
             char_pos=(1.1, 0.5, -0.3), hero=True, boom_t=2.4,
             badge="1 · AL MORIR", h="NO PIERDES NADA", s="/gamerule keepInventory true",
             say="Uno: gamerule keepInventory true. Si mueres, conservas todo lo que llevabas."),
        dict(t="scene", anim="walk", bs=158, oy=0.479, dark=0.3, fade_left=-2.2,
             props=[(2, 1, ("log_top", "log")), (5, -1, ("leaves", None)), (8, 1, ("log_top", "log")), (11, -1, ("stone", None))],
             badge="2 · ENCUÉNTRALO TODO", h="LA ESTRUCTURA MÁS CERCANA", s="/locate structure",
             say="Dos: locate. Te dice a cuántos bloques está la aldea, el templo o la estructura que busques."),
        dict(t="scene", anim="build", bs=140, oy=0.6, night=0.75, dawn=(1.9, 2.5), end_frac=0.35, drop=1.0, char_pos=(-1.9, 0.5, 1.9),
             blocks=[(-1, 1, 0, "planks"), (0, 1, 0, "planks"), (1, 1, 0, "planks"),
                     (-1, 2, 0, "log_top", "log"), (0, 2, 0, "glass_lit"), (1, 2, 0, "log_top", "log"),
                     (-1, 3, 0, "planks"), (0, 3, 0, "planks"), (1, 3, 0, "planks"), (2, 1, 1, "torch")],
             badge="3 · ADIÓS A LA NOCHE", h="DE DÍA AL INSTANTE", s="/time set day",
             say="Tres: time set day. Se hace de día al momento y se acabó la noche."),
        dict(t="scene", anim="mob", mob="zombi", action="storm", act_t=0.9, clear_t=2.6, mob_pos=(0.0, 0.5, 0.0),
             badge="4 · SIN TORMENTAS", h="FUERA LA LLUVIA", s="/weather clear",
             say="Y cuatro: weather clear. Se acaban la lluvia y los rayos. Sígueme para más trucos."),
    ],
)
