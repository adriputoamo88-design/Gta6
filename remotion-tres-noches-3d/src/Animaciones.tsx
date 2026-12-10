// Una animación por escena del guion. Cada una define:
//  - plano(f, dur): qué ve la cámara en el fotograma f de la escena (mundo 3D, hora del día, Pico, los phantoms, el gato…);
//  - Capa: los textos y gráficos 2D que van encima;
//  - sonidos: efectos sincronizados.
// El nombre de cada export debe coincidir con "animacion" en data/guion.json y estar en data/animaciones.json.
// Los fotogramas clave salen de las pausas y la energía de la voz (ver NOTAS.md).
import React from "react";
import { useCurrentFrame } from "remotion";
import { Bocadillo, BotonSeguir, Corazones, Durabilidad, Etiqueta, Lunas, Ondas, Rayos, Senal, Titular, Zetas, clamp, easeIO, mezclaV } from "./componentes";
import { COLORES, useLayout } from "./estilo";
import { CAMA, FRENTE, MINA, PUERTA, ULTIMOS } from "./mundo/mapa";
import { cieloDe } from "./mundo/luz";
import type { Luz } from "./mundo/mapa";
import type { Emisor, EstadoGato, EstadoObjeto, EstadoPhantom, EstadoPico, Plano, Pose, V3 } from "./mundo/tipos";

export type Escena = { id: string; texto: string; animacion: string };
export type CapaProps = { dur: number; escena: Escena; plano: (f: number) => Plano };
export type Efecto = "chillido" | "aleteo" | "picado" | "golpe" | "dano" | "fuego" | "maullido" | "bufido" | "puerta" | "bloque" | "bostezo"
  | "latido" | "viento" | "paso" | "carrera" | "brillo" | "pop" | "acierto" | "susto" | "zumbido" | "amanecer";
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

// ---------------------------------------------------------------- la hora y la luna
/** Noche cerrada (el sol, muy por debajo del horizonte). */
const NOCHE = 0.94;
/** La luna, alta hacia el noreste. */
const LUNA_N: V3 = [0.45, 0.55, -0.7];
const nocheCon = (luna: V3 = LUNA_N) => ({ hora: NOCHE, luna });
/** El cielo del principio y del final (bucle): una luna enorme al norte y una silueta que la cruza. */
const LUNA_G: V3 = [-0.25, 0.45, -0.85];
const CAM_CIELO: V3 = [2.0, 4.6, 16.5];
const MIRA_CIELO: V3 = [-3.2, 13.6, -5.5];
const cieloGrande = () => ({ hora: NOCHE, luna: LUNA_G, lunaTam: 3.2, niebla: [40, 150] as [number, number] });

// ---------------------------------------------------------------- partículas
const llamas = (pos: V3, f: number, k: number, semilla = 1): Emisor => ({ tipo: "llamas", pos, edad: f, n: Math.round(26 * k), radio: 0.45, alto: 1.2, fuerza: 1.2, semilla });
const humo = (pos: V3, f: number, n = 10, semilla = 2, color = "#3E3E46"): Emisor => ({ tipo: "humo", pos, edad: f, n, radio: 0.35, fuerza: 1.4, alto: 1.4, semilla, color });
const ceniza = (pos: V3, edad: number, semilla = 3): Emisor => ({ tipo: "ceniza", pos, edad, n: 46, fuerza: 1.1, semilla });
const golpe = (pos: V3, edad: number, semilla = 4): Emisor => ({ tipo: "golpe", pos, edad, n: 22, fuerza: 1, semilla });
const polvo = (pos: V3, edad: number, semilla = 5, n = 12): Emisor => ({ tipo: "polvo", pos, edad, n, radio: 0.3, fuerza: 1, semilla });
const destellos = (pos: V3, edad: number, semilla = 6, color = "#FFE9A8", n = 14, radio = 0.6): Emisor => ({ tipo: "destellos", pos, edad, n, radio, color, semilla });
const trozos = (pos: V3, edad: number, color: string, semilla = 7, n = 14): Emisor => ({ tipo: "fragmentos", pos, edad, n, color, fuerza: 0.8, semilla });
/** Nube blanca al morir un mob. */
const puf = (pos: V3, edad: number, semilla = 8): Emisor => ({ tipo: "puf", pos, edad, n: 34, fuerza: 1, semilla });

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
  huir: (f: number, giraCabeza = 0.9): Pose => ({ ...POSE.correr(f), cabeza: [-0.25, giraCabeza] }),
  /** Da un respingo: brazos arriba delante de la cara. */
  susto: (f: number, k: number): Pose => ({ brazoD: [1.25 * k + 0.1, 0.32 * k + 0.08], brazoI: [1.25 * k + 0.1, 0.32 * k + 0.08], cabeza: [-0.15 * k, 0.1 * Math.sin(f / 2.5) * k], salto: 0.12 * k * Math.max(0, Math.sin(Math.min(1, k) * Math.PI)), inclina: -0.08 * k }),
  /** Mira hacia arriba (al cielo). k = cuánto levanta la cabeza. */
  mirarArriba: (f: number, k: number): Pose => ({ ...POSE.reposo(f), cabeza: [-0.75 * k, 0.04 * Math.sin(f / 9)], inclina: -0.12 * k, brazoD: [0.15, 0.2 * k + 0.08], brazoI: [0.15, 0.2 * k + 0.08] }),
  /** Coloca un bloque a la altura de la cabeza: el brazo derecho sube y empuja. p: 0..1 */
  colocarAlto: (f: number, p: number): Pose => ({ ...POSE.reposo(f), brazoD: [1.55 + 0.45 * Math.sin(Math.PI * clamp(p)), 0.1], cabeza: [-0.3, 0], inclina: -0.04 }),
  /** Golpe con una herramienta (pico, azada, espada): sube el brazo y baja de golpe al final (p: 0..1; el golpe, en p = 1). */
  golpear: (f: number, p: number, agacha = 0.2): Pose => {
    const q = clamp(p);
    const brazo = q < 0.65 ? lerp(0.5, 2.6, easeIO(q / 0.65)) : lerp(2.6, 0.45, easeIO((q - 0.65) / 0.35));
    return { ...POSE.reposo(f), brazoD: [brazo, 0.1], agacha: agacha * (q > 0.65 ? 1 : 0.4), cabeza: [0.25, 0] };
  },
  /** Bosteza: estira los brazos hacia arriba. k: 0..1 */
  bostezo: (f: number, k: number): Pose => ({ brazoD: [2.6 * k, 0.35 * k + 0.08], brazoI: [2.6 * k, 0.35 * k + 0.08], cabeza: [-0.3 * k, 0], inclina: -0.08 * k, salto: 0.03 * k * Math.sin(f / 3) }),
  /** Recibe un golpe: se echa hacia atrás con los brazos abiertos. k: 0..1 */
  golpeado: (f: number, k: number, lado = 1): Pose => ({ brazoD: [0.9 * k, 0.9 * k], brazoI: [0.9 * k, 0.9 * k], cabeza: [-0.35 * k, 0.4 * k * lado], inclina: -0.32 * k, salto: 0.1 * k }),
  pensar: (f: number): Pose => ({ brazoD: [2.4 + 0.12 * Math.sin(f / 2.2), 0.45], brazoI: [0.1, 0.1], cabeza: [-0.12, 0.25] }),
  /** Se encoge de hombros («mañana…»). k: 0..1 */
  hombros: (f: number, k: number): Pose => ({ brazoD: [0.5 * k, 0.75 * k + 0.08], brazoI: [0.5 * k, 0.75 * k + 0.08], cabeza: [0.05, 0.25 * k], salto: 0.04 * k }),
  saludar: (f: number): Pose => ({ brazoI: [0.3, 2.55 + 0.35 * Math.sin(f / 3.5)], brazoD: [0.45, 0.1], cabeza: [0.05, 0], salto: 0.04 * Math.abs(Math.sin(f / 7)) }),
  /** Tumbado en la cama: brazos a los lados. */
  cama: (f: number): Pose => ({ brazoD: [0.05, 0.12], brazoI: [0.05, 0.12], cabeza: [0.02 * Math.sin(f / 25), 0.1], salto: 0.015 * Math.sin(f / 20) }),
};
const pico = (pos: V3, giro: number, pose: Pose, extra: Partial<EstadoPico> = {}): EstadoPico => ({ pos, giro, pose, mano: null, lampara: true, calla: true, ...extra });
const cabezaPico = (e: EstadoPico): V3 => [e.pos[0], e.pos[1] + 2.05 + (e.pose.salto ?? 0), e.pos[2]];
/** Encima de la cabeza de Pico (corazones, bocadillo). */
const sobreCabeza = (e: EstadoPico, y = 0.65): V3 => arriba(cabezaPico(e), y);
/** Fase de un golpe que se repite cada `periodo` fotogramas desde f0 (el golpe cae en f0 + periodo·n). */
const ciclo = (f: number, f0: number, periodo: number) => (((f - f0) % periodo) + periodo) % periodo / periodo;

