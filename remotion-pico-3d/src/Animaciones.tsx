// Una animación por escena del guion. Cada una define:
//  - plano(f, dur): qué ve la cámara en el fotograma f de la escena (mundo 3D, mano, interfaz, Pico, partículas…);
//  - Capa: los textos y gráficos 2D que van encima;
//  - sonidos: efectos sincronizados.
// El nombre de cada export debe coincidir con "animacion" en data/guion.json y estar en data/animaciones.json.
// Los fotogramas clave salen de las pausas de la voz (ver NOTAS.md).
import React from "react";
import { useCurrentFrame } from "remotion";
import { BotonSeguir, Bocadillo, Check, Contador, CruzRoja, Etiqueta, Tachado, Titular, clamp, easeIO, mezclaV, tramo } from "./componentes";
import { COLORES, useLayout } from "./estilo";
import { AGUA_FUENTE, CAMA, CHARCO, HOYO, LAVA_CORRE, LAVA_QUIETA, LLEGADA_AGUA, MAQUETA, MENAS, SUPERFICIE_LAVA } from "./mundo/mapa";
import type { Emisor, EstadoPico, ObjetoMundo, Plano, Pose, V3 } from "./mundo/tipos";

export type Escena = { id: string; texto: string; animacion: string };
export type CapaProps = { dur: number; escena: Escena; plano: (f: number) => Plano };
export type Efecto = "picar" | "romper" | "recoger" | "caida" | "lava" | "arder" | "latido" | "reaparecer" | "agua" | "paso" | "acierto" | "error";
export type Sonido = { f: number; efecto: Efecto; volumen: number };
export type Animacion = { plano: (f: number, dur: number) => Plano; Capa?: React.FC<CapaProps>; sonidos?: (dur: number) => Sonido[] };

// ---------------------------------------------------------------- ambientes de cada lugar
const LUGAR = {
  galeria: { ambiente: [0.07, 0.075, 0.1] as [number, number, number], fondo: "#04050A", niebla: [9, 30] as [number, number] },
  cueva: { ambiente: [0.12, 0.075, 0.07] as [number, number, number], fondo: "#0D0403", niebla: [14, 46] as [number, number] },
  cuarto: { ambiente: [0.1, 0.11, 0.2] as [number, number, number], fondo: "#060914", niebla: [12, 40] as [number, number] },
  maqueta: { ambiente: [0.66, 0.66, 0.72] as [number, number, number], fondo: COLORES.fondo, niebla: [40, 90] as [number, number] },
  charco: { ambiente: [0.5, 0.5, 0.56] as [number, number, number], fondo: COLORES.fondo, niebla: [30, 80] as [number, number] },
};
/** Las 12 menas ya picadas (el presente de la historia). */
const MINADO = Object.fromEntries(MENAS.map((_, i) => [`mena${i}`, 1]));

// ---------------------------------------------------------------- ayudas
const viaje = (f: number, dur: number, desde: { pos: V3; mira: V3 }, hasta: { pos: V3; mira: V3 }, a = 0, b = 1) => {
  const t = easeIO(tramo(f, dur, a, b));
  return { pos: mezclaV(desde.pos, hasta.pos, t), mira: mezclaV(desde.mira, hasta.mira, t) };
};
const mirarA = (desde: V3, hacia: V3) => Math.atan2(hacia[0] - desde[0], hacia[2] - desde[2]);
const suma = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const en = (frames: number[], efecto: Efecto, volumen: number): Sonido[] => frames.map((f) => ({ f: Math.round(f), efecto, volumen }));
/** Fase 0..1 de un golpe que se repite cada `periodo` fotogramas a partir de `desde` (−1 si aún no ha empezado). */
const fase = (f: number, desde: number, periodo: number) => (f < desde ? -1 : ((f - desde) / periodo) % 1);
const lamparaJugador = (pos: V3) => ({ pos, color: [1.0, 0.9, 0.7] as [number, number, number], radio: 7, fuerza: 0.95 });

