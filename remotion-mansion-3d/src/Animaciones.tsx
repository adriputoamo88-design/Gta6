// Una animación por escena del guion. Cada una define:
//  - plano(f, dur): qué ve la cámara en el fotograma f de la escena (mundo 3D, mano, interfaz, personaje);
//  - Capa: los textos y gráficos 2D que van encima.
// El nombre de cada export debe coincidir con "animacion" en data/guion.json y estar en data/animaciones.json.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Cota, CruzRoja, Etiqueta, Paso, Titular, clamp, easeIO, mezclaV, tramo } from "./componentes";
import type { NombreTipo } from "./mundo/bloques";
import type { EstadoBrote, Plano, Pose, V3 } from "./mundo/tipos";

export type Escena = { id: string; texto: string; animacion: string; titular?: string; paso?: number };
export type CapaProps = { dur: number; escena: Escena; plano: (f: number) => Plano };
export type Efecto = "colocar" | "paso" | "derrumbe";
export type Sonido = { f: number; efecto: Efecto; volumen: number };
export type Animacion = { plano: (f: number, dur: number) => Plano; Capa?: React.FC<CapaProps>; sonidos?: (dur: number) => Sonido[] };

// ---------------------------------------------------------------- ayudas
const UN_MATERIAL: NombreTipo[] = Array(9).fill("tablonesRoble");
const BARRA: NombreTipo[] = ["robleOscuro", "tablonesClaros", "piedraLadrillo", "cristal", "trampilla", "pizarraEscalera", "farol", "seto", "camino"];
const slotDe = (t: NombreTipo) => Math.max(0, BARRA.indexOf(t));

/** Movimiento de cámara suave entre dos posiciones a lo largo de la escena (o de un tramo de ella). */
const viaje = (f: number, dur: number, desde: { pos: V3; mira: V3 }, hasta: { pos: V3; mira: V3 }, a = 0, b = 1) => {
  const t = easeIO(tramo(f, dur, a, b));
  return { pos: mezclaV(desde.pos, hasta.pos, t), mira: mezclaV(desde.mira, hasta.mira, t) };
};
/** Balanceo al andar en primera persona. */
const andar = (pos: V3, f: number, k = 1): V3 => [pos[0] + Math.sin(f * 0.16) * 0.04 * k, pos[1] + Math.abs(Math.sin(f * 0.32)) * 0.07 * k, pos[2]];
/** Golpe de brazo repetido mientras se colocan bloques (0..1 dentro de cada golpe). */
const golpes = (f: number, dur: number, a: number, b: number, cada = 5) => {
  const x = f / dur;
  if (x < a || x > b) return 0;
  return ((f - a * dur) / cada) % 1;
};
/** Efecto de sonido repetido entre dos fracciones de la escena. */
const cada = (d: number, a: number, b: number, paso: number, efecto: Efecto, volumen: number): Sonido[] => {
  const r: Sonido[] = [];
  for (let f = Math.round(a * d); f <= b * d; f += paso) r.push({ f, efecto, volumen });
  return r;
};
const en = (d: number, fracciones: number[], efecto: Efecto, volumen: number): Sonido[] => fracciones.map((x) => ({ f: Math.round(x * d), efecto, volumen }));
const temblor = (pos: V3, f: number, k: number): V3 => [pos[0] + Math.sin(f * 2.7) * 0.06 * k, pos[1] + Math.cos(f * 3.1) * 0.05 * k, pos[2]];
/** Giro para que el personaje mire hacia un punto. */
const mirarA = (desde: V3, hacia: V3) => Math.atan2(hacia[0] - desde[0], hacia[2] - desde[2]);

