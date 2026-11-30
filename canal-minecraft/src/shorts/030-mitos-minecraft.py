# -*- coding: utf-8 -*-
# Short de curiosidades. Comprobado el 30/11/2026 (Minecraft Wiki; Java y Bedrock):
# - Herobrine nunca ha existido en el juego (leyenda de la comunidad).
# - Las herramientas de oro tienen la mayor velocidad de minado base (más que el diamante), pero muy poca durabilidad.
# - Con una calabaza tallada en la cabeza, mirar a un Enderman no lo provoca.
# - En el Nether (y en el End) las camas explotan.
# - Los diamantes y la lava abundan en las capas profundas; no hay una regla que los ponga juntos.
SHORT = dict(
    slug="030-mitos-minecraft",
    date="2026-12-01",
    theme="noche",
    title="5 MITOS de Minecraft: ¿VERDAD o MENTIRA? 🤔 #minecraft #shorts",
    desc="Herobrine, las herramientas de oro, la calabaza y los Enderman, dormir en el Nether y los diamantes junto a la lava: ¿verdad o mentira?",
    tags=["minecraft", "mitos de minecraft", "verdad o mentira minecraft", "herobrine", "curiosidades minecraft", "minecraft datos", "minecraft shorts", "minecraft español"],
    hashtags="#minecraft #shorts #minecraftespañol #mitos",
    scenes=[
        dict(t="title", h="5 MITOS", badge="CURIOSIDADES", splash="¿Verdad?", hero=("sprite", "skull"),
             say="Cinco mitos de Minecraft. ¿Verdad, o mentira?"),
        dict(t="tip", n="1", badge="MENTIRA", h="Herobrine existe", s="Nunca ha estado en el juego", hero=("sprite", "skull"),
             say="Uno: Herobrine existe. Mentira: nunca ha estado en el juego. Es una leyenda de la comunidad."),
        dict(t="tip", n="2", badge="MENTIRA", h="El oro no sirve", s="Pica más rápido que el diamante (pero se rompe enseguida)", hero=("sprite", "pick_gold"),
             say="Dos: las herramientas de oro no sirven para nada. Mentira: pican más rápido que las de diamante, aunque se rompen enseguida."),
        dict(t="tip", n="3", badge="VERDAD", h="Calabaza y Enderman", s="Con una calabaza tallada puesta, puedes mirarlos", hero=("sprite", "pumpkin"),
             say="Tres: si llevas una calabaza tallada en la cabeza, puedes mirar a los Enderman sin que se enfaden. Verdad."),
        dict(t="tip", n="4", badge="MENTIRA", h="Dormir en el Nether", s="La cama explota", hero=("sprite", "bed"),
             say="Cuatro: se puede dormir en el Nether. Mentira: la cama explota."),
        dict(t="tip", n="5", badge="MENTIRA", h="Diamantes junto a la lava", s="Solo coinciden porque los dos abundan muy abajo", hero=("sprite", "diamond"),
             say="Y cinco: los diamantes siempre están junto a la lava. Mentira: solo coinciden porque los dos abundan en las capas más profundas. Sígueme para más mitos."),
    ],
)
