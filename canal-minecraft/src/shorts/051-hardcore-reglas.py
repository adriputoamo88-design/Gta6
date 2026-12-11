# -*- coding: utf-8 -*-
# Short de guía (temas.md, «Cómo sobrevivir en hardcore»). Escrito el 11/12/2026.
# Se hacen 5 reglas en vez de 10 para que quepa en menos de 50 s.
# Fuentes (búsqueda web del 11/12/2026):
# - minecraft.net, «Hardcore mode Bedrock Edition»: una sola vida; al morir solo puedes mirar el mundo como espectador;
#   el mundo no se borra; la dificultad queda fija en la más alta (Difícil). En Java es igual: la dificultad no se
#   puede cambiar y, al morir, solo queda el modo espectador o salir.
# - Minecraft Wiki («Starving», «Difficulty»): en Difícil el hambre puede matarte y los zombis rompen las puertas de
#   madera (en Fácil y Normal no).
# - Minecraft Wiki («Shield»): el escudo bloquea golpes, flechas y explosiones que te llegan de frente.
# - Minecraft Wiki («Golden Apple»): 8 lingotes de oro + 1 manzana; da Regeneración y Absorción (corazones extra).
# - Minecraft Wiki («Totem of Undying»): si lo llevas en una mano cuando vas a morir, te salva; lo sueltan los
#   invocadores (mansiones del bosque e incursiones). Ver también el Short 046.
# No se dice nada de la caída al vacío ni de /kill (casos en los que el tótem no sirve o cambia según la edición).
SHORT = dict(
    slug="051-hardcore-reglas",
    date="2026-12-12",
    theme="noche",
    title="HARDCORE: 5 reglas para NO MORIR (la última te da una segunda vida) 💀 #minecraft #shorts",
    desc="En hardcore solo tienes una vida y la dificultad es Difícil. Cinco reglas para sobrevivir: luz, puertas de hierro, escudo, manzanas de oro y el tótem de la inmortalidad.",
    tags=["minecraft", "minecraft hardcore", "hardcore minecraft", "como sobrevivir minecraft", "trucos minecraft", "totem de la inmortalidad", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #hardcore",
    scenes=[
        dict(t="title", h="HARDCORE: 5 REGLAS", badge="UNA SOLA VIDA", splash="¡No mueras!", hero=("sprite", "skull"),
             say="¿Sabías que en hardcore un solo error es mortal, y para siempre? Estas cinco reglas te mantienen vivo, y la última te da una segunda vida."),
        dict(t="card", warn=True, badge="HARDCORE", h="1 VIDA, MODO DIFÍCIL", s="Si mueres, solo puedes mirar", hero=("sprite", "heart"),
             say="Si mueres, se acabó: solo podrás mirar tu mundo. Y la dificultad es Difícil, sin poder cambiarla."),
        dict(t="scene", anim="torch", bs=180, oy=0.535, badge="1 · LUZ", h="ANTORCHAS EN TODO", s="Los monstruos salen en la oscuridad",
             say="Uno: antorchas en todas partes. Los monstruos aparecen en la oscuridad."),
        dict(t="scene", anim="mob", mob="zombi", action="walk", mob_pos=(-1.0, 0.5, 0.7), mob_yaw=-30, hero=True, hero_held="sword_iron",
             hero_pos=(1.1, 0.5, -0.7), hero_yaw=150,
             badge="2 · PUERTAS", h="DE HIERRO, NO DE MADERA", s="En Difícil, los zombis las rompen",
             say="Dos: puertas de hierro. En Difícil, los zombis rompen las de madera."),
        dict(t="scene", anim="explode", shield=True, char_pos=(1.5, 0.5, -0.5), badge="3 · ESCUDO", h="SIEMPRE EN LA OTRA MANO", s="Para golpes, flechas y explosiones",
             say="Tres: escudo en la otra mano. Bloquea golpes, flechas y hasta explosiones si las miras de frente."),
        dict(t="scene", anim="craft", grid=[("sprite", "gold_ingot")] * 4 + [("sprite", "apple")] + [("sprite", "gold_ingot")] * 4,
             result=("sprite", "apple_gold"), badge="4 · CURACIÓN", h="MANZANAS DE ORO", s="8 lingotes de oro + 1 manzana",
             say="Cuatro: manzanas de oro. Ocho lingotes y una manzana: te curan y te dan corazones extra."),
        dict(t="card", badge="5 · SEGUNDA VIDA", h="TÓTEM DE LA INMORTALIDAD", s="En la mano, te salva de morir", hero=("sprite", "totem"), glint=True,
             say="Y cinco, tu segunda vida: el tótem de la inmortalidad. Si lo llevas en la mano, te salva de morir. Sígueme para sobrevivir más."),
    ],
)
