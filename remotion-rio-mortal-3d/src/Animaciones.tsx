// Una animación por escena del guion. Cada una define:
//  - plano(f, dur): qué ve la cámara en el fotograma f de la escena (mundo 3D, hora del día, Pico, los ahogados, el tridente…);
//  - Capa: los textos y gráficos 2D que van encima;
//  - sonidos: efectos sincronizados.
// El nombre de cada export debe coincidir con "animacion" en data/guion.json y estar en data/animaciones.json.
// Los fotogramas clave salen de las pausas y la energía de la voz (ver NOTAS.md).
import React from "react";
import { useCurrentFrame } from "remotion";
import { BarraVida, BotonSeguir, Check, Cronometro, Etiqueta, Impacto, Medida, Ondas, Rayos, Senal, Titular, clamp, easeIO, mezclaV } from "./componentes";
import { COLORES } from "./estilo";
import { PUENTE, RIO, profundidad } from "./mundo/mapa";
import { cieloDe } from "./mundo/luz";
import type { Luz } from "./mundo/mapa";
import type { Emisor, EstadoAhogado, EstadoPico, EstadoTridente, Plano, Pose, V3 } from "./mundo/tipos";

export type Escena = { id: string; texto: string; animacion: string };
export type CapaProps = { dur: number; escena: Escena; plano: (f: number) => Plano };
export type Efecto = "burbujas" | "chapoteo" | "nado" | "grunido" | "tridente" | "clang" | "roce" | "golpe" | "dano" | "susto" | "latido"
  | "paso" | "brillo" | "pop" | "acierto" | "amanecer" | "fuego" | "bloque" | "zumbido" | "viento";
export type Sonido = { f: number; efecto: Efecto; volumen: number };
export type Animacion = { plano: (f: number, dur: number) => Plano; Capa?: React.FC<CapaProps>; sonidos?: (dur: number) => Sonido[] };

// ---------------------------------------------------------------- ayudas
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mirarA = (desde: V3, hacia: V3) => Math.atan2(hacia[0] - desde[0], hacia[2] - desde[2]);
const en = (frames: number[], efecto: Efecto, volumen: number): Sonido[] => frames.map((f) => ({ f: Math.max(0, Math.round(f)), efecto, volumen }));
const cada = (desde: number, hasta: number, paso: number) => { const r: number[] = []; for (let f = desde; f < hasta; f += paso) r.push(f); return r; };
const suma = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const arriba = (p: V3, y: number): V3 => [p[0], p[1] + y, p[2]];
/** Sacudida de cámara (k = intensidad). */
const sacude = (p: V3, f: number, k: number): V3 => [p[0] + k * 0.07 * Math.sin(f * 2.7), p[1] + k * 0.05 * Math.cos(f * 3.3), p[2] + k * 0.07 * Math.sin(f * 2.1 + 1)];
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

// ---------------------------------------------------------------- el río
const NIVEL = RIO.nivel;
/** Altura del fondo del río en z (arriba del bloque del cauce). */
const fondo = (z: number) => -profundidad(Math.round(z));
/** Pico nadando: los pies quedan a esta altura (la cabeza, fuera del agua). */
const NADA_Y = -1.5;

// ---------------------------------------------------------------- la hora y la luna
const NOCHE = 0.94;
/** La luna, sobre la casa (al norte). */
const LUNA_N: V3 = [0.32, 0.42, -0.85];
/** La luna, al sur (planos desde la orilla norte que miran al río). */
const LUNA_S: V3 = [-0.28, 0.4, 0.87];
const noche = (luna: V3 = LUNA_N) => ({ hora: NOCHE, luna });
/** El sol, muy lejos en su dirección (para los rayos). */
const solEn = (hora: number, desde: V3): V3 => { const d = cieloDe(hora).dirSol; return [desde[0] + d.x * 120, desde[1] + d.y * 120, desde[2] + d.z * 120]; };

// ---------------------------------------------------------------- partículas
const burbujas = (pos: V3, f: number, n = 14, semilla = 1, radio = 0.25, fuerza = 1): Emisor => ({ tipo: "burbujas", pos, edad: f, n, radio, fuerza, alto: 1, semilla });
const chapoteo = (pos: V3, edad: number, semilla = 2, fuerza = 1, n = 22, radio = 0.35): Emisor => ({ tipo: "chapoteo", pos, edad, n, fuerza, radio, alto: 1, semilla });
/** Salpicaduras que se repiten (nadar, pompas que revientan). */
const salpica = (pos: V3, f: number, periodo: number, fuerza = 0.6, n = 10, semilla = 3): Emisor[] =>
  [0, 1, 2].map((i) => chapoteo(pos, ((f + i * periodo / 3) % periodo), semilla + i * 7, fuerza, n, 0.3));
const gotas = (pos: V3, f: number, semilla = 4): Emisor => ({ tipo: "gotas", pos, edad: f, n: 12, radio: 0.3, alto: 1.8, semilla });
const motas = (pos: V3, f: number, color = "#7FD3DE", semilla = 5, radio = 6): Emisor => ({ tipo: "motas", pos, edad: f, n: 40, radio, alto: 2.5, color, semilla });
const chispas = (pos: V3, edad: number, semilla = 6): Emisor => ({ tipo: "chispas", pos, edad, n: 30, fuerza: 1, semilla });
const llamas = (pos: V3, f: number, k: number, semilla = 7): Emisor => ({ tipo: "llamas", pos, edad: f, n: Math.round(28 * k), radio: 0.42, alto: 1.9, fuerza: 1.2, semilla });
const humo = (pos: V3, f: number, n = 10, semilla = 8, color = "#3E3E46"): Emisor => ({ tipo: "humo", pos, edad: f, n, radio: 0.35, fuerza: 1.4, alto: 1.8, semilla, color });
const puf = (pos: V3, edad: number, semilla = 9): Emisor => ({ tipo: "puf", pos, edad, n: 34, fuerza: 1, semilla });
const destellos = (pos: V3, edad: number, semilla = 10, color = "#FFE9A8", n = 14, radio = 0.6): Emisor => ({ tipo: "destellos", pos, edad, n, radio, color, semilla });
const polvo = (pos: V3, edad: number, semilla = 11, n = 12): Emisor => ({ tipo: "polvo", pos, edad, n, radio: 0.3, fuerza: 1, semilla });

// ---------------------------------------------------------------- Pico
const POSE = {
  reposo: (f: number): Pose => ({ brazoD: [0.12 + Math.sin(f / 14) * 0.05, 0.08], brazoI: [-Math.sin(f / 14) * 0.06, 0.08], cabeza: [Math.sin(f / 30) * 0.05, 0] }),
  andar: (f: number, k = 1): Pose => {
    const s = Math.sin(f * 0.45) * k;
    return { piernaD: s * 0.7, piernaI: -s * 0.7, brazoI: [-s * 0.5, 0.08], brazoD: [s * 0.5, 0.08], salto: Math.abs(Math.cos(f * 0.45)) * 0.04 * k };
  },
  /** Anda hacia atrás, despacio y con los brazos delante. */
  retroceder: (f: number, k = 1): Pose => {
    const s = Math.sin(f * 0.32) * k;
    return { piernaD: s * 0.5, piernaI: -s * 0.5, brazoI: [0.6, 0.12], brazoD: [0.6, 0.12], inclina: -0.08, cabeza: [0.05, 0], salto: Math.abs(Math.cos(f * 0.32)) * 0.03 * k };
  },
  /** Nada: brazos que reman por turnos y piernas que patalean (r = ritmo). */
  nadar: (f: number, r = 0.35): Pose => {
    const s = Math.sin(f * r);
    return { brazoD: [1.25 + 0.95 * s, 0.38], brazoI: [1.25 - 0.95 * s, 0.38], piernaD: 0.5 * Math.sin(f * r * 1.6), piernaI: -0.5 * Math.sin(f * r * 1.6), inclina: 0.14, cabeza: [-0.18, 0] };
  },
  /** Flota en el sitio (mueve los brazos despacio bajo el agua). */
  flotar: (f: number): Pose => ({ brazoD: [0.55 + 0.25 * Math.sin(f * 0.18), 0.55], brazoI: [0.55 + 0.25 * Math.sin(f * 0.18 + 2), 0.55], piernaD: 0.35 * Math.sin(f * 0.22), piernaI: -0.35 * Math.sin(f * 0.22), cabeza: [0, 0] }),
  /** Da un respingo: brazos arriba delante de la cara. */
  susto: (f: number, k: number): Pose => ({ brazoD: [1.25 * k + 0.1, 0.32 * k + 0.08], brazoI: [1.25 * k + 0.1, 0.32 * k + 0.08], cabeza: [-0.15 * k, 0.1 * Math.sin(f / 2.5) * k], salto: 0.12 * k * Math.max(0, Math.sin(Math.min(1, k) * Math.PI)), inclina: -0.08 * k }),
  /** Trepa a la orilla: los brazos arriba y delante, el cuerpo inclinado (k: 0..1). */
  trepar: (f: number, k: number): Pose => ({ brazoD: [2.3 * k + 0.5 * (1 - k), 0.2], brazoI: [2.3 * k + 0.5 * (1 - k), 0.2], piernaD: 0.9 * k, piernaI: 0.2 * k, inclina: 0.35 * k, cabeza: [-0.2, 0] }),
  /** Con el escudo levantado delante del pecho (k: 0..1). */
  escudo: (f: number, k: number, base: Pose = {}): Pose => ({ ...base, brazoI: [lerp(base.brazoI?.[0] ?? 0.1, 1.35, k), lerp(base.brazoI?.[1] ?? 0.08, 0.32, k)], cabeza: [0.08 * k, 0], inclina: (base.inclina ?? 0) + 0.06 * k }),
  /** Recibe un golpe: se echa hacia atrás con los brazos abiertos. k: 0..1 */
  golpeado: (f: number, k: number, lado = 1): Pose => ({ brazoD: [0.9 * k, 0.9 * k], brazoI: [0.9 * k, 0.9 * k], cabeza: [-0.35 * k, 0.4 * k * lado], inclina: -0.32 * k, salto: 0.1 * k }),
  saludar: (f: number): Pose => ({ brazoD: [0.3, 2.55 + 0.35 * Math.sin(f / 3.5)], brazoI: [0.45, 0.1], cabeza: [0.05, 0], salto: 0.04 * Math.abs(Math.sin(f / 7)) }),
  /** Coloca bloques delante (brazo derecho que empuja; p cíclico). */
  colocar: (f: number): Pose => ({ ...POSE.reposo(f), brazoD: [1.1 + 0.45 * Math.max(0, Math.sin(f * 0.9)), 0.1], agacha: 0.35, cabeza: [0.45, 0] }),
  hombros: (f: number, k: number): Pose => ({ brazoD: [0.5 * k, 0.75 * k + 0.08], brazoI: [0.5 * k, 0.75 * k + 0.08], cabeza: [0.05, 0.25 * k], salto: 0.04 * k }),
};
const pico = (pos: V3, giro: number, pose: Pose, extra: Partial<EstadoPico> = {}): EstadoPico => ({ pos, giro, pose, mano: null, lampara: true, calla: true, ...extra });
/** Pico nadando (sube y baja con las olas). */
const picoNada = (x: number, z: number, giro: number, pose: Pose, f: number, extra: Partial<EstadoPico> = {}): EstadoPico =>
  pico([x, NADA_Y + 0.05 * Math.sin(f * 0.2), z], giro, pose, { mojado: 1, ...extra });
