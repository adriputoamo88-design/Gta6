// Una animación por escena del guion. Cada una define:
//  - plano(f, dur): qué ve la cámara en el fotograma f de la escena (la obra en su etapa, Pico, los monstruos, la luz…);
//  - Capa: los textos y gráficos 2D que van encima (pocos: una palabra clave o un dato por escena);
//  - sonidos: efectos sincronizados.
// El nombre de cada export debe coincidir con "animacion" en data/guion.json y estar en data/animaciones.json.
// Los fotogramas clave salen de las pausas de la voz (ver NOTAS.md). Cada «Pero…» lleva el titular en rojo y cada
// «Entonces…», en verde.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Check, Contador, Cruz, Etiqueta, Impacto, Medida, Noches, Ondas, Resistencia, Senal, Titular, clamp, easeIO, mezclaV } from "./componentes";
import { COLORES } from "./estilo";
import { ANTORCHAS_CASTILLO, ANTORCHAS_CUEVA, ANTORCHA_CASA, CORTE_X, CUEVA, ETAPA, EXPLOSION, QUEMA, type Luz } from "./mundo/mapa";
import type { Emisor, EstadoArana, EstadoCreeper, EstadoEnder, EstadoPhantom, EstadoPico, EstadoZombi, Plano, Pose, V3 } from "./mundo/tipos";

export type Escena = { id: string; texto: string; animacion: string };
export type CapaProps = { dur: number; escena: Escena; plano: (f: number) => Plano };
export type Efecto = "picar" | "romper" | "pop" | "golpe" | "dano" | "susto" | "paso" | "puf" | "acierto" | "error" | "brillo" | "temblor" | "viento"
  | "trueno" | "fuego" | "explosion" | "siseo" | "clic" | "metal" | "crac" | "aleteo" | "chillido" | "grunido" | "tele" | "arana" | "dormir" | "fanfarria" | "lluvia";
export type Sonido = { f: number; efecto: Efecto; volumen: number };
export type Animacion = { plano: (f: number, dur: number) => Plano; Capa?: React.FC<CapaProps>; sonidos?: (dur: number) => Sonido[] };