// ---------------------------------------------------------------- los phantoms
/** Vuelo en círculo alrededor de un centro. w = velocidad angular (rad/fotograma; el signo da el sentido). */
const enCirculo = (c: V3, r: number, w: number, fase: number, f: number, extra: Partial<EstadoPhantom> = {}): EstadoPhantom => {
  const a = fase + w * f;
  const s = Math.sign(w) || 1;
  const tx = -Math.sin(a) * s, tz = Math.cos(a) * s;
  return {
    pos: [c[0] + r * Math.cos(a), c[1] + 0.5 * Math.sin(a * 2 + fase), c[2] + r * Math.sin(a)],
    giro: Math.atan2(tx, tz), alabeo: 0.38 * s, cabeceo: -0.05 * Math.cos(a * 2 + fase),
    aleteo: f * 0.3 + fase * 3, ...extra,
  };
};
/** Vuelo recto de a a b (t: 0..1): la cabeza apunta en la dirección del movimiento. */
const enLinea = (a: V3, b: V3, t: number, f: number, extra: Partial<EstadoPhantom> = {}): EstadoPhantom => {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const l = Math.hypot(...d) || 1;
  return { pos: mezclaV(a, b, t), giro: Math.atan2(d[0], d[2]), cabeceo: -Math.asin(d[1] / l), alabeo: 0, aleteo: f * 0.3, ...extra };
};
/** Curva de Bézier cuadrática (picados que pasan rozando a Pico y vuelven a subir). */
const bezier = (a: V3, c: V3, b: V3, t: number): V3 => {
  const u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1], u * u * a[2] + 2 * u * t * c[2] + t * t * b[2]];
};
const enCurva = (a: V3, c: V3, b: V3, t: number, f: number, extra: Partial<EstadoPhantom> = {}): EstadoPhantom => {
  const p = bezier(a, c, b, t), q = bezier(a, c, b, Math.min(1, t + 0.02)), q0 = bezier(a, c, b, Math.max(0, t - 0.02));
  const d: V3 = [q[0] - q0[0], q[1] - q0[1], q[2] - q0[2]];
  const l = Math.hypot(...d) || 1;
  return { pos: p, giro: Math.atan2(d[0], d[2]), cabeceo: -Math.asin(Math.max(-1, Math.min(1, d[1] / l))), alabeo: 0, aleteo: f * 0.3, fuerzaAleteo: 0.35, ...extra };
};
/** Varios phantoms dando vueltas alrededor de un centro. */
const ronda = (c: V3, r: number, f: number, extra: Partial<EstadoPhantom> = {}, w = 0.04, n = 3): EstadoPhantom[] =>
  Array.from({ length: n }, (_, i) => enCirculo(arriba(c, i * 0.8 - 0.8), r + (i - 1) * 0.7, w, (i * Math.PI * 2) / n, f, extra));
/** Ejes del phantom: delante y a su derecha (en el mundo). */
const ejes = (e: EstadoPhantom) => ({ delante: [Math.sin(e.giro), 0, Math.cos(e.giro)] as V3, derecha: [Math.cos(e.giro), 0, -Math.sin(e.giro)] as V3 });
/** La silueta que cruza la luna grande, al principio y al final del vídeo (k: 0..1 a lo largo de su vuelo). */
const cruzaLuna = (k: number, f: number, extra: Partial<EstadoPhantom> = {}): EstadoPhantom =>
  enLinea([5.5, 14.2, -1.0], [-12.5, 12.6, 1.5], k, f, { escala: 2.3, fuerzaAleteo: 0.75, alabeo: -0.12, ...extra });

// ---------------------------------------------------------------- el gato
const gato = (pos: V3, giro: number, pose: EstadoGato["pose"], t: number, extra: Partial<EstadoGato> = {}): EstadoGato => ({ pos, giro, pose, t, ...extra });

// ================================================================= lugares y planos que se repiten
/** Pico trabajando en la casa nueva la tercera noche (delante del muro sur, mirando al norte). */
const P_OBRA: V3 = [-8.1, 0, 1.4];
/** Pico en el campo de trigo. */
const P_CAMPO: V3 = [-0.4, 0, 9.4];
/** Pico picando al fondo de la mina. */
const P_MINA: V3 = [0.1, 0, MINA.fondo + 1.65];
/** Delante de la puerta de casa. */
const FUERA: V3 = [PUERTA[0], 0, PUERTA[2] + 1.6];
/** El gato, sentado en el umbral de la puerta (mira afuera). */
const G_PUERTA: V3 = [PUERTA[0], 0.02, PUERTA[2] + 0.62];
/** Pico en la cama: los pies en el borde de los pies de la cama, la cabeza hacia la cabecera (norte). */
const EN_CAMA: V3 = [CAMA.x, CAMA.alto + 0.18, CAMA.pies + 0.55];
/** El gato, acurrucado en la alfombra junto a la cama. */
const GATO_CAMA: V3 = [6.25, 0.02, -2.35];
const GIRO_GATO_CAMA = -0.95;
/** Una vela junto a la cama. */
const LUZ_CAMA: Luz = { pos: [6.2, 1.2, -3.1], color: [1.0, 0.7, 0.4], radio: 4.2, fuerza: 0.75, parpadeo: 0.05 };
/** El centro del cielo sobre la casa nueva, donde dan vueltas los phantoms. */
const SOBRE_OBRA: V3 = [-8.5, 13, -3];
/** Las sombras que dan vueltas en el cielo (antes de saber qué son). */
const SOMBRAS: Partial<EstadoPhantom> = { silueta: 1, ojos: 0.25, escala: 1.25 };
/** Corazones de Pico (5): cuántos ha perdido al final de cada golpe. */
const corazones = (pl: Plano, f: number, perdidos: number, p = 1) => <Corazones plano={pl} en={sobreCabeza(pl.pico!)} p={p} perdidos={perdidos} />;

// ================================================================= 1. ¿Sabías que hay un monstruo en Minecraft que solo aparece si no duermes?
// voz: «¿Sabías que» f 4–14 · «hay un monstruo» f 15–33 · «en Minecraft» f 34–55 · «que solo aparece» f 67–85 · «si no duermes» f 91–106.
// Una luna enorme; una silueta la cruza y, en «monstruo», se le encienden los ojos verdes. Corte a la cama vacía.
const R1 = { ojos: 20, corte: 62, titular2: 88 };
export const SabiasQue: Animacion = {
  plano: (f, d) => {
    if (f < R1.corte) {
      const t = easeIO(f / R1.corte);
      const ojos = sube(f, R1.ojos, 10);
      return {
        pos: mezclaV(CAM_CIELO, suma(CAM_CIELO, [0.2, 0.3, -0.9]), t), mira: mezclaV(MIRA_CIELO, suma(MIRA_CIELO, [-0.6, 0.4, 0]), t), fov: 50, kV: 1, fovV: 74,
        phantoms: [cruzaLuna(clamp((f + 30) / 120), f, { silueta: 1 - 0.6 * ojos, ojos: 0.3 + 1.7 * ojos })],
        peligro: 0.3 * ojos,
        ...cieloGrande(),
      };
    }
    // la cama de Pico, vacía, con la vela encendida
    const g = f - R1.corte, t = easeIO(g / (d - R1.corte));
    return {
      pos: mezclaV([8.3, 2.7, 0.3], [7.7, 2.35, -0.3], t), mira: [5.0, 0.55, -2.5], fov: 46, kV: 1, fovV: 72,
      luces: [LUZ_CAMA],
      ...nocheCon(),
    };
  },
  Capa: () => (
    <>
      <Titular texto="¿SABÍAS QUE…?" desde={4} hasta={R1.corte - 4} resalta="¿SABÍAS QUE…?" />
      <Titular texto={"SOLO SI\nNO DUERMES"} desde={R1.titular2 - 20} resalta="NO DUERMES" color={COLORES.principal} />
    </>
  ),
  sonidos: () => [...en([0], "viento", 0.45), ...en([R1.ojos], "zumbido", 0.4), ...en([R1.ojos + 4], "chillido", 0.22), ...en([8, 32, 52], "aleteo", 0.18),
    ...en([R1.corte], "latido", 0.55), ...en([R1.titular2 - 20], "pop", 0.35)],
};

// ================================================================= 2. Y cuando llega… baja del cielo a por ti.
// voz: «Y cuando llega…» f 6–31 · «baja del cielo» f 41–60 · «a por ti» f 64–83.
// Desde el suelo, junto a la casa nueva: el phantom da vueltas arriba… y se lanza en picado directo a la cámara.
const R2 = { picado: 40, titular: 41, porTi: 64, llega: 86 };
const CAM2: V3 = [-4.6, 1.5, 7.0];
const CIELO2: V3 = [-7.5, 15.5, -7.0];
export const BajaDelCielo: Animacion = {
  plano: (f, d) => {
    let ph: EstadoPhantom;
    if (f < R2.picado) ph = enCirculo(CIELO2, 4.4, 0.05, 0.4, f, { ojos: 1.8, escala: 1.4 });
    else {
      const desde = enCirculo(CIELO2, 4.4, 0.05, 0.4, R2.picado).pos;
      const k = clamp((f - R2.picado) / (R2.llega - R2.picado));
      ph = enLinea(desde, [CAM2[0] - 0.05, CAM2[1] + 0.3, CAM2[2] - 0.8], k * k * (3 - 2 * k) * 0.35 + 0.65 * k * k, f, { ojos: 2.2, fuerzaAleteo: 0.3, escala: 1.4 });
    }
    const mira = mezclaV([-6.6, 11.5, -5.0], [-7.0, 13.0, -6.0], easeIO(f / R2.picado));
    return {
      pos: sacude(CAM2, f, 0.8 * pulso(f, R2.llega - 3, 8)), mira: f < R2.picado ? mira : mezclaV(mira, ph.pos, sube(f, R2.picado, 16) * 0.55), fov: 56, kV: 1, fovV: 78,
      phantoms: [ph],
      peligro: 0.25 + 0.6 * sube(f, R2.picado, 30),
      destello: pulso(f, R2.llega, 9) * 0.6, colorDestello: COLORES.principal,
      negro: f >= R2.llega ? 0.4 * pulso(f, R2.llega, 6) : 0,
      ...nocheCon([-0.2, 0.55, -0.8]),
    };
  },
  Capa: () => (
    <>
      <Titular texto="BAJA DEL CIELO" desde={R2.titular} hasta={R2.porTi - 3} resalta="CIELO" />
      <Titular texto="¡A POR TI!" desde={R2.porTi} resalta="¡A POR TI!" color={COLORES.principal} escala={1.15} />
    </>
  ),
  sonidos: () => [...en(cada(4, R2.picado, 18), "aleteo", 0.25), ...en([12], "chillido", 0.25), ...en([R2.picado + 1], "picado", 0.65), ...en([R2.porTi], "latido", 0.6),
    ...en([R2.llega - 5], "chillido", 0.55), ...en([R2.llega], "golpe", 0.45)],
};

