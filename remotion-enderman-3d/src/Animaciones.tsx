// Una animación por escena del guion. Cada una define:
//  - plano(f, dur): qué ve la cámara en el fotograma f de la escena (mundo 3D, Pico, el enderman, partículas…);
//  - Capa: los textos y gráficos 2D que van encima;
//  - sonidos: efectos sincronizados.
// El nombre de cada export debe coincidir con "animacion" en data/guion.json y estar en data/animaciones.json.
// Los fotogramas clave salen de las pausas de la voz (ver NOTAS.md).
import React from "react";
import { useCurrentFrame } from "remotion";
import { BotonSeguir, Check, Diana, Mirada, Regla, Temporizador, Titular, clamp, easeIO, mezclaV } from "./componentes";
const VERDE = "#4ADE80";
import { COLORES, useLayout } from "./estilo";
import { ENDER0, PICO0, RIO } from "./mundo/mapa";
import { posOjosEnder } from "./mundo/luz";
import type { Emisor, EstadoEnder, EstadoPico, Plano, Pose, PoseEnder, V3 } from "./mundo/tipos";

export type Escena = { id: string; texto: string; animacion: string };
export type CapaProps = { dur: number; escena: Escena; plano: (f: number) => Plano };
export type Efecto = "teletransporte" | "chillido" | "temblor" | "latido" | "golpe" | "chapuzon" | "dano" | "paso" | "carrera" | "brillo" | "pop" | "acierto" | "viento" | "susto" | "zumbido";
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

// ---------------------------------------------------------------- partículas del enderman y del agua
const portal = (pos: V3, f: number, semilla = 1, n = 16): Emisor => ({ tipo: "portal", pos, edad: f, n, radio: 0.8, alto: 2.9, semilla });
/** Partículas solo alrededor del cuerpo (para los primeros planos de la cara: así ninguna tapa los ojos). */
const portalBajo = (pos: V3, f: number, semilla = 1, n = 14): Emisor => ({ tipo: "portal", pos, edad: f, n, radio: 0.55, alto: 2.0, semilla });
const estallido = (pos: V3, edad: number, semilla = 5): Emisor => ({ tipo: "estallido", pos, edad, n: 48, alto: 2.9, fuerza: 1, semilla });
const chapuzon = (pos: V3, edad: number, fuerza = 1, semilla = 9): Emisor => ({ tipo: "chapuzon", pos, edad, n: 46, fuerza, radio: 0.5, semilla });

// ---------------------------------------------------------------- noche
const NOCHE = { ambiente: [0.2, 0.23, 0.4] as [number, number, number], fondo: "#0A1026", niebla: [22, 78] as [number, number] };
/** Más oscuro, para los primeros planos del enderman: así brillan más sus ojos. */
const OSCURO = { ambiente: [0.13, 0.15, 0.29] as [number, number, number], fondo: "#070B1C", niebla: [14, 52] as [number, number] };

// ---------------------------------------------------------------- Pico
const POSE = {
  reposo: (f: number): Pose => ({ brazoD: [0.12 + Math.sin(f / 14) * 0.05, 0.08], brazoI: [-Math.sin(f / 14) * 0.06, 0.08], cabeza: [Math.sin(f / 30) * 0.05, 0] }),
  andar: (f: number, k = 1): Pose => {
    const s = Math.sin(f * 0.45) * k;
    return { piernaD: s * 0.7, piernaI: -s * 0.7, brazoI: [-s * 0.5, 0.08], brazoD: [s * 0.5, 0.08], salto: Math.abs(Math.cos(f * 0.45)) * 0.04 * k };
  },
  /** Andar contento, balanceando los brazos y con la cabeza alta. */
  pasear: (f: number): Pose => ({ ...POSE.andar(f, 0.85), cabeza: [-0.08, 0.15 * Math.sin(f / 11)] }),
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
  /** Se rasca la cabeza (pensando). */
  pensar: (f: number): Pose => ({ brazoD: [2.4 + 0.12 * Math.sin(f / 2.2), 0.45], brazoI: [0.1, 0.1], cabeza: [-0.12, 0.25] }),
  saludar: (f: number): Pose => ({ brazoI: [0.3, 2.55 + 0.35 * Math.sin(f / 3.5)], brazoD: [0.45, 0.1], cabeza: [0.05, 0], salto: 0.04 * Math.abs(Math.sin(f / 7)) }),
  /** En el agua: brazos que reman despacio. */
  nadar: (f: number): Pose => ({ brazoD: [0.9 + 0.5 * Math.sin(f / 6), 0.55], brazoI: [0.9 - 0.5 * Math.sin(f / 6), 0.55], piernaD: 0.4 * Math.sin(f / 5), piernaI: -0.4 * Math.sin(f / 5), cabeza: [-0.05, 0] }),
  /** Salto de cabeza: los brazos por delante. */
  zambullida: (k: number): Pose => ({ brazoD: [2.8 * k, 0.1], brazoI: [2.8 * k, 0.1], inclina: 0.9 * k, piernaD: -0.3 * k, piernaI: -0.3 * k }),
};
const pico = (pos: V3, giro: number, pose: Pose, extra: Partial<EstadoPico> = {}): EstadoPico => ({ pos, giro, pose, mano: null, lampara: true, ...extra });
const ojosPico = (e: EstadoPico): V3 => [e.pos[0] + Math.sin(e.giro) * 0.3, e.pos[1] + 1.66 + (e.pose.salto ?? 0), e.pos[2] + Math.cos(e.giro) * 0.3];

