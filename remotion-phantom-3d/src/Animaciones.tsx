// Una animación por escena del guion. Cada una define:
//  - plano(f, dur): qué ve la cámara en el fotograma f de la escena (mundo 3D, hora del día, Pico, los phantoms, el gato…);
//  - Capa: los textos y gráficos 2D que van encima;
//  - sonidos: efectos sincronizados.
// El nombre de cada export debe coincidir con "animacion" en data/guion.json y estar en data/animaciones.json.
// Los fotogramas clave salen de las pausas de la voz (ver NOTAS.md).
import React from "react";
import { useCurrentFrame } from "remotion";
import { Bombilla, BotonSeguir, Corazones, Etiqueta, Lunas, Ondas, Rayos, Titular, Zetas, clamp, easeIO, mezclaV } from "./componentes";
import { COLORES } from "./estilo";
import { CAMA, CASA, CIMA, PUERTA, TORRE, VENTANA_ESTE } from "./mundo/mapa";
import { cieloDe } from "./mundo/luz";
import type { Luz } from "./mundo/mapa";
import type { Emisor, EstadoGato, EstadoPhantom, EstadoPico, Plano, Pose, V3 } from "./mundo/tipos";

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

// ---------------------------------------------------------------- la hora y la luna
/** Noche cerrada (el sol, muy por debajo del horizonte). */
const NOCHE = 0.94;
/** La luna, alta hacia el noreste (se ve en los planos que miran al norte). */
const LUNA_N: V3 = [0.45, 0.55, -0.7];
/** La luna hacia el suroeste (para los contrapicados que miran al sur). */
const LUNA_S: V3 = [-0.5, 0.5, 0.7];
const nocheCon = (luna: V3 = LUNA_N) => ({ hora: NOCHE, luna });

// ---------------------------------------------------------------- partículas
const llamas = (pos: V3, f: number, k: number, semilla = 1): Emisor => ({ tipo: "llamas", pos, edad: f, n: Math.round(26 * k), radio: 0.45, alto: 1.2, fuerza: 1.2, semilla });
const humo = (pos: V3, f: number, n = 10, semilla = 2, color = "#3E3E46"): Emisor => ({ tipo: "humo", pos, edad: f, n, radio: 0.35, fuerza: 1.4, alto: 1.4, semilla, color });
const ceniza = (pos: V3, edad: number, semilla = 3): Emisor => ({ tipo: "ceniza", pos, edad, n: 46, fuerza: 1.1, semilla });
const golpe = (pos: V3, edad: number, semilla = 4): Emisor => ({ tipo: "golpe", pos, edad, n: 22, fuerza: 1, semilla });
const polvo = (pos: V3, edad: number, semilla = 5, n = 12): Emisor => ({ tipo: "polvo", pos, edad, n, radio: 0.3, fuerza: 1, semilla });
const destellos = (pos: V3, edad: number, semilla = 6, color = "#FFE9A8", n = 14, radio = 0.6): Emisor => ({ tipo: "destellos", pos, edad, n, radio, color, semilla });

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
  /** Coloca un bloque: el brazo derecho baja de golpe. p: 0..1 */
  colocar: (f: number, p: number): Pose => ({ ...POSE.reposo(f), brazoD: [1.3 - 1.0 * Math.sin(Math.PI * clamp(p)), 0.1], agacha: 0.35 * Math.sin(Math.PI * clamp(p)), cabeza: [0.35, 0] }),
  /** Bosteza: estira los brazos hacia arriba. k: 0..1 */
  bostezo: (f: number, k: number): Pose => ({ brazoD: [2.6 * k, 0.35 * k + 0.08], brazoI: [2.6 * k, 0.35 * k + 0.08], cabeza: [-0.3 * k, 0], inclina: -0.08 * k, salto: 0.03 * k * Math.sin(f / 3) }),
  /** Recibe un golpe: se echa hacia atrás con los brazos abiertos. k: 0..1 */
  golpeado: (f: number, k: number, lado = 1): Pose => ({ brazoD: [0.9 * k, 0.9 * k], brazoI: [0.9 * k, 0.9 * k], cabeza: [-0.35 * k, 0.4 * k * lado], inclina: -0.32 * k, salto: 0.1 * k }),
  /** Tiene una idea: levanta el dedo (brazo derecho arriba). */
  idea: (f: number, k: number): Pose => ({ ...POSE.reposo(f), brazoD: [2.4 * k, 0.15], cabeza: [-0.15 * k, 0.15 * k] }),
  pensar: (f: number): Pose => ({ brazoD: [2.4 + 0.12 * Math.sin(f / 2.2), 0.45], brazoI: [0.1, 0.1], cabeza: [-0.12, 0.25] }),
  saludar: (f: number): Pose => ({ brazoI: [0.3, 2.55 + 0.35 * Math.sin(f / 3.5)], brazoD: [0.45, 0.1], cabeza: [0.05, 0], salto: 0.04 * Math.abs(Math.sin(f / 7)) }),
  /** Tumbado en la cama: brazos a los lados. */
  cama: (f: number): Pose => ({ brazoD: [0.05, 0.12], brazoI: [0.05, 0.12], cabeza: [0.02 * Math.sin(f / 25), 0.1], salto: 0.015 * Math.sin(f / 20) }),
};
const pico = (pos: V3, giro: number, pose: Pose, extra: Partial<EstadoPico> = {}): EstadoPico => ({ pos, giro, pose, mano: null, lampara: true, calla: true, ...extra });
const cabezaPico = (e: EstadoPico): V3 => [e.pos[0], e.pos[1] + 2.05 + (e.pose.salto ?? 0), e.pos[2]];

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
/** Curva de Bézier cuadrática (para los picados que pasan rozando a Pico y vuelven a subir). */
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
/** Los tres phantoms que dan vueltas sobre la torre. */
const SOBRE_TORRE: V3 = [CIMA[0], CIMA[1] + 8, CIMA[2]];
const ronda = (c: V3, r: number, f: number, extra: Partial<EstadoPhantom> = {}, w = 0.045): EstadoPhantom[] =>
  [0, 1, 2].map((i) => enCirculo(arriba(c, i * 0.7 - 0.7), r + (i - 1) * 0.6, w, i * 2.09, f, extra));

// ---------------------------------------------------------------- el gato
const gato = (pos: V3, giro: number, pose: EstadoGato["pose"], t: number, extra: Partial<EstadoGato> = {}): EstadoGato => ({ pos, giro, pose, t, ...extra });