const cabezaPico = (e: EstadoPico): V3 => [e.pos[0], e.pos[1] + 1.75 + (e.pose.salto ?? 0), e.pos[2]];
/** El centro del escudo levantado (k = 1) en el mundo. */
const escudoDe = (e: EstadoPico): V3 => {
  const s = Math.sin(e.giro), c = Math.cos(e.giro);
  const lx = 0.14, lz = 0.46;
  return [e.pos[0] + lx * c + lz * s, e.pos[1] + 1.1, e.pos[2] - lx * s + lz * c];
};

// ---------------------------------------------------------------- los ahogados
const POSE_A = {
  quieto: (f: number, fase = 0): Pose => ({ brazoD: [1.4 + 0.08 * Math.sin(f * 0.07 + fase), 0.06], brazoI: [1.4 + 0.08 * Math.sin(f * 0.07 + fase + 1.5), 0.06], cabeza: [0.05 * Math.sin(f * 0.05 + fase), 0.12 * Math.sin(f * 0.03 + fase)] }),
  /** Mira hacia arriba (a la superficie). */
  arriba: (f: number, k: number, fase = 0): Pose => ({ ...POSE_A.quieto(f, fase), cabeza: [-0.7 * k, 0.1 * Math.sin(f * 0.03 + fase)], brazoD: [1.1, 0.1], brazoI: [1.1, 0.1] }),
  andar: (f: number, k = 1, fase = 0): Pose => {
    const s = Math.sin(f * 0.22 + fase) * k;
    return { piernaD: s * 0.55, piernaI: -s * 0.55, brazoD: [1.45 + 0.08 * s, 0.05], brazoI: [1.45 - 0.08 * s, 0.05], salto: Math.abs(Math.cos(f * 0.22 + fase)) * 0.03 * k };
  },
  /** Sube nadando: patalea con los brazos delante. */
  nadar: (f: number, fase = 0): Pose => ({ brazoD: [2.2 + 0.2 * Math.sin(f * 0.2 + fase), 0.12], brazoI: [2.2 + 0.2 * Math.sin(f * 0.2 + fase + 2), 0.12], piernaD: 0.45 * Math.sin(f * 0.3 + fase), piernaI: -0.45 * Math.sin(f * 0.3 + fase), cabeza: [-0.35, 0] }),
  /** Alarga la mano hacia arriba (le roza el pie a Pico). */
  alcanzar: (f: number, k: number): Pose => ({ ...POSE_A.quieto(f), brazoD: [lerp(1.4, 2.95, k), 0.05], cabeza: [-0.6 * k, 0] }),
  /** Lanza el tridente: p 0..0.6 sube el brazo atrás, 0.6..1 lo baja de golpe hacia delante. */
  lanzar: (f: number, p: number): Pose => {
    const q = clamp(p);
    const brazo = q < 0.6 ? lerp(1.45, 3.0, easeIO(q / 0.6)) : lerp(3.0, 1.1, easeIO((q - 0.6) / 0.4));
    return { ...POSE_A.quieto(f), brazoD: [brazo, 0.12], brazoI: [1.0, 0.1], inclina: q < 0.6 ? -0.12 * (q / 0.6) : lerp(-0.12, 0.18, (q - 0.6) / 0.4), cabeza: [-0.1, 0] };
  },
  /** Arde: se retuerce y agita los brazos. */
  arder: (f: number, k: number): Pose => ({ brazoD: [1.45 + 0.6 * k * Math.sin(f * 0.6), 0.25 * k], brazoI: [1.45 + 0.6 * k * Math.sin(f * 0.6 + 2), 0.25 * k], cabeza: [-0.25 * k, 0.25 * k * Math.sin(f * 0.4)], salto: 0.04 * k * Math.abs(Math.sin(f * 0.5)) }),
};
const ahogado = (pos: V3, giro: number, pose: Pose, extra: Partial<EstadoAhogado> = {}): EstadoAhogado => ({ pos, giro, pose, ...extra });
/** La mano derecha de un ahogado en el mundo (donde lleva el tridente). */
const manoDe = (e: EstadoAhogado): V3 => {
  const [dAx] = e.pose.brazoD ?? [1.45, 0];
  const ly = 1.32 - 0.6 * Math.cos(dAx), lz = 0.6 * Math.sin(dAx), lx = -0.375;
  const s = Math.sin(e.giro), c = Math.cos(e.giro);
  return [e.pos[0] + lx * c + lz * s, e.pos[1] + ly, e.pos[2] - lx * s + lz * c];
};
/** Tridente que vuela de a a b (t: 0..1); la punta va delante. */
const vuela = (a: V3, b: V3, t: number, giroPropio = 0): EstadoTridente => {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l = Math.hypot(...d) || 1;
  return { pos: mezclaV(a, b, t), giro: Math.atan2(d[0], d[2]), cabeceo: -Math.asin(d[1] / l), giroPropio, brillo: 1 };
};
/** Ojos en la oscuridad del fondo: un ahogado casi invisible. */
const sombra = (pos: V3, giro: number, f: number, ojos: number, fase = 0, extra: Partial<EstadoAhogado> = {}): EstadoAhogado =>
  ahogado(pos, giro, POSE_A.quieto(f, fase), { silueta: 0.88, ojos, ...extra });

// ================================================================= lugares y planos que se repiten
/** Pico en la orilla sur, junto al farol. */
const P_SUR: V3 = [0.3, 0, 11.6];
/** El borde de la orilla sur (el agua empieza en z = 9,5). */
const BORDE_SUR: V3 = [0.25, 0, 10.15];
/** Pico en la orilla norte (ya ha salido del agua), mirando al río. */
const P_NORTE: V3 = [0.2, 0, -12.2];
/** Plano del bucle (primer y último fotograma): a ras del agua, de noche, con burbujas que suben. */
const CAM_RIO: V3 = [-4.2, 0.55, 6.8];
const MIRA_RIO: V3 = [1.2, -0.45, -2.6];
/** El ahogado del fondo (el del principio y el final). */
const A_FONDO: V3 = [1.0, fondo(-4), -4];
const BURBUJAS_RIO: V3 = [1.0, -2.7, -3.6];
const SUPERFICIE_RIO: V3 = [1.0, NIVEL + 0.02, -3.6];
/** La luz de la lámpara de Pico bajo el agua (más fuerte de lo normal para que se vea el ahogado). */
const LUZ_LAMPARA = (pos: V3): Luz => ({ pos, color: [0.62, 0.9, 0.95], radio: 6.5, fuerza: 0.95, halo: false });
/** Burbujas del fondo y pompas que revientan en la superficie (el plano del bucle). */
const burbujasRio = (f: number): Emisor[] => [burbujas(BURBUJAS_RIO, f, 16, 21, 0.35), ...salpica(SUPERFICIE_RIO, f, 42, 0.35, 6, 23)];