// ---------------------------------------------------------------- el enderman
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
};
const ender = (pos: V3, giro: number, pose: PoseEnder, extra: Partial<EstadoEnder> = {}): EstadoEnder => ({ pos, giro, pose, ...extra });

// ================================================================= lugares y planos que se repiten
/** El enderman entre los árboles, mirando hacia el camino (hacia +z). */
const E_FRENTE = 0;
/** Plano muy cerrado de sus ojos (el principio y el final, para que el vídeo enlace en bucle). */
const OJOS_CAM: V3 = [ENDER0[0], 2.62, ENDER0[2] + 1.55];
const OJOS_MIRA: V3 = [ENDER0[0], 2.6, ENDER0[2]];
/** Dirección de Pico al enderman y su perpendicular. */
const D0 = dir(PICO0, ENDER0);
const R0 = derecha(D0);
const GIRO_MIRA = mirarA(PICO0, ENDER0);
/** Donde reaparece el enderman: justo detrás de Pico, un poco a un lado para que se le vea. */
const E9: V3 = suma(suma(PICO0, D0, -1.6), R0, 1.0);
const GIRO_ATRAS = mirarA(PICO0, E9);

// ================================================================= 1. Nunca lo mires a los ojos, si no quieres que te pase como a Pico.
// voz: «Nunca lo mires a los ojos» 0,0–1,53 s → f 0–46 · pausa → f 46–52 · «como a Pico» ≈ 3,0–3,4 s → f 90–102
const R1 = { corte: 50, tp1: 62, tp2: 84 };
const picoX1 = (f: number) => -4 + 0.16 * (f - R1.corte);
export const NuncaLoMires: Animacion = {
  plano: (f) => {
    if (f < R1.corte) {
      // primerísimo plano de los ojos: la cámara se acerca despacio
      const t = easeIO(f / R1.corte);
      return {
        pos: suma(OJOS_CAM, [0, 0, -0.35 * t]), mira: OJOS_MIRA, fov: 38, kV: 1, fovV: 52,
        ender: ender(ENDER0, E_FRENTE, POSE_E.quieto(f + 300), { ojos: 1.2 + 0.4 * t }),
        particulas: [portalBajo(ENDER0, f, 3)],
        peligro: 0.55 + 0.3 * t,
        ...OSCURO,
      };
    }
    // un adelanto de la persecución: Pico huye por el camino y el enderman aparece detrás, cada vez más cerca
    const g = f - R1.corte;
    const px = picoX1(f);
    const p = pico([px, 0, 0.2], Math.PI / 2, POSE.huir(f, f < R1.tp2 + 6 ? 0.2 : 1.1), { susto: true });
    const e1: V3 = [picoX1(R1.tp1) - 4.2, 0, -0.6], e2: V3 = [picoX1(R1.tp2) - 2.0, 0, 0.9];
    const enA = f < R1.tp2;
    const ePos = enA ? e1 : e2;
    return {
      pos: [px + 4.6 + 0.02 * g, 1.5, 3.2], mira: [px - 0.8, 1.35, 0.1], miraV: [px - 1.4, 1.5, 0.1], fov: 52, kV: 1.25, fovV: 64,
      pico: p,
      ender: ender(ePos, mirarA(ePos, p.pos), POSE_E.enfado(f), { ira: 1, aparece: enA ? tp(f, R1.tp1) : tp(f, R1.tp2), tiembla: 0.6 }),
      particulas: [
        ...(f >= R1.tp1 ? [estallido(e1, f - R1.tp1, 11), portal(ePos, f, 4)] : []),
        ...(f >= R1.tp2 ? [estallido(e1, f - R1.tp2, 12), estallido(e2, f - R1.tp2, 13)] : []),
      ],
      destello: Math.max(0, 0.5 - g / 10), colorDestello: COLORES.principal,
      peligro: 0.5,
      ...NOCHE,
    };
  },
  Capa: () => <Titular texto={"NUNCA LO MIRES\nA LOS OJOS"} desde={2} hasta={44} resalta="OJOS" color={COLORES.principal} />,
  sonidos: () => [...en([1], "latido", 0.7), ...en([R1.corte], "viento", 0.5), ...en([R1.corte + 1], "carrera", 0.5), ...en([R1.corte + 16, R1.corte + 31], "carrera", 0.45),
    ...en([R1.tp1, R1.tp2], "teletransporte", 0.55)],
};