// ================================================================= lugares y planos que se repiten
/** Pico, en lo alto de la torre. */
const PT: V3 = [CIMA[0] - 0.3, CIMA[1], CIMA[2] + 0.3];
/** La esquina que le falta a la torre (Pico coloca ahí el último bloque). */
const ESQUINA: V3 = [TORRE.x1, CIMA[1], TORRE.z0];
/** Pico en la cama: los pies en el borde de los pies de la cama, la cabeza hacia la cabecera (norte). */
const EN_CAMA: V3 = [CAMA.x, CAMA.alto + 0.18, CAMA.pies + 0.55];
/** El gato, acurrucado en la alfombra junto a la cama. */
const GATO_CAMA: V3 = [6.25, 0.02, -2.35];
const GIRO_GATO_CAMA = -0.95;
/** El plano de la cama: con él empieza el vídeo y con él termina (bucle). */
const CAM_CAMA = { pos: [7.9, 2.95, -0.15] as V3, mira: [5.0, 0.7, -2.55] as V3, fov: 46, fovV: 72 };
/** Luces de dentro de casa (el farol de la mesa ya está en el mapa): una vela junto a la cama. */
const LUZ_CAMA: Luz = { pos: [6.2, 1.2, -3.1], color: [1.0, 0.7, 0.4], radio: 4.2, fuerza: 0.75, parpadeo: 0.05 };
/** Delante de la puerta de casa. */
const FUERA: V3 = [PUERTA[0] - 0.4, 0, PUERTA[2] + 2.4];
/** Corazones: encima de la cabeza de Pico. */
const sobreCabeza = (e: EstadoPico, y = 0.65): V3 => arriba(cabezaPico(e), y);

// ================================================================= 1. Duerme.
// voz: 0,00–0,58 s → f 0–17. Pico duerme en su cama con el gato a sus pies. Es el final del vídeo: así el bucle enlaza.
export const Duerme: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    return {
      pos: mezclaV(CAM_CAMA.pos, [7.6, 2.7, -0.45], t), mira: CAM_CAMA.mira, fov: CAM_CAMA.fov, kV: 1, fovV: CAM_CAMA.fovV,
      pico: pico(EN_CAMA, 0, POSE.cama(f), { tumbado: 1, cara: "dormido", lampara: false }),
      gato: gato(GATO_CAMA, GIRO_GATO_CAMA, "tumbado", f + 400),
      luces: [LUZ_CAMA],
      ...nocheCon(),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto="DUERME" desde={1} resalta="DUERME" escala={1.15} />
        <Zetas plano={plano(f)} en={[CAMA.x, 1.2, CAMA.cabeza]} desde={-20} />
      </>
    );
  },
};

// ================================================================= 2. Aunque sea una vez cada tres noches.
// voz: «Aunque sea una vez» f 6–40 · «cada tres noches» f 44–67. La casa de noche; las tres lunas se encienden una a una.
const R2 = { vez: 20, tres: 44, lunas: [50, 56, 62] };
export const CadaTresNoches: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    return {
      pos: mezclaV([0.5, 3.2, 15.5], [2.0, 4.6, 14.0], t), mira: [6.0, 4.4, -1.0], miraV: [6.5, 4.2, -1.0], fov: 46, kV: 1.45, fovV: 64,
      ...nocheCon([0.3, 0.8, -0.55]),
      niebla: [40, 140],
    };
  },
  Capa: () => {
    const f = useCurrentFrame();
    const llenas = R2.lunas.reduce((n, fr) => n + clamp((f - fr) / 6), 0);
    return (
      <>
        <Titular texto="UNA VEZ" desde={R2.vez} hasta={R2.tres - 4} resalta="VEZ" />
        <Titular texto="CADA 3 NOCHES" desde={R2.tres} resalta="3 NOCHES" />
        <Lunas llenas={llenas} desde={R2.tres + 2} />
      </>
    );
  },
  sonidos: () => [...en(R2.lunas, "pop", 0.45), ...en([R2.tres], "brillo", 0.25)],
};

// ================================================================= 3. Si no, algo mortal bajará del cielo a por ti.
// voz: «Si no,» f 5–16 · «algo» f 26–40 · «mortal» f 43–54 · «bajará del cielo» f 54–76 · «a por ti» f 78–91.
// Contrapicado al cielo: se abren unos ojos verdes, la silueta da vueltas… y baja en picado hacia la cámara.
const R3 = { ojos: 26, titular: 43, picado: 66, llega: 92 };
const CAM3: V3 = [1.5, 1.7, 9.0];
const CIELO3: V3 = [0.0, 11.5, -8.0];
export const AlgoMortal: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const ojos = sube(f, R3.ojos, 10);
    let ph: EstadoPhantom;
    if (f < R3.picado) ph = enCirculo(CIELO3, 4.2, 0.05, 1.2, f, { ojos: 0.4 + 1.3 * ojos, aparece: 1, escala: 1.5 });
    else {
      const desde = enCirculo(CIELO3, 4.2, 0.05, 1.2, R3.picado).pos;
      const k = clamp((f - R3.picado) / (R3.llega - R3.picado));
      const destino: V3 = [CAM3[0] - 0.1, CAM3[1] + 0.35, CAM3[2] - 0.9];
      ph = enLinea(desde, destino, k * k, f, { ojos: 2, fuerzaAleteo: 0.35, escala: 1.5 });
    }
    const mira = mezclaV(CIELO3, [0.3, 10.5, -6], t);
    return {
      pos: CAM3, mira: f < R3.picado ? mira : mezclaV(mira, ph.pos, sube(f, R3.picado, 12) * 0.6), fov: 56, kV: 1, fovV: 76,
      phantoms: [ph],
      peligro: 0.25 + 0.6 * sube(f, R3.titular, 30),
      destello: pulso(f, R3.llega, 8) * 0.55, colorDestello: COLORES.principal,
      negro: f >= R3.llega ? 0.35 * pulso(f, R3.llega, 6) : 0,
      ...nocheCon(LUNA_N),
    };
  },
  Capa: () => <Titular texto="ALGO MORTAL" desde={R3.titular} hasta={R3.picado + 10} resalta="MORTAL" color={COLORES.principal} />,
  sonidos: () => [...en([R3.ojos], "zumbido", 0.3), ...en([R3.ojos + 6], "chillido", 0.28), ...en([R3.titular], "latido", 0.7), ...en(cada(30, R3.picado, 21), "aleteo", 0.22),
    ...en([R3.picado + 2], "picado", 0.6), ...en([R3.llega - 4], "chillido", 0.5), ...en([R3.llega], "golpe", 0.45)],
};

