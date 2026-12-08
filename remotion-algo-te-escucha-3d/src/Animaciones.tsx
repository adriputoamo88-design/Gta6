// Una animación por escena del guion. Cada una define:
//  - plano(f, dur): qué ve la cámara en el fotograma f de la escena (mundo 3D, Pico, el Warden, ondas, partículas…);
//  - Capa: los textos y gráficos 2D que van encima;
//  - sonidos: efectos sincronizados.
// El nombre de cada export debe coincidir con "animacion" en data/guion.json y estar en data/animaciones.json.
// Los fotogramas clave salen de las pausas de la voz (ver NOTAS.md): se indican en cada escena en fotogramas locales.
import React from "react";
import { useCurrentFrame } from "remotion";
import { Aviso, BotonSeguir, Check, Estallido, Etiqueta, Medidor, Titular, clamp, easeIO, mezclaV } from "./componentes";
import { COLORES } from "./estilo";
import { ACECHO, CAE_BOLA, CHILLADORES, SALIDA_WARDEN, SENSORES, sueloBajada, type Luz } from "./mundo/mapa";
import type { Emisor, EstadoPico, EstadoWarden, Onda, Plano, Pose, PoseWarden, V3 } from "./mundo/tipos";

export type Escena = { id: string; texto: string; animacion: string };
export type CapaProps = { dur: number; escena: Escena; plano: (f: number) => Plano };
export type Efecto =
  | "chillido" | "latido" | "retumbo" | "rugido" | "paso" | "pasoSuave" | "lanzar" | "plof"
  | "acierto" | "sensor" | "bajada" | "olfateo" | "golpe" | "brillo" | "oscuridad" | "susto";
export type Sonido = { f: number; efecto: Efecto; volumen: number };
export type Animacion = { plano: (f: number, dur: number) => Plano; Capa?: React.FC<CapaProps>; sonidos?: (dur: number) => Sonido[] };

// ---------------------------------------------------------------- la cueva a oscuras
const CUEVA_LUZ = { ambiente: [0.045, 0.065, 0.1] as [number, number, number], fondo: "#02060B", niebla: [14, 56] as [number, number] };
/** Ambiente de la cueva; osc: efecto de oscuridad (la luz baja, la niebla se acerca y la pantalla late). */
const cueva = (osc = 0) => ({
  ambiente: CUEVA_LUZ.ambiente.map((v) => v * (1 - 0.5 * osc)) as [number, number, number],
  fondo: CUEVA_LUZ.fondo,
  niebla: [CUEVA_LUZ.niebla[0] - 8 * osc, CUEVA_LUZ.niebla[1] - 30 * osc] as [number, number],
  oscuridad: osc,
});

// ---------------------------------------------------------------- ayudas
const mirarA = (desde: V3, hacia: V3) => Math.atan2(hacia[0] - desde[0], hacia[2] - desde[2]);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const en = (frames: number[], efecto: Efecto, volumen: number): Sonido[] => frames.map((f) => ({ f: Math.round(f), efecto, volumen }));
const cada = (desde: number, hasta: number, paso: number) => { const r: number[] = []; for (let f = desde; f < hasta; f += paso) r.push(f); return r; };
/** Brillo de un bloque que se activa en f0: se enciende de golpe y se apaga en `dura` fotogramas. */
const enciende = (f: number, f0: number, dura = 34) => (f < f0 ? 0 : Math.max(0, 1 - Math.max(0, f - f0 - 6) / dura));
/** Pulso 0..1 que sube rápido y baja despacio, empezando en f0. */
const pulso = (f: number, f0: number, dura = 20) => (f < f0 ? 0 : Math.exp(-(f - f0) / dura) * Math.min(1, (f - f0 + 1) / 3));
const sobre = (c: V3): V3 => [c[0], c[1] + 0.5, c[2]];
/** Altura de Pico al pisar un bloque de media altura (chillador o sensor) centrado en c. */
const alturaSobre = (x: number, z: number, c: V3) => 0.5 * clamp((0.62 - Math.max(Math.abs(x - c[0]), Math.abs(z - c[2]))) / 0.12);
/** Altura de Pico en la escalera: baja un bloque al cruzar cada borde, con un pequeño salto. */
const alturaBajada = (x: number) => {
  const k = Math.round(x), fr = x - k;
  const y0 = sueloBajada(k);
  return fr > 0.15 ? lerp(y0, sueloBajada(k + 1), easeIO((fr - 0.15) / 0.35)) + 0.18 * Math.sin(Math.PI * clamp((fr - 0.15) / 0.35)) : y0;
};
/** Resplandor de un bloque de sculk al activarse (con halo). */
const resplandor = (c: V3, k: number): Luz => ({ pos: [c[0], c[1] + 1.0, c[2]] as V3, color: [0.3, 0.9, 1.0] as [number, number, number], radio: 4, fuerza: 1.1 * k });
/** Luz de relleno (sin halo) para que el Warden se lea sobre el fondo oscuro. */
const rellenoWarden = (w: V3, k = 1, lado = 1): Luz =>
  ({ pos: [w[0] - 2.4, 3.3, w[2] + 2.6 * lado], color: [0.4, 0.78, 1.0], radio: 6.5, fuerza: 0.62 * k, halo: false });
/** Chillido de un chillador: anillos que suben. */
const chillido = (c: V3, edad: number): Onda => ({ tipo: "chillido", pos: c, edad, n: 4, vida: 30 });
/** Ruido: anillos que se abren por el suelo. */
const ruidoSuelo = (pos: V3, edad: number, alcance = 3, n = 3, color?: string): Onda => ({ tipo: "suelo", pos, edad, n, alcance, vida: 30, color });
/** Un anillo pequeño en el suelo por cada pisada. */
const pisadas = (pos: V3, f: number, periodo: number, alcance = 1.8): Onda[] =>
  [0, 1, 2].map((k) => ({ tipo: "suelo", pos, edad: (f % periodo) + k * periodo, n: 1, alcance, vida: 20 }) as Onda).filter((o) => o.edad <= 20);
/** Brillo frío de la bola de nieve en vuelo: se ve en la oscuridad y alumbra el suelo al pasar. */
const luzBola = (p: V3): Luz => ({ pos: p, color: [0.75, 0.88, 1.0], radio: 2.6, fuerza: 1.0, halo: false });
/** Motas de luz azul que flotan en el aire de la cueva. */
const motas = (c: V3, semilla: number, n = 22, radio = 5): Emisor => ({ tipo: "destellos", pos: c, edad: 0, n, radio, color: "#7FE6FF", semilla });
const motasEn = (f: number, c: V3, semilla: number, n?: number, radio?: number): Emisor => ({ ...motas(c, semilla, n, radio), edad: f });

