# -*- coding: utf-8 -*-
# Short de guía. Comprobado el 02/12/2026 (Minecraft Wiki "Golden Apple", "Apple", "Zombie Villager"; Java y Bedrock):
# - Las hojas de roble (y roble oscuro) pueden soltar manzanas.
# - Manzana de oro = 8 lingotes de oro + 1 manzana. Da Regeneración II y Absorción.
# - La manzana de oro encantada no se puede fabricar: solo aparece en cofres (templos, ciudades antiguas, bastiones…).
# - Un aldeano zombi se cura con una poción arrojadiza de debilidad + una manzana de oro; tarda unos minutos en volver a ser aldeano.
SHORT = dict(
    slug="034-manzanas-de-oro",
    date="2026-12-03",
    theme="superficie",
    title="MANZANAS DE ORO en Minecraft: cómo se hacen y el truco del ZOMBI 🍎 #minecraft #shorts",
    desc="De dónde salen las manzanas, la receta de la manzana de oro, qué hace, dónde está la encantada y cómo curar a un aldeano zombi.",
    tags=["minecraft", "manzana de oro", "manzana de oro encantada", "como hacer manzana de oro", "curar aldeano zombi", "minecraft trucos", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #manzanadeoro",
    scenes=[
        dict(t="title", h="MANZANAS DE ORO", badge="GUÍA", splash="¡Doradas!", hero=("sprite", "apple_gold"), glint=True,
             say="Las manzanas de oro te pueden salvar la vida. Así se consiguen."),
        dict(t="scene", anim="mine", ground="grass", block=("leaves", None), drop="apple", count=1, tool="sword_iron",
             badge="PASO 1", h="MANZANAS NORMALES", s="Salen de las hojas de roble",
             say="Primero, consigue una manzana. Salen al romper las hojas de los robles."),
        dict(t="scene", anim="craft", grid=[("sprite", "gold_ingot")] * 4 + [("sprite", "apple")] + [("sprite", "gold_ingot")] * 4,
             result=("sprite", "apple_gold"), badge="PASO 2", h="LA RECETA", s="8 lingotes de oro + 1 manzana",
             say="Rodéala con ocho lingotes de oro en la mesa de trabajo. Al comerla te da regeneración y absorción."),
        dict(t="card", badge="LA MEJOR", h="LA ENCANTADA", s="No se puede fabricar: solo aparece en cofres", hero=("sprite", "apple_gold"), glint=True,
             say="La manzana de oro encantada es mucho más fuerte, pero no se puede fabricar: solo aparece en cofres de templos, ciudades antiguas o bastiones."),
        dict(t="scene", anim="mob", mob="zombi", action="throw", thrower="hero", projectile="potion_weak", hero=True, cure=True,
             mob_pos=(-1.0, 0.5, 0.7), mob_yaw=-30, hero_pos=(1.1, 0.5, -0.7), hero_yaw=150, act_t=1.0,
             badge="TRUCO", h="CURA A UN ALDEANO ZOMBI", s="Poción de debilidad arrojadiza + manzana de oro",
             say="Y el truco: lánzale una poción de debilidad a un aldeano zombi y dale una manzana de oro. Unos minutos después volverá a ser aldeano, y te hará descuentos. Sígueme para más trucos."),
    ],
)