// ================================================================= 4. Pico no durmió.
// voz: 6,78–7,86 s → f 9–41 · «durmió» ≈ f 28–41. Pico, con ojeras, coloca el último bloque de la capa y bosteza.
const R4 = { coloca: 6, puesto: 16, bostezo: 24 };
export const PicoNoDurmio: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const colocando = f < R4.bostezo;
    const giroP = mirarA(PT, ESQUINA);
    const k = sube(f, R4.bostezo, 8) * (1 - sube(f, d - 6, 6));
    const cam = mezclaV([-9.2, 7.2, 2.6], [-8.6, 7.6, 1.9], t);
    const giroCam = mirarA(PT, cam) + 0.35;
    return {
      pos: cam, mira: [-4.9, 9.3, -3.0], miraV: [-4.9, 9.4, -3.0], fov: 44, kV: 1.25, fovV: 62,
      pico: pico(PT, colocando ? giroP : lerp(giroP, giroCam, sube(f, R4.bostezo - 2, 9)), colocando ? POSE.colocar(f, clamp((f - R4.coloca) / (R4.puesto - R4.coloca))) : POSE.bostezo(f, k),
        { mano: f < R4.puesto - 3 ? "bloque" : null, cara: f >= R4.bostezo && k > 0.4 ? "bostezo" : "cansado" }),
      torre: TORRE.capas + sube(f, R4.puesto - 3, 5),
      particulas: f >= R4.puesto - 2 ? [polvo([ESQUINA[0], ESQUINA[1], ESQUINA[2]], f - R4.puesto + 2, 41, 10)] : [],
      ...nocheCon(LUNA_N),
    };
  },
  sonidos: () => [...en([R4.puesto - 2], "bloque", 0.6), ...en([R4.bostezo + 2], "bostezo", 0.55)],
};

// ================================================================= 5. Llevaba tres noches construyendo su torre, sin pisar la cama.
// voz: 8,20–11,53 s → f 5–105 · «sin pisar la cama» ≈ f 72–105. Cámara rápida: pasan tres días y la torre crece;
// después, la cama vacía con «CAMA» tachado.
const R5 = { corte: 70, tacha: 86 };
const horaR5 = (f: number) => 0.8 + 3 * clamp(f / (R5.corte - 2)) * (1 - 0.0001);
export const TresNochesTorre: Animacion = {
  plano: (f, d) => {
    if (f < R5.corte) {
      const torre = 2 + 6 * clamp(f / (R5.corte - 4));
      const llenas = Math.floor(torre), parcial = torre - llenas;
      const y = llenas + easeIO(clamp(parcial * 1.3));
      const t = easeIO(f / R5.corte);
      const hora = horaR5(f);
      return {
        pos: mezclaV([-17.5, 6.5, 13.5], [-16.0, 8.5, 12.0], t), mira: [-3.0, 4.6, -3.0], miraV: [-2.6, 5.6, -3.0], fov: 46, kV: 1.25, fovV: 66,
        pico: pico([PT[0], Math.min(8, y), PT[2]], mirarA(PT, ESQUINA) + 0.6 * Math.sin(f / 3), POSE.colocar(f, (f % 9) / 9), { mano: "bloque", lampara: cieloDe(hora).noche > 0.5 }),
        torre,
        hora,
        niebla: [40, 140],
      };
    }
    // la cama vacía, a oscuras: Pico no la ha pisado
    const g = f - R5.corte, dd = d - R5.corte;
    const t = easeIO(g / dd);
    return {
      pos: mezclaV([8.2, 3.0, 0.1], [7.6, 2.6, -0.4], t), mira: [5.1, 0.6, -2.5], fov: 46, kV: 1, fovV: 72,
      luces: [{ ...LUZ_CAMA, fuerza: 0.45 }],
      ...nocheCon(),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const llenas = [0.2, 0.53, 0.86].reduce((n, k) => n + clamp((f - k * (R5.corte - 2)) / 5), 0);
    return (
      <>
        <Lunas llenas={llenas} desde={2} hasta={R5.corte - 6} y={undefined} />
        <Titular texto="3 NOCHES" desde={4} hasta={R5.corte - 6} resalta="3 NOCHES" />
        {f >= R5.corte && <Etiqueta plano={plano(f)} en={[CAMA.x, 1.55, -2.5]} texto="CAMA" p={clamp((f - R5.corte - 4) / 10)} tachado={clamp((f - R5.tacha) / 10)} color={COLORES.texto} tam={84} />}
      </>
    );
  },
  sonidos: () => [...en(cada(4, R5.corte - 4, 8), "bloque", 0.28), ...en([0.2, 0.53, 0.86].map((k) => k * (R5.corte - 2)), "pop", 0.4),
    ...en([R5.corte], "viento", 0.35), ...en([R5.tacha], "dano", 0.4)],
};

// ================================================================= 6. Entonces oyó un chillido allá arriba.
// voz: «Entonces» f 6–22 · «oyó un chillido» f 30–53 (chillido ≈ f 40) · «allá arriba» f 56–72.
// Pico se queda helado en lo alto de la torre; ondas que bajan del cielo; mira hacia arriba.
const R6 = { chillido: 38, mira: 52 };
const ONDAS6: V3 = [CIMA[0] + 2.5, CIMA[1] + 10, CIMA[2] - 3];
export const UnChillido: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const susto = sube(f, R6.chillido, 5);
    const k = f >= R6.chillido && f < R6.chillido + 12 ? 0.8 * pulso(f, R6.chillido, 12) : 0;
    const arribaK = sube(f, R6.mira, 14);
    const cam: V3 = mezclaV([-8.8, 9.0, 0.8], [-8.2, 8.7, 0.3], t);
    return {
      pos: sacude(cam, f, k), mira: mezclaV([-5.0, 9.6, -2.8], [-4.6, 11.3, -3.3], arribaK), miraV: mezclaV([-5.0, 9.5, -2.8], [-4.7, 11.0, -3.2], arribaK), fov: 44, kV: 1.2, fovV: 62,
      pico: pico(PT, mirarA(PT, [-8.8, 9, 0.8]) + 0.5 * (1 - susto) + 0.3 * arribaK, f < R6.mira ? (f < R6.chillido ? POSE.colocar(f, (f % 14) / 14) : POSE.susto(f, susto)) : POSE.mirarArriba(f, arribaK),
        { cara: f >= R6.chillido ? "susto" : "cansado", mano: f < R6.chillido ? "bloque" : null }),
      peligro: 0.35 * susto,
      ...nocheCon(LUNA_N),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return <Ondas plano={plano(f)} en={ONDAS6} p={clamp((f - R6.chillido) / 36)} />;
  },
  sonidos: () => [...en([R6.chillido], "chillido", 0.75), ...en([R6.chillido + 1], "susto", 0.35), ...en([R6.mira + 4], "latido", 0.6)],
};