const POSE = {
  reposo: (f: number): Pose => ({ brazoD: [0.12 + Math.sin(f / 14) * 0.05, 0.08], brazoI: [-Math.sin(f / 14) * 0.06, 0.08], cabeza: [Math.sin(f / 30) * 0.05, 0] }),
  andar: (f: number, k = 1): Pose => {
    const s = Math.sin(f * 0.45) * k;
    return { piernaD: s * 0.7, piernaI: -s * 0.7, brazoI: [-s * 0.5, 0.08], brazoD: [s * 0.5, 0.08], salto: Math.abs(Math.cos(f * 0.45)) * 0.04 * k };
  },
  correr: (f: number): Pose => {
    const s = Math.sin(f * 0.7);
    return { piernaD: s * 0.95, piernaI: -s * 0.95, brazoI: [-s * 0.85, 0.12], brazoD: [s * 0.85, 0.12], inclina: 0.14, salto: Math.abs(Math.cos(f * 0.7)) * 0.08, cabeza: [-0.05, 0] };
  },
  /** Andar agachado, despacio y con los brazos un poco adelantados. */
  sigilo: (f: number, k = 1): Pose => {
    const s = Math.sin(f * 0.26) * k;
    return { agacha: 1, piernaD: s * 0.45, piernaI: -s * 0.45, brazoD: [0.45 + s * 0.15, 0.12], brazoI: [0.45 - s * 0.15, 0.12], cabeza: [0.12, 0.06 * Math.sin(f / 17)] };
  },
  /** Agachado y quieto: solo respira (k: 0..1, cuánto se ha agachado). */
  agachado: (f: number, k = 1): Pose => ({ agacha: k, brazoD: [0.35 * k + 0.1, 0.14], brazoI: [0.35 * k + 0.1, 0.14], cabeza: [0.1 * k + 0.015 * Math.sin(f / 9), 0], salto: -0.01 * Math.sin(f / 9) }),
  miraAbajo: (f: number, k: number): Pose => ({ ...POSE.reposo(f), cabeza: [0.6 * k, 0.05 * Math.sin(f / 9)], inclina: 0.06 * k }),
  /** Da un respingo: brazos arriba delante de la cara. */
  susto: (f: number, k: number): Pose => ({ brazoD: [1.25 * k + 0.1, 0.32 * k + 0.08], brazoI: [1.25 * k + 0.1, 0.32 * k + 0.08], cabeza: [-0.12 * k, 0.1 * Math.sin(f / 2.5) * k], salto: 0.1 * k * Math.max(0, Math.sin(Math.min(1, k) * Math.PI)) }),
  alrededor: (f: number, k = 1): Pose => ({ ...POSE.reposo(f), brazoD: [0.35, 0.25], brazoI: [0.35, 0.25], cabeza: [0.02, 0.75 * k * Math.sin(f / 9)] }),
  saludar: (f: number): Pose => ({ brazoI: [0.3, 2.55 + 0.35 * Math.sin(f / 3.5)], brazoD: [0.45, 0.1], cabeza: [0.05, 0], salto: 0.04 * Math.abs(Math.sin(f / 7)) }),
  /** En guardia, con el pico de diamante en alto. */
  guardia: (f: number): Pose => ({ brazoD: [2.3 + 0.08 * Math.sin(f / 6), 0.2], brazoI: [0.6, 0.25], piernaD: 0.25, piernaI: -0.3, inclina: 0.06, cabeza: [0.05, 0] }),
  /** Lanzamiento: g = 0..1 (el brazo va atrás y suelta hacia 0,55). */
  lanzar: (g: number, agacha = 0.6): Pose => {
    const a = g < 0.45 ? lerp(0.3, -1.1, easeIO(g / 0.45)) : g < 0.62 ? lerp(-1.1, 2.3, easeIO((g - 0.45) / 0.17)) : lerp(2.3, 0.5, easeIO((g - 0.62) / 0.38));
    return { agacha, brazoD: [a, 0.15], brazoI: [0.5, 0.1], cabeza: [-0.15, 0], inclina: g > 0.45 && g < 0.75 ? 0.08 : 0 };
  },
};
const pico = (pos: V3, giro: number, pose: Pose, extra: Partial<EstadoPico> = {}): EstadoPico =>
  ({ pos, giro, pose, mano: null, armadura: false, lampara: true, ...extra });

const POSE_W = {
  quieto: (f: number): PoseWarden => ({ brazoD: [0.06 * Math.sin(f / 18), 0.12], brazoI: [0.06 * Math.sin(f / 18 + 1), 0.12], cabeza: [0.06 * Math.sin(f / 22), 0.08 * Math.sin(f / 31)], inclina: 0.06, salto: 0.02 * Math.sin(f / 18) }),
  andar: (f: number, k = 1): PoseWarden => {
    const s = Math.sin(f * 0.2) * k;
    return { piernaD: s * 0.5, piernaI: -s * 0.5, brazoD: [-s * 0.4, 0.14], brazoI: [s * 0.4, 0.14], inclina: 0.14, salto: Math.abs(Math.cos(f * 0.2)) * 0.06 * k, cabeza: [0.08, 0.1 * Math.sin(f * 0.1)] };
  },
  olfatea: (f: number, k = 1): PoseWarden => ({ ...POSE_W.quieto(f), cabeza: [0.32 * k + 0.07 * Math.sin(f / 2.6), 0.3 * k * Math.sin(f / 11)], inclina: 0.06 + 0.22 * k }),
  /** Avanza despacio olfateando el suelo. */
  acecha: (f: number, k = 1): PoseWarden => ({ ...POSE_W.andar(f, 0.55 * k), cabeza: [0.38 + 0.07 * Math.sin(f / 2.6), 0.34 * Math.sin(f / 13)], inclina: 0.3 }),
};
const warden = (pos: V3, giro: number, pose: PoseWarden, extra: Partial<EstadoWarden> = {}): EstadoWarden => ({ pos, giro, pose, ...extra });
/** Altura de la cara del Warden y punto delante de ella (mirando hacia `giro`). */
const caraWarden = (w: V3, giro: number, delante = 0.45, alto = 2.68): V3 => [w[0] + Math.sin(giro) * delante, alto, w[2] + Math.cos(giro) * delante];

const OESTE = -Math.PI / 2, ESTE = Math.PI / 2;
const H = ACECHO;
/** Primer plano de la cara del Warden en el acecho: el último encuadre del vídeo y el primero (bucle). */
const CERCA_POS: V3 = [H[0] - 2.05, 2.72, H[2] + 0.22];
const CERCA_MIRA: V3 = [H[0] - 0.4, 2.66, H[2]];

// ================================================================= 1. ¿Oyes eso? Si haces ruido, estás muerto.
// voz: «¿Oyes eso?» f 0–22 · «Si haces ruido,» f 34–61 · «estás muerto.» f 68–95
const R1 = { escucha: 12, ruido: 40, siente: 46, gira: 66, ruge: 70, titular: 68 };
export const OyesEso: Animacion = {
  plano: (f, d) => {
    const gira = easeIO(clamp((f - R1.gira) / 8));
    const ruge = clamp((f - R1.ruge) / 6) * (1 - clamp((f - R1.ruge - 22) / 10));
    const siente = Math.max(0.35 * pulso(f, R1.escucha, 16), clamp((f - R1.siente) / 5));
    const acerca = easeIO(clamp((f - R1.gira) / 14));
    const t = clamp(f / R1.gira);
    // la cámara gira despacio alrededor de la cabeza y, al rugir, se acerca de golpe
    const ang = lerp(0.12, -0.25, easeIO(t));
    const r = lerp(1.75, 1.2, acerca);
    const pos: V3 = [H[0] - 0.4 - r * Math.cos(ang), lerp(2.72, 2.6, acerca), H[2] + r * Math.sin(ang)];
    return {
      pos, mira: CERCA_MIRA, fov: 42, kV: 1.15, fovV: 58,
      warden: warden(H, OESTE, { ...POSE_W.olfatea(f, 0.25 * (1 - gira)), cabeza: [0.12 * (1 - gira) - 0.1 * gira, 0.22 * Math.sin(f / 14) * (1 - gira)] }, { siente, ruge, latido: f }),
      luces: [rellenoWarden(H, 0.9)],
      ondas: f >= R1.ruido ? [ruidoSuelo([H[0] - 3.5, 0, H[2] + 2.5], f - R1.ruido, 4.5, 2)] : [],
      particulas: [motasEn(f, [H[0] - 1, 2.2, 0], 1, 16, 3)],
      temblor: f >= R1.ruge ? 0.05 * Math.max(0, 1 - (f - R1.ruge) / 18) : 0,
      destello: f >= R1.ruge ? 0.35 * Math.max(0, 1 - (f - R1.ruge) / 8) : 0, colorDestello: COLORES.acento,
      ...cueva(0.35), oscuridad: 0.35 + 0.3 * (1 - clamp(f / 20)),
    };
  },
  Capa: () => (
    <>
      <Titular texto="¿OYES ESO?" desde={0} hasta={26} />
      <Titular texto={"ESTÁS\nMUERTO"} desde={R1.titular} resalta="MUERTO" escala={1.25} tiembla={0.6} />
    </>
  ),
  sonidos: () => [...en([0, 26], "latido", 0.6), ...en([R1.ruido], "pasoSuave", 0.5), ...en([R1.siente], "sensor", 0.4), ...en([R1.ruge - 3], "susto", 0.55), ...en([R1.ruge], "rugido", 0.45)],
};

