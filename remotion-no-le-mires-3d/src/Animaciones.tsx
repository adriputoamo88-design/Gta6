// Una animación por escena del guion. Cada una define:
//  - plano(f, dur): qué ve la cámara en el fotograma f de la escena (mundo 3D, Pico, el Enderman, partículas…);
//  - Capa: los textos y gráficos 2D que van encima;
//  - sonidos: efectos sincronizados.
// El nombre de cada export debe coincidir con "animacion" en data/guion.json y estar en data/animaciones.json.
// Los fotogramas clave (locales a cada escena) salen de las pausas de la voz: están comentados en cada escena y en NOTAS.md.
import React from "react";
import { useCurrentFrame } from "remotion";
import { BotonSeguir, Check, Contorno, Etiqueta, Mirada, Regla, Titular, clamp, easeIO, mezclaV } from "./componentes";
import { COLORES, useLayout } from "./estilo";
import { ENDER0, HUECO, PICO0, REFUGIO, RIO } from "./mundo/mapa";
import { posOjosEnder } from "./mundo/luz";
import type { Emisor, EstadoEnder, EstadoPico, Plano, Pose, PoseEnder, V3 } from "./mundo/tipos";

const VERDE = "#4ADE80";
const ROJO = "#FF3B3B";

export type Escena = { id: string; texto: string; animacion: string };
export type CapaProps = { dur: number; escena: Escena; plano: (f: number) => Plano };
export type Efecto = "teletransporte" | "chillido" | "temblor" | "latido" | "golpe" | "chapuzon" | "dano" | "paso" | "carrera" | "brillo" | "pop" | "acierto" | "viento" | "susto" | "zumbido" | "colocar" | "quemadura";
export type Sonido = { f: number; efecto: Efecto; volumen: number };
export type Animacion = { plano: (f: number, dur: number) => Plano; Capa?: React.FC<CapaProps>; sonidos?: (dur: number) => Sonido[] };