const POSE = {
  reposo: (f: number): Pose => ({ brazoD: [0.32 + Math.sin(f / 14) * 0.05, 0.08], brazoI: [-Math.sin(f / 14) * 0.06, 0.08], cabeza: [Math.sin(f / 30) * 0.05, 0] }),
  andar: (f: number, k = 1): Pose => {
    const s = Math.sin(f * 0.45) * k;
    return { piernaD: s * 0.7, piernaI: -s * 0.7, brazoI: [-s * 0.5, 0.08], brazoD: [0.3 + s * 0.4, 0.08], salto: Math.abs(Math.cos(f * 0.45)) * 0.04 * k };
  },
  /** Golpe de pico hacia delante; g = fase 0..1 (el impacto, hacia 0,55). */
  picar: (g: number): Pose => {
    const a = g < 0 ? 0.4 : g < 0.45 ? lerp(0.6, 2.7, easeIO(g / 0.45)) : lerp(2.7, 0.7, easeIO((g - 0.45) / 0.2));
    return { brazoD: [a, 0.1], brazoI: [0.25, 0.1], cabeza: [0.05, 0], inclina: g > 0.45 && g < 0.75 ? 0.08 : 0 };
  },
  /** Golpe hacia el suelo, justo a sus pies. */
  picarAbajo: (g: number): Pose => {
    const a = g < 0 ? 1.0 : g < 0.45 ? lerp(1.0, 2.9, easeIO(g / 0.45)) : lerp(2.9, 0.45, easeIO((g - 0.45) / 0.18));
    return { brazoD: [a, 0.12], brazoI: [0.35, 0.15], cabeza: [0.62, 0], inclina: 0.22 };
  },
  cae: (f: number): Pose => ({
    brazoD: [2.7 + 0.35 * Math.sin(f * 0.5), 0.55], brazoI: [2.7 + 0.35 * Math.cos(f * 0.5), 0.55],
    piernaD: 0.4 * Math.sin(f * 0.4), piernaI: -0.4 * Math.sin(f * 0.4), cabeza: [0.5, 0],
  }),
  pensar: (f: number, k: number): Pose => ({ brazoI: [2.05 * k, -0.52 * k + 0.08 * (1 - k)], brazoD: [0.3, 0.08], cabeza: [-0.12 * k, 0.22 * k + 0.03 * Math.sin(f / 12)] }),
  encoger: (f: number, k: number): Pose => ({ brazoD: [0.5 * k + 0.3, 0.9 * k + 0.08], brazoI: [0.45 * k, 0.95 * k + 0.08], cabeza: [0.05 * k, 0.16 * k * Math.sin(f / 7)], salto: 0.05 * k * Math.abs(Math.sin(f / 6)) }),
  levanta: (f: number, k: number): Pose => ({ brazoD: [2.45 * k + 0.1, 0.12], brazoI: [0.05, 0.08], cabeza: [-0.05 * k, 0], salto: 0.03 * Math.abs(Math.sin(f / 8)) * k }),
  saludar: (f: number): Pose => ({ brazoI: [0.3, 2.55 + 0.35 * Math.sin(f / 3.5)], brazoD: [0.45, 0.1], cabeza: [0.05, 0], salto: 0.04 * Math.abs(Math.sin(f / 7)) }),
};
const pico = (pos: V3, giro: number, pose: Pose, extra: Partial<EstadoPico> = {}): EstadoPico =>
  ({ pos, giro, pose, mano: "pico", armadura: true, lampara: true, ...extra });

// ================================================================= 1. Imagina que llevas doce diamantes encima… y rompes un solo bloque.
// voz: «y rompes» 2,92 s → f 88 · «un solo bloque» termina en 4,66 s → f 140
const R1 = { baja: 70, golpe: 90, rompe: 134 };
const OJO1: V3 = [0.58, 1.62, 0.06];
export const DoceDiamantes: Animacion = {
  plano: (f) => {
    const t = easeIO(clamp((f - R1.baja) / 24));
    const lejos: V3 = [-9, 1.15 + Math.sin(f / 40) * 0.1, 0.4 + Math.sin(f / 33) * 0.3];
    const pies: V3 = [-0.06, 0.02, 0.0];
    const g = f < R1.rompe ? fase(f, R1.golpe, 6) : -1;
    const roto = f >= R1.rompe;
    return {
      pos: suma(OJO1, [0, Math.sin(f / 18) * 0.012, 0]), mira: mezclaV(lejos, pies, t), primera: true, fov: 74,
      hud: { slot: 0, items: [{ obj: "pico" }, { obj: "diamante", n: 12 }, null, null, null, null, null, null, null], corazones: 10 },
      brazo: { item: "pico", golpe: g < 0 ? 0 : g, bob: f < R1.baja ? 0.3 : 0 },
      apunta: f > R1.baja + 10 && !roto ? HOYO : undefined,
      grieta: { en: HOYO, p: clamp((f - R1.golpe) / (R1.rompe - R1.golpe)) },
      progreso: { ...MINADO, hoyo: roto ? 1 : 0 },
      particulas: roto ? [{ tipo: "fragmentos", pos: [0, -0.2, 0], edad: f - R1.rompe, n: 18, color: "#45454F", semilla: 3 }] : [],
      luces: [lamparaJugador(OJO1)],
      ...LUGAR.galeria,
      temblor: roto ? 0.05 * clamp(1 - (f - R1.rompe) / 8) : 0,
    };
  },
  Capa: () => <Titular texto="12 DIAMANTES" desde={16} hasta={80} resalta="12 DIAMANTES" color={COLORES.principal} />,
  sonidos: () => [...en([90, 96, 102, 108, 114, 120, 126], "picar", 0.45), ...en([R1.rompe], "romper", 0.6)],
};