// ================================================================= 3. Pico tenía mucho trabajo: la mina, los cultivos, la casa nueva.
// voz: «Pico tenía mucho trabajo» f 10–51 · «la mina» f 63–83 · «los cultivos» f 84–108 · «la casa nueva» f 115–139.
// De tarde. Pico piensa en todo lo que tiene que hacer; después, un plano de cada sitio con su nombre.
const R3 = { mina: 61, cultivos: 90, casa: 113 };
const HORA3 = 0.62;
export const MuchoTrabajo: Animacion = {
  plano: (f, d) => {
    const base = { hora: HORA3, niebla: [45, 160] as [number, number] };
    if (f < R3.mina) {
      const t = easeIO(f / R3.mina);
      const p: V3 = [1.2, 0, 4.9];
      const cam = mezclaV([4.4, 1.75, 9.6], [3.9, 1.7, 8.7], t);
      return {
        pos: cam, mira: [1.0, 1.45, 4.6], miraV: [1.0, 1.7, 4.6], fov: 42, kV: 1.35, fovV: 62,
        pico: pico(p, mirarA(p, cam) - 0.35 + 0.3 * sube(f, 30, 12), f < 30 ? POSE.pensar(f) : POSE.reposo(f), { cara: "normal", lampara: false }),
        gato: gato([2.6, 0, 5.9], mirarA([2.6, 0, 5.9], cam) - 0.5, "sentado", f + 40),
        ...base,
      };
    }
    if (f < R3.cultivos) {
      // la mina: Pico va hacia la entrada con el pico al hombro
      const g = f - R3.mina, t = easeIO(g / (R3.cultivos - R3.mina));
      const p: V3 = [0.15, 0, lerp(-8.6, -11.6, g / (R3.cultivos - R3.mina))];
      return {
        pos: mezclaV([2.0, 2.6, -4.4], [1.6, 2.4, -6.0], t), mira: [0.1, 2.3, -14], fov: 50, kV: 1, fovV: 76,
        pico: pico(p, Math.PI, POSE.andar(f), { mano: "pico", lampara: false }),
        ...base,
      };
    }
    if (f < R3.casa) {
      // los cultivos: Pico pasa la azada entre el trigo
      const g = f - R3.cultivos, t = easeIO(g / (R3.casa - R3.cultivos));
      return {
        pos: mezclaV([4.6, 1.3, 14.0], [4.0, 1.25, 13.3], t), mira: [-0.8, 0.9, 9.2], fov: 46, kV: 1.25, fovV: 66,
        pico: pico(P_CAMPO, mirarA(P_CAMPO, [4, 0, 13]) - 0.9, POSE.golpear(f, ciclo(f, 2, 14), 0.35), { mano: "azada", lampara: false }),
        particulas: [trozos([P_CAMPO[0] + 0.5, 0.5, P_CAMPO[2] + 0.6], (f - 2) % 14, "#E8C25A", 21 + Math.floor((f - 2) / 14), 10)],
        ...base,
      };
    }
    // la casa nueva: dos capas de muro; Pico coloca un bloque
    const g = f - R3.casa, t = easeIO(g / (d - R3.casa));
    const p: V3 = [-8.6, 0, 1.4];
    return {
      pos: mezclaV([-3.4, 3.0, 7.4], [-4.6, 3.3, 6.6], t), mira: [-10.0, 1.0, -2.6], fov: 48, kV: 1.3, fovV: 68,
      pico: pico(p, Math.PI + 0.25, POSE.colocarAlto(f, ciclo(f, R3.casa, 14)), { mano: "bloque", lampara: false }),
      obra: 2,
      ...base,
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return (
      <>
        <Titular texto="MUCHO TRABAJO" desde={10} hasta={R3.mina - 5} resalta="TRABAJO" />
        {f >= R3.mina && f < R3.cultivos && <Etiqueta plano={pl} en={[0, 6.4, -14]} texto="LA MINA" p={clamp((f - R3.mina - 2) / 8)} color={COLORES.acento} tam={78} />}
        {f >= R3.cultivos && f < R3.casa && <Etiqueta plano={pl} en={[-1.6, 2.6, 9.6]} texto="LOS CULTIVOS" p={clamp((f - R3.cultivos - 1) / 8)} color={COLORES.acento} tam={78} />}
        {f >= R3.casa && <Etiqueta plano={pl} en={[-10, 4.4, -3]} texto="LA CASA NUEVA" p={clamp((f - R3.casa - 1) / 8)} color={COLORES.acento} tam={78} />}
      </>
    );
  },
  sonidos: () => [...en([R3.mina, R3.cultivos, R3.casa], "pop", 0.4), ...en(cada(R3.mina + 2, R3.cultivos, 9), "paso", 0.25), ...en(cada(R3.cultivos + 12, R3.casa, 14), "bloque", 0.25),
    ...en(cada(R3.casa + 10, 145, 14), "bloque", 0.35)],
};

// ================================================================= 4. La primera noche no durmió. «Mañana», pensó.
// voz: «La primera noche» f 6–25 · «no durmió» f 26–44 · «Mañana» f 59–72 · «pensó» f 84–93.
// Primera noche: Pico sigue en el campo con la azada; mira su casa (y su cama)… se encoge de hombros y sigue.
const R4 = { luna: 8, para: 52, piensa: 58, sigue: 86 };
const CAM4: V3 = [-5.6, 1.6, 14.6];
export const PrimeraNoche: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const cam = mezclaV(CAM4, suma(CAM4, [0.9, 0, -1.2]), t);
    const haciaCasa = mirarA(P_CAMPO, [7, 0, 0]);
    const haciaCam = mirarA(P_CAMPO, cam) + 0.5;
    const trabajando = f < R4.para || f >= R4.sigue;
    const giro = f < R4.para ? haciaCam : f < R4.sigue ? lerp(haciaCam, haciaCasa, sube(f, R4.para, 8)) : lerp(haciaCasa, haciaCam, sube(f, R4.sigue, 8));
    const pose = trabajando ? POSE.golpear(f, ciclo(f, 4, 15), 0.35) : POSE.hombros(f, sube(f, R4.piensa + 8, 8) * (1 - sube(f, R4.sigue - 6, 6)));
    const golpes = trabajando ? [trozos([P_CAMPO[0] + 0.4, 0.5, P_CAMPO[2] + 0.7], ((f - 4) % 15 + 15) % 15, "#E8C25A", 30 + Math.floor((f - 4) / 15), 10)] : [];
    return {
      pos: cam, mira: [0.8, 1.6, 8.4], miraV: [0.4, 1.9, 8.8], fov: 46, kV: 1.3, fovV: 66,
      pico: pico(P_CAMPO, giro, pose, { mano: "azada", cara: "cansado" }),
      particulas: golpes,
      ...nocheCon(LUNA_N),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return (
      <>
        <Titular texto="1ª NOCHE" desde={2} hasta={R4.para} resalta="1ª" />
        <Lunas llenas={clamp((f - R4.luna) / 6)} desde={3} hasta={R4.para} />
        <Bocadillo plano={pl} en={sobreCabeza(pl.pico!, 0.25)} texto="MAÑANA…" p={clamp((f - R4.piensa) / 10) * (1 - clamp((f - R4.sigue - 8) / 6))} />
      </>
    );
  },
  sonidos: () => [...en([R4.luna], "pop", 0.45), ...en(cada(14, R4.para, 15), "bloque", 0.22), ...en([R4.piensa + 2], "brillo", 0.3), ...en(cada(R4.sigue + 10, 102, 15), "bloque", 0.22)],
};

// ================================================================= 5. La segunda noche, tampoco.
// voz: «La segunda noche» f 7–34 · «tampoco» f 39–53. Al fondo de la mina, Pico pica piedra… y bosteza.
const R5 = { luna: 9, bostezo: 40 };
export const SegundaNoche: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const picando = f < R5.bostezo;
    const k = sube(f, R5.bostezo, 8);
    return {
      pos: mezclaV([0.4, 1.65, -14.6], [0.3, 1.6, -15.8], t), mira: [-0.15, 1.25, -21.6], fov: 50, kV: 1, fovV: 74,
      pico: pico(P_MINA, Math.PI - 0.55 + 0.35 * k, picando ? POSE.golpear(f, ciclo(f, 0, 12), 0.15) : POSE.bostezo(f, k), { mano: picando ? "pico" : null, cara: !picando && k > 0.4 ? "bostezo" : "cansado" }),
      particulas: picando && f >= 12 ? [trozos([FRENTE[0] - 0.1, 1.15, FRENTE[2] + 0.55], (f - 12) % 12, "#9A9AA2", 40 + Math.floor(f / 12), 12)] : [],
      ...nocheCon(LUNA_N),
    };
  },
  Capa: () => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto="2ª NOCHE" desde={2} hasta={R5.bostezo - 4} resalta="2ª" />
        <Titular texto="TAMPOCO" desde={R5.bostezo} resalta="TAMPOCO" />
        <Lunas llenas={1 + clamp((f - R5.luna) / 6)} desde={2} />
      </>
    );
  },
  sonidos: () => [...en([R5.luna], "pop", 0.45), ...en(cada(12, R5.bostezo, 12), "bloque", 0.45), ...en([R5.bostezo + 3], "bostezo", 0.55)],
};