// ================================================================= 1. Hay algo mortal escondido en este río… y te quita 4 corazones de un solo golpe.
// voz: «Hay algo mortal» f 2–33 (mortal ≈24–33) · «escondido» 35–53 · «en este río…» 55–69 · «y te quita» 79–95 · «4 corazones» 96–120 · «golpe» 141–161.
// A ras del agua de noche (el mismo plano con el que termina el vídeo): en «mortal» la cámara se hunde y abajo se encienden dos ojos.
// Después, desde la orilla: un ahogado sale del agua, levanta el tridente y lo lanza a la cámara. La barra de vida pierde 4 corazones.
const R1 = { hunde: 18, ojos: 24, corte: 76, sale: 78, alza: 96, lanza: 128, golpe: 145 };
const CAM1B: V3 = [0.35, 1.65, 10.6];
const A1: V3 = [0.6, -0.85, 6.0];
const a1 = (f: number) => {
  const y = claves(f, [[R1.sale, -2.4], [R1.alza - 4, A1[1]]]);
  const p = clamp((f - R1.alza) / (R1.lanza + 6 - R1.alza));
  return ahogado([A1[0], y + 0.04 * Math.sin(f * 0.15), A1[2]], mirarA(A1, CAM1B), f < R1.alza ? POSE_A.nadar(f) : POSE_A.lanzar(f, p),
    { tridente: f < R1.lanza, ojos: 1.6, boca: f >= R1.lanza - 6 && f < R1.lanza + 6 ? 1 : 0 });
};
export const AlgoMortal: Animacion = {
  plano: (f, d) => {
    if (f < R1.corte) {
      const h = sube(f, R1.hunde, 14);
      const t = easeIO(f / R1.corte);
      const pos: V3 = [lerp(CAM_RIO[0], -1.2, t), lerp(CAM_RIO[1], -1.95, h) + 0.04 * Math.sin(f * 0.2), lerp(CAM_RIO[2], 0.8, t)];
      const ojos = sube(f, R1.ojos, 9);
      const sub = clamp((f - R1.ojos + 4) / 30);
      return {
        pos, mira: mezclaV(MIRA_RIO, [1.0, -3.5, -4.2], h), fov: 52, kV: 1.1, fovV: 76,
        ahogados: [ahogado(arriba(A_FONDO, 0.9 * sub), mirarA(A_FONDO, pos), POSE_A.arriba(f, 0.5), { silueta: 0.85, ojos: 0.3 + 1.5 * ojos })],
        particulas: [...burbujasRio(f), burbujas(arriba(A_FONDO, 1.9), f, 10, 24, 0.2), motas([0, -2.5, -1], f)],
        submarino: h,
        peligro: 0.45 * ojos,
        ...noche(),
      };
    }
    const g = f;
    const a = a1(g);
    const desde = manoDe(a1(R1.lanza));
    const hasta: V3 = [CAM1B[0] + 0.05, CAM1B[1] - 0.05, CAM1B[2] - 0.55];
    const k = clamp((g - R1.lanza) / (R1.golpe - R1.lanza));
    const tri = g >= R1.lanza && g < R1.golpe ? [vuela(desde, hasta, k * k * 0.6 + 0.4 * k, g * 0.15)] : [];
    const golpe = pulso(g, R1.golpe, 22);
    return {
      pos: sacude(CAM1B, g, 1.6 * golpe + 0.15 * sube(g, R1.lanza - 10, 10)), mira: [0.55, 0.6, 3.5], fov: 42, kV: 1.15, fovV: 74, alabeo: g >= R1.golpe ? 0.12 * sube(g, R1.golpe, 6) : 0,
      ahogados: [a],
      tridentes: tri,
      particulas: [chapoteo([A1[0], NIVEL, A1[2]], g - R1.sale, 31, 1.2, 30, 0.5), ...salpica([A1[0], NIVEL, A1[2]], g, 30, 0.4, 6, 33), motas([0.5, 1, 5], g, "#C8E8FF", 34, 5)],
      peligro: 0.35 + 0.65 * sube(g, R1.golpe, 4),
      destello: 0.75 * pulso(g, R1.golpe, 12), colorDestello: "#FF2A3A",
      ...noche(LUNA_S),
    };
  },
  Capa: () => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto="ALGO MORTAL" desde={R1.ojos - 2} hasta={R1.corte - 6} resalta="ALGO MORTAL" />
        <BarraVida desde={R1.alza - 4} perdidos={4 * clamp((f - R1.golpe) / 8)} aviso={f >= R1.alza && f < R1.golpe ? 1 : 0} texto="−4" pTexto={clamp((f - R1.golpe - 3) / 14)} />
      </>
    );
  },
  sonidos: () => [...en([0], "viento", 0.35), ...en([2, 30], "burbujas", 0.4), ...en([R1.hunde + 4], "chapoteo", 0.45), ...en([R1.ojos], "zumbido", 0.45), ...en([R1.ojos + 2], "latido", 0.5),
    ...en([R1.sale], "chapoteo", 0.7), ...en([R1.alza - 6], "grunido", 0.55), ...en([R1.alza + 4], "brillo", 0.35), ...en([R1.lanza], "tridente", 0.75),
    ...en([R1.golpe], "golpe", 0.85), ...en([R1.golpe + 2], "dano", 0.8)],
};

// ================================================================= 2. Pico lo descubrió de la peor manera.
// voz: «Pico lo descubrió» f 7–40 · «de la peor manera» f 41–66.
// Pico, en la orilla sur junto al farol, mira el río. En «de la peor manera», la cámara se acerca de golpe a su cara.
const R2 = { nombre: 6, peor: 41 };
export const PeorManera: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / R2.peor);
    const z = sube(f, R2.peor, 10);
    const cam = mezclaV(mezclaV([2.4, 1.0, 7.6], [1.9, 1.25, 8.2], t), [1.0, 1.8, 9.35], z);
    return {
      pos: cam, mira: mezclaV([0.3, 1.25, 11.6], [0.3, 1.9, 11.6], z), miraV: mezclaV([0.3, 1.6, 11.6], [0.3, 1.95, 11.6], z), fov: 44, kV: 1.25, fovV: 64,
      pico: pico(P_SUR, mirarA(P_SUR, [1.6, 0, 6]), POSE.reposo(f), { cara: f > R2.peor + 8 ? "susto" : "normal" }),
      ahogados: [sombra([2.0, fondo(4), 4.0], 3.0, f, 0.4 + 0.4 * z)],
      particulas: [...salpica([1.6, NIVEL, 6.5], f, 46, 0.3, 5, 41), burbujas([1.6, -2.2, 6.5], f, 8, 42, 0.3)],
      peligro: 0.4 * z,
      ...noche(LUNA_N),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return <Etiqueta plano={pl} en={arriba(cabezaPico(pl.pico!), 0.75)} texto="PICO" p={clamp((f - R2.nombre) / 10) * (1 - clamp((f - R2.peor + 6) / 6))} color={COLORES.principal} />;
  },
  sonidos: () => [...en([R2.nombre], "pop", 0.4), ...en([R2.peor], "latido", 0.6), ...en([R2.peor + 2], "susto", 0.3)],
};

// ================================================================= 3. Quería cruzar el río para volver a casa.
// voz: f 6–59 («casa» ≈50). Desde detrás de Pico, la grúa sube: al otro lado del río, su casa con las ventanas encendidas.
const R3 = { casa: 40 };
export const CruzarRio: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const k = clamp(f / 46);
    const p = mezclaV(P_SUR, BORDE_SUR, easeIO(k));
    return {
      pos: mezclaV([1.9, 2.1, 15.4], [1.7, 3.7, 16.8], t), mira: mezclaV([0.2, 1.2, 6], [0, 0.1, -10], t), miraV: mezclaV([0.2, 0.8, 6], [0, -0.6, -10], t), fov: 48, kV: 1.1, fovV: 68,
      pico: pico(p, Math.PI, k < 1 ? POSE.andar(f) : POSE.reposo(f)),
      ahogados: [sombra([-2.5, fondo(1), 1], 0.5, f, 0.35)],
      particulas: [...salpica([-2.5, NIVEL, 1], f, 50, 0.3, 5, 51)],
      ...noche(LUNA_N),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return <Senal plano={plano(f)} en={[0, 5.2, -20]} texto="CASA" p={clamp((f - R3.casa) / 12)} dx={190} dy={-110} color={COLORES.acento} />;
  },
  sonidos: () => [...en(cada(4, 46, 10), "paso", 0.3), ...en([R3.casa], "pop", 0.4)],
};