// ================================================================= 2. Porque aquí abajo hay un monstruo sin ojos… que te encuentra igual.
// voz: «Porque aquí abajo hay un monstruo» f 6–62 · «sin ojos…» f 62–82 · «que te encuentra igual» f 91–129
const R2 = { corte: 58, titular: 60, gira: 94, paso: 112 };
export const MonstruoSinOjos: Animacion = {
  plano: (f, d) => {
    if (f < R2.corte) {
      // grúa hacia atrás: el monstruo, enorme y quieto, en una cueva inmensa llena de sculk
      const t = easeIO(clamp(f / R2.corte));
      return {
        pos: mezclaV([H[0] - 2.6, 2.9, H[2] + 1.4], [H[0] - 8.2, 4.4, H[2] + 5.6], t),
        mira: mezclaV(CERCA_MIRA, [H[0] + 1.5, 1.6, H[2] - 0.5], t), fov: 50, kV: 1.0, fovV: 74,
        warden: warden(H, OESTE, POSE_W.olfatea(f + 101, 0.2), { latido: f + 101, siente: 0.25 }),
        luces: [rellenoWarden(H, 0.9)],
        particulas: [motasEn(f, [H[0] - 3, 2.5, 2], 2, 30, 6)],
        ...cueva(),
      };
    }
    // primer plano de la cara sin ojos; luego gira la cabeza hacia la cámara y da un paso
    const g = f - R2.corte;
    const gira = easeIO(clamp((f - R2.gira) / 10));
    const avanza = easeIO(clamp((f - R2.paso) / 14));
    const w: V3 = [H[0] - 0.7 * avanza, 0, H[2]];
    const ang = lerp(0.85, 0.55, clamp(g / 40)) - 0.5 * gira;
    const r = 2.3 + 0.5 * avanza;
    const centro: V3 = [w[0] - 0.4, 2.62, w[2]];
    return {
      pos: [centro[0] - r * Math.cos(ang), 2.75, centro[2] + r * Math.sin(ang)], mira: centro, fov: 44, kV: 1.15, fovV: 60,
      warden: warden(w, OESTE, f >= R2.paso ? POSE_W.andar(f - R2.paso, 0.7) : { ...POSE_W.quieto(f), cabeza: [0.08, 0.35 * (1 - gira) - 0.05] },
        { latido: f + 101, siente: Math.max(0.3, clamp((f - R2.gira) / 5)) }),
      luces: [rellenoWarden(w, 0.95)],
      particulas: [motasEn(f, [w[0] - 1.5, 2.4, 1], 3, 14, 3)],
      temblor: f >= R2.paso + 10 ? 0.03 * Math.max(0, 1 - (f - R2.paso - 10) / 10) : 0,
      ...cueva(),
    };
  },
  Capa: () => <Titular texto="SIN OJOS" desde={R2.titular} hasta={R2.gira - 4} resalta="SIN OJOS" color={COLORES.principal} />,
  sonidos: () => [...en([2], "retumbo", 0.25), ...en([R2.corte], "golpe", 0.3), ...en([R2.gira], "sensor", 0.45), ...en([R2.paso + 10], "paso", 0.55), ...en([R2.paso + 10], "golpe", 0.22)],
};

// ================================================================= 3. Pico bajó a la oscuridad profunda.
// voz: f 8–60 («oscuridad profunda» ≈ f 32–60). Pico baja la escalera de minero hacia el resplandor azul.
const X3 = [-35.2, -29.3];
const x3 = (f: number, d: number) => lerp(X3[0], X3[1], f / d);
export const PicoBaja: Animacion = {
  plano: (f, d) => {
    const x = x3(f, d), y = alturaBajada(x);
    const yc = sueloBajada(Math.round(x - 3.3)) + 1.9;
    return {
      pos: [x - 3.3, Math.max(yc, y + 4.0), 0.45], mira: [x + 2.6, y + 0.4, 0], fov: 54, kV: 1.0, fovV: 72,
      pico: pico([x, y, 0], ESTE, POSE.andar(f, 0.9)),
      // más abajo, más frío: la luz cálida de las antorchas se queda atrás
      ambiente: [0.05, 0.065, 0.095],
      fondo: "#02060B", niebla: [10, 40],
      particulas: [motasEn(f, [-25, 1.5, 0], 4, 18, 3)],
    };
  },
  sonidos: (d) => [...en([0], "bajada", 0.45), ...en(cada(4, d, 11), "paso", 0.3)],
};

// ================================================================= 4. Todo era sculk, azul y silencioso.
// voz: «Todo era sculk,» f 5–36 · «azul» f 42–57 · «y silencioso.» f 63–87
const R4 = { llega: 30, azul: 44 };
const P4: V3 = [-24.2, 0, 0.2];
export const TodoSculk: Animacion = {
  plano: (f, d) => {
    const x = lerp(-27.6, P4[0], easeIO(clamp(f / R4.llega)));
    const y = alturaBajada(x);
    const t = easeIO(clamp(f / d));
    // una ola de luz azul recorre el sculk del suelo
    const ola = f >= R4.azul ? [ruidoSuelo([-20, 0, 0], (f - R4.azul) * 0.55, 20, 1, COLORES.principal)] : [];
    return {
      pos: mezclaV([-28.3, 3.5, 0.3], [-25.6, 4.0, 2.6], t), mira: mezclaV([-23, 1.4, 0], [-8, 0.4, -1.2], t), fov: 56, kV: 1.0, fovV: 76,
      pico: pico([x, y, P4[2]], ESTE, f < R4.llega ? POSE.andar(f, 0.8) : POSE.alrededor(f, 0.5)),
      ondas: ola,
      particulas: [motasEn(f, [-16, 2, 0], 5, 40, 9), motasEn(f, [-6, 2, -2], 6, 30, 8)],
      activos: { s1: 0.45 * pulso(f, R4.azul + 4, 18), s7: 0.45 * pulso(f, R4.azul + 6, 18), s2: 0.45 * pulso(f, R4.azul + 14, 18), s3: 0.4 * pulso(f, R4.azul + 20, 18) },
      ...cueva(),
    };
  },
  sonidos: () => [...en(cada(2, R4.llega, 11), "paso", 0.28), ...en([R4.azul], "sensor", 0.3)],
};

// ================================================================= 5. Pisó un bloque raro… y sonó un chillido.
// voz: «Pisó un bloque raro…» f 6–35 («Pisó» f 6–13) · «y sonó un chillido.» f 47–78
const C1 = CHILLADORES.c1;
const R5 = { pisa: 11, corte: 44, chilla: 49 };
const x5 = (f: number) => (f <= R5.pisa ? lerp(C1[0] - 1.7, C1[0], easeIO(f / R5.pisa) * 0.4 + (f / R5.pisa) * 0.6) : C1[0]);
export const PisaBloqueRaro: Animacion = {
  plano: (f, d) => {
    if (f < R5.corte) {
      // a ras de suelo: la bota pisa el chillador y Pico mira hacia abajo, extrañado
      const x = x5(f);
      const mira = easeIO(clamp((f - R5.pisa - 4) / 10));
      return {
        pos: [C1[0] + 2.7, 0.85, C1[2] + 2.5], mira: [C1[0] - 0.2, 1.2, C1[2]], fov: 54, kV: 1.2, fovV: 66,
        pico: pico([x, alturaSobre(x, 0, C1), 0], ESTE, f < R5.pisa ? POSE.andar(f, 0.8) : POSE.miraAbajo(f, mira)),
        activos: { c1: 0.3 * enciende(f, R5.pisa, 16) },
        ondas: f >= R5.pisa ? [ruidoSuelo(sobre(C1), f - R5.pisa, 1.4, 1)] : [],
        ...cueva(),
      };
    }
    // plano medio: el chillido sube en anillos azules
    const susto = Math.sin(Math.PI * clamp((f - R5.chilla) / 20));
    const atras = easeIO(clamp((f - R5.chilla - 2) / 12));
    const x = lerp(C1[0], C1[0] - 0.65, atras);
    return {
      pos: [C1[0] + 2.6, 1.45, C1[2] + 3.4], mira: [C1[0] - 0.25, 1.25, C1[2]], fov: 50, kV: 1.25, fovV: 64,
      pico: pico([x, alturaSobre(x, 0, C1), 0], ESTE, f < R5.chilla ? POSE.miraAbajo(f, 1) : POSE.susto(f, Math.max(susto, 0.45)), { susto: f >= R5.chilla }),
      activos: { c1: enciende(f, R5.chilla, 40) },
      luces: [resplandor(C1, enciende(f, R5.chilla, 40))],
      ondas: f >= R5.chilla ? [chillido(C1, f - R5.chilla), chillido(C1, f - R5.chilla - 26)] : [],
      temblor: 0.03 * Math.max(0, 1 - Math.abs(f - R5.chilla - 3) / 8),
      ...cueva(0.2 * clamp((f - R5.chilla) / 20)),
    };
  },
  Capa: () => <Aviso n={useCurrentFrame() >= R5.chilla + 1 ? 1 : 0} desde={R5.chilla - 3} ultimo={R5.chilla + 1} />,
  sonidos: () => [...en([2], "paso", 0.3), ...en([R5.pisa], "paso", 0.5), ...en([R5.pisa + 1], "sensor", 0.22), ...en([R5.chilla - 1], "chillido", 0.7)],
};