// ================================================================= 2. A este mob le basta con medio segundo para elegirte como presa.
// voz: 3,82–7,27 s → f 7–110 · «medio segundo» ≈ 4,9–5,7 s → f 39–63 · «presa» ≈ 6,75–7,27 s → f 94–110
const R2 = { reloj: 36, lleno: 15, corte: 72, diana: 80, fija: 98 };
const E2_GIRO = mirarA(ENDER0, PICO0);
export const MedioSegundo: Animacion = {
  plano: (f) => {
    if (f < R2.corte) {
      // contrapicado del enderman: gira la cabeza hacia nosotros y, al llenarse el reloj, se le encienden los ojos
      const t = easeIO(f / R2.corte);
      const gira = sube(f, 8, 22);
      const lleno = f >= R2.reloj + 4 + R2.lleno;
      return {
        pos: [ENDER0[0] + 1.6 - 0.4 * t, 0.85, ENDER0[2] + 3.4 - 0.6 * t], mira: [ENDER0[0] + 0.1, 2.05, ENDER0[2]], miraV: [ENDER0[0] + 0.1, 2.25, ENDER0[2]], fov: 48, kV: 1.15, fovV: 66,
        ender: ender(ENDER0, lerp(E2_GIRO + 0.6, E_FRENTE + 0.35, gira), { ...POSE_E.quieto(f), cabeza: [-0.12, 0] }, { ojos: lleno ? 2 : 1 }),
        particulas: [portal(ENDER0, f + 40, 5)],
        peligro: lleno ? 0.7 : 0.3,
        ...OSCURO,
      };
    }
    // desde detrás del enderman: Pico, en el camino, sin saber nada; la diana se cierra sobre él
    const g = f - R2.corte;
    const camB = suma(suma(ENDER0, D0, -1.3), R0, 0.75);
    return {
      pos: [camB[0], 3.3 - 0.004 * g, camB[2]], mira: suma(PICO0, [0, 1.0, 0]), fov: 40, kV: 1.1, fovV: 52,
      ender: ender(ENDER0, E2_GIRO, POSE_E.quieto(f), { ojos: 1.6 }),
      pico: pico(PICO0, Math.PI / 2 + 0.3, POSE.mirar(f, -0.05, 0.4)),
      particulas: [portal(ENDER0, f + 40, 5)],
      peligro: 0.5 + 0.4 * sube(f, R2.fija, 6),
      ...OSCURO,
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame(); const L = useLayout();
    return (
      <>
        <Temporizador x={L.w / 2} y={L.texto.y + (L.vertical ? 40 : 30)} desde={R2.reloj} dura={R2.lleno} texto="0,5 s" hasta={R2.corte - 4} r={L.vertical ? 120 : 105} />
        <Diana plano={plano(f)} en={suma(PICO0, [0, 1.05, 0])} p={clamp((f - R2.diana) / (R2.fija - R2.diana))} tam={L.vertical ? 200 : 170} />
        <Titular texto="PRESA" desde={R2.fija} resalta="PRESA" escala={1.2} />
      </>
    );
  },
  sonidos: () => [...en(cada(R2.reloj + 4, R2.reloj + 4 + R2.lleno, 5), "pop", 0.25), ...en([R2.reloj + 4 + R2.lleno], "zumbido", 0.35),
    ...en([R2.corte], "viento", 0.35), ...en([R2.fija], "latido", 0.8)],
};

// ================================================================= 3. Y Pico no lo sabía.
// voz: 7,66–9,06 s → f 6–48. Pico pasea tan tranquilo; al fondo, entre los árboles, brillan unos ojos morados.
const X3 = -25;
const E3 = (f: number): V3 => [-29.5 + 0.05 * f, 0, -9.5];
export const PicoNoLoSabia: Animacion = {
  plano: (f, d) => {
    const px = X3 + 0.075 * f;
    const t = easeIO(f / d);
    return {
      pos: [px + 3.4 - 0.2 * t, 1.75, 2.5], mira: [px - 1.2, 1.4, -1.6], miraV: [px - 1.6, 1.5, -2.4], fov: 50, kV: 1.2, fovV: 66,
      pico: pico([px, 0, 0.1], Math.PI / 2, POSE.pasear(f)),
      ender: ender(E3(f), mirarA(E3(f), [px, 0, 0]) - 0.4, POSE_E.andar(f, 0.6), { ojos: 1.6 }),
      particulas: [portal(E3(f), f, 6, 10)],
      ...NOCHE,
    };
  },
  sonidos: () => en(cada(3, 54, 7), "paso", 0.3),
};

// ================================================================= 4. Era de noche.
// voz: 9,49–10,11 s → f 7–25. Plano general: la luna, el bosque, el camino y, al otro lado del río, la casa de Pico.
export const EraDeNoche: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    return {
      pos: mezclaV([-31, 10.5, 11], [-30, 9, 10], t), mira: mezclaV([2, 4.6, -12], [2, 3.8, -12], t), miraV: mezclaV([-3.7, 10.5, -1.3], [-3.7, 9.2, -1.3], t), fov: 60, kV: 1, fovV: 80,
      pico: pico([-21.6 + 0.07 * f, 0, 0.1], Math.PI / 2, POSE.pasear(f + 54)),
      ...NOCHE,
      niebla: [38, 130],
    };
  },
  sonidos: () => en([0], "viento", 0.55),
};

// ================================================================= 5. Entre los árboles, una figura negra, altísima, de ojos morados.
// voz: «Entre los árboles» f 5–31 · «una figura negra» f 39–68 · «altísima» f 76–98 · «de ojos morados» f 105–134
const R5 = { llega: 30, figura: 39, regla: 76, ojos: 105 };
export const FiguraEntreArboles: Animacion = {
  plano: (f, d) => {
    const llega = easeIO(clamp(f / R5.llega));
    const px = lerp(PICO0[0] - 2.6, PICO0[0], llega);
    const andando = f < R5.llega;
    const giroP = andando ? Math.PI / 2 : lerp(Math.PI / 2, GIRO_MIRA, sube(f, R5.llega, 14));
    const a = sube(f, 0, R5.ojos), b = sube(f, R5.ojos, 18);
    // por encima del hombro de Pico: la cámara se acerca despacio y, en «ojos morados», hace zoom a los ojos
    const cam = (atras: number, lado: number, y: number): V3 => arriba(suma(suma(PICO0, D0, -atras), R0, lado), y);
    const pos = mezclaV(cam(3.6, 2.0, 2.0), cam(3.0, 1.6, 2.2), a);
    const medio = arriba(mezclaV(PICO0, ENDER0, 0.6), 1.75);
    const ojos = arriba(ENDER0, 2.55);
    return {
      pos, mira: mezclaV(medio, ojos, b), miraV: mezclaV(arriba(mezclaV(PICO0, ENDER0, 0.55), 1.7), ojos, b), fov: lerp(48, 15, b), kV: 1.25, fovV: lerp(70, 24, b),
      pico: pico([px, 0, PICO0[2]], giroP, andando ? POSE.andar(f) : POSE.mirar(f, 0.12)),
      ender: ender(ENDER0, mirarA(ENDER0, PICO0) + 0.5 * (1 - sube(f, R5.ojos, 20)), POSE_E.curioso(f), { ojos: 1 + 0.9 * sube(f, R5.ojos, 8) }),
      particulas: [portal(ENDER0, f + 90, 7)],
      peligro: 0.45 * sube(f, R5.ojos, 10),
      ...OSCURO,
      niebla: [20, 64],
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Regla plano={plano(f)} base={[ENDER0[0] + 0.75, 0, ENDER0[2] + 0.2]} alto={2.9} p={clamp((f - R5.regla) / 16) * (1 - clamp((f - R5.ojos + 2) / 6))} texto={"CASI\n3 BLOQUES"} />
        <Titular texto="OJOS MORADOS" desde={R5.ojos} resalta="MORADOS" color={COLORES.principal} />
      </>
    );
  },
  sonidos: () => [...en(cada(2, R5.llega, 9), "paso", 0.3), ...en([R5.figura, R5.figura + 24, R5.figura + 48], "latido", 0.6), ...en([R5.ojos], "zumbido", 0.3)],
};