// ================================================================= 4. Era de noche, pero solo eran 20 bloques.
// voz: «Era de noche» f 7–24 · «pero» 33–39 · «solo eran 20 bloques» 41–68.
// La cámara baja desde la luna hasta una vista alta del río; una flecha mide la anchura: 20 BLOQUES. Pico se mete en el agua.
const R4 = { baja: 8, mide: 40, entra: 70 };
const CAM4: V3 = [9.5, 15.5, 17];
const LUNA4: V3 = [-0.3, 0.45, -0.84];
export const VeinteBloques: Animacion = {
  plano: (f, d) => {
    const b = sube(f, R4.baja, 30);
    const e = sube(f, R4.entra, 10);
    const p: V3 = [BORDE_SUR[0], lerp(0, NADA_Y + 0.3, e), lerp(BORDE_SUR[2], 9.0, e)];
    return {
      pos: mezclaV(suma(CAM4, [0, -2, 2]), CAM4, b), mira: mezclaV(suma(suma(CAM4, [0, -2, 2]), LUNA4, 30), [0.3, -1.4, -0.6], b), miraV: mezclaV(suma(suma(CAM4, [0, -2, 2]), LUNA4, 30), [0.3, -1.0, -0.6], b), fov: 50, kV: 1.2, fovV: 74,
      pico: pico(p, Math.PI, f < R4.entra ? POSE.reposo(f) : POSE.nadar(f), { mojado: e }),
      ahogados: [sombra([-2.6, fondo(-2), -2], 1.2, f, 0.35), sombra([3.1, fondo(3), 3], 4.2, f, 0.35, 2)],
      particulas: [chapoteo([p[0], NIVEL, 9.1], f - R4.entra - 3, 61, 1.1, 26)],
      ...noche(LUNA4),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const p = clamp((f - R4.mide) / 22);
    return <Medida plano={plano(f)} a={[0.25, 0.05, 9.5]} b={[0.25, 0.05, -10.5]} p={p} texto={`${Math.round(20 * clamp((f - R4.mide - 6) / 18))} BLOQUES`} />;
  },
  sonidos: () => [...en([0], "viento", 0.3), ...en([R4.mide], "brillo", 0.4), ...en(cada(R4.mide + 8, R4.mide + 26, 3), "bloque", 0.12), ...en([R4.mide + 26], "acierto", 0.4), ...en([R4.entra + 3], "chapoteo", 0.7)],
};

// ================================================================= 5. A mitad del río, algo le rozó el pie.
// voz: «A mitad del río» f 7–32 · «algo le rozó» 40–59 · «el pie» 60–73.
// Travelling a ras del agua con Pico nadando. Corte bajo el agua: una mano oscura sube del fondo y le roza el pie. Corte a su cara: susto.
const R5 = { abajo: 38, roce: 48, cara: 60 };
const z5 = (f: number) => lerp(2.8, 0.2, easeIO(clamp(f / R5.abajo)));
export const RozaElPie: Animacion = {
  plano: (f, d) => {
    if (f < R5.abajo) {
      const z = z5(f);
      return {
        pos: [2.6, 0.32 + 0.04 * Math.sin(f * 0.2), z - 3.0], mira: [0, 0.25, z + 0.2], miraV: [0.4, 0.2, z - 0.2], fov: 48, kV: 1.3, fovV: 70,
        pico: picoNada(0, z, Math.PI, POSE.nadar(f), f),
        particulas: [...salpica([0, NIVEL, z - 0.2], f, 18, 0.7, 10, 71), motas([1, 0, z], f, "#C8E8FF", 72, 4)],
        ...noche(LUNA_N),
      };
    }
    if (f < R5.cara) {
      const g = f - R5.abajo;
      const k = claves(f, [[R5.abajo, 0], [R5.roce, 1], [R5.roce + 6, 1], [R5.cara, 0.2]]);
      const a = ahogado([0.45, -3.95 + 0.35 * k, -0.25], mirarA([0.45, 0, -0.25], [0, 0, 0.2]), POSE_A.alcanzar(f, k), { silueta: 0.92, ojos: 0.2 });
      return {
        pos: [1.6, -3.55 + 0.1 * Math.sin(g * 0.1), 2.3], mira: [0.15, -1.55, -0.1], fov: 56, kV: 1.05, fovV: 80,
        pico: picoNada(0, 0.2, Math.PI, POSE.flotar(f), f),
        ahogados: [a],
        particulas: [burbujas([0.1, -1.6, 0.2], f, 8, 73, 0.3), motas([0.5, -2.5, 0.5], f, "#7FD3DE", 74, 4)],
        submarino: 1,
        luces: [LUZ_LAMPARA([0, -0.6, -0.4])],
        ...noche(LUNA_N),
      };
    }
    const g = f - R5.cara;
    const k = sube(g, 0, 6);
    return {
      pos: sacude([0.95, 0.42, -1.55], g, 0.4 * pulso(g, 0, 10)), mira: [0, 0.2, 0.2], fov: 46, kV: 1.1, fovV: 66,
      pico: picoNada(0, 0.2, mirarA([0, 0, 0.2], [0.95, 0, -1.55]) + 0.3, POSE.susto(f, k), f, { cara: "susto" }),
      particulas: [chapoteo([0, NIVEL, 0.2], g, 75, 1, 24, 0.4)],
      peligro: 0.5 * k,
      ...noche(LUNA_N),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    if (f < R5.cara) return null;
    const pl = plano(f);
    return <Etiqueta plano={pl} en={arriba(cabezaPico(pl.pico!), 0.85)} texto="!" p={clamp((f - R5.cara) / 8)} color="#FF4D5E" tam={110} />;
  },
  sonidos: () => [...en(cada(4, R5.abajo, 12), "nado", 0.35), ...en([R5.abajo], "burbujas", 0.5), ...en([R5.roce - 2], "roce", 0.75), ...en([R5.cara], "susto", 0.6), ...en([R5.cara + 1], "chapoteo", 0.5)],
};

// ================================================================= 6. Miró abajo: una sombra subía desde el fondo.
// voz: «Miró abajo» f 7–20 · «una sombra» 40–62 · «subía» 64–79 · «desde el fondo» 80–96.
// Por encima del hombro de Pico, el agua negra; corte bajo el agua: una sombra con dos ojos sube despacio desde el fondo.
const R6 = { mira: 7, corte: 36, sombra: 40 };
const A6 = (f: number): EstadoAhogado => {
  const k = sube(f, R6.sombra + 6, 70);
  return ahogado([0.35, lerp(fondo(-1), -3.35, k), lerp(-1.4, -1.0, k)], mirarA([0.35, 0, -1.2], [0, 0, 0.2]), POSE_A.nadar(f), { silueta: lerp(0.95, 0.7, k), ojos: 0.5 + 1.3 * sube(f, R6.sombra, 30), inclina: -0.25 });
};
export const SombraDelFondo: Animacion = {
  plano: (f, d) => {
    if (f < R6.corte) {
      const k = sube(f, R6.mira, 12);
      return {
        pos: [0.9, 1.75, -2.2], mira: [0.0, lerp(0.5, -0.3, k), 0.2], fov: 46, kV: 1.25, fovV: 66,
        pico: picoNada(0, 0.2, mirarA([0, 0, 0.2], [0.9, 0, -2.2]), { ...POSE.flotar(f), cabeza: [0.75 * k, 0] }, f, { cara: "susto" }),
        ahogados: [ahogado([0.35, fondo(-1), -1.4], 0, POSE_A.quieto(f), { silueta: 0.95, ojos: 0.6 * sube(f, 22, 14) })],
        particulas: [...salpica([0, NIVEL, 0.2], f, 30, 0.35, 6, 81)],
        ...noche(LUNA_N),
      };
    }
    const g = f - R6.corte;
    return {
      pos: [lerp(2.9, 2.3, easeIO(g / (d - R6.corte))), lerp(-2.6, -2.5, g / (d - R6.corte)), lerp(2.8, 2.2, easeIO(g / (d - R6.corte)))], mira: [0.25, -3.0, -0.8], fov: 54, kV: 1.05, fovV: 78,
      pico: picoNada(0, 0.2, Math.PI, { ...POSE.flotar(f), cabeza: [0.6, 0] }, f, { cara: "susto" }),
      ahogados: [A6(f)],
      particulas: [burbujas(arriba(A6(f).pos, 1.9), f, 10, 82, 0.2), motas([0.5, -3, 0], f, "#7FD3DE", 83, 5)],
      luces: [LUZ_LAMPARA([0, -0.5, -0.3])],
      submarino: 1,
      peligro: 0.2 + 0.4 * sube(f, R6.sombra, 50),
      ...noche(LUNA_N),
    };
  },
  sonidos: () => [...en([R6.mira], "latido", 0.4), ...en([R6.corte], "burbujas", 0.55), ...en([R6.sombra], "zumbido", 0.5), ...en([R6.sombra + 4, R6.sombra + 30], "latido", 0.55), ...en([80], "grunido", 0.35)],
};

// ================================================================= 7. Era un ahogado, un zombi cubierto de algas.
// voz: «Era un ahogado» f 7–29 · «un zombi» 41–50 · «cubierto de algas» 51–92.
// Retrato bajo el agua, a la luz de la lámpara de Pico: la cámara gira despacio alrededor del ahogado. Señal ALGAS.
const R7 = { titular: 6, zombi: 41, algas: 51 };
const A7: V3 = [0.35, -3.35, -1.0];
export const EraUnAhogado: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const ang = lerp(0.55, -0.35, t);
    const r = lerp(2.9, 2.3, t);
    const cam: V3 = [A7[0] + r * Math.sin(ang), A7[1] + 1.55 + 0.05 * Math.sin(f * 0.1), A7[2] + r * Math.cos(ang)];
    return {
      pos: cam, mira: arriba(A7, 1.35), miraV: arriba(A7, 1.2), fov: 46, kV: 1.15, fovV: 70,
      ahogados: [ahogado(A7, mirarA(A7, cam) - 0.15, POSE_A.quieto(f), { ojos: 1.0, boca: f >= R7.zombi && f < R7.zombi + 12 ? 1 : 0, inclina: -0.05 })],
      particulas: [burbujas(arriba(A7, 1.95), f, 8, 91, 0.15), motas(arriba(A7, 1), f, "#9FE3EA", 92, 4)],
      luces: [LUZ_LAMPARA([0.6, -1.0, 0.6])],
      submarino: 1,
      peligro: 0.3,
      ...noche(LUNA_N),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto="AHOGADO" desde={R7.titular} resalta="AHOGADO" color={COLORES.principal} />
        <Senal plano={plano(f)} en={arriba(A7, 2.0)} texto="ALGAS" p={clamp((f - R7.algas) / 12)} dx={300} dy={150} color={COLORES.acento} />
      </>
    );
  },
  sonidos: () => [...en([R7.titular], "pop", 0.4), ...en([R7.zombi], "grunido", 0.6), ...en([R7.algas], "brillo", 0.3), ...en([20, 70], "burbujas", 0.35)],
};