// ---------------------------------------------------------------- ayudas
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mirarA = (desde: V3, hacia: V3) => Math.atan2(hacia[0] - desde[0], hacia[2] - desde[2]);
const en = (frames: number[], efecto: Efecto, volumen: number): Sonido[] => frames.map((f) => ({ f: Math.max(0, Math.round(f)), efecto, volumen }));
const cada = (desde: number, hasta: number, paso: number) => { const r: number[] = []; for (let f = desde; f < hasta; f += paso) r.push(f); return r; };
const suma = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const arriba = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
/** Dirección horizontal (unitaria) de a hacia b. */
const dir = (a: V3, b: V3): V3 => { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1; return [dx / l, 0, dz / l]; };
/** Perpendicular a la derecha de una dirección horizontal. */
const derecha = (d: V3): V3 => [-d[2], 0, d[0]];
/** Sacudida de cámara (k = intensidad). */
const sacude = (p: V3, f: number, k: number): V3 => [p[0] + k * 0.07 * Math.sin(f * 2.7), p[1] + k * 0.05 * Math.cos(f * 3.3), p[2] + k * 0.07 * Math.sin(f * 2.1 + 1)];
/** Sube de 0 a 1 en `dura` fotogramas a partir de f0. */
const sube = (f: number, f0: number, dura: number) => easeIO(clamp((f - f0) / dura));
/** Teletransporte: aparece en fa (0→1 en 4 fotogramas) y desaparece en fd (1→0). */
const tp = (f: number, fa: number, fd = Infinity) => clamp((f - fa) / 4) * (1 - clamp((f - fd) / 4));
/** Recorrido por tramos: puntos [fotograma, posición]; entre ellos, suavizado. */
const ruta = (f: number, pts: [number, V3][]): V3 => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (f <= pts[i][0]) return mezclaV(pts[i - 1][1], pts[i][1], easeIO((f - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])));
  return pts[pts.length - 1][1];
};
/** Recorrido a velocidad constante (para correr: sin acelerar ni frenar entre tramos). */
const rutaLineal = (f: number, pts: [number, V3][]): V3 => {
  if (f <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (f <= pts[i][0]) return mezclaV(pts[i - 1][1], pts[i][1], (f - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
  return pts[pts.length - 1][1];
};

// ---------------------------------------------------------------- partículas
const portal = (pos: V3, f: number, semilla = 1, n = 16): Emisor => ({ tipo: "portal", pos, edad: f, n, radio: 0.8, alto: 2.9, semilla });
/** Partículas solo alrededor del cuerpo (para los primeros planos de la cara: así ninguna tapa los ojos). */
const portalBajo = (pos: V3, f: number, semilla = 1, n = 14): Emisor => ({ tipo: "portal", pos, edad: f, n, radio: 0.55, alto: 2.0, semilla });
const estallido = (pos: V3, edad: number, semilla = 5): Emisor => ({ tipo: "estallido", pos, edad, n: 48, alto: 2.9, fuerza: 1, semilla });
const chapuzon = (pos: V3, edad: number, fuerza = 1, semilla = 9): Emisor => ({ tipo: "chapuzon", pos, edad, n: 46, fuerza, radio: 0.5, semilla });
const vapor = (pos: V3, f: number, semilla = 3): Emisor => ({ tipo: "humo", pos, edad: f, n: 22, radio: 0.45, fuerza: 1.6, semilla });
const brillos = (pos: V3, f: number, radio: number, color: string, semilla = 7, n = 14): Emisor => ({ tipo: "destellos", pos, edad: f, n, radio, color, semilla });

// ---------------------------------------------------------------- la hora: del atardecer (0) a la noche (1)
type Hora = Pick<Plano, "cielo" | "ambiente" | "fondo" | "niebla">;
const mezclaColor = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((v, i) => Math.round(lerp(v, pb[i], t)).toString(16).padStart(2, "0")).join("");
};
const hora = (k: number): Hora => {
  const t = clamp(k);
  return {
    cielo: t,
    ambiente: [lerp(0.6, 0.2, t), lerp(0.47, 0.23, t), lerp(0.52, 0.4, t)],
    fondo: mezclaColor("#9C5A7A", "#0A1026", t),
    niebla: [lerp(30, 22, t), lerp(105, 78, t)],
  };
};
const NOCHE = hora(1);
/** Más oscuro, para los primeros planos del Enderman: así brillan más sus ojos. */
const OSCURO: Hora = { cielo: 1, ambiente: [0.13, 0.15, 0.29], fondo: "#070B1C", niebla: [14, 52] };
/** Paso suave entre dos luces. */
const mezclaHora = (a: Hora, b: Hora, t: number): Hora => ({
  cielo: lerp(a.cielo!, b.cielo!, t),
  ambiente: [0, 1, 2].map((i) => lerp(a.ambiente![i], b.ambiente![i], t)) as [number, number, number],
  fondo: mezclaColor(a.fondo!, b.fondo!, t),
  niebla: [lerp(a.niebla![0], b.niebla![0], t), lerp(a.niebla![1], b.niebla![1], t)],
});
/** Primer plano del Enderman a una hora dada: un poco más oscuro que el plano general. */
const oscuroA = (k: number): Hora => { const h = hora(k); return { ...h, ambiente: h.ambiente!.map((v) => v * 0.72) as [number, number, number] }; };

// ---------------------------------------------------------------- Pico
const POSE = {
  reposo: (f: number): Pose => ({ brazoD: [0.12 + Math.sin(f / 14) * 0.05, 0.08], brazoI: [-Math.sin(f / 14) * 0.06, 0.08], cabeza: [Math.sin(f / 30) * 0.05, 0] }),
  andar: (f: number, k = 1): Pose => {
    const s = Math.sin(f * 0.45) * k;
    return { piernaD: s * 0.7, piernaI: -s * 0.7, brazoI: [-s * 0.5, 0.08], brazoD: [s * 0.5, 0.08], salto: Math.abs(Math.cos(f * 0.45)) * 0.04 * k };
  },
  correr: (f: number): Pose => {
    const s = Math.sin(f * 0.75);
    return { piernaD: s * 1.0, piernaI: -s * 1.0, brazoI: [-s * 0.95, 0.14], brazoD: [s * 0.95, 0.14], inclina: 0.2, salto: Math.abs(Math.cos(f * 0.75)) * 0.1, cabeza: [-0.1, 0] };
  },
  /** Corre mirando hacia atrás, asustado. */
  huir: (f: number, giraCabeza = 0.9): Pose => ({ ...POSE.correr(f), cabeza: [-0.1, giraCabeza] }),
  /** Da un respingo: brazos arriba delante de la cara. */
  susto: (f: number, k: number): Pose => ({ brazoD: [1.25 * k + 0.1, 0.32 * k + 0.08], brazoI: [1.25 * k + 0.1, 0.32 * k + 0.08], cabeza: [-0.15 * k, 0.1 * Math.sin(f / 2.5) * k], salto: 0.12 * k * Math.max(0, Math.sin(Math.min(1, k) * Math.PI)), inclina: -0.08 * k }),
  /** Mira con atención: la cabeza un poco arriba, los brazos quietos. */
  mirar: (f: number, arribaK = 0.15, lado = 0): Pose => ({ ...POSE.reposo(f), cabeza: [-arribaK, lado + 0.03 * Math.sin(f / 13)] }),
  alrededor: (f: number): Pose => ({ ...POSE.reposo(f), brazoD: [0.35, 0.25], brazoI: [0.35, 0.25], cabeza: [0.02, 0.6 * Math.sin(f / 7)] }),
  /** Se le ocurre algo: un dedo arriba. */
  idea: (f: number, k: number): Pose => ({ brazoD: [2.7 * k, 0.15], brazoI: [0.15, 0.1], cabeza: [-0.2 * k, 0], salto: 0.06 * k * Math.max(0, Math.sin(k * Math.PI)) }),
  saludar: (f: number): Pose => ({ brazoI: [0.3, 2.55 + 0.35 * Math.sin(f / 3.5)], brazoD: [0.45, 0.1], cabeza: [0.05, 0], salto: 0.04 * Math.abs(Math.sin(f / 7)) }),
  /** Pone un bloque en lo alto: el brazo sube y golpea (g = 0..1 dentro del golpe). */
  colocar: (f: number, g: number): Pose => ({ brazoD: [2.35 + 0.45 * Math.sin(Math.PI * clamp(g)), 0.12], brazoI: [0.25, 0.1], cabeza: [-0.45, 0.04 * Math.sin(f / 9)], inclina: -0.06 }),
  /** Levanta el bloque que le falta hacia el tejado. */
  levantar: (f: number, k: number): Pose => ({ brazoD: [0.5 + 1.9 * k, 0.12], brazoI: [0.12, 0.1], cabeza: [-0.12 - 0.35 * k, 0.03 * Math.sin(f / 11)], inclina: -0.05 * k }),
  /** En el agua: brazos que reman despacio. */
  nadar: (f: number): Pose => ({ brazoD: [0.9 + 0.5 * Math.sin(f / 6), 0.55], brazoI: [0.9 - 0.5 * Math.sin(f / 6), 0.55], piernaD: 0.4 * Math.sin(f / 5), piernaI: -0.4 * Math.sin(f / 5), cabeza: [-0.05, 0] }),
  /** Salto de cabeza: los brazos por delante. */
  zambullida: (k: number): Pose => ({ brazoD: [2.8 * k, 0.1], brazoI: [2.8 * k, 0.1], inclina: 0.9 * k, piernaD: -0.3 * k, piernaI: -0.3 * k }),
  /** Agachado bajo el techo, tranquilo. */
  aSalvo: (f: number): Pose => ({ ...POSE.reposo(f), brazoD: [0.25, 0.3], brazoI: [0.25, 0.3], cabeza: [0.05, 0.15 * Math.sin(f / 12)] }),
};
const pico = (pos: V3, giro: number, pose: Pose, extra: Partial<EstadoPico> = {}): EstadoPico => ({ pos, giro, pose, mano: null, lampara: true, ...extra });
const ojosPico = (e: EstadoPico): V3 => [e.pos[0] + Math.sin(e.giro) * 0.3, e.pos[1] + 1.66 + (e.pose.salto ?? 0), e.pos[2] + Math.cos(e.giro) * 0.3];
/** Giro hacia una dirección que pasa por el camino más corto (para que no dé la vuelta entera). */
const giroHacia = (de: number, a: number, t: number) => { let d = a - de; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return de + d * t; };

// ---------------------------------------------------------------- el Enderman
const POSE_E = {
  quieto: (f: number): PoseEnder => ({ brazoD: [0.04 * Math.sin(f / 20), 0.05], brazoI: [0.04 * Math.sin(f / 20 + 1), 0.05], cabeza: [0.05 * Math.sin(f / 25), 0.12 * Math.sin(f / 37)] }),
  /** Ladea la cabeza, curioso. */
  curioso: (f: number, k = 1): PoseEnder => ({ ...POSE_E.quieto(f), cabeza: [0.08 * k, 0.35 * k * Math.sin(f / 30)] }),
  andar: (f: number, k = 1): PoseEnder => {
    const s = Math.sin(f * 0.22) * k;
    return { piernaD: s * 0.42, piernaI: -s * 0.42, brazoD: [-s * 0.3, 0.05], brazoI: [s * 0.3, 0.05], salto: Math.abs(Math.cos(f * 0.22)) * 0.04 * k, cabeza: [0.03, 0] };
  },
  /** Enfadado: los brazos se abren un poco, la cabeza se echa atrás. */
  enfado: (f: number, k = 1): PoseEnder => ({ brazoD: [0.25 * k, 0.28 * k + 0.05], brazoI: [0.25 * k, 0.28 * k + 0.05], cabeza: [-0.15 * k + 0.03 * Math.sin(f * 1.3), 0], inclina: 0.05 * k }),
  /** Retrocede dolorido. */
  dolor: (k: number): PoseEnder => ({ brazoD: [0.6 * k, 0.6 * k], brazoI: [0.6 * k, 0.6 * k], cabeza: [-0.3 * k, 0.2 * k], inclina: -0.15 * k }),
  /** Se agacha para pasar por debajo del techo… y no cabe. */
  choca: (f: number, k: number): PoseEnder => ({ brazoD: [0.9 * k, 0.2], brazoI: [0.9 * k, 0.2], cabeza: [0.35 * k + 0.05 * Math.sin(f * 1.4) * k, 0], inclina: 0.3 * k }),
};
const ender = (pos: V3, giro: number, pose: PoseEnder, extra: Partial<EstadoEnder> = {}): EstadoEnder => ({ pos, giro, pose, ...extra });

// ================================================================= lugares y planos que se repiten
/** El Enderman entre los árboles, mirando hacia el camino (hacia +z). */
const E_FRENTE = 0;
/** Plano muy cerrado de sus ojos (el principio y el final, para que el vídeo enlace en bucle). */
const OJOS_CAM: V3 = [ENDER0[0], 2.62, ENDER0[2] + 1.55];
const OJOS_MIRA: V3 = [ENDER0[0], 2.6, ENDER0[2]];
/** Dirección de Pico al Enderman y su perpendicular. */
const D0 = dir(PICO0, ENDER0);
const R0 = derecha(D0);
const GIRO_MIRA = mirarA(PICO0, ENDER0);
/** Pico mirando al tejado (al sur). */
const GIRO_TEJADO = 0;
/** Donde reaparece el Enderman: justo detrás de Pico (entre Pico y la pared de la casa). */
const E10: V3 = suma(suma(PICO0, D0, -1.45), R0, 0.55);
const GIRO_ATRAS = mirarA(PICO0, E10);
const ESTE = Math.PI / 2, OESTE = -Math.PI / 2, NORTE = Math.PI, SUR = 0;
/** El hueco del tejado (centro del bloque). */
const HUECO_C: V3 = [HUECO[0], HUECO[1] + 0.5, HUECO[2]];

// ================================================================= 1. No le mires a los ojos. Nunca.
// voz: «No le mires a los ojos.» f 0–48 · «Nunca.» f 59–79
// Primerísimo plano de los ojos en la oscuridad; en «Nunca» se encienden de golpe.
const R1 = { nunca: 59 };
export const NoLeMires: Animacion = {
  plano: (f) => {
    const t = easeIO(clamp(f / 58));
    const golpe = f >= R1.nunca ? Math.max(0, 1 - (f - R1.nunca) / 14) : 0;
    const acerca = sube(f, R1.nunca, 6);
    return {
      pos: sacude(suma(OJOS_CAM, [0, 0, -0.3 * t - 0.25 * acerca]), f, golpe * 0.8), mira: OJOS_MIRA, fov: 38, kV: 1, fovV: lerp(52, 66, acerca),
      ender: ender(ENDER0, E_FRENTE, POSE_E.quieto(f + 300), { ojos: 1.2 + 0.4 * t + 0.8 * acerca, ira: 0.25 * acerca, tiembla: 0.3 * acerca }),
      particulas: [portalBajo(ENDER0, f, 3)],
      destello: 0.35 * golpe, colorDestello: COLORES.principal,
      peligro: 0.5 + 0.25 * t + 0.25 * acerca,
      ...OSCURO,
    };
  },
  Capa: () => (
    <>
      <Titular texto={"NO LE MIRES\nA LOS OJOS"} desde={3} hasta={52} resalta="OJOS" color={COLORES.principal} />
      <Titular texto="NUNCA" desde={R1.nunca} escala={1.35} resalta="NUNCA" color={COLORES.principal} />
    </>
  ),
  sonidos: () => [...en([1], "latido", 0.7), ...en([R1.nunca], "golpe", 0.55), ...en([R1.nunca + 1], "zumbido", 0.35)],
};

// ================================================================= 2. Porque si lo haces… viene a por ti, y no hay forma de escapar.
// voz: «Porque si lo haces…» f 0–38 · «viene a por ti,» f 49–75 · «y no hay forma de escapar.» f 85–140
// Un adelanto: Pico huye de noche por el camino y el Enderman se teletransporta detrás de él, cada vez más cerca.
const X2 = -44;
const px2 = (f: number) => X2 + 0.16 * f;
const SALTOS2 = [{ f: 8, d: 6.0, z: -0.9 }, { f: 49, d: 4.4, z: 1.0 }, { f: 66, d: 3.4, z: -0.7 }, { f: 85, d: 2.5, z: 0.8 }, { f: 104, d: 1.8, z: -0.5 }, { f: 120, d: 1.25, z: 0.6 }];
const posTp2 = (k: number, f = SALTOS2[k].f): V3 => [px2(SALTOS2[k].f) - SALTOS2[k].d + 0.1 * (f - SALTOS2[k].f), 0, SALTOS2[k].z];
const salida2 = (k: number): V3 => (k === 0 ? [px2(0) - 9, 0, 0.4] : posTp2(k - 1, SALTOS2[k].f));
export const NoHayEscape: Animacion = {
  plano: (f) => {
    const px = px2(f);
    let k = -1;
    for (let i = 0; i < SALTOS2.length; i++) if (f >= SALTOS2[i].f) k = i;
    const ePos: V3 = k < 0 ? salida2(0) : posTp2(k, f);
    const fa = k < 0 ? -20 : SALTOS2[k].f;
    const p = pico([px, 0, 0.1], ESTE, POSE.huir(f, f % 36 < 12 ? -1.0 : -0.15), { susto: true });
    const cerca = k < 0 ? 0 : k / (SALTOS2.length - 1);
    const particulas: Emisor[] = [portal(ePos, f, 10, 18)];
    SALTOS2.forEach((s, i) => {
      if (f < s.f || f > s.f + 34) return;
      particulas.push(estallido(posTp2(i), f - s.f, 30 + i));
      particulas.push(estallido(salida2(i), f - s.f, 40 + i));
    });
    return {
      pos: [px + 3.2, 1.35, 2.6], mira: [px - 1.6, 1.35, 0], miraV: [px - 1.4, 1.4, 0], fov: 52, kV: 1.4, fovV: 72,
      pico: p,
      ender: ender(ePos, mirarA(ePos, p.pos), k < 0 ? POSE_E.enfado(f, 1) : { ...POSE_E.andar(f * 2.2, 1.3), brazoD: [0.25, 0.3], brazoI: [0.25, 0.3] }, { ira: 1, tiembla: 0.4, ojos: 2, aparece: tp(f, fa) }),
      particulas,
      destello: SALTOS2.reduce((m, s) => Math.max(m, f >= s.f ? 0.3 - (f - s.f) / 14 : 0), 0), colorDestello: COLORES.principal,
      peligro: 0.35 + 0.6 * cerca,
      ...NOCHE,
    };
  },
  Capa: () => <Titular texto="NO HAY ESCAPE" desde={92} resalta="ESCAPE" color={COLORES.principal} />,
  sonidos: () => [...en(cada(0, 144, 9), "paso", 0.28), ...en(SALTOS2.map((s) => s.f), "teletransporte", 0.5), ...en([96, 112, 128], "latido", 0.7)],
};

// ================================================================= 3. Pico estaba terminando su casa al anochecer.
// voz: f 0–75. Grúa al atardecer: la cámara baja sobre la casa mientras Pico pone los últimos bloques del alero.
// Pone tres bloques (f 22, 40, 58) moviéndose por el camino de este a oeste y se queda delante del hueco.
const R3 = { pone: [22, 40, 58] };
const X3 = [5.0, 4.0, 3.0];
const picoX3 = (f: number) => {
  if (f < R3.pone[0] - 6) return X3[0];
  for (let i = 1; i < 3; i++) if (f < R3.pone[i] - 6) return lerp(X3[i - 1], X3[i], sube(f, R3.pone[i - 1] + 3, 10));
  return lerp(X3[2], PICO0[0], sube(f, R3.pone[2] + 4, 12));
};
export const TerminandoCasa: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const px = picoX3(f);
    const golpe = R3.pone.reduce((m, p) => (f >= p - 6 && f < p + 4 ? (f - p + 6) / 10 : m), -1);
    const anda = R3.pone.some((p) => f >= p + 3 && f < p + 13) || (f >= R3.pone[2] + 4 && f < R3.pone[2] + 16);
    const alero = R3.pone.filter((p) => f >= p).length / 3;
    const pose = golpe >= 0 ? POSE.colocar(f, golpe) : anda ? POSE.andar(f, 0.7) : POSE.mirar(f, 0.35);
    return {
      pos: mezclaV([10.5, 10.0, -9.0], [6.6, 3.3, -4.4], t), mira: mezclaV([3.2, 1.5, 3.5], [3.4, 2.0, 1.0], t), miraV: mezclaV([3.0, 1.6, 3.0], [3.2, 2.1, 0.8], t),
      fov: 50, kV: 1.25, fovV: 70,
      pico: pico([px, 0, PICO0[2]], anda ? ESTE + 0.6 : GIRO_TEJADO, pose, { mano: "bloque", lampara: false }),
      particulas: R3.pone.filter((p) => f >= p && f < p + 25).map((p, i) => ({ tipo: "fragmentos", pos: [X3[i], 3.2, HUECO[2]], edad: f - p, n: 10, color: "#B8915A", semilla: 60 + i, fuerza: 0.6 }) as Emisor),
      progreso: { alero: alero - 0.001, ultimo: 0 },
      ...hora(0),
    };
  },
  sonidos: () => [...en(R3.pone, "colocar", 0.6), ...en([R3.pone[0] + 12, R3.pone[1] + 12, R3.pone[2] + 8, R3.pone[2] + 14], "paso", 0.25), ...en([0], "viento", 0.3)],
};

