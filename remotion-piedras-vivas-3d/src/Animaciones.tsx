// Una animación por escena del guion. Cada una define:
//  - plano(f, dur): qué ve la cámara en el fotograma f de la escena (la sala de la fortaleza, Pico, las lepismas,
//    los bloques que se rompen, las grietas, las piedras que brillan y tiemblan…);
//  - Capa: los textos y gráficos 2D que van encima;
//  - sonidos: efectos sincronizados.
// El nombre de cada export debe coincidir con "animacion" en data/guion.json y estar en data/animaciones.json.
// Los fotogramas clave salen de las pausas de la voz (ver NOTAS.md).
import React from "react";
import { useCurrentFrame } from "remotion";
import { BarraMob, BarraVida, BotonSeguir, Check, Cruz, Etiqueta, Impacto, Ondas, Senal, Titular, clamp, easeIO, mezclaV } from "./componentes";
import { COLORES } from "./estilo";
import { ANTORCHAS, INFESTADAS, MONTE, PORTAL, P_PICA, ROTOS, SALA, clave } from "./mundo/mapa";
import type { Emisor, EstadoLepisma, EstadoPico, Plano, Pose, V3 } from "./mundo/tipos";

export type Escena = { id: string; texto: string; animacion: string };
export type CapaProps = { dur: number; escena: Escena; plano: (f: number) => Plano };
export type Efecto = "picar" | "romper" | "siseo" | "correteo" | "golpe" | "dano" | "susto" | "latido" | "espada" | "encantamiento"
  | "puf" | "pop" | "acierto" | "brillo" | "temblor" | "viento" | "zumbido" | "paso" | "error";
export type Sonido = { f: number; efecto: Efecto; volumen: number };
export type Animacion = { plano: (f: number, dur: number) => Plano; Capa?: React.FC<CapaProps>; sonidos?: (dur: number) => Sonido[] };