// ================================================================= 8. Y detrás venían más.
// voz: «Y detrás» f 7–22 · «venían más» f 31–51.
// La cámara se aleja del primer ahogado: detrás, en la oscuridad, se encienden más pares de ojos, uno a uno.
const R8 = { mas: 30 };
const DETRAS: { pos: V3; f0: number }[] = [
  { pos: [-2.3, fondo(-4.5), -4.5], f0: R8.mas },
  { pos: [2.9, fondo(-5.5), -5.5], f0: R8.mas + 6 },
  { pos: [-0.6, fondo(-7), -7.4], f0: R8.mas + 12 },
  { pos: [4.6, fondo(-3), -3.2], f0: R8.mas + 18 },
];
export const VeniaMas: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const cam: V3 = [lerp(2.0, 2.6, t), lerp(-2.3, -2.0, t), lerp(1.0, 2.8, t)];
    return {
      pos: cam, mira: [0.6, -3.1, -3.0], fov: 56, kV: 1.05, fovV: 80,
      ahogados: [
        ahogado(A7, mirarA(A7, [0, 0, 1.5]), POSE_A.nadar(f), { ojos: 1.5, silueta: 0.35, inclina: -0.2 }),
        ...DETRAS.map(({ pos, f0 }, i) => {
          const k = sube(f, f0, 8);
          const p: V3 = [pos[0], pos[1], pos[2] + 0.02 * Math.max(0, f - f0)];
          return ahogado(p, mirarA(p, [0, 0, 0.5]), POSE_A.andar(f, 1, i * 1.3), { silueta: 0.9, ojos: 1.7 * k, aparece: k > 0 ? 1 : 0, tridente: i === 1 });
        }),
      ],
      particulas: [burbujas(arriba(A7, 1.9), f, 8, 101, 0.2), motas([0.5, -3, -3], f, "#7FD3DE", 102, 6)],
      luces: [LUZ_LAMPARA([0.4, -0.9, 0.4])],
      submarino: 1,
      peligro: 0.4 + 0.5 * sube(f, R8.mas, 24),
      ...noche(LUNA_N),
    };
  },
  sonidos: () => [...en(DETRAS.map((x) => x.f0), "zumbido", 0.32), ...en([R8.mas + 4], "grunido", 0.5), ...en([8, R8.mas + 14], "latido", 0.6)],
};

// ================================================================= 9. Pico nadó con todas sus fuerzas hasta la orilla.
// voz: «Pico nadó» f 7–29 · «con todas sus fuerzas» 30–58 · «hasta la orilla» 59–74.
// Travelling lateral a ras del agua: Pico nada a toda prisa hacia el norte, con los ojos detrás de él bajo el agua, y sale a la orilla.
const R9 = { orilla: 56, fuera: 72 };
const pico9 = (f: number): EstadoPico => {
  if (f < R9.orilla) {
    const z = lerp(0.2, -8.8, easeIO(clamp(f / R9.orilla)) * 0.3 + 0.7 * clamp(f / R9.orilla));
    return picoNada(0, z, Math.PI, POSE.nadar(f, 0.6), f, { cara: "susto" });
  }
  const k = clamp((f - R9.orilla) / (R9.fuera - R9.orilla));
  const z = lerp(-8.8, -11.6, easeIO(k));
  const y = claves(f, [[R9.orilla, NADA_Y], [R9.orilla + 6, -1.05], [R9.orilla + 11, -0.9], [R9.fuera - 2, 0], [R9.fuera, 0]]);
  if (f < R9.fuera) return pico([0, y, z], Math.PI, POSE.trepar(f, Math.sin(Math.PI * k)), { mojado: 1, cara: "susto" });
  const gira = sube(f, R9.fuera, 8);
  return pico([0, 0, -11.6], lerp(Math.PI, 0.25, gira), POSE.reposo(f), { mojado: 1, cara: "susto" });
};
export const NadaALaOrilla: Animacion = {
  plano: (f, d) => {
    const p = pico9(f);
    const z = Math.max(p.pos[2], -11.2);
    // al salir del agua, la cámara sube con Pico para que no se le corte la cabeza
    const fuera = sube(f, R9.orilla, 14);
    return {
      pos: [3.0, lerp(0.6, 1.35, fuera), z - 2.4 - 0.6 * fuera], mira: [0, lerp(0.3, 1.15, fuera), z + 0.8], miraV: [0.3, lerp(0.15, 1.0, fuera), z + 0.3], fov: 50, kV: 1.3, fovV: 72,
      pico: p,
      ahogados: [0, 1, 2].map((i) => {
        const az = lerp(1.5 + i * 1.3, -6.2 + i * 1.1, clamp(f / 75));
        return sombra([[-0.8, 1.2, 0.2][i], Math.max(fondo(az), -3.6), az], Math.PI, f, 1.2, i * 2, { pose: POSE_A.nadar(f, i), inclina: 0.6 });
      }),
      particulas: f < R9.orilla + 8 ? [...salpica([0, NIVEL, p.pos[2] - 0.3], f, 12, 0.95, 12, 111), chapoteo([0, NIVEL, -9.4], f - R9.orilla - 4, 112, 1.2, 26)] : [gotas(p.pos, f, 113)],
      peligro: 0.5,
      ...noche(LUNA_N),
    };
  },
  sonidos: () => [...en(cada(2, R9.orilla, 8), "nado", 0.45), ...en([4], "latido", 0.45), ...en([R9.orilla + 4], "chapoteo", 0.65), ...en([R9.fuera - 2], "paso", 0.5), ...en([R9.fuera + 2], "latido", 0.5)],
};