// ================================================================= 2. Lo que había debajo era mortal.
// voz: «era mortal» 6,20 s → f 39
export const DebajoMortal: Animacion = {
  plano: (f, d) => {
    const t = easeIO(tramo(f, d, 0, 1));
    const ojo = mezclaV(OJO1, [0.42, 1.18, 0.05], t);
    const latido = Math.max(0, Math.sin((f - 6) / 9)) ** 6;
    return {
      pos: ojo, mira: [-0.02, -4, 0.0], primera: true, fov: 74,
      hud: { slot: 0, items: [{ obj: "pico" }, { obj: "diamante", n: 12 }, null, null, null, null, null, null, null], corazones: 10 },
      brazo: { item: "pico", golpe: 0, bob: 0 },
      progreso: { ...MINADO, hoyo: 1 },
      luces: [lamparaJugador(ojo), { pos: [0, -7.5, 0], color: [1.0, 0.25, 0.08], radio: 7, fuerza: 0.45 + 0.6 * latido }],
      particulas: [{ tipo: "chispas", pos: [0, -9, 0], edad: f + 40, n: 10, radio: 0.4, fuerza: 1.4, semilla: 5 }],
      ...LUGAR.galeria,
    };
  },
  Capa: () => <Titular texto="MORTAL" desde={36} resalta="MORTAL" escala={1.35} />,
  sonidos: () => [...en([4, 30], "latido", 0.7)],
};