// ================================================================= 7. Miró al cielo: unos ojos verdes daban vueltas sobre él.
// voz: «Miró al cielo» f 6–25 · «unos ojos verdes» f 36–60 · «daban vueltas sobre él» f 62–99.
// Desde detrás de la cabeza de Pico, al cielo; después, plano cenital: tres phantoms dan vueltas sobre la torre.
const R7 = { corte: 32, titular: 40 };
export const OjosVerdes: Animacion = {
  plano: (f, d) => {
    const phs = ronda(SOBRE_TORRE, 4.6, f + 200, { ojos: 1.6 });
    if (f < R7.corte) {
      const t = easeIO(f / R7.corte);
      const cab = arriba(PT, 1.95);
      return {
        pos: suma(cab, [-0.75, 0.35 - 0.15 * t, 1.9]), mira: mezclaV(suma(cab, [0.25, 0.9, -3.5]), SOBRE_TORRE, easeIO(clamp((f - 3) / 27))), fov: 58, kV: 1, fovV: 76,
        pico: pico(PT, Math.PI + 0.3, POSE.mirarArriba(f, 1), { cara: "susto" }),
        phantoms: phs,
        peligro: 0.35,
        ...nocheCon(LUNA_N),
      };
    }
    // plano cenital que gira despacio: Pico, diminuto, en lo alto de la torre; los ojos verdes dan vueltas a su alrededor
    const g = f - R7.corte, dd = d - R7.corte;
    const a = 0.8 + 0.5 * easeIO(g / dd);
    const alto = lerp(30, 27, easeIO(g / dd));
    return {
      pos: [CIMA[0] + 7 * Math.sin(a), alto, CIMA[2] + 7 * Math.cos(a)], mira: arriba(CIMA, 2.5), fov: 50, kV: 1, fovV: 74,
      pico: pico(PT, mirarA(PT, [CIMA[0], 30, CIMA[2] + 7]), POSE.mirarArriba(f, 1), { cara: "susto" }),
      phantoms: phs,
      peligro: 0.5,
      ...nocheCon(LUNA_N),
    };
  },
  Capa: () => <Titular texto="OJOS VERDES" desde={R7.titular} resalta="VERDES" color={COLORES.principal} />,
  sonidos: () => [...en([4], "viento", 0.4), ...en(cada(10, 100, 24), "aleteo", 0.25), ...en([R7.titular], "zumbido", 0.3), ...en([70], "chillido", 0.3)],
};

// ================================================================= 8. Eran phantoms.
// voz: 18,01–18,99 s → f 5–35 · «phantoms» ≈ f 17–35. Un phantom pasa planeando junto a la cámara.
const A8: V3 = [CIMA[0] - 9, CIMA[1] + 8.5, CIMA[2] - 5], B8: V3 = [CIMA[0] + 5, CIMA[1] + 6.5, CIMA[2] + 2.5];
export const EranPhantoms: Animacion = {
  plano: (f, d) => {
    const t = f / d;
    const ph = enLinea(A8, B8, lerp(0.18, 0.62, t), f, { ojos: 1.8, alabeo: -0.15, fuerzaAleteo: 0.9 });
    const dirV: V3 = [B8[0] - A8[0], 0, B8[2] - A8[2]];
    const l = Math.hypot(dirV[0], dirV[2]);
    const lado: V3 = [-dirV[2] / l, 0, dirV[0] / l];
    return {
      pos: suma(suma(ph.pos, lado, -3.0), [dirV[0] / l * 1.6, 0.55, dirV[2] / l * 1.6]), mira: suma(ph.pos, [dirV[0] / l * 0.3, 0.75, dirV[2] / l * 0.3]), fov: 46, kV: 1.2, fovV: 60,
      phantoms: [ph, ...ronda(SOBRE_TORRE, 4.6, f + 305, { ojos: 1.4 }).slice(1)],
      peligro: 0.4,
      ...nocheCon(LUNA_N),
    };
  },
  Capa: () => <Titular texto="PHANTOMS" desde={15} resalta="PHANTOMS" color={COLORES.principal} escala={1.1} />,
  sonidos: () => [...en([2, 22], "aleteo", 0.45), ...en([15], "chillido", 0.45)],
};

// ================================================================= 9. Bajaron en picado.
// voz: 19,36–20,25 s → f 5–32. Cámara que persigue a un phantom en pleno picado hacia Pico.
const A9: V3 = [CIMA[0] + 7, CIMA[1] + 9, CIMA[2] + 6];
const B9: V3 = [CIMA[0] + 0.6, CIMA[1] + 2.2, CIMA[2] + 0.6];
export const EnPicado: Animacion = {
  plano: (f, d) => {
    const k = easeIO(clamp(f / (d + 6)));
    const ph = enLinea(A9, B9, k, f, { ojos: 2, fuerzaAleteo: 0.25 });
    const dd: V3 = [B9[0] - A9[0], B9[1] - A9[1], B9[2] - A9[2]];
    const l = Math.hypot(...dd);
    const u: V3 = [dd[0] / l, dd[1] / l, dd[2] / l];
    const otros = [0, 1].map((i) => enLinea([A9[0] - 4 + 7 * i, A9[1] + 2 - i, A9[2] - 7 + 2 * i], suma(B9, [0.5 - i, 0.6, -0.5 + i]), clamp(k * 0.75 - 0.05 * i), f + 7 * i, { ojos: 2, fuerzaAleteo: 0.25 }));
    return {
      pos: suma(suma(ph.pos, u, -2.8), [0, 1.7, 0]), mira: arriba(PT, 1.2), fov: 54, kV: 1.15, fovV: 70,
      pico: pico(PT, mirarA(PT, A9), POSE.susto(f, sube(f, 8, 6)), { cara: "susto" }),
      phantoms: [ph, ...otros],
      peligro: 0.5 + 0.3 * k,
      ...nocheCon(LUNA_N),
    };
  },
  sonidos: () => [...en([1], "picado", 0.7), ...en([10], "chillido", 0.45)],
};