// ================================================================= 4. Solo le faltaba un bloque para el tejado.
// voz: f 0–62 · «un bloque» ≈ f 26–40. Contrapicado: el hueco del alero late con un contorno y Pico levanta el último bloque.
const R4 = { contorno: 14, levanta: 26 };
export const FaltaUnBloque: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const lev = sube(f, R4.levanta, 12);
    return {
      pos: mezclaV([0.1, 1.1, -3.3], [0.4, 0.95, -2.9], t), mira: [2.4, 2.6, 1.5], miraV: [2.3, 2.4, 1.3], fov: 54, kV: 1.15, fovV: 76,
      pico: pico(PICO0, GIRO_TEJADO + 0.15, POSE.levantar(f, lev), { mano: "bloque", lampara: false }),
      particulas: [brillos(HUECO_C, f, 0.55, "#E6C2FF", 70, 8)],
      progreso: { alero: 1, ultimo: 0 },
      ...hora(0.06),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Contorno plano={plano(f)} bloque={HUECO} p={clamp((f - R4.contorno) / 10)} />
        <Etiqueta plano={plano(f)} en={[HUECO[0] - 1.0, HUECO[1] + 1.55, HUECO[2] - 0.4]} texto="FALTA 1" p={clamp((f - R4.levanta - 4) / 10)} color={COLORES.acento} tam={60} />
      </>
    );
  },
  sonidos: () => [...en([R4.contorno], "brillo", 0.35), ...en([R4.levanta + 4], "pop", 0.4)],
};