const POSE = {
  reposo: (f: number): Pose => ({ brazoD: [Math.sin(f / 14) * 0.06, 0.08], brazoI: [-Math.sin(f / 14) * 0.06, 0.08], cabeza: [Math.sin(f / 30) * 0.05, 0] }),
  construir: (f: number): Pose => ({ brazoD: [0.5 + 0.9 * Math.abs(Math.sin(f / 4)), 0.1], brazoI: [0.15, 0.1], cabeza: [-0.1, 0] }),
  encoger: (f: number, k: number): Pose => ({ brazoD: [0.35 * k, 0.95 * k + 0.08], brazoI: [0.35 * k, 0.95 * k + 0.08], cabeza: [0.08 * k, 0.18 * k * Math.sin(f / 8)], salto: 0.05 * k * Math.abs(Math.sin(f / 6)) }),
  saludar: (f: number): Pose => ({ brazoD: [0.3, 2.55 + 0.35 * Math.sin(f / 3.5)], brazoI: [0, 0.1], cabeza: [0.05, 0], salto: 0.04 * Math.abs(Math.sin(f / 7)) }),
  pulgar: (f: number, k: number): Pose => ({ brazoD: [1.45 * k, 0.15], brazoI: [0, 0.1], cabeza: [0.06, 0], salto: 0.05 * Math.abs(Math.sin(f / 8)) * k }),
  silencio: (k: number): Pose => ({ brazoD: [2.18 * k, -0.59 * k + 0.08 * (1 - k)], brazoI: [0.55, 0.12], cabeza: [0.05 * k, 0] }),
  farol: (f: number): Pose => ({ brazoD: [0.05, 0.08], brazoI: [0.55, 0.12], cabeza: [0.08, 0], salto: 0 }),
};
const brote = (pos: V3, giro: number, pose: Pose, extra: Partial<EstadoBrote> = {}): EstadoBrote => ({ pos, giro, pose, ...extra });

// ---------------------------------------------------------------- 1. ¿Tu casa de Minecraft parece una caja de cartón?
export const CasaCaja: Animacion = {
  plano: (f, d) => {
    const t = easeIO(tramo(f, d, 0, 1));
    return {
      pos: andar(mezclaV([1.4, 1.62, 18], [0.7, 1.62, 8.6], t), f, 1 - t * 0.6),
      mira: [0, 2.1, -3], primera: true,
      hud: { slot: 0, items: UN_MATERIAL },
      brazo: { item: "tablonesRoble", golpe: 0, bob: 1 },
    };
  },
  Capa: ({ dur }) => <Titular texto="¿UNA CAJA?" desde={Math.round(dur * 0.12)} resalta="CAJA" escala={1.2} />,
  sonidos: (d) => cada(d, 0.03, 0.92, 11, "paso", 0.32),
};

// ---------------------------------------------------------------- 2. No es culpa tuya: casi todos cometemos el mismo error.
export const MismoError: Animacion = {
  plano: (f, d) => {
    const c = viaje(f, d, { pos: [4.5, 2.4, 15], mira: [0, 1.8, -4] }, { pos: [14, 9.5, 22], mira: [0, 1.6, -6] });
    const bp: V3 = [3.4, 0, 7.5];
    const k = easeIO(tramo(f, d, 0.48, 0.6));
    return {
      ...c, kV: 1.45,
      vecinas: f - Math.round(d * 0.14),
      brote: brote(bp, mirarA(bp, c.pos), k > 0 ? POSE.encoger(f, k) : POSE.reposo(f)),
    };
  },
  Capa: ({ dur }) => <Titular texto={"EL MISMO\nERROR"} desde={Math.round(dur * 0.35)} resalta="ERROR" />,
};

// ---------------------------------------------------------------- 3. Construimos plano y con un solo material.
export const PlanoUnMaterial: Animacion = {
  plano: (f, d) => {
    const t = easeIO(tramo(f, d, 0, 1));
    return {
      pos: [2.7 - 3.2 * t, 1.62, 3.5], mira: [1.7 - 3.4 * t, 1.6, 0.4], primera: true, fov: 70,
      hud: { slot: Math.min(8, Math.floor(f / 9)), items: UN_MATERIAL },
      brazo: { item: "tablonesRoble", golpe: 0, bob: 0.3 },
      apunta: [Math.round(1.7 - 3.4 * t), 1, 0],
    };
  },
  Capa: ({ dur, plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto="PLANO" desde={Math.round(dur * 0.12)} hasta={Math.round(dur * 0.48)} />
        <Titular texto="1 MATERIAL" desde={Math.round(dur * 0.5)} resalta="1 MATERIAL" />
        <CruzRoja plano={plano(f)} en={[-0.6, 1.7, 0.5]} tam={220} p={tramo(f, dur, 0.6, 0.78)} />
      </>
    );
  },
};