// ---------------------------------------------------------------- ayudas
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mirarA = (desde: V3, hacia: V3) => Math.atan2(hacia[0] - desde[0], hacia[2] - desde[2]);
const en = (frames: number[], efecto: Efecto, volumen: number): Sonido[] => frames.map((f) => ({ f: Math.max(0, Math.round(f)), efecto, volumen }));
const suma = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const arriba = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
/** Sacudida de cámara (k = intensidad). */
const sacude = (p: V3, f: number, k: number): V3 => [p[0] + k * 0.06 * Math.sin(f * 2.7), p[1] + k * 0.045 * Math.cos(f * 3.3), p[2] + k * 0.06 * Math.sin(f * 2.1 + 1)];
/** Cámara en mano: un vaivén suave. */
const mano = (p: V3, f: number, k = 1): V3 => [p[0] + k * 0.03 * Math.sin(f * 0.07), p[1] + k * 0.025 * Math.sin(f * 0.09 + 1), p[2] + k * 0.03 * Math.cos(f * 0.06)];
/** Sube de 0 a 1 en `dura` fotogramas a partir de f0. */
const sube = (f: number, f0: number, dura: number) => easeIO(clamp((f - f0) / dura));
/** Pulso de 1 → 0 en `dura` fotogramas a partir de f0 (destellos, golpes). */
const pulso = (f: number, f0: number, dura: number) => (f >= f0 ? Math.max(0, 1 - (f - f0) / dura) : 0);
/** Interpola por fotogramas clave [[f, valor], …]. */
const claves = (f: number, k: [number, number][]) => {
  if (f <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (f <= k[i][0]) return lerp(k[i - 1][1], k[i][1], easeIO((f - k[i - 1][0]) / (k[i][0] - k[i - 1][0])));
  return k[k.length - 1][1];
};
const claveB = (b: V3) => clave(b[0], b[1], b[2]);
const centro = (b: V3): V3 => [b[0], b[1] + 0.5, b[2]];

// ---------------------------------------------------------------- partículas
const fragmentos = (pos: V3, edad: number, semilla = 1, color = "#8E939E", n = 22, fuerza = 1): Emisor => ({ tipo: "fragmentos", pos, edad, n, color, semilla, fuerza });
const puf = (pos: V3, edad: number, semilla = 2, n = 30): Emisor => ({ tipo: "puf", pos, edad, n, fuerza: 1, semilla });
const polvo = (pos: V3, edad: number, semilla = 3, n = 14, radio = 0.4): Emisor => ({ tipo: "polvo", pos, edad, n, radio, fuerza: 1, semilla, color: "#9C9AA4" });
const golpe = (pos: V3, edad: number, semilla = 4): Emisor => ({ tipo: "golpe", pos, edad, n: 16, fuerza: 1, semilla });
const chispas = (pos: V3, edad: number, semilla = 5): Emisor => ({ tipo: "chispas", pos, edad, n: 24, fuerza: 1, semilla });
const motas = (pos: V3, f: number, semilla = 6, radio = 6, color = "#FFD9A0"): Emisor => ({ tipo: "motas", pos, edad: f, n: 36, radio, alto: 2.2, color, semilla });
const cae = (pos: V3, f: number, semilla = 7, radio = 2.5, n = 20): Emisor => ({ tipo: "cae", pos, edad: f, n, radio, fuerza: 1, semilla });
const runas = (pos: V3, f: number, semilla = 8, radio = 0.5, n = 18): Emisor => ({ tipo: "runas", pos, edad: f, n, radio, alto: 1.2, fuerza: 1, semilla });
const destellos = (pos: V3, edad: number, semilla = 9, color = "#D9C6FF", n = 12, radio = 0.6): Emisor => ({ tipo: "destellos", pos, edad, n, radio, color, semilla });
const humo = (pos: V3, f: number, semilla = 10, n = 8): Emisor => ({ tipo: "humo", pos, edad: f, n, radio: 0.8, fuerza: 0.5, alto: 1.6, semilla, color: "#8E8C96" });
/** Llamitas en las antorchas de la sala. */
const fuegos = (f: number): Emisor[] => ANTORCHAS.map((p, i) => ({ tipo: "llamas", pos: p, edad: f, n: 5, radio: 0.05, alto: 0.55, fuerza: 0.35, semilla: 40 + i }));
/** Un bloque que se rompe: trozos de piedra, polvo y, si escondía una lepisma, una nube blanca. */
const rompe = (b: V3, edad: number, semilla: number, infestado = false): Emisor[] => {
  if (edad < 0 || edad > 40) return [];
  const c = centro(b);
  return [fragmentos(c, edad, semilla, "#8E939E", 20), polvo(arriba(c, -0.4), edad, semilla + 1, 10), ...(infestado ? [puf(c, edad, semilla + 2, 22)] : [])];
};

// ---------------------------------------------------------------- bajo tierra
const INTERIOR = { fondo: "#0A0910", ambiente: [0.13, 0.12, 0.18] as [number, number, number], hora: 0, niebla: [10, 34] as [number, number] };
/** Plano dentro de la fortaleza: oscuridad, antorchas con llamas y motas de polvo en el aire. */
const dentro = (f: number, p: Plano): Plano => ({
  ...INTERIOR, kV: 1, fovV: 74, ...p,
  particulas: [...(p.particulas ?? []), ...fuegos(f), motas([0, 2.2, -1.5], f, 61, 5.5)],
});

// ---------------------------------------------------------------- Pico
const POSE = {
  reposo: (f: number): Pose => ({ brazoD: [0.12 + Math.sin(f / 14) * 0.05, 0.08], brazoI: [-Math.sin(f / 14) * 0.06, 0.08], cabeza: [Math.sin(f / 30) * 0.05, 0] }),
  andar: (f: number, k = 1): Pose => {
    const s = Math.sin(f * 0.45) * k;
    return { piernaD: s * 0.7, piernaI: -s * 0.7, brazoI: [-s * 0.5, 0.08], brazoD: [s * 0.5, 0.08], salto: Math.abs(Math.cos(f * 0.45)) * 0.04 * k };
  },
  /** Pica: el golpe da en f = golpe + k·periodo. bajo: 0..1 (el bloque está a ras del suelo: se agacha). */
  picar: (f: number, golpe: number, periodo = 14, bajo = 0): Pose => {
    const q = ((((f - golpe) / periodo) % 1) + 1) % 1;
    const abajo = 1.4 - 0.6 * bajo, alto = 2.7;
    const a = q < 0.22 ? lerp(abajo, abajo + 0.25, easeIO(q / 0.22)) : q < 0.8 ? lerp(abajo + 0.25, alto, easeIO((q - 0.22) / 0.58)) : lerp(alto, abajo, ((q - 0.8) / 0.2) ** 2);
    return { brazoD: [a, 0.1], brazoI: [0.4, 0.12], cabeza: [-0.1 - 0.35 * bajo, 0], agacha: 0.1 + 0.55 * bajo, inclina: q > 0.85 || q < 0.08 ? 0.05 : 0 };
  },
  /** El pico en alto, quieto (a punto de golpear). */
  enAlto: (f: number, k = 1): Pose => ({ brazoD: [lerp(0.4, 2.6, k) + 0.03 * Math.sin(f / 9), 0.1], brazoI: [0.4, 0.12], cabeza: [-0.08, 0], agacha: 0.08 }),
  /** Da un respingo: brazos arriba delante de la cara. */
  susto: (f: number, k: number): Pose => ({ brazoD: [1.25 * k + 0.1, 0.32 * k + 0.08], brazoI: [1.25 * k + 0.1, 0.32 * k + 0.08], cabeza: [0.1 * k, 0.1 * Math.sin(f / 2.5) * k], salto: 0.12 * k * Math.max(0, Math.sin(Math.min(1, k) * Math.PI)), inclina: -0.08 * k }),
  /** Recibe un mordisco: se encoge y se echa hacia atrás. */
  golpeado: (f: number, k: number, lado = 1): Pose => ({ brazoD: [0.9 * k, 0.6 * k], brazoI: [0.9 * k, 0.6 * k], cabeza: [-0.25 * k, 0.3 * k * lado], inclina: -0.2 * k, salto: 0.06 * k, piernaD: 0.3 * k * Math.sin(f * 0.9), piernaI: -0.3 * k * Math.sin(f * 0.9) }),
  /** Tajo con la espada: p 0..0.45 lleva el brazo atrás y al lado, 0.45..0.65 corta de lado a lado, luego vuelve. */
  tajo: (f: number, p: number): Pose => {
    const q = clamp(p);
    const ax = q < 0.45 ? lerp(0.5, 1.7, easeIO(q / 0.45)) : q < 0.65 ? lerp(1.7, 1.2, (q - 0.45) / 0.2) : lerp(1.2, 0.5, easeIO((q - 0.65) / 0.35));
    const az = q < 0.45 ? lerp(0.1, 1.2, easeIO(q / 0.45)) : q < 0.65 ? lerp(1.2, -0.55, ((q - 0.45) / 0.2) ** 0.7) : lerp(-0.55, 0.1, easeIO((q - 0.65) / 0.35));
    return { brazoD: [ax, az], brazoI: [0.5, 0.25], cabeza: [-0.12, 0], inclina: q > 0.45 && q < 0.7 ? 0.12 : 0.02, piernaD: 0.25, piernaI: -0.15, agacha: 0.15 };
  },
  /** Levanta la espada por encima de la cabeza (k 0..1). */
  alzar: (f: number, k: number): Pose => ({ brazoD: [lerp(0.4, 2.75, k) + 0.03 * Math.sin(f / 8), 0.12], brazoI: [0.3, 0.2], cabeza: [0.3 * k, 0], salto: 0.02 * Math.sin(f / 7) * k }),
  /** Guardia con la espada delante. */
  guardia: (f: number): Pose => ({ brazoD: [1.15 + 0.04 * Math.sin(f / 7), 0.15], brazoI: [0.55, 0.25], cabeza: [-0.15, 0], agacha: 0.18, piernaD: 0.22, piernaI: -0.12 }),
  saludar: (f: number): Pose => ({ brazoD: [0.3, 2.55 + 0.35 * Math.sin(f / 3.5)], brazoI: [0.45, 0.1], cabeza: [0.05, 0], salto: 0.04 * Math.abs(Math.sin(f / 7)) }),
  hombros: (f: number, k: number): Pose => ({ brazoD: [0.5 * k, 0.75 * k + 0.08], brazoI: [0.5 * k, 0.75 * k + 0.08], cabeza: [0.05, 0.25 * k], salto: 0.04 * k }),
};
const pico = (pos: V3, giro: number, pose: Pose, extra: Partial<EstadoPico> = {}): EstadoPico => ({ pos, giro, pose, mano: "picoHierro", lampara: true, calla: true, ...extra });
const cabezaPico = (e: EstadoPico): V3 => [e.pos[0], e.pos[1] + 1.75 + (e.pose.salto ?? 0), e.pos[2]];
/** Dónde se pone Pico para picar el bloque b de la pared norte (su mano derecha queda delante del bloque). */
const anteBloque = (b: V3): V3 => [b[0] - 0.3, 0, P_PICA[2]];
/** Pico a mitad de la sala, de cara al sur: aquí se defiende de las lepismas. */
const P_LUCHA: V3 = [0, 0, -3.8];
/** La mano derecha de Pico con el brazo levantado del todo (dónde está la espada en alto). */
const manoAlzada = (e: EstadoPico): V3 => { const s = Math.sin(e.giro), c = Math.cos(e.giro); return [e.pos[0] - 0.39 * c + 0.2 * s, e.pos[1] + 1.95, e.pos[2] + 0.39 * s + 0.2 * c]; };

// ---------------------------------------------------------------- las lepismas
const lep = (pos: V3, giro: number, extra: Partial<EstadoLepisma> = {}): EstadoLepisma => ({ pos, giro, ...extra });
/** Normal hacia dentro de la sala de un bloque de la pared. */
const normalDe = (b: V3): V3 => (b[2] <= SALA.z0 - 1 ? [0, 0, 1] : b[2] >= SALA.z1 + 1 ? [0, 0, -1] : b[0] <= SALA.x0 - 1 ? [1, 0, 0] : [-1, 0, 0]);
const enSala = (p: V3): V3 => [Math.max(SALA.x0 + 0.4, Math.min(SALA.x1 - 0.4, p[0])), p[1], Math.max(SALA.z0 + 0.4, Math.min(SALA.z1 - 0.4, p[2]))];
/** Sitio de la lepisma k en el corro alrededor de un punto. */
const corro = (c: V3, k: number, r0 = 1.0, dr = 0.7): V3 => {
  const a = k * 2.39996 + 0.4, r = r0 + dr * (((k * 7) % 5) / 4);
  return enSala([c[0] + Math.cos(a) * r, 0, c[2] + Math.sin(a) * r]);
};
type Trayecto = { pos: V3; giro: number; corre: number; salto: number; aparece: number; llega: boolean };
/** La lepisma que sale del bloque b (t = fotogramas desde que se rompe): asoma, cae al suelo y corre hasta `meta`. */
const sale = (b: V3, t: number, meta: V3, vel = 0.2, curva = 1): Trayecto | null => {
  if (t < 0) return null;
  const n = normalDe(b);
  const boca: V3 = [b[0] + n[0] * 0.1, b[1], b[2] + n[2] * 0.1];
  const fuera: V3 = [b[0] + n[0] * 0.9, b[1], b[2] + n[2] * 0.9];
  const g0 = Math.atan2(n[0], n[2]);
  const T1 = 6;
  if (t < T1) return { pos: mezclaV(boca, fuera, easeIO(t / T1)), giro: g0, corre: 1, salto: 0, aparece: clamp(t / 3), llega: false };
  const alto = b[1];
  const T2 = alto > 0 ? 5 + 3.5 * Math.sqrt(alto) : 0;
  const suelo: V3 = alto > 0 ? [fuera[0] + n[0] * 0.45, 0, fuera[2] + n[2] * 0.45] : [fuera[0], 0, fuera[2]];
  if (t < T1 + T2) {
    const q = (t - T1) / T2;
    const p = mezclaV(fuera, suelo, q);
    return { pos: [p[0], 0, p[2]], giro: g0, corre: 0.7, salto: alto * (1 - q * q) + 0.2 * Math.sin(Math.PI * q), aparece: 1, llega: false };
  }
  const dx = meta[0] - suelo[0], dz = meta[2] - suelo[2], d = Math.hypot(dx, dz) || 1;
  const T3 = Math.max(4, d / vel);
  const q = (t - T1 - T2) / T3;
  if (q < 1) {
    // corre haciendo eses
    const lado = 0.35 * curva * Math.sin(Math.PI * q * 2.5) * (1 - q);
    const p: V3 = [suelo[0] + dx * q - (dz / d) * lado, 0, suelo[2] + dz * q + (dx / d) * lado];
    return { pos: p, giro: Math.atan2(dx, dz) + 0.5 * curva * Math.cos(Math.PI * q * 2.5) * (1 - q), corre: 1, salto: 0, aparece: 1, llega: false };
  }
  return { pos: meta, giro: Math.atan2(dx, dz), corre: 0.3, salto: 0, aparece: 1, llega: true };
};
/** Estado de una lepisma a partir de su trayecto. Al llegar, mira a `mira`. */
const lepDe = (tr: Trayecto | null, k: number, f: number, mira?: V3, extra: Partial<EstadoLepisma> = {}): EstadoLepisma[] => {
  if (!tr) return [];
  const giro = tr.llega && mira ? mirarA(tr.pos, mira) + 0.15 * Math.sin(f * 0.1 + k) : tr.giro;
  return [lep(tr.pos, giro, { corre: tr.corre, salto: tr.salto, aparece: tr.aparece, fase: k * 1.7, alza: tr.llega ? 0.4 + 0.3 * Math.sin(f * 0.2 + k) : 0, ...extra })];
};
/** Las 20 lepismas que salen de las paredes, ya en corro alrededor de Pico (de e12 en adelante). */
const enCorro = (f: number, desde: number, hasta: number, c: V3 = P_LUCHA, ataque = 0): EstadoLepisma[] => {
  const r: EstadoLepisma[] = [];
  for (let k = desde; k < hasta; k++) {
    const p = corro(c, k);
    // se lanzan a morder y vuelven
    const mord = ataque * Math.max(0, Math.sin(f * 0.42 + k * 1.9)) ** 3;
    const hacia = mirarA(p, c);
    const pos: V3 = [p[0] + Math.sin(hacia) * 0.45 * mord + 0.04 * Math.sin(f * 0.3 + k), 0, p[2] + Math.cos(hacia) * 0.45 * mord];
    r.push(lep(pos, hacia + 0.2 * Math.sin(f * 0.12 + k), { corre: 0.3 + 0.7 * ataque, fase: k * 1.7, alza: 0.3 + 0.5 * mord }));
  }
  return r;
};
/** Bloques infestados que se han abierto: los n primeros (más el de la primera lepisma y los que picó Pico). */
const abiertos = (n: number, rotos = 4) => [...ROTOS.slice(0, rotos).map(claveB), ...INFESTADAS.slice(0, n).map(claveB)];

// ================================================================= lugares y planos que se repiten
/** El bloque del gancho (primer y último plano): una piedra de la pared norte… que está viva. */
const GANCHO: V3 = [-3, 1, -7];
const P_GANCHO: V3 = anteBloque(GANCHO);
/** Plano del bucle: la pared de cerca, con Pico a la izquierda y el pico en alto. */
const CAM_BUCLE: V3 = [-0.65, 2.05, -3.35];
const MIRA_BUCLE: V3 = [-3.1, 1.2, -6.6];
/** El estado del final (e21) y del principio (e01): misma cámara, misma grieta, mismo latido de la piedra. */
const bucle = (f: number, extra: Partial<Plano> = {}): Plano => dentro(f, {
  pos: mano(CAM_BUCLE, f, 0.6), mira: MIRA_BUCLE, miraV: [-3.0, 1.15, -6.2], fov: 46, fovV: 70,
  pico: pico(P_GANCHO, Math.PI, POSE.enAlto(f)),
  grietas: [{ en: GANCHO, k: 0.3 }],
  aviso: { origen: centro(GANCHO), radio: 0.9, k: 0.35 + 0.1 * Math.sin(f * 0.15) },
  tiemblan: 0.18,
  ...extra,
});

// ================================================================= 1. ¿Sabías que en Minecraft hay piedras vivas? Rompe la equivocada… y caerás en una trampa mortal.
// voz: «piedras vivas» f 46–74 · «Rompe la equivocada» 83–115 · «trampa» ≈150 · «mortal» 168–175.
// La pared de cerca (el mismo plano con el que acaba el vídeo). En «piedras vivas» las piedras infestadas brillan y tiemblan.
// Pico golpea dos veces la piedra del gancho: se rompe y sale una lepisma. En «trampa» revientan las de alrededor y salen más.
const R1 = { vivas: 46, golpe1: 94, golpe2: 108, trampa: 146, mortal: 168 };
const TRAMPA1 = INFESTADAS.filter((b) => b !== GANCHO && Math.hypot(b[0] - GANCHO[0], b[1] - GANCHO[1], b[2] - GANCHO[2]) < 4.6).slice(0, 7);
export const PiedrasVivas: Animacion = {
  plano: (f) => {
    const viva = sube(f, R1.vivas, 18);
    const roto = f >= R1.golpe2;
    const atras = sube(f, R1.trampa - 4, 26);
    const golpes = POSE.picar(f, R1.golpe1, R1.golpe2 - R1.golpe1);
    const pose = f < R1.golpe1 - 10 ? POSE.enAlto(f) : f < R1.golpe2 + 4 ? golpes : POSE.susto(f, sube(f, R1.golpe2 + 4, 6));
    const lepis: EstadoLepisma[] = [
      ...lepDe(sale(GANCHO, f - R1.golpe2, [-2.2, 0, -4.4], 0.12), 0, f, CAM_BUCLE),
      ...TRAMPA1.flatMap((b, i) => lepDe(sale(b, f - R1.trampa - i * 1.5, corro(P_GANCHO, i + 1, 1.1, 0.8), 0.2), i + 1, f, P_GANCHO)),
    ];
    const grieta = f < R1.golpe1 ? 0.3 : f < R1.golpe2 ? 0.62 : 0.95;
    return bucle(f, {
      pos: sacude(mezclaV(mano(CAM_BUCLE, f, 0.6), [0.4, 2.5, -2.4], atras), f, 1.4 * pulso(f, R1.trampa, 16) + 0.6 * pulso(f, R1.golpe2, 10)),
      mira: mezclaV(MIRA_BUCLE, [-3.2, 1.2, -6.2], atras), miraV: mezclaV([-3.0, 1.15, -6.2], [-3.0, 1.0, -6.0], atras), fov: lerp(46, 52, atras),
      pico: pico(P_GANCHO, Math.PI, pose, { cara: f > R1.golpe2 + 4 ? "susto" : "normal" }),
      grietas: roto ? [] : [{ en: GANCHO, k: grieta }],
      quitados: [...(roto ? [claveB(GANCHO)] : []), ...TRAMPA1.filter((_, i) => f >= R1.trampa + i * 1.5).map(claveB)],
      aviso: { origen: centro(GANCHO), radio: lerp(0.9, 6.5, viva), k: (0.35 + 0.55 * viva) * (1 - 0.6 * sube(f, R1.golpe2, 20)) + 0.1 * Math.sin(f * 0.15) },
      tiemblan: 0.18 + 0.5 * viva * (1 - sube(f, R1.golpe2, 10)) + 0.9 * sube(f, R1.trampa - 6, 6),
      lepismas: lepis,
      particulas: [
        ...rompe(GANCHO, f - R1.golpe2, 11, true), ...(f >= R1.golpe1 && f < R1.golpe1 + 20 ? [fragmentos(centro(GANCHO), f - R1.golpe1, 12, "#8E939E", 8, 0.6)] : []),
        ...TRAMPA1.flatMap((b, i) => rompe(b, f - R1.trampa - i * 1.5, 20 + i * 3, true)),
        ...(f >= R1.trampa - 6 ? [cae([-3, 5.6, -5.8], f, 13, 3, 26)] : []),
      ],
      peligro: 0.8 * sube(f, R1.trampa, 10),
      destello: 0.7 * pulso(f, R1.mortal, 14), colorDestello: "#FF2A3A",
    });
  },
  Capa: () => (
    <>
      <Titular texto="PIEDRAS VIVAS" desde={R1.vivas} hasta={R1.golpe2 - 2} resalta="VIVAS" color={COLORES.principal} />
      <Titular texto="TRAMPA MORTAL" desde={R1.trampa + 2} resalta="MORTAL" color="#FF4D5E" />
    </>
  ),
  sonidos: () => [...en([R1.vivas], "zumbido", 0.4), ...en([R1.vivas + 4], "temblor", 0.35), ...en([R1.golpe1, R1.golpe2], "picar", 0.7), ...en([R1.golpe2 + 1], "romper", 0.75),
    ...en([R1.golpe2 + 6], "siseo", 0.6), ...en([R1.trampa], "romper", 0.85), ...en([R1.trampa + 2], "temblor", 0.6), ...en([R1.trampa + 6, R1.trampa + 14], "siseo", 0.5),
    ...en([R1.trampa + 8], "correteo", 0.6), ...en([R1.mortal], "golpe", 0.6), ...en([R1.mortal + 1], "latido", 0.6)],
};

// ================================================================= 2. Cada una solo te quita medio corazón. El problema es que nunca vienen solas.
// voz: «medio corazón» f 37–61 · «El problema» 71–91 · «nunca vienen solas» 93–140.
// A ras del suelo: una lepisma corre hacia la bota de Pico y le muerde (−½ corazón). Luego la cámara sube y se aleja:
// de las paredes salen muchas más, que corren hacia él.
const R2 = { barra: 16, muerde: 48, sube: 70, solas: 96 };
const P2: V3 = [0.6, 0, -2.6];
export const MedioCorazon: Animacion = {
  plano: (f) => {
    const s = sube(f, R2.sube, 60);
    const una = sale([-7, 0, -5], f + 30, suma(P2, [-0.45, 0, -0.1]), 0.085, 0.6);
    const muerde = pulso(f, R2.muerde, 10);
    const lepis: EstadoLepisma[] = [
      ...lepDe(una, 0, f, P2, { alza: f > R2.muerde - 6 && f < R2.muerde + 8 ? 0.9 : undefined }),
      ...INFESTADAS.slice(0, 14).flatMap((b, i) => lepDe(sale(b, f - R2.solas + 26 - i * 2, corro(P2, i + 1, 1.1, 0.9), 0.17), i + 1, f, P2)),
    ];
    return dentro(f, {
      pos: mezclaV(mano([-2.5, 0.38, -0.45], f), [2.6, 4.9, 2.6], s), mira: mezclaV([0.0, 0.75, -2.6], [0, 0.6, -3.4], s), miraV: mezclaV([0.2, 0.7, -2.6], [0, 0.4, -3.2], s), fov: lerp(46, 56, s),
      pico: pico(P2, -Math.PI / 2 + 0.35, f > R2.muerde ? POSE.golpeado(f, muerde, -1) : { ...POSE.reposo(f), cabeza: [-0.4, 0] }, { dano: muerde, cara: f > R2.muerde ? "susto" : "normal" }),
      lepismas: lepis,
      quitados: f >= R2.solas - 26 ? abiertos(Math.min(14, Math.max(0, Math.floor((f - R2.solas + 26) / 2) + 1)), 4) : ROTOS.map(claveB),
      particulas: [...(f >= R2.muerde ? [golpe(suma(P2, [-0.3, 0.25, 0]), f - R2.muerde, 21)] : []), ...INFESTADAS.slice(0, 14).flatMap((b, i) => rompe(b, f - R2.solas + 26 - i * 2, 30 + i, true))],
      peligro: 0.55 * sube(f, R2.solas, 20),
    });
  },
  Capa: () => {
    const f = useCurrentFrame();
    return (
      <>
        <BarraVida desde={R2.barra} hasta={R2.sube + 8} perdidos={0.5 * clamp((f - R2.muerde) / 6)} aviso={f >= R2.barra + 10 && f < R2.muerde ? 1 : 0} avisoN={1} texto="−½" pTexto={clamp((f - R2.muerde - 2) / 12)} />
        <Titular texto="NUNCA VIENEN SOLAS" desde={R2.solas} resalta="SOLAS" color="#FF4D5E" />
      </>
    );
  },
  sonidos: () => [...en([4], "correteo", 0.35), ...en([R2.barra], "pop", 0.35), ...en([R2.muerde - 4], "siseo", 0.45), ...en([R2.muerde], "dano", 0.7),
    ...en([R2.solas - 24, R2.solas - 14, R2.solas - 4], "romper", 0.5), ...en([R2.solas - 10], "correteo", 0.6), ...en([R2.solas + 4], "siseo", 0.5), ...en([R2.solas], "latido", 0.5)],
};

// ================================================================= 3. Pico estaba picando en una fortaleza, buscando el portal del End.
// voz: f 7–100 («fortaleza» ≈ 40–55, «buscando el portal del End» ≈ 60–100).
// Plano general de la sala de la fortaleza con Pico picando la pared norte. La cámara avanza hacia la pared y la «atraviesa»:
// detrás está la sala del portal del End, que es lo que busca.
const R3 = { nombre: 8, cruza: 56, portal: 66 };
export const EnLaFortaleza: Animacion = {
  plano: (f) => {
    if (f < R3.cruza) {
      const t = easeIO(f / R3.cruza);
      const ac = sube(f, R3.cruza - 16, 16);
      return dentro(f, {
        pos: mezclaV(mezclaV([5.2, 4.3, 4.6], [3.6, 3.4, 1.8], t), [0.4, 1.7, -5.2], ac), mira: mezclaV([0, 1.0, -5.2], [0.2, 1.4, -8], ac), miraV: mezclaV([0, 0.8, -5.0], [0.2, 1.4, -8], ac), fov: 52, fovV: 78,
        pico: pico(anteBloque(ROTOS[0]), Math.PI, POSE.picar(f, 10, 15), {}),
        grietas: [{ en: ROTOS[0], k: ((f - 10 + 15 * 4) % 15) / 15 * 0.6 + 0.1 }],
        negro: sube(f, R3.cruza - 6, 6),
        particulas: f % 15 < 8 && f > 9 ? [fragmentos(centro(ROTOS[0]), (f - 10 + 150) % 15, 31, "#8E939E", 6, 0.5)] : [],
      });
    }
    const g = f - R3.cruza;
    const t = easeIO(g / 50);
    return {
      fondo: "#0B0810", ambiente: [0.12, 0.11, 0.17], hora: 0, niebla: [12, 34], kV: 1, fovV: 76,
      pos: mezclaV([0.3, 3.0, -10.8], [0.2, 3.6, -12.6], t), mira: [0, 1.2, -17], fov: 54,
      negro: 1 - sube(g, 0, 6),
      particulas: [motas([0, 2, -16], f, 62, 5, "#9FF5D0"), destellos([0, 1.9, -17], f, 63, "#9FF5D0", 18, 1.6), { tipo: "llamas", pos: [0, -1.2, -12.5], edad: f, n: 18, radio: 2.2, alto: 0.6, fuerza: 0.5, semilla: 64 }],
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return (
      <>
        {f < R3.cruza && <Etiqueta plano={pl} en={arriba(cabezaPico(pl.pico!), 0.85)} texto="PICO" p={clamp((f - R3.nombre) / 10) * (1 - clamp((f - R3.cruza + 18) / 6))} color={COLORES.acento} />}
        {f >= R3.cruza && <Senal plano={pl} en={[PORTAL.centro[0], 1.5, PORTAL.centro[2]]} texto="PORTAL DEL END" p={clamp((f - R3.portal) / 12)} dx={0} dy={-230} color={COLORES.principal} />}
      </>
    );
  },
  sonidos: () => [...en([10, 25, 40], "picar", 0.4), ...en([R3.nombre], "pop", 0.35), ...en([R3.cruza - 4], "zumbido", 0.35), ...en([R3.portal], "brillo", 0.45)],
};

// ================================================================= 4. Un bloque, otro, otro más.
// voz: «Un bloque» f 6–26 · «otro» 33–49 · «otro más» 56–74. Tres cortes, un bloque roto en cada uno, al ritmo de la voz.
const R4 = { b1: 20, b2: 44, b3: 67, c1: 29, c2: 52 };
const camara4 = (f: number): { pos: V3; mira: V3 } =>
  f < R4.c1 ? { pos: mano([-1.9, 1.3, -3.9], f), mira: [0.3, 1.3, -6.6] } : f < R4.c2 ? { pos: mano([2.6, 0.7, -4.4], f), mira: [0.6, 1.5, -6.6] } : { pos: mano([0.9, 2.3, -3.2], f), mira: [-0.6, 1.2, -6.6] };
export const OtroBloque: Animacion = {
  plano: (f) => {
    const n = f >= R4.b3 ? 3 : f >= R4.b2 ? 2 : f >= R4.b1 ? 1 : 0;
    const objetivo = ROTOS[Math.min(2, n)];
    const golpeF = [R4.b1, R4.b2, R4.b3][Math.min(2, n)];
    const c = camara4(f);
    const p = anteBloque(objetivo);
    return dentro(f, {
      ...c, miraV: c.mira, fov: 48, fovV: 72,
      pico: pico(p, Math.PI, POSE.picar(f, golpeF, 12)),
      quitados: ROTOS.slice(0, n).map(claveB),
      grietas: n < 3 ? [{ en: objetivo, k: clamp(1 - (golpeF - f) / 24) }] : [],
      particulas: [R4.b1, R4.b2, R4.b3].flatMap((g, i) => rompe(ROTOS[i], f - g, 40 + i * 3)),
    });
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return (
      <>
        {[R4.b1, R4.b2, R4.b3].map((g, i) => (
          <Etiqueta key={i} plano={pl} en={suma(centro(ROTOS[i]), [0, 0.1, 0.6])} texto={["1", "2", "3"][i]} p={f >= g && f < [R4.c1, R4.c2, 999][i] ? clamp((f - g) / 6) : 0} color={COLORES.acento} tam={96} />
        ))}
      </>
    );
  },
  sonidos: () => [...en([R4.b1 - 12, R4.b2 - 12, R4.b3 - 12], "picar", 0.45), ...en([R4.b1, R4.b2, R4.b3], "romper", 0.7), ...en([R4.b1 + 1, R4.b2 + 1, R4.b3 + 1], "pop", 0.3)],
};

// ================================================================= 5. Entonces rompió una piedra… y algo salió de dentro.
// voz: «rompió una piedra» f 7–52 · «y algo salió de dentro» 65–105.
// A ras del suelo, de lado: Pico pica el bloque de abajo, que se rompe con una nube blanca. En el hueco oscuro se encienden
// dos ojos violetas… y sale algo. Corte a la cara de Pico.
const R5 = { golpe1: 22, rompe: 46, ojos: 58, asoma: 68, cara: 92 };
const B5 = ROTOS[3];
export const AlgoSalio: Animacion = {
  plano: (f) => {
    const asoma = clamp((f - R5.asoma) / 22);
    const l = lep([B5[0] + 0.05, 0, B5[2] + 0.05 + 0.95 * easeIO(asoma)], 0, {
      corre: f >= R5.asoma ? 0.5 : 0, aparece: f >= R5.ojos ? 1 : 0, ojos: f >= R5.ojos ? sube(f, R5.ojos, 6) * (1 - 0.6 * asoma) : 0, alza: 0.3 * asoma, fase: 2,
    });
    const base: Omit<Plano, "pos" | "mira"> = {
      pico: pico(anteBloque(B5), Math.PI, f < R5.rompe + 4 ? POSE.picar(f, R5.golpe1, R5.rompe - R5.golpe1, 1) : POSE.susto(f, sube(f, R5.cara - 4, 6) * 0.8), { cara: f >= R5.cara - 4 ? "susto" : "normal" }),
      quitados: [...ROTOS.slice(0, 3).map(claveB), ...(f >= R5.rompe ? [claveB(B5)] : [])],
      grietas: f < R5.rompe ? [{ en: B5, k: f < R5.golpe1 ? 0.2 : 0.6 }] : [],
      lepismas: [l],
      particulas: [...rompe(B5, f - R5.rompe, 51, true), ...(f >= R5.golpe1 && f < R5.golpe1 + 20 ? [fragmentos(centro(B5), f - R5.golpe1, 52, "#8E939E", 8, 0.6)] : [])],
      peligro: 0.5 * sube(f, R5.ojos, 10),
    };
    if (f < R5.cara) {
      const t = easeIO(f / R5.cara);
      return dentro(f, {
        ...base, pos: sacude(mezclaV([2.8, 0.95, -4.0], [2.35, 0.85, -4.55], t), f, 0.8 * pulso(f, R5.rompe, 10)), mira: [0, 0.6, -6.6], miraV: [-0.1, 0.6, -6.4], fov: 44, fovV: 66,
      });
    }
    const g = f - R5.cara;
    return dentro(f, { ...base, pos: mezclaV([0.95, 1.9, -6.2], [0.8, 1.88, -6.3], easeIO(g / 20)), mira: [-0.3, 1.72, -5.6], miraV: [-0.4, 1.7, -5.75], fov: 46, fovV: 76 });
  },
  sonidos: () => [...en([R5.golpe1, R5.rompe], "picar", 0.6), ...en([R5.rompe + 1], "romper", 0.75), ...en([R5.ojos], "zumbido", 0.4), ...en([R5.asoma], "correteo", 0.35),
    ...en([R5.asoma + 12], "siseo", 0.45), ...en([R5.cara], "susto", 0.45), ...en([R5.cara + 1], "latido", 0.5)],
};

// ================================================================= 6. Una lepisma: pequeña, gris y muy rápida.
// voz: «Una lepisma» f 6–31 · «pequeña» ≈44 · «gris» ≈62 · «muy rápida» 80–106.
// La lepisma de cerca, a ras del suelo, levanta la cabeza y sisea. Tres rótulos, uno detrás de otro. En «muy rápida»
// da una vuelta corriendo alrededor de Pico, que retrocede hasta el centro de la sala.
const R6 = { nombre: 6, pequena: 42, gris: 60, rapida: 80 };
const L6: V3 = [0.05, 0, -5.55];
/** Pico, apartado a la izquierda de la lepisma (fuera del primer plano). */
const P6: V3 = [-1.2, 0, -4.0];
const G6 = Math.atan2(L6[0] - P6[0], L6[2] - P6[2]);
const giraL6 = (f: number) => {
  // vuelta rápida alrededor de Pico: de la pared al sitio de la pelea
  const q = clamp((f - R6.rapida) / 26);
  const c: V3 = mezclaV(P6, P_LUCHA, q);
  const a = -Math.PI / 2 + q * Math.PI * 2.5;
  const r = 0.95 + 0.3 * Math.sin(q * Math.PI);
  return { pos: f < R6.rapida ? L6 : ([c[0] + Math.cos(a) * r, 0, c[2] + Math.sin(a) * r] as V3), giro: f < R6.rapida ? Math.PI * 0.15 : -a + Math.PI };
};
export const UnaLepisma: Animacion = {
  plano: (f) => {
    const g = giraL6(f);
    const vuelta = clamp((f - R6.rapida) / 26);
    const pp = mezclaV(P6, P_LUCHA, easeIO(vuelta));
    // primer plano de la lepisma a ras del suelo; en «muy rápida», corte seco a un plano general
    const cerca = f < R6.rapida;
    return dentro(f, {
      pos: cerca ? mezclaV([1.3, 0.36, -4.35], [0.85, 0.3, -4.6], easeIO(f / R6.rapida)) : mano([2.9, 2.0, -0.5], f),
      mira: cerca ? [0.05, 0.22, -5.55] : [0, 0.35, -4.0], miraV: cerca ? [0.05, 0.25, -5.55] : [-0.1, 0.35, -4.1], fov: cerca ? 40 : 48, fovV: cerca ? 64 : 76,
      pico: pico(pp, G6 + vuelta * Math.PI, vuelta > 0 && vuelta < 1 ? POSE.andar(f, 0.6) : { ...POSE.reposo(f), cabeza: [-0.35, 0] }, { cara: "susto" }),
      lepismas: [lep(g.pos, g.giro, { corre: f < R6.rapida ? 0.1 : 1, alza: f < R6.rapida ? 0.7 * sube(f, 4, 8) * (0.8 + 0.2 * Math.sin(f * 0.6)) : 0, fase: 2 })],
      quitados: abiertos(0),
      particulas: f >= R6.rapida ? [polvo(g.pos, (f - R6.rapida) % 9, 61 + Math.floor((f - R6.rapida) / 9), 5, 0.2)] : [],
    });
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    const l = pl.lepismas![0].pos;
    const etiqueta = (texto: string, desde: number, hasta: number, color: string) => (
      <Etiqueta plano={pl} en={arriba(l, 0.5)} texto={texto} p={f >= desde && f < hasta ? clamp((f - desde) / 8) : 0} color={color} tam={78} />
    );
    return (
      <>
        <Titular texto="LEPISMA" desde={R6.nombre} hasta={R6.pequena - 4} resalta="LEPISMA" color={COLORES.principal} />
        {etiqueta("PEQUEÑA", R6.pequena, R6.gris - 2, COLORES.acento)}
        {etiqueta("GRIS", R6.gris, R6.rapida - 2, "#C9CED8")}
        <Titular texto="¡MUY RÁPIDA!" desde={R6.rapida + 2} resalta="RÁPIDA" color={COLORES.acento} />
      </>
    );
  },
  sonidos: () => [...en([R6.nombre + 2], "siseo", 0.55), ...en([R6.pequena, R6.gris], "pop", 0.35), ...en([R6.rapida], "correteo", 0.7), ...en([R6.rapida + 2], "espada", 0.25)],
};

// ================================================================= 7. Pico le dio un golpe… pero no murió.
// voz: «le dio un golpe» f 6–34 (golpe ≈25) · «pero no murió» 44–66.
// De lado: Pico, de cara al sur, golpea con el pico a la lepisma, que sale despedida y pierde 2 de sus 4 corazones.
// Se levanta y sisea.
const R7 = { barra: 8, golpe: 24, levanta: 44 };
const L7: V3 = [0.3, 0, -2.75];
export const NoMurio: Animacion = {
  plano: (f) => {
    const k = clamp((f - R7.golpe) / 10);
    const pos: V3 = f < R7.golpe ? L7 : [L7[0] + 0.1 * k, 0, L7[2] + 0.75 * easeIO(k)];
    return dentro(f, {
      pos: sacude(mano([2.9, 1.15, -2.0], f), f, 1.0 * pulso(f, R7.golpe, 10)), mira: [0.2, 0.6, -2.95], miraV: [0.2, 0.6, -2.95], fov: 46, fovV: 72,
      pico: pico(P_LUCHA, 0.08, f < R7.golpe + 8 ? POSE.picar(f, R7.golpe, 22, 0.9) : POSE.reposo(f)),
      lepismas: [lep(pos, Math.PI, { dano: pulso(f, R7.golpe, 10), salto: f >= R7.golpe ? 0.35 * Math.sin(Math.PI * k) : 0, vuelco: f >= R7.golpe ? Math.PI * 2 * easeIO(k) : 0, alza: f >= R7.levanta ? 0.8 * sube(f, R7.levanta, 6) : 0.2, corre: f >= R7.levanta ? 0.4 : 0.15, fase: 2 })],
      quitados: abiertos(0),
      particulas: f >= R7.golpe ? [golpe(arriba(L7, 0.3), f - R7.golpe, 71), polvo(L7, f - R7.golpe, 72, 8)] : [],
    });
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return <BarraMob plano={pl} en={arriba(pl.lepismas![0].pos, 0.85)} p={clamp((f - R7.barra) / 8)} perdidos={2 * clamp((f - R7.golpe) / 6)} aviso={f > R7.levanta ? 1 : 0} />;
  },
  sonidos: () => [...en([R7.barra], "pop", 0.3), ...en([R7.golpe], "golpe", 0.75), ...en([R7.golpe + 1], "siseo", 0.5), ...en([R7.levanta], "siseo", 0.6), ...en([R7.levanta + 2], "error", 0.35)],
};

// ================================================================= 8. Y ese fue su error.
// voz: f 7–43. Primer plano de Pico (cara de susto) con la lepisma herida delante, siseando. «SU ERROR».
const R8 = { titular: 14, ondas: 24 };
export const SuError: Animacion = {
  plano: (f) => dentro(f, {
    pos: mezclaV([1.45, 1.6, -1.6], [1.1, 1.75, -2.2], easeIO(f / 47)), mira: [0, 1.45, -3.8], miraV: [0.1, 1.2, -3.6], fov: 42, fovV: 66,
    pico: pico(P_LUCHA, 0.15, POSE.susto(f, 0.45), { cara: "susto" }),
    lepismas: [lep([0.45, 0, -2.05], Math.PI + 0.3, { alza: 0.9 + 0.1 * Math.sin(f * 0.8), corre: 0.25, fase: 2 })],
    quitados: abiertos(0),
    peligro: 0.45 + 0.2 * sube(f, R8.ondas, 8),
  }),
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Ondas plano={plano(f)} en={[0.45, 0.35, -1.9]} p={clamp((f - R8.ondas) / 22)} color={COLORES.principal} />
        <Titular texto="SU ERROR" desde={R8.titular} resalta="ERROR" color="#FF4D5E" />
      </>
    );
  },
  sonidos: () => [...en([R8.titular], "golpe", 0.5), ...en([R8.ondas], "siseo", 0.6), ...en([R8.ondas + 2], "zumbido", 0.45)],
};

