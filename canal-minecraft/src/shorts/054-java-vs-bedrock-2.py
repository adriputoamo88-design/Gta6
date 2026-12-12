# -*- coding: utf-8 -*-
# Short de curiosidades (temas.md, «Java vs Bedrock», con diferencias NUEVAS: el Short 042 ya contó PC, mods,
# servidores, juego cruzado, Marketplace, la recarga de la espada y la redstone).
# Escrito el 12/12/2026 para publicar el 13/12/2026.
# Fuentes (búsqueda web del 12/12/2026; Minecraft Wiki «Impaling», «Sweeping Edge», «Axe» y «Cauldron», y guías
# de diferencias entre ediciones):
# - Empalamiento: en Bedrock hace daño extra a cualquier mob que esté en el agua o bajo la lluvia; en Java, solo a
#   los mobs acuáticos (el ahogado es un no muerto y en Java no cuenta como acuático).
# - Filo arrasador (Sweeping Edge) solo existe en Java. Las fuentes no coinciden en si Bedrock tiene algún barrido,
#   así que solo se dice que el encantamiento no existe en Bedrock.
# - Hacha contra espada: en Java el hacha hace más daño que la espada del mismo material, pero ataca más despacio;
#   en Bedrock la espada hace más daño que el hacha.
# - Caldero: en Bedrock puede guardar pociones; en Java (sin mods) solo agua, lava o nieve en polvo.
# - No se usa lo de levantar el escudo al agacharse en Bedrock: solo una fuente y sin confirmar.
SHORT = dict(
    slug="054-java-vs-bedrock-2",
    date="2026-12-13",
    theme="superficie",
    title="4 DIFERENCIAS SECRETAS entre Java y Bedrock (la 1ª cambia tu tridente) 🔱 #minecraft #shorts",
    desc="Cuatro diferencias entre Java y Bedrock que casi nadie conoce: el Empalamiento, el Filo arrasador, el hacha contra la espada y las pociones en el caldero.",
    tags=["minecraft", "java vs bedrock", "diferencias java bedrock", "empalamiento", "filo arrasador", "tridente minecraft", "minecraft curiosidades", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #javavsbedrock",
    scenes=[
        dict(t="title", h="JAVA vs BEDROCK", badge="DIFERENCIAS SECRETAS", splash="¡La 1ª sorprende!", hero=("sprite", "trident"), glint=True,
             say="¿Sabías que el mismo encantamiento es mucho más peligroso en una edición que en la otra? Te enseño cuatro diferencias secretas entre Java y Bedrock."),
        dict(t="scene", anim="mob", mob="zombi", action="throw", thrower="hero", projectile="trident", hero=True, hit=True, rain=True, dark=0.2,
             mob_pos=(-1.0, 0.5, 0.7), mob_yaw=-30, hero_pos=(1.1, 0.5, -0.7), hero_yaw=150, act_t=1.4,
             badge="1 · EMPALAMIENTO", h="BEDROCK: TODO LO MOJADO", s="Java: solo mobs acuáticos",
             say="Uno: Empalamiento. En Bedrock hace daño extra a cualquier mob mojado, por la lluvia o en el agua. En Java, solo a los mobs acuáticos."),
        dict(t="scene", anim="horde", bs=160, oy=0.558, mob="zombi", waves=2, per_wave=3, held="sword_diamond", sweep=True, labels=False,
             badge="2 · FILO ARRASADOR", h="SOLO EN JAVA", s="En Bedrock no existe",
             say="Dos: el Filo arrasador, que aumenta el daño del barrido de la espada, solo existe en Java."),
        dict(t="scene", anim="horde", bs=160, oy=0.558, mob="zombi", waves=2, per_wave=1, held="axe_iron", labels=False,
             badge="3 · HACHA O ESPADA", h="JAVA: PEGA MÁS EL HACHA", s="Bedrock: pega más la espada",
             say="Tres: en Java, el hacha pega más fuerte que la espada, aunque es más lenta. En Bedrock, es al revés."),
        dict(t="card", badge="4 · EL CALDERO", h="POCIONES EN EL CALDERO", s="En Bedrock sí. En Java, no", hero=("sprite", "potion_heal"),
             say="Cuatro: en Bedrock puedes guardar pociones en un caldero. En Java, no."),
        dict(t="vs", h="¿EN CUÁL JUEGAS?", lt="JAVA", rt="BEDROCK", left=["Filo arrasador", "Hacha más fuerte"], right=["Empalamiento", "Pociones en caldero"],
             say="¿Y tú, en cuál juegas? Dímelo en comentarios, y sígueme para más diferencias."),
    ],
)