// ================================================================= 6. La tercera noche oyó un chillido, muy arriba.
// voz: «La tercera noche» f 7–28 · «oyó un chillido» f 28–60 · «muy arriba» f 72–93.
// Tercera noche, en la casa nueva: Pico coloca los últimos bloques… un chillido lo deja helado y mira hacia arriba.
const R6 = { luna: 8, b1: 14, b2: 28, chillido: 44, mira: 70 };
const CAM6: V3 = [-4.4, 2.2, 6.0];
export const Chillido: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const susto = sube(f, R6.chillido, 5);
    const arribaK = sube(f, R6.mira, 16);
    const k = 0.9 * pulso(f, R6.chillido, 12);
    const colocando = f < R6.chillido;
    const objetivo = f < R6.b1 + 6 ? ULTIMOS[0] : ULTIMOS[1];
    const giro = mirarA(P_OBRA, [objetivo[0], 0, objetivo[2]]);
    return {
      pos: sacude(mezclaV(CAM6, suma(CAM6, [-0.4, 0.1, -0.6]), t), f, k),
      mira: mezclaV([-8.2, 2.0, 0.6], [-7.8, 5.6, -1.6], arribaK), miraV: mezclaV([-8.2, 2.1, 0.6], [-7.9, 5.0, -1.4], arribaK), fov: 46, kV: 1.25, fovV: 66,
      pico: pico(P_OBRA, colocando ? giro : lerp(giro, mirarA(P_OBRA, CAM6) - 0.6, susto) , colocando ? POSE.colocarAlto(f, ciclo(f, R6.b1 - 6, 14)) : f < R6.mira ? POSE.susto(f, susto) : POSE.mirarArriba(f, arribaK),
        { mano: f < R6.chillido + 10 ? "bloque" : null, cara: f >= R6.chillido ? "susto" : "cansado" }),
      obra: 3 + sube(f, R6.b1, 4) + sube(f, R6.b2, 4),
      phantoms: f >= R6.chillido ? ronda(SOBRE_OBRA, 5.2, f + 40, SOMBRAS, 0.035, 2) : [],
      particulas: [...(f >= R6.b1 ? [polvo(ULTIMOS[0], f - R6.b1, 61, 8)] : []), ...(f >= R6.b2 ? [polvo(ULTIMOS[1], f - R6.b2, 62, 8)] : [])],
      peligro: 0.35 * susto,
      ...nocheCon(LUNA_N),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto="3ª NOCHE" desde={2} hasta={R6.chillido - 6} resalta="3ª" />
        <Lunas llenas={2 + clamp((f - R6.luna) / 6)} desde={2} hasta={R6.chillido - 6} alerta={sube(f, R6.luna + 10, 10)} />
        <Ondas plano={plano(f)} en={[-7.5, 13, -4]} p={clamp((f - R6.chillido) / 40)} />
      </>
    );
  },
  sonidos: () => [...en([R6.luna], "pop", 0.45), ...en([R6.luna + 10], "zumbido", 0.3), ...en([R6.b1, R6.b2], "bloque", 0.55), ...en([R6.chillido], "chillido", 0.8),
    ...en([R6.chillido + 1], "susto", 0.4), ...en([R6.mira + 4], "latido", 0.6)],
};

// ================================================================= 7. Miró al cielo… y vio sombras dando vueltas.
// voz: «Miró al cielo…» f 6–31 · «y vio» f 43–52 · «sombras dando vueltas» f 55–88.
// Desde detrás de la cabeza de Pico, al cielo: sombras que dan vueltas delante de la luna. Luego, plano cenital.
const R7 = { corte: 52 };
export const Sombras: Animacion = {
  plano: (f, d) => {
    const phs = ronda(SOBRE_OBRA, 5.2, f + 120, SOMBRAS, 0.035, 4);
    if (f < R7.corte) {
      const t = easeIO(f / R7.corte);
      const cab = arriba(P_OBRA, 1.95);
      return {
        pos: suma(cab, [0.7, 0.45 - 0.2 * t, 1.7]), mira: mezclaV(suma(cab, [-0.2, 0.9, -3.5]), SOBRE_OBRA, easeIO(clamp((f - 4) / 30))), fov: 60, kV: 1, fovV: 80,
        pico: pico(P_OBRA, Math.PI - 0.2, POSE.mirarArriba(f, 1), { cara: "susto" }),
        phantoms: phs,
        peligro: 0.3,
        hora: NOCHE, luna: [-0.1, 0.7, -0.7], lunaTam: 2.2,
      };
    }
    // plano cenital que gira despacio: Pico, pequeño, junto a la casa nueva; las sombras pasan entre él y la cámara
    const g = f - R7.corte, dd = d - R7.corte;
    const a = 0.6 + 0.45 * easeIO(g / dd);
    return {
      pos: [P_OBRA[0] + 5 * Math.sin(a), lerp(29, 26, easeIO(g / dd)), P_OBRA[2] + 5 * Math.cos(a)], mira: arriba(P_OBRA, 1), fov: 50, kV: 1, fovV: 74,
      pico: pico(P_OBRA, mirarA(P_OBRA, [P_OBRA[0], 0, P_OBRA[2] + 5]), POSE.mirarArriba(f, 1), { cara: "susto" }),
      phantoms: ronda(arriba(P_OBRA, 13), 5.0, f + 120, { ...SOMBRAS, silueta: 0.85 }, 0.035, 4),
      peligro: 0.45,
      ...nocheCon(LUNA_N),
    };
  },
  sonidos: () => [...en([3], "viento", 0.45), ...en(cada(14, 98, 22), "aleteo", 0.25), ...en([R7.corte], "latido", 0.55), ...en([72], "chillido", 0.22)],
};