// ================================================================= 6. La oscuridad le tapó la vista.
// voz: f 6–50. La pantalla se cierra y late; la lámpara del casco parpadea.
const P6: V3 = [C1[0] - 0.65, 0, 0];
export const OscuridadVista: Animacion = {
  plano: (f, d) => {
    const osc = easeIO(clamp((f - 2) / 22));
    const t = easeIO(clamp(f / d));
    const parpadea = f > 10 && f < 34 && (f % 9 < 2 || f % 13 === 5);
    return {
      pos: mezclaV([P6[0] + 2.0, 1.85, 1.15], [P6[0] + 1.55, 1.8, 0.85], t), mira: [P6[0], 1.62, 0], fov: 46, kV: 1.2, fovV: 60,
      pico: pico(P6, mirarA(P6, [P6[0] + 2, 0, 1.2]), POSE.alrededor(f + 20, 0.8), { susto: true, lampara: !parpadea }),
      particulas: [motasEn(f, [P6[0] + 1, 1.8, 0.5], 7, 10, 2)],
      ...cueva(0.25 + 0.75 * osc),
    };
  },
  sonidos: () => [...en([1], "oscuridad", 0.6), ...en([22, 48], "latido", 0.5)],
};

// ================================================================= 7. Siguió andando. Otro chillido.
// voz: «Siguió andando.» f 5–28 · «Otro chillido.» f 39–63
const C2 = CHILLADORES.c2;
const R7 = { pisa: 38 };
const pos7 = (f: number): V3 => {
  const t = clamp(f / R7.pisa);
  return [lerp(C2[0] - 3.6, C2[0], t), 0, lerp(0.2, C2[2], easeIO(clamp((t - 0.4) / 0.6)))];
};
export const OtroChillido: Animacion = {
  plano: (f, d) => {
    const p = pos7(f);
    const susto = Math.sin(Math.PI * clamp((f - R7.pisa) / 18));
    const t = easeIO(clamp(f / d));
    return {
      pos: [lerp(C2[0] - 2.0, C2[0] - 0.4, t), 1.7, 5.6], mira: [lerp(C2[0] - 2.2, C2[0] - 0.4, t), 1.15, 0.6], fov: 50, kV: 1.25, fovV: 66,
      pico: pico([p[0], alturaSobre(p[0], p[2], C2), p[2]], ESTE, f < R7.pisa ? POSE.andar(f, 0.7) : POSE.susto(f, Math.max(susto, 0.4)), { susto: true }),
      activos: { c2: enciende(f, R7.pisa + 1, 36) },
      luces: [resplandor(C2, enciende(f, R7.pisa + 1, 36))],
      ondas: [...(f < R7.pisa ? pisadas(p, f, 11, 1.2) : []), ...(f >= R7.pisa + 1 ? [chillido(C2, f - R7.pisa - 1)] : [])],
      temblor: 0.03 * Math.max(0, 1 - Math.abs(f - R7.pisa - 3) / 7),
      ...cueva(0.8),
    };
  },
  Capa: () => <Aviso n={useCurrentFrame() >= R7.pisa + 2 ? 2 : 1} desde={R7.pisa - 6} ultimo={R7.pisa + 2} />,
  sonidos: () => [...en(cada(3, R7.pisa, 11), "paso", 0.28), ...en([R7.pisa], "chillido", 0.72)],
};

// ================================================================= 8. Y otro.
// voz: f 4–19. Corte rápido al tercer chillador, con la cámara inclinada.
const C3 = CHILLADORES.c3;
export const YOtro: Animacion = {
  plano: (f, d) => {
    const t = easeIO(clamp(f / d));
    const x = lerp(C3[0] - 0.75, C3[0] + 0.1, clamp(f / 6));
    return {
      pos: mezclaV([C3[0] + 2.9, 1.2, C3[2] + 3.5], [C3[0] + 2.6, 1.2, C3[2] + 3.1], t), mira: [C3[0] - 0.2, 1.3, C3[2]], fov: 52, kV: 1.2, fovV: 66, alabeo: 0.13,
      pico: pico([x, alturaSobre(x, C3[2], C3), C3[2]], ESTE, f < 3 ? POSE.andar(f, 0.7) : POSE.susto(f, 0.6), { susto: true }),
      activos: { c3: enciende(f, 2, 30) },
      luces: [resplandor(C3, enciende(f, 2, 30))],
      ondas: f >= 2 ? [chillido(C3, f - 2)] : [],
      temblor: 0.035 * Math.max(0, 1 - Math.abs(f - 4) / 6),
      ...cueva(0.85),
    };
  },
  Capa: () => <Aviso n={useCurrentFrame() >= 3 ? 3 : 2} desde={-100} ultimo={3} />,
  sonidos: () => en([1], "chillido", 0.75),
};

// ================================================================= 9. Al cuarto, el suelo empezó a temblar.
// voz: «Al cuarto,» f 5–21 · «el suelo empezó a temblar.» f 21–65
const C4 = CHILLADORES.c4;
const W = SALIDA_WARDEN;
const R9 = { pisa: 3, tiembla: 24 };
const P9x = C4[0] - 0.8;
export const SueloTiembla: Animacion = {
  plano: (f, d) => {
    const atras = easeIO(clamp((f - R9.pisa - 2) / 14));
    const x = lerp(C4[0], P9x, atras);
    const tiembla = f >= R9.tiembla ? 0.035 + 0.035 * Math.sin(f * 1.9) * clamp((f - R9.tiembla) / 20) : 0;
    const t = easeIO(clamp(f / d));
    const susto = Math.sin(Math.PI * clamp((f - R9.pisa) / 20));
    const particulas: Emisor[] = [];
    if (f >= R9.tiembla) {
      // cae polvo del techo y el suelo se agrieta donde va a salir algo
      for (let k = 0; k < 3; k++) particulas.push({ tipo: "fragmentos", pos: [W[0] - 1 + k * 1.2, 0.05, W[2] + (k - 1) * 0.5], edad: (f - R9.tiembla + k * 7) % 22, n: 7, color: "#123742", semilla: 30 + k + Math.floor((f - R9.tiembla + k * 7) / 22), fuerza: 0.55 });
      particulas.push({ tipo: "gotas", pos: [3, 6.5, -0.5], edad: f, n: 10, radio: 6, color: "#555560" });
    }
    return {
      pos: mezclaV([C4[0] - 2.0, 1.5, 4.4], [C4[0] - 2.4, 1.4, 4.9], t), mira: mezclaV([C4[0] - 0.2, 1.05, 0], [C4[0] + 1.6, 1.0, 0.3], easeIO(clamp((f - R9.tiembla) / 20))), miraV: [C4[0] - 0.5, 1.1, 0], fov: 54, kV: 1.3, fovV: 68,
      temblor: tiembla + 0.04 * Math.max(0, 1 - Math.abs(f - R9.pisa - 3) / 7),
      pico: pico([x, alturaSobre(x, 0, C4), 0], ESTE, f < R9.pisa ? POSE.andar(f, 0.7) : POSE.susto(f, Math.max(susto, 0.5 + 0.1 * Math.sin(f / 3))), { susto: f >= R9.pisa }),
      activos: { c4: enciende(f, R9.pisa, 40) },
      luces: [{ ...resplandor(C4, enciende(f, R9.pisa, 40)), color: [1.0, 0.62, 0.15] as [number, number, number] }],
      ondas: f >= R9.pisa ? [{ ...chillido(C4, f - R9.pisa), color: COLORES.acento }, { ...chillido(C4, f - R9.pisa - 24), color: COLORES.acento }] : [],
      particulas,
      destello: f >= R9.pisa ? 0.3 * Math.max(0, 1 - (f - R9.pisa) / 8) : 0, colorDestello: COLORES.acento,
      peligro: 0.6 * clamp((f - R9.tiembla) / 20),
      ...cueva(0.85),
    };
  },
  Capa: () => <Aviso n={useCurrentFrame() >= R9.pisa + 1 ? 4 : 3} desde={-100} ultimo={R9.pisa + 1} hasta={62} />,
  sonidos: () => [...en([R9.pisa - 1], "chillido", 0.8), ...en([R9.tiembla], "retumbo", 0.6)],
};