// ================================================================= 5. Entonces lo vio: alto, negro y quieto entre los árboles.
// voz: «Entonces lo vio:» f 6–36 · «alto,» f 48–65 · «negro» f 71–87 · «y quieto entre los árboles.» f 95–138
// Por encima del hombro de Pico: entre los árboles, a contraluz del atardecer, una figura altísima. Regla en «alto» y zoom en «quieto».
const R5 = { gira: 6, alto: 48, negro: 71, quieto: 95 };
export const LoVio: Animacion = {
  plano: (f, d) => {
    const gira = sube(f, R5.gira, 16);
    const a = sube(f, 0, R5.quieto), b = sube(f, R5.quieto, 40);
    const cam = (atras: number, lado: number, y: number): V3 => arriba(suma(suma(PICO0, D0, -atras), R0, lado), y);
    const pos = mezclaV(cam(2.2, 1.0, 2.05), cam(2.0, 0.85, 2.15), a);
    const medio = arriba(mezclaV(PICO0, ENDER0, 0.62), 1.9);
    const cuerpo = arriba(ENDER0, 1.9);
    return {
      pos, mira: mezclaV(medio, cuerpo, b), miraV: mezclaV(arriba(mezclaV(PICO0, ENDER0, 0.55), 1.8), cuerpo, b), fov: lerp(50, 17, b), kV: 1.15, fovV: lerp(74, 28, b),
      pico: pico(PICO0, giroHacia(GIRO_TEJADO, GIRO_MIRA, gira), f < R5.gira ? POSE.levantar(f, 1) : POSE.mirar(f, 0.1), { mano: "bloque", lampara: false }),
      ender: ender(ENDER0, mirarA(ENDER0, PICO0) + 0.3 * (1 - sube(f, R5.quieto, 30)), POSE_E.quieto(f), { ojos: 1 + 0.6 * b }),
      particulas: [portal(ENDER0, f + 90, 7, 10)],
      peligro: 0.35 * b,
      progreso: { alero: 1, ultimo: 0 },
      ...hora(lerp(0.12, 0.26, f / d)),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return <Regla plano={plano(f)} base={[ENDER0[0] + 0.7, 0, ENDER0[2] + 0.2]} alto={2.9} p={clamp((f - R5.alto) / 14) * (1 - clamp((f - R5.quieto + 2) / 6))} texto={"CASI\n3 BLOQUES"} color={COLORES.principal} />;
  },
  sonidos: () => [...en([R5.gira], "viento", 0.35), ...en([R5.alto, R5.negro, R5.quieto + 10], "latido", 0.6), ...en([R5.quieto], "zumbido", 0.25)],
};

// ================================================================= 6. Un Enderman.
// voz: f 0–34. Contrapicado entre los árboles, con el atardecer detrás.
export const UnEnderman: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const gp = mirarA(ENDER0, PICO0);
    const delante = dir(ENDER0, PICO0);
    const cam = suma(suma(ENDER0, delante, 3.2 - 0.5 * t), derecha(delante), -1.2);
    return {
      pos: [cam[0], 0.7, cam[2]], mira: arriba(ENDER0, 2.0 + 0.15 * t), miraV: arriba(ENDER0, 1.85), fov: 52, kV: 1.1, fovV: 72,
      ender: ender(ENDER0, gp + 0.2, { ...POSE_E.quieto(f), cabeza: [-0.05, -0.15] }, { ojos: 1.5 }),
      particulas: [portal(ENDER0, f + 200, 8, 14)],
      peligro: 0.35,
      progreso: { alero: 1, ultimo: 0 },
      ...oscuroA(0.32),
    };
  },
  Capa: () => <Titular texto="ENDERMAN" desde={2} escala={1.25} resalta="ENDERMAN" color={COLORES.principal} />,
  sonidos: () => [...en([1], "golpe", 0.4), ...en([2], "zumbido", 0.3)],
};

// ================================================================= 7. Pico levantó la vista… y le miró a los ojos.
// voz: «Pico levantó la vista…» f 0–42 · «y le miró a los ojos.» f 53–88
// Primer plano de Pico levantando la cabeza; después, por encima de su hombro, la línea de la mirada llega a los ojos del Enderman.
const R7 = { corte: 48, linea: 54, ojos: 76 };
export const LeMiro: Animacion = {
  plano: (f, d) => {
    if (f < R7.corte) {
      const t = easeIO(f / R7.corte);
      const sube1 = sube(f, 6, 30);
      const cara = arriba(PICO0, 1.62);
      return {
        pos: suma(suma(cara, D0, 1.25 - 0.2 * t), R0, -0.35), mira: arriba(cara, 0.05), fov: 40, kV: 1.05, fovV: 54,
        pico: pico(PICO0, GIRO_MIRA, { ...POSE.reposo(f), cabeza: [0.35 - 0.55 * sube1, 0] }, { mano: "bloque", lampara: false }),
        progreso: { alero: 1, ultimo: 0 },
        ...hora(0.38),
      };
    }
    const g = f - R7.corte;
    const t = easeIO(g / (d - R7.corte));
    const p = pico(PICO0, GIRO_MIRA, POSE.mirar(f, 0.2), { mano: "bloque", lampara: false });
    return {
      pos: arriba(suma(suma(PICO0, D0, -1.9 + 0.4 * t), R0, 0.75), 2.2), mira: arriba(mezclaV(PICO0, ENDER0, 0.62), 1.95),
      miraV: arriba(mezclaV(PICO0, ENDER0, 0.5), 1.85), fov: 46, kV: 1.15, fovV: 70,
      pico: p,
      ender: ender(ENDER0, mirarA(ENDER0, PICO0), POSE_E.quieto(f), { ojos: 1.5 + 0.7 * sube(f, R7.ojos, 6) }),
      particulas: [portal(ENDER0, f + 230, 7)],
      peligro: 0.3 + 0.45 * t,
      progreso: { alero: 1, ultimo: 0 },
      ...hora(0.45),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    if (f < R7.corte) return null;
    const pl = plano(f);
    return <Mirada plano={pl} de={ojosPico(pl.pico!)} a={posOjosEnder(pl.ender!)} p={clamp((f - R7.linea) / 16)} />;
  },
  sonidos: () => [...en([R7.linea], "zumbido", 0.45), ...en([R7.ojos], "latido", 0.7)],
};

// ================================================================= 8. El Enderman empezó a temblar.
// voz: f 0–50 · «temblar» ≈ f 32–50. Primer plano: tiembla cada vez más y las partículas se aceleran.
export const Tiembla: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const tiembla = sube(f, 8, 30);
    const delante = dir(ENDER0, PICO0);
    const base = suma(suma(ENDER0, delante, 2.6 - 0.6 * t), derecha(delante), 0.4);
    return {
      pos: sacude([base[0], 1.9, base[2]], f, tiembla * 0.5), mira: sacude(arriba(ENDER0, 2.3), f + 9, tiembla * 0.3), fov: 44, kV: 1.15, fovV: 62,
      ender: ender(ENDER0, mirarA(ENDER0, PICO0), POSE_E.enfado(f, 0.3 * tiembla), { tiembla, ojos: 1.8 + 0.3 * tiembla, ira: 0.15 * tiembla }),
      particulas: [portal(ENDER0, f * (1 + tiembla), 8, 16 + Math.round(18 * tiembla))],
      peligro: 0.45 + 0.35 * tiembla,
      progreso: { alero: 1, ultimo: 0 },
      ...oscuroA(0.6),
    };
  },
  sonidos: () => [...en([6], "temblor", 0.55), ...en([20, 40], "latido", 0.65)],
};

// ================================================================= 9. Abrió la boca, chilló… y desapareció.
// voz: «Abrió la boca,» f 0–32 · «chilló…» f 39–54 · «y desapareció.» f 65–90
const R9 = { boca: 8, chilla: 39, desaparece: 72 };
export const ChillaYDesaparece: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const ira = sube(f, R9.boca, 12);
    const delante = dir(ENDER0, PICO0);
    const base = suma(suma(ENDER0, delante, 3.0 - 0.4 * t), derecha(delante), 0.3);
    const k = 0.5 * ira * (1 - sube(f, R9.desaparece, 3)) + (f >= R9.chilla && f < R9.chilla + 18 ? 0.9 : 0);
    return {
      pos: sacude([base[0], 1.5, base[2]], f, k), mira: sacude(arriba(ENDER0, 2.2 + 0.2 * t), f + 9, k * 0.6), fov: 46, kV: 1.15, fovV: 64,
      ender: ender(ENDER0, mirarA(ENDER0, PICO0), POSE_E.enfado(f, ira), { ira, tiembla: 0.6 + 0.4 * ira, ojos: 2, aparece: tp(f, -10, R9.desaparece) }),
      particulas: [
        ...(f < R9.desaparece + 2 ? [portal(ENDER0, f + 300, 8, 20 + Math.round(20 * ira))] : []),
        ...(f >= R9.desaparece ? [estallido(ENDER0, f - R9.desaparece, 21)] : []),
      ],
      destello: f >= R9.desaparece ? Math.max(0, 0.45 - (f - R9.desaparece) / 12) : 0, colorDestello: COLORES.principal,
      peligro: f < R9.desaparece ? 0.55 + 0.35 * ira : Math.max(0, 0.9 - (f - R9.desaparece) / 10),
      progreso: { alero: 1, ultimo: 0 },
      ...oscuroA(0.78),
    };
  },
  sonidos: () => [...en([R9.boca], "temblor", 0.4), ...en([R9.chilla], "chillido", 0.55), ...en([R9.desaparece], "teletransporte", 0.65)],
};