// ================================================================= 8. Eran phantoms: alas grises y ojos verdes.
// voz: «Eran phantoms» f 8–35 · «alas grises» f 48–72 · «ojos verdes» f 75–99.
// Una de las sombras planea junto a la cámara y la luz la descubre: es un phantom. Señales a las alas y a los ojos.
const R8 = { descubre: 10, titular: 18, alas: 48, ojos: 75 };
const C8: V3 = [-8.0, 8.6, -2.0];
const phantom8 = (f: number): EstadoPhantom => {
  const base = enCirculo(C8, 7.5, -0.009, 2.2, f, { escala: 1.35, alabeo: 0 });
  return { ...base, alabeo: -0.12, cabeceo: 0.04, fuerzaAleteo: 0.55, aleteo: f * 0.22 };
};
export const EranPhantoms: Animacion = {
  plano: (f) => {
    const descubre = sube(f, R8.descubre, 14);
    const ph = { ...phantom8(f), silueta: 1 - descubre, ojos: 0.3 + 1.3 * descubre + 0.9 * sube(f, R8.ojos, 8) };
    const { delante, derecha } = ejes(ph);
    const acerca = easeIO(clamp(f / 109));
    const cam = suma(suma(suma(ph.pos, delante, 3.4 - 0.6 * acerca), derecha, 2.3 - 0.3 * acerca), [0, 0.75, 0]);
    return {
      pos: cam, mira: suma(suma(ph.pos, delante, 0.3), [0, 0.2, 0]), fov: 46, kV: 1.5, fovV: 66,
      phantoms: [ph, ...ronda(SOBRE_OBRA, 5.2, f + 220, SOMBRAS, 0.035, 4).slice(1)],
      peligro: 0.35,
      luces: [{ pos: suma(cam, [0, 0.5, 0]), color: [0.55, 0.62, 0.85], radio: 7, fuerza: 0.55 * descubre, halo: false }],
      ...nocheCon(LUNA_N),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    const ph = pl.phantoms![0];
    const { delante, derecha } = ejes(ph);
    const k = ph.escala ?? 1;
    // a media ala (con su batida), en el ala que está más cerca de la cámara
    const alzado = Math.sin(0.18 + 0.55 * (ph.fuerzaAleteo ?? 1) * Math.sin(ph.aleteo));
    const ala = suma(suma(suma(ph.pos, derecha, 0.95 * k), delante, 0.05 * k), [0, 0.95 * k * alzado + 0.05, 0]);
    const ojos = suma(suma(ph.pos, delante, 0.95 * k), [0, 0.12 * k, 0]);
    // en vertical no caben las dos etiquetas a la misma altura: «ALAS GRISES» va debajo del ala
    const vertical = useLayout().vertical;
    return (
      <>
        <Titular texto="PHANTOMS" desde={R8.titular} hasta={R8.alas - 6} resalta="PHANTOMS" color={COLORES.principal} escala={1.15} />
        <Senal plano={pl} en={ala} texto="ALAS GRISES" p={clamp((f - R8.alas) / 10)} dx={150} dy={vertical ? 300 : -230} color="#C9CED8" />
        <Senal plano={pl} en={ojos} texto="OJOS VERDES" p={clamp((f - R8.ojos) / 10)} dx={-170} dy={-250} color={COLORES.principal} />
      </>
    );
  },
  sonidos: () => [...en([2, 26, 56, 86], "aleteo", 0.35), ...en([R8.descubre + 4], "zumbido", 0.35), ...en([R8.titular], "chillido", 0.4), ...en([R8.alas, R8.ojos], "pop", 0.4),
    ...en([R8.ojos + 2], "brillo", 0.35)],
};

// ================================================================= 9. Uno bajó en picado y le golpeó.
// voz: «Uno bajó» f 5–15 · «en picado» f 16–25 · «y le golpeó» f 26–49 (golpe ≈ f 40).
// Cámara que persigue a un phantom en picado hacia Pico; corte al golpe: Pico se tiñe de rojo y pierde un corazón.
const R9 = { corte: 27, golpe: 40 };
const A9: V3 = [-1.5, 15, 9.5];
export const EnPicado: Animacion = {
  plano: (f, d) => {
    const cab = arriba(P_OBRA, 1.6);
    if (f < R9.corte) {
      const k = easeIO(clamp(f / (R9.corte + 10)));
      const ph = enLinea(A9, cab, k, f, { ojos: 2.1, fuerzaAleteo: 0.25 });
      const u: V3 = [cab[0] - A9[0], cab[1] - A9[1], cab[2] - A9[2]];
      const l = Math.hypot(...u);
      return {
        pos: suma(suma(ph.pos, u, -2.9 / l), [0, 1.3, 0]), mira: arriba(P_OBRA, 1.1), fov: 54, kV: 1.15, fovV: 72,
        pico: pico(P_OBRA, mirarA(P_OBRA, A9), POSE.susto(f, sube(f, 6, 6)), { cara: "susto" }),
        phantoms: [ph],
        peligro: 0.5 + 0.3 * k,
        ...nocheCon(LUNA_N),
      };
    }
    const g = f - R9.corte;
    const kk = clamp((f - R9.corte + 6) / ((R9.golpe - R9.corte + 6) * 2));
    const ph = enCurva([-3.0, 7.5, 6.5], arriba(P_OBRA, 1.5), [-15, 6.5, -4.5], kk, f, { ojos: 2.1 });
    const h = sube(f, R9.golpe, 4) * (1 - sube(f, R9.golpe + 10, 8));
    const cam: V3 = [-4.4, 1.7, 4.6];
    return {
      pos: sacude(mezclaV(cam, suma(cam, [0.3, -0.05, -0.4]), easeIO(g / (d - R9.corte))), f, 1.2 * pulso(f, R9.golpe, 10)), mira: arriba(P_OBRA, 1.3), fov: 48, kV: 1.25, fovV: 66,
      pico: pico(suma(P_OBRA, [-0.35 * h, 0, -0.1 * h]), mirarA(P_OBRA, [-3, 0, 6.5]), POSE.golpeado(f, h, 1), { cara: "susto", dano: pulso(f, R9.golpe, 10) }),
      phantoms: [ph, ...ronda(SOBRE_OBRA, 5.2, f + 300, { ojos: 1.5 }).slice(1)],
      particulas: f >= R9.golpe ? [golpe(arriba(P_OBRA, 1.3), f - R9.golpe, 71)] : [],
      destello: 0.25 * pulso(f, R9.golpe, 6), colorDestello: "#FF3B3B",
      peligro: 0.7,
      ...nocheCon(LUNA_N),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    if (f < R9.corte) return null;
    return corazones(plano(f), f, clamp((f - R9.golpe) / 6), clamp((f - R9.corte) / 5));
  },
  sonidos: () => [...en([1], "picado", 0.7), ...en([9], "chillido", 0.45), ...en([R9.corte + 2], "aleteo", 0.4), ...en([R9.golpe], "golpe", 0.6), ...en([R9.golpe], "dano", 0.6)],
};

// ================================================================= 10. Luego otro. Y otro más.
// voz: «Luego otro.» f 4–20 (golpe ≈ f 14) · «Y otro más.» f 28–46 (golpe ≈ f 38).
// Plano bajo: un phantom por la izquierda, otro por la derecha. Pico tropieza hacia su casa y pierde dos corazones más.
const R10 = { g1: 14, g2: 38 };
export const OtroYOtro: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const px = lerp(P_OBRA[0] + 0.35, P_OBRA[0] + 1.9, easeIO(f / d));
    const p: V3 = [px, 0, P_OBRA[2] + 0.4 * t];
    const cab = arriba(p, 1.5);
    const ph1 = enCurva([-14, 7, 6], cab, [-1, 7.5, -6], clamp((f + 8) / ((R10.g1 + 8) * 2)), f, { ojos: 2.1 });
    const ph2 = enCurva([0, 8, 8], cab, [-15, 7, -3], clamp((f - R10.g2 + 14) / 28), f + 9, { ojos: 2.1 });
    const h1 = sube(f, R10.g1, 4) * (1 - sube(f, R10.g1 + 9, 8)), h2 = sube(f, R10.g2, 4) * (1 - sube(f, R10.g2 + 9, 8));
    const cam: V3 = [-3.2, 0.75, 6.4];
    return {
      pos: sacude(mezclaV(cam, suma(cam, [0.5, 0.05, -0.4]), t), f, 1.2 * (pulso(f, R10.g1, 10) + pulso(f, R10.g2, 10))),
      mira: [px - 0.6, 2.4, 1.4], miraV: [px - 0.4, 2.6, 1.6], fov: 52, kV: 1, fovV: 80,
      pico: pico(p, mirarA(p, [-1, 0, 6]) + 0.6 * h1 - 0.6 * h2, h1 + h2 > 0.02 ? POSE.golpeado(f, Math.max(h1, h2), h1 > h2 ? -1 : 1) : POSE.huir(f, 0.6), { cara: "susto", dano: Math.max(pulso(f, R10.g1, 10), pulso(f, R10.g2, 10)) }),
      phantoms: [ph1, ...(f > R10.g2 - 16 ? [ph2] : [])],
      particulas: [...(f >= R10.g1 ? [golpe(cab, f - R10.g1, 72)] : []), ...(f >= R10.g2 ? [golpe(cab, f - R10.g2, 73)] : [])],
      destello: 0.25 * Math.max(pulso(f, R10.g1, 6), pulso(f, R10.g2, 6)), colorDestello: "#FF3B3B",
      peligro: 0.8,
      ...nocheCon(LUNA_N),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return corazones(plano(f), f, 1 + clamp((f - R10.g1) / 6) + clamp((f - R10.g2) / 6));
  },
  sonidos: () => [...en([2, 26], "aleteo", 0.4), ...en([R10.g1, R10.g2], "golpe", 0.6), ...en([R10.g1, R10.g2], "dano", 0.6), ...en([R10.g2 - 8], "chillido", 0.4)],
};

// ================================================================= 11. Pico corrió hacia su casa, pero los phantoms no se cansan.
// voz: «Pico corrió hacia su casa» f 6–43 · «pero los phantoms no se cansan» f 46–93.
// Travelling lateral sobre el trigo: Pico corre por el camino y los phantoms bajan una y otra vez a por él.
const R11 = { titular: 60 };
const xCorre = (f: number) => lerp(-7.2, 4.6, f / 101);
const Z_CAMINO = 4.0;
export const CorreACasa: Animacion = {
  plano: (f) => {
    const px = xCorre(f);
    const p: V3 = [px, 0, Z_CAMINO];
    const phs = [0, 1, 2].map((i) => {
      const per = 34, f0 = i * 11 - 6;
      const n = Math.floor((f - f0) / per), u = (f - f0 - n * per) / per;
      const xb = xCorre(f0 + n * per + per * 0.6);
      return enCurva([xb - 7, 9 + i, Z_CAMINO - 3 + 2 * i], [xb + 0.2, 2.6 + 0.3 * i, Z_CAMINO - 0.2], [xb + 8, 8.5, Z_CAMINO - 6 + 3 * i], u, f + 7 * i, { ojos: 2, fuerzaAleteo: 0.5 });
    });
    return {
      pos: [px + 1.6, 2.1, 12.4], mira: [px + 1.2, 2.6, Z_CAMINO], miraV: [px + 0.6, 3.0, Z_CAMINO], fov: 50, kV: 1.25, fovV: 70,
      pico: pico(p, Math.PI / 2, POSE.huir(f, f % 34 < 16 ? -1.0 : -0.2), { cara: "susto" }),
      phantoms: phs,
      peligro: 0.55,
      ...nocheCon(LUNA_N),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto="NO SE CANSAN" desde={R11.titular} resalta="CANSAN" color={COLORES.principal} />
        {corazones(plano(f), f, 3, 1 - clamp((f - 20) / 8))}
      </>
    );
  },
  sonidos: () => [...en(cada(1, 101, 7), "carrera", 0.32), ...en(cada(8, 101, 17), "aleteo", 0.35), ...en([18, 52, 86], "picado", 0.3), ...en([R11.titular], "chillido", 0.4)],
};

// ================================================================= 12. Entonces vio a su gato en la puerta.
// voz: «Entonces vio» f 5–24 · «a su gato» f 25–40 · «en la puerta» f 48–59.
// Pico llega y se para en seco; corte por encima de su hombro: su gato está sentado en el umbral, a la luz del farol.
const R12 = { para: 12, corte: 26, maulla: 46 };
const P12: V3 = [5.3, 0, Z_CAMINO];
export const ElGato: Animacion = {
  plano: (f, d) => {
    const gatoE = gato(G_PUERTA, 0.15, "sentado", f + 30, { boca: f >= R12.maulla && f < R12.maulla + 10 ? 1 : 0 });
    if (f < R12.corte) {
      const k = sube(f, 0, R12.para);
      const p: V3 = [lerp(xCorre(101), P12[0], k), 0, Z_CAMINO];
      return {
        pos: [9.6, 1.55, 8.8], mira: [5.8, 1.3, 3.6], fov: 46, kV: 1.25, fovV: 66,
        pico: pico(p, lerp(Math.PI / 2, mirarA(P12, G_PUERTA), sube(f, R12.para - 2, 8)), f < R12.para ? POSE.correr(f) : POSE.reposo(f), { cara: "susto" }),
        gato: gatoE,
        phantoms: ronda([2, 12, 6], 5, f + 500, { ojos: 1.6 }, 0.04, 2),
        particulas: f >= R12.para ? [polvo([P12[0], 0.05, P12[2]], f - R12.para, 81, 8)] : [],
        ...nocheCon(LUNA_N),
      };
    }
    // primer plano del gato en el umbral, con el farol al lado y la luz de casa detrás
    const g = f - R12.corte, t = easeIO(g / (d - R12.corte));
    return {
      pos: mezclaV([7.5, 1.05, 6.4], [7.0, 0.8, 5.2], t), mira: mezclaV([7.0, 0.8, 2.6], [7.0, 0.6, 2.6], t), miraV: [7.0, 0.8, 2.6], fov: 44, kV: 1.15, fovV: 64,
      pico: pico(P12, mirarA(P12, G_PUERTA), POSE.reposo(f), { cara: "susto" }),
      gato: gatoE,
      particulas: [destellos(arriba(G_PUERTA, 0.5), g, 82, "#FFE9A8", 6, 0.5)],
      ...nocheCon(LUNA_N),
    };
  },
  sonidos: () => [...en(cada(0, R12.para, 6), "carrera", 0.3), ...en([R12.para], "paso", 0.4), ...en([R12.corte], "brillo", 0.35), ...en([R12.maulla], "maullido", 0.7)],
};

// ================================================================= 13. Los phantoms dieron la vuelta… y se alejaron.
// voz: «Los phantoms dieron la vuelta…» f 5–48 · «y se alejaron» f 58–76.
// Plano lateral, bajo, desde el este: el gato en primer término; los phantoms pasan por encima de la cámara y bajan a por
// Pico, el gato se eriza y bufa… y ellos dan media vuelta y se van por encima de la casa.
const R13 = { bufa: 10, vuelta: 16 };
const P13: V3 = [6.0, 0, 4.7];
/** El gato sale un paso de la puerta para plantar cara. */
const G13: V3 = [PUERTA[0] + 0.1, 0.02, PUERTA[2] + 1.6];
export const SeAlejan: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    // llegan por el sureste, se acercan a Pico… y, al oír al gato, suben y se van por encima de la casa
    const phs = [0, 1, 2].map((i) => {
      const a: V3 = [P13[0] + 9 + 2 * i, 10 + i, P13[2] + 5 - 3 * i];
      const cerca: V3 = [P13[0] - 1.2 + 0.9 * i, 3.0 + 0.3 * i, P13[2] + 0.6 - 0.9 * i];
      const lejos: V3 = [P13[0] - 40 + 6 * i, 24 + 2 * i, P13[2] + 3 + 2 * i];
      const fv = R13.vuelta + 4 * i;
      if (f < fv) return enLinea(a, cerca, easeIO(clamp(f / fv)), f + 9 * i, { ojos: 2, fuerzaAleteo: 0.4 });
      return enCurva(cerca, suma(cerca, [-3, 5, 1]), lejos, easeIO(clamp((f - fv) / 75)), f + 9 * i, { ojos: 1.6, fuerzaAleteo: 1.4 });
    });
    const cam = mezclaV([9.8, 0.5, 3.75], [9.4, 0.55, 3.7], t);
    const gk = clamp(f / 10);
    return {
      pos: cam, mira: [5.0, 1.9, 3.95], miraV: [5.2, 1.7, 3.9], fov: 60, kV: 1.1, fovV: 80,
      pico: pico(P13, mirarA(P13, [12, 3, 9]), POSE.mirarArriba(f, 0.5 + 0.3 * sube(f, 40, 20)), { cara: f > 40 ? "contento" : "susto" }),
      gato: gato(mezclaV(G_PUERTA, G13, easeIO(gk)), lerp(0, mirarA(G13, [10, 0, 6.5]), sube(f, 6, 6)), gk < 1 ? "andar" : f < R13.bufa ? "sentado" : "erizado", f + 80, { boca: f >= R13.bufa && f < R13.bufa + 26 ? 1 : 0 }),
      phantoms: phs,
      puerta: 0,
      peligro: 0.45 * (1 - sube(f, R13.vuelta, 20)),
      ...nocheCon([0.2, 0.5, 0.84]),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return <Ondas plano={plano(f)} en={arriba(G13, 0.5)} p={clamp((f - R13.bufa) / 30)} color={COLORES.acento} />;
  },
  sonidos: () => [...en([2], "aleteo", 0.4), ...en([R13.bufa], "bufido", 0.8), ...en([R13.vuelta + 2], "chillido", 0.45), ...en([R13.vuelta + 6, R13.vuelta + 22, 58], "aleteo", 0.35)],
};