// ================================================================= 10. Uno le golpeó.
// voz: 20,58–21,28 s → f 5–26 · «golpeó» ≈ f 15–26. El primer phantom atraviesa a Pico: se pone rojo y pierde un corazón.
const R10 = { golpe: 13 };
const CAM10: V3 = [CIMA[0] + 4.4, CIMA[1] + 1.9, CIMA[2] + 4.2];
export const UnoLeGolpeo: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const k = clamp(f / (R10.golpe * 2));
    const ph = enCurva([CIMA[0] + 5.5, CIMA[1] + 5.5, CIMA[2] - 4], arriba(PT, 0.4), [CIMA[0] - 6, CIMA[1] + 4.5, CIMA[2] + 2], k, f, { ojos: 2 });
    const g = sube(f, R10.golpe, 4) * (1 - sube(f, R10.golpe + 10, 10));
    return {
      pos: sacude(mezclaV(CAM10, suma(CAM10, [0.3, -0.1, -0.4]), t), f, 1.1 * pulso(f, R10.golpe, 10)), mira: arriba(PT, 1.3), fov: 46, kV: 1.2, fovV: 62,
      pico: pico(suma(PT, [-0.3 * g, 0, 0.15 * g]), mirarA(PT, [CIMA[0] + 5.5, CIMA[1] + 5.5, CIMA[2] - 4]) - 0.5, POSE.golpeado(f, g, 1), { cara: "susto", dano: pulso(f, R10.golpe, 9) }),
      phantoms: [ph, ...ronda(SOBRE_TORRE, 4.6, f + 380, { ojos: 1.5 }).slice(1)],
      particulas: f >= R10.golpe ? [golpe(arriba(PT, 1.3), f - R10.golpe, 51)] : [],
      destello: 0.35 * pulso(f, R10.golpe, 6), colorDestello: "#FF3B3B",
      peligro: 0.7,
      ...nocheCon(LUNA_N),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return <Corazones plano={pl} en={sobreCabeza(pl.pico!)} p={clamp(f / 5)} perdidos={clamp((f - R10.golpe) / 6)} />;
  },
  sonidos: () => [...en([2], "aleteo", 0.35), ...en([R10.golpe], "golpe", 0.6), ...en([R10.golpe], "dano", 0.6)],
};

// ================================================================= 11. Luego otro.
// voz: 21,53–22,12 s → f 4–22. El segundo phantom le golpea desde el otro lado: otro corazón menos.
const R11 = { golpe: 9 };
const CAM11: V3 = [CIMA[0] - 4.6, CIMA[1] + 1.7, CIMA[2] + 4.4];
export const LuegoOtro: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const k = clamp(f / (R11.golpe * 2));
    const ph = enCurva([CIMA[0] - 6, CIMA[1] + 6, CIMA[2] - 3], arriba(PT, 0.5), [CIMA[0] + 6, CIMA[1] + 5, CIMA[2] + 3], k, f, { ojos: 2 });
    const g = sube(f, R11.golpe, 4) * (1 - sube(f, R11.golpe + 9, 9));
    return {
      pos: sacude(mezclaV(CAM11, suma(CAM11, [0.3, 0, -0.3]), t), f, 1.2 * pulso(f, R11.golpe, 10)), mira: arriba(PT, 1.3), fov: 46, kV: 1.2, fovV: 62,
      pico: pico(suma(PT, [0.3 * g, 0, 0.15 * g]), mirarA(PT, [CIMA[0] - 6, CIMA[1] + 6, CIMA[2] - 3]) + 0.5, POSE.golpeado(f, g, -1), { cara: "susto", dano: pulso(f, R11.golpe, 9) }),
      phantoms: [ph, enCirculo(SOBRE_TORRE, 4.6, 0.045, 4.19, f + 420, { ojos: 1.5 })],
      particulas: f >= R11.golpe ? [golpe(arriba(PT, 1.3), f - R11.golpe, 52)] : [],
      destello: 0.35 * pulso(f, R11.golpe, 6), colorDestello: "#FF3B3B",
      peligro: 0.8,
      ...nocheCon(LUNA_N),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return <Corazones plano={pl} en={sobreCabeza(pl.pico!)} p={1} perdidos={1 + clamp((f - R11.golpe) / 6)} />;
  },
  sonidos: () => [...en([R11.golpe], "golpe", 0.6), ...en([R11.golpe], "dano", 0.6)],
};

// ================================================================= 12. Pico corrió a su casa y se escondió bajo techo.
// voz: «Pico corrió a su casa» f 6–42 · «y se escondió» f 43–56 · «bajo techo» f 57–70.
// Pico corre por el camino con los phantoms detrás, entra y la puerta se cierra; ellos pasan rozando el tejado.
const R12 = { puerta: 40, dentro: 50, cierra: 52, titular: 55 };
const X12 = -3.5;
const picoCorre = (f: number): V3 => {
  if (f < R12.puerta) return [lerp(X12, PUERTA[0], f / R12.puerta), 0, 3.85];
  const k = clamp((f - R12.puerta) / (R12.dentro - R12.puerta));
  return [PUERTA[0], 0, lerp(3.85, 0.4, k)];
};
const TEJADO: V3 = [(CASA.x0 + CASA.x1) / 2, CASA.alto + 4.6, (CASA.z0 + CASA.z1) / 2];
export const BajoTecho: Animacion = {
  plano: (f, d) => {
    const p = picoCorre(f);
    const u = sube(f, 36, 22);
    const persecucion = [0, 1, 2].map((i) => {
      // en picado detrás de Pico; al cerrarse la puerta pasan rozando el tejado y vuelven a subir
      const retraso = 7 + 6 * i;
      const base = (g: number): V3 => { const q = picoCorre(Math.max(0, g - retraso)); return [q[0] - 1.2, 2.6 + 0.7 * i + 0.4 * Math.sin(g / 6 + i), q[2] - 0.8 + 0.8 * i]; };
      const fc = R12.cierra - 4 + 3 * i;
      if (f > fc) {
        const a = base(fc);
        const c: V3 = [TEJADO[0] + 2 - 2 * i, TEJADO[1] + 4.5, TEJADO[2] + 1];
        const b: V3 = [TEJADO[0] + 3 - 3 * i, TEJADO[1] + 0.2 + 0.5 * i, TEJADO[2] - 10 - 2 * i];
        return enCurva(a, c, b, easeIO(clamp((f - fc) / 20)), f + i * 7, { ojos: 2, fuerzaAleteo: 0.9 });
      }
      const pos = base(f), sig = base(f + 3);
      return { pos, giro: Math.atan2(sig[0] - pos[0], sig[2] - pos[2] + 0.001), cabeceo: 0.25, alabeo: 0.2 * Math.sin(f / 9 + i), aleteo: f * 0.34 + i * 2, ojos: 2, fuerzaAleteo: 0.8 } as EstadoPhantom;
    });
    const camX = Math.min(p[0], PUERTA[0]);
    return {
      pos: mezclaV([camX - 1.5, 3.0, 12.0], [PUERTA[0] + 4.5, 7.5, 15.5], u), mira: mezclaV([camX + 1.2, 1.9, 2.5], [PUERTA[0] - 0.5, 5.2, -0.5], u),
      fov: 48, kV: 1.25, fovV: 66,
      pico: pico(p, f < R12.puerta ? Math.PI / 2 : Math.PI, f < R12.puerta ? POSE.huir(f, f % 30 < 12 ? -1.0 : 0) : POSE.correr(f), { cara: "susto", lampara: true }),
      phantoms: persecucion,
      puerta: sube(f, R12.cierra, 4),
      particulas: f >= R12.cierra + 3 ? [polvo([PUERTA[0], 0.1, PUERTA[2] + 0.6], f - R12.cierra - 3, 61, 10)] : [],
      peligro: 0.6 * (1 - sube(f, R12.cierra, 16)),
      ...nocheCon(LUNA_N),
    };
  },
  Capa: () => <Titular texto="BAJO TECHO" desde={R12.titular} resalta="TECHO" />,
  sonidos: () => [...en(cada(1, R12.puerta, 7), "carrera", 0.35), ...en([8, 28], "aleteo", 0.4), ...en([18], "chillido", 0.4), ...en([R12.cierra + 3], "puerta", 0.75),
    ...en([R12.cierra + 10], "aleteo", 0.35)],
};