// ================================================================= 9. Cuando una lepisma recibe un golpe, despierta a las que hay escondidas cerca.
// voz: «Cuando una lepisma recibe un golpe» f 5–63 · «despierta a las que hay escondidas cerca» 65–115.
// Plano alto de la sala: la lepisma herida lanza ondas y, una a una, las piedras infestadas de las paredes se encienden
// en violeta (las que estaban escondidas).
const R9 = { golpe: 22, ondas: 40, despierta: 66 };
const L9: V3 = [0.45, 0, -2.05];
export const Despierta: Animacion = {
  plano: (f) => {
    const d = sube(f, R9.despierta, 46);
    return dentro(f, {
      pos: mezclaV([0.9, 4.6, 4.2], [0.6, 5.1, 5.1], easeIO(f / 120)), mira: [0, 1.2, -4.2], miraV: [0, 0.8, -3.6], fov: 56, fovV: 84,
      pico: pico(P_LUCHA, 0.15, f < R9.golpe + 6 ? POSE.picar(f, R9.golpe, 26, 0.8) : POSE.reposo(f), { cara: "susto" }),
      lepismas: [lep(L9, Math.PI + 0.3, { alza: f >= R9.ondas ? 0.9 : 0.2, dano: pulso(f, R9.golpe, 10), corre: 0.2, fase: 2, ojos: sube(f, R9.ondas, 10) })],
      quitados: abiertos(0),
      aviso: { origen: arriba(L9, 0.3), radio: lerp(0.5, 15, d), k: 0.95 * sube(f, R9.despierta - 2, 8) },
      particulas: f >= R9.golpe ? [golpe(arriba(L9, 0.3), f - R9.golpe, 91)] : [],
    });
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return (
      <>
        <Ondas plano={pl} en={arriba(L9, 0.35)} p={clamp((f - R9.ondas) / 30) * (f < R9.ondas + 60 ? 1 : 0)} color={COLORES.principal} />
        <Ondas plano={pl} en={arriba(L9, 0.35)} p={clamp((f - R9.despierta) / 30) * (f < R9.despierta + 60 ? 1 : 0)} color={COLORES.principal} />
        <Titular texto="¡DESPIERTAN!" desde={R9.despierta + 4} resalta="DESPIERTAN" color={COLORES.principal} />
      </>
    );
  },
  sonidos: () => [...en([R9.golpe], "golpe", 0.55), ...en([R9.ondas], "siseo", 0.6), ...en([R9.ondas + 2, R9.despierta], "zumbido", 0.5), ...en([R9.despierta + 6], "brillo", 0.5), ...en([R9.despierta + 20], "latido", 0.5)],
};