// ================================================================= 14. Pico entró, se metió en la cama… y por fin durmió.
// voz: «Pico entró» f 7–24 · «se metió en la cama…» f 34–61 · «y por fin» f 69–81 · «durmió» f 84–102.
// Pico entra y cierra la puerta; dentro, se tumba en la cama, el gato se acurruca en la alfombra y se duerme.
const R14 = { cierra: 22, corte: 30, tumba: 34, duerme: 66, titular: 70 };
export const PorFinDurmio: Animacion = {
  plano: (f, d) => {
    if (f < R14.corte) {
      const k = clamp(f / 20);
      const p: V3 = k < 0.5 ? mezclaV(P13, [PUERTA[0], 0, PUERTA[2] + 1.2], easeIO(k * 2)) : mezclaV([PUERTA[0], 0, PUERTA[2] + 1.2], [PUERTA[0], 0, PUERTA[2] - 1.5], easeIO(k * 2 - 1));
      const gk = clamp((f - 4) / 18);
      const g: V3 = mezclaV(G13, [PUERTA[0] + 0.3, 0.02, PUERTA[2] - 1.0], easeIO(gk));
      return {
        pos: [9.4, 1.7, 7.6], mira: [7.0, 1.2, 2.4], fov: 44, kV: 1.25, fovV: 64,
        pico: f < 21 ? pico(p, k < 0.5 ? mirarA(P13, [PUERTA[0], 0, PUERTA[2] + 1.2]) : Math.PI, POSE.andar(f), { cara: "cansado" }) : undefined,
        gato: gk < 1 ? gato(g, Math.PI, gk > 0 ? "andar" : "sentado", f) : undefined,
        puerta: sube(f, R14.cierra, 5),
        particulas: f >= R14.cierra + 5 ? [polvo([PUERTA[0], 0.1, PUERTA[2] + 0.6], f - R14.cierra - 5, 91, 8)] : [],
        ...nocheCon(LUNA_N),
      };
    }
    const g = f - R14.corte, t = easeIO(g / (d - R14.corte));
    const tumb = lerp(0.25, 1, sube(f, R14.tumba, 18));
    const andando = f < R14.tumba + 18;
    const gPos: V3 = andando ? mezclaV([7.4, 0.02, 0.4], GATO_CAMA, easeIO(clamp(g / 22))) : GATO_CAMA;
    return {
      pos: mezclaV([8.4, 2.5, 0.4], [7.6, 2.75, -0.5], t), mira: mezclaV([5.8, 0.9, -2.0], [5.0, 0.75, -2.5], t), fov: 46, kV: 1, fovV: 72,
      pico: pico(EN_CAMA, 0, POSE.cama(f), { tumbado: tumb, cara: f >= R14.duerme ? "dormido" : "cansado", lampara: false }),
      gato: gato(gPos, lerp(mirarA([7.4, 0, 0.4], GATO_CAMA), GIRO_GATO_CAMA, sube(f, R14.tumba + 14, 8)), andando ? "andar" : "tumbado", andando ? f : f + 400),
      luces: [LUZ_CAMA],
      ...nocheCon(),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto="POR FIN" desde={R14.titular} resalta="POR FIN" />
        {f >= R14.duerme + 2 && <Zetas plano={plano(f)} en={[CAMA.x, 1.2, CAMA.cabeza]} desde={R14.duerme + 2} />}
      </>
    );
  },
  sonidos: () => [...en(cada(2, 20, 9), "paso", 0.3), ...en([R14.cierra + 3], "puerta", 0.75), ...en([R14.tumba + 6], "pop", 0.3), ...en([R14.duerme - 4], "bostezo", 0.4),
    ...en([R14.titular], "acierto", 0.35)],
};