// ================================================================= 10. Pico se giró. Lo tenía detrás.
// voz: «Pico se giró.» f 0–27 · «Lo tenía detrás.» f 36–65
// Pico busca con la mirada y se gira despacio… y ahí está, a un paso, entre él y su casa.
const R10 = { aparece: 4, gira: 14, susto: 34 };
export const LoTeniaDetras: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const gira = sube(f, R10.gira, 16);
    const giro = f < R10.gira ? GIRO_MIRA + 0.3 * Math.sin(f / 4) : giroHacia(GIRO_MIRA, GIRO_ATRAS, gira);
    const susto = sube(f, R10.susto, 6);
    if (f < R10.susto) {
      // Pico de frente, con el Enderman apareciendo detrás de él (nosotros lo vemos antes que él)
      return {
        pos: arriba(suma(suma(PICO0, D0, 2.9 - 0.4 * t), R0, -0.9), 1.85), mira: arriba(mezclaV(PICO0, E10, 0.4), 1.75), fov: 50, kV: 1.15, fovV: 66,
        pico: pico(PICO0, giro, f < R10.gira ? POSE.alrededor(f) : POSE.reposo(f), { mano: "bloque", lampara: false }),
        ender: ender(E10, mirarA(E10, PICO0), POSE_E.quieto(f), { ojos: 1.6, aparece: tp(f, R10.aparece) }),
        particulas: f >= R10.aparece ? [portal(E10, f, 9, 14), estallido(E10, f - R10.aparece, 19)] : [],
        peligro: 0.35 + 0.3 * sube(f, R10.aparece, 10),
        progreso: { alero: 1, ultimo: 0 },
        ...oscuroA(0.9),
      };
    }
    // contraplano: el Enderman enorme en primer término y Pico, asustado, mirándolo
    const g = f - R10.susto;
    const cam = arriba(suma(suma(E10, D0, -1.1 + 0.25 * easeIO(g / 30)), R0, 1.9), 1.95);
    return {
      pos: sacude(cam, f, Math.max(0, 1 - g / 12)), mira: arriba(mezclaV(E10, PICO0, 0.8), 1.7), miraV: arriba(mezclaV(E10, PICO0, 0.6), 1.9), fov: 54, kV: 1.15, fovV: 74,
      pico: pico(suma(PICO0, D0, 0.12 * susto), GIRO_ATRAS, POSE.susto(f, susto), { susto: true, mano: "bloque", lampara: false }),
      ender: ender(E10, mirarA(E10, PICO0), POSE_E.enfado(f, 1), { ira: 1, tiembla: 0.7, ojos: 2 }),
      particulas: [portal(E10, f, 9, 22)],
      destello: Math.max(0, 0.5 - g / 8), colorDestello: COLORES.principal,
      peligro: 0.85,
      progreso: { alero: 1, ultimo: 0 },
      ...oscuroA(0.92),
    };
  },
  Capa: () => <Titular texto="¡DETRÁS!" desde={R10.susto + 4} escala={1.2} resalta="DETRÁS" color={COLORES.principal} />,
  sonidos: () => [...en([R10.aparece], "teletransporte", 0.22), ...en([R10.gira, R10.gira + 12], "latido", 0.7), ...en([R10.susto], "golpe", 0.6), ...en([R10.susto + 1], "susto", 0.45), ...en([R10.susto + 4], "chillido", 0.3)],
};

// ================================================================= 11. Corrió hacia la casa, pero el Enderman aparecía delante.
// voz: «Corrió hacia la casa,» f 0–36 · «pero el Enderman aparecía delante.» f 40–80 · «delante» ≈ f 64–80
// Pico corre por el camino hasta la esquina de la casa y gira hacia la puerta… y el Enderman aparece delante.
const R11 = { sale: 3, esquina: 40, aparece: 60, frena: 64 };
const P11: [number, V3][] = [[R11.sale, [PICO0[0], 0, PICO0[2]]], [R11.esquina, [7.8, 0, 0.1]], [R11.aparece + 2, [7.8, 0, 2.3]], [R11.frena + 10, [7.8, 0, 1.6]]];
const E11: V3 = [7.9, 0, 4.0];
export const CorreALaCasa: Animacion = {
  plano: (f, d) => {
    const pos = f < R11.aparece + 2 ? rutaLineal(f, P11.slice(0, 3)) : ruta(f, P11.slice(2));
    const corre = f >= R11.sale && f < R11.aparece + 2;
    const giro = f < R11.esquina - 4 ? ESTE : f < R11.aparece + 2 ? giroHacia(ESTE, SUR, sube(f, R11.esquina - 4, 8)) : SUR;
    const susto = sube(f, R11.frena - 2, 6);
    const t = easeIO(f / d);
    return {
      pos: mezclaV([11.6, 2.2, -3.6], [11.0, 2.1, -2.2], t), mira: [lerp(pos[0], 7.6, 0.25), 1.35, lerp(pos[2], 2.6, 0.3)], miraV: [lerp(pos[0], 7.6, 0.4), 1.5, lerp(pos[2], 2.8, 0.4)],
      fov: 50, kV: 1.25, fovV: 70,
      pico: pico(pos, giro, corre ? POSE.huir(f, f < 20 ? -0.9 : 0) : POSE.susto(f, susto), { susto: true }),
      ender: ender(f < R11.sale + 6 ? E10 : E11, f < R11.sale + 6 ? mirarA(E10, pos) : mirarA(E11, pos), POSE_E.enfado(f, 1), { ira: 1, tiembla: 0.5, ojos: 2, aparece: f < R11.sale + 6 ? tp(f, -10, R11.sale) : tp(f, R11.aparece) }),
      particulas: [
        ...(f < R11.sale + 30 ? [estallido(E10, f - R11.sale, 51)] : []),
        ...(f >= R11.aparece ? [estallido(E11, f - R11.aparece, 52), portal(E11, f, 12, 16)] : []),
      ],
      destello: f >= R11.aparece ? Math.max(0, 0.4 - (f - R11.aparece) / 10) : 0, colorDestello: COLORES.principal,
      peligro: f >= R11.aparece ? 0.8 : 0.45,
      progreso: { alero: 1, ultimo: 0 },
      ...NOCHE,
    };
  },
  sonidos: () => [...en([R11.sale], "teletransporte", 0.35), ...en(cada(R11.sale + 2, R11.aparece, 8), "carrera", 0.4), ...en([R11.aparece], "teletransporte", 0.55), ...en([R11.frena], "susto", 0.4)],
};