// ================================================================= 6. Pico la miró.
// voz: 15,15–15,77 s → f 6–24. La mirada: una línea de puntos va de los ojos de Pico a los del enderman.
export const PicoLaMiro: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const p = pico(PICO0, GIRO_MIRA, POSE.mirar(f, 0.14));
    return {
      pos: arriba(suma(suma(PICO0, D0, -2.7 + 0.5 * t), R0, 1.25), 2.25), mira: arriba(mezclaV(PICO0, ENDER0, 0.62), 1.9),
      miraV: arriba(mezclaV(PICO0, ENDER0, 0.5), 1.8), fov: 46, kV: 1.15, fovV: 70,
      pico: p,
      ender: ender(ENDER0, mirarA(ENDER0, PICO0), POSE_E.quieto(f), { ojos: 1.6 + 0.4 * t }),
      particulas: [portal(ENDER0, f + 230, 7)],
      peligro: 0.35 + 0.4 * t,
      ...OSCURO,
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return <Mirada plano={pl} de={ojosPico(pl.pico!)} a={posOjosEnder(pl.ender!)} p={clamp((f - 4) / 14)} />;
  },
  sonidos: () => en([2], "zumbido", 0.45),
};

// ================================================================= 7. El enderman tembló, abrió la boca… y desapareció.
// voz: «tembló» f 22–35 · «abrió la boca» f 44–68 · «y desapareció» f 81–104
const R7 = { tiembla: 20, boca: 44, desaparece: 92 };
export const TemblaYDesaparece: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const tiembla = sube(f, R7.tiembla, 6) * (1 - sube(f, R7.desaparece, 3));
    const ira = sube(f, R7.boca, 10);
    const base = suma(suma(ENDER0, D0, -3.1 + 0.5 * t), R0, 0.35);
    const k = tiembla * 0.6 + (f >= R7.boca && f < R7.boca + 20 ? 0.8 : 0);
    return {
      pos: sacude([base[0], 1.45, base[2]], f, k), mira: sacude(suma(ENDER0, [0, 2.15 + 0.25 * t, 0]), f + 9, k * 0.6), fov: 46, kV: 1.15, fovV: 64,
      ender: ender(ENDER0, mirarA(ENDER0, PICO0), f < R7.boca ? POSE_E.quieto(f) : POSE_E.enfado(f, ira), { ira, tiembla, ojos: 1.8, aparece: tp(f, -10, R7.desaparece) }),
      particulas: [
        ...(f < R7.desaparece + 2 ? [portal(ENDER0, f + 300, 8, 18 + Math.round(20 * ira))] : []),
        ...(f >= R7.desaparece ? [estallido(ENDER0, f - R7.desaparece, 21)] : []),
      ],
      destello: f >= R7.desaparece ? Math.max(0, 0.45 - (f - R7.desaparece) / 12) : 0, colorDestello: COLORES.principal,
      peligro: f < R7.desaparece ? 0.5 + 0.4 * ira : Math.max(0, 0.9 - (f - R7.desaparece) / 10),
      ...OSCURO,
    };
  },
  sonidos: () => [...en([R7.tiembla], "temblor", 0.55), ...en([R7.boca + 2], "chillido", 0.5), ...en([R7.desaparece], "teletransporte", 0.65)],
};

// ================================================================= 8. Pico se dio la vuelta.
// voz: 19,84–20,79 s → f 6–35. Silencio tenso: Pico mira a un lado y a otro… y se gira despacio.
// Nosotros vemos cómo el enderman aparece detrás de él… antes que él.
const R8 = { aparece: 8, gira: 20 };
export const SeDaLaVuelta: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const gira = sube(f, R8.gira, 14);
    const giro = f < R8.gira ? GIRO_MIRA + 0.35 * Math.sin(f / 4) : lerp(GIRO_MIRA, GIRO_ATRAS, gira);
    return {
      pos: arriba(suma(suma(PICO0, D0, 3.4 - 0.4 * t), R0, 0.75), 2.0), mira: arriba(suma(PICO0, R0, 0.3), 1.95), fov: 46, kV: 1.2, fovV: 62,
      pico: pico(PICO0, giro, f < R8.gira ? POSE.alrededor(f) : POSE.reposo(f), { susto: f < R8.gira }),
      ender: ender(E9, mirarA(E9, PICO0), POSE_E.quieto(f), { ojos: 1.4, aparece: tp(f, R8.aparece) }),
      particulas: f >= R8.aparece ? [portal(E9, f, 9, 14), estallido(E9, f - R8.aparece, 19)] : [],
      peligro: 0.35 + 0.3 * sube(f, R8.aparece, 10),
      ...OSCURO,
    };
  },
  sonidos: () => [...en([4, 20], "latido", 0.7), ...en([R8.aparece], "teletransporte", 0.22)],
};