// ================================================================= 10. Las paredes empezaron a moverse.
// voz: f 5–50. Cámara en mano junto a Pico: las piedras infestadas tiemblan y cae polvo de las paredes. Pico mira a todos lados.
export const ParedesVivas: Animacion = {
  plano: (f) => {
    const t = sube(f, 2, 10);
    return dentro(f, {
      pos: sacude(mezclaV([2.7, 1.25, -1.1], [2.2, 1.05, -1.6], easeIO(f / 55)), f, 0.55 * t), mira: [-0.6, 1.9, -6.0], miraV: [-0.4, 1.6, -5.6], fov: 54, fovV: 80,
      pico: pico(P_LUCHA, 0.15 + 0.9 * Math.sin(f * 0.09), { ...POSE.susto(f, 0.35), cabeza: [0.35, 0.5 * Math.sin(f * 0.12)] }, { cara: "susto" }),
      lepismas: [lep(L9, Math.PI + 0.3, { alza: 0.7, corre: 0.3, fase: 2, ojos: 0.5 })],
      quitados: abiertos(0),
      tiemblan: t,
      aviso: { origen: arriba(L9, 0.3), radio: 15, k: 0.45 + 0.15 * Math.sin(f * 0.3) },
      particulas: [cae([0, 5.7, -6.0], f, 101, 5.5, 34), cae([-6.0, 5.7, -1], f, 102, 4, 18), cae([6.0, 5.7, -2], f, 103, 4, 18)],
      peligro: 0.5 * t,
    });
  },
  sonidos: () => [...en([2], "temblor", 0.85), ...en([20], "correteo", 0.35), ...en([30], "temblor", 0.5), ...en([12], "latido", 0.5)],
};