// ================================================================= 12. Una y otra vez.
// voz: f 0–38. Dos cortes rápidos: Pico cambia de dirección y el Enderman vuelve a aparecer delante (×2, ×3).
const R12 = { corte: 20, tp1: 7, tp2: 27 };
const P12a: V3 = [7.8, 0, 1.6], P12b: V3 = [7.6, 0, 0.3];
const E12a: V3 = [7.7, 0, -1.3], E12b: V3 = [5.7, 0, 0.4];
export const UnaYOtraVez: Animacion = {
  plano: (f) => {
    if (f < R12.corte) {
      // se da la vuelta hacia el camino… y ahí está otra vez
      const pos = ruta(f, [[0, P12a], [R12.tp1 + 2, [7.75, 0, 0.6]]]);
      const susto = sube(f, R12.tp1 + 1, 5);
      return {
        pos: [9.4, 1.55, 3.0], mira: [7.5, 1.55, -0.2], miraV: [7.6, 1.6, 0.1], fov: 48, kV: 1.3, fovV: 70,
        pico: pico(pos, NORTE, f < R12.tp1 + 2 ? POSE.correr(f) : POSE.susto(f, susto), { susto: true }),
        ender: ender(E12a, mirarA(E12a, pos), POSE_E.enfado(f, 1), { ira: 1, tiembla: 0.5, ojos: 2, aparece: tp(f, R12.tp1) }),
        particulas: f >= R12.tp1 ? [estallido(E12a, f - R12.tp1, 61), portal(E12a, f, 13, 14)] : [],
        destello: f >= R12.tp1 ? Math.max(0, 0.4 - (f - R12.tp1) / 8) : 0, colorDestello: COLORES.principal,
        peligro: 0.8,
        progreso: { alero: 1, ultimo: 0 },
        ...NOCHE,
      };
    }
    const g = f - R12.corte;
    const pos = ruta(f, [[R12.corte, P12b], [R12.tp2 + 2, [6.9, 0, 0.35]]]);
    const susto = sube(f, R12.tp2 + 1, 5);
    return {
      pos: [7.4 + 0.03 * g, 1.7, -3.2], mira: [6.6, 1.55, 0.3], miraV: [6.7, 1.6, 0.3], fov: 48, kV: 1.3, fovV: 70,
      pico: pico(pos, OESTE, f < R12.tp2 + 2 ? POSE.correr(f) : POSE.susto(f, susto), { susto: true }),
      ender: ender(E12b, mirarA(E12b, pos), POSE_E.enfado(f, 1), { ira: 1, tiembla: 0.6, ojos: 2, aparece: tp(f, R12.tp2) }),
      particulas: f >= R12.tp2 ? [estallido(E12b, f - R12.tp2, 62), portal(E12b, f, 14, 14)] : [],
      destello: f >= R12.tp2 ? Math.max(0, 0.4 - (f - R12.tp2) / 8) : 0, colorDestello: COLORES.principal,
      peligro: 0.85,
      progreso: { alero: 1, ultimo: 0 },
      ...NOCHE,
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    const e = pl.ender!;
    return <Etiqueta plano={pl} en={arriba(e.pos, 3.35)} texto={f < R12.corte ? "×2" : "×3"} p={f < R12.corte ? clamp((f - R12.tp1 - 2) / 8) : clamp((f - R12.tp2 - 2) / 8)} color={COLORES.principal} tam={70} />;
  },
  sonidos: () => [...en([0, R12.corte], "carrera", 0.4), ...en([R12.tp1, R12.tp2], "teletransporte", 0.55), ...en([R12.tp1 + 2, R12.tp2 + 2], "latido", 0.6)],
};

// ================================================================= 13. Entonces Pico se acordó de algo: los Enderman odian el agua.
// voz: «Entonces Pico se acordó de algo:» f 0–53 · «los Enderman» f 64–85 · «odian el agua.» f 88–112
// Pico, acorralado, se queda quieto… se le ocurre algo (¡!) y mira al río, que brilla.
const R13 = { idea: 30, corte: 58, titular: 88 };
const P13: V3 = [6.9, 0, 0.35];
export const OdianElAgua: Animacion = {
  plano: (f, d) => {
    if (f < R13.corte) {
      const t = easeIO(f / R13.corte);
      const idea = sube(f, R13.idea, 8);
      return {
        pos: mezclaV([9.7, 1.9, -2.4], [9.3, 1.85, -2.0], t), mira: [6.4, 1.8, 0.35], miraV: [6.4, 1.8, 0.35], fov: 48, kV: 1.2, fovV: 66,
        pico: pico(P13, OESTE + 0.5, f < R13.idea ? POSE.susto(f, 0.6) : POSE.idea(f, idea), { susto: f < R13.idea }),
        ender: ender(E12b, mirarA(E12b, P13), POSE_E.enfado(f, 0.8), { ira: 0.8, tiembla: 0.4, ojos: 2 }),
        particulas: [portal(E12b, f + 80, 14, 14)],
        peligro: 0.7,
        progreso: { alero: 1, ultimo: 0 },
        ...NOCHE,
      };
    }
    // por encima del hombro de Pico: el río brilla
    const g = f - R13.corte;
    const t = easeIO(g / (d - R13.corte));
    return {
      pos: mezclaV([5.4, 2.4, -0.9], [6.0, 2.2, -0.6], t), mira: [12.5, 0.2, 1.6], miraV: [11.8, 0.4, 1.2], fov: 50, kV: 1.15, fovV: 72,
      pico: pico(P13, mirarA(P13, [12.5, 0, 1.4]), POSE.mirar(g, 0.05), {}),
      particulas: [brillos([12.6, 0.1, 0.8], f, 1.6, "#9FE8FF", 80, 26), brillos([13.5, 0.1, 3.5], f + 20, 1.4, "#9FE8FF", 81, 18)],
      peligro: 0.3,
      progreso: { alero: 1, ultimo: 0 },
      ...NOCHE,
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        {f < R13.corte && <Etiqueta plano={plano(f)} en={arriba(P13, 2.5)} texto="!" p={clamp((f - R13.idea) / 8)} color={COLORES.acento} tam={110} />}
        <Titular texto="ODIAN EL AGUA" desde={R13.titular} resalta="ODIAN EL AGUA" color={COLORES.acento} />
      </>
    );
  },
  sonidos: () => [...en([4], "latido", 0.6), ...en([R13.idea], "pop", 0.55), ...en([R13.corte], "viento", 0.3), ...en([R13.titular], "brillo", 0.45)],
};

// ================================================================= 14. Saltó al río sin pensarlo.
// voz: f 0–46 · «Saltó» f 0–12. Desde el río: Pico corre hacia la orilla y se tira de cabeza al agua.
const R14 = { salta: 22, cae: 33 };
const ORILLA: V3 = [RIO.x0 - 1.1, 0, 0.6];
const AGUA14: V3 = [RIO.x0 + 1.7, -1.05, 0.9];
const picoSalto = (f: number): V3 => {
  if (f < R14.salta) return rutaLineal(f, [[0, P13], [R14.salta, ORILLA]]);
  const t = clamp((f - R14.salta) / (R14.cae - R14.salta));
  return [lerp(ORILLA[0], AGUA14[0], t), lerp(0, AGUA14[1], t) + 1.4 * Math.sin(Math.PI * t) * (1 - 0.3 * t), lerp(ORILLA[2], AGUA14[2], t)];
};
export const SaltaAlRio: Animacion = {
  plano: (f, d) => {
    const pos = picoSalto(f);
    const t = easeIO(f / d);
    const vuela = f >= R14.salta && f < R14.cae;
    const enAgua = f >= R14.cae;
    const pose = enAgua ? POSE.nadar(f) : vuela ? POSE.zambullida(sube(f, R14.salta, 5)) : POSE.correr(f);
    const golpe = enAgua ? Math.max(0, 1 - (f - R14.cae) / 10) : 0;
    return {
      pos: sacude([RIO.x1 + 2.4 - 0.5 * t, 0.85, 3.6], f, golpe), mira: [RIO.x0 - 0.8, 0.75, 0.6], miraV: [RIO.x0 - 0.2, 0.7, 0.7], fov: 48, kV: 1.05, fovV: 74,
      pico: pico(enAgua ? [AGUA14[0], AGUA14[1] + 0.05 * Math.sin(f / 5), AGUA14[2]] : pos, ESTE, pose, { susto: f < R14.salta }),
      ender: ender(E12b, mirarA(E12b, pos), POSE_E.enfado(f, 1), { ira: 1, ojos: 2 }),
      particulas: [
        ...(enAgua ? [chapuzon([AGUA14[0], RIO.superficie, AGUA14[2]], f - R14.cae, 1.2)] : []),
        portal(E12b, f, 11, 12),
      ],
      peligro: enAgua ? Math.max(0, 0.5 - (f - R14.cae) / 20) : 0.5,
      progreso: { alero: 1, ultimo: 0 },
      ...NOCHE,
    };
  },
  sonidos: () => [...en(cada(0, R14.salta, 7), "carrera", 0.35), ...en([R14.cae], "chapuzon", 0.75)],
};

// ================================================================= 15. El Enderman fue tras él… y el agua le quemó.
// voz: «El Enderman fue tras él…» f 0–38 · «y el agua le quemó.» f 46–75 · «quemó» ≈ f 62–75
// Aparece en la orilla y mete los pies en el agua para alcanzar a Pico… y el agua le quema: humo, destello rojo y dolor.
const R15 = { aparece: 4, avanza: 14, toca: 34, quema: 60 };
const E15a: V3 = [RIO.x0 - 2.2, 0, 1.4], E15b: V3 = [RIO.x0 - 0.45, 0, 1.2];
const P15: V3 = [RIO.x0 + 2.4, -1.05, 1.0];
export const ElAguaLeQuema: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const avanza = sube(f, R15.avanza, R15.toca - R15.avanza);
    const atras = sube(f, R15.quema, 10) * 0.4;
    const ePos = suma(mezclaV(E15a, E15b, avanza), [-atras, 0, 0]);
    const quema = f >= R15.toca ? clamp((f - R15.toca) / (R15.quema - R15.toca)) : 0;
    const dano = f >= R15.quema ? Math.max(0.35, 1 - (f - R15.quema) / 20) : 0.35 * quema;
    const pose = f >= R15.quema ? POSE_E.dolor(Math.max(0.4, dano)) : f >= R15.avanza && f < R15.toca ? POSE_E.andar(f) : POSE_E.enfado(f, 0.7);
    return {
      pos: sacude([RIO.x0 + 3.4 - 0.4 * t, 0.55 + 0.25 * t, 3.6], f, f >= R15.quema && f < R15.quema + 12 ? 0.8 : 0), mira: [RIO.x0 - 0.3, 1.55, 1.1], miraV: [RIO.x0 + 0.4, 1.45, 1.1], fov: 52, kV: 1.15, fovV: 72,
      pico: pico([P15[0], P15[1] + 0.05 * Math.sin(f / 5), P15[2]], OESTE + 0.3, POSE.nadar(f)),
      ender: ender(ePos, mirarA(ePos, P15), pose, { ira: 0.9, tiembla: Math.max(dano, 0.3), dano, ojos: 1.8, aparece: tp(f, R15.aparece) }),
      particulas: [
        ...(f >= R15.aparece ? [estallido(E15a, f - R15.aparece, 71), portal(ePos, f, 12, 14)] : []),
        ...(f >= R15.toca ? [chapuzon([E15b[0] + 0.45, RIO.superficie, E15b[2]], f - R15.toca, 0.5, 72), vapor([ePos[0] + 0.4, 0.1, ePos[2]], f - R15.toca, 73)] : []),
      ],
      destello: f >= R15.quema ? Math.max(0, 0.35 - (f - R15.quema) / 10) : 0, colorDestello: ROJO,
      peligro: 0.4,
      progreso: { alero: 1, ultimo: 0 },
      ...NOCHE,
    };
  },
  Capa: () => <Titular texto="¡LE QUEMA!" desde={R15.quema + 2} escala={1.15} resalta="QUEMA" color={COLORES.acento} />,
  sonidos: () => [...en([R15.aparece], "teletransporte", 0.45), ...en([R15.avanza + 4, R15.avanza + 14], "paso", 0.35), ...en([R15.toca], "chapuzon", 0.3),
    ...en([R15.toca + 4], "quemadura", 0.45), ...en([R15.quema], "dano", 0.6), ...en([R15.quema + 2], "quemadura", 0.6)],
};