// ================================================================= 3. Eso le pasó a Pico.
export const ConocePico: Animacion = {
  plano: (f, d) => {
    const c = viaje(f, d, { pos: [-3.7, 1.35, 1.15], mira: [0, 1.2, 0] }, { pos: [-2.9, 1.55, 0.85], mira: [0, 1.3, 0] });
    return {
      ...c, kV: 1, fovV: 64,
      pico: pico([0, 0, 0], mirarA([0, 0, 0], c.pos), POSE.reposo(f)),
      progreso: { ...MINADO, hoyo: 0 },
      ...LUGAR.galeria,
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return <Etiqueta plano={plano(f)} en={[0, 2.62, 0]} texto="PICO" p={clamp((f - 6) / 12)} color={COLORES.principal} tam={78} />;
  },
};

// ================================================================= 4. Llevaba toda la tarde en las profundidades, y cada bloque era un diamante más.
// Cámara rápida: Pico avanza por el túnel y cada mena que pasa se rompe y le da un diamante.
const X4 = { ini: -13.6, fin: -1.4, f0: 4, f1: 130 };
const x4 = (f: number) => lerp(X4.ini, X4.fin, clamp((f - X4.f0) / (X4.f1 - X4.f0)));
const ROMPE4 = MENAS.map(([x]) => X4.f0 + (x + 0.35 - X4.ini) / (X4.fin - X4.ini) * (X4.f1 - X4.f0));
const VUELO = 11;
export const TardeDeDiamantes: Animacion = {
  plano: (f) => {
    const px = x4(f);
    const yo: V3 = [px, 0, 0];
    const progreso: Record<string, number> = { hoyo: 0 };
    const objetos: ObjetoMundo[] = [];
    const particulas: Emisor[] = [];
    let grieta: Plano["grieta"];
    MENAS.forEach((m, i) => {
      const fr = ROMPE4[i];
      progreso[`mena${i}`] = f >= fr ? 1 : 0;
      if (f < fr && f > fr - 9) grieta = { en: m, p: clamp((f - (fr - 9)) / 9) };
      if (f >= fr && f < fr + 26) particulas.push({ tipo: "fragmentos", pos: [m[0], m[1] + 0.5, m[2] * 0.85], edad: f - fr, n: 9, color: "#4FB8C4", semilla: i + 1, fuerza: 0.8 });
      if (f >= fr && f < fr + VUELO) {
        const t = (f - fr) / VUELO;
        const desde: V3 = [m[0], m[1] + 0.5, m[2] * 0.8];
        const hasta: V3 = [px, 1.1, 0];
        const p = mezclaV(desde, hasta, easeIO(t));
        objetos.push({ obj: "diamante", pos: [p[0], p[1] + Math.sin(Math.PI * t) * 0.7, p[2]], rot: [0, f * 0.3, 0], escala: 0.42, brillo: 0.4 });
      }
    });
    const g = (f - X4.f0) / 10.5 % 1;
    const pose: Pose = { ...POSE.andar(f * 1.6, 0.8), ...POSE.picar(g), cabeza: [0.05, Math.sin(f / 7) * 0.5] };
    return {
      pos: [px + 3.5, 2.15, -0.95], mira: [px - 0.2, 1.05, 0.25], kV: 1, fovV: 66,
      pico: pico(yo, Math.PI / 2, pose),
      progreso, objetos, particulas, grieta,
      ...LUGAR.galeria,
    };
  },
  Capa: () => {
    const f = useCurrentFrame();
    const recogidos = ROMPE4.filter((r) => f >= r + VUELO).length;
    const ultimo = Math.max(-99, ...ROMPE4.filter((r) => f >= r + VUELO).map((r) => r + VUELO));
    // el contador aparece con el primer diamante
    return <Contador n={recogidos} desde={Math.round(ROMPE4[0] + VUELO)} pulso={f - ultimo} />;
  },
  sonidos: () => [...en(ROMPE4, "romper", 0.32), ...en(ROMPE4.map((r) => r + VUELO), "recoger", 0.3)],
};

// ================================================================= 5. Entonces pensó: «Uno más y me voy».
// voz: «Uno más y me voy» 14,77 s → f 42
export const UnoMas: Animacion = {
  plano: (f, d) => {
    const c = viaje(f, d, { pos: [-2.35, 1.85, 0.75], mira: [0, 1.72, 0] }, { pos: [-1.95, 1.82, 0.55], mira: [0, 1.7, 0] });
    const k = easeIO(clamp((f - 30) / 12)) * (1 - easeIO(clamp((f - 70) / 10)));
    const mira = easeIO(clamp((f - 72) / 10));
    const pose = POSE.pensar(f, k);
    pose.cabeza = [lerp(pose.cabeza![0], 0.55, mira), pose.cabeza![1] * (1 - mira)];
    return {
      ...c, kV: 1, fovV: 64,
      // girado tres cuartos: la mano que piensa queda al otro lado y no le tapa la cara
      pico: pico([0, 0, 0], mirarA([0, 0, 0], c.pos) + 0.62, pose),
      progreso: { ...MINADO, hoyo: 0 },
      ...LUGAR.galeria,
    };
  },
  Capa: ({ plano, dur }) => {
    const f = useCurrentFrame();
    return <Bocadillo plano={plano(f)} en={[0, 2.35, 0]} texto="«Uno más y me voy»" desde={40} hasta={dur - 4} />;
  },
};

// ================================================================= 6. Y para bajar rápido, hizo lo que nunca hay que hacer: picar justo debajo de sus pies.
// voz: «hizo lo que nunca hay que hacer» ≈ 17,6–19,1 s → f 45–90 · «picar justo debajo de sus pies» 19,47 s → f 100
const G6 = { alza: 72, golpe: 100, periodo: 8 };
export const PicaDebajo: Animacion = {
  plano: (f, d) => {
    const c = viaje(f, d, { pos: [-3.4, 1.45, 1.3], mira: [0, 1.05, 0] }, { pos: [-3.2, 2.6, 0.85], mira: [0.05, 1.22, 0] }, 0.1, 0.7);
    const g = fase(f, G6.golpe, G6.periodo);
    const alza = easeIO(clamp((f - G6.alza) / 20));
    let pose: Pose;
    if (g >= 0) pose = POSE.picarAbajo(g);
    else {
      const mira = easeIO(clamp((f - 30) / 16));
      pose = { ...POSE.reposo(f), cabeza: [0.62 * mira, 0], inclina: 0.12 * mira, brazoD: [lerp(0.35, 2.4, alza), 0.12] };
    }
    const p = clamp((f - G6.golpe) / (d - G6.golpe + 2));
    return {
      ...c, kV: 1, fovV: 66,
      pico: pico([0, 0, 0], mirarA([0, 0, 0], [-3, 0, 1.2]), pose),
      grieta: { en: HOYO, p: p * 0.97 },
      progreso: { ...MINADO, hoyo: 0 },
      particulas: g >= 0 ? [{ tipo: "fragmentos", pos: [0.15, 0.05, 0.25], edad: (f - G6.golpe) % G6.periodo, n: 4, color: "#4C4C59", semilla: Math.floor((f - G6.golpe) / G6.periodo), fuerza: 0.45 }] : [],
      ...LUGAR.galeria,
    };
  },
  Capa: ({ dur }) => <Titular texto={"NUNCA\nHAGAS ESTO"} desde={48} hasta={dur - 6} resalta="NUNCA" />,
  sonidos: (d) => {
    const golpes: number[] = [];
    for (let f = G6.golpe + 4; f < d; f += G6.periodo) golpes.push(f);
    return en(golpes, "picar", 0.5);
  },
};

// ================================================================= 7 y 8. La caída: se rompe el bloque y Pico cae a cámara lenta hasta la lava.
const CAIDA = 111; // fotogramas desde que se rompe el bloque hasta que toca la lava (escenas 7 + 8)
const yCaida = (tau: number) => { const u = clamp(tau / CAIDA); return -(0.2 - SUPERFICIE_LAVA) * (0.35 * u + 0.65 * u * u); };
/** Resplandor de la lava que sube e ilumina la cueva desde abajo. */
const resplandor = (f: number) => [
  { pos: [0, -8.5, 0.5] as V3, color: [1.0, 0.48, 0.18] as [number, number, number], radio: 14, fuerza: 0.95 + 0.06 * Math.sin(f / 5) },
  { pos: [-4, -10, 3] as V3, color: [1.0, 0.4, 0.12] as [number, number, number], radio: 9, fuerza: 0.6 },
];
const picoCayendo = (tau: number): EstadoPico => pico([0.05 * Math.sin(tau / 9), yCaida(tau), 0.05 * Math.cos(tau / 11)], tau * 0.035, POSE.cae(tau));
const chispasLava = (f: number): Emisor => ({ tipo: "chispas", pos: [0, SUPERFICIE_LAVA, 0.5], edad: f + 90, n: 70, radio: 7, fuerza: 1.2, semilla: 8 });

// voz: «Debajo había una cueva» 21,77–23,26 s
export const HabiaCueva: Animacion = {
  plano: (f, d) => {
    const tau = f;
    const pc = picoCayendo(tau);
    const t = easeIO(tramo(f, d, 0, 1));
    return {
      // plano general: la cueva entera, del agujero del techo a la lava del fondo
      pos: mezclaV([6.0, -10.4, 6.8], [5.0, -9.6, 5.8], t), mira: [0, lerp(-7.6, -6.8, t), 0.4], fov: 68, kV: 1, fovV: 84,
      pico: pc,
      luces: resplandor(f),
      progreso: { ...MINADO, hoyo: 1 },
      particulas: [{ tipo: "fragmentos", pos: [0, -2.6, 0], edad: f + 4, n: 18, color: "#45454F", semilla: 3, fuerza: 0.6 }, chispasLava(f)],
      ...LUGAR.cueva,
      ambiente: [0.2, 0.12, 0.095],
    };
  },
  sonidos: () => [...en([0], "romper", 0.6), ...en([3], "caida", 0.7)],
};

// voz: «Y al fondo…» 23,62 s · «lava» 24,59 s → f 35
export const AlFondoLava: Animacion = {
  plano: (f, d) => {
    const tau = 56 + f;
    const pc = picoCayendo(tau);
    const t = easeIO(tramo(f, d, 0, 1));
    const y = pc.pos[1];
    return {
      // picado desde arriba siguiendo a Pico: él en el centro y la lava llenando el fondo
      pos: [lerp(2.6, 3.3, t), Math.min(-3.4, y + lerp(3.6, 4.3, t)), lerp(3.3, 4.1, t)], mira: [0, y + 1.0, 0], kV: 1, fovV: 76,
      pico: pc,
      luces: resplandor(f + 56),
      progreso: { ...MINADO, hoyo: 1 },
      particulas: [chispasLava(f + 56)],
      ...LUGAR.cueva,
    };
  },
  Capa: () => <Titular texto="LAVA" desde={33} resalta="LAVA" escala={1.4} />,
  sonidos: () => [...en([10], "lava", 0.55)],
};

// ================================================================= 9. Cayó, y todo ardió: los diamantes, el pico, la armadura.
// voz: «los diamantes» 27,34 s → f 62 · «el pico» ≈ 27,9 s → f 79 · «la armadura» 28,43 s → f 95
const Y_OBJ = SUPERFICIE_LAVA + 0.32;
const QUEMA9 = { diamantes: 62, pico: 79, armadura: 95 };
const OBJ9: { obj: ObjetoMundo["obj"]; pos: V3; f: number }[] = [
  { obj: "diamante", pos: [-1.25, Y_OBJ, 1.55], f: QUEMA9.diamantes },
  { obj: "diamante", pos: [-0.85, Y_OBJ, 2.0], f: QUEMA9.diamantes + 2 },
  { obj: "diamante", pos: [-1.6, Y_OBJ, 2.1], f: QUEMA9.diamantes + 4 },
  { obj: "pico", pos: [0.05, Y_OBJ + 0.08, 2.15], f: QUEMA9.pico },
  { obj: "armadura", pos: [1.3, Y_OBJ + 0.05, 1.65], f: QUEMA9.armadura },
];
export const TodoArdio: Animacion = {
  plano: (f, d) => {
    const t = easeIO(tramo(f, d, 0, 1));
    const hunde = easeIO(clamp(f / 40));
    const objetos: ObjetoMundo[] = OBJ9.map((o, i) => {
      const sale = easeIO(clamp((f - 22 - i * 3) / 14));
      const q = clamp((f - o.f) / 18);
      return {
        obj: o.obj, pos: [o.pos[0], o.pos[1] - 0.7 * (1 - sale) + Math.sin(f / 9 + i) * 0.05, o.pos[2]],
        rot: [0, 0.45 * Math.sin(f / 15 + i * 1.7), 0], escala: (o.obj === "diamante" ? 0.42 : 0.58) * sale, quema: q,
      };
    });
    const particulas: Emisor[] = [
      { tipo: "salpicadura", pos: [0, SUPERFICIE_LAVA, 0], edad: f, n: 44, fuerza: 1.2, radio: 0.3, semilla: 2 },
      { tipo: "humo", pos: [0, SUPERFICIE_LAVA + 0.2, 0], edad: f, n: f < 60 ? 14 : 6, radio: 0.5, semilla: 4 },
      chispasLava(f + 111),
      ...OBJ9.filter((o) => f >= o.f).map((o, i): Emisor => ({ tipo: "humo", pos: o.pos, edad: f - o.f, n: 6, radio: 0.2, semilla: 10 + i })),
      ...OBJ9.filter((o) => f >= o.f && f < o.f + 30).map((o, i): Emisor => ({ tipo: "salpicadura", pos: o.pos, edad: f - o.f, n: 10, fuerza: 0.4, radio: 0.1, semilla: 20 + i })),
    ];
    return {
      pos: mezclaV([0.4, -10.75, 6.0], [0.2, -11.15, 5.2], t), mira: [0, -12.55, 1.3], kV: 1.18, fovV: 70,
      pico: { ...pico([0, SUPERFICIE_LAVA - 0.15 - 1.9 * hunde, 0], 0.4, POSE.cae(f * 0.6)), quema: clamp(f / 34) },
      objetos, particulas,
      progreso: { ...MINADO, hoyo: 1 },
      ...LUGAR.cueva,
      temblor: 0.05 * clamp(1 - f / 10),
    };
  },
  Capa: () => (
    <>
      <Tachado texto="DIAMANTES" desde={QUEMA9.diamantes - 6} tacha={QUEMA9.diamantes + 4} hasta={QUEMA9.pico - 6} color={COLORES.principal} />
      <Tachado texto="PICO" desde={QUEMA9.pico - 4} tacha={QUEMA9.pico + 4} hasta={QUEMA9.armadura - 5} color={COLORES.principal} />
      <Tachado texto="ARMADURA" desde={QUEMA9.armadura - 3} tacha={QUEMA9.armadura + 5} color={COLORES.principal} />
    </>
  ),
  sonidos: () => [...en([0], "lava", 0.8), ...en([QUEMA9.diamantes, QUEMA9.pico, QUEMA9.armadura], "arder", 0.55)],
};

// ================================================================= 10. En la lava solo se salvan los objetos de netherita.
// voz: «netherita» ≈ 31,8 s → f 60
const NETH: V3 = [0.2, SUPERFICIE_LAVA + 0.4, 1.0];
const CAM10 = (t: number): V3 => mezclaV([1.25, -12.2, 2.75], [0.95, -12.3, 2.3], t);
/** Un punto al lado derecho del lingote, visto desde la cámara. */
const juntoA = (p: V3, cam: V3, d: number): V3 => { const a = mirarA(p, cam); return [p[0] + Math.cos(a) * d, p[1] + 0.06, p[2] - Math.sin(a) * d]; };
export const SoloNetherita: Animacion = {
  plano: (f, d) => {
    const t = easeIO(tramo(f, d, 0, 1));
    const bob = Math.sin(f / 10) * 0.06;
    return {
      pos: CAM10(t), mira: [NETH[0], NETH[1] + 0.02, NETH[2]], kV: 1, fovV: 60,
      objetos: [{ obj: "netherita", pos: [NETH[0], NETH[1] + bob, NETH[2]], rot: [0.12, mirarA(NETH, CAM10(t)) + 0.4 * Math.sin(f / 16), 0.05 * Math.sin(f / 12)], escala: 0.72, brillo: 0.05, neutro: 0.75 }],
      particulas: [chispasLava(f + 246)],
      progreso: { ...MINADO, hoyo: 1 },
      ...LUGAR.cueva,
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const L = useLayout();
    return (
      <>
        <Titular texto={"SOLO SE SALVA\nLA NETHERITA"} desde={6} resalta="NETHERITA" color={COLORES.principal} />
        {/* en horizontal, a la derecha del lingote; en vertical (más estrecho), debajo */}
        <Check plano={plano(f)} en={L.vertical ? [NETH[0], NETH[1] - 0.3, NETH[2]] : juntoA(NETH, plano(f).pos, 0.5)} tam={130} p={tramo(f, 87, 0.66, 0.84)} />
      </>
    );
  },
  sonidos: () => [...en([60], "acierto", 0.5)],
};

// ================================================================= 11. Reapareció en su cama, sin nada.
// voz: «sin nada» 34,20 s → f 45
const OJO11: V3 = [CAMA[0] + 0.02, 0.98, CAMA[2] + 0.3];
export const Reaparece: Animacion = {
  plano: (f) => {
    const t = easeIO(clamp((f - 12) / 30));
    const ojo = mezclaV(OJO11, [CAMA[0] + 0.12, 1.45, CAMA[2] + 0.55], t);
    return {
      pos: ojo, mira: mezclaV([CAMA[0] + 0.4, 3.2, CAMA[2] + 1.6], [101.4, 0.95, 2.0], t), primera: true, fov: 76,
      hud: { slot: 0, items: Array(9).fill(null), corazones: 10 },
      brazo: { item: null, golpe: 0, bob: 0 },
      destello: clamp(1 - f / 14),
      ...LUGAR.cuarto,
    };
  },
  Capa: () => <Titular texto="SIN NADA" desde={44} resalta="SIN NADA" />,
  sonidos: () => [...en([0], "reaparecer", 0.6)],
};

// ================================================================= 12. Solo le quedaba una lección.
// voz: «una lección» ≈ 36,07 s → f 31
export const LaLeccion: Animacion = {
  plano: (f, d) => {
    const c = viaje(f, d, { pos: [102.3, 1.55, 2.35], mira: [100.4, 1.25, 0.0] }, { pos: [101.9, 1.6, 1.9], mira: [100.45, 1.35, 0.1] });
    const k = easeIO(clamp((f - 24) / 10));
    const yo: V3 = [100.55, 0, 0.35];
    return {
      ...c, kV: 1, fovV: 66,
      pico: { ...pico(yo, mirarA(yo, c.pos), POSE.levanta(f, k)), mano: null, armadura: false, lampara: false },
      ...LUGAR.cuarto,
    };
  },
  Capa: () => <Titular texto="UNA LECCIÓN" desde={26} resalta="UNA LECCIÓN" color={COLORES.principal} />,
};

// ================================================================= 13. Nunca piques justo debajo de ti: baja en escalera.
// voz: «Nunca piques» 37,04 s → f 5 · «baja en escalera» 39,37 s → f 74
const OXM = MAQUETA.x;
/** Altura del suelo de la maqueta en la x local (0 = arriba; escalón k → −k−1). */
const sueloMaqueta = (xl: number) => {
  const k = xl - MAQUETA.escalera0;
  if (k < -0.5) return 1;
  return -Math.min(6, Math.round(k)) - 1;
};
export const BajaEnEscalera: Animacion = {
  plano: (f, d) => {
    const t = easeIO(tramo(f, d, 0, 1));
    const anda = clamp((f - 70) / 38);
    const xl = lerp(-0.4, 4.6, anda);
    const yObj = sueloMaqueta(xl);
    const yo: V3 = [OXM + xl, yObj, 0];
    const pose = anda > 0 && anda < 1 ? POSE.andar(f, 1) : POSE.reposo(f);
    return {
      // encuadre con aire arriba: Pico (sobre la hierba) queda por debajo del titular
      pos: [OXM + lerp(0.6, 1.6, easeIO(anda)), -1.2, lerp(18.4, 17.6, t) - 1.6 * easeIO(anda)], mira: [OXM + lerp(0.6, 1.6, easeIO(anda)), -1.6, 0], kV: 1.5,
      pico: { ...pico(yo, anda > 0 ? Math.PI / 2 : 0.3, pose), mano: null, armadura: false },
      particulas: [{ tipo: "chispas", pos: [OXM - 3, -8.2, 0], edad: f + 30, n: 10, radio: 1.4, fuerza: 0.6, semilla: 40 }],
      ...LUGAR.maqueta,
    };
  },
  Capa: ({ plano, dur }) => {
    const f = useCurrentFrame();
    const p = plano(f);
    return (
      <>
        <Titular texto="NUNCA HACIA ABAJO" desde={6} hasta={64} resalta="NUNCA" />
        <Titular texto="BAJA EN ESCALERA" desde={72} resalta="ESCALERA" color={COLORES.principal} />
        <CruzRoja plano={p} en={[OXM + MAQUETA.pozo, -3, 0.6]} tam={170} p={tramo(f, dur, 0.06, 0.24)} />
        <Check plano={p} en={[OXM + 4.5, -2.4, 0.6]} tam={170} p={tramo(f, dur, 0.68, 0.86)} />
      </>
    );
  },
  sonidos: () => [...en([8], "error", 0.45), ...en([74], "acierto", 0.5), ...en([80, 89, 98], "paso", 0.3)],
};

// ================================================================= 14. Y lleva siempre un cubo de agua: convierte la lava en obsidiana o en roca.
// voz: «convierte la lava» 42,32 s → f 55 · «obsidiana» ≈ 43,4 s → f 88 · «roca» ≈ 44,2 s → f 112
const OXC = CHARCO.x;
const A14 = { vierte: 46, f0: 58, vel: 0.0076 };
const progresoAgua = (f: number) => (f < A14.f0 ? 0 : clamp(0.22 + (f - A14.f0) * A14.vel));
const fConversion = (x: number, z: number) => A14.f0 + (LLEGADA_AGUA(x, z) - 0.22) / A14.vel;
export const CuboDeAgua: Animacion = {
  plano: (f, d) => {
    const t = easeIO(tramo(f, d, 0, 1));
    const yo: V3 = [OXC - 4.6, 1, AGUA_FUENTE[1]];
    const brazo = easeIO(clamp((f - 24) / 14));
    const vierte = clamp((f - A14.vierte) / 16);
    const pose: Pose = { ...POSE.reposo(f), brazoD: [lerp(0.3, 1.35, brazo) + 0.25 * Math.sin(Math.PI * vierte), 0.1 + 0.3 * Math.sin(Math.PI * vierte)], cabeza: [0.35 * brazo, 0] };
    const lava = [...LAVA_QUIETA, ...LAVA_CORRE];
    const enfriadas = lava.filter(([x, z]) => f >= fConversion(x, z)).length / lava.length;
    const particulas: Emisor[] = lava
      .filter(([x, z]) => f >= fConversion(x, z) && f < fConversion(x, z) + 40)
      .map(([x, z], i) => ({ tipo: "vapor", pos: [OXC + x, 0.75, z], edad: f - fConversion(x, z), n: 5, radio: 0.35, semilla: 50 + i, fuerza: 1 }));
    if (f >= A14.vierte && f < A14.f0 + 14) particulas.push({ tipo: "gotas", pos: [OXC + AGUA_FUENTE[0] - 0.4, 2.1, AGUA_FUENTE[1] + 0.25], edad: f - A14.vierte, n: 16, radio: 0.3, semilla: 60 });
    if (enfriadas < 1) particulas.push({ tipo: "chispas", pos: [OXC + 1, 0.6, 0], edad: f + 20, n: Math.round(14 * (1 - enfriadas)), radio: 1.6, fuerza: 0.7, semilla: 61 });
    return {
      pos: mezclaV([OXC + 4.4, 6.6, 8.6], [OXC + 3.6, 5.6, 7.6], t), mira: [OXC + 0.2, 0.2, 0], kV: 1.5, fovV: 62,
      pico: { ...pico(yo, Math.PI / 2, pose), mano: "cubo", armadura: false },
      progreso: { agua: progresoAgua(f) },
      luces: [{ pos: [OXC + 1, 1.4, 0], color: [1.0, 0.45, 0.12], radio: 6, fuerza: 1.0 * (1 - enfriadas), parpadeo: 0.1 }],
      particulas,
      ...LUGAR.charco,
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const p = plano(f);
    return (
      <>
        <Titular texto="CUBO DE AGUA" desde={6} hasta={70} resalta="AGUA" color={COLORES.principal} />
        <Etiqueta plano={p} en={[OXC + 0, 1.7, 0]} texto="OBSIDIANA" p={clamp((f - 84) / 10)} color={COLORES.texto} tam={60} />
        <Etiqueta plano={p} en={[OXC + 3, 1.5, 0]} texto="ROCA" p={clamp((f - 108) / 10)} color={COLORES.texto} tam={60} />
      </>
    );
  },
  sonidos: () => [...en([A14.vierte + 4], "agua", 0.6), ...en([fConversion(-1, 0), fConversion(2, 0)], "arder", 0.35)],
};

// ================================================================= 15. ¿Te ha pasado algo así?
const YO15: V3 = [-3.2, 0, 0];
const brilloHoyo = (f: number) => ({ pos: [0, -2.2, 0] as V3, color: [1.0, 0.35, 0.08] as [number, number, number], radio: 4.5, fuerza: 0.9 + 0.15 * Math.sin(f / 6) });
export const TeHaPasado: Animacion = {
  plano: (f, d) => {
    const c = viaje(f, d, { pos: [-6.4, 1.72, 0.95], mira: [-3.1, 1.3, 0.05] }, { pos: [-6.0, 1.7, 0.85], mira: [-3.1, 1.32, 0.05] });
    const k = easeIO(clamp((f - 4) / 10));
    return {
      ...c, kV: 1, fovV: 64,
      pico: { ...pico(YO15, mirarA(YO15, c.pos), POSE.encoger(f, k)), mano: "cubo", armadura: false },
      progreso: { ...MINADO, hoyo: 1 },
      luces: [brilloHoyo(f)],
      particulas: [{ tipo: "chispas", pos: [0, -0.8, 0], edad: f + 20, n: 6, radio: 0.3, fuerza: 0.6, semilla: 70 }],
      ...LUGAR.galeria,
    };
  },
  Capa: () => <Titular texto="¿TE HA PASADO?" desde={3} resalta="¿TE HA PASADO?" />,
};

// ================================================================= 16. Cuéntamelo en comentarios, y sígueme para la próxima historia.
// voz: «y sígueme» 47,32 s → f 40
export const Siguenos: Animacion = {
  plano: (f, d) => {
    const c = viaje(f, d, { pos: [-6.0, 1.7, 0.85], mira: [-3.1, 1.32, 0.05] }, { pos: [-5.2, 1.62, 0.55], mira: [-3.1, 1.4, 0.0] });
    return {
      ...c, kV: 1, fovV: 64,
      pico: { ...pico(YO15, mirarA(YO15, c.pos), POSE.saludar(f)), mano: "cubo", armadura: false },
      progreso: { ...MINADO, hoyo: 1 },
      luces: [brilloHoyo(f + 38)],
      particulas: [{ tipo: "chispas", pos: [0, -0.8, 0], edad: f + 58, n: 6, radio: 0.3, fuerza: 0.6, semilla: 70 }],
      ...LUGAR.galeria,
      negro: clamp((f - (d - 14)) / 14),
    };
  },
  Capa: () => (
    <>
      <Titular texto="CUÉNTAMELO" desde={3} hasta={36} resalta="CUÉNTAMELO" color={COLORES.principal} />
      <BotonSeguir desde={40} />
    </>
  ),
  sonidos: () => [...en([40], "recoger", 0.45)],
};

export const ANIMACIONES: Record<string, Animacion> = {
  DoceDiamantes, DebajoMortal, ConocePico, TardeDeDiamantes, UnoMas, PicaDebajo, HabiaCueva, AlFondoLava,
  TodoArdio, SoloNetherita, Reaparece, LaLeccion, BajaEnEscalera, CuboDeAgua, TeHaPasado, Siguenos,
};