// ================================================================= 11. Una. Cinco. Veinte.
// voz: «Una» f 5–15 · «Cinco» 24–41 · «Veinte» 48–66. En cada palabra se abren piedras de las paredes y salen lepismas
// (1, luego 4 más, luego 15 más), que corren hacia Pico. Un contador grande en el centro.
const R11 = { una: 5, cinco: 24, veinte: 48 };
/** Fotograma (de la escena 11) en el que se abre el bloque infestado k. */
const abre11 = (k: number) => (k === 0 ? R11.una : k < 5 ? R11.cinco + (k - 1) * 2 : R11.veinte + (k - 5) * 1.1);
export const UnaCincoVeinte: Animacion = {
  plano: (f) => {
    const paso = sube(f, R11.cinco - 2, 8) + sube(f, R11.veinte - 2, 10);
    const lepis: EstadoLepisma[] = [
      lep(L9, Math.PI + 0.3, { alza: 0.7, corre: 0.3, fase: 2 }),
      ...Array.from({ length: 20 }, (_, k) => lepDe(sale(INFESTADAS[k], f - abre11(k), corro(P_LUCHA, k + 1), 0.24), k + 1, f, P_LUCHA)).flat(),
    ];
    return dentro(f, {
      pos: sacude(mezclaV(mezclaV([3.3, 2.4, 0.9], [3.9, 3.0, 2.1], clamp(paso)), [4.5, 3.7, 3.4], clamp(paso - 1)), f, 0.5 * (pulso(f, R11.una, 8) + pulso(f, R11.cinco, 8) + pulso(f, R11.veinte, 12))),
      mira: [-0.6, 1.3, -3.6], miraV: [-0.6, 1.0, -3.4], fov: 56, fovV: 84,
      pico: pico(P_LUCHA, 0.15 + 0.6 * Math.sin(f * 0.08), { ...POSE.susto(f, 0.4), cabeza: [0.2, 0.4 * Math.sin(f * 0.13)] }, { cara: "susto" }),
      lepismas: lepis,
      quitados: [...ROTOS.map(claveB), ...INFESTADAS.slice(0, 20).filter((_, k) => f >= abre11(k)).map(claveB)],
      tiemblan: 0.7,
      aviso: { origen: P_LUCHA, radio: 15, k: 0.4 },
      particulas: INFESTADAS.slice(0, 20).flatMap((b, k) => rompe(b, f - abre11(k), 110 + k * 3, true)),
      peligro: 0.4 + 0.3 * clamp(paso / 2),
    });
  },
  Capa: () => (
    <>
      <Titular texto="1" desde={R11.una} hasta={R11.cinco - 6} escala={2.2} />
      <Titular texto="5" desde={R11.cinco} hasta={R11.veinte - 6} escala={2.4} color={COLORES.acento} resalta="5" />
      <Titular texto="20" desde={R11.veinte} escala={2.7} resalta="20" color="#FF4D5E" />
    </>
  ),
  sonidos: () => [...en([R11.una], "romper", 0.6), ...en([R11.una + 3], "siseo", 0.4), ...en([R11.cinco, R11.cinco + 4], "romper", 0.7), ...en([R11.cinco + 4], "correteo", 0.5),
    ...en([R11.veinte, R11.veinte + 5, R11.veinte + 10], "romper", 0.8), ...en([R11.veinte + 6], "correteo", 0.8), ...en([R11.veinte + 8], "siseo", 0.6), ...en([R11.veinte], "golpe", 0.4)],
};