// ---------------------------------------------------------------- 4. Hoy lo arreglamos en seis pasos.
export const SeisPasos: Animacion = {
  plano: (f, d) => {
    const boom = tramo(f, d, 0.16, 0.5);
    const sacude = boom > 0 && boom < 1 ? 1 - boom : 0;
    const nueva = f / d > 0.5;
    return {
      pos: temblor([0.3, 1.62, 10.5], f, sacude * 1.4), mira: [0, 2, -3], primera: true,
      hud: { slot: 0, items: nueva ? BARRA : UN_MATERIAL },
      brazo: { item: nueva ? "robleOscuro" : null, golpe: golpes(f, d, 0.02, 0.17, 5) },
    };
  },
  Capa: ({ dur }) => <Titular texto="6 PASOS" desde={Math.round(dur * 0.45)} escala={1.45} resalta="6 PASOS" />,
  sonidos: (d) => [...cada(d, 0.02, 0.15, 5, "colocar", 0.35), ...en(d, [0.16], "derrumbe", 0.6)],
};

// ---------------------------------------------------------------- 5. Paso uno: olvida el cuadrado.
export const OlvidaCuadrado: Animacion = {
  plano: (f, d) => ({ ...viaje(f, d, { pos: [0, 27, 10], mira: [0, 0, -4] }, { pos: [0, 24, 8], mira: [0, 0, -4] }), kV: 1.3, fov: 46 }),
  sonidos: (d) => cada(d, 0.14, 0.4, 7, "colocar", 0.12),
  Capa: ({ dur, plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Paso n={1} palabra="LA PLANTA" desde={0} />
        <CruzRoja plano={plano(f)} en={[0, 0, -4]} tam={300} p={tramo(f, dur, 0.46, 0.62) * (1 - tramo(f, dur, 0.82, 0.9))} />
      </>
    );
  },
};

// ---------------------------------------------------------------- 6. Rectángulo de 21 × 15 con un ala a cada lado (U).
export const PlantaEnU: Animacion = {
  plano: (f, d) => ({ ...viaje(f, d, { pos: [-6, 31, 22], mira: [0, 0, -4.5] }, { pos: [5, 33, 21], mira: [0, 0, -4.5] }), kV: 1.75, fov: 48 }),
  sonidos: (d) => [...cada(d, 0.05, 0.45, 8, "colocar", 0.12), ...cada(d, 0.52, 0.84, 8, "colocar", 0.12)],
  Capa: ({ dur, plano }) => {
    const f = useCurrentFrame();
    const p = plano(f);
    return (
      <>
        <Cota plano={p} a={[-10.5, 0.1, 1.8]} b={[10.5, 0.1, 1.8]} texto="21" p={tramo(f, dur, 0.17, 0.27) * (1 - tramo(f, dur, 0.9, 0.97))} />
        <Cota plano={p} a={[12.2, 0.1, 0.5]} b={[12.2, 0.1, -14.5]} texto="15" p={tramo(f, dur, 0.3, 0.4) * (1 - tramo(f, dur, 0.9, 0.97))} />
        <Etiqueta plano={p} en={[0, 0.2, 3.5]} texto="U" tam={150} color="#F5F7FA" p={tramo(f, dur, 0.84, 0.92)} />
        <Titular texto="21 × 15" desde={Math.round(dur * 0.18)} hasta={Math.round(dur * 0.56)} />
        <Titular texto={"EN FORMA\nDE U"} desde={Math.round(dur * 0.66)} resalta="DE U" />
      </>
    );
  },
};