// ================================================================= 10. Algo salió de la tierra: el Warden.
// voz: «Algo salió de la tierra:» f 4–46 · «el Warden.» f 56–79
const R10 = { sale: [6, 46], ruge: 54, titular: 56 };
const P10: V3 = [P9x, 0, 0];
export const SaleElWarden: Animacion = {
  plano: (f, d) => {
    const sale = easeIO(clamp((f - R10.sale[0]) / (R10.sale[1] - R10.sale[0])));
    const tiembla = f < R10.sale[1] ? 0.05 + 0.04 * Math.sin(f * 1.7) : 0;
    const t = easeIO(clamp(f / d));
    const ruge = clamp((f - R10.ruge) / 6);
    const particulas: Emisor[] = [];
    if (f < R10.sale[1] + 20) particulas.push(
      { tipo: "fragmentos", pos: [W[0], 0.1, W[2]], edad: f % 18, n: 16, color: "#0F2A34", semilla: 90 + Math.floor(f / 18), fuerza: 1.1 },
      { tipo: "humo", pos: [W[0], 0.2, W[2]], edad: f, n: 12, radio: 0.9, semilla: 95 });
    particulas.push(motasEn(f, [W[0] - 2, 2.5, 0], 8, 16, 4));
    const corte = f >= R10.ruge - 2;
    const t2 = easeIO(clamp((f - R10.ruge + 2) / (d - R10.ruge + 2)));
    return {
      ...(corte
        ? { pos: mezclaV([W[0] - 5.6, 1.5, 2.8], [W[0] - 4.9, 1.6, 2.5], t2), mira: [W[0] - 0.3, 2.15, W[2]] as V3, fov: 50, kV: 1.2, fovV: 66 }
        : {
          pos: mezclaV([P10[0] - 2.4, 0.95, 2.4], [P10[0] - 1.6, 1.05, 2.0], t), mira: mezclaV([W[0] - 1.5, 1.2, W[2]], [W[0], 2.3, W[2]], easeIO(clamp((f - 10) / 40))),
          miraV: mezclaV([W[0] - 2.6, 1.3, W[2]], [W[0] - 1.6, 2.2, W[2]], easeIO(clamp((f - 10) / 40))), fov: 52, kV: 1.2, fovV: 72,
        }),
      temblor: tiembla + (f >= R10.ruge ? 0.06 * Math.max(0, 1 - (f - R10.ruge) / 18) : 0),
      pico: pico(P10, ESTE, POSE.susto(f, 0.55 + 0.1 * Math.sin(f / 4)), { susto: true }),
      warden: f >= R10.sale[0] - 2 ? warden(W, OESTE, POSE_W.quieto(f), { sale, ruge: ruge * (1 - clamp((f - R10.ruge - 20) / 8)), latido: f, siente: sale * 0.4 }) : undefined,
      luces: [rellenoWarden(W, sale)],
      particulas,
      destello: f >= R10.ruge ? 0.28 * Math.max(0, 1 - (f - R10.ruge) / 9) : 0, colorDestello: COLORES.principal,
      peligro: 0.7,
      ...cueva(0.6),
    };
  },
  Capa: () => <Titular texto="EL WARDEN" desde={R10.titular} resalta="WARDEN" escala={1.25} />,
  sonidos: () => [...en([3], "retumbo", 0.6), ...en([R10.sale[0] + 20], "retumbo", 0.35), ...en([R10.ruge], "rugido", 0.65)],
};

// ================================================================= 11. Ciego. Enorme. Y buscándolo.
// voz: «Ciego.» f 4–23 · «Enorme.» f 27–48 · «Y buscándolo.» f 56–81. Tres cortes, una palabra en cada uno.
const R11 = { enorme: 26, busca: 54 };
export const CiegoEnorme: Animacion = {
  plano: (f, d) => {
    const base = { luces: [rellenoWarden(W)], particulas: [motasEn(f, [W[0] - 2, 2.4, 0.5], 9, 14, 4)], peligro: 0.6, ...cueva(0.55) };
    if (f < R11.enorme) {
      // CIEGO: la cara sin ojos, de muy cerca
      const t = easeIO(clamp(f / R11.enorme));
      return {
        ...base,
        pos: [W[0] - 1.95 + 0.3 * t, 2.72, W[2] + 0.35], mira: [W[0] - 0.3, 2.66, W[2]], fov: 40, kV: 1.15, fovV: 56,
        warden: warden(W, OESTE, { ...POSE_W.quieto(f), cabeza: [0.05, 0.05 * Math.sin(f / 6)] }, { latido: f, siente: 0.3 }),
      };
    }
    if (f < R11.busca) {
      // ENORME: contrapicado desde detrás de Pico, que se ve pequeñito
      const t = easeIO(clamp((f - R11.enorme) / (R11.busca - R11.enorme)));
      return {
        ...base,
        pos: [P10[0] - 1.6 - 0.4 * t, 0.42, 1.6], mira: [W[0] - 1, 2.35 + 0.2 * t, W[2]], miraV: [W[0] - 3.4, 1.9, W[2]], fov: 56, kV: 1.05, fovV: 80,
        pico: pico(P10, ESTE, POSE.susto(f, 0.45), { susto: true }),
        warden: warden(W, OESTE, POSE_W.quieto(f), { latido: f, siente: 0.3 }),
      };
    }
    // Y BUSCÁNDOLO: la cabeza barre a los lados y los tentáculos se encienden
    const t = easeIO(clamp((f - R11.busca) / (d - R11.busca)));
    const siente = 0.55 + 0.45 * Math.abs(Math.sin((f - R11.busca) / 6));
    return {
      ...base,
      pos: mezclaV([W[0] - 2.9, 2.55, W[2] + 2.9], [W[0] - 2.6, 2.6, W[2] + 2.4], t), mira: [W[0] - 0.2, 2.55, W[2]], fov: 46, kV: 1.15, fovV: 62,
      warden: warden(W, OESTE, POSE_W.olfatea(f, 0.9), { latido: f, siente }),
    };
  },
  Capa: () => (
    <>
      <Titular texto="CIEGO" desde={3} hasta={R11.enorme - 3} resalta="CIEGO" color={COLORES.principal} />
      <Titular texto="ENORME" desde={R11.enorme + 1} hasta={R11.busca - 3} resalta="ENORME" escala={1.3} />
      <Titular texto="BUSCÁNDOLO" desde={R11.busca + 2} resalta="BUSCÁNDOLO" />
    </>
  ),
  sonidos: () => [...en([2, R11.enorme], "golpe", 0.3), ...en([R11.busca], "sensor", 0.45), ...en([R11.busca + 6, R11.busca + 24], "olfateo", 0.5)],
};