// ================================================================= 16. Chilló, se teletransportó… y no volvió.
// voz: «Chilló,» f 0–20 · «se teletransportó…» f 27–45 · «y no volvió.» f 47–60
// Chilla de dolor en la orilla y se teletransporta; el plano se abre: la noche tranquila, Pico flotando y la casa al fondo.
const R16 = { chilla: 2, se_va: 30, corte: 40 };
export const NoVolvio: Animacion = {
  plano: (f, d) => {
    const ePos = suma(E15b, [-0.4, 0, 0]);
    if (f < R16.corte) {
      const ira = sube(f, R16.chilla, 6);
      const k = f < R16.chilla + 16 ? 0.8 : 0;
      return {
        pos: sacude([RIO.x0 + 2.2, 1.0, 3.0], f, k), mira: arriba(ePos, 2.1), miraV: arriba(ePos, 1.95), fov: 46, kV: 1.15, fovV: 66,
        pico: pico([P15[0], P15[1] + 0.05 * Math.sin(f / 5), P15[2]], OESTE + 0.3, POSE.nadar(f)),
        ender: ender(ePos, mirarA(ePos, P15), POSE_E.dolor(0.6), { ira, tiembla: 0.8, dano: 0.5, ojos: 2, aparece: tp(f, -10, R16.se_va) }),
        particulas: [
          ...(f < R16.se_va + 2 ? [portal(ePos, f + 40, 12, 22), vapor([ePos[0] + 0.4, 0.1, ePos[2]], f + 26, 73)] : []),
          ...(f >= R16.se_va ? [estallido(ePos, f - R16.se_va, 81)] : []),
        ],
        destello: f >= R16.se_va ? Math.max(0, 0.4 - (f - R16.se_va) / 10) : 0, colorDestello: COLORES.principal,
        progreso: { alero: 1, ultimo: 0 },
        ...NOCHE,
      };
    }
    // plano general: calma
    const t = easeIO((f - R16.corte) / (d - R16.corte));
    return {
      pos: mezclaV([RIO.x1 + 0.5, 3.4, -5.5], [RIO.x1 + 1.2, 5.2, -7.0], t), mira: [7.0, 1.2, 2.5], miraV: [9.5, 1.0, 2.0], fov: 50, kV: 1.1, fovV: 74,
      pico: pico([P15[0], P15[1] + 0.05 * Math.sin(f / 5), P15[2]], OESTE + 0.3 + 0.4 * t, POSE.nadar(f)),
      progreso: { alero: 1, ultimo: 0 },
      ...NOCHE,
    };
  },
  sonidos: () => [...en([R16.chilla], "chillido", 0.5), ...en([R16.se_va], "teletransporte", 0.6), ...en([R16.corte + 2], "viento", 0.35)],
};

// ================================================================= 17. Si no tienes agua, métete bajo un techo de dos bloques: no cabe.
// voz: «Si no tienes agua,» f 0–27 · «métete bajo un techo de dos bloques:» f 43–127 · «no cabe.» f 132–148
// Pico corre a un refugio con el techo a dos bloques del suelo; el Enderman, de casi tres, choca con el techo y no puede entrar.
const R17 = { llega: 70, regla: 92, ender: 96, choca: 132 };
const DENTRO: V3 = [(REFUGIO.x0 + REFUGIO.x1) / 2, 0, (REFUGIO.z0 + REFUGIO.z1) / 2];
const E17a: V3 = [DENTRO[0] + 5.6, 0, DENTRO[2] + 0.2], E17b: V3 = [REFUGIO.x1 + 1.85, 0, DENTRO[2] + 0.2];
export const TechoDosBloques: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const pPos = rutaLineal(f, [[0, [DENTRO[0] + 8.5, 0, DENTRO[2] + 0.4]], [R17.llega, DENTRO]]);
    const dentro = f >= R17.llega;
    const avanza = sube(f, R17.ender + 4, R17.choca - R17.ender - 4);
    const ePos = mezclaV(E17a, E17b, avanza);
    const choca = sube(f, R17.choca - 2, 6);
    return {
      pos: mezclaV([DENTRO[0] + 1.6, 1.6, DENTRO[2] + 8.6], [DENTRO[0] + 1.9, 1.5, DENTRO[2] + 7.6], t), mira: [DENTRO[0] + 1.9, 1.35, DENTRO[2]], miraV: [DENTRO[0] + 1.5, 0.9, DENTRO[2]],
      fov: 50, kV: 1.25, fovV: 90,
      pico: pico(pPos, dentro ? mirarA(DENTRO, E17b) : OESTE, dentro ? POSE.aSalvo(f) : POSE.correr(f), { susto: !dentro }),
      ender: f >= R17.ender ? ender(ePos, mirarA(ePos, DENTRO), f >= R17.choca - 2 ? POSE_E.choca(f, choca) : POSE_E.andar(f), { ira: 0.8, ojos: 1.8, aparece: tp(f, R17.ender), tiembla: 0.3 * choca }) : undefined,
      particulas: f >= R17.ender ? [estallido(E17a, f - R17.ender, 91), portal(ePos, f, 15, 12)] : [],
      progreso: { alero: 1, ultimo: 0 },
      ...NOCHE,
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame(); const L = useLayout();
    const pl = plano(f);
    return (
      <>
        <Regla plano={pl} base={[REFUGIO.x0 - 0.55, 0, REFUGIO.z1 + 0.55]} alto={REFUGIO.techo} p={clamp((f - R17.regla) / 14)} texto={L.vertical ? "2" : "2\nBLOQUES"} lado={-1} color={COLORES.acento} />
        {pl.ender && <Regla plano={pl} base={[pl.ender.pos[0] + 0.75, 0, pl.ender.pos[2] + 0.3]} alto={2.9} p={clamp((f - R17.ender - (L.vertical ? 22 : 12)) / 14)} texto={"CASI\n3"} color={COLORES.principal} />}
        <Check plano={pl} en={arriba(DENTRO, 1.35)} tam={110} p={clamp((f - R17.choca - 2) / 12)} />
        <Titular texto="NO CABE" desde={R17.choca} resalta="NO CABE" color={COLORES.acento} />
      </>
    );
  },
  sonidos: () => [...en(cada(2, R17.llega, 8), "carrera", 0.35), ...en([R17.ender], "teletransporte", 0.45), ...en(cada(R17.ender + 6, R17.choca - 2, 12), "paso", 0.3),
    ...en([R17.choca], "golpe", 0.45), ...en([R17.choca + 2], "acierto", 0.45)],
};