// ---------------------------------------------------------------- 7. Paso dos: cimientos de piedra, un bloque más altos que el terreno.
export const Cimientos: Animacion = {
  plano: (f, d) => {
    if (f / d < 0.6) {
      const c = viaje(f, d, { pos: [-13.5, 1.62, 11.5], mira: [-4, 0.2, 0] }, { pos: [-12.2, 1.62, 10.2], mira: [-3, 0.3, -2] }, 0, 0.6);
      return {
        ...c, primera: true,
        hud: { slot: slotDe("piedraLadrillo"), items: BARRA },
        brazo: { item: "piedraLadrillo", golpe: golpes(f, d, 0.14, 0.56, 4), bob: 0.4 },
      };
    }
    return { ...viaje(f, d, { pos: [-15.6, 1.05, 10.6], mira: [-9.6, 0.75, 4.6] }, { pos: [-15, 1.2, 9.8], mira: [-9.6, 0.8, 4.6] }, 0.6, 1), fov: 44, kV: 1.25 };
  },
  sonidos: (d) => cada(d, 0.14, 0.56, 8, "colocar", 0.28),
  Capa: ({ dur, plano }) => {
    const f = useCurrentFrame();
    const p = plano(f);
    const lado = f / dur >= 0.6;
    return (
      <>
        <Paso n={2} palabra="CIMIENTOS" desde={0} hasta={Math.round(dur * 0.58)} />
        {lado && <Cota plano={p} a={[-11.3, 0.02, 7.3]} b={[-11.3, 1, 7.3]} texto="+1" p={tramo(f, dur, 0.64, 0.74)} />}
        <Titular texto="+1 BLOQUE" desde={Math.round(dur * 0.72)} resalta="+1 BLOQUE" />
      </>
    );
  },
};

// ---------------------------------------------------------------- 8. Paso tres: mezcla materiales.
export const MezclaMateriales: Animacion = {
  plano: (f, d) => {
    const segundo = f / d >= 0.58;
    const item: NombreTipo = segundo ? "tablonesClaros" : "robleOscuro";
    return {
      pos: [-7.4, 1.62, 10.6], mira: mezclaV([-9.9, 1.9, 6], [-9.1, 2, 6], easeIO(tramo(f, d, 0.52, 0.64))), primera: true, fov: 68,
      hud: { slot: slotDe(item), items: BARRA },
      brazo: { item, golpe: golpes(f, d, 0.3, 0.5, 6) + golpes(f, d, 0.66, 0.8, 6) },
      apunta: segundo ? [-9, 1, 6] : [-10, 1, 6],
    };
  },
  sonidos: (d) => en(d, [0.3, 0.4, 0.5, 0.66], "colocar", 0.42),
  Capa: () => <Paso n={3} palabra="MATERIALES" desde={0} />,
};

// ---------------------------------------------------------------- 9. Pilares de roble oscuro cada cuatro bloques y paredes de tablones claros.
export const PilaresParedes: Animacion = {
  plano: (f, d) => {
    const c = viaje(f, d, { pos: [-24, 8.5, 20], mira: [-2.5, 2.5, -4] }, { pos: [-11, 10.5, 26], mira: [-1.5, 2.5, -5] });
    const bp: V3 = [-12.5, 0, 11];
    return { ...c, kV: 1.35, brote: brote(bp, mirarA(bp, [-8, 1, 3]), POSE.construir(f)) };
  },
  sonidos: (d) => cada(d, 0.03, 0.93, 12, "colocar", 0.14),
  Capa: ({ dur, plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Cota plano={plano(f)} a={[-10, 4.25, 6.6]} b={[-6, 4.25, 6.6]} texto="4" p={tramo(f, dur, 0.24, 0.32) * (1 - tramo(f, dur, 0.56, 0.62))} />
        <Titular texto={"CADA 4\nBLOQUES"} desde={Math.round(dur * 0.28)} hasta={Math.round(dur * 0.56)} resalta="CADA 4" />
        <Titular texto={"OSCURO\n+ CLARO"} desde={Math.round(dur * 0.6)} resalta="+ CLARO" />
      </>
    );
  },
};

// ---------------------------------------------------------------- 10. Paso cuatro: dale profundidad.
export const Profundidad: Animacion = {
  plano: (f, d) => ({ ...viaje(f, d, { pos: [-17, 3.4, 15.5], mira: [-7, 2.2, 2] }, { pos: [-5.5, 4.4, 13.5], mira: [1.5, 2.6, -1] }), fov: 52 }),
  Capa: () => <Paso n={4} palabra="PROFUNDIDAD" desde={0} />,
};