// ================================================================= 13. Aguantó hasta el amanecer.
// voz: 24,97–26,29 s → f 5–45 · «amanecer» ≈ f 29–45. Dentro de casa: Pico vigila por la ventana; la luz pasa del azul
// de la noche al naranja del amanecer. Fuera pasa la sombra de un phantom.
const P13: V3 = [8.55, 0, -0.2];
export const HastaElAmanecer: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const hora = lerp(0.965, 1.253, easeIO(clamp((f - 4) / (d - 4))));
    const c = cieloDe(hora);
    const fuera = enLinea([VENTANA_ESTE[0] + 3.5, 2.2, -6], [VENTANA_ESTE[0] + 3.5, 2.6, 5], clamp((f - 2) / 22), f, { ojos: 1.6 });
    return {
      pos: mezclaV([9.3, 2.35, -3.15], [9.2, 2.2, -2.9], t), mira: [8.15, 1.3, 0.2], fov: 56, kV: 1, fovV: 80,
      pico: pico(P13, mirarA(P13, VENTANA_ESTE) + 0.25, { ...POSE.reposo(f), cabeza: [-0.05, 0.1 * Math.sin(f / 12)] }, { cara: "cansado", lampara: true }),
      phantoms: f < 26 ? [fuera] : [],
      luces: [LUZ_CAMA, { pos: [VENTANA_ESTE[0] - 0.7, 1.6, VENTANA_ESTE[2]], color: [1.0, 0.62, 0.35], radio: 6, fuerza: 1.2 * c.crepusculo, halo: false }],
      hora,
      luna: LUNA_N,
    };
  },
  sonidos: () => [...en([6], "aleteo", 0.3), ...en([30], "amanecer", 0.5)],
};

// ================================================================= 14. Con el primer rayo de sol, los phantoms ardieron.
// voz: «Con el primer rayo de sol» f 6–44 · «los phantoms» f 52–73 · «ardieron» f 74–91.
// Sale el sol por detrás de las colinas; sus rayos alcanzan a los phantoms, que arden hasta convertirse en ceniza.
const R14 = { rayo: 18, prenden: 50, titular: 72, ceniza: [80, 85, 90] };
const SOBRE_CASA: V3 = [TEJADO[0], TEJADO[1] + 0.8, TEJADO[2]];
const CAM14: V3 = [-7.5, 4.2, 11.0];
export const Ardieron: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const hora = lerp(0.262, 0.29, easeIO(f / d));
    const fuego = sube(f, R14.prenden, 18);
    const phs = ronda(SOBRE_CASA, 4.2, f + 500, {}, 0.05).map((ph, i) => {
      const fc = R14.ceniza[i];
      const aparece = 1 - clamp((f - fc) / 3);
      return { ...ph, fuego: fuego * (0.85 + 0.15 * Math.sin(f * 0.9 + i)), aparece, ojos: 1.6 - 1.2 * fuego, fuerzaAleteo: 1 + 0.8 * fuego };
    });
    const part: Emisor[] = [];
    phs.forEach((ph, i) => {
      const fc = R14.ceniza[i];
      if (f >= R14.prenden && f < fc + 1) { part.push({ ...llamas(ph.pos, f, 0.8 + 0.8 * fuego, 70 + i), radio: 0.7, alto: 1.5 }); part.push(humo(ph.pos, f, 8, 80 + i)); }
      if (f >= fc) part.push(ceniza(ph.pos, f - fc, 90 + i));
    });
    return {
      pos: mezclaV(CAM14, suma(CAM14, [1.2, 0.6, -0.8]), t), mira: [12, 10.9, -3.5], miraV: [12.5, 9.6, 1.5], fov: 50, kV: 1.25, fovV: 72,
      phantoms: phs,
      particulas: part,
      hora,
      niebla: [50, 170],
      destello: 0.3 * pulso(f, R14.rayo, 14) + 0.25 * R14.ceniza.reduce((m, fc) => Math.max(m, pulso(f, fc, 7)), 0), colorDestello: COLORES.acento,
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    const sol = suma(pl.pos, [cieloDe(pl.hora!).dirSol.x * 400, cieloDe(pl.hora!).dirSol.y * 400, cieloDe(pl.hora!).dirSol.z * 400]);
    return (
      <>
        <Rayos plano={pl} sol={sol} p={sube(f, R14.rayo - 8, 22) * 0.9} />
        <Titular texto="¡ARDIERON!" desde={R14.titular} resalta="¡ARDIERON!" escala={1.15} />
      </>
    );
  },
  sonidos: () => [...en([R14.rayo - 4], "amanecer", 0.65), ...en([R14.prenden], "fuego", 0.65), ...en([R14.prenden + 6], "chillido", 0.45), ...en(R14.ceniza, "golpe", 0.3), ...en([R14.titular], "brillo", 0.3)],
};