// ================================================================= 9. Lo tenía justo detrás.
// voz: 21,07–22,38 s → f 4–43 · «detrás» ≈ f 28–43. Contraplano: el enderman, enorme, a un paso de Pico.
export const JustoDetras: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const susto = sube(f, 2, 6);
    const cam = arriba(suma(suma(PICO0, D0, 2.0 - 0.3 * t), R0, 1.8), 1.3 - 0.15 * t);
    const k = Math.max(0, 1 - f / 14);
    return {
      pos: sacude(cam, f, k), mira: arriba(mezclaV(PICO0, E9, 0.4), 2.0 + 0.1 * t), fov: 56, kV: 1.15, fovV: 74,
      pico: pico(suma(PICO0, D0, 0.12 * susto), GIRO_ATRAS, POSE.susto(f, susto), { susto: true }),
      ender: ender(E9, mirarA(E9, PICO0), POSE_E.enfado(f, 1), { ira: 1, tiembla: 0.7, ojos: 2 }),
      particulas: [portal(E9, f, 9, 26), estallido(E9, f + 3, 22)],
      destello: Math.max(0, 0.55 - f / 8), colorDestello: COLORES.principal,
      peligro: 0.85,
      ...OSCURO,
    };
  },
  Capa: () => <Titular texto="¡JUSTO DETRÁS!" desde={26} resalta="DETRÁS" color={COLORES.principal} />,
  sonidos: () => [...en([0], "golpe", 0.6), ...en([1], "susto", 0.45), ...en([4], "chillido", 0.35)],
};

// ================================================================= 10. Corrió.
// voz: 22,68–23,04 s → f 4–15. Pico sale corriendo hacia la cámara; detrás, los ojos morados.
export const Corrio: Animacion = {
  plano: (f) => {
    const px = PICO0[0] + 0.2 * Math.max(0, f - 2);
    const gira = sube(f, 0, 4);
    return {
      pos: [PICO0[0] + 6.2, 0.75, 1.5], mira: [PICO0[0] + 0.5, 1.4, 0.2], fov: 46, kV: 1.15, fovV: 62,
      pico: pico([px, 0, lerp(PICO0[2], 0.1, gira)], lerp(GIRO_ATRAS, Math.PI / 2, gira), POSE.correr(f + 3), { susto: true }),
      ender: ender(E9, mirarA(E9, [px, 0, 0]), POSE_E.enfado(f, 1), { ira: 1, tiembla: 0.5, ojos: 2 }),
      particulas: [portal(E9, f + 50, 9, 20)],
      peligro: 0.6,
      ...OSCURO,
    };
  },
  sonidos: () => en([1, 9, 17], "carrera", 0.55),
};

// ================================================================= 11. Pero el enderman se teletransportaba una y otra vez, cada vez más cerca.
// voz: «se teletransportaba» f 24–50 · «una y otra vez» f 53–80 · «cada vez más cerca» f 86–120
// Travelling lateral: Pico corre por el camino hacia el río y el enderman aparece detrás de él, cada vez más cerca.
const X11 = PICO0[0] + 4.0;
const px11 = (f: number) => X11 + 0.145 * f;
const SALTOS11 = [{ f: 22, d: 3.4, z: 1.1 }, { f: 40, d: 3.0, z: -0.8 }, { f: 58, d: 2.6, z: 0.9 }, { f: 76, d: 2.2, z: -0.7 }, { f: 94, d: 1.7, z: 0.8 }, { f: 110, d: 1.2, z: -0.4 }];
/** Entre salto y salto el enderman también corre detrás de Pico. */
const VEL_E11 = 0.08;
const posTp11 = (k: number, f = SALTOS11[k].f): V3 => [px11(SALTOS11[k].f) - SALTOS11[k].d + VEL_E11 * (f - SALTOS11[k].f), 0, SALTOS11[k].z];
const salida11 = (k: number): V3 => (k === 0 ? [X11 - 6, 0, 0.6] : posTp11(k - 1, SALTOS11[k].f));
export const Teletransportes: Animacion = {
  plano: (f) => {
    const px = px11(f);
    let k = -1;
    for (let i = 0; i < SALTOS11.length; i++) if (f >= SALTOS11[i].f) k = i;
    const ePos: V3 = k < 0 ? salida11(0) : posTp11(k, f);
    const fa = k < 0 ? -20 : SALTOS11[k].f;
    const p = pico([px, 0, 0.1], Math.PI / 2, POSE.huir(f, f % 40 < 14 ? 1.0 : 0.15), { susto: true });
    const cerca = k < 0 ? 0 : k / (SALTOS11.length - 1);
    const particulas: Emisor[] = [portal(ePos, f, 10, 18)];
    SALTOS11.forEach((s, i) => {
      if (f < s.f || f > s.f + 34) return;
      particulas.push(estallido(posTp11(i), f - s.f, 30 + i));
      particulas.push(estallido(salida11(i), f - s.f, 40 + i));
    });
    return {
      pos: [px - 2.0, 2.25, 5.3], mira: [px - 2.0, 1.25, 0], miraV: [px - 1.6, 1.3, 0], fov: 52, kV: 2.0, fovV: 72,
      pico: p,
      ender: ender(ePos, mirarA(ePos, p.pos), k < 0 ? POSE_E.enfado(f, 1) : { ...POSE_E.andar(f * 2.2, 1.3), brazoD: [0.25, 0.3], brazoI: [0.25, 0.3] }, { ira: 1, tiembla: 0.4, ojos: 2, aparece: tp(f, fa) }),
      particulas,
      destello: SALTOS11.reduce((m, s) => Math.max(m, f >= s.f ? 0.3 - (f - s.f) / 14 : 0), 0), colorDestello: COLORES.principal,
      peligro: 0.35 + 0.55 * cerca,
      ...NOCHE,
    };
  },
  Capa: () => <Titular texto="¡MÁS CERCA!" desde={92} resalta="CERCA" color={COLORES.principal} />,
  sonidos: () => [...en(cada(0, 126, 9), "paso", 0.28), ...en(SALTOS11.map((s) => s.f), "teletransporte", 0.5), ...en([88, 102, 114], "latido", 0.7)],
};