// ---------------------------------------------------------------- 11. Ventanas de dos de alto, contraventanas y segundo piso que sobresale.
export const VentanasVoladizo: Animacion = {
  plano: (f, d) => {
    const c = viaje(f, d, { pos: [-19, 6, 19], mira: [-4.5, 3.6, 0] }, { pos: [-13.5, 9.5, 23.5], mira: [-3.5, 4.6, -1] });
    const bp: V3 = [-7.5, 0, 9.8];
    return { ...c, kV: 1.35, brote: brote(bp, mirarA(bp, [-5, 3, 3]), POSE.construir(f)) };
  },
  sonidos: (d) => cada(d, 0.03, 0.96, 12, "colocar", 0.14),
  Capa: ({ dur, plano }) => {
    const f = useCurrentFrame();
    const p = plano(f);
    return (
      <>
        <Titular texto={"VENTANAS\nDE 2 DE ALTO"} desde={Math.round(dur * 0.06)} hasta={Math.round(dur * 0.5)} resalta="DE 2 DE ALTO" escala={0.9} />
        <Cota plano={p} a={[-10.5, 4.15, 6.55]} b={[-10.5, 4.15, 7.5]} texto="+1" p={tramo(f, dur, 0.74, 0.82)} />
        <Titular texto={"SOBRESALE\n1 BLOQUE"} desde={Math.round(dur * 0.8)} resalta="1 BLOQUE" />
      </>
    );
  },
};

// ---------------------------------------------------------------- 12. Paso cinco: nada de tejados planos.
export const TejadoPlano: Animacion = {
  plano: (f, d) => ({ ...viaje(f, d, { pos: [-21, 16.5, 25], mira: [0, 6.5, -5] }, { pos: [-18.5, 17.5, 24], mira: [0, 6.8, -5] }), kV: 1.45 }),
  sonidos: (d) => [...cada(d, 0.1, 0.34, 9, "colocar", 0.14), ...en(d, [0.6], "derrumbe", 0.3)],
  Capa: ({ dur, plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Paso n={5} palabra="TEJADO" desde={0} />
        <CruzRoja plano={plano(f)} en={[0, 10.5, -4]} tam={300} p={tramo(f, dur, 0.4, 0.56) * (1 - tramo(f, dur, 0.66, 0.74))} />
      </>
    );
  },
};

// ---------------------------------------------------------------- 13. Escaleras de pizarra en pendiente y un par de buhardillas.
export const TejadoPendiente: Animacion = {
  plano: (f, d) => ({ ...viaje(f, d, { pos: [-26, 14, 18], mira: [0, 9, -5] }, { pos: [-11, 20, 28], mira: [0, 10, -4] }), kV: 1.45 }),
  sonidos: (d) => cada(d, 0.03, 0.9, 12, "colocar", 0.14),
  Capa: ({ dur }) => <Titular texto="EN PENDIENTE" desde={Math.round(dur * 0.25)} resalta="EN PENDIENTE" />,
};

// ---------------------------------------------------------------- 14. Paso seis: los detalles.
export const Detalles: Animacion = {
  plano: (f, d) => {
    const bp: V3 = [1.2, 0, 11.5];
    return { ...viaje(f, d, { pos: [0, 6.5, 32], mira: [0, 7, -4] }, { pos: [0, 7, 28.5], mira: [0, 7.2, -4] }), kV: 1.5, brote: brote(bp, 0.1, POSE.saludar(f)) };
  },
  Capa: () => <Paso n={6} palabra="DETALLES" desde={0} />,
};

