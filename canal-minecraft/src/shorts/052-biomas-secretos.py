# -*- coding: utf-8 -*-
# Short de curiosidades (temas.md, «Todos los biomas», en versión Short: 4 biomas y un secreto de cada uno).
# Escrito el 11/12/2026. Se adelanta a «Los mobs más raros» (aplazado: faltan animaciones) y a «Java vs Bedrock»
# (ya hecho en el Short 042).
# Fuentes (búsqueda web del 11/12/2026):
# - Tierras baldías: además del oro normal, tienen una tanda extra de menas de oro entre la capa Y 32 y la 256
#   (Minecraft Wiki «Gold Ore» y guías de distribución de menas: unos 50 intentos por chunk frente a 4 en el resto).
# - Desierto: los zombis momificados (husk) sustituyen al 80 % de los zombis en Java (70 % en Bedrock); no arden con el
#   sol y sus golpes dan Hambre (Minecraft Wiki «Husk»; minecraft.net «Meet the husk»). Por eso se dice «casi todos».
# - Biomas fríos: las cuevas de hielo de The Deep Freeze (26.4 / 26.70) se generan bajo tierra, debajo de los biomas
#   fríos y nevados (varias guías). Las fuentes no coinciden en qué biomas exactos ni a qué capa, así que no se dan.
#   El Frostbite vive en ellas (Shorts 001 y 043).
# - Campos de champiñones: no aparecen monstruos de forma natural, ni de día ni de noche, ni en las cuevas que hay
#   debajo; los generadores (spawners) sí funcionan y los phantoms sí pueden aparecer (Minecraft Wiki
#   «Mushroom Fields»; informe de error MC-158473 de Mojang, «Works As Intended»).
SHORT = dict(
    slug="052-biomas-secretos",
    date="2026-12-12",
    theme="superficie",
    title="El BIOMA donde los monstruos NO aparecen (y 3 secretos más) 🍄 #minecraft #shorts",
    desc="Cuatro biomas con un secreto: el oro extra de las tierras baldías, los zombis que no arden del desierto, lo que esconden los biomas helados y el bioma donde no aparecen monstruos.",
    tags=["minecraft", "biomas minecraft", "campos de champiñones", "tierras baldias", "zombi momificado", "cuevas de hielo", "minecraft curiosidades", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #biomas",
    scenes=[
        dict(t="title", h="BIOMAS SECRETOS", badge="CURIOSIDADES", splash="¡El 4º te salva!", hero=("cube", "mycelium_top", "mycelium_side"),
             say="¿Sabías que hay un bioma donde los monstruos no aparecen ni de noche? Ese es el secreto número cuatro."),
        dict(t="scene", anim="mine", ground="badlands", block=("gold_ore", None), count=0, plus=False, tool="pick_iron",
             badge="1 · TIERRAS BALDÍAS", h="ORO EXTRA", s="Por encima de la capa 32",
             say="Uno: las tierras baldías. Aquí hay oro extra por encima de la capa treinta y dos, mucho más cerca de la superficie."),
        dict(t="scene", anim="mob", ground="sand", mob="momificado", action="walk", mob_pos=(0.6, 0.5, 0.6),
             badge="2 · DESIERTO", h="NO ARDEN CON EL SOL", s="Zombis momificados: te dan hambre",
             say="Dos: el desierto. Casi todos sus zombis son momificados: no arden con el sol, y sus golpes te dan hambre."),
        dict(t="scene", anim="mob", ground="ice", mob="frostbite", action="throw", projectile="iceball", hero=True, hero_held="sword_iron",
             mob_pos=(-1.0, 0.5, 0.7), mob_yaw=-30, hero_pos=(1.1, 0.5, -0.7), hero_yaw=150,
             badge="3 · BIOMAS HELADOS", h="DEBAJO, CUEVAS DE HIELO", s="Y en ellas vive el Frostbite",
             say="Tres: los biomas helados. Debajo se esconden las nuevas cuevas de hielo, donde vive el Frostbite."),
        dict(t="scene", anim="walk", ground="mycelium", bs=145, oy=0.58, fade_left=-1.4,
             props=[(2, -1, "seta"), (5, -1, ("mushroom_red", None)), (8, -1, "seta")],
             badge="4 · CAMPOS DE CHAMPIÑONES", h="SIN MONSTRUOS", s="Ni de noche. Ojo: los phantoms, sí",
             say="Y cuatro: los campos de champiñones. Aquí no aparecen monstruos, ni de noche. Eso sí, los phantoms pueden bajar a por ti. Sígueme para más secretos."),
    ],
)
