# -*- coding: utf-8 -*-
# Short de guía. Comprobado el 30/11/2026 (Minecraft Wiki "Desert Pyramid"; Java y Bedrock):
# - En el centro del suelo hay un dibujo de terracota azul; debajo, un pozo que lleva a una sala con 4 cofres.
# - En el fondo hay una placa de presión conectada a 9 bloques de dinamita.
# - Botín posible: diamantes, esmeraldas, oro, hierro y, con poca probabilidad, manzanas de oro encantadas.
# - Desde la 1.20 tienen arena sospechosa, que se excava con un pincel (arqueología).
SHORT = dict(
    slug="029-templo-del-desierto",
    date="2026-12-01",
    theme="superficie",
    title="TEMPLO DEL DESIERTO: cómo sacar el tesoro sin EXPLOTAR 💥 #minecraft #shorts",
    desc="Dónde está el tesoro del templo del desierto, cómo evitar la trampa de dinamita y qué botín puedes encontrar.",
    tags=["minecraft", "templo del desierto", "piramide del desierto", "trampa de dinamita", "tesoro minecraft", "arena sospechosa", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #templodeldesierto",
    scenes=[
        dict(t="title", h="TEMPLO DEL DESIERTO", badge="GUÍA", splash="¡Cuidado!", hero=("cube", "sandstone"),
             say="Los templos del desierto esconden un tesoro, y una trampa mortal. Así lo sacas sin explotar."),
        dict(t="card", badge="DÓNDE", h="EL DIBUJO AZUL", s="Debajo hay un pozo con cuatro cofres", hero=("cube", "terracotta_blue"),
             say="En el centro del templo hay un dibujo azul en el suelo. Justo debajo hay un pozo que lleva a cuatro cofres."),
        dict(t="card", warn=True, h="NO SALTES AL POZO", s="Abajo hay una placa de presión y 9 dinamitas", hero=("sprite", "skull"), glowcol=(255, 90, 60),
             say="Pero no saltes: en el fondo hay una placa de presión conectada a nueve bloques de dinamita. Si la pisas, explota todo."),
        dict(t="card", badge="CÓMO HACERLO", h="BAJA EN ESCALERA", s="Y rompe la placa de presión sin pisarla", hero=("sprite", "pick_iron"),
             say="Baja cavando en escalera por un lado del pozo, y rompe la placa de presión sin pisarla. Así abres los cofres tranquilo, y hasta te llevas la dinamita."),
        dict(t="bullets", h="EL BOTÍN",
             items=[(("sprite", "diamond"), "Diamantes y esmeraldas"), (("sprite", "gold_ingot"), "Oro y hierro"),
                    (("sprite", "apple_gold"), "A veces, manzanas de oro encantadas"), (("cube", "sand"), "Arena sospechosa: úsala con un pincel")],
             say="El botín puede traer diamantes, esmeraldas, oro, y a veces manzanas de oro encantadas. Y busca la arena sospechosa: con un pincel sacarás objetos de arqueología. Sígueme para más guías."),
    ],
)