// ================================================================= 10. Uno de ellos levantó un tridente… y lo lanzó.
// voz: «…levantó un tridente…» f 4–55 (tridente ≈40–55) · «y lo lanzó» 66–86 (lanzó ≈75).
// Por encima del hombro de Pico, en la orilla norte: un ahogado asoma del agua, levanta el tridente (señal) y lo lanza.
const R10 = { sale: 2, alza: 26, senal: 40, lanza: 76 };
const A10: V3 = [0.75, -0.85, -6.4];
const ahogado10 = (f: number): EstadoAhogado => {
  const y = claves(f, [[R10.sale, -2.6], [R10.alza - 2, A10[1]]]) + 0.04 * Math.sin(f * 0.15);
  const p = clamp((f - R10.alza) / (R10.lanza + 2 - R10.alza));
  return ahogado([A10[0], y, A10[2]], mirarA(A10, P_NORTE), f < R10.alza ? POSE_A.nadar(f) : POSE_A.lanzar(f, p), { tridente: f < R10.lanza, ojos: 1.6, boca: f >= R10.lanza - 4 && f < R10.lanza + 6 ? 1 : 0 });
};
/** El camino del tridente: de la mano del ahogado al escudo de Pico (la punta llega al escudo). */
const TRI_DESDE = manoDe(ahogado10(R10.lanza));
const P_ESCUDO = escudoDe(pico(P_NORTE, 0, {}));
const TRI_HASTA: V3 = (() => {
  const d: V3 = [P_ESCUDO[0] - TRI_DESDE[0], P_ESCUDO[1] - TRI_DESDE[1], P_ESCUDO[2] - TRI_DESDE[2]];
  const l = Math.hypot(...d);
  return suma(P_ESCUDO, d, -1.0 / l);
})();
/** Fracción del vuelo que se ve en la escena 10 (el resto, a cámara lenta en la 11). */
const VUELO10 = 0.3;
export const ElTridente: Animacion = {
  plano: (f, d) => {
    const a = ahogado10(f);
    const k = clamp((f - R10.lanza) / (d - R10.lanza));
    const t = easeIO(f / d);
    return {
      pos: mezclaV([-1.25, 2.25, -15.0], [-0.95, 2.05, -14.4], t), mira: mezclaV([0.6, 0.45, -6.5], [0.6, 0.7, -7.5], sube(f, R10.lanza, 10)), miraV: [0.6, 0.2, -6.8], fov: 38, kV: 1.0, fovV: 64,
      pico: pico(P_NORTE, 0.05, POSE.reposo(f), { mojado: 1, cara: "susto" }),
      ahogados: [a, sombra([-2.6, fondo(-4), -4], 0.4, f, 1.1)],
      tridentes: f >= R10.lanza ? [vuela(TRI_DESDE, TRI_HASTA, VUELO10 * k, f * 0.05)] : [],
      particulas: [chapoteo([A10[0], NIVEL, A10[2]], f - R10.sale, 121, 1.2, 30, 0.5), ...salpica([A10[0], NIVEL, A10[2]], f, 30, 0.35, 6, 122),
        destellos(arriba(manoDe(a), 0.9), f - R10.senal, 123, "#8CF0E0", 12, 0.5)],
      peligro: 0.45 + 0.3 * sube(f, R10.lanza, 10),
      ...noche(LUNA_S),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    const a = pl.ahogados![0];
    return <Senal plano={pl} en={arriba(manoDe(a), 0.8)} texto="TRIDENTE" p={clamp((f - R10.senal) / 10) * (1 - clamp((f - R10.lanza + 10) / 8))} dx={240} dy={-90} color={COLORES.principal} />;
  },
  sonidos: () => [...en([R10.sale + 2], "chapoteo", 0.7), ...en([R10.alza - 6], "grunido", 0.5), ...en([R10.senal], "brillo", 0.45), ...en([R10.senal + 2], "zumbido", 0.3),
    ...en([R10.lanza - 2], "grunido", 0.45), ...en([R10.lanza], "tridente", 0.8)],
};

// ================================================================= 11. Pico sacó su escudo justo a tiempo. ¡Clang!
// voz: «Pico sacó» f 7–27 · «su escudo justo a tiempo» 28–59 · «¡Clang!» 69–84.
// Plano lateral a cámara lenta: el tridente cruza el aire, Pico levanta el escudo y… ¡CLANG! (chispas). El tridente rebota y se clava.
const R11 = { saca: 18, choque: 69, clavado: 86 };
const CLAVADO: V3 = [1.45, 0.62, -11.65];
const tridente11 = (f: number): EstadoTridente => {
  if (f < R11.choque) {
    const k = f / R11.choque;
    // muy lento al principio, y acelera al llegar
    return vuela(TRI_DESDE, TRI_HASTA, VUELO10 + (1 - VUELO10) * (0.55 * k + 0.45 * k * k * k), f * 0.02);
  }
  const k = clamp((f - R11.choque) / (R11.clavado - R11.choque));
  const pos: V3 = [lerp(TRI_HASTA[0], CLAVADO[0], k), lerp(TRI_HASTA[1], CLAVADO[1], k) + 1.6 * Math.sin(Math.PI * k) * (1 - 0.3 * k), lerp(TRI_HASTA[2], CLAVADO[2], k)];
  return { pos, giro: lerp(Math.PI, 0.7, k), cabeceo: lerp(-0.1, -Math.PI * 2 - 1.25, easeIO(k)), giroPropio: 0, brillo: 1 - 0.5 * k };
};
export const Escudo: Animacion = {
  plano: (f, d) => {
    const esc = sube(f, R11.saca, 12);
    const choque = pulso(f, R11.choque, 14);
    const empuje = sube(f, R11.choque, 4) * (1 - sube(f, R11.choque + 6, 14));
    const p = pico(suma(P_NORTE, [0, 0, -0.18 * sube(f, R11.choque, 5)]), 0, POSE.escudo(f, esc, { ...POSE.reposo(f), inclina: -0.18 * empuje }), { mojado: 1, escudo: esc, cara: "susto" });
    return {
      pos: sacude(mezclaV([4.4, 1.35, -10.0], [4.0, 1.3, -10.6], easeIO(f / d)), f, 1.4 * choque), mira: [0.4, 1.2, -10.4], miraV: [0.4, 1.2, -11.3], fov: 46, kV: 1.0, fovV: 78,
      pico: p,
      tridentes: [tridente11(f)],
      ahogados: [ahogado([A10[0], A10[1] + 0.04 * Math.sin(f * 0.15), A10[2]], mirarA(A10, P_NORTE), POSE_A.quieto(f), { ojos: 1.6 })],
      particulas: [chispas(P_ESCUDO, f - R11.choque, 131), destellos(P_ESCUDO, f - R11.choque, 132, "#FFF3B0", 16, 0.4), polvo([CLAVADO[0], 0.05, CLAVADO[2]], f - R11.clavado, 133, 10)],
      destello: 0.2 * pulso(f, R11.choque, 10), colorDestello: "#FFF6D8",
      peligro: 0.5 * (1 - sube(f, R11.choque, 20)),
      ...noche(LUNA_S),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return <Impacto plano={plano(f)} en={suma(P_ESCUDO, [0, 0.25, 0])} p={clamp((f - R11.choque) / 26)} texto="¡CLANG!" />;
  },
  sonidos: () => [...en([R11.saca], "brillo", 0.3), ...en([R11.saca + 2], "golpe", 0.25), ...en([4], "tridente", 0.35), ...en([30, 50], "latido", 0.5), ...en([R11.choque], "clang", 0.75), ...en([R11.clavado], "golpe", 0.5)],
};

// ================================================================= 12. Sin escudo, habría perdido 4 corazones.
// voz: «Sin escudo» f 7–26 · «habría perdido 4 corazones» 31–78.
// Junto al tridente clavado en la arena: la barra de vida avisa (4 corazones en rojo), se rompen… y vuelven: el escudo le salvó.
const R12 = { barra: 26, aviso: 31, rompe: 58, cura: 78 };
export const CuatroCorazones: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    return {
      pos: mezclaV([3.2, 0.55, -9.8], [2.8, 0.9, -10.1], t), mira: mezclaV([1.3, 0.75, -11.7], [0.9, 1.05, -11.9], t), miraV: [1.0, 1.1, -11.8], fov: 46, kV: 1.2, fovV: 66,
      pico: pico(suma(P_NORTE, [0, 0, -0.18]), 0.3, POSE.escudo(f, 1, POSE.reposo(f)), { mojado: 1, escudo: 1, cara: f > R12.cura ? "contento" : "normal" }),
      tridentes: [{ pos: CLAVADO, giro: 0.7, cabeceo: 1.25, brillo: 0.5 }],
      particulas: [gotas(suma(P_NORTE, [0, 0, -0.18]), f, 141)],
      ...noche(LUNA_S),
    };
  },
  Capa: () => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto="SIN ESCUDO…" desde={4} hasta={R12.aviso + 6} resalta="SIN ESCUDO…" />
        <BarraVida desde={R12.barra} perdidos={4 * clamp((f - R12.rompe) / 10)} aviso={f >= R12.aviso && f < R12.rompe ? 1 : 0} cura={clamp((f - R12.cura) / 8)}
          texto="−4" pTexto={clamp((f - R12.rompe - 4) / 14) * (1 - clamp((f - R12.cura) / 6))} />
      </>
    );
  },
  sonidos: () => [...en([R12.barra], "pop", 0.4), ...en([R12.aviso, R12.aviso + 14], "latido", 0.45), ...en([R12.rompe], "dano", 0.7), ...en([R12.cura], "acierto", 0.55)],
};

// ================================================================= 13. Pero el ahogado salió del agua a por él.
// voz: f 6–57. Plano bajo en la orilla: el ahogado sale del río chorreando y avanza hacia Pico, que retrocede con el escudo.
const ahogado13 = (f: number, d: number): EstadoAhogado => {
  const k = clamp(f / (d - 4));
  const z = lerp(-8.4, -11.0, k);
  const y = claves(z * -1, [[8.4, -1.75], [9.7, -1.0], [10.5, 0], [11.2, 0]]);
  return ahogado([0.55, y, z], mirarA([0.55, 0, z], P_NORTE), POSE_A.andar(f, 1.2), { ojos: 1.6, boca: f >= 28 && f < 40 ? 1 : 0, inclina: 0.06 });
};
export const SaleDelAgua: Animacion = {
  plano: (f, d) => {
    const a = ahogado13(f, d);
    const pz = lerp(-12.4, -12.9, easeIO(f / d));
    return {
      pos: mezclaV([-3.5, 0.75, -12.4], [-3.2, 0.8, -12.9], easeIO(f / d)), mira: [0.5, 1.1, -10.6], miraV: [0.4, 1.3, -11.4], fov: 54, kV: 1.0, fovV: 82,
      pico: pico([0.2, 0, pz], 0.05, POSE.escudo(f, 1, POSE.retroceder(f)), { mojado: 1, escudo: 1, cara: "susto" }),
      ahogados: [a],
      particulas: [gotas(a.pos, f, 151), chapoteo([0.55, NIVEL, -8.6], f, 152, 0.9, 20), ...salpica([0.55, NIVEL, -9.4], f, 24, 0.5, 8, 153)],
      peligro: 0.6,
      ...noche(LUNA_S),
    };
  },
  sonidos: () => [...en([0], "chapoteo", 0.6), ...en(cada(8, 60, 13), "paso", 0.4), ...en([28], "grunido", 0.6), ...en([10, 40], "latido", 0.55)],
};