// ================================================================= 15. Al amanecer, los phantoms que quedaban ardieron con el sol.
// voz: «Al amanecer» f 6–27 · «los phantoms que quedaban» f 31–60 · «ardieron» f 66–80 · «con el sol» f 84–97.
// Cámara rápida: la noche se hace día; el sol asoma tras las colinas, alcanza a los phantoms y arden hasta ser ceniza.
const R15 = { prenden: 60, ceniza: [80, 87], titular: 70 };
const SOBRE_CASA: V3 = [7.0, 11.5, -1.0];
const CAM15: V3 = [-7.0, 4.4, 12.0];
export const Amanecer: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const hora = claves(f, [[0, 0.97], [40, 1.255], [d, 1.285]]);
    const fuego = sube(f, R15.prenden, 14);
    const phs = ronda(SOBRE_CASA, 4.0, f + 640, { escala: 1.5 }, 0.05, 2).map((ph, i) => {
      const fc = R15.ceniza[i];
      return { ...ph, fuego: fuego * (0.85 + 0.15 * Math.sin(f * 0.9 + i)), aparece: 1 - clamp((f - fc) / 3), ojos: 1.6 - 1.2 * fuego, fuerzaAleteo: 1 + 0.8 * fuego };
    });
    const part: Emisor[] = [];
    phs.forEach((ph, i) => {
      const fc = R15.ceniza[i];
      if (f >= R15.prenden && f < fc + 1) { part.push({ ...llamas(ph.pos, f, 0.8 + 0.8 * fuego, 100 + i), radio: 0.7, alto: 1.5 }); part.push(humo(ph.pos, f, 8, 110 + i)); }
      if (f >= fc) part.push(ceniza(ph.pos, f - fc, 120 + i));
    });
    return {
      pos: mezclaV(CAM15, suma(CAM15, [1.4, 0.5, -1.0]), t), mira: [13, 9.6, -3.0], miraV: [12, 9.0, -1.0], fov: 52, kV: 1.25, fovV: 74,
      phantoms: phs,
      particulas: part,
      hora,
      niebla: [50, 170],
      destello: 0.25 * R15.ceniza.reduce((m, fc) => Math.max(m, pulso(f, fc, 7)), 0), colorDestello: COLORES.acento,
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    const c = cieloDe(pl.hora!);
    const sol = suma(pl.pos, [c.dirSol.x * 400, c.dirSol.y * 400, c.dirSol.z * 400]);
    return (
      <>
        <Rayos plano={pl} sol={sol} p={sube(f, 30, 24) * 0.9} />
        <Titular texto={"ARDEN\nCON EL SOL"} desde={R15.titular} resalta="CON EL SOL" />
      </>
    );
  },
  sonidos: () => [...en([6], "amanecer", 0.6), ...en([R15.prenden], "fuego", 0.65), ...en([R15.prenden + 6], "chillido", 0.45), ...en(R15.ceniza, "golpe", 0.3), ...en([R15.titular], "brillo", 0.3)],
};

// ================================================================= 16. Porque si pasas tres días sin dormir, aparecen.
// voz: «Porque si pasas» f 7–26 · «tres días» f 30–45 · «sin dormir» f 48–63 · «aparecen» f 73–90.
// Vista de todo el mundo en cámara rápida: pasan los días y las noches (las lunas se encienden)… y aparecen.
const R16 = { titular: 28, medianoches: [30, 42, 58], aparecen: 72 };
const HORA16: [number, number][] = [[0, 0.55], [30, 1.0], [42, 2.0], [58, 3.0], [97, 3.0]];
const horaLineal = (f: number) => {
  const k = HORA16;
  if (f <= k[0][0]) return k[0][1];
  for (let i = 1; i < k.length; i++) if (f <= k[i][0]) return lerp(k[i - 1][1], k[i][1], (f - k[i - 1][0]) / (k[i][0] - k[i - 1][0]));
  return k[k.length - 1][1];
};
export const TresDias: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const hora = horaLineal(f);
    const noche = cieloDe(hora).noche;
    const ap = sube(f, R16.aparecen, 8);
    return {
      pos: mezclaV([11.5, 15.5, 25.0], [9.5, 13.5, 22.0], t), mira: [-2.5, 1.5, -1.0], miraV: [-1.5, 3.0, 0.0], fov: 46, kV: 1.35, fovV: 70,
      pico: pico(P_CAMPO, mirarA(P_CAMPO, [11, 0, 25]) - 0.8, f < R16.aparecen ? POSE.golpear(f, ciclo(f, 0, 9), 0.3) : POSE.mirarArriba(f, sube(f, R16.aparecen, 10)),
        { mano: f < R16.aparecen ? "azada" : null, cara: f < R16.aparecen ? "cansado" : "susto", lampara: noche > 0.4 }),
      phantoms: f >= R16.aparecen ? ronda(arriba(P_CAMPO, 9), 3.8, f, { aparece: ap, ojos: 2 }) : [],
      particulas: f >= R16.aparecen ? ronda(arriba(P_CAMPO, 9), 3.8, R16.aparecen).map((ph, i) => destellos(ph.pos, f - R16.aparecen, 130 + i, COLORES.principal, 14, 1.0)) : [],
      peligro: 0.55 * ap,
      hora,
      niebla: [45, 170],
    };
  },
  Capa: () => {
    const f = useCurrentFrame();
    const llenas = R16.medianoches.reduce((n, fr) => n + clamp((f - fr) / 5), 0);
    return (
      <>
        <Titular texto="3 DÍAS SIN DORMIR" desde={R16.titular} hasta={R16.aparecen - 3} resalta="SIN DORMIR" />
        <Lunas llenas={llenas} desde={R16.titular} hasta={R16.aparecen - 3} alerta={sube(f, R16.medianoches[2] + 4, 8)} />
        <Titular texto="¡APARECEN!" desde={R16.aparecen} resalta="¡APARECEN!" color={COLORES.principal} escala={1.15} />
      </>
    );
  },
  sonidos: () => [...en(R16.medianoches, "pop", 0.45), ...en([R16.medianoches[2] + 4], "zumbido", 0.35), ...en([R16.aparecen], "susto", 0.45), ...en([R16.aparecen + 2], "chillido", 0.5),
    ...en([R16.aparecen + 6], "aleteo", 0.35)],
};

// ================================================================= 17. Dormir en una cama pone la cuenta a cero.
// voz: «Dormir en una cama» f 6–30 · «pone la cuenta» f 30–50 · «a cero» f 56–66.
// Desde lo alto de la habitación: Pico duerme; las tres lunas del contador se apagan y la cuenta vuelve a cero.
const R17 = { lunas: 26, apaga: 50, titular: 52 };
export const CuentaACero: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    return {
      pos: mezclaV([7.3, 3.35, 0.1], [6.9, 3.3, -0.6], t), mira: [5.15, 0.95, -2.3], miraV: [5.1, 0.6, -2.35], fov: 50, kV: 1, fovV: 76,
      pico: pico(EN_CAMA, 0, POSE.cama(f), { tumbado: 1, cara: "dormido", lampara: false }),
      gato: gato(GATO_CAMA, GIRO_GATO_CAMA, "tumbado", f + 520),
      luces: [LUZ_CAMA],
      ...nocheCon(),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const apagadas = [0, 1, 2].reduce((n, i) => n + clamp((f - R17.apaga - i * 4) / 4), 0);
    return (
      <>
        <Zetas plano={plano(f)} en={[CAMA.x, 1.2, CAMA.cabeza]} desde={-30} />
        <Titular texto="CUENTA A CERO" desde={R17.titular} resalta="CERO" />
        <Lunas llenas={3 - apagadas} desde={R17.lunas} alerta={1 - sube(f, R17.apaga, 8)} />
      </>
    );
  },
  sonidos: () => [...en([R17.lunas], "pop", 0.35), ...en([R17.apaga, R17.apaga + 4, R17.apaga + 8], "pop", 0.4), ...en([R17.apaga + 12], "acierto", 0.45)],
};