// ---------------------------------------------------------------- ayudas
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mirarA = (desde: V3, hacia: V3) => Math.atan2(hacia[0] - desde[0], hacia[2] - desde[2]);
const en = (frames: number[], efecto: Efecto, volumen: number): Sonido[] => frames.map((f) => ({ f: Math.max(0, Math.round(f)), efecto, volumen }));
const arriba = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
/** Sacudida de cámara (k = intensidad). */
const sacude = (p: V3, f: number, k: number): V3 => [p[0] + k * 0.08 * Math.sin(f * 2.7), p[1] + k * 0.06 * Math.cos(f * 3.3), p[2] + k * 0.08 * Math.sin(f * 2.1 + 1)];
/** Cámara en mano: un vaivén suave. */
const mano = (p: V3, f: number, k = 1): V3 => [p[0] + k * 0.035 * Math.sin(f * 0.07), p[1] + k * 0.03 * Math.sin(f * 0.09 + 1), p[2] + k * 0.035 * Math.cos(f * 0.06)];
/** Sube de 0 a 1 en `dura` fotogramas a partir de f0. */
const sube = (f: number, f0: number, dura: number) => easeIO(clamp((f - f0) / dura));
/** Pulso de 1 → 0 en `dura` fotogramas a partir de f0. */
const pulso = (f: number, f0: number, dura: number) => (f >= f0 ? Math.max(0, 1 - (f - f0) / dura) : 0);
/** Interpola por fotogramas clave [[f, valor], …]. */
const claves = (f: number, k: [number, number][]) => {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (f <= k[i][0]) return lerp(k[i - 1][1], k[i][1], easeIO((f - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
};
/** Interpola posiciones por fotogramas clave. */
const clavesV = (f: number, k: [number, V3][]): V3 => [0, 1, 2].map((i) => claves(f, k.map(([t, v]) => [t, v[i]]))) as V3;
/** Avanza por un camino de puntos a velocidad constante (t de 0 a 1). */
const camino = (pts: V3[], t: number): V3 => {
  const tramos = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[2] - pts[i][2]));
  const total = tramos.reduce((a, b) => a + b, 0);
  let d = clamp(t) * total;
  for (let i = 0; i < tramos.length; i++) {
    if (d <= tramos[i] || i === tramos.length - 1) return mezclaV(pts[i], pts[i + 1], tramos[i] ? Math.min(1, d / tramos[i]) : 1);
    d -= tramos[i];
  }
  return pts[pts.length - 1];
};
const ROJO = "#FF5A5F";

// ---------------------------------------------------------------- partículas
const fragmentos = (pos: V3, edad: number, semilla = 1, color = "#86603C", n = 18, fuerza = 1): Emisor => ({ tipo: "fragmentos", pos, edad, n, color, semilla, fuerza });
const puf = (pos: V3, edad: number, semilla = 2, n = 30): Emisor => ({ tipo: "puf", pos, edad, n, fuerza: 1, semilla });
const polvo = (pos: V3, edad: number, semilla = 3, n = 14, radio = 0.5, color = "#A7A3A0"): Emisor => ({ tipo: "polvo", pos, edad, n, radio, fuerza: 1, semilla, color });
const golpe = (pos: V3, edad: number, semilla = 4): Emisor => ({ tipo: "golpe", pos, edad, n: 16, fuerza: 1, semilla });
const chispas = (pos: V3, edad: number, semilla = 5, n = 24): Emisor => ({ tipo: "chispas", pos, edad, n, fuerza: 1, semilla });
const motas = (pos: V3, f: number, semilla = 6, radio = 6, color = "#FFD9A0", n = 36): Emisor => ({ tipo: "motas", pos, edad: f, n, radio, alto: 2.2, color, semilla });
const destellos = (pos: V3, edad: number, semilla = 9, color = "#FFF4C8", n = 12, radio = 0.6): Emisor => ({ tipo: "destellos", pos, edad, n, radio, color, semilla });
const humo = (pos: V3, f: number, semilla = 10, n = 8, color = "#3A3A44", radio = 0.6): Emisor => ({ tipo: "humo", pos, edad: f, n, radio, fuerza: 0.5, alto: 1.4, semilla, color });
const llamas = (pos: V3, f: number, semilla = 11, n = 10, radio = 0.4, alto = 1.2, fuerza = 0.8): Emisor => ({ tipo: "llamas", pos, edad: f, n, radio, alto, fuerza, semilla });
const llamita = (pos: V3, f: number, i: number): Emisor => ({ tipo: "llamas", pos, edad: f, n: 5, radio: 0.05, alto: 0.55, fuerza: 0.35, semilla: 40 + i });
const portal = (pos: V3, edad: number, semilla = 12): Emisor => ({ tipo: "destellos", pos, edad, n: 26, radio: 0.9, color: "#C77DFF", semilla });

// ---------------------------------------------------------------- luz
const luzAntorcha = (p: V3, k = 1, radio = 8.5): Luz => ({ pos: p, color: [1.0, 0.7, 0.36], radio: Math.max(0.01, radio * k), fuerza: 1.15 * Math.min(1, k * 1.5), parpadeo: 0.07 });
/** Antorchas de la cueva encendidas (k: cuánto alumbran). */
const cuevaLuz = (f: number, k = 1): Pick<Plano, "luces" | "particulas"> => ({
  luces: ANTORCHAS_CUEVA.map((p) => luzAntorcha(p, k)),
  particulas: k > 0 ? ANTORCHAS_CUEVA.map((p, i) => llamita(p, f, i)) : [],
});
const luzLava: Luz[] = [{ pos: [5.5, 0.2, 0.5], color: [1.0, 0.45, 0.12], radio: 7, fuerza: 1.0, parpadeo: 0.1 }];

// ---------------------------------------------------------------- planos base
const DIA = 0.42;
/** Zonas de cueva (solo la luz de la cueva y de las antorchas). */
const ZONA_HOYO: Plano["zonaCueva"] = [-1, -4, -1, 1, -2, 0];
const ZONA_CUEVA: Plano["zonaCueva"] = [-3, -4, -3, 3, -2, 0];
const ZONA_TODO: Plano["zonaCueva"] = [-3, -4, -3, 33, -2, 0];
const base = (etapa: number, p: Omit<Plano, "etapa"> & { etapa?: number }): Plano => ({ hora: DIA, kV: 1.55, etapa, ...p });

// ---------------------------------------------------------------- Pico
const POSE = {
  reposo: (f: number): Pose => ({ brazoD: [0.12 + Math.sin(f / 14) * 0.05, 0.08], brazoI: [-Math.sin(f / 14) * 0.06, 0.08], cabeza: [Math.sin(f / 30) * 0.05, 0] }),
  andar: (f: number, k = 1): Pose => {
    const s = Math.sin(f * 0.45) * k;
    return { piernaD: s * 0.7, piernaI: -s * 0.7, brazoI: [-s * 0.5, 0.08], brazoD: [s * 0.5, 0.08], salto: Math.abs(Math.cos(f * 0.45)) * 0.04 * k };
  },
  /** Pica: el golpe da en f = golpe + k·periodo. bajo: 0..1 (el bloque está a los pies: se agacha). */
  picar: (f: number, golpe: number, periodo = 14, bajo = 0): Pose => {
    const q = ((((f - golpe) / periodo) % 1) + 1) % 1;
    const abajo = 1.4 - 0.7 * bajo, alto = 2.7;
    const a = q < 0.22 ? lerp(abajo, abajo + 0.25, easeIO(q / 0.22)) : q < 0.8 ? lerp(abajo + 0.25, alto, easeIO((q - 0.22) / 0.58)) : lerp(alto, abajo, ((q - 0.8) / 0.2) ** 2);
    return { brazoD: [a, 0.1], brazoI: [0.4, 0.12], cabeza: [-0.1 - 0.45 * bajo, 0], agacha: 0.1 + 0.6 * bajo, inclina: q > 0.85 || q < 0.08 ? 0.05 : 0 };
  },
  /** Pone un bloque: el brazo sale hacia delante en f = golpe + k·periodo. alto: a qué altura (0 = al frente, 1 = encima de la cabeza). */
  colocar: (f: number, golpe: number, periodo = 12, alto = 0): Pose => {
    const q = ((((f - golpe) / periodo) % 1) + 1) % 1;
    const b = q < 0.25 ? lerp(0.9, 1.6, easeIO(q / 0.25)) : lerp(1.6, 0.9, easeIO((q - 0.25) / 0.75));
    return { brazoD: [b + 1.1 * alto, 0.1], brazoI: [0.25, 0.1], cabeza: [0.15 + 0.7 * alto, 0], inclina: q < 0.25 ? 0.06 : 0 };
  },
  /** Mira hacia arriba (k 0..1). */
  mirarArriba: (f: number, k: number): Pose => ({ brazoD: [0.1, 0.12], brazoI: [0.1, 0.12], cabeza: [0.85 * k + 0.03 * Math.sin(f / 9), 0.15 * Math.sin(f / 23) * k], inclina: -0.05 * k }),
  susto: (f: number, k: number): Pose => ({ brazoD: [1.25 * k + 0.1, 0.32 * k + 0.08], brazoI: [1.25 * k + 0.1, 0.32 * k + 0.08], cabeza: [0.1 * k, 0.1 * Math.sin(f / 2.5) * k], salto: 0.14 * k * Math.max(0, Math.sin(Math.min(1, k) * Math.PI)), inclina: -0.08 * k }),
  hombros: (f: number, k: number): Pose => ({ brazoD: [0.5 * k, 0.75 * k + 0.08], brazoI: [0.5 * k, 0.75 * k + 0.08], cabeza: [0.05, 0.25 * k * Math.sin(f / 6)], salto: 0.04 * k }),
  /** Tajo con el pico: p 0..1. */
  tajo: (f: number, p: number): Pose => {
    const q = clamp(p);
    const ax = q < 0.45 ? lerp(0.5, 2.6, easeIO(q / 0.45)) : q < 0.65 ? lerp(2.6, 0.9, (q - 0.45) / 0.2) : lerp(0.9, 0.5, easeIO((q - 0.65) / 0.35));
    return { brazoD: [ax, 0.12], brazoI: [0.5, 0.2], cabeza: [-0.1, 0], inclina: q > 0.45 && q < 0.7 ? 0.14 : 0.02, piernaD: 0.25, piernaI: -0.15, agacha: 0.12 };
  },
  /** Empuja la puerta con la mano (k 0..1, con golpecitos). */
  empujar: (f: number, k: number): Pose => ({ brazoD: [1.45 * k + 0.08 * Math.max(0, Math.sin(f * 0.8)) * k, 0.05], brazoI: [1.3 * k, 0.05], cabeza: [-0.05, 0], inclina: 0.08 * k }),
  pulsar: (f: number, k: number): Pose => ({ brazoD: [lerp(0.2, 1.35, k), -0.15 * k], brazoI: [0.15, 0.1], cabeza: [-0.12 * k, -0.25 * k], inclina: 0.05 * k }),
  saludar: (f: number): Pose => ({ brazoD: [0.3, 2.55 + 0.35 * Math.sin(f / 3.5)], brazoI: [0.45, 0.1], cabeza: [0.05, 0], salto: 0.04 * Math.abs(Math.sin(f / 7)) }),
  bostezo: (f: number, k: number): Pose => ({ brazoD: [2.6 * k, 0.5 * k], brazoI: [2.6 * k, 0.5 * k], cabeza: [0.35 * k, 0], inclina: -0.1 * k }),
  celebrar: (f: number): Pose => ({ brazoD: [2.7, 0.4 + 0.15 * Math.sin(f / 3)], brazoI: [2.7, 0.4 + 0.15 * Math.sin(f / 3 + 1)], cabeza: [0.2, 0], salto: 0.18 * Math.abs(Math.sin(f / 5)) }),
};
const pico = (pos: V3, giro: number, pose: Pose, extra: Partial<EstadoPico> = {}): EstadoPico => ({ pos, giro, pose, mano: "pico", calla: true, ...extra });
const mezclaPose = (a: Pose, b: Pose, t: number): Pose => {
  const k = clamp(t);
  const n = (x?: number, y?: number) => lerp(x ?? 0, y ?? 0, k);
  const v = (x?: [number, number], y?: [number, number]): [number, number] => [n(x?.[0], y?.[0]), n(x?.[1] ?? 0.08, y?.[1] ?? 0.08)];
  return { brazoD: v(a.brazoD, b.brazoD), brazoI: v(a.brazoI, b.brazoI), piernaD: n(a.piernaD, b.piernaD), piernaI: n(a.piernaI, b.piernaI),
    cabeza: v(a.cabeza ?? [0, 0], b.cabeza ?? [0, 0]), salto: n(a.salto, b.salto), inclina: n(a.inclina, b.inclina), agacha: n(a.agacha, b.agacha) };
};

// ---------------------------------------------------------------- monstruos
const zombi = (pos: V3, giro: number, f: number, extra: Partial<EstadoZombi> = {}, andando = 0): EstadoZombi => {
  const s = Math.sin(f * 0.32) * andando;
  return { pos, giro, pose: { brazoD: [1.5 + 0.06 * Math.sin(f / 7), 0.05], brazoI: [1.5 + 0.06 * Math.sin(f / 7 + 1), -0.05], piernaD: s * 0.6, piernaI: -s * 0.6, cabeza: [0.05, 0.08 * Math.sin(f / 19)] }, ojos: 0.5, zombi: 1, ...extra };
};
/** Zombi golpeando algo que tiene delante (los brazos suben y bajan). */
const zombiGolpea = (pos: V3, giro: number, f: number, periodo = 12, extra: Partial<EstadoZombi> = {}): EstadoZombi => {
  const q = ((f / periodo) % 1 + 1) % 1;
  const a = q < 0.6 ? lerp(1.4, 2.3, easeIO(q / 0.6)) : lerp(2.3, 1.2, (q - 0.6) / 0.4);
  return { pos, giro, pose: { brazoD: [a, 0.05], brazoI: [a + 0.1, -0.05], cabeza: [-0.05, 0], inclina: q > 0.6 && q < 0.8 ? 0.12 : 0 }, ojos: 0.5, zombi: 1, boca: q > 0.55 && q < 0.85 ? 1 : 0, ...extra };
};
const ender = (pos: V3, giro: number, f: number, extra: Partial<EstadoEnder> = {}, andando = 0): EstadoEnder => {
  const s = Math.sin(f * 0.2) * andando;
  const lleva = extra.bloque ? 0.55 : 0.03;
  return { pos, giro, pose: { brazoD: [lleva + s * 0.3, 0.04], brazoI: [lleva - s * 0.3, 0.04], piernaD: s * 0.45, piernaI: -s * 0.45, cabeza: [0, 0.05 * Math.sin(f / 21)] }, ...extra };
};
const phantom = (pos: V3, giro: number, f: number, extra: Partial<EstadoPhantom> = {}): EstadoPhantom => ({ pos, giro, aleteo: f * 0.28, fuerzaAleteo: 1, ...extra });
/** Phantom dando vueltas alrededor de un punto. */
const enCirculo = (c: V3, r: number, f: number, vel: number, fase: number, alto: number, extra: Partial<EstadoPhantom> = {}): EstadoPhantom => {
  const a = f * vel + fase;
  const pos: V3 = [c[0] + Math.cos(a) * r, c[1] + alto + 0.5 * Math.sin(f * 0.07 + fase), c[2] + Math.sin(a) * r];
  return phantom(pos, Math.atan2(-Math.sin(a), Math.cos(a)) * (vel > 0 ? 1 : -1) + (vel > 0 ? 0 : Math.PI), f + fase * 10, { alabeo: vel > 0 ? -0.35 : 0.35, cabeceo: 0.08, ...extra });
};
const creeper = (pos: V3, giro: number, f: number, extra: Partial<EstadoCreeper> = {}): EstadoCreeper => ({ pos, giro, paso: f * 0.35, anda: 1, ...extra });
const arana = (pos: V3, giro: number, f: number, extra: Partial<EstadoArana> = {}): EstadoArana => ({ pos, giro, paso: f * 0.5, anda: 1, ...extra });

// ---------------------------------------------------------------- textos
const T: React.FC<{ texto: string; desde: number; hasta?: number; resalta?: string; color?: string }> = (p) => <Titular {...p} />;
const Pero: React.FC<{ texto: string; desde: number; hasta?: number; resalta?: string }> = (p) => <Titular {...p} color={ROJO} />;
const Entonces: React.FC<{ texto: string; desde: number; hasta?: number; resalta?: string }> = (p) => <Titular {...p} color={COLORES.principal} />;
const usePlano = (plano: (f: number) => Plano) => { const f = useCurrentFrame(); return { f, p: plano(f) }; };

// ================================================================= 1 · «Si cavas tres bloques hacia abajo y tapas el hueco de arriba, ya tienes una base en Minecraft.»
const GOLPES_HOYO = [10, 30, 50];
export const HoyoTresBloques: Animacion = {
  plano: (f) => {
    const rotos = GOLPES_HOYO.filter((g) => f >= g).length;
    const tapa = f >= 112;
    const obra = tapa ? 0.95 : [0, 0.1, 0.4, 0.65][rotos];
    const y = -(sube(f, 11, 6) + sube(f, 31, 6) + sube(f, 51, 6));
    const cavando = f < 57;
    const pose = cavando ? POSE.picar(f, GOLPES_HOYO[0], 20, 1)
      : f < 74 ? mezclaPose(POSE.reposo(f), POSE.mirarArriba(f, 1), sube(f, 58, 12))
      : f < 120 ? POSE.colocar(f, 108, 40, 1) : mezclaPose(POSE.mirarArriba(f, 1), POSE.reposo(f), sube(f, 120, 14));
    const part: Emisor[] = [];
    GOLPES_HOYO.forEach((g, i) => { if (f >= g && f < g + 30) part.push(fragmentos([0, -i - 0.5, 0.3], f - g, 20 + i, i === 0 ? "#5FB24A" : "#86603C", 20)); });
    if (f >= 112 && f < 140) part.push(fragmentos([0, -0.5, 0.3], f - 112, 30, "#86603C", 10, 0.5));
    const cam = clavesV(f, [[0, [2.6, 1.3, 6.6]], [56, [2.3, -0.7, 6.2]], [128, [2.2, -0.9, 6.0]], [180, [3.8, -0.4, 12.5]]]);
    const mira = clavesV(f, [[0, [0, -0.2, 0]], [56, [0, -1.9, 0]], [128, [0, -1.8, 0]], [180, [0, -1.6, 0]]]);
    return base(ETAPA.hoyo, {
      obra, corte: 0, zonaCueva: f >= 112 ? ZONA_HOYO : undefined, pos: mano(cam, f), mira, fov: 48, kV: 1.45,
      pico: pico([0, y, 0], 0.35, pose, { mano: cavando ? "pico" : f < 112 ? "bloque" : null, bloqueMano: "tierra", lampara: f >= 112, cara: f >= 124 ? "contento" : "normal" }),
      particulas: part,
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        {GOLPES_HOYO.map((g, i) => <Etiqueta key={i} plano={p} en={[1.25, -i - 0.1, 0.6]} texto={`${i + 1}`} p={f >= g && f < 92 ? clamp((f - g) / 6) : 0} color={COLORES.acento} tam={78} />)}
        <T texto="TU PRIMERA BASE" resalta="BASE" desde={134} color={COLORES.principal} />
        <Check plano={p} en={[1.35, -2.2, 0.6]} tam={110} p={clamp((f - 140) / 12)} />
      </>
    );
  },
  sonidos: () => [...en(GOLPES_HOYO, "picar", 0.7), ...en(GOLPES_HOYO.map((g) => g + 1), "romper", 0.6), ...en([112], "pop", 0.8), ...en([140], "acierto", 0.5)],
};

// ================================================================= 2 · «Pero es un hoyo de un bloque y no cabe nada.»
export const NoCabeNada: Animacion = {
  plano: (f) => {
    const choca = f > 22 && f < 70;
    const giro = 0.35 + (choca ? 0.9 * Math.sin((f - 22) * 0.22) : 0);
    const pose = choca ? POSE.hombros(f, 0.6 + 0.4 * Math.abs(Math.sin(f * 0.22))) : POSE.reposo(f);
    const choque = choca && Math.abs(Math.sin((f - 22) * 0.22)) > 0.92;
    return base(ETAPA.hoyo, {
      corte: 0, zonaCueva: ZONA_HOYO, pos: mano(mezclaV([2.0, -1.0, 5.4], [1.4, -1.5, 4.1], easeIO(f / 86)), f), mira: [0, -1.9, 0], fov: 46, kV: 1.4,
      pico: pico([0, -3, 0], giro, pose, { mano: "bloque", bloqueMano: "cama", lampara: true, cara: "cansado" }),
      particulas: choque ? [polvo([0.4, -2.2, 0.2], 4, Math.floor(f), 6, 0.2, "#86603C")] : [],
      peligro: 0.25,
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <Etiqueta plano={p} en={[1.35, -1.8, 0.6]} texto="1 × 1" p={clamp((f - 8) / 8)} color={ROJO} tam={74} />
        <Pero texto="NO CABE NADA" resalta="NADA" desde={36} />
      </>
    );
  },
  sonidos: () => [...en([28, 43, 57], "golpe", 0.45), ...en([40], "error", 0.45)],
};

// ================================================================= 3 · «Entonces cavas hacia los lados y la agrandas.»
const ordenCueva = (x: number, y: number, z: number) => Math.min(0.97, (Math.hypot(x, z) + (y === CUEVA.y1 ? 0.15 : 0)) / 3.1);
const CELDAS_CUEVA: V3[] = (() => {
  const l: V3[] = [];
  for (let x = CUEVA.x0; x <= CUEVA.x1; x++) for (let z = CUEVA.z0; z <= 0; z++) for (let y = CUEVA.y0; y <= CUEVA.y1; y++) if (x !== 0 || z !== 0) l.push([x, y, z]);
  return l;
})();
export const LaAgrandas: Animacion = {
  plano: (f) => {
    const F0 = 6, F1 = 70;
    const obra = clamp((f - F0) / (F1 - F0));
    const part: Emisor[] = [];
    let ultimo: V3 = [1, -3, 0];
    for (const c of CELDAS_CUEVA) {
      const fb = F0 + ordenCueva(c[0], c[1], c[2]) * (F1 - F0);
      if (f >= fb && f < fb + 22) { part.push(fragmentos([c[0], c[1] + 0.5, c[2] + 0.3], f - fb, c[0] * 7 + c[1] * 3 + c[2], "#86603C", 8, 0.7)); ultimo = c; }
    }
    const giro = f < F1 ? mirarA([0, 0, 0], [ultimo[0], 0, ultimo[2] + 0.001]) : 0.4;
    return base(ETAPA.cueva, {
      obra: f < F1 ? obra : undefined, corte: 0, zonaCueva: ZONA_CUEVA, pos: mano([0.6, -1.3, 9.2], f), mira: [0, -2.2, -0.6], fov: 48, kV: 1.5,
      pico: pico([0, -3, 0], giro, f < F1 ? POSE.picar(f, F0 + 4, 9) : POSE.reposo(f), { lampara: true, cara: f > F1 ? "contento" : "normal" }),
      particulas: part,
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <Etiqueta plano={p} en={[0, -0.6, 0.6]} texto="5 × 5" p={clamp((f - 58) / 8)} color={COLORES.principal} tam={80} />
        <Check plano={p} en={[2.2, -2.4, 0.6]} tam={96} p={clamp((f - 62) / 10)} />
      </>
    );
  },
  sonidos: () => [...en([10, 19, 28, 37, 46, 55, 64], "picar", 0.5), ...en([14, 32, 50, 68], "romper", 0.4), ...en([62], "acierto", 0.45)],
};

// ================================================================= 4 · «Pero mientras te vas a minar lejos, tu cueva se queda a oscuras.»
/** Progreso del túnel cuando Pico está en x (va abriendo el túnel delante de él). */
const obraTunel = (x: number) => clamp((x - 3 + 1.6) / 30);
const minero = (x: number, f: number, extra: Partial<EstadoPico> = {}) => {
  const p = POSE.picar(f, 0, 12);
  const a = POSE.andar(f, 0.8);
  return pico([x, -3, 0], Math.PI / 2, { ...p, piernaD: a.piernaD, piernaI: a.piernaI }, { lampara: true, ...extra });
};
export const CuevaOscura: Animacion = {
  plano: (f) => {
    const x = lerp(0.4, 15, easeIO(clamp(f / 120)) * 0.7 + clamp(f / 120) * 0.3);
    const vuelve = sube(f, 62, 40);
    const camX = lerp(x + 1.2, 0.2, vuelve);
    return base(ETAPA.tunel, {
      obra: obraTunel(x), corte: 0, zonaCueva: ZONA_TODO,
      pos: mano([camX + 0.5, -1.4, lerp(8.5, 9.5, vuelve)], f), mira: [camX, -2.3, -0.3], fov: 48, kV: 1.5,
      pico: minero(x, f),
      peligro: 0.35 * vuelve,
    });
  },
  Capa: () => <Pero texto="A OSCURAS" resalta="OSCURAS" desde={74} />,
  sonidos: () => en([12, 36, 60, 84, 108], "picar", 0.3),
};

// ================================================================= 5 · «Y desde la versión 1.18 los monstruos aparecen en cualquier bloque con luz cero que esté a más de 24 bloques de ti, aunque sea dentro de tu propia cueva.»
export const LuzCero: Animacion = {
  plano: (f) => {
    const x = Math.min(28.4, lerp(15, 28.4, clamp(f / 140)));
    const pica = x >= 28.4;
    const cam = clavesV(f, [[0, [15, -0.6, 31]], [62, [15, -0.6, 31]], [80, [0.8, -1.3, 9.2]], [158, [0.8, -1.3, 9.2]], [176, [15.5, -0.6, 30]], [240, [15.5, -0.6, 30]], [256, [0.4, -1.6, 7.4]], [303, [0.2, -1.8, 6.6]]]);
    const mira = clavesV(f, [[0, [15, -2.3, 0]], [62, [15, -2.3, 0]], [80, [0, -2.4, -0.6]], [158, [0, -2.4, -0.6]], [176, [15.5, -2.3, 0]], [240, [15.5, -2.3, 0]], [256, [-0.4, -2.1, -0.2]], [303, [-0.6, -2.0, -0.2]]]);
    const nace = clamp((f - 252) / 22);
    const part: Emisor[] = [];
    if (f >= 80 && f < 245) part.push(motas([0, -2.2, -1], f, 66, 2.2, "#FF4A4A", 24));
    if (f >= 246 && f < 300) part.push(humo([-1, -2.6, 0], f, 67, 10, "#1A1A22", 0.5));
    return base(ETAPA.tunel, {
      obra: obraTunel(x), corte: 0, zonaCueva: ZONA_TODO, pos: mano(cam, f), mira, fov: 48, kV: 1.5,
      pico: pica ? pico([28.4, -3, 0], Math.PI / 2, POSE.picar(f, 0, 14), { lampara: true }) : minero(x, f),
      zombis: nace > 0 ? [zombi([-1, -3, 0], Math.PI / 2, f, { aparece: nace, ojos: 0.9 * nace })] : [],
      particulas: part,
      peligro: f > 80 && f < 160 ? 0.35 : f > 246 ? 0.5 * nace : 0,
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <T texto="DESDE LA 1.18" resalta="1.18" desde={4} hasta={60} />
        <Etiqueta plano={p} en={[0, -1.4, 0.6]} texto="LUZ 0" p={f >= 92 && f < 168 ? clamp((f - 92) / 8) : 0} color={ROJO} tam={86} />
        <Medida plano={p} a={[27.6, -0.9, 0.6]} b={[3.2, -0.9, 0.6]} p={f >= 178 && f < 246 ? clamp((f - 178) / 30) : 0} texto="+24 BLOQUES" color={COLORES.acento} />
        <Pero texto="EN TU CUEVA" resalta="CUEVA" desde={258} />
      </>
    );
  },
  sonidos: () => [...en([20, 48, 76, 104, 132, 160, 188, 216], "picar", 0.25), ...en([92], "brillo", 0.35), ...en([250], "puf", 0.5), ...en([262], "grunido", 0.6)],
};

// ================================================================= 6 · «Vuelves y hay un zombie esperándote.»
export const ZombieEsperando: Animacion = {
  plano: (f) => {
    const x = lerp(9, 2.6, easeIO(clamp(f / 38)));
    const andando = f < 38;
    const s = clamp((f - 40) / 10);
    const pose = andando ? POSE.andar(f) : POSE.susto(f, s > 0 ? Math.min(1, s * 1.5) * (f < 75 ? 1 : 0.6) : 0);
    return base(ETAPA.tunel, {
      corte: 0, zonaCueva: ZONA_TODO,
      pos: mano(mezclaV([x + 0.3, -1.6, 6.8], [1.2, -1.7, 6.4], sube(f, 30, 20)), f), mira: mezclaV([x - 1.6, -2.2, 0], [0.6, -2.0, 0], sube(f, 30, 20)), fov: 48, kV: 1.45,
      temblor: 0.15 * pulso(f, 42, 12),
      pico: pico([x, -3, 0], -Math.PI / 2, pose, { lampara: true, cara: f >= 40 ? "susto" : "normal" }),
      zombis: [zombi([lerp(-1, -0.4, sube(f, 46, 30)), -3, 0], Math.PI / 2, f, { ojos: 0.9, boca: f > 44 && f < 70 ? 1 : 0 }, f > 46 && f < 76 ? 0.8 : 0)],
      peligro: 0.45 * sube(f, 38, 8),
    });
  },
  Capa: () => <Pero texto="¡UN ZOMBI!" resalta="ZOMBI" desde={42} />,
  sonidos: () => [...en([6, 14, 22, 30], "paso", 0.35), ...en([42], "susto", 0.6), ...en([46], "grunido", 0.7)],
};

// ================================================================= 7 · «Entonces pones antorchas, dan luz 14 y donde llega su luz ningún monstruo puede aparecer.»
const F_ANTORCHA = [16, 23, 30, 37];
export const Antorchas: Animacion = {
  plano: (f) => {
    const obra = clamp((f - 14) / 30);
    // la luz de cada antorcha crece desde que aparece (en «luz 14», un poco más)
    const luces: Luz[] = ANTORCHAS_CUEVA.map((p, i) => luzAntorcha(p, sube(f, F_ANTORCHA[i], 26) * (1 + 0.15 * pulso(f, 52, 30))));
    const part: Emisor[] = ANTORCHAS_CUEVA.flatMap((p, i) => (f >= F_ANTORCHA[i] ? [llamita(p, f, i)] : []));
    if (f < 12) part.push(golpe([-0.6, -1.8, 0.3], f - 8));
    if (f >= 12 && f < 40) part.push(puf([-0.8, -2.0, 0], f - 12, 70));
    // un monstruo intenta aparecer en la luz… y no puede
    if (f >= 96 && f < 128) part.push(humo([1, -2.7, 0], f, 71, Math.max(1, Math.round(9 * (1 - (f - 96) / 32))), "#24242C", 0.4));
    const i = Math.max(0, F_ANTORCHA.filter((t) => f >= t - 6).length - 1);
    const giro = f < 14 ? -Math.PI / 2 : mirarA([0, 0, 0], [ANTORCHAS_CUEVA[i][0], 0, ANTORCHAS_CUEVA[i][2]]);
    return base(ETAPA.antorchas, {
      obra: f < 44 ? obra : undefined, corte: 0, zonaCueva: ZONA_CUEVA, luces, particulas: part,
      pos: mano([lerp(-1.2, 1.4, easeIO(f / 178)), -1.3, 9.0], f), mira: [0, -2.3, -0.7], fov: 48, kV: 1.5,
      pico: pico([0, -3, 0], giro, f < 12 ? POSE.tajo(f, f / 12) : f < 44 ? POSE.colocar(f, F_ANTORCHA[0], 7, 0.4) : POSE.reposo(f),
        { lampara: true, mano: f < 12 ? "pico" : f < 44 ? "bloque" : null, bloqueMano: "antorcha", cara: f > 50 ? "contento" : "normal" }),
      zombis: f < 12 ? [zombi([-0.9, -3, 0], Math.PI / 2, f, { dano: pulso(f, 8, 6), ojos: 0.9 })] : [],
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <Etiqueta plano={p} en={[-1, -0.9, -1.6]} texto="LUZ 14" p={clamp((f - 52) / 8)} color={COLORES.acento} tam={84} />
        <Cruz plano={p} en={[1, -2.0, 0.4]} tam={120} p={clamp((f - 104) / 12)} />
        <Entonces texto="NINGÚN MONSTRUO" resalta="NINGÚN" desde={92} />
      </>
    );
  },
  sonidos: () => [...en([8], "golpe", 0.6), ...en([12], "puf", 0.6), ...en(F_ANTORCHA, "pop", 0.55), ...en([20], "fuego", 0.35), ...en([52], "brillo", 0.4), ...en([104], "error", 0.35)],
};

// ================================================================= 8 · «Te cansas de vivir bajo tierra y te haces una casita de tierra.»
export const CasitaDeTierra: Animacion = {
  plano: (f) => {
    const obra = clamp((f - 34) / 60);
    const salta = sube(f, 3, 12);
    const enObra = f >= 30;
    const p: V3 = enObra ? [2.2, 0, 6.2] : [lerp(0, 0.6, salta), lerp(-2.4, 0, salta), lerp(0, 1.2, salta)];
    const pose = enObra ? POSE.colocar(f, 34, 6, 0.1) : f < 18 ? { ...POSE.celebrar(f), salto: 0.3 * Math.sin(salta * Math.PI) } : POSE.reposo(f);
    const part: Emisor[] = [];
    if (f < 28) part.push(fragmentos([0, -0.5, 0], f, 80, "#86603C", 18, 0.9));
    const cam = clavesV(f, [[0, [3.4, 1.8, 7]], [26, [3.6, 2.2, 8]], [50, [10.5, 6.2, 14.5]], [101, [11.5, 6.6, 15.5]]]);
    const mira = clavesV(f, [[0, [0, 0.4, 0]], [26, [0.6, 0.8, 1]], [50, [0, 1.5, 0]], [101, [0, 1.6, 0]]]);
    return base(ETAPA.casaTierra, {
      obra: f < 95 ? Math.max(0.005, obra) : undefined, quitados: ["0,-1,0"], pos: mano(cam, f), mira, fov: 48, kV: 1.6, hora: 0.45,
      pico: pico(p, enObra ? Math.PI + 0.35 : 0.5, pose, { mano: enObra ? "bloque" : null, bloqueMano: "tierra", cara: "contento" }),
      particulas: part,
    });
  },
  Capa: () => <T texto="CASITA DE TIERRA" resalta="TIERRA" desde={52} color={COLORES.acento} />,
  sonidos: () => [...en([4], "romper", 0.5), ...en([40, 46, 52, 58, 64, 70, 76, 82, 88, 94], "pop", 0.4)],
};

// ================================================================= 9 · «Pero los Enderman pueden agarrar los bloques de tierra y de pasto que ven y llevárselos y te dejan un hueco en la pared.»
const HUECO: V3 = [2, 1, 3];
export const EndermanSeLaLleva: Animacion = {
  plano: (f) => {
    const llega = sube(f, 14, 46);
    const coge = f >= 92;
    const vaSe = sube(f, 112, 38);
    const pos: V3 = vaSe > 0 ? mezclaV([2.6, 0, 4.8], [5.4, 0, 9.2], vaSe) : mezclaV([4.4, 0, 7.4], [2.6, 0, 4.8], llega);
    const giro = vaSe > 0.02 ? mirarA([2.6, 0, 4.8], [5.4, 0, 9.2]) : mirarA(pos, HUECO);
    const ap = f < 5 ? 0 : f < 15 ? (f - 5) / 10 : f > 150 ? Math.max(0, 1 - (f - 150) / 9) : 1;
    const alcanza = f >= 66 && f < 96 ? sube(f, 66, 20) : 0;
    const e = ender(pos, giro, f, { aparece: ap, bloque: coge ? "tierra" : null, ojos: 1 }, (llega > 0 && llega < 1) || (vaSe > 0 && vaSe < 1) ? 1 : 0);
    if (alcanza > 0) { e.pose.brazoD = [lerp(0.03, 1.15, alcanza), 0.04]; e.pose.brazoI = [lerp(0.03, 1.15, alcanza), 0.04]; e.pose.cabeza = [-0.3 * alcanza, 0]; }
    const part: Emisor[] = [];
    if (f >= 4 && f < 40) part.push(portal(arriba(pos, 1.5), f - 4, 90));
    if (f >= 148 && f < 190) part.push(portal([5.4, 1.5, 9.2], f - 148, 91));
    if (f >= 92 && f < 120) part.push(fragmentos([2, 1.5, 3.5], f - 92, 92, "#86603C", 10, 0.5));
    const cam = clavesV(f, [[0, [7.8, 2.6, 11.2]], [100, [7.2, 2.6, 10.6]], [150, [8.5, 2.8, 12.5]], [170, [3.2, 1.8, 7.2]], [212, [2.6, 1.7, 5.9]]]);
    const mira = clavesV(f, [[0, [2.8, 1.8, 4]], [100, [2.6, 1.8, 4]], [150, [4.4, 2, 7]], [170, [2, 1.5, 3.2]], [212, [2, 1.55, 3]]]);
    return base(f < 92 ? ETAPA.casaTierra : ETAPA.hueco, {
      pos: mano(cam, f), mira, fov: 46, kV: 1.5, hora: 0.71, ender: e, particulas: part,
      pico: f >= 160 ? pico([2, 0, 2.15], 0, POSE.reposo(f), { cara: "susto", mano: null }) : undefined,
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <Pero texto="¡SE LO LLEVA!" resalta="LLEVA" desde={114} hasta={162} />
        <Senal plano={p} en={[2.4, 1.5, 3.5]} texto="HUECO" p={clamp((f - 176) / 10)} dx={220} dy={-130} color={ROJO} />
      </>
    );
  },
  sonidos: () => [...en([6], "tele", 0.5), ...en([92], "romper", 0.5), ...en([150], "tele", 0.5), ...en([176], "susto", 0.35)],
};

// ================================================================= 10 · «Entonces la haces de tablas de madera que los Enderman no pueden cargar.»
export const CasaDeMadera: Animacion = {
  plano: (f) => {
    const obra = clamp((f - 4) / 56);
    const intenta = f >= 66;
    const apE = f < 70 ? 0 : f < 80 ? (f - 70) / 10 : f > 118 ? Math.max(0, 1 - (f - 118) / 9) : 1;
    const alcanza = sube(f, 82, 14);
    const e = ender([-4.7, 0, 1], Math.PI / 2, f, { aparece: apE, ira: f > 98 ? sube(f, 98, 8) : 0, tiembla: f > 98 ? 0.6 : 0 });
    if (intenta) { e.pose.brazoD = [lerp(0.03, 1.2, alcanza), 0.04]; e.pose.brazoI = [lerp(0.03, 1.2, alcanza), 0.04]; }
    const part: Emisor[] = [];
    if (f >= 70 && f < 100) part.push(portal([-4.7, 1.5, 1], f - 70, 93));
    if (f >= 116 && f < 138) part.push(portal([-4.7, 1.5, 1], f - 116, 94));
    const cam = intenta ? mano([-10, 3.2, 7.2], f) : mano([9.8, 5.2, 13.2], f);
    const mira: V3 = intenta ? [-3.6, 1.8, 1] : [0, 1.5, 0];
    return base(ETAPA.casaMadera, {
      obra: f < 62 ? obra : undefined, pos: cam, mira, fov: 46, kV: 1.55, hora: 0.6, particulas: part,
      ender: intenta ? e : undefined,
      pico: intenta ? undefined : pico([4.6, 0, 5.4], mirarA([4.6, 0, 5.4], [0, 0, 0]), POSE.colocar(f, 4, 6, 0.2), { mano: "bloque", bloqueMano: "tablones", cara: "contento" }),
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <Entonces texto="DE MADERA" resalta="MADERA" desde={8} hasta={62} />
        <Cruz plano={p} en={[-3.4, 1.5, 1]} tam={130} p={clamp((f - 96) / 12)} />
      </>
    );
  },
  sonidos: () => [...en([8, 14, 20, 26, 32, 38, 44, 50, 56], "pop", 0.35), ...en([72], "tele", 0.45), ...en([98], "error", 0.45), ...en([118], "tele", 0.45)],
};

// ================================================================= 11 · «Pero la madera se quema.»
export const LaMaderaArde: Animacion = {
  plano: (f) => {
    const k = 0.15 + 0.35 * sube(f, 0, 40);
    return base(ETAPA.casaMadera, {
      pos: mano(mezclaV([7.4, 1.7, 4.4], [6.2, 1.5, 3.4], easeIO(f / 42)), f), mira: [3.2, 1.1, 0.8], fov: 46, kV: 1.4, hora: 0.73,
      arden: [{ en: [3, 0, 1], k }, { en: [3, 1, 1], k: k * 0.5 }],
      particulas: [llamas([3.55, 0.6, 1], f, 95, 14, 0.35, 1.3, 0.9), llamas([3.55, 1.4, 1], f, 96, 6 + Math.floor(6 * k), 0.3, 1.0, 0.7), humo([3.6, 2.2, 1], f, 97, 6, "#4A4A52")],
      luces: [{ pos: [3.8, 1, 1], color: [1, 0.5, 0.15], radio: 5, fuerza: 1, parpadeo: 0.25 }],
      peligro: 0.35,
    });
  },
  Capa: () => <Pero texto="SE QUEMA" resalta="QUEMA" desde={4} />,
  sonidos: () => en([2], "fuego", 0.55),
};

// ================================================================= 12 · «Un rayo prende fuego y la lava puede encender la madera que tiene cerca sin tocarla.»
const NOCHE_TORMENTA = { hora: 0.03, ambiente: [0.22, 0.24, 0.38] as [number, number, number] };
export const RayoYLava: Animacion = {
  plano: (f) => {
    const rayo = pulso(f, 8, 16);
    const techo = sube(f, 9, 30);
    const salto = f >= 84;
    const part: Emisor[] = [
      llamas([2, 4.05, 2], f, 100, Math.round(4 + 10 * techo), 0.5, 1.4, 0.9), llamas([2.6, 4.05, 1.3], f, 101, Math.round(8 * techo), 0.4, 1.1, 0.8),
      humo([2.2, 5, 1.8], f, 102, 8, "#3E3E46", 0.8),
    ];
    if (f >= 8 && f < 36) part.push(chispas([2.5, 4.2, 2.5], f - 8, 103, 30));
    if (f >= 74 && f < 96) part.push(chispas([4.6, 0.5, 0.8], f - 74, 104, 18));
    if (salto) part.push(llamas([3.55, 0.6, 1], f, 105, Math.round(4 + 10 * sube(f, 84, 30)), 0.35, 1.2, 0.85));
    const cam = clavesV(f, [[0, [10.5, 7.5, 13.5]], [40, [10, 7, 13]], [62, [9.8, 2.3, 5.4]], [146, [9.0, 2.1, 4.8]]]);
    const mira = clavesV(f, [[0, [0.5, 2.6, 0]], [40, [0.8, 2.6, 0.4]], [62, [4.1, 0.4, 0.7]], [146, [4.0, 0.4, 0.7]]]);
    return base(ETAPA.lava, {
      ...NOCHE_TORMENTA, pos: sacude(mano(cam, f), f, 1.5 * pulso(f, 8, 12)), mira, fov: 46, kV: 1.55,
      rayo: rayo > 0 ? { en: [2.5, 4, 2.5], k: rayo } : undefined, destello: 0.85 * pulso(f, 8, 7), colorDestello: "#DCE6FF",
      lluvia: 0.9 * (1 - sube(f, 36, 26)),
      arden: [{ en: [2, 3, 2], k: 0.4 * techo }, { en: [3, 3, 2], k: 0.3 * techo }, { en: [3, 0, 1], k: salto ? 0.35 * sube(f, 84, 30) : 0 }],
      luces: [...luzLava, { pos: [2.2, 4.6, 1.8], color: [1, 0.5, 0.15], radio: 7 * techo + 0.01, fuerza: 1, parpadeo: 0.25 },
        ...(salto ? [{ pos: [3.9, 0.8, 1] as V3, color: [1, 0.5, 0.15] as [number, number, number], radio: 4.5, fuerza: 0.9, parpadeo: 0.25 }] : [])],
      particulas: part,
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <Pero texto="¡UN RAYO!" resalta="RAYO" desde={10} hasta={50} />
        <Medida plano={p} a={[4.95, 0.25, 1.7]} b={[3.6, 0.25, 1.7]} p={clamp((f - 92) / 16)} texto="SIN TOCARLA" color={ROJO} />
      </>
    );
  },
  sonidos: () => [...en([0], "lluvia", 0.35), ...en([8], "trueno", 0.85), ...en([16], "fuego", 0.5), ...en([84], "fuego", 0.6)],
};

// ================================================================= 13 · «El fuego salta de bloque en bloque.»
export const FuegoSalta: Animacion = {
  plano: (f) => {
    const obra = 0.05 + 0.95 * clamp((f - 4) / 58);
    const arden: { en: V3; k: number }[] = [];
    const part: Emisor[] = [];
    const luces: Luz[] = [...luzLava];
    QUEMA.forEach((q, i) => {
      const k = clamp((obra - (q.orden - 0.4)) / 0.4);
      if (k <= 0) return;
      arden.push({ en: q.en, k: Math.min(0.98, k) });
      if (k < 1 && part.length < 14) part.push(llamas([q.en[0] + (q.en[0] === 3 ? 0.55 : 0), q.en[1] + (q.en[1] === 3 ? 1.05 : 0.5), q.en[2]], f, 110 + i, 9, 0.35, 1.2, 0.9));
      if (k < 1 && luces.length < 6) luces.push({ pos: [q.en[0] + 0.6, q.en[1] + 0.8, q.en[2]], color: [1, 0.48, 0.14], radio: 6, fuerza: 0.9, parpadeo: 0.3 });
    });
    part.push(humo([2, 4.6, 0.5], f, 130, 12, "#3E3E46", 1.4));
    return base(ETAPA.quema, {
      ...NOCHE_TORMENTA, obra, arden, luces, particulas: part,
      pos: mano(mezclaV([10.8, 4.6, 9.4], [9.6, 4.2, 8.2], easeIO(f / 69)), f), mira: [1.8, 1.6, 0.6], fov: 48, kV: 1.2, fovV: 58, peligro: 0.3,
    });
  },
  Capa: () => <Pero texto="¡SALTA!" resalta="SALTA" desde={6} />,
  sonidos: () => [...en([0, 30], "fuego", 0.6), ...en([20, 44], "crac", 0.35)],
};

// ================================================================= 14 · «Entonces la haces de piedra que no arde.»
export const CasaDePiedra: Animacion = {
  plano: (f) => {
    const obra = clamp((f - 4) / 46);
    return base(ETAPA.casaPiedra, {
      obra: f < 50 ? obra : undefined, hora: lerp(0.3, 0.36, f / 71),
      pos: mano([10.4, 5.4, 13], f), mira: [0.6, 1.5, 0], fov: 46, kV: 1.55,
      pico: pico([5.4, 0, 5.2], mirarA([5.4, 0, 5.2], [0, 0, 0]), f < 50 ? POSE.colocar(f, 4, 6, 0.2) : POSE.reposo(f), { mano: f < 50 ? "bloque" : null, bloqueMano: "piedra", cara: "contento" }),
      particulas: [humo([2, 4.2, 0.8], f, 131, Math.max(1, Math.round(8 * (1 - f / 71))), "#5A5A62", 1.2)],
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <Entonces texto="NO ARDE" resalta="NO ARDE" desde={14} />
        <Check plano={p} en={[3.6, 1.6, 1.5]} tam={110} p={clamp((f - 50) / 10)} />
      </>
    );
  },
  sonidos: () => [...en([8, 14, 20, 26, 32, 38, 44], "pop", 0.35), ...en([50], "acierto", 0.45)],
};

// ================================================================= 15 · «Pero la puerta sigue siendo de madera y en dificultad difícil un zombie la tumba a golpes.»
const F_PUERTA_ROTA = 150;
const GOLPES_PUERTA = [104, 116, 128, 140];
export const PuertaDeMadera: Animacion = {
  plano: (f) => {
    const noche = f >= 55;
    const zPos: V3 = mezclaV([-3.2, 0, 10.5], [0, 0, 4.15], easeIO(clamp((f - 58) / 42)));
    const rota = f >= F_PUERTA_ROTA;
    const part: Emisor[] = [];
    for (const g of GOLPES_PUERTA) if (f >= g && f < g + 16) part.push(fragmentos([0, 1.1, 3.6], f - g, g, "#5A4030", 6, 0.5), golpe([0, 1.3, 3.7], f - g, g + 1));
    if (rota && f < F_PUERTA_ROTA + 30) part.push(fragmentos([0, 0.8, 3.6], f - F_PUERTA_ROTA, 140, "#5A4030", 26, 1.2), polvo([0, 0.2, 3.7], f - F_PUERTA_ROTA, 141, 12));
    const golpea = f >= 100 && !rota;
    const z = noche ? (golpea ? zombiGolpea(zPos, Math.PI, f, 12) : zombi(rota ? mezclaV([0, 0, 4.15], [0, 0, 3.3], sube(f, F_PUERTA_ROTA + 4, 14)) : zPos, Math.PI, f, {}, f < 100 || rota ? 1 : 0)) : undefined;
    const cam: V3 = noche ? [3.6, 1.9, 9.8] : mezclaV([1.9, 1.7, 8.8], [0.9, 1.4, 6.3], easeIO(f / 55));
    return base(rota ? ETAPA.puertaRota : ETAPA.casaPiedra, {
      hora: noche ? 0.02 : 0.45, pos: sacude(mano(cam, f), f, GOLPES_PUERTA.reduce((a, g) => a + pulso(f, g, 6), 0) + 2 * pulso(f, F_PUERTA_ROTA, 10)),
      mira: noche ? [0, 1.2, 3.6] : [0, 1.1, 3.2], fov: 46, kV: 1.5,
      zombis: z ? [z] : [], particulas: part, peligro: noche ? 0.3 : 0,
      luces: noche ? [luzAntorcha(ANTORCHA_CASA, 0.6)] : undefined,
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <Etiqueta plano={p} en={[0, 2.35, 3.6]} texto="MADERA" p={f < 55 ? clamp((f - 12) / 8) : 0} color={ROJO} tam={80} />
        <Pero texto={"DIFICULTAD\nDIFÍCIL"} resalta="DIFÍCIL" desde={60} hasta={128} />
        <Impacto plano={p} en={[0, 1.2, 3.6]} p={clamp((f - F_PUERTA_ROTA) / 24)} texto="¡CRAC!" color={ROJO} />
      </>
    );
  },
  sonidos: () => [...en([62], "grunido", 0.6), ...en(GOLPES_PUERTA, "golpe", 0.7), ...en([F_PUERTA_ROTA], "crac", 0.8), ...en([F_PUERTA_ROTA + 2], "romper", 0.6)],
};

// ================================================================= 16 · «Entonces pones una puerta de hierro.»
export const PuertaDeHierro: Animacion = {
  plano: (f) => base(ETAPA.puertaHierro, {
    obra: f < 16 ? clamp((f - 2) / 14) : undefined, hora: 0.4,
    pos: mano(mezclaV([2.8, 1.8, 7.8], [2.2, 1.6, 6.9], easeIO(f / 56)), f), mira: [0, 1.2, 3.3], fov: 46, kV: 1.45,
    pico: pico([-1.5, 0, 5.1], mirarA([-1.5, 0, 5.1], [0, 0, 3]), f < 14 ? POSE.colocar(f, 8, 14) : POSE.reposo(f), { mano: f < 12 ? "bloque" : null, bloqueMano: "piedra", cara: "contento" }),
    particulas: f >= 8 ? [destellos([0, 1.2, 3.7], f - 8, 150, "#F2F6FF", 16, 0.7)] : [],
  }),
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <Etiqueta plano={p} en={[0, 2.4, 3.6]} texto="HIERRO" p={clamp((f - 12) / 8)} color={COLORES.principal} tam={84} />
        <Check plano={p} en={[1.2, 1.4, 3.7]} tam={100} p={clamp((f - 20) / 10)} />
      </>
    );
  },
  sonidos: () => [...en([9], "metal", 0.7), ...en([12], "brillo", 0.45), ...en([22], "acierto", 0.45)],
};

// ================================================================= 17 · «Ningún zombie la rompe y ni tú la abres con la mano.»
const GOLPES_HIERRO = [8, 20, 32, 44];
export const NadieLaAbre: Animacion = {
  plano: (f) => {
    const noche = f < 54;
    const part: Emisor[] = [];
    if (noche) for (const g of GOLPES_HIERRO) if (f >= g && f < g + 14) part.push(chispas([0, 1.3, 3.75], f - g, g, 14));
    return base(ETAPA.puertaHierro, {
      hora: noche ? 0.02 : 0.42, pos: mano(noche ? [3.2, 1.9, 8.4] : [2.6, 1.8, 7.6], f), mira: [0, 1.2, 3.5], fov: 46, kV: 1.45,
      zombis: noche ? [zombiGolpea([0, 0, 4.15], Math.PI, f + 4, 12)] : [],
      pico: noche ? undefined : pico([0, 0, 4.25], Math.PI, f < 96 ? POSE.empujar(f, sube(f, 58, 8)) : POSE.hombros(f, sube(f, 96, 8)), { mano: null, cara: f > 84 ? "cansado" : "normal" }),
      particulas: part, peligro: noche ? 0.2 : 0,
      luces: noche ? [luzAntorcha(ANTORCHA_CASA, 0.6)] : undefined,
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <Check plano={p} en={[1.3, 1.6, 3.7]} tam={110} p={f < 54 ? clamp((f - 30) / 10) : 0} />
        <Cruz plano={p} en={[1.3, 1.6, 3.7]} tam={110} p={clamp((f - 78) / 12)} />
        <Pero texto="NI CON LA MANO" resalta="MANO" desde={62} />
      </>
    );
  },
  sonidos: () => [...en(GOLPES_HIERRO, "metal", 0.6), ...en([30], "acierto", 0.4), ...en([62, 70], "golpe", 0.25), ...en([80], "error", 0.45)],
};

// ================================================================= 18 · «Necesitas un botón.»
export const UnBoton: Animacion = {
  plano: (f) => {
    const abierta = f >= 21;
    const entra = sube(f, 26, 14);
    const pos: V3 = entra > 0 ? mezclaV([1.1, 0, 4.9], [0, 0, 2.6], entra) : [1.1, 0, 4.9];
    const pose = f < 10 ? POSE.colocar(f, 4, 12) : f < 24 ? POSE.pulsar(f, f < 19 ? sube(f, 12, 6) : 1 - sube(f, 19, 5)) : POSE.andar(f);
    return base(ETAPA.boton, {
      obra: f < 10 ? clamp((f - 2) / 4) : undefined, tags: abierta ? ["abierta"] : [], hora: 0.42,
      pos: mano([3.3, 1.8, 7.9], f), mira: [0.4, 1.3, 3.5], fov: 44, kV: 1.45,
      pico: pico(pos, entra > 0 ? mirarA([1.1, 0, 4.9], [0, 0, 2.6]) : Math.PI, pose, { mano: f < 8 ? "bloque" : null, bloqueMano: "boton", cara: abierta ? "contento" : "normal" }),
      particulas: f >= 19 && f < 34 ? [destellos([1, 1.5, 3.7], f - 19, 160, "#FFF4C8", 8, 0.3)] : [],
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <Senal plano={p} en={[1, 1.5, 3.6]} texto="BOTÓN" p={clamp((f - 5) / 8)} dx={230} dy={-150} color={COLORES.principal} />
        <Check plano={p} en={[0, 1.3, 3.7]} tam={100} p={clamp((f - 22) / 8)} />
      </>
    );
  },
  sonidos: () => [...en([5], "pop", 0.45), ...en([19], "clic", 0.8), ...en([21], "metal", 0.45)],
};

// ================================================================= 19 · «Pero llevas tres noches sin dormir y del cielo bajan los phantoms.»
const P_FUERA: V3 = [2.6, 0, 6.2];
export const TresNoches: Animacion = {
  plano: (f) => {
    const baja = sube(f, 60, 46);
    const ph = f >= 58 ? [0, 1, 2].map((i) => enCirculo(P_FUERA, 5 + i * 0.8, f, 0.05 + i * 0.008, i * 2.1, lerp(20 + i * 3, 4.8 + i * 1.1, baja), { cabeceo: 0.5 * (1 - baja) + 0.08 })) : [];
    const cam = clavesV(f, [[0, [6.8, 2.2, 12.2]], [58, [6.4, 2.1, 11.6]], [84, [7.2, 1.6, 13.4]], [116, [7.4, 1.5, 13.8]]]);
    const mira = clavesV(f, [[0, [2.6, 1.5, 6]], [58, [2.6, 1.5, 6]], [84, [2.6, 5.4, 4.5]], [116, [2.6, 4.6, 4.8]]]);
    return base(ETAPA.boton, {
      hora: 0.0, pos: mano(cam, f), mira, fov: 50, kV: 1.0, fovV: 62,
      pico: pico(P_FUERA, 0.4, f >= 18 && f < 44 ? POSE.bostezo(f, Math.sin(clamp((f - 18) / 26) * Math.PI)) : f >= 62 ? POSE.mirarArriba(f, sube(f, 62, 14)) : POSE.reposo(f),
        { mano: null, cara: f >= 18 && f < 44 ? "bostezo" : "cansado", lampara: true }),
      phantoms: ph, luces: [luzAntorcha(ANTORCHA_CASA, 0.6)], peligro: 0.35 * baja,
    });
  },
  Capa: () => <Noches desde={6} marcas={[8, 22, 36]} hasta={58} texto="SIN DORMIR" />,
  sonidos: () => [...en([8, 22, 36], "pop", 0.4), ...en([20], "dormir", 0.3), ...en([66, 88], "chillido", 0.55), ...en([74], "aleteo", 0.45)],
};

// ================================================================= 20 · «Solo vienen por los que no duermen.»
export const SoloInsomnes: Animacion = {
  plano: (f) => base(ETAPA.boton, {
    hora: 0.0, pos: mano([5.8, 0.9, 11.2], f), mira: [2.6, 3.6, 5.6], fov: 52, kV: 1.05, fovV: 62,
    pico: pico(P_FUERA, 0.4, POSE.mirarArriba(f + 30, 1), { mano: null, cara: "cansado", lampara: true }),
    phantoms: [0, 1, 2].map((i) => enCirculo(P_FUERA, 3.6 + i * 0.9, f + 46, 0.065 + i * 0.01, i * 2.1, 4.6 + i * 0.9)),
    luces: [luzAntorcha(ANTORCHA_CASA, 0.6)], peligro: 0.4,
  }),
  Capa: () => <Pero texto={"SOLO SI\nNO DUERMES"} resalta="NO DUERMES" desde={4} />,
  sonidos: () => [...en([10, 40], "aleteo", 0.45), ...en([24], "chillido", 0.45)],
};

// ================================================================= 21 · «Entonces te haces una cama.»
const P_DENTRO: V3 = [-0.3, 0, -0.2];
export const UnaCama: Animacion = {
  plano: (f) => base(ETAPA.cama, {
    obra: f < 18 ? clamp((f - 6) / 6) : undefined, hora: 0.0, corte: 0,
    pos: mano([1.1, 2.3, 9.2], f), mira: [-0.9, 1.0, -1.2], fov: 46, kV: 1.5,
    luces: [luzAntorcha(ANTORCHA_CASA, 1, 7)], particulas: [llamita(ANTORCHA_CASA, f, 0), ...(f >= 9 ? [destellos([-2, 0.6, -1.5], f - 9, 170, "#FFE6B0", 14, 0.8)] : [])],
    pico: pico(P_DENTRO, mirarA(P_DENTRO, [-2, 0, -1.5]), f < 14 ? POSE.colocar(f, 8, 14, 0) : POSE.reposo(f), { mano: f < 10 ? "bloque" : null, bloqueMano: "cama", cara: "cansado" }),
  }),
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <Etiqueta plano={p} en={[-2, 1.4, -1.5]} texto="CAMA" p={clamp((f - 12) / 8)} color={COLORES.principal} tam={84} />
        <Check plano={p} en={[-0.8, 1.0, -1.5]} tam={96} p={clamp((f - 20) / 10)} />
      </>
    );
  },
  sonidos: () => [...en([9], "pop", 0.55), ...en([12], "brillo", 0.35), ...en([22], "acierto", 0.4)],
};

// ================================================================= 22 · «Dormir pone ese contador en cero.»
export const ContadorACero: Animacion = {
  plano: (f) => {
    const tumbado = sube(f, 2, 14);
    const pos: V3 = tumbado > 0.01 ? mezclaV([-1.2, 0, -0.6], [-2, 0.56, -0.55], tumbado) : [-1.2, 0, -0.6];
    const alba = sube(f, 30, 30);
    return base(ETAPA.cama, {
      hora: lerp(0.0, 0.27, alba), corte: 0, pos: mano(mezclaV([0.6, 2.7, 7.8], [-0.3, 3.1, 4.4], easeIO(clamp(f / 40))), f),
      mira: mezclaV([-1.7, 0.9, -1.4], [-2, 0.7, -1.5], easeIO(clamp(f / 40))), fov: 46, kV: 1.5,
      luces: [luzAntorcha(ANTORCHA_CASA, 1 - 0.5 * alba, 7)], particulas: [llamita(ANTORCHA_CASA, f, 0)],
      pico: pico(pos, 0, POSE.reposo(0), { mano: null, tumbado, cara: tumbado > 0.6 ? "dormido" : "cansado" }),
      phantoms: [0, 1].map((i) => enCirculo([0, 0, -1], 5 + i, f + 80, 0.05, i * 3, 7.5 + i, { aparece: 1 - sube(f, 14 + i * 6, 16), fuego: sube(f, 10 + i * 6, 10) })),
    });
  },
  Capa: () => <Contador desde={2} valores={[[0, 3], [16, 2], [26, 1], [36, 0]]} etiqueta="NOCHES SIN DORMIR" />,
  sonidos: () => [...en([4], "dormir", 0.45), ...en([16, 26], "pop", 0.4), ...en([36], "acierto", 0.55)],
};

// ================================================================= 23 · «Pero llega un Creeper y explota.»
const F_BOOM = 49;
const P_CREEPER: V3 = [EXPLOSION[0], 0, EXPLOSION[2]];
export const LlegaUnCreeper: Animacion = {
  plano: (f) => {
    const anda = clamp((f - 0) / 30);
    const pos = mezclaV([-8.6, 0, 8.4], P_CREEPER, easeIO(anda) * 0.4 + anda * 0.6);
    const boom = f >= F_BOOM;
    return base(boom ? ETAPA.explosion : ETAPA.cama, {
      hora: 0.47, pos: sacude(mano(mezclaV([-9.4, 1.4, 9.6], [-8.6, 1.3, 8.4], easeIO(f / 53)), f), f, 3 * pulso(f, F_BOOM, 8) + 0.3 * sube(f, 31, 18)),
      mira: [-4.2, 1.1, 2.6], fov: 46, kV: 1.5,
      creepers: boom ? [] : [creeper(pos, mirarA(pos, [-3, 0, 2]), f, { anda: f < 30 ? 1 : 0, hincha: sube(f, 31, 18) })],
      particulas: boom ? [{ tipo: "explosion", pos: [EXPLOSION[0], 0.8, EXPLOSION[2]], edad: f - F_BOOM, n: 70, radio: 1.5, fuerza: 1.4, alto: 1.4, semilla: 180 }] : [],
      destello: boom ? pulso(f, F_BOOM, 5) : 0, peligro: 0.5 * sube(f, 30, 12),
    });
  },
  Capa: () => <Pero texto="¡CREEPER!" resalta="CREEPER" desde={6} hasta={46} />,
  sonidos: () => [...en([4, 12, 20, 28], "paso", 0.3), ...en([31], "siseo", 0.75), ...en([F_BOOM], "explosion", 0.95)],
};

// ================================================================= 24 · «Su explosión arranca la tierra como nada y aún la piedra que aguanta 12 veces más se rompe.»
export const Explosion: Animacion = {
  plano: (f) => {
    const e = f + 4;
    const part: Emisor[] = [
      { tipo: "explosion", pos: [EXPLOSION[0], 0.8, EXPLOSION[2]], edad: e, n: 70, radio: 1.5, fuerza: 1.4, alto: 1.4, semilla: 180 },
      fragmentos([EXPLOSION[0], 0.4, EXPLOSION[2]], e, 181, "#86603C", 30, 2.2), fragmentos([-3, 0.9, 2.2], e, 182, "#8A8A8F", 16, 1.6),
      humo([EXPLOSION[0], -0.4, EXPLOSION[2]], f, 183, Math.max(2, Math.round(10 * (1 - f / 194))), "#7A7A82", 1.6),
    ];
    const cam = clavesV(f, [[0, [-9.6, 3.6, 9.4]], [92, [-3.0, 4.2, 10.2]], [110, [-8.2, 2.1, 6.4]], [194, [-7.6, 1.9, 5.8]]]);
    const mira = clavesV(f, [[0, [-4.6, -0.6, 2.4]], [92, [-4.6, -0.6, 2.4]], [110, [-3.1, 0.9, 2.2]], [194, [-3.1, 0.9, 2.2]]]);
    return base(ETAPA.explosion, {
      hora: 0.47, pos: sacude(mano(cam, f), f, 2.2 * pulso(f, 0, 16)), mira, fov: 46, kV: 1.3, fovV: 56, particulas: part,
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <Etiqueta plano={p} en={[-5, 0.2, 3.6]} texto="TIERRA" p={f < 96 ? clamp((f - 24) / 8) : 0} color={COLORES.acento} tam={80} />
        <Resistencia desde={100} hasta={160} />
        <Pero texto="¡SE ROMPE!" resalta="ROMPE" desde={170} />
      </>
    );
  },
  sonidos: () => [...en([0], "temblor", 0.5), ...en([104], "pop", 0.35), ...en([140], "brillo", 0.35), ...en([170], "crac", 0.55)],
};

// ================================================================= 25 · «Entonces no dejas que lleguen a la casa.»
export const QueNoLleguen: Animacion = {
  plano: (f) => {
    const a = clamp(f / 67);
    return base(ETAPA.reparada, {
      obra: f < 26 ? clamp(f / 24) : undefined, hora: 0.5,
      pos: mano([12.5, 10.5, 19], f), mira: [0, 0.6, 2], fov: 48, kV: 1.6,
      pico: pico([1.6, 4, 2.2], 0.5, POSE.reposo(f), { mano: null }),
      zombis: [zombi(mezclaV([-17, 0, 12], [-13, 0, 9.6], a), mirarA([-17, 0, 12], [0, 0, 0]), f, {}, 1)],
      creepers: [creeper(mezclaV([16, 0, 13], [12.5, 0, 10.4], a), mirarA([16, 0, 13], [0, 0, 0]), f)],
      aranas: [arana(mezclaV([-2, 0, 22], [-1.5, 0, 16.5], a), Math.PI, f)],
    });
  },
  Capa: () => <Entonces texto="QUE NO LLEGUEN" resalta="NO LLEGUEN" desde={8} />,
  sonidos: () => [...en([4, 10, 16, 22], "pop", 0.3), ...en([30], "grunido", 0.4), ...en([40], "arana", 0.35)],
};

// ================================================================= 26 · «Levantas una muralla alrededor.»
export const Muralla: Animacion = {
  plano: (f) => {
    const ang = lerp(0.55, 0.95, easeIO(f / 56));
    return base(ETAPA.muralla, {
      obra: f < 50 ? clamp((f - 3) / 46) : undefined, hora: 0.5,
      pos: mano([Math.sin(ang) * 23, 13, Math.cos(ang) * 23], f), mira: [0, 1.2, 0], fov: 48, kV: 1.6,
      pico: pico([1.6, 4, 2.2], 0.5, POSE.celebrar(f), { mano: null, cara: "contento" }),
      zombis: [zombi([-11.2, 0, 8.2], mirarA([-11.2, 0, 8.2], [0, 0, 0]), f, {}, f < 20 ? 1 : 0)],
      creepers: [creeper([11.6, 0, 9.6], mirarA([11.6, 0, 9.6], [0, 0, 0]), f, { anda: f < 20 ? 1 : 0 })],
      particulas: [polvo([0, 0.2, 9.3], (f % 24), 190, 10, 6), polvo([-9.3, 0.2, 0], ((f + 12) % 24), 191, 10, 6)],
    });
  },
  Capa: () => <Entonces texto="MURALLA" resalta="MURALLA" desde={6} />,
  sonidos: () => [...en([2], "temblor", 0.55), ...en([6, 12, 18, 24, 30, 36, 42, 48], "pop", 0.3)],
};

// ================================================================= 27 · «Pero las arañas trepan cualquier muro recto hasta arriba.»
const MURO_Z = 9.5;
/** Araña que sube por la cara de fuera de la muralla (x fija). t: fotogramas desde que llega a la pared. */
const trepa = (x: number, f: number, t: number, hasta = 3.3, vel = 0.07): EstadoArana => {
  if (t < 0) return arana([x, 0, MURO_Z + 0.3 - t * 0.12], Math.PI, f);
  const gira = clamp(t / 8);
  const y = Math.min(hasta, Math.max(0, (t - 6) * vel));
  return arana([x, 0.45 * gira + y, MURO_Z + 0.3 * (1 - gira)], Math.PI, f, { cabeceo: -Math.PI / 2 * easeIO(gira) });
};
export const AranasTrepan: Animacion = {
  plano: (f) => {
    let a = trepa(-4, f, f - 24, 3.3, 0.065);
    // arriba del todo se asoma por encima de la muralla
    if (f > 80) a = arana([-4, lerp(3.75, 4, sube(f, 80, 10)), lerp(MURO_Z, 9.1, sube(f, 80, 10))], Math.PI, f, { cabeceo: lerp(-Math.PI / 2, 0, sube(f, 80, 10)), anda: 0.3 });
    return base(ETAPA.muralla, {
      hora: 0.55, pos: mano(mezclaV([-10.6, 2.4, 16.2], [-9.8, 3.2, 15.0], easeIO(f / 93)), f), mira: mezclaV([-4, 1.4, 9.8], [-4, 3, 9.6], sube(f, 30, 50)), fov: 44, kV: 1.0, fovV: 60,
      aranas: [a],
    });
  },
  Capa: () => <Pero texto="¡TREPAN!" resalta="TREPAN" desde={30} />,
  sonidos: () => [...en([4, 30, 56], "arana", 0.5), ...en([84], "siseo", 0.3)],
};

// ================================================================= 28 · «Entonces le pones arriba un borde que sobresale hacia fuera.»
export const BordeSaliente: Animacion = {
  plano: (f) => {
    const perfil = f >= 52;
    return base(ETAPA.borde, {
      obra: f < 50 ? clamp((f - 4) / 44) : undefined, hora: 0.55,
      corteX: perfil ? CORTE_X : undefined,
      pos: perfil ? mano([5.5, 3.4, 10.2], f) : mano([13, 11, 19.5], f), mira: perfil ? [CORTE_X, 2.8, 9.9] : [0, 2.6, 2], fov: perfil ? 40 : 46, kV: perfil ? 1.35 : 1.6,
      pico: perfil ? undefined : pico([1.6, 4, 2.2], 0.5, POSE.reposo(f), { mano: null }),
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <Entonces texto="UN BORDE" resalta="BORDE" desde={8} hasta={50} />
        <Medida plano={p} a={[CORTE_X + 0.6, 3.5, 9.5]} b={[CORTE_X + 0.6, 3.5, 10.55]} p={clamp((f - 62) / 18)} texto="HACIA FUERA" color={COLORES.principal} />
      </>
    );
  },
  sonidos: () => [...en([6, 12, 18, 24, 30, 36, 42], "pop", 0.3), ...en([62], "viento", 0.35)],
};

// ================================================================= 29 · «Las arañas trepan paredes, pero no caminan por debajo de un techo.»
export const NoBajoTecho: Animacion = {
  plano: (f) => {
    let a = trepa(CORTE_X, f, f - 2, 2.15, 0.065);
    // bajo el borde: intenta seguir (se inclina hacia fuera) y no puede
    if (f > 52) {
      const k = Math.sin(clamp((f - 52) / 40) * Math.PI);
      a = { ...a, cabeceo: -Math.PI / 2 - 0.55 * k, forcejea: sube(f, 54, 8), anda: 0.4 };
    }
    return base(ETAPA.borde, {
      hora: 0.55, corteX: CORTE_X, pos: mano([5.4, 2.6, 10.6], f), mira: [CORTE_X, 2.0, 9.8], fov: 42, kV: 1.4,
      aranas: [a],
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return (
      <>
        <Check plano={p} en={[CORTE_X + 0.6, 1.3, 11.2]} tam={100} p={clamp((f - 22) / 10)} />
        <Cruz plano={p} en={[CORTE_X + 0.6, 2.75, 11.4]} tam={100} p={clamp((f - 72) / 12)} />
      </>
    );
  },
  sonidos: () => [...en([4, 26], "arana", 0.45), ...en([24], "acierto", 0.35), ...en([60], "siseo", 0.4), ...en([74], "error", 0.4)],
};

// ================================================================= 30 · «Llegan al borde y se quedan pegadas ahí.»
const PEGADAS = [-6.5, -3.2, 0.6, 4.4];
export const Pegadas: Animacion = {
  plano: (f) => base(ETAPA.borde, {
    hora: 0.58, pos: mano(mezclaV([2.4, 1.4, 17.5], [1.8, 1.5, 16.6], easeIO(f / 74)), f), mira: [-0.6, 2.7, 9.5], fov: 50, miraV: [-0.6, 3.0, 9.5], kV: 1.25, fovV: 60,
    aranas: [
      ...PEGADAS.map((x, i) => ({ ...trepa(x, f, 60 + i * 9, 2.15), forcejea: 0.6 + 0.3 * Math.sin(f * 0.07 + i), anda: 0.3 })),
      { ...trepa(2.4, f, f - 4, 2.15, 0.07), forcejea: f > 40 ? 0.8 : 0 },
    ],
  }),
  Capa: () => <Entonces texto="¡PEGADAS!" resalta="PEGADAS" desde={36} />,
  sonidos: () => [...en([4, 30], "arana", 0.45), ...en([40], "siseo", 0.35)],
};

// ================================================================= 31 · «Felicidades, construiste un castillo.»
export const Castillo: Animacion = {
  plano: (f) => {
    const ang = lerp(-0.35, 0.35, easeIO(f / 70));
    const luces: Luz[] = ANTORCHAS_CASTILLO.map((p) => luzAntorcha(p, 0.8, 6));
    return base(ETAPA.castillo, {
      obra: f < 38 ? clamp(f / 36) : undefined, hora: 0.69,
      pos: mano([Math.sin(ang) * 25, 11.5, Math.cos(ang) * 25], f), mira: [0, 2.8, 0], fov: 48, kV: 1.6, luces,
      pico: pico([2, 4, 2.2], 0.3, f > 26 ? POSE.celebrar(f) : POSE.reposo(f), { mano: null, cara: "contento" }),
      particulas: [...ANTORCHAS_CASTILLO.map((p, i) => llamita(p, f, 200 + i)), ...(f >= 30 ? [{ tipo: "confeti" as const, pos: [0, 4, 0] as V3, edad: f - 30, n: 140, radio: 12, alto: 12, semilla: 210 }] : [])],
    });
  },
  Capa: () => <Entonces texto="¡CASTILLO!" resalta="CASTILLO" desde={30} />,
  sonidos: () => [...en([2, 8, 14, 20, 26, 32], "pop", 0.3), ...en([30], "fanfarria", 0.7)],
};

// ================================================================= 32 · «Y debajo de todo sigue el hoyo de la primera noche.»
export const ElHoyoSigue: Animacion = {
  plano: (f) => {
    const cam = clavesV(f, [[0, [3.4, 10.5, 19]], [56, [1.6, -0.6, 9.4]], [119, [1.0, -1.4, 6.4]]]);
    const mira = clavesV(f, [[0, [0, 3.2, 0]], [56, [0, -1.6, -0.3]], [119, [0, -1.8, -0.2]]]);
    const cueva = cuevaLuz(f, 1);
    return base(ETAPA.castillo, {
      hora: 0.72, corte: 0, zonaCueva: ZONA_CUEVA, pos: mano(cam, f), mira, fov: 48, kV: 1.5,
      luces: [...(cueva.luces ?? []), luzAntorcha(ANTORCHA_CASA, 0.8, 7), ...ANTORCHAS_CASTILLO.map((p) => luzAntorcha(p, 0.8, 6))],
      particulas: [...(cueva.particulas ?? []), llamita(ANTORCHA_CASA, f, 9)],
      pico: pico([0, -3, 0], 0.3, POSE.mirarArriba(f, sube(f, 60, 20)), { mano: null, lampara: true, cara: "contento" }),
    });
  },
  Capa: ({ plano }) => {
    const { f, p } = usePlano(plano);
    return <Ondas plano={p} en={[0, -0.5, 0.5]} p={clamp((f - 62) / 50)} color={COLORES.acento} />;
  },
  sonidos: () => [...en([0], "viento", 0.4), ...en([62], "brillo", 0.4)],
};

// ================================================================= registro
export const ANIMACIONES: Record<string, Animacion> = {
  HoyoTresBloques, NoCabeNada, LaAgrandas, CuevaOscura, LuzCero, ZombieEsperando, Antorchas, CasitaDeTierra,
  EndermanSeLaLleva, CasaDeMadera, LaMaderaArde, RayoYLava, FuegoSalta, CasaDePiedra, PuertaDeMadera, PuertaDeHierro,
  NadieLaAbre, UnBoton, TresNoches, SoloInsomnes, UnaCama, ContadorACero, LlegaUnCreeper, Explosion,
  QueNoLleguen, Muralla, AranasTrepan, BordeSaliente, NoBajoTecho, Pegadas, Castillo, ElHoyoSigue,
};