// ================================================================= 18. Y si te pones una calabaza en la cabeza, puedes mirarle sin peligro.
// voz: «Y si te pones una calabaza en la cabeza,» f 0–55 · «puedes mirarle sin peligro.» f 61–98
// La calabaza cae y se encaja en la cabeza de Pico; después, por encima de su hombro, la mirada es verde: sin peligro.
const R18 = { cae: 18, encaja: 31, corte: 58, linea: 62, check: 78 };
const P18: V3 = [8.9, 0, 5.9];
const E18: V3 = [5.2, 0, 0.4];
export const Calabaza: Animacion = {
  plano: (f, d) => {
    const cal = clamp((f - R18.cae) / (R18.encaja - R18.cae));
    if (f < R18.corte) {
      const t = easeIO(f / R18.corte);
      const giroP = mirarA(P18, [P18[0] + 2.6, 0, P18[2] + 1.3]);
      return {
        pos: [P18[0] + 3.5 - 0.3 * t, 2.2, P18[2] + 1.9], mira: [P18[0], 1.95, P18[2]], miraV: [P18[0], 2.1, P18[2]], fov: 44, kV: 1.15, fovV: 62,
        pico: pico(P18, giroP, f < R18.encaja ? POSE.mirar(f, -0.2) : POSE.reposo(f), { calabaza: cal }),
        particulas: f >= R18.encaja ? [{ tipo: "destellos", pos: arriba(P18, 2.2), edad: f - R18.encaja, n: 12, radio: 0.6, color: "#FFD37A", semilla: 80 }] : [],
        progreso: { alero: 1, ultimo: 0 },
        ...NOCHE,
      };
    }
    const g = f - R18.corte;
    const dd = dir(P18, E18);
    const cam = arriba(suma(suma(P18, dd, -2.3 + 0.25 * easeIO(g / (d - R18.corte))), derecha(dd), 1.0), 3.3);
    const medio = mezclaV(P18, E18, 0.62);
    return {
      pos: cam, mira: [medio[0], 1.6, medio[2]], miraV: [mezclaV(P18, E18, 0.5)[0], 1.7, mezclaV(P18, E18, 0.5)[2]], fov: 46, kV: 1.15, fovV: 62,
      pico: pico(P18, mirarA(P18, E18), POSE.reposo(f), { calabaza: 1 }),
      ender: ender(E18, mirarA(E18, P18), POSE_E.curioso(g), { ojos: 1.2 }),
      particulas: [portal(E18, f, 13, 12)],
      progreso: { alero: 1, ultimo: 0 },
      ...NOCHE,
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return (
      <>
        <Titular texto="CALABAZA" desde={8} hasta={R18.corte - 2} resalta="CALABAZA" color={COLORES.acento} />
        {f >= R18.corte && <Mirada plano={pl} de={ojosPico(pl.pico!)} a={posOjosEnder(pl.ender!)} p={clamp((f - R18.linea) / 12)} color={VERDE} />}
        {f >= R18.corte && <Check plano={pl} en={arriba(E18, 3.45)} tam={120} p={clamp((f - R18.check) / 12)} />}
        <Titular texto="SIN PELIGRO" desde={R18.check} resalta="SIN PELIGRO" color={VERDE} />
      </>
    );
  },
  sonidos: () => [...en([R18.encaja], "pop", 0.6), ...en([R18.encaja + 1], "brillo", 0.35), ...en([R18.check], "acierto", 0.5)],
};

// ================================================================= 19. ¿Tú le habrías mirado?
// voz: f 0–34. El Enderman nos mira a nosotros.
export const LeHabriasMirado: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    return {
      pos: [ENDER0[0] + 0.5, 1.35 + 0.15 * t, ENDER0[2] + 3.3 - 0.5 * t], mira: [ENDER0[0], 2.4, ENDER0[2]], miraV: [ENDER0[0], 2.25, ENDER0[2]], fov: 50, kV: 1.15, fovV: 70,
      ender: ender(ENDER0, E_FRENTE + 0.12, { ...POSE_E.quieto(f), cabeza: [-0.1, -0.1] }, { ojos: 1.6 }),
      particulas: [portal(ENDER0, f + 600, 14)],
      peligro: 0.5,
      progreso: { alero: 1, ultimo: 0 },
      ...OSCURO,
    };
  },
  Capa: () => <Titular texto={"¿TÚ LE HABRÍAS\nMIRADO?"} desde={3} resalta="MIRADO?" color={COLORES.principal} />,
  sonidos: () => en([2], "latido", 0.6),
};

// ================================================================= 20. Dímelo en comentarios y sígueme.
// voz: f 0–48 · «sígueme» ≈ f 34–48. La casa ya está terminada: el último bloque encaja en el tejado y Pico, con su calabaza, saluda.
const R20 = { bloque: 3 };
const P20: V3 = [3.0, 0, -0.2];
export const DimeloSigueme: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const cam: V3 = [4.6 - 0.25 * t, 1.0, -3.0 + 0.15 * t];
    return {
      pos: cam, mira: [2.8, 2.5, 1.4], miraV: [2.9, 1.9, 1.0], fov: 58, kV: 1.0, fovV: 80,
      pico: pico(P20, mirarA(P20, cam), f < 6 ? POSE.reposo(f) : POSE.saludar(f), { calabaza: 1 }),
      particulas: [brillos(HUECO_C, f - R20.bloque, 0.8, "#FFE7A8", 85, 16)],
      progreso: { alero: 1, ultimo: f >= R20.bloque ? 0.5 + 0.5 * clamp((f - R20.bloque) / 6) : 0 },
      ...NOCHE,
    };
  },
  Capa: () => (
    <>
      <Titular texto="DÍMELO" desde={3} hasta={32} resalta="DÍMELO" color={COLORES.principal} />
      <BotonSeguir desde={34} />
    </>
  ),
  sonidos: () => [...en([R20.bloque], "colocar", 0.55), ...en([R20.bloque + 2], "brillo", 0.35), ...en([34], "pop", 0.45)],
};

// ================================================================= 21. Y esta noche, si ves algo alto entre los árboles… no le mires a los ojos.
// voz: «Y esta noche,» f 0–27 · «si ves algo alto entre los árboles…» f 34–92 · «no le mires a los ojos.» f 105–150
// La casa de noche; la cámara cruza el bosque hasta el Enderman y acaba en el primer plano de sus ojos con el que empieza el vídeo.
const R21 = { bosque: 30, llega: 150 };
export const EstaNoche: Animacion = {
  plano: (f, d) => {
    if (f < R21.bosque) {
      const t = easeIO(f / R21.bosque);
      return {
        pos: mezclaV([10.0, 5.6, -6.8], [9.2, 5.0, -5.6], t), mira: [3.6, 2.0, 4.0], miraV: [3.8, 2.2, 3.5], fov: 50, kV: 1.1, fovV: 74,
        progreso: { alero: 1, ultimo: 1 },
        ...NOCHE,
      };
    }
    const t = easeIO(clamp((f - R21.bosque) / (R21.llega - R21.bosque)));
    const inicio: V3 = [ENDER0[0] + 2.6, 1.9, ENDER0[2] + 9.5];
    const medio: V3 = [ENDER0[0] + 0.9, 2.3, ENDER0[2] + 4.6];
    const pos = t < 0.6 ? mezclaV(inicio, medio, easeIO(t / 0.6)) : mezclaV(medio, OJOS_CAM, easeIO((t - 0.6) / 0.4));
    const k = easeIO(clamp((t - 0.55) / 0.45));
    return {
      pos, mira: mezclaV([ENDER0[0], 1.9, ENDER0[2]], OJOS_MIRA, k), fov: lerp(46, 38, k), kV: lerp(1.2, 1, k), fovV: lerp(68, 52, k),
      ender: ender(ENDER0, E_FRENTE, POSE_E.quieto(f + 300 - R21.llega), { ojos: 1.2 + 0.4 * k }),
      particulas: [portalBajo(ENDER0, f - R21.llega, 3)],
      peligro: 0.2 + 0.3 * k,
      progreso: { alero: 1, ultimo: 1 },
      ...mezclaHora(NOCHE, OSCURO, k),
    };
  },
  Capa: () => <Titular texto={"NO LE MIRES\nA LOS OJOS"} desde={106} resalta="OJOS" color={COLORES.principal} />,
  sonidos: () => [...en([0], "viento", 0.4), ...en([R21.bosque + 10, R21.bosque + 40], "latido", 0.55), ...en([110], "zumbido", 0.3)],
};

export const ANIMACIONES: Record<string, Animacion> = {
  NoLeMires, NoHayEscape, TerminandoCasa, FaltaUnBloque, LoVio, UnEnderman, LeMiro, Tiembla, ChillaYDesaparece, LoTeniaDetras,
  CorreALaCasa, UnaYOtraVez, OdianElAgua, SaltaAlRio, ElAguaLeQuema, NoVolvio, TechoDosBloques, Calabaza, LeHabriasMirado,
  DimeloSigueme, EstaNoche,
};