// ================================================================= 15. Si no quieres verlos, duerme.
// voz: «Si no quieres verlos» f 8–38 · «duerme» f 46–61. Los ojos verdes en el cielo… y corte a Pico, que se tumba y se duerme.
const R15 = { corte: 42, titular: 46 };
export const SiNoQuieresVerlos: Animacion = {
  plano: (f, d) => {
    if (f < R15.corte) {
      const t = easeIO(f / R15.corte);
      return {
        pos: [2.5, 1.4, 9.5], mira: mezclaV([0, 12, -4], [0.5, 14, -6], t), fov: 54, kV: 1, fovV: 74,
        phantoms: ronda([0.5, 16, -7], 4.8, f + 640, { ojos: 1.8 }),
        peligro: 0.45,
        ...nocheCon(LUNA_N),
      };
    }
    const g = f - R15.corte;
    const tumb = lerp(0.55, 1, easeIO(clamp(g / 8)));
    const t = easeIO(g / (d - R15.corte));
    return {
      pos: mezclaV([8.0, 2.8, -0.1], [7.7, 2.6, -0.4], t), mira: [5.1, 0.85, -2.5], fov: 46, kV: 1, fovV: 72,
      pico: pico(EN_CAMA, 0, POSE.cama(f), { tumbado: tumb, cara: g > 8 ? "dormido" : "cansado", lampara: false }),
      luces: [LUZ_CAMA],
      particulas: g >= 9 ? [polvo([CAMA.x, CAMA.alto, -2.4], g - 9, 71, 8)] : [],
      ...nocheCon(),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto="DUERME" desde={R15.titular} resalta="DUERME" escala={1.15} />
        {f >= R15.corte + 10 && <Zetas plano={plano(f)} en={[CAMA.x, 1.2, CAMA.cabeza]} desde={R15.corte + 10} />}
      </>
    );
  },
  sonidos: () => [...en([4, 26], "aleteo", 0.25), ...en([R15.corte + 9], "pop", 0.35), ...en([R15.titular + 2], "acierto", 0.4)],
};

// ================================================================= 16. Y si ya están ahí, un truco: ten un gato.
// voz: «Y si ya están ahí» f 5–30 · «un truco» f 38–50 · «ten un gato» f 60–73.
// Pico, fuera de casa, con los phantoms encima; se le enciende la bombilla y aparece un gato a su lado.
const R16 = { idea: 36, gato: 58 };
const P16: V3 = [FUERA[0] - 1.1, 0, FUERA[2]];
const G16: V3 = [FUERA[0] + 1.3, 0, FUERA[2] + 0.35];
const CAM16: V3 = [FUERA[0] + 0.3, 1.7, FUERA[2] + 6.6];
export const TenUnGato: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const idea = sube(f, R16.idea, 8);
    const ap = clamp((f - R16.gato) / 8);
    return {
      pos: mezclaV(CAM16, suma(CAM16, [0, -0.1, -0.9]), t),
      mira: mezclaV([FUERA[0], 7.5, FUERA[2] - 1.5], [FUERA[0], 1.45, FUERA[2]], sube(f, 14, 20)),
      miraV: mezclaV([FUERA[0], 7.5, FUERA[2] - 1.5], [FUERA[0], 1.7, FUERA[2]], sube(f, 14, 20)), fov: 50, kV: 1.25, fovV: 66,
      pico: pico(P16, mirarA(P16, CAM16) - 0.25, f < R16.idea ? POSE.mirarArriba(f, 0.7) : POSE.idea(f, idea * (1 - sube(f, R16.gato + 4, 10))),
        { cara: f < R16.idea ? "susto" : "contento" }),
      gato: ap > 0 ? gato(G16, mirarA(G16, CAM16) - 0.4, "sentado", f, { aparece: ap, boca: f > R16.gato + 6 && f < R16.gato + 16 ? 1 : 0 }) : undefined,
      phantoms: ronda(arriba(FUERA, 8), 3.6, f + 760, { ojos: 1.8 }),
      particulas: f >= R16.gato ? [destellos(arriba(G16, 0.4), f - R16.gato, 101, "#FFE9A8", 16, 0.5)] : [],
      peligro: 0.4 * (1 - sube(f, R16.gato, 12)),
      ...nocheCon(LUNA_N),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const pl = plano(f);
    return (
      <>
        {f < R16.gato + 2 && <Bombilla plano={pl} en={sobreCabeza(pl.pico!, 0.55)} p={clamp((f - R16.idea) / 6) * (1 - clamp((f - R16.gato + 2) / 4))} />}
        <Titular texto="TEN UN GATO" desde={R16.gato + 2} resalta="GATO" />
      </>
    );
  },
  sonidos: () => [...en([6], "aleteo", 0.3), ...en([R16.idea], "brillo", 0.45), ...en([R16.gato], "pop", 0.5), ...en([R16.gato + 6], "maullido", 0.7)],
};

// ================================================================= 17. Los phantoms le tienen miedo.
// voz: 34,76–36,34 s → f 5–52 · «miedo» ≈ f 41–52. Los phantoms bajan hacia Pico… ven al gato, que bufa, y huyen hacia arriba.
const R17 = { bufa: 10, huyen: 18, titular: 34 };
export const LeTienenMiedo: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const phs = [0, 1, 2].map((i) => {
      const a: V3 = [FUERA[0] - 7 + 7 * i, 10 + i, FUERA[2] - 5 + 2 * i];
      const cerca: V3 = [G16[0] - 3.4 + 2.2 * i, 3.0 + 0.4 * i, G16[2] - 1.2 + 0.4 * i];
      const lejos: V3 = [FUERA[0] - 14 + 14 * i, 9 + i, FUERA[2] - 18];
      const fh = R17.huyen + 4 * i;
      if (f < fh) return enLinea(a, cerca, easeIO(clamp(f / fh)), f + 9 * i, { ojos: 2, fuerzaAleteo: 0.4 });
      // al ver al gato dan media vuelta y se van a toda prisa, por encima del tejado
      return enCurva(cerca, suma(cerca, [0, 9, 1]), lejos, easeIO(clamp((f - fh) / 32)), f + 9 * i, { ojos: 1.4, fuerzaAleteo: 1.5 });
    });
    return {
      pos: mezclaV([FUERA[0] - 1.6, 1.5, FUERA[2] + 6.4], [FUERA[0] - 1.3, 1.4, FUERA[2] + 5.8], t), mira: [FUERA[0] + 0.5, 3.0, FUERA[2] - 1.5], miraV: [FUERA[0] + 0.4, 3.1, FUERA[2] - 1.5], fov: 54, kV: 1, fovV: 82,
      pico: pico(P16, mirarA(P16, [FUERA[0] - 1.6, 1, FUERA[2] + 6]) + 0.7, POSE.mirarArriba(f, 0.6), { cara: "contento" }),
      gato: gato(G16, mirarA(G16, [FUERA[0] - 1, 3, FUERA[2] - 3]), f < R17.bufa ? "sentado" : "erizado", f + 80, { boca: f >= R17.bufa && f < R17.bufa + 26 ? 1 : 0 }),
      phantoms: phs,
      peligro: 0.35 * (1 - sube(f, R17.huyen, 14)),
      ...nocheCon([0.66, 0.37, -0.65]),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Ondas plano={plano(f)} en={arriba(G16, 0.45)} p={clamp((f - R17.bufa) / 30)} color={COLORES.acento} />
        <Titular texto="LE TIENEN MIEDO" desde={R17.titular} resalta="MIEDO" />
      </>
    );
  },
  sonidos: () => [...en([2], "aleteo", 0.35), ...en([R17.bufa], "bufido", 0.75), ...en([R17.huyen + 2], "chillido", 0.4), ...en([R17.huyen + 6, R17.huyen + 20], "aleteo", 0.4), ...en([R17.titular], "acierto", 0.35)],
};