// ================================================================= 12. Pico vio un río y saltó.
// voz: «Pico vio un río» f 6–30 · «y saltó» f 34–50. Desde el agua: Pico llega a la orilla y se tira de cabeza.
const R12 = { frena: 22, salta: 36, cae: 47, tp: 30 };
const ORILLA: V3 = [RIO.x0 - 1, 0, 0.2];
const AGUA12: V3 = [RIO.x0 + 1.7, -1.05, 0.35];
const E12: V3 = [6.0, 0, -0.9];
const picoSalto = (f: number): V3 => {
  if (f < R12.salta) return [lerp(px11(126), ORILLA[0], easeIO(clamp(f / R12.salta))), 0, 0.2];
  const t = clamp((f - R12.salta) / (R12.cae - R12.salta));
  return [lerp(ORILLA[0], AGUA12[0], t), lerp(0, AGUA12[1], t) + 1.4 * Math.sin(Math.PI * t) * (1 - 0.3 * t), lerp(0.2, AGUA12[2], t)];
};
export const SaltaAlRio: Animacion = {
  plano: (f, d) => {
    const pos = picoSalto(f);
    const t = easeIO(f / d);
    const vuela = f >= R12.salta && f < R12.cae;
    const enAgua = f >= R12.cae;
    const pose = enAgua ? POSE.nadar(f) : vuela ? POSE.zambullida(sube(f, R12.salta, 5)) : f < R12.frena ? POSE.correr(f) : POSE.mirar(f, 0.35);
    const golpe = enAgua ? Math.max(0, 1 - (f - R12.cae) / 10) : 0;
    return {
      pos: sacude([RIO.x1 + 2.6 - 0.6 * t, 0.85, 3.4], f, golpe), mira: [RIO.x0 - 0.5, 0.65, 0.1], miraV: [RIO.x0, 0.5, 0.1], fov: 48, kV: 1, fovV: 76,
      pico: pico(enAgua ? [AGUA12[0], AGUA12[1] + 0.05 * Math.sin(f / 5), AGUA12[2]] : pos, -Math.PI / 2 + Math.PI, pose, { susto: f < R12.salta }),
      ender: ender(E12, mirarA(E12, pos), POSE_E.enfado(f, 1), { ira: 1, ojos: 2, aparece: tp(f, R12.tp) }),
      particulas: [
        ...(enAgua ? [chapuzon([AGUA12[0], RIO.superficie, AGUA12[2]], f - R12.cae, 1.2)] : []),
        ...(f >= R12.tp ? [estallido(E12, f - R12.tp, 51), portal(E12, f, 11)] : []),
      ],
      peligro: enAgua ? Math.max(0, 0.5 - (f - R12.cae) / 20) : 0.5,
      ...NOCHE,
    };
  },
  sonidos: () => [...en(cada(1, R12.frena, 8), "paso", 0.35), ...en([R12.tp], "teletransporte", 0.45), ...en([R12.salta], "carrera", 0.3), ...en([R12.cae], "chapuzon", 0.75)],
};