// ================================================================= 12. Pico se agachó y no se movió.
// voz: f 6–55 («se agachó» ≈ f 15–27 · «no se movió» ≈ f 36–55)
const R12 = { agacha: [12, 24], calla: [24, 40] };
const WC: V3 = [W[0] - 0.6, 0, W[2]];
export const SeAgacha: Animacion = {
  plano: (f, d) => {
    const k = easeIO(clamp((f - R12.agacha[0]) / (R12.agacha[1] - R12.agacha[0])));
    const t = easeIO(clamp(f / d));
    return {
      pos: mezclaV([P10[0] - 2.5, 1.25, 3.7], [P10[0] - 1.9, 1.1, 3.1], t), mira: [P10[0] + 1.6, 1.15, 0.2], miraV: [P10[0] + 1.0, 1.3, 0.2], fov: 50, kV: 1.2, fovV: 66,
      pico: pico(P10, ESTE, f < R12.agacha[0] ? POSE.susto(f, 0.4) : POSE.agachado(f, k), { susto: true }),
      warden: warden(WC, OESTE, POSE_W.olfatea(f, 0.6), { latido: f, siente: 0.4 }),
      luces: [rellenoWarden(WC, 0.8)],
      particulas: [motasEn(f, [P10[0] + 1, 1.5, 0.5], 10, 12, 3)],
      peligro: 0.55,
      ...cueva(0.5),
    };
  },
  Capa: () => {
    const nivel = (f: number) => 0.55 * (1 - easeIO(clamp((f - R12.calla[0]) / (R12.calla[1] - R12.calla[0]))));
    return <Medidor nivel={nivel} desde={4} />;
  },
  sonidos: () => [...en([R12.agacha[0]], "pasoSuave", 0.4), ...en([10, 36], "latido", 0.55)],
};