// ================================================================= 18. ¿Cuántas noches aguantas tú sin dormir?
// voz: 36,88–38,73 s → f 8–64. Pico, junto al gato, delante de casa, nos pregunta (se rasca la cabeza).
const CAM18: V3 = [FUERA[0] + 0.15, 1.6, FUERA[2] + 5.6];
export const CuantasNoches: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const cam = mezclaV(CAM18, suma(CAM18, [0, -0.1, -0.9]), t);
    return {
      pos: cam, mira: [FUERA[0] + 0.1, 1.45, FUERA[2] + 0.2], miraV: [FUERA[0] + 0.1, 1.9, FUERA[2] + 0.2], fov: 42, kV: 1.3, fovV: 60,
      pico: pico(P16, mirarA(P16, cam), POSE.pensar(f), { cara: "normal" }),
      gato: gato(G16, mirarA(G16, cam), "sentado", f + 160),
      phantoms: ronda([FUERA[0] - 4, 15, FUERA[2] - 16], 5, f + 900, { ojos: 1.5 }),
      ...nocheCon(LUNA_N),
    };
  },
  Capa: () => <Titular texto={"¿CUÁNTAS NOCHES\nAGUANTAS TÚ?"} desde={6} resalta="AGUANTAS TÚ?" />,
  sonidos: () => en([6], "pop", 0.4),
};

// ================================================================= 19. Dímelo en comentarios y sígueme.
// voz: 39,08–40,59 s → f 5–50 · «sígueme» ≈ f 36–50. Pico saluda y el gato maúlla.
export const DimeloYSigueme: Animacion = {
  plano: (f, d) => {
    const t = easeIO(f / d);
    const cam = mezclaV(suma(CAM18, [-0.3, 0.1, -0.5]), suma(CAM18, [0.2, 0.15, -0.8]), t);
    // al aparecer el botón, la cámara baja la mirada: Pico y el gato suben en el encuadre y el botón queda debajo
    const b = sube(f, 28, 9);
    return {
      pos: cam, mira: [FUERA[0] + 0.1, lerp(1.45, 0.5, b), FUERA[2] + 0.2], miraV: [FUERA[0] + 0.1, lerp(1.85, 0.3, b), FUERA[2] + 0.2], fov: 42, kV: 1.3, fovV: 60,
      pico: pico(P16, mirarA(P16, cam), f < 4 ? POSE.reposo(f) : POSE.saludar(f), { cara: "contento" }),
      gato: gato(G16, mirarA(G16, cam), "sentado", f + 230, { boca: f >= 36 && f < 46 ? 1 : 0 }),
      ...nocheCon(LUNA_N),
    };
  },
  Capa: () => (
    <>
      <Titular texto="DÍMELO" desde={3} hasta={33} resalta="DÍMELO" />
      <BotonSeguir desde={35} />
    </>
  ),
  sonidos: () => [...en([35], "brillo", 0.45), ...en([37], "maullido", 0.45)],
};

// ================================================================= 20. Y esta noche, hazme caso…
// voz: «Y esta noche,» f 5–27 · «hazme caso…» f 37–58. Pico se mete en la cama y el gato se acurruca en la alfombra;
// la cámara termina en el mismo encuadre con el que empieza el vídeo («Duerme»): el final enlaza en bucle.
export const HazmeCaso: Animacion = {
  plano: (f, d) => {
    const t = easeIO(clamp(f / (d - 1)));
    const tumb = lerp(0.3, 1, easeIO(clamp((f - 4) / 18)));
    const andando = f < 24;
    const gPos: V3 = andando ? mezclaV([7.6, 0.02, 0.6], GATO_CAMA, easeIO(f / 24)) : GATO_CAMA;
    return {
      pos: mezclaV([8.3, 2.2, 0.45], CAM_CAMA.pos, t), mira: mezclaV([6.4, 1.0, -1.7], CAM_CAMA.mira, t), fov: CAM_CAMA.fov, kV: 1, fovV: CAM_CAMA.fovV,
      pico: pico(EN_CAMA, 0, POSE.cama(f), { tumbado: tumb, cara: f > 18 ? "dormido" : "cansado", lampara: false }),
      gato: gato(gPos, lerp(mirarA([7.6, 0, 0.6], GATO_CAMA), GIRO_GATO_CAMA, sube(f, 20, 8)), andando ? "andar" : "tumbado", andando ? f : f + 400 - 65),
      luces: [LUZ_CAMA],
      ...nocheCon(),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto="Y ESTA NOCHE…" desde={3} hasta={32} resalta="NOCHE…" />
        <Titular texto="HAZME CASO" desde={37} hasta={58} resalta="CASO" />
        {f >= 24 && <Zetas plano={plano(f)} en={[CAMA.x, 1.2, CAMA.cabeza]} desde={24} />}
      </>
    );
  },
  sonidos: () => [...en([6], "pop", 0.3), ...en([22], "bostezo", 0.35)],
};

export const ANIMACIONES: Record<string, Animacion> = {
  Duerme, CadaTresNoches, AlgoMortal, PicoNoDurmio, TresNochesTorre, UnChillido, OjosVerdes, EranPhantoms, EnPicado, UnoLeGolpeo,
  LuegoOtro, BajoTecho, HastaElAmanecer, Ardieron, SiNoQuieresVerlos, TenUnGato, LeTienenMiedo, CuantasNoches, DimeloYSigueme, HazmeCaso,
};