// ================================================================= 14. Pico retrocedió… y justo entonces salió el sol.
// voz: «Pico retrocedió…» f 6–35 · «y justo entonces» 44–75 · «salió el sol» 85–103.
// Plano lateral mirando al este: Pico retrocede y el ahogado avanza; detrás de ellos, el sol asoma sobre las colinas (rayos).
const R14 = { sol: 82, sale: 100 };
const CAM14: V3 = [-4.6, 1.35, -11.3];
const HORA14 = (f: number) => claves(f, [[0, 0.205], [R14.sol, 0.214], [R14.sale, 0.265], [111, 0.272]]);
const pico14 = (f: number) => pico([0.2, 0, lerp(-12.9, -14.8, easeIO(clamp(f / 70)))], 0.05, POSE.escudo(f, 1, f < 70 ? POSE.retroceder(f) : POSE.reposo(f)),
  { mojado: 1, escudo: 1, cara: f > R14.sale + 4 ? "contento" : "susto", lampara: f < R14.sale });
const ahogado14 = (f: number) => {
  const z = lerp(-11.0, -12.9, easeIO(clamp(f / 74)));
  const luz = sube(f, R14.sale - 4, 8);
  return ahogado([0.55, 0, z], Math.PI - 0.05, luz > 0 ? POSE_A.arder(f, 0.6 * luz) : POSE_A.andar(f, f < 74 ? 1 : 0.2), { ojos: 1.6, tiembla: luz, boca: luz > 0.5 ? 1 : 0 });
};
export const SaleElSol: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const h = HORA14(f);
    return {
      pos: mezclaV(CAM14, suma(CAM14, [1.2, 0.15, -0.4]), t), mira: mezclaV([2.0, 1.4, -13.8], [3.0, 2.0, -14.4], sube(f, R14.sol, 20)), miraV: [1.5, 1.6, -13.8], fov: 46, kV: 1.25, fovV: 74,
      pico: pico14(f),
      ahogados: [ahogado14(f)],
      hora: h,
      luna: [-0.6, 0.35, -0.3],
      destello: 0.35 * pulso(f, R14.sale - 2, 22), colorDestello: "#FFC27A",
      peligro: 0.55 * (1 - sube(f, R14.sale, 10)),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return <Rayos plano={pl} sol={solEn(pl.hora ?? 0.27, pl.pos)} p={0.9 * sube(f, R14.sol + 6, 18)} />;
  },
  sonidos: () => [...en(cada(6, 70, 12), "paso", 0.35), ...en([44, 54, 64, 74], "latido", 0.55), ...en([R14.sol], "amanecer", 0.7), ...en([R14.sale + 2], "grunido", 0.5)],
};

// ================================================================= 15. Con la luz, el ahogado empezó a arder.
// voz: «Con la luz» f 7–21 · «el ahogado empezó» 29–53 · «a arder» 54–67.
// A la luz del sol, el ahogado empieza a echar humo, luego arde y desaparece en una nube. Pico, detrás, respira.
const R15 = { humo: 22, arde: 52, puf: 68 };
const A15: V3 = [0.55, 0, -12.9];
export const Arde: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const fuego = claves(f, [[R15.humo, 0], [R15.arde, 0.35], [R15.arde + 8, 1]]);
    const ap = 1 - sube(f, R15.puf, 4);
    const cam = mezclaV([3.6, 1.45, -11.2], [3.0, 1.55, -11.6], t);
    return {
      pos: cam, mira: [0.4, 1.25, -13.6], miraV: [0.4, 1.4, -13.6], fov: 48, kV: 1.25, fovV: 70,
      pico: pico([0.2, 0, -14.8], 0.05, POSE.escudo(f, 1 - sube(f, R15.puf + 2, 8), POSE.reposo(f)), { mojado: 0.6, escudo: 1 - sube(f, R15.puf + 2, 8), cara: f > R15.puf ? "contento" : "susto", lampara: false }),
      ahogados: ap > 0.01 ? [ahogado(A15, Math.PI - 0.05, POSE_A.arder(f, 0.4 + 0.6 * clamp(fuego)), { ojos: 1.2, fuego, aparece: ap, tiembla: 0.6, boca: f % 20 < 10 ? 1 : 0, dano: 0.8 * (pulso(f, 36, 6) + pulso(f, R15.arde, 6) + pulso(f, 62, 6)) })] : [],
      particulas: [humo(A15, f - R15.humo, Math.round(6 + 10 * clamp(fuego)), 161, "#5A5A62"), ...(fuego > 0.3 ? [llamas(A15, f, clamp(fuego), 162)] : []), puf(arriba(A15, 0.9), f - R15.puf, 163)],
      hora: 0.29,
      luna: [-0.6, 0.35, -0.3],
    };
  },
  Capa: () => <Titular texto="ARDE CON EL SOL" desde={R15.arde - 2} resalta="ARDE CON EL SOL" />,
  sonidos: () => [...en([R15.humo], "fuego", 0.45), ...en([36, R15.arde, 62], "dano", 0.35), ...en([40], "grunido", 0.55), ...en([R15.arde], "fuego", 0.7), ...en([R15.puf], "pop", 0.6), ...en([R15.puf + 2], "acierto", 0.3)],
};

// ================================================================= 16. Los demás se quedaron abajo, esperando.
// voz: «Los demás» f 6–21 · «se quedaron abajo» 29–50 · «esperando» 64–77.
// Bajo el agua, de día: los otros ahogados esperan en el fondo mirando la luz de arriba. En «esperando», uno gira la cabeza hacia nosotros.
const R16 = { titular: 28, gira: 62 };
const ABAJO: V3[] = [[-1.6, fondo(-2.5), -2.5], [1.3, fondo(-4.2), -4.2], [3.4, fondo(-1.4), -1.4]];
export const Esperando: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const cam: V3 = [lerp(2.6, 2.1, t), lerp(-2.0, -2.8, t), lerp(3.4, 2.6, t)];
    return {
      pos: cam, mira: [0.8, -3.4, -2.6], fov: 56, kV: 1.05, fovV: 80,
      ahogados: ABAJO.map((p, i) => {
        const gira = i === 1 ? sube(f, R16.gira, 10) : 0;
        const pose = POSE_A.arriba(f, 1 - gira, i * 1.7);
        return ahogado(p, mirarA(p, i === 1 ? cam : [0, 0, 6]) + (i === 1 ? 0 : 0.5 - i * 0.4), { ...pose, cabeza: [lerp(-0.7, 0, gira), 0] }, { ojos: 0.8 + 0.9 * gira, tridente: i === 2 });
      }),
      particulas: [motas([1, -3, -2], f, "#C9F4EF", 171, 6), burbujas(arriba(ABAJO[0], 1.9), f, 8, 172, 0.2), burbujas(arriba(ABAJO[2], 1.9), f + 20, 8, 173, 0.2)],
      submarino: 1,
      hora: 0.32,
    };
  },
  Capa: () => <Titular texto={"BAJO EL AGUA\nNO ARDEN"} desde={R16.titular} resalta="NO ARDEN" color={COLORES.principal} />,
  sonidos: () => [...en([0, 40], "burbujas", 0.45), ...en([R16.titular], "pop", 0.35), ...en([R16.gira], "zumbido", 0.45), ...en([R16.gira + 2], "latido", 0.5)],
};

// ================================================================= 17. Si cruzas de noche, haz un puente.
// voz: «Si cruzas de noche» f 10–39 · «haz un puente» f 48–64.
// De noche, en la orilla sur: Pico coloca bloques y el puente cruza el río de una orilla a otra. Los ojos de abajo no le alcanzan.
const R17 = { construye: 44, fin: 68 };
const P17: V3 = [PUENTE.x, 0, RIO.z1 + 1.4];
export const HazUnPuente: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const obra = 20 * easeIO(clamp((f - R17.construye) / (R17.fin - R17.construye)));
    const anda = clamp((f - R17.fin) / 20);
    const p: V3 = [P17[0], 0, lerp(P17[2], P17[2] - 3, anda)];
    return {
      pos: mezclaV([11.2, 6.2, 16.8], [11.0, 7.0, 15.3], t), mira: [8.3, -0.5, 0.5], miraV: [8.9, -0.6, 4.5], fov: 50, kV: 1.15, fovV: 74,
      pico: pico(p, Math.PI, f < R17.construye ? POSE.reposo(f) : f < R17.fin ? POSE.colocar(f) : POSE.andar(f), { mano: f < R17.fin ? "bloque" : null }),
      obra,
      ahogados: [sombra([7.6, fondo(2), 2], 0.3, f, 1.2), sombra([10.4, fondo(-3), -3], 2.6, f, 1.2, 2)],
      particulas: [destellos([PUENTE.x, 0.3, RIO.z1 - obra], f - R17.construye, 181, "#FFE9A8", 6, 0.4), destellos([PUENTE.x, 0.4, RIO.z0], f - R17.fin, 182, "#FFE9A8", 18, 0.8)],
      ...noche([-0.3, 0.45, -0.84]),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto="HAZ UN PUENTE" desde={R17.construye + 2} resalta="PUENTE" />
        <Check plano={plano(f)} en={[PUENTE.x, 1.2, RIO.z0 - 0.5]} tam={150} p={clamp((f - R17.fin) / 10)} />
      </>
    );
  },
  sonidos: () => [...en([4], "viento", 0.3), ...en(cada(R17.construye, R17.fin, 3), "bloque", 0.28), ...en([R17.construye], "pop", 0.35), ...en([R17.fin], "acierto", 0.6)],
};

