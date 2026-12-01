# -*- coding: utf-8 -*-
# Short de guía. Comprobado el 01/12/2026 (Minecraft Wiki "Trident" y "Drowned"; Java y Bedrock):
# - El tridente no se puede fabricar: solo lo sueltan (con cierta probabilidad) los ahogados que aparecen con él.
# - Los ahogados con tridente lo lanzan a distancia. Aparecen en ríos y océanos.
# - Encantamientos: Lealtad (vuelve), Propulsión acuática (impulsa con agua o lluvia; no compatible con Lealtad ni Conductividad),
#   Conductividad (invoca un rayo sobre el objetivo en tormenta), Empalamiento (más daño a criaturas acuáticas).
# - Un rayo sobre un creeper lo convierte en creeper cargado.
RING = [(x, z) for x in range(-2, 3) for z in range(-2, 3) if abs(x) + abs(z) >= 3]
SHORT = dict(
    slug="031-conseguir-tridente",
    date="2026-12-02",
    theme="noche",
    title="Cómo conseguir un TRIDENTE en Minecraft (y sus encantamientos) 🔱 #minecraft #shorts",
    desc="De dónde sale el tridente, cómo cazar a los ahogados que lo llevan y para qué sirven Lealtad, Propulsión acuática, Conductividad y Empalamiento.",
    tags=["minecraft", "tridente minecraft", "como conseguir un tridente", "ahogados", "conductividad", "propulsion acuatica", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #tridente",
    scenes=[
        dict(t="title", h="EL TRIDENTE", badge="GUÍA", splash="¡Poseidón!", hero=("sprite", "trident"),
             say="El tridente es una de las armas más difíciles de conseguir en Minecraft. Así se consigue."),
        dict(t="scene", anim="mob", mob="ahogado", held="trident", action="walk", water=RING, mob_pos=(0.0, 0.5, 0.0),
             badge="DE DÓNDE SALE", h="SOLO DE LOS AHOGADOS", s="Los que ya lo llevan en la mano… y no siempre",
             say="No se puede fabricar. Solo lo sueltan algunos ahogados, los zombis del agua, que ya lo llevan en la mano. Y no siempre."),
        dict(t="scene", anim="mob", mob="ahogado", held="trident", action="throw", projectile="trident", hero=True, shield=True, water=RING,
             mob_pos=(-1.0, 0.5, 0.7), mob_yaw=-30, hero_pos=(1.1, 0.5, -0.7), hero_yaw=150,
             badge="CUIDADO", h="TE LO LANZAN", s="Búscalos en ríos y océanos",
             say="Ojo: los ahogados con tridente te lo lanzan desde lejos. Búscalos en ríos y océanos."),
        dict(t="bullets", h="SUS ENCANTAMIENTOS",
             items=["Lealtad: vuelve a tu mano", "Propulsión acuática: te lanza con agua o lluvia",
                    "Conductividad: rayos en las tormentas", "Empalamiento: más daño a criaturas acuáticas"],
             say="Sus encantamientos: Lealtad, para que vuelva a tu mano. Propulsión acuática, que te lanza por los aires si llueve o estás en el agua. Conductividad, que invoca rayos en las tormentas. Y Empalamiento, con más daño a las criaturas del agua."),
        dict(t="scene", anim="mob", mob="zombi", action="storm", mob_pos=(0.0, 0.5, 0.0),
             badge="TRUCO", h="¡RAYOS!", s="Conductividad + tormenta: el rayo cae sobre el objetivo",
             say="Truco: con Conductividad, durante una tormenta, lanza el tridente a un creeper y le caerá un rayo. Tendrás un creeper cargado. Sígueme para más guías."),
    ],
)