// ================================================================= 18. Y si los derrotas, sueltan membranas, que reparan tus élitros.
// voz: «Y si los derrotas» f 6–31 · «sueltan membranas» f 40–65 · «que reparan tus élitros» f 73–102.
// Pico, con la espada, derrota a un phantom: suelta una membrana. Corte a unos élitros: la membrana los repara.
const R18 = { g1: 13, g2: 25, muere: 27, membrana: 44, corte: 70, une: 82, etiqueta: 74 };
const P18: V3 = [-3.4, 0, 4.1];
const MEM18: V3 = [-3.3, 0.45, 5.6];
const ELI: V3 = [-3.1, 1.35, 6.0];
export const Membranas: Animacion = {
  plano: (f, d) => {
    if (f < R18.corte) {
      const t = easeIO(f / R18.corte);
      // el phantom baja dos veces; el segundo golpe lo derrota
      const muerto = f >= R18.muere;
      const ph: EstadoPhantom = f < R18.g1 + 4
        ? enLinea([-3.8, 8.0, 12.5], [-3.3, 2.0, 5.5], easeIO(clamp(f / R18.g1)), f, { ojos: 2, fuerzaAleteo: 0.4 })
        : f < R18.g2
          ? enCurva([-3.3, 2.0, 5.5], [-1.5, 4.5, 8.5], [-3.3, 2.1, 5.5], clamp((f - R18.g1 - 4) / (R18.g2 - R18.g1 - 4)), f, { ojos: 2 })
          : { ...enLinea([-3.3, 2.1, 5.5], [-3.3, 2.4, 5.7], clamp((f - R18.g2) / 6), f, { ojos: 2 }) };
      const dano = Math.max(pulso(f, R18.g1, 8), sube(f, R18.g2, 2));
      const caida = clamp((f - R18.muere) / 12);
      const mem: EstadoObjeto = { nombre: "membrana", pos: mezclaV([-3.3, 2.2, 5.6], MEM18, caida * caida), giro: f * 0.08, escala: 0.75, brillo: 0.9, aparece: clamp((f - R18.muere) / 4) };
      const cam = mezclaV([0.9, 1.75, 9.6], [-1.2, 1.35, 8.6], sube(f, R18.muere + 4, 30));
      const fase = f < R18.g1 ? clamp((f + 3) / (R18.g1 + 3)) : f < R18.g2 ? clamp((f - R18.g1 - 2) / (R18.g2 - R18.g1 - 2)) : 1;
      return {
        pos: mezclaV(cam, suma(cam, [0.1, 0, -0.2]), t), mira: mezclaV([-3.3, 1.5, 4.9], [-3.3, 0.8, 5.3], sube(f, R18.muere + 4, 30)), fov: 48, kV: 1.25, fovV: 68,
        pico: pico(P18, mirarA(P18, [-3.3, 0, 7]), muerto && f > R18.muere + 6 ? POSE.reposo(f) : POSE.golpear(f, fase, 0.1), { mano: "espada", cara: muerto ? "contento" : "normal" }),
        phantoms: muerto ? [] : [{ ...ph, dano }],
        objetos: f >= R18.muere ? [mem] : [],
        particulas: [...(f >= R18.g1 ? [golpe([-3.3, 2.0, 5.5], f - R18.g1, 141)] : []), ...(f >= R18.muere ? [puf([-3.3, 2.3, 5.6], f - R18.muere, 142)] : [])],
        destello: 0.25 * pulso(f, R18.muere, 6), colorDestello: "#FFFFFF",
        ...nocheCon(LUNA_N),
      };
    }
    // primer plano: unos élitros gastados; la membrana vuela hasta ellos y los repara
    const g = f - R18.corte, t = easeIO(g / (d - R18.corte));
    const k = clamp((f - R18.corte - 4) / (R18.une - R18.corte - 4));
    const mem: EstadoObjeto = { nombre: "membrana", pos: mezclaV(suma(ELI, [-1.4, 0.15, 0.2]), ELI, easeIO(k)), giro: 0.3 + f * 0.1, escala: 0.5, brillo: 1, aparece: 1 - clamp((f - R18.une) / 3) };
    const eli: EstadoObjeto = { nombre: "elitros", pos: ELI, giro: 0.35 * Math.sin(f / 16), escala: 0.8, brillo: 0.5 + 0.5 * sube(f, R18.une, 6) };
    return {
      pos: mezclaV(suma(ELI, [0.9, 0.3, 3.6]), suma(ELI, [0.6, 0.25, 3.1]), t), mira: suma(ELI, [0, -0.1, 0]), miraV: suma(ELI, [0, 0.0, 0]), fov: 40, kV: 1.2, fovV: 58,
      objetos: [eli, mem],
      particulas: f >= R18.une ? [destellos(ELI, f - R18.une, 150, "#E9E2FF", 18, 0.7)] : [],
      destello: 0.3 * pulso(f, R18.une, 8), colorDestello: "#D9D2FF",
      ...nocheCon(LUNA_N),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    if (f < R18.corte) {
      return <Senal plano={pl} en={arriba(MEM18, 0.15)} texto="MEMBRANA" p={clamp((f - R18.membrana) / 10)} dx={240} dy={-170} color="#E4E0F2" />;
    }
    return (
      <>
        <Senal plano={pl} en={suma(ELI, [0.2, 0.25, 0])} texto="ÉLITROS" p={clamp((f - R18.etiqueta) / 10)} dx={260} dy={-150} color="#B8B0E0" />
        <Durabilidad plano={pl} en={suma(ELI, [0, -0.62, 0])} p={clamp((f - R18.corte - 2) / 8)} valor={0.18 + 0.82 * sube(f, R18.une, 18)} />
      </>
    );
  },
  sonidos: () => [...en([2], "aleteo", 0.35), ...en([R18.g1, R18.g2], "golpe", 0.55), ...en([R18.g1 + 1], "dano", 0.3), ...en([R18.muere], "pop", 0.55), ...en([R18.muere + 12], "brillo", 0.35),
    ...en([R18.membrana], "pop", 0.35), ...en([R18.une], "acierto", 0.5), ...en([R18.une + 2], "brillo", 0.4)],
};

// ================================================================= 19. ¿Tú cuántas noches aguantas sin dormir?
// voz: f 8–57. Pico, junto a su gato delante de casa, se rasca la cabeza.
const P19: V3 = [6.0, 0, 4.6];
const G19: V3 = [7.5, 0.02, 4.1];
const CAM19: V3 = [4.6, 1.15, 9.4];
export const CuantasNoches: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const cam = mezclaV(CAM19, suma(CAM19, [0.4, 0.05, -0.9]), t);
    return {
      pos: cam, mira: [6.6, 1.55, 4.2], miraV: [6.6, 2.0, 4.2], fov: 42, kV: 1.3, fovV: 60,
      pico: pico(P19, mirarA(P19, cam), POSE.pensar(f), { cara: "normal" }),
      gato: gato(G19, mirarA(G19, cam), "sentado", f + 160),
      phantoms: ronda([2, 16, -14], 5, f + 900, { ojos: 1.4, silueta: 0.5 }),
      puerta: 1,
      ...nocheCon(LUNA_N),
    };
  },
  Capa: () => <Titular texto={"¿CUÁNTAS NOCHES\nAGUANTAS TÚ?"} desde={6} resalta="AGUANTAS TÚ?" />,
  sonidos: () => en([6], "pop", 0.4),
};

// ================================================================= 20. Dímelo en comentarios y sígueme.
// voz: «Dímelo en comentarios» f 6–32 · «y sígueme» f 35–48. Pico saluda y el gato maúlla.
export const DimeloSigueme: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const cam = mezclaV(suma(CAM19, [0.4, 0.05, -0.9]), suma(CAM19, [0.7, 0.15, -1.3]), t);
    // al aparecer el botón, la cámara baja la mirada: Pico y el gato suben en el encuadre y el botón queda debajo
    const b = sube(f, 28, 9);
    return {
      pos: cam, mira: [6.6, lerp(1.55, 0.6, b), 4.2], miraV: [6.6, lerp(2.0, 0.4, b), 4.2], fov: 42, kV: 1.3, fovV: 60,
      pico: pico(P19, mirarA(P19, cam), f < 4 ? POSE.reposo(f) : POSE.saludar(f), { cara: "contento" }),
      gato: gato(G19, mirarA(G19, cam), "sentado", f + 230, { boca: f >= 37 && f < 47 ? 1 : 0 }),
      puerta: 1,
      ...nocheCon(LUNA_N),
    };
  },
  Capa: () => (
    <>
      <Titular texto="DÍMELO" desde={3} hasta={32} resalta="DÍMELO" />
      <BotonSeguir desde={34} />
    </>
  ),
  sonidos: () => [...en([34], "brillo", 0.45), ...en([37], "maullido", 0.45)],
};

// ================================================================= 21. Y esta noche, antes de jugar, recuerda…
// voz: «Y esta noche» f 6–30 · «antes de jugar» f 33–58 · «recuerda…» f 66–81.
// La cámara se aleja de la ventana de Pico (duerme dentro), sube y mira al cielo: la luna enorme y unos ojos verdes.
// Termina en el mismo encuadre con el que empieza el vídeo: el final enlaza en bucle con «¿Sabías que…?».
const R21 = { recuerda: 64 };
export const AntesDeJugar: Animacion = {
  plano: (f, d) => {
    const t = easeIO(clamp(f / (d - 1)));
    const u = easeIO(clamp((f - 8) / (d - 9)));
    const k0 = clamp((f - d + 30) / 120);
    return {
      pos: mezclaV([5.2, 1.7, 5.4], CAM_CIELO, t), mira: mezclaV([5.0, 1.3, 1.5], MIRA_CIELO, u), fov: 50, kV: 1, fovV: 74,
      pico: pico(EN_CAMA, 0, POSE.cama(f), { tumbado: 1, cara: "dormido", lampara: false }),
      gato: gato(GATO_CAMA, GIRO_GATO_CAMA, "tumbado", f + 700),
      luces: [LUZ_CAMA],
      phantoms: f >= d - 30 ? [cruzaLuna(k0, f, { silueta: 1, ojos: 0.3 })] : [],
      puerta: 1,
      ...cieloGrande(),
      lunaTam: lerp(1.6, 3.2, t),
    };
  },
  Capa: () => (
    <>
      <Titular texto="Y ESTA NOCHE…" desde={4} hasta={R21.recuerda - 6} resalta="NOCHE…" />
      <Titular texto="RECUERDA…" desde={R21.recuerda} resalta="RECUERDA…" color={COLORES.principal} />
    </>
  ),
  sonidos: () => [...en([4], "viento", 0.4), ...en([R21.recuerda], "latido", 0.55), ...en([R21.recuerda + 10], "aleteo", 0.2)],
};

export const ANIMACIONES: Record<string, Animacion> = {
  SabiasQue, BajaDelCielo, MuchoTrabajo, PrimeraNoche, SegundaNoche, Chillido, Sombras, EranPhantoms, EnPicado, OtroYOtro,
  CorreACasa, ElGato, SeAlejan, PorFinDurmio, Amanecer, TresDias, CuentaACero, Membranas, CuantasNoches, DimeloSigueme, AntesDeJugar,
};