// ================================================================= 18. ¿Sabías que si un zombi pasa 30 segundos bajo el agua, empieza a convertirse en ahogado?
// voz: «¿Sabías que si un zombi» f 10–51 · «pasa 30 segundos bajo el agua» 52–96 · «empieza a convertirse en ahogado» 100–149.
// Bajo el agua, de día: un zombi normal camina por el fondo. Un cronómetro cuenta 30 s; el zombi tiembla y cambia de color hasta ser un ahogado.
const R18 = { titular: 8, zombi: 24, reloj: 52, lleno: 96, cambia: 100, ahogado: 142 };
const A18 = (f: number): EstadoAhogado => {
  const x = lerp(2.4, -0.2, easeIO(clamp(f / R18.cambia)));
  const z = -1.4;
  const conv = clamp((f - R18.cambia - 4) / (R18.ahogado - R18.cambia - 4));
  return ahogado([x, fondo(z), z], f < R18.cambia ? -Math.PI / 2 + 0.35 : lerp(-Math.PI / 2 + 0.35, 0.45, sube(f, R18.cambia, 14)),
    f < R18.cambia ? POSE_A.andar(f, 0.8) : POSE_A.quieto(f), { zombi: 1 - easeIO(conv), tiembla: f >= R18.cambia && f < R18.ahogado + 4 ? 1 : 0, ojos: 1.4 * easeIO(conv), boca: f >= R18.ahogado && f < R18.ahogado + 10 ? 1 : 0 });
};
export const TreintaSegundos: Animacion = {
  plano: (f, d) => {
    const a = A18(f);
    const t = easeIO(f / d);
    const cam: V3 = [a.pos[0] + lerp(0.6, 0.1, t), -3.3, lerp(2.4, 1.6, t)];
    return {
      pos: cam, mira: [a.pos[0] - 0.2, -3.75, -1.6], miraV: [a.pos[0] - 0.2, -3.6, -1.6], fov: 52, kV: 1.1, fovV: 76,
      ahogados: [a],
      particulas: [burbujas(arriba(a.pos, 1.9), f, 8, 191, 0.15), motas([1, -3, -1], f, "#C9F4EF", 192, 5), ...(f >= R18.ahogado ? [destellos(arriba(a.pos, 1.1), f - R18.ahogado, 193, "#86FBFF", 18, 0.7)] : [])],
      submarino: 1,
      hora: 0.4,
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const p = clamp((f - R18.reloj) / (R18.lleno - R18.reloj));
    return (
      <>
        <Titular texto="¿SABÍAS QUE…?" desde={R18.titular} hasta={R18.reloj - 4} resalta="¿SABÍAS QUE…?" />
        <Senal plano={plano(f)} en={arriba(A18(f).pos, 1.75)} texto="ZOMBI" p={clamp((f - R18.zombi) / 10) * (1 - clamp((f - R18.reloj + 6) / 6))} dx={200} dy={-120} color="#7BC24A" />
        <Cronometro desde={R18.reloj} hasta={R18.cambia + 6} p={p} segundos={30 * p} alerta={clamp((f - R18.lleno) / 4)} />
        <Titular texto={"DE ZOMBI\nA AHOGADO"} desde={R18.cambia + 8} resalta="A AHOGADO" color={COLORES.principal} />
      </>
    );
  },
  sonidos: () => [...en([R18.titular], "pop", 0.4), ...en([R18.zombi], "grunido", 0.35), ...en([R18.reloj], "brillo", 0.35), ...en(cada(R18.reloj + 4, R18.lleno, 7), "bloque", 0.1),
    ...en([R18.lleno], "acierto", 0.4), ...en([R18.cambia + 2], "zumbido", 0.55), ...en([R18.ahogado], "grunido", 0.55), ...en([R18.ahogado + 2], "brillo", 0.4)],
};

// ================================================================= 19. ¿Tú te habrías metido en el agua?
// voz: f 7–45. De noche, en la orilla sur: Pico mira el río (abajo brillan los ojos) y se vuelve hacia nosotros.
const R19 = { gira: 24 };
export const TeHabriasMetido: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const g = sube(f, R19.gira, 10);
    return {
      pos: mezclaV([1.7, 2.0, 14.2], [1.5, 2.2, 13.6], t), mira: [0.0, 0.0, 4.0], miraV: [0.0, 0.4, 5.0], fov: 48, kV: 1.25, fovV: 68,
      pico: pico(BORDE_SUR, lerp(Math.PI, mirarA(BORDE_SUR, [1.6, 0, 14]), g), POSE.reposo(f), { cara: "normal" }),
      ahogados: [sombra([-1.6, fondo(5), 5], 0.4, f, 1.3), sombra([1.8, fondo(3.5), 3.5], 3.4, f, 1.3, 2), sombra([0.4, fondo(1), 1.0], 1.8, f, 1.3, 4)],
      particulas: [...salpica([0.4, NIVEL, 1], f, 40, 0.3, 5, 201)],
      ...noche(LUNA_N),
    };
  },
  Capa: () => <Titular texto={"¿TE HABRÍAS\nMETIDO?"} desde={5} resalta="METIDO?" />,
  sonidos: () => [...en([5], "pop", 0.4), ...en([R19.gira], "latido", 0.35)],
};

// ================================================================= 20. Dímelo en comentarios y sígueme.
// voz: «Dímelo en comentarios» f 6–34 · «y sígueme» f 37–48. De día, Pico saluda desde su puente nuevo.
const P20: V3 = [PUENTE.x, 0, -0.5];
export const DimeloSigueme: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const cam = mezclaV([12.6, 1.7, 3.6], [12.2, 1.85, 3.0], t);
    const b = sube(f, 30, 9);
    return {
      pos: cam, mira: [P20[0], lerp(1.45, 0.6, b), P20[2]], miraV: [P20[0], lerp(1.8, 0.4, b), P20[2]], fov: 44, kV: 1.3, fovV: 62,
      pico: pico(P20, mirarA(P20, cam), f < 4 ? POSE.reposo(f) : POSE.saludar(f), { cara: "contento", lampara: false }),
      obra: 20,
      particulas: [motas([P20[0], 0.5, P20[2]], f, "#FFF3C8", 211, 4)],
      hora: 0.33,
    };
  },
  Capa: () => (
    <>
      <Titular texto="DÍMELO" desde={3} hasta={32} resalta="DÍMELO" />
      <BotonSeguir desde={35} />
    </>
  ),
  sonidos: () => [...en([3], "pop", 0.35), ...en([35], "brillo", 0.45), ...en([37], "acierto", 0.35)],
};

// ================================================================= 21. Y esta noche, cuando cruces el río… escucha.
// voz: «Y esta noche» f 6–26 · «cuando cruces el río…» 35–66 · «escucha» 85–94.
// De noche: la cámara baja desde la orilla hasta ras del agua; suben burbujas y, en «escucha», unas ondas salen de ellas.
// Termina en el mismo encuadre con el que empieza el vídeo: el final enlaza en bucle con «Hay algo mortal escondido en este río…».
const R21 = { escucha: 84 };
export const Escucha: Animacion = {
  plano: (f, d) => {
    const t = easeIO(clamp(f / (d - 1)));
    return {
      pos: mezclaV([-1.5, 3.8, 15.5], CAM_RIO, t), mira: mezclaV([0.5, 0.6, -6], MIRA_RIO, t), fov: 52, kV: 1.1, fovV: 76,
      ahogados: [ahogado(A_FONDO, mirarA(A_FONDO, CAM_RIO), POSE_A.arriba(f, 0.5), { silueta: 0.85, ojos: 0.3 })],
      particulas: [...burbujasRio(f), motas([0, -2.5, -1], f)],
      ...noche(),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        {/* en vertical la luna del bucle queda arriba, justo donde iría el titular: se baja sobre el agua */}
        <Titular texto="Y ESTA NOCHE…" desde={4} hasta={R21.escucha - 8} resalta="NOCHE…" yV={1300} />
        <Titular texto="ESCUCHA…" desde={R21.escucha} resalta="ESCUCHA…" color={COLORES.principal} yV={1300} />
        <Ondas plano={plano(f)} en={SUPERFICIE_RIO} p={clamp((f - R21.escucha) / 18)} />
      </>
    );
  },
  sonidos: () => [...en([4], "viento", 0.4), ...en([30, 60], "burbujas", 0.45), ...en([R21.escucha], "latido", 0.55), ...en([R21.escucha + 4], "burbujas", 0.6)],
};

export const ANIMACIONES: Record<string, Animacion> = {
  AlgoMortal, PeorManera, CruzarRio, VeinteBloques, RozaElPie, SombraDelFondo, EraUnAhogado, VeniaMas, NadaALaOrilla, ElTridente,
  Escudo, CuatroCorazones, SaleDelAgua, SaleElSol, Arde, Esperando, HazUnPuente, TreintaSegundos, TeHabriasMetido, DimeloSigueme, Escucha,
};