// ================================================================= 13. El Warden olfateaba, cada vez más cerca.
// voz: «El Warden olfateaba,» f 5–38 · «cada vez más cerca.» f 45–81
const R13 = { avanza: [8, 82], distancia: 44 };
const xW13 = (f: number) => lerp(WC[0], P10[0] + 2.4, easeIO(clamp((f - R13.avanza[0]) / (R13.avanza[1] - R13.avanza[0]))));
export const Olfatea: Animacion = {
  plano: (f, d) => {
    const w: V3 = [xW13(f), 0, 0.45];
    const t = easeIO(clamp(f / d));
    return {
      pos: mezclaV([P10[0] - 2.7, 1.65, -2.3], [P10[0] - 2.3, 1.55, -1.95], t), mira: [w[0] - 0.5, 1.6, 0.4], miraV: [w[0] - 1.1, 1.5, 0.3], fov: 50, kV: 1.1, fovV: 70,
      pico: pico(P10, ESTE, POSE.agachado(f, 1), { susto: true, calla: true }),
      warden: warden(w, OESTE, POSE_W.acecha(f), { latido: f, siente: 0.5 + 0.5 * Math.abs(Math.sin(f / 9)) }),
      luces: [rellenoWarden(w, 0.9, -1)],
      ondas: pisadas([w[0], 0, w[2]], f + 6, 20, 2.2),
      peligro: 0.6 + 0.4 * clamp(f / d),
      ...cueva(0.5),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    const w = xW13(f);
    const n = Math.max(2, Math.round(w - P10[0] - 0.3));
    return <Etiqueta plano={plano(f)} en={[(w + P10[0]) / 2 + 0.3, 1.55, 0.25]} texto={`${n} BLOQUES`} p={clamp((f - R13.distancia) / 10)} color={COLORES.acento} tam={58} />;
  },
  sonidos: () => [...en([14, 44, 70], "olfateo", 0.55), ...en(cada(10, 82, 20), "paso", 0.32), ...en([0, 24, 46, 66, 84], "latido", 0.5)],
};

// ================================================================= 14. Pico lanzó una bola de nieve, lejos.
// voz: f 5–65 («lanzó» ≈ f 15–25 · «lejos» ≈ f 51–65). La bola vuela a cámara lenta y cae en la escena siguiente.
const R14 = { lanza: [8, 34], suelta: 22 };
const W14: V3 = [P10[0] + 2.4, 0, 0.45];
const MANO14: V3 = [P10[0] + 0.3, 1.25, -0.35];
/** Trayectoria de la bola (t: 0 al soltarla, 1 al caer). */
const bola = (t: number): V3 => {
  const k = clamp(t);
  return [lerp(MANO14[0], CAE_BOLA[0], k), lerp(MANO14[1], 0.15, k) + 7.5 * k * (1 - k), lerp(MANO14[2], CAE_BOLA[2], k)];
};
/** En esta escena la bola recorre el 90 % del camino; el resto, en los cinco primeros fotogramas de la siguiente. */
const tBola14 = (f: number, d: number) => 0.9 * clamp((f - R14.suelta) / (d - R14.suelta));
const giro14 = mirarA(P10, CAE_BOLA);
export const LanzaBola: Animacion = {
  plano: (f, d) => {
    const g = clamp((f - R14.lanza[0]) / (R14.lanza[1] - R14.lanza[0]));
    const giro = lerp(ESTE, giro14, easeIO(clamp((f - 2) / 8)));
    const tb = tBola14(f, d);
    const b = bola(tb);
    const sigue = easeIO(clamp((f - R14.suelta) / (d - R14.suelta)));
    return {
      pos: mezclaV([P10[0] - 2.0, 1.5, -3.3], [P10[0] - 2.6, 1.9, -3.9], sigue), mira: mezclaV([P10[0] + 0.6, 1.3, -0.6], b, easeIO(clamp((f - R14.suelta + 2) / 12))),
      fov: 56, kV: 1.25, fovV: 78,
      pico: pico(P10, giro, f < R14.lanza[0] ? POSE.agachado(f, 1) : f < R14.lanza[1] ? POSE.lanzar(g, 0.8) : POSE.agachado(f, 1), { mano: f < R14.suelta ? "bolaNieve" : null, calla: true }),
      warden: warden(W14, OESTE, POSE_W.olfatea(f, 0.7), { latido: f, siente: 0.5 }),
      luces: [rellenoWarden(W14, 0.8, -1), ...(f >= R14.suelta ? [luzBola(b)] : [])],
      objetos: f >= R14.suelta ? [0, 1, 2, 3].map((k) => ({ obj: "bolaNieve" as const, pos: bola(tBola14(f - 1.5 * k, d)), rot: [0, 0.4, f * 0.3] as V3, escala: 1.0 * (1 - 0.2 * k), brillo: 0.8, neutro: 0.8 })) : [],
      peligro: 0.8,
      ...cueva(0.5),
    };
  },
  sonidos: () => en([R14.suelta - 2], "lanzar", 0.65),
};

// ================================================================= 15. ¡Plof! El Warden se giró hacia el ruido.
// voz: «¡Plof!» f 5–18 · «El Warden se giró hacia el ruido.» f 28–71 («se giró» ≈ f 41–50)
const R15 = { cae: 5, oye: 12, gira: [36, 50], va: 54 };
export const Plof: Animacion = {
  plano: (f, d) => {
    const gira = easeIO(clamp((f - R15.gira[0]) / (R15.gira[1] - R15.gira[0])));
    const va = clamp((f - R15.va) / (d - R15.va));
    const w: V3 = f < R15.va ? W14 : mezclaV(W14, CAE_BOLA, 0.22 * va);
    const siente = f >= R15.oye ? Math.max(0.5, 1 - Math.max(0, f - R15.oye - 30) / 40) : 0.5;
    const giroW = lerp(OESTE, mirarA(W14, CAE_BOLA), gira);
    const poseW: PoseWarden = f < R15.gira[0] ? { ...POSE_W.quieto(f), cabeza: [0.1, -0.55 * easeIO(clamp((f - R15.oye) / 8))] } : f < R15.va ? POSE_W.olfatea(f, 0.4) : POSE_W.andar(f - R15.va);
    const t = easeIO(clamp(f / d));
    return {
      pos: mezclaV([12.6, 3.9, 5.4], [12.9, 4.1, 5.8], t), mira: [6.0, 0.8, -3.6], miraV: [6.4, 0.8, -3.8], fov: 56, kV: 1.0, fovV: 82,
      pico: pico(P10, giro14, POSE.agachado(f, 1), { calla: true }),
      warden: warden(w, giroW, poseW, { latido: f, siente }),
      luces: [rellenoWarden(w, 0.85), ...(f < R15.cae ? [luzBola(bola(0.9 + 0.1 * (f / R15.cae)))] : []), { pos: [CAE_BOLA[0], 1.2, CAE_BOLA[2]], color: [0.75, 0.9, 1.0], radio: 3.5, fuerza: 0.7 * pulso(f, R15.cae, 25), halo: false }],
      objetos: f < R15.cae ? [{ obj: "bolaNieve" as const, pos: bola(0.9 + 0.1 * (f / R15.cae)), rot: [0, 0.4, f * 0.3] as V3, escala: 1.0, brillo: 0.8, neutro: 0.8 }] : [],
      ondas: [
        ...(f >= R15.cae ? [ruidoSuelo(CAE_BOLA, f - R15.cae, 4.5, 3)] : []),
        ...(f >= R15.va ? pisadas(w, f - R15.va, 15, 2.2) : []),
      ],
      particulas: f >= R15.cae ? [{ tipo: "fragmentos", pos: [CAE_BOLA[0], 0.15, CAE_BOLA[2]], edad: f - R15.cae, n: 18, color: "#F2F6FA", semilla: 120, fuerza: 0.9 }] : [],
      peligro: 0.5 * (1 - va),
      ...cueva(0.4),
    };
  },
  Capa: ({ plano }) => <Estallido plano={plano(useCurrentFrame())} en={[CAE_BOLA[0], 0.6, CAE_BOLA[2]]} texto="¡PLOF!" desde={R15.cae} hasta={R15.cae + 24} />,
  sonidos: () => [...en([R15.cae], "plof", 0.6), ...en([R15.oye], "sensor", 0.45), ...en(cada(R15.va + 4, 76, 15), "paso", 0.4)],
};

// ================================================================= 16. Y Pico se fue, agachado, paso a paso.
// voz: «Y Pico se fue,» f 4–32 · «agachado,» f 39–56 · «paso a paso.» f 64–90
const X16 = [P10[0], P10[0] - 3.4];
export const SeVaAgachado: Animacion = {
  plano: (f, d) => {
    const x = lerp(X16[0], X16[1], clamp((f - 4) / (d - 4)));
    const giro = lerp(giro14, OESTE, easeIO(clamp(f / 10)));
    const va = clamp((f + 22) / (d + 22));
    const w = mezclaV(W14, CAE_BOLA, 0.22 + 0.5 * va);
    return {
      pos: [x - 3.6, 1.3, -2.6], mira: [x + 0.4, 1.15, -0.9], miraV: [x - 0.1, 1.0, -0.2], fov: 54, kV: 1.1, fovV: 72,
      pico: pico([x, 0, 0], giro, POSE.sigilo(f), { calla: true }),
      warden: warden(w, mirarA(W14, CAE_BOLA), POSE_W.andar(f + 30, 0.8), { latido: f, siente: 0.6 }),
      luces: [rellenoWarden(w, 0.9)],
      ondas: pisadas(w, f + 8, 15, 2.2),
      particulas: [motasEn(f, [x, 1.5, 0], 11, 12, 3)],
      ...cueva(0.3),
    };
  },
  Capa: () => {
    // cada paso apenas mueve el medidor: casi silencio
    const nivel = (f: number) => 0.06 * Math.max(0, Math.sin((f / 24) * Math.PI * 2)) ** 6;
    return <Medidor nivel={nivel} desde={34} />;
  },
  sonidos: (d) => en(cada(6, d, 24), "pasoSuave", 0.25),
};

// ================================================================= 17. En la oscuridad profunda, ve siempre agachado.
// voz: «En la oscuridad profunda,» f 6–40 · «ve siempre agachado.» f 46–80
const S1 = SENSORES.s1;
const R17 = { titular: 45, check: 58 };
const x17 = (f: number, d: number) => lerp(S1[0] - 2.4, S1[0] + 1.6, clamp(f / d));
export const VeAgachado: Animacion = {
  plano: (f, d) => {
    const x = x17(f, d);
    const t = easeIO(clamp(f / d));
    return {
      pos: mezclaV([S1[0] - 1.2, 2.1, 4.9], [S1[0] + 0.6, 1.85, 4.4], t), mira: [x + 0.4, 0.6, 1.2], miraV: [x - 0.1, 0.7, 1.0], fov: 52, kV: 1.4, fovV: 70,
      pico: pico([x, 0, 0.85], ESTE, POSE.sigilo(f)),
      particulas: [motasEn(f, [S1[0], 1.6, 1], 12, 18, 4)],
      ...cueva(),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto="VE AGACHADO" desde={R17.titular} resalta="AGACHADO" color={COLORES.principal} />
        <Check plano={plano(f)} en={[S1[0], 1.0, S1[2]]} tam={110} p={clamp((f - R17.check) / 12)} />
      </>
    );
  },
  sonidos: (d) => [...en(cada(4, d, 24), "pasoSuave", 0.22), ...en([R17.check], "acierto", 0.5)],
};

// ================================================================= 18. Y si sale… haz ruido lejos de ti y huye.
// voz: «Y si sale…» f 5–23 · «haz ruido lejos de ti» f 31–66 · «y huye.» f 69–88
const P18: V3 = [-18.6, 0, 0.6];
const W18: V3 = [-12.5, 0, -4.5];
const L18: V3 = [-8.2, 0, 6.6];
const R18 = { sale: [4, 22], lanza: [28, 48], suelta: 37, cae: 58, gira: [62, 74], huye: 70 };
const bola18 = (f: number): V3 => {
  const t = clamp((f - R18.suelta) / (R18.cae - R18.suelta));
  const ini: V3 = [P18[0] + 0.3, 1.45, P18[2] + 0.3];
  return [lerp(ini[0], L18[0], t), lerp(ini[1], 0.15, t) + 5.5 * t * (1 - t), lerp(ini[2], L18[2], t)];
};
export const RuidoLejosHuye: Animacion = {
  plano: (f, d) => {
    const sale = easeIO(clamp((f - R18.sale[0]) / (R18.sale[1] - R18.sale[0])));
    const gira = easeIO(clamp((f - R18.gira[0]) / (R18.gira[1] - R18.gira[0])));
    const giroW = lerp(mirarA(W18, P18), mirarA(W18, L18), gira);
    const huye = clamp((f - R18.huye) / (d - R18.huye));
    const xP = lerp(P18[0], P18[0] - 5.2, huye);
    const g = clamp((f - R18.lanza[0]) / (R18.lanza[1] - R18.lanza[0]));
    const giroP = f < R18.huye ? lerp(mirarA(P18, W18), mirarA(P18, L18), easeIO(clamp((f - R18.lanza[0]) / 8))) : OESTE;
    const poseP = f < R18.lanza[0] ? POSE.susto(f, 0.4) : f < R18.lanza[1] ? POSE.lanzar(g, 0) : f < R18.huye ? POSE.reposo(f) : POSE.correr(f);
    const vuela = f >= R18.suelta && f < R18.cae;
    const wPos: V3 = f < R18.gira[1] ? W18 : mezclaV(W18, L18, 0.25 * clamp((f - R18.gira[1]) / 30));
    const t = easeIO(clamp(f / d));
    return {
      pos: [lerp(-15.4, -15.9, t) - 3.6 * easeIO(huye), lerp(4.9, 4.7, t), lerp(8.6, 8.2, t)], mira: [-14.2 - 5.0 * easeIO(huye), 0.6, 0.6], miraV: [-15.4 - 4.2 * easeIO(huye), 0.6, 0.6], fov: 58, kV: 1.12, fovV: 94,
      pico: pico([xP, 0, P18[2]], giroP, poseP, { mano: f >= R18.lanza[0] - 6 && f < R18.suelta ? "bolaNieve" : null, susto: f < R18.lanza[0] }),
      warden: f >= R18.sale[0] - 1 ? warden(wPos, giroW, f >= R18.gira[1] ? POSE_W.andar(f) : POSE_W.quieto(f), { sale, latido: f, siente: f >= R18.cae ? 1 : 0.4 }) : undefined,
      luces: [rellenoWarden(W18, sale), ...(vuela ? [luzBola(bola18(f))] : [])],
      objetos: vuela ? [0, 1, 2].map((k) => ({ obj: "bolaNieve" as const, pos: bola18(f - 1.5 * k), rot: [0, 0.4, f * 0.3] as V3, escala: 0.85 * (1 - 0.22 * k), brillo: 0.8, neutro: 0.8 })) : [],
      ondas: [
        ...(f >= R18.cae ? [ruidoSuelo(L18, f - R18.cae, 4, 3)] : []),
        ...(f >= R18.huye ? pisadas([xP, 0, P18[2]], f, 9, 1.6) : []),
      ],
      particulas: [
        ...(f < R18.sale[1] + 12 ? [{ tipo: "fragmentos", pos: [W18[0], 0.1, W18[2]], edad: f % 16, n: 12, color: "#0F2A34", semilla: 140 + Math.floor(f / 16), fuerza: 1 } as Emisor] : []),
        ...(f >= R18.cae ? [{ tipo: "fragmentos", pos: [L18[0], 0.15, L18[2]], edad: f - R18.cae, n: 14, color: "#F2F6FA", semilla: 150, fuerza: 0.8 } as Emisor] : []),
      ],
      temblor: f < R18.sale[1] ? 0.035 : 0,
      ...cueva(),
    };
  },
  Capa: () => (
    <>
      <Titular texto="RUIDO LEJOS" desde={31} hasta={R18.huye - 4} resalta="LEJOS" color={COLORES.principal} />
      <Titular texto="¡Y HUYE!" desde={R18.huye} resalta="HUYE" />
    </>
  ),
  sonidos: () => [...en([3], "retumbo", 0.45), ...en([R18.suelta - 2], "lanzar", 0.55), ...en([R18.cae], "plof", 0.65), ...en(cada(R18.huye, 95, 9), "paso", 0.3)],
};

// ================================================================= 19. ¿Tú te habrías quedado a luchar?
// voz: f 7–43. Cara a cara: Pico, con su pico de diamante en alto, frente al Warden.
const P19: V3 = [-4.6, 0, 0];
const W19: V3 = [0.4, 0, 0];
export const QuedarteALuchar: Animacion = {
  plano: (f, d) => {
    const t = easeIO(clamp(f / d));
    return {
      pos: mezclaV([-2.2, 0.9, 5.4], [-2.2, 1.0, 4.8], t), mira: [-2.2, 1.75, 0], miraV: [-2.2, 1.35, 0], fov: 54, kV: 1.75, fovV: 76,
      pico: pico(P19, ESTE, POSE.guardia(f), { mano: "pico", calla: true }),
      warden: warden(W19, OESTE, { ...POSE_W.quieto(f), cabeza: [0.1, 0], inclina: 0.18 }, { latido: f, siente: 0.8, ruge: 0.25 + 0.1 * Math.sin(f / 5) }),
      luces: [rellenoWarden(W19, 1)],
      particulas: [motasEn(f, [-2, 2, 0], 13, 22, 4)],
      peligro: 0.7,
      ...cueva(),
    };
  },
  Capa: () => <Titular texto={"¿TE QUEDARÍAS\nA LUCHAR?"} desde={4} resalta="LUCHAR" />,
  sonidos: () => [...en([4], "golpe", 0.35), ...en([6, 32], "latido", 0.5)],
};

// ================================================================= 20. Dímelo en comentarios y sígueme.
// voz: «Dímelo en comentarios» f 6–33 · «y sígueme.» f 35–52
const P20: V3 = [-18.2, 0, 0.3];
const CAM20: V3 = [-22.6, 1.65, 1.6];
const W20: V3 = [-5, 0, -1.4];
export const DimeloSigueme: Animacion = {
  plano: (f, d) => {
    const t = easeIO(clamp(f / d));
    return {
      pos: mezclaV(CAM20, [-22.2, 1.6, 1.45], t), mira: [-18.0, 1.05, 0.25], miraV: [-18.0, 0.75, 0.25], fov: 46, kV: 1.15, fovV: 66,
      pico: pico(P20, mirarA(P20, CAM20), f < 6 ? POSE.reposo(f) : POSE.saludar(f)),
      warden: warden(W20, mirarA(W20, P20), POSE_W.olfatea(f, 0.4), { latido: f, siente: 0.7 }),
      luces: [rellenoWarden(W20, 0.7)],
      particulas: [motasEn(f, [-16, 2, 0], 14, 22, 5)],
      ...cueva(),
    };
  },
  Capa: () => (
    <>
      <Titular texto="DÍMELO" desde={4} hasta={33} resalta="DÍMELO" color={COLORES.principal} />
      <BotonSeguir desde={35} />
    </>
  ),
  sonidos: () => en([35], "brillo", 0.45),
};

// ================================================================= 21. Porque ahí abajo… algo te está escuchando.
// voz: «Porque ahí abajo…» f 5–31 · «algo» f 41–55 · «te está escuchando.» f 62–88
// La cámara baja la escalera a toda velocidad y acaba pegada a la cara del Warden: el mismo encuadre que abre el vídeo.
const R21 = { abajo: 36, algo: 42, escucha: 62, llega: 90 };
export const AlgoTeEscucha: Animacion = {
  plano: (f, d) => {
    let pos: V3, mira: V3;
    if (f < R21.abajo) {
      const x = lerp(-37.5, -27, easeIO(f / R21.abajo));
      pos = [x, Math.max(0, Math.min(12, -26 - x)) + 2.1, 0];
      mira = [x + 4, Math.max(0, Math.min(12, -26 - (x + 4))) + 1.2, 0];
    } else {
      const t = easeIO(clamp((f - R21.abajo) / (R21.llega - R21.abajo)));
      pos = mezclaV([-27, 2.1, 0], CERCA_POS, t);
      mira = mezclaV([-23, 1.4, 0], CERCA_MIRA, easeIO(clamp((f - R21.abajo) / 20)));
    }
    const escucha = clamp((f - R21.escucha) / 6);
    return {
      pos, mira, fov: lerp(58, 42, clamp((f - R21.abajo) / (R21.llega - R21.abajo))), kV: 1.0, fovV: 66,
      warden: warden(H, OESTE, { ...POSE_W.olfatea(f, 0.25 * (1 - escucha)), cabeza: [0.12 * (1 - escucha), 0.22 * Math.sin(f / 14) * (1 - escucha)] },
        { latido: f + 40, siente: Math.max(0.3 * pulso(f, R21.algo, 30), escucha) }),
      luces: [rellenoWarden(H, clamp((f - R21.abajo + 10) / 20) * 0.9)],
      particulas: [motasEn(f, [H[0] - 3, 2.2, 0], 15, 18, 4)],
      ...cueva(0.35 * clamp((f - R21.abajo) / 30)),
    };
  },
  sonidos: () => [...en([0], "bajada", 0.5), ...en([R21.algo, R21.algo + 26], "latido", 0.6), ...en([R21.escucha], "sensor", 0.5)],
};

export const ANIMACIONES: Record<string, Animacion> = {
  OyesEso, MonstruoSinOjos, PicoBaja, TodoSculk, PisaBloqueRaro, OscuridadVista, OtroChillido, YOtro,
  SueloTiembla, SaleElWarden, CiegoEnorme, SeAgacha, Olfatea, LanzaBola, Plof, SeVaAgachado,
  VeAgachado, RuidoLejosHuye, QuedarteALuchar, DimeloSigueme, AlgoTeEscucha,
};