// ================================================================= 12. Pico bajó a tres corazones.
// voz: «Pico bajó» f 6–22 · «a tres corazones» 26–51. Desde arriba: el corro de lepismas muerde a Pico una y otra vez;
// la barra de vida baja de 10 a 3 corazones, que parpadean.
const R12 = { barra: 3, fin: 30 };
const MORDISCOS = [6, 10, 13, 16, 19, 22, 25, 28];
export const TresCorazones: Animacion = {
  plano: (f) => {
    const a = (f / 56) * 0.7;
    const dano = Math.max(...MORDISCOS.map((m) => pulso(f, m, 4)));
    return dentro(f, {
      pos: [P_LUCHA[0] + Math.sin(a + 0.4) * 2.4, 5.2, P_LUCHA[2] + Math.cos(a + 0.4) * 2.4], mira: arriba(P_LUCHA, 0.4), fov: 58, fovV: 84,
      pico: pico(P_LUCHA, 0.2 * Math.sin(f * 0.3), POSE.golpeado(f, 0.5 + 0.5 * dano, Math.sin(f) > 0 ? 1 : -1), { dano, cara: "susto" }),
      lepismas: [lep(corro(P_LUCHA, 0), 0, { corre: 0.8, alza: 0.6 }), ...enCorro(f, 1, 21, P_LUCHA, f < R12.fin + 8 ? 1 : 0.4)],
      quitados: abiertos(20),
      particulas: MORDISCOS.map((m, i) => golpe(suma(P_LUCHA, [0.3 * Math.sin(i * 2.1), 0.4, 0.3 * Math.cos(i * 2.1)]), f - m, 120 + i)),
      peligro: 0.7,
      destello: 0.18 * dano, colorDestello: "#FF2A3A",
    });
  },
  Capa: () => {
    const f = useCurrentFrame();
    const perdidos = 0.5 + MORDISCOS.filter((m) => f >= m).length * (6.5 / MORDISCOS.length);
    return <BarraVida desde={R12.barra} perdidos={Math.min(7, perdidos)} aviso={f > R12.fin ? 1 : 0} avisoN={3} texto="3 ❤" pTexto={0} />;
  },
  sonidos: () => [...en(MORDISCOS, "dano", 0.45), ...en([4], "correteo", 0.6), ...en([R12.fin + 2, R12.fin + 18], "latido", 0.75)],
};

// ================================================================= 13. Entonces se acordó de su espada de hierro: tenía Perdición de los artrópodos.
// voz: «Entonces se acordó de su» f 4–45 · «espada de hierro» 46–65 · «tenía» 74–83 · «Perdición de los artrópodos» 85–128.
// Primer plano de Pico: se le ocurre algo. Contrapicado: cambia el pico por la espada y la levanta; en «Perdición de los
// artrópodos» la espada se enciende con el brillo violeta del encantamiento y las lepismas retroceden.
const R13 = { idea: 30, espada: 46, encanto: 85 };
export const LaEspada: Animacion = {
  plano: (f) => {
    if (f < R13.espada) {
      return dentro(f, {
        pos: mezclaV([0.75, 1.85, -1.85], [0.6, 1.82, -2.15], easeIO(f / R13.espada)), mira: [0, 1.65, -3.8], fov: 40, fovV: 62,
        pico: pico(P_LUCHA, 0.1, { ...POSE.reposo(f), cabeza: [0.15 * sube(f, R13.idea, 6), 0] }, { cara: f >= R13.idea ? "contento" : "susto" }),
        lepismas: enCorro(f, 0, 21, P_LUCHA, 0.3),
        quitados: abiertos(20),
        destello: 0.35 * pulso(f, R13.idea, 10), colorDestello: "#FFF2C8",
      });
    }
    const g = f - R13.espada;
    const al = sube(g, 2, 14);
    const enc = sube(f, R13.encanto, 10);
    const e = pico(P_LUCHA, 0.1, POSE.alzar(f, al), { mano: "espada", encanto: enc, cara: "contento" });
    const punta = arriba(manoAlzada(e), 0.55);
    return dentro(f, {
      pos: mezclaV([-1.85, 0.6, -1.95], [-1.6, 0.55, -2.25], easeIO(g / 87)), mira: [-0.25, 2.0, -3.6], miraV: [-0.25, 1.9, -3.6], fov: 50, fovV: 76,
      pico: e,
      lepismas: enCorro(f, 0, 21, suma(P_LUCHA, [0, 0, 0]), 0).map((l) => ({ ...l, pos: suma(l.pos, [Math.sin(mirarA(P_LUCHA, l.pos)) * 0.5 * enc, 0, Math.cos(mirarA(P_LUCHA, l.pos)) * 0.5 * enc]) })),
      quitados: abiertos(20),
      luces: enc > 0 ? [{ pos: punta, color: [0.75, 0.5, 1.0], radio: 5, fuerza: 0.9 * enc, halo: false }] : [],
      particulas: [...(enc > 0 ? [runas(punta, f, 131, 0.45, 22), destellos(punta, f - R13.encanto, 132, "#D9C6FF", 16, 0.5)] : []), ...(g < 12 ? [destellos(manoAlzada(e), g, 133, "#FFFFFF", 8, 0.3)] : [])],
      destello: 0.25 * pulso(f, R13.encanto, 10), colorDestello: "#B08CFF",
    });
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return (
      <>
        {f >= R13.espada && f < R13.encanto - 4 && <Etiqueta plano={pl} en={arriba(manoAlzada(pl.pico!), 1.0)} texto="ESPADA DE HIERRO" p={clamp((f - R13.espada - 3) / 8)} color="#E4E9EF" tam={70} />}
        <Titular texto={"PERDICIÓN DE\nLOS ARTRÓPODOS"} desde={R13.encanto} resalta="PERDICIÓN" color={COLORES.principal} />
      </>
    );
  },
  sonidos: () => [...en([R13.idea], "brillo", 0.45), ...en([R13.espada + 2], "espada", 0.6), ...en([R13.espada + 6], "pop", 0.3), ...en([R13.encanto], "encantamiento", 0.75), ...en([R13.encanto + 10], "siseo", 0.35)],
};

