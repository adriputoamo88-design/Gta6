# -*- coding: utf-8 -*-
# Short de curiosidades (tema nuevo: el escudo, lo que bloquea y su punto débil; los demás temas de temas.md siguen
# aplazados).
# Escrito el 13/12/2026 para publicar el 14/12/2026.
# Fuentes (búsqueda web del 13/12/2026; Minecraft Wiki «Shield», y las fuentes de los Shorts 018 y 032):
# - El escudo bloquea el daño de los ataques que llegan de frente (cuerpo a cuerpo, flechas, tridentes) y el de las
#   explosiones si las tiene delante. Lo que llega por la espalda no lo bloquea.
# - Un golpe de hacha desactiva el escudo durante 5 segundos. Los mobs con hacha (el vindicador) también pueden
#   hacerlo; por eso se dice «pueden».
# - Receta: 6 tablas de madera y 1 lingote de hierro en la mesa de trabajo (forma de Y, el hierro arriba en el centro).
# - Admite Irrompibilidad y Reparación.
# - No se usa lo del rugido sónico del Warden: la wiki y un informe de errores (MC-250171) se contradicen. Tampoco el
#   rayo del guardián (solo una página lo dice).
_P = ("cube", "planks")
SHORT = dict(
    slug="056-escudo",
    date="2026-12-14",
    theme="superficie",
    title="Tu ESCUDO tiene un PUNTO DÉBIL peligroso (y casi nadie lo sabe) 🛡️ #minecraft #shorts",
    desc="Lo que bloquea el escudo en Minecraft, lo que no bloquea y su punto débil: el hacha, que te lo desactiva 5 segundos. Y cómo se fabrica.",
    tags=["minecraft", "escudo minecraft", "punto debil escudo", "hacha escudo", "vindicador", "como hacer un escudo", "minecraft curiosidades", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #escudo",
    scenes=[
        dict(t="title", h="EL ESCUDO", badge="PUNTO DÉBIL", splash="¡Cuidado!", hero=("sprite", "shield"),
             say="¿Sabías que tu escudo tiene un punto débil peligroso? Un solo golpe, y te quedas cinco segundos sin defensa."),
        dict(t="scene", anim="explode", shield=True, char_pos=(1.5, 0.5, -0.5), badge="LO BLOQUEA", h="EXPLOSIONES", s="Si las tienes delante",
             say="Primero, lo que bloquea: las explosiones de creepers y de dinamita, si las tienes delante."),
        dict(t="scene", anim="mob", mob="ahogado", held="trident", action="throw", projectile="trident", hero=True, shield=True,
             mob_pos=(-1.0, 0.5, 0.7), mob_yaw=-30, hero_pos=(1.1, 0.5, -0.7), hero_yaw=150, bs=170, oy=0.55,
             badge="FLECHAS Y TRIDENTES", h="DE FRENTE: SÍ", s="Por la espalda, no",
             say="También flechas, tridentes y golpes, todo lo que te llega de frente. Pero por la espalda, no te protege."),
        dict(t="scene", anim="mob", mob="saqueador", held="axe_iron", action="walk", hero=True, shield=True,
             mob_pos=(-0.9, 0.5, 0.5), mob_yaw=-30, hero_pos=(1.1, 0.5, -0.7), hero_yaw=150,
             badge="SU PUNTO DÉBIL", h="EL HACHA", s="5 segundos sin escudo",
             say="Y su punto débil: el hacha. Un golpe de hacha te desactiva el escudo cinco segundos. Y los vindicadores, los enemigos del hacha, también pueden hacerlo."),
        dict(t="scene", anim="craft", grid=[_P, ("sprite", "iron_ingot"), _P, _P, _P, _P, None, _P, None], result=("sprite", "shield"),
             badge="CÓMO SE HACE", h="TABLAS + HIERRO", s="6 tablas y 1 lingote de hierro",
             say="Se fabrica con seis tablas de madera y un lingote de hierro. Y con Irrompibilidad y Reparación, te dura muchísimo."),
        dict(t="card", h="¿TÚ USAS ESCUDO?", s="Dímelo en comentarios", hero=("sprite", "shield"),
             say="¿Tú usas escudo? Dímelo en comentarios, y sígueme para más secretos."),
    ],
)