// ================================================================= 13. El enderman no lo siguió: el agua le hace daño.
// voz: «El enderman no lo siguió» f 5–42 · «el agua le hace daño» f 51–84 · «daño» ≈ f 74–84
// El enderman llega a la orilla, mete un pie en el agua… se hace daño y se teletransporta lejos.
const R13 = { aparece: 4, avanza: 44, toca: 64, dano: 70, huye: 86 };
const E13a: V3 = [RIO.x0 - 2.1, 0, 0.9], E13b: V3 = [RIO.x0 - 0.75, 0, 0.75];
const P13: V3 = [RIO.x0 + 2.2, -1.05, 0.4];
export const AguaLeHaceDano: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const avanza = sube(f, R13.avanza, R13.toca - R13.avanza);
    const atras = sube(f, R13.dano, 10) * 0.45;
    const ePos = suma(mezclaV(E13a, E13b, avanza), [-atras, 0, 0]);
    const dano = f >= R13.dano ? Math.max(0, 1 - (f - R13.dano) / 16) : 0;
    const pose = f >= R13.dano ? POSE_E.dolor(dano) : f >= R13.avanza && f < R13.toca ? POSE_E.andar(f) : POSE_E.enfado(f, 0.6);
    return {
      pos: sacude([RIO.x1 + 0.6 - 0.5 * t, 0.7 + 0.2 * t, 2.7], f, f >= R13.dano && f < R13.dano + 12 ? 0.7 : 0), mira: [RIO.x0 - 0.6, 2.0, 0.6], miraV: [RIO.x0 + 0.2, 1.75, 0.6], fov: 50, kV: 1.15, fovV: 70,
      pico: pico([P13[0], P13[1] + 0.05 * Math.sin(f / 5), P13[2]], -Math.PI / 2, POSE.nadar(f)),
      ender: ender(ePos, mirarA(ePos, P13), pose, { ira: f < R13.dano ? 0.8 : 0.4, tiembla: dano, dano, ojos: 1.8, aparece: tp(f, R13.aparece, R13.huye) }),
      particulas: [
        ...(f >= R13.aparece ? [estallido(E13a, f - R13.aparece, 61)] : []),
        ...(f < R13.huye ? [portal(ePos, f, 12, 16)] : []),
        ...(f >= R13.toca ? [chapuzon([E13b[0] + 0.3, RIO.superficie, E13b[2]], f - R13.toca, 0.55, 62)] : []),
        ...(f >= R13.huye ? [estallido(ePos, f - R13.huye, 63)] : []),
      ],
      destello: f >= R13.dano ? Math.max(0, 0.3 - (f - R13.dano) / 10) : 0, colorDestello: "#FF3B3B",
      ...NOCHE,
    };
  },
  Capa: () => <Titular texto={"EL AGUA LE\nHACE DAÑO"} desde={52} resalta="DAÑO" />,
  sonidos: () => [...en([R13.aparece], "teletransporte", 0.45), ...en([R13.avanza + 4, R13.avanza + 14], "paso", 0.35), ...en([R13.toca], "chapuzon", 0.3),
    ...en([R13.dano], "dano", 0.6), ...en([R13.huye], "teletransporte", 0.55)],
};

// ================================================================= 14. Si ya lo has mirado, busca agua.
// voz: 32,47–34,15 s → f 6–57 · «busca agua» ≈ f 35–57. Pico flota en el río, a salvo.
const R14 = { titular: 30, check: 38 };
export const BuscaAgua: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    return {
      pos: mezclaV([RIO.x0 - 0.2, 2.2, 4.4], [RIO.x0 - 0.8, 3.8, 5.6], t), mira: [P13[0] - 0.1, 0.0, P13[2]], miraV: [P13[0] - 0.1, 0.5, P13[2]], fov: 48, kV: 1.2, fovV: 66,
      pico: pico([P13[0], P13[1] + 0.06 * Math.sin(f / 6), P13[2]], -Math.PI / 2 + 0.5 * t, POSE.nadar(f)),
      particulas: [{ tipo: "portal", pos: [RIO.x0 - 3, 0, 0.2], edad: f, n: 6, radio: 0.7, alto: 1.5, semilla: 70 }],
      ...NOCHE,
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto="BUSCA AGUA" desde={R14.titular} resalta="AGUA" color={COLORES.principal} />
        <Check plano={plano(f)} en={[P13[0] + 0.9, 1.4, P13[2] + 0.2]} tam={115} p={clamp((f - R14.check) / 12)} />
      </>
    );
  },
  sonidos: () => [...en([R14.check], "acierto", 0.5)],
};

// ================================================================= 15. ¿Y para mirarlo sin peligro?
// voz: 34,48–35,85 s → f 6–46 · «sin peligro» ≈ f 26–46. Pico, ya en su orilla, piensa mirando al enderman al otro lado del río.
const P15: V3 = [18.7, 1, 2.0];
const E15: V3 = [8.6, 0, -1.2];
export const SinPeligro: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    return {
      pos: mezclaV([22.0, 3.0, 4.9], [21.6, 2.9, 4.5], t), mira: [10.5, 1.6, -1.4], miraV: [12.5, 1.6, -0.6], fov: 46, kV: 1.05, fovV: 70,
      pico: pico(P15, mirarA(P15, E15), POSE.pensar(f)),
      ender: ender(E15, mirarA(E15, P15), POSE_E.quieto(f), { ojos: 1.4 }),
      particulas: [portal(E15, f, 13, 12)],
      ...NOCHE,
    };
  },
  Capa: () => <Titular texto="¿SIN PELIGRO?" desde={20} resalta="PELIGRO" color={COLORES.principal} />,
};