// ================================================================= 14. Una lepisma solo tiene 4 corazones de vida. Con ese encantamiento, caían de un solo golpe.
// voz: «Una lepisma solo tiene» f 4–38 · «4 corazones de vida» 40–76 · «Con ese encantamiento» 85–115 · «caían de un solo golpe» 118–155 (golpe ≈144).
// Primero, una lepisma de cerca con su vida encima (4 corazones). Luego Pico, con la espada brillando, le da un tajo:
// los 4 corazones se rompen a la vez y la lepisma desaparece en una nube.
const R14 = { barra: 40, corte: 80, encanto: 86, tajo: 128, golpe: 144 };
const L14: V3 = [0.35, 0, -2.45];
export const UnSoloGolpe: Animacion = {
  plano: (f) => {
    const viva = f < R14.golpe;
    const l14 = viva ? [lep(L14, Math.PI + 0.1, { alza: 0.5 + 0.3 * Math.sin(f * 0.25), corre: 0.2, fase: 2, dano: 0 })] : [];
    const otras = enCorro(f, 4, 14, P_LUCHA, 0.2).filter((l) => Math.hypot(l.pos[0] - L14[0], l.pos[2] - L14[2]) > 0.9);
    if (f < R14.corte) {
      return dentro(f, {
        pos: mezclaV([1.9, 0.5, -2.75], [1.55, 0.42, -2.62], easeIO(f / R14.corte)), mira: [0.3, 0.3, -2.45], miraV: [0.3, 0.35, -2.5], fov: 42, fovV: 70, kV: 1.7,
        pico: pico(P_LUCHA, 0.1, POSE.guardia(f), { mano: "espada", encanto: 0.5 }),
        lepismas: [...l14, ...otras.filter((l) => Math.hypot(l.pos[0] - L14[0], l.pos[2] - L14[2]) > 2.2)],
        quitados: abiertos(20),
      });
    }
    const p = clamp((f - R14.tajo) / 26);
    const e = pico(P_LUCHA, 0.1, f < R14.tajo ? POSE.guardia(f) : POSE.tajo(f, p), { mano: "espada", encanto: 0.6 + 0.4 * sube(f, R14.encanto, 8) });
    return dentro(f, {
      pos: sacude(mezclaV([2.7, 1.5, -0.6], [2.4, 1.3, -1.0], easeIO((f - R14.corte) / 80)), f, 1.2 * pulso(f, R14.golpe, 10)), mira: [0.1, 0.9, -3.1], miraV: [0.1, 0.8, -3.0], fov: 48, fovV: 74,
      pico: e,
      lepismas: [...l14, ...otras],
      quitados: abiertos(20),
      luces: [{ pos: suma(P_LUCHA, [-0.3, 1.2, 0.6]), color: [0.75, 0.5, 1.0], radio: 4.5, fuerza: 0.6 * (e.encanto ?? 0), halo: false }],
      particulas: [runas(suma(P_LUCHA, [-0.35, 1.2, 0.55]), f, 141, 0.5, 18), ...(f >= R14.golpe ? [puf(arriba(L14, 0.25), f - R14.golpe, 142, 34), chispas(arriba(L14, 0.3), f - R14.golpe, 143), destellos(arriba(L14, 0.3), f - R14.golpe, 144, "#D9C6FF", 14, 0.5)] : [])],
      destello: 0.3 * pulso(f, R14.golpe, 8), colorDestello: "#B08CFF",
    });
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return (
      <>
        <BarraMob plano={pl} en={arriba(L14, 0.85)} p={f < R14.golpe + 10 ? clamp((f - R14.barra) / 8) : 0} perdidos={4 * clamp((f - R14.golpe) / 6)} />
        <Impacto plano={pl} en={arriba(L14, 0.6)} p={clamp((f - R14.golpe) / 22)} texto="¡ZAS!" color={COLORES.principal} />
      </>
    );
  },
  sonidos: () => [...en([R14.barra], "pop", 0.4), ...en([R14.encanto], "encantamiento", 0.5), ...en([R14.tajo + 8], "espada", 0.7), ...en([R14.golpe], "golpe", 0.6), ...en([R14.golpe + 1], "puf", 0.75)],
};

// ================================================================= 15. Una tras otra, hasta la última.
// voz: «Una» f 5–13 · «tras» 15–24 · «otra» 26–31 · «hasta la última» 39–62.
// La cámara gira alrededor de Pico, que da tajos a un lado y a otro: las lepismas desaparecen una a una, al ritmo de la voz.
const MUERTES = [9, 19, 29, 38, 44, 50, 55, 60];
const VICTIMAS: V3[] = MUERTES.map((_, i) => corro(P_LUCHA, i + 2, 1.05, 0.4));
export const HastaLaUltima: Animacion = {
  plano: (f) => {
    const a = 0.6 + (f / 67) * 1.6;
    // a quién mira Pico: a la siguiente víctima
    const i = Math.min(MUERTES.length - 1, MUERTES.findIndex((m) => f < m + 3) === -1 ? MUERTES.length - 1 : MUERTES.findIndex((m) => f < m + 3));
    const objetivo = VICTIMAS[i];
    const giro = mirarA(P_LUCHA, objetivo);
    const anterior = i > 0 ? MUERTES[i - 1] + 3 : -6;
    const p = clamp((f - (MUERTES[i] - 6)) / 16);
    return dentro(f, {
      pos: [P_LUCHA[0] + Math.sin(a) * 3.3, 1.7, P_LUCHA[2] + Math.cos(a) * 3.3], mira: arriba(P_LUCHA, 0.8), fov: 50, fovV: 76,
      pico: pico(P_LUCHA, lerp(i > 0 ? mirarA(P_LUCHA, VICTIMAS[i - 1]) : giro, giro, sube(f, anterior, 5)), POSE.tajo(f, p), { mano: "espada", encanto: 1 }),
      lepismas: VICTIMAS.flatMap((v, k) => (f < MUERTES[k] ? [lep(v, mirarA(v, P_LUCHA), { alza: 0.5, corre: 0.5, fase: k * 1.3, dano: 0 })] : [])),
      quitados: abiertos(20),
      luces: [{ pos: arriba(P_LUCHA, 1.3), color: [0.75, 0.5, 1.0], radio: 4.5, fuerza: 0.6, halo: false }],
      particulas: MUERTES.flatMap((m, k) => (f >= m && f < m + 30 ? [puf(arriba(VICTIMAS[k], 0.25), f - m, 150 + k, 26), chispas(arriba(VICTIMAS[k], 0.3), f - m, 160 + k)] : [])),
    });
  },
  sonidos: () => [...en(MUERTES.map((m) => m - 3), "espada", 0.45), ...en(MUERTES, "puf", 0.55)],
};

// ================================================================= 16. Y las paredes se quedaron quietas.
// voz: f 5–61. Calma: plano general que se aleja despacio; el humo se posa. Pico, cansado, baja la espada y sonríe.
export const Quietas: Animacion = {
  plano: (f) => dentro(f, {
    pos: mezclaV([3.2, 2.2, 0.4], [4.4, 2.9, 2.6], easeIO(f / 67)), mira: [-0.2, 1.1, -4.2], miraV: [-0.2, 0.9, -4.0], fov: 52, fovV: 78,
    pico: pico(P_LUCHA, 0.35, { ...POSE.reposo(f), brazoD: [0.25, 0.12], cabeza: [0.1 * Math.sin(f / 20), 0.15] }, { mano: "espada", encanto: 0.4, cara: f > 30 ? "contento" : "cansado" }),
    quitados: abiertos(20),
    particulas: [humo(arriba(P_LUCHA, -0.2), f + 40, 171, 10), polvo(P_LUCHA, 20 + f * 0.4, 172, 10, 1.4)],
  }),
  sonidos: () => [...en([10], "paso", 0.2)],
};

// ================================================================= 17. Si ves una lepisma, no la dejes herida: o la matas de un golpe, o te alejas.
// voz: «Si ves una lepisma, no la dejes herida» f 6–68 · «o la matas de un golpe» 76–107 · «o te alejas» 113–133.
// Una lepisma herida (2 de 4 corazones) con un aspa roja: así no. Pico la mata de un tajo (✓ «DE UN GOLPE»).
// Corte: Pico sale de la sala por la puerta del este y deja atrás a otra lepisma (✓ «ALÉJATE»).
const R17 = { herida: 28, cruz: 40, tajo: 82, golpe: 96, check1: 100, aleja: 112, check2: 120 };
const L17: V3 = [0.4, 0, -2.5];
const P17B: V3 = [5.2, 0, 0];
export const NoLaDejesHerida: Animacion = {
  plano: (f) => {
    if (f < R17.aleja) {
      const viva = f < R17.golpe;
      const p = clamp((f - R17.tajo) / 22);
      return dentro(f, {
        pos: sacude(mano([2.6, 1.35, -0.9], f), f, pulso(f, R17.golpe, 10)), mira: [0.2, 0.8, -3.1], miraV: [0.2, 0.7, -3.0], fov: 46, fovV: 72,
        pico: pico(P_LUCHA, 0.1, f < R17.tajo ? POSE.guardia(f) : POSE.tajo(f, p), { mano: "espada", encanto: 0.8 }),
        lepismas: viva ? [lep(L17, Math.PI + 0.15, { alza: 0.7 + 0.2 * Math.sin(f * 0.4), corre: 0.3, fase: 2, dano: 0.25 + 0.15 * Math.sin(f * 0.5) })] : [],
        quitados: abiertos(20),
        particulas: f >= R17.golpe ? [puf(arriba(L17, 0.25), f - R17.golpe, 171, 30), chispas(arriba(L17, 0.3), f - R17.golpe, 172)] : [],
      });
    }
    const g = f - R17.aleja;
    const pp: V3 = [lerp(3.2, 7.6, g / 25), 0, 0];
    return dentro(f, {
      pos: [11.5, 1.5, 0.15], mira: [4.5, 0.8, -0.2], fov: 46, fovV: 70,
      pico: pico(pp, Math.PI / 2, POSE.andar(f), { mano: "espada", encanto: 0.4 }),
      lepismas: [lep([1.2, 0, -0.6], Math.PI / 2, { alza: 0.6, corre: 0.3, dano: 0.3 })],
      quitados: abiertos(20),
    });
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return (
      <>
        <Titular texto="NO LA DEJES HERIDA" desde={8} hasta={R17.tajo - 4} resalta="HERIDA" color="#FF4D5E" />
        {f < R17.golpe && <BarraMob plano={pl} en={arriba(L17, 0.85)} p={clamp((f - R17.herida) / 8)} perdidos={2} aviso={1} />}
        {f < R17.tajo && <Cruz plano={pl} en={arriba(L17, 0.3)} tam={150} p={clamp((f - R17.cruz) / 12)} />}
        {f < R17.aleja && <Check plano={pl} en={arriba(L17, 0.4)} tam={150} p={clamp((f - R17.check1) / 10)} />}
        {f < R17.aleja && <Etiqueta plano={pl} en={arriba(L17, 1.2)} texto="DE UN GOLPE" p={clamp((f - R17.check1 - 2) / 8)} color={COLORES.acento} tam={70} />}
        {f >= R17.aleja && <Check plano={pl} en={arriba(P17B, 2.6)} tam={130} p={clamp((f - R17.check2) / 10)} />}
        {f >= R17.aleja && <Etiqueta plano={pl} en={arriba(P17B, 3.4)} texto="ALÉJATE" p={clamp((f - R17.check2 - 2) / 8)} color={COLORES.acento} tam={70} />}
      </>
    );
  },
  sonidos: () => [...en([R17.herida], "pop", 0.3), ...en([R17.cruz], "error", 0.45), ...en([R17.tajo + 8], "espada", 0.6), ...en([R17.golpe], "puf", 0.7), ...en([R17.check1], "acierto", 0.5),
    ...en([R17.aleja + 2, R17.aleja + 9, R17.aleja + 16], "paso", 0.3), ...en([R17.check2], "acierto", 0.5)],
};