// ---------------------------------------------------------------- 15. Un balcón, una chimenea, faroles en la entrada y un camino con setos.
const CORTES: { a: number; desde: { pos: V3; mira: V3 }; hasta: { pos: V3; mira: V3 }; texto: string }[] = [
  { a: 0, desde: { pos: [3, 6.6, 15], mira: [0, 4.9, 2.5] }, hasta: { pos: [2.2, 6.3, 13], mira: [0, 4.9, 2.5] }, texto: "BALCÓN" },
  { a: 0.25, desde: { pos: [21, 18.5, -1.5], mira: [7, 17.5, -10] }, hasta: { pos: [19.5, 19, -3], mira: [7, 18, -10] }, texto: "CHIMENEA" },
  { a: 0.5, desde: { pos: [5.5, 2.4, 12.5], mira: [0, 1.7, 7.5] }, hasta: { pos: [4.6, 2.2, 11.4], mira: [0, 1.7, 7.5] }, texto: "FAROLES" },
  { a: 0.75, desde: { pos: [0, 7, 29], mira: [0, 0.5, 9] }, hasta: { pos: [0, 6, 26.5], mira: [0, 0.8, 9] }, texto: "CAMINO + SETOS" },
];
export const DetallesLista: Animacion = {
  plano: (f, d) => {
    const x = f / d;
    const i = x >= 0.75 ? 3 : x >= 0.5 ? 2 : x >= 0.25 ? 1 : 0;
    const c = CORTES[i];
    return { ...viaje(f, d, c.desde, c.hasta, c.a, c.a + 0.25), fov: 46, kV: 1.35 };
  },
  sonidos: (d) => [...cada(d, 0.03, 0.17, 7, "colocar", 0.2), ...cada(d, 0.28, 0.38, 6, "colocar", 0.2), ...cada(d, 0.53, 0.63, 6, "colocar", 0.22), ...cada(d, 0.77, 0.95, 7, "colocar", 0.18)],
  Capa: ({ dur }) => (
    <>
      {CORTES.map((c) => (
        <Titular key={c.texto} texto={c.texto} desde={Math.round(dur * c.a) + 3} hasta={Math.round(dur * (c.a + 0.25)) - 9} escala={0.85}
          resalta={c.texto === "CAMINO + SETOS" ? "+ SETOS" : undefined} />
      ))}
    </>
  ),
};

// ---------------------------------------------------------------- 16. Ese es el secreto: profundidad y contraste.
export const Secreto: Animacion = {
  plano: (f, d) => {
    const bp: V3 = [2.4, 0, 10.5];
    const c = viaje(f, d, { pos: [5, 3.5, 17], mira: [1, 4, 2] }, { pos: [21, 21, 40], mira: [0, 8, -4] });
    return { ...c, kV: 1.4, brote: brote(bp, mirarA(bp, c.pos), POSE.pulgar(f, easeIO(tramo(f, d, 0.05, 0.2))), { pulgar: true }) };
  },
  Capa: ({ dur }) => <Titular texto={"PROFUNDIDAD\n+ CONTRASTE"} desde={Math.round(dur * 0.3)} resalta="+ CONTRASTE" escala={0.95} />,
};

// ---------------------------------------------------------------- 17. Truco de luz de noche… y casi nadie lo usa.
export const NochePelicula: Animacion = {
  plano: (f, d) => {
    const bp: V3 = [0, 0, 15.5];
    if (f / d < 0.6) {
      return {
        ...viaje(f, d, { pos: [0, 6.5, 37], mira: [0, 7, -4] }, { pos: [0, 6, 28.5], mira: [0, 7.2, -4] }, 0, 0.6), kV: 1.45,
        brote: brote(bp, Math.PI, POSE.farol(f), { farol: true }),
      };
    }
    const k = easeIO(tramo(f, d, 0.62, 0.74));
    return {
      ...viaje(f, d, { pos: [1.3, 2.1, 20], mira: [0, 1.9, 15.5] }, { pos: [0.9, 2.0, 19.2], mira: [0, 1.9, 15.5] }, 0.6, 1), fov: 38, kV: 1.15,
      brote: brote(bp, 0.08, POSE.silencio(k), { farol: true, calla: k > 0.5 }),
    };
  },
};

// ---------------------------------------------------------------- 18. Te lo enseño en la parte dos.
export const ParteDos: Animacion = {
  plano: (f, d) => ({
    ...viaje(f, d, { pos: [-6, 9, 37], mira: [0, 8, -4] }, { pos: [-3.5, 8.5, 33], mira: [0, 8, -4] }), kV: 1.45,
    negro: clamp((f - (d - 14)) / 12),
  }),
  Capa: () => <Titular texto="PARTE 2" desde={4} escala={1.5} resalta="PARTE 2" />,
};

export const ANIMACIONES: Record<string, Animacion> = {
  CasaCaja, MismoError, PlanoUnMaterial, SeisPasos, OlvidaCuadrado, PlantaEnU, Cimientos, MezclaMateriales, PilaresParedes,
  Profundidad, VentanasVoladizo, TejadoPlano, TejadoPendiente, Detalles, DetallesLista, Secreto, NochePelicula, ParteDos,
};