// ================================================================= 16. Una calabaza tallada en la cabeza.
// voz: «Una calabaza tallada» f 4–37 · «en la cabeza» f 38–59. La calabaza cae y se encaja en la cabeza de Pico;
// después, contraplano: Pico (con la calabaza) mira al enderman y el enderman ni se inmuta.
const R16 = { cae: 12, encaja: 25, corte: 40, check: 46 };
export const CalabazaTallada: Animacion = {
  plano: (f, d) => {
    const cal = clamp((f - R16.cae) / (R16.encaja - R16.cae));
    if (f < R16.corte) {
      const t = easeIO(f / R16.corte);
      const giroP = mirarA(P15, [P15[0] - 3.2, 1, P15[2] + 0.4]);
      return {
        pos: [P15[0] - 3.4 + 0.4 * t, 2.95, P15[2] + 0.6], mira: [P15[0], 2.7, P15[2]], miraV: [P15[0], 2.75, P15[2]], fov: 44, kV: 1.15, fovV: 62,
        pico: pico(P15, giroP, f < R16.encaja ? POSE.mirar(f, -0.2) : POSE.reposo(f), { calabaza: cal }),
        particulas: f >= R16.encaja ? [{ tipo: "destellos", pos: suma(P15, [0, 2.2, 0]), edad: f - R16.encaja, n: 12, radio: 0.6, color: "#FFD37A", semilla: 80 }] : [],
        ...NOCHE,
      };
    }
    // por encima del hombro de Pico (con su calabaza): el enderman, al otro lado del río, ni se inmuta
    const g = f - R16.corte;
    const dd = dir(P15, E15);
    const cam = arriba(suma(suma(P15, dd, -2.4 + 0.2 * easeIO(g / (d - R16.corte))), derecha(dd), 1.1), 3.7);
    const mira = mezclaV(P15, E15, 0.68);
    return {
      pos: cam, mira: [mira[0], 1.45, mira[2]], miraV: [mezclaV(P15, E15, 0.5)[0], 1.6, mezclaV(P15, E15, 0.5)[2]], fov: 46, kV: 1.15, fovV: 60,
      pico: pico(P15, mirarA(P15, E15), POSE.reposo(f), { calabaza: 1 }),
      ender: ender(E15, mirarA(E15, P15), POSE_E.curioso(g), { ojos: 1.2 }),
      particulas: [portal(E15, f, 13, 12)],
      ...NOCHE,
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto={"CALABAZA\nTALLADA"} desde={8} hasta={R16.corte - 2} resalta="CALABAZA" />
        {f >= R16.corte && <Mirada plano={plano(f)} de={ojosPico(plano(f).pico!)} a={posOjosEnder(plano(f).ender!)} p={clamp((f - R16.corte - 1) / 10)} color={VERDE} />}
        <Check plano={plano(f)} en={suma(E15, [0, 3.4, 0])} tam={120} p={clamp((f - R16.check) / 12)} />
      </>
    );
  },
  sonidos: () => [...en([R16.encaja], "pop", 0.6), ...en([R16.encaja + 1], "brillo", 0.35), ...en([R16.check], "acierto", 0.5)],
};

// ================================================================= 17. ¿Tú lo habrías mirado?
// voz: 38,43–39,26 s → f 6–31. El enderman nos mira a nosotros.
export const TuLoHabriasMirado: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    return {
      pos: [ENDER0[0] + 0.5, 1.35 + 0.15 * t, ENDER0[2] + 3.3 - 0.5 * t], mira: [ENDER0[0], 2.4, ENDER0[2]], miraV: [ENDER0[0], 2.25, ENDER0[2]], fov: 50, kV: 1.15, fovV: 70,
      ender: ender(ENDER0, E_FRENTE + 0.12, { ...POSE_E.quieto(f), cabeza: [-0.1, -0.1] }, { ojos: 1.6 }),
      particulas: [portal(ENDER0, f + 600, 14)],
      peligro: 0.5,
      ...OSCURO,
    };
  },
  Capa: () => <Titular texto={"¿TÚ LO HABRÍAS\nMIRADO?"} desde={3} resalta="MIRADO?" color={COLORES.principal} />,
  sonidos: () => en([2], "latido", 0.6),
};

// ================================================================= 18. Dímelo en comentarios y sígueme.
// voz: 39,56–41,06 s → f 5–50 · «sígueme» ≈ f 35–50. Pico, con su calabaza, saluda delante de su casa.
const P18: V3 = [19.4, 1, -1.2];
export const DimeloYSigueme: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const cam: V3 = [15.0 + 0.35 * t, 2.6, 2.6 - 0.2 * t];
    return {
      pos: cam, mira: [18.8, 1.7, -3.6], miraV: [19.4, 1.4, -1.3], fov: 46, kV: 1.1, fovV: 64,
      pico: pico(P18, mirarA(P18, cam), f < 6 ? POSE.reposo(f) : POSE.saludar(f), { calabaza: 1 }),
      ...NOCHE,
    };
  },
  Capa: () => (
    <>
      <Titular texto="DÍMELO" desde={3} hasta={33} resalta="DÍMELO" color={COLORES.principal} />
      <BotonSeguir desde={35} />
    </>
  ),
  sonidos: () => en([35], "brillo", 0.45),
};

// ================================================================= 19. Y recuerda…
// voz: 41,35–41,93 s → f 4–21. La cámara vuelve a los ojos del enderman y acaba igual que empieza el vídeo:
// así el final enlaza en bucle con «Nunca lo mires a los ojos».
export const YRecuerda: Animacion = {
  plano: (f, d) => {
    const t = easeIO(clamp(f / (d - 2)));
    return {
      pos: mezclaV([ENDER0[0] + 0.6, 2.2, ENDER0[2] + 4.6], OJOS_CAM, t), mira: mezclaV([ENDER0[0], 2.1, ENDER0[2]], OJOS_MIRA, t), fov: lerp(46, 38, t), kV: lerp(1.2, 1, t), fovV: lerp(66, 52, t),
      ender: ender(ENDER0, E_FRENTE, POSE_E.quieto(f + 300 - 29), { ojos: 1.2 }),
      particulas: [portalBajo(ENDER0, f - 29, 3)],
      peligro: 0.3 + 0.25 * t,
      ...OSCURO,
    };
  },
  Capa: () => <Titular texto="Y RECUERDA…" desde={3} hasta={24} resalta="RECUERDA…" color={COLORES.principal} />,
  sonidos: () => en([0], "zumbido", 0.3),
};

export const ANIMACIONES: Record<string, Animacion> = {
  NuncaLoMires, MedioSegundo, PicoNoLoSabia, EraDeNoche, FiguraEntreArboles, PicoLaMiro, TemblaYDesaparece, SeDaLaVuelta,
  JustoDetras, Corrio, Teletransportes, SaltaAlRio, AguaLeHaceDano, BuscaAgua, SinPeligro, CalabazaTallada, TuLoHabriasMirado,
  DimeloYSigueme, YRecuerda,
};