// ================================================================= 18. Y ojo: no solo viven en las fortalezas, también se esconden en las montañas.
// voz: «Y ojo» f 5–16 · «no solo viven en las fortalezas» 24–71 · «también se esconden en las montañas» 79–131.
// La cámara sale de la sala hacia arriba (FORTALEZAS ✓). Corte a unas montañas nevadas de día: la cámara vuela hacia
// un acantilado y una de sus piedras brilla en violeta (MONTAÑAS ✓).
const R18 = { ojo: 5, fortaleza: 30, corte: 75, montana: 84, brilla: 98 };
export const Montanas: Animacion = {
  plano: (f) => {
    if (f < R18.corte) {
      const s = sube(f, R18.ojo, 20);
      return dentro(f, {
        pos: mezclaV([1.6, 1.8, -1.2], [0.4, 5.4, 5.6], s), mira: mezclaV([0, 1.4, -3.8], [0, 0.4, -2.8], s), miraV: mezclaV([0, 1.2, -3.8], [0, 0.2, -2.6], s), fov: lerp(48, 64, s), fovV: lerp(72, 90, s),
        pico: pico(P_LUCHA, 0.2, POSE.reposo(f), { mano: "espada", encanto: 0.3 }),
        quitados: abiertos(20),
        aviso: { origen: P_LUCHA, radio: 15, k: 0.55 * sube(f, R18.fortaleza, 10) },
        negro: sube(f, R18.corte - 5, 5),
      });
    }
    const g = f - R18.corte;
    const t = easeIO(g / 61);
    const inf = MONTE.infestada;
    const objetivo: V3 = [inf[0], inf[1] + 0.5, inf[2] + 0.5];
    return {
      hora: 0.36, niebla: [60, 150], kV: 1.15, fovV: 72,
      pos: mezclaV([inf[0] + 18, inf[1] + 9, inf[2] + 34], [inf[0] + 7, inf[1] + 3.5, inf[2] + 13], t), mira: mezclaV([inf[0] - 4, inf[1] + 8, inf[2] - 8], objetivo, t), fov: 52,
      aviso: { origen: objetivo, radio: 1.2, k: sube(g, R18.brilla - R18.corte, 8) * (0.8 + 0.2 * Math.sin(f * 0.3)) },
      negro: 1 - sube(g, 0, 6),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    const inf = MONTE.infestada;
    const objetivo: V3 = [inf[0], inf[1] + 0.5, inf[2] + 0.5];
    return f < R18.corte ? (
      <>
        <Titular texto="¡OJO!" desde={R18.ojo} hasta={R18.fortaleza - 6} resalta="OJO" color={COLORES.acento} />
        <Titular texto="FORTALEZAS ✓" desde={R18.fortaleza} hasta={R18.corte - 6} resalta="FORTALEZAS" color={COLORES.texto} />
      </>
    ) : (
      <>
        <Titular texto="MONTAÑAS ✓" desde={R18.montana} resalta="MONTAÑAS" color={COLORES.texto} />
        <Ondas plano={pl} en={objetivo} p={clamp((f - R18.brilla) / 28) * (f < R18.brilla + 50 ? 1 : 0)} color={COLORES.principal} />
      </>
    );
  },
  sonidos: () => [...en([R18.ojo], "pop", 0.4), ...en([R18.fortaleza], "acierto", 0.45), ...en([R18.corte - 4], "zumbido", 0.3), ...en([R18.corte], "viento", 0.55), ...en([R18.montana], "acierto", 0.45), ...en([R18.brilla], "brillo", 0.5), ...en([R18.brilla + 4], "siseo", 0.35)],
};

// ================================================================= 19. ¿Tú habrías seguido picando?
// voz: f 7–41. Pico ante la pared con el pico en alto, duda y mira a cámara encogiéndose de hombros. Las piedras laten.
export const SeguidoPicando: Animacion = {
  plano: (f) => {
    const duda = sube(f, 14, 10);
    const pose = f < 14 ? POSE.enAlto(f) : { ...POSE.hombros(f, duda), cabeza: [0.05, 0.9 * duda] as [number, number] };
    return dentro(f, {
      pos: mezclaV([2.6, 2.0, -2.4], [2.2, 1.95, -2.8], easeIO(f / 46)), mira: [-0.2, 1.25, -5.9], miraV: [-0.2, 1.15, -5.7], fov: 46, fovV: 70,
      pico: pico(anteBloque([0, 1, -7]), Math.PI, pose, { cara: f > 20 ? "susto" : "normal" }),
      quitados: ROTOS.slice(0, 3).map(claveB),
      aviso: { origen: [0, 1, -6.6], radio: 4.5, k: 0.25 + 0.15 * Math.sin(f * 0.25) },
      tiemblan: 0.12,
    });
  },
  Capa: () => <Titular texto={"¿TÚ HABRÍAS\nSEGUIDO PICANDO?"} desde={6} resalta="PICANDO" color={COLORES.acento} />,
  sonidos: () => [...en([6], "pop", 0.35), ...en([18], "zumbido", 0.25)],
};

// ================================================================= 20. Dímelo en comentarios y sígueme.
// voz: «Dímelo en comentarios» f 5–33 · «y sígueme» 35–49. Pico saluda en el centro de la sala; aparece el botón.
export const DimeloSigueme: Animacion = {
  plano: (f) => dentro(f, {
    pos: mezclaV([0.9, 1.75, 2.4], [0.6, 1.7, 1.8], easeIO(f / 54)), mira: [0, 1.4, -1.2], miraV: [0, 1.0, -1.2], fov: 44, fovV: 70,
    pico: pico([0, 0, -1.2], 0.12, POSE.saludar(f), { mano: "espada", encanto: 0.6, cara: "contento" }),
    quitados: abiertos(20),
    particulas: [runas([-0.3, 1.2, -1.0], f, 201, 0.5, 10)],
  }),
  Capa: () => <BotonSeguir desde={35} />,
  sonidos: () => [...en([6], "pop", 0.35), ...en([35], "acierto", 0.5)],
};

// ================================================================= 21. Y la próxima vez que rompas una piedra… mira bien si está viva.
// voz: «Y la próxima vez que rompas una piedra» f 5–62 · «mira bien si está viva» 72–111.
// Pico pica otra piedra de la pared; la cámara se acerca hasta el plano del principio. En «mira bien si está viva»
// la piedra late en violeta y tiembla un poco… y el vídeo vuelve a empezar.
const R21 = { golpe1: 24, golpe2: 44, mira: 72, titular: 82 };
export const MiraSiEstaViva: Animacion = {
  plano: (f, d) => {
    const t = easeIO(clamp(f / (d - 6)));
    const late = sube(f, R21.mira, 14);
    return bucle(f, {
      pos: mezclaV(mano([1.3, 2.6, -1.4], f), mano(CAM_BUCLE, f, 0.6), t), mira: mezclaV([-2.6, 1.1, -6.4], MIRA_BUCLE, t), miraV: mezclaV([-2.6, 1.05, -6.2], [-3.0, 1.15, -6.2], t), fov: lerp(54, 46, t),
      pico: pico(P_GANCHO, Math.PI, f < R21.golpe2 + 6 ? POSE.picar(f, R21.golpe1, R21.golpe2 - R21.golpe1) : POSE.enAlto(f)),
      grietas: [{ en: GANCHO, k: f < R21.golpe1 ? 0 : f < R21.golpe2 ? 0.15 : 0.3 }],
      aviso: { origen: centro(GANCHO), radio: 0.9, k: late * (0.35 + 0.1 * Math.sin(f * 0.15)) },
      tiemblan: 0.18 * late,
      particulas: [R21.golpe1, R21.golpe2].flatMap((g, i) => (f >= g && f < g + 20 ? [fragmentos(centro(GANCHO), f - g, 210 + i, "#8E939E", 8, 0.6)] : [])),
    });
  },
  Capa: () => <Titular texto="¿ESTÁ VIVA?" desde={R21.titular} resalta="VIVA" color={COLORES.principal} />,
  sonidos: () => [...en([R21.golpe1, R21.golpe2], "picar", 0.55), ...en([R21.mira], "zumbido", 0.4), ...en([R21.mira + 10], "latido", 0.45), ...en([R21.titular], "pop", 0.3)],
};

export const ANIMACIONES: Record<string, Animacion> = {
  PiedrasVivas, MedioCorazon, EnLaFortaleza, OtroBloque, AlgoSalio, UnaLepisma, NoMurio, SuError, Despierta, ParedesVivas, UnaCincoVeinte,
  TresCorazones, LaEspada, UnSoloGolpe, HastaLaUltima, Quietas, NoLaDejesHerida, Montanas, SeguidoPicando, DimeloSigueme, MiraSiEstaViva,
};
