// Una animación por escena del guion. Cada una define:
//  - plano(f, dur): qué ve la cámara en el fotograma f de la escena (mundo 3D, Pico, el Warden, ondas, partículas…);
//  - Capa: los textos y gráficos 2D que van encima;
//  - sonidos: efectos sincronizados.
// El nombre de cada export debe coincidir con "animacion" en data/guion.json y estar en data/animaciones.json.
// Los fotogramas clave salen de las pausas de la voz (ver NOTAS.md).
import React from "react";
import { useCurrentFrame } from "remotion";
import { Aviso, BotonSeguir, Check, Titular, clamp, easeIO, mezclaV } from "./componentes";
import { COLORES } from "./estilo";
import { CHILLADORES, COFRES, CORTE, MIRADOR, SENSORES } from "./mundo/mapa";
import type { Emisor, EstadoPico, EstadoWarden, Onda, Plano, Pose, PoseWarden, V3 } from "./mundo/tipos";

export type Escena = { id: string; texto: string; animacion: string };
export type CapaProps = { dur: number; escena: Escena; plano: (f: number) => Plano };
export type Efecto = "chillido" | "latido" | "retumbo" | "rugido" | "paso" | "golpe" | "muerte" | "lanzar" | "nieve" | "acierto" | "error" | "zumbido" | "sensor" | "brillo";
export type Sonido = { f: number; efecto: Efecto; volumen: number };
export type Animacion = { plano: (f: number, dur: number) => Plano; Capa?: React.FC<CapaProps>; sonidos?: (dur: number) => Sonido[] };

// ---------------------------------------------------------------- la ciudad a oscuras
const CIUDAD = { ambiente: [0.055, 0.075, 0.095] as [number, number, number], fondo: "#03080C", niebla: [16, 62] as [number, number] };
/** Lo mismo, con el efecto de oscuridad: la luz baja y la niebla se acerca. */
const ciudad = (osc = 0) => ({
  ambiente: CIUDAD.ambiente.map((v) => v * (1 - 0.45 * osc)) as [number, number, number],
  fondo: CIUDAD.fondo,
  niebla: [CIUDAD.niebla[0] - 8 * osc, CIUDAD.niebla[1] - 30 * osc] as [number, number],
  oscuridad: osc,
});

// ---------------------------------------------------------------- ayudas
const mirarA = (desde: V3, hacia: V3) => Math.atan2(hacia[0] - desde[0], hacia[2] - desde[2]);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const en = (frames: number[], efecto: Efecto, volumen: number): Sonido[] => frames.map((f) => ({ f: Math.round(f), efecto, volumen }));
const cada = (desde: number, hasta: number, paso: number) => { const r: number[] = []; for (let f = desde; f < hasta; f += paso) r.push(f); return r; };
/** Brillo de un bloque que se activa en f0: se enciende de golpe y se apaga en `dura` fotogramas. */
const enciende = (f: number, f0: number, dura = 34) => (f < f0 ? 0 : Math.max(0, 1 - Math.max(0, f - f0 - 6) / dura));
const mezclaHex = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * clamp(t)).toString(16).padStart(2, "0")).join("");
};
const sobre = (c: V3): V3 => [c[0], c[1] + 0.5, c[2]];
/** Resplandor de un bloque de sculk al activarse (con halo). */
const resplandor = (c: V3, k: number) => ({ pos: [c[0], c[1] + 1.0, c[2]] as V3, color: [0.3, 0.9, 1.0] as [number, number, number], radio: 3.6, fuerza: 1.1 * k });
/** Luz de relleno (sin halo) para que el Warden se lea sobre el fondo oscuro. */
const rellenoWarden = (w: V3, k = 1) => ({ pos: [w[0] - 2.2, 3.2, w[2] + 2.6] as V3, color: [0.45, 0.8, 1.0] as [number, number, number], radio: 6.5, fuerza: 0.6 * k, halo: false });
/** Chillido de un chillador: anillos que suben. */
const chillido = (c: V3, edad: number): Onda => ({ tipo: "chillido", pos: c, edad, n: 4, vida: 30 });
/** Ruido de pasos: un anillo pequeño en el suelo por cada pisada. */
const pisadas = (pos: V3, f: number, periodo: number, alcance = 1.8): Onda[] =>
  [0, 1, 2].map((k) => ({ tipo: "suelo", pos, edad: (f % periodo) + k * periodo, n: 1, alcance, vida: 20 }) as Onda).filter((o) => o.edad <= 20);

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
  miraAbajo: (f: number, k: number): Pose => ({ ...POSE.reposo(f), cabeza: [0.6 * k, 0.05 * Math.sin(f / 9)], inclina: 0.06 * k }),
  /** Da un respingo: brazos arriba delante de la cara. */
  susto: (f: number, k: number): Pose => ({ brazoD: [1.25 * k + 0.1, 0.32 * k + 0.08], brazoI: [1.25 * k + 0.1, 0.32 * k + 0.08], cabeza: [-0.12 * k, 0.1 * Math.sin(f / 2.5) * k], salto: 0.1 * k * Math.max(0, Math.sin(Math.min(1, k) * Math.PI)) }),
  alrededor: (f: number): Pose => ({ ...POSE.reposo(f), brazoD: [0.35, 0.25], brazoI: [0.35, 0.25], cabeza: [0.02, 0.75 * Math.sin(f / 9)] }),
  encoger: (f: number, k: number): Pose => ({ brazoD: [0.5 * k + 0.3, 0.9 * k + 0.08], brazoI: [0.45 * k, 0.95 * k + 0.08], cabeza: [0.05 * k, 0.16 * k * Math.sin(f / 7)], salto: 0.05 * k * Math.abs(Math.sin(f / 6)) }),
  saludar: (f: number): Pose => ({ brazoI: [0.3, 2.55 + 0.35 * Math.sin(f / 3.5)], brazoD: [0.45, 0.1], cabeza: [0.05, 0], salto: 0.04 * Math.abs(Math.sin(f / 7)) }),
  /** Lanzamiento: g = 0..1 (el brazo va atrás y suelta hacia 0,55). */
  lanzar: (g: number): Pose => {
    const a = g < 0.45 ? lerp(0.3, -1.1, easeIO(g / 0.45)) : g < 0.62 ? lerp(-1.1, 2.3, easeIO((g - 0.45) / 0.17)) : lerp(2.3, 0.5, easeIO((g - 0.62) / 0.38));
    return { agacha: 0.6, brazoD: [a, 0.15], brazoI: [0.5, 0.1], cabeza: [-0.15, 0], inclina: g > 0.45 && g < 0.75 ? 0.08 : 0 };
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
  /** Golpe: g = 0..1, los dos brazos suben y caen (impacto hacia 0,55). */
  golpe: (g: number): PoseWarden => {
    const a = g < 0.4 ? lerp(0.2, 2.7, easeIO(g / 0.4)) : g < 0.55 ? lerp(2.7, 0.7, easeIO((g - 0.4) / 0.15)) : lerp(0.7, 0.3, easeIO((g - 0.55) / 0.45));
    return { brazoD: [a, 0.25], brazoI: [a, 0.25], inclina: g > 0.4 && g < 0.8 ? 0.32 : 0.12, cabeza: [0.1, 0], piernaD: 0.25, piernaI: -0.2 };
  },
};
const warden = (pos: V3, giro: number, pose: PoseWarden, extra: Partial<EstadoWarden> = {}): EstadoWarden => ({ pos, giro, pose, ...extra });

// ================================================================= 1. ¿Sabías que, muy por debajo de tus pies, hay una ciudad donde un solo ruido puede ser mortal?
// voz: «tus pies» ≈ 2,0–2,4 s → f 60–72 · «ciudad» ≈ 3,2 s → f 96 · «un solo ruido» ≈ 3,7–4,6 s → f 111–138 · «mortal» ≈ 5,05 s → f 150
const OX1 = CORTE.x;
const PIES: V3 = [OX1, 1, -2];
const R1 = { baja: 50, llega: 118, ruido: 120, mortal: 150 };
export const CiudadBajoTusPies: Animacion = {
  plano: (f, d) => {
    const t = easeIO(clamp((f - R1.baja) / (R1.llega - R1.baja)));
    const t2 = easeIO(clamp((f - R1.llega) / (d - R1.llega)));
    const prof = clamp(t * 1.15);
    const mira = easeIO(clamp((f - 30) / 20)) * (1 - t);
    return {
      pos: [OX1 + 0.4 * (1 - t), lerp(2.4, -29.4, t), lerp(6.2, 15.6, t) - 1.4 * t2],
      mira: [OX1, lerp(1.25, -30.5, t), -2],
      kV: 1.25,
      pico: pico(PIES, 0.15, POSE.miraAbajo(f, mira)),
      ondas: f >= R1.ruido ? [{ tipo: "suelo", pos: [OX1, CORTE.suelo, -1], edad: f - R1.ruido, n: 3, alcance: 5.5, vida: 34 }] : [],
      ambiente: [lerp(0.78, 0.05, prof), lerp(0.8, 0.07, prof), lerp(0.86, 0.09, prof)],
      fondo: mezclaHex("#16304A", "#03080C", prof),
      niebla: [lerp(40, 18, prof), lerp(95, 55, prof)],
    };
  },
  Capa: () => <Titular texto="MORTAL" desde={R1.mortal} resalta="MORTAL" escala={1.35} />,
  sonidos: () => [...en([R1.baja], "zumbido", 0.5), ...en([R1.ruido], "sensor", 0.55), ...en([R1.mortal], "latido", 0.75)],
};

// ================================================================= 2. Pico la encontró: una ciudad antigua, perdida en la oscuridad profunda y llena de cofres con botín.
// voz: «una ciudad antigua» 7,41–8,45 s → f 46–77 · «llena de cofres con botín» 10,18–11,72 s → f 129–175
const R2 = { grua: [26, 120], ciudad: 46, cofres: 128 };
export const CiudadAntigua: Animacion = {
  plano: (f, d) => {
    const a = easeIO(clamp((f - R2.grua[0]) / (R2.grua[1] - R2.grua[0])));
    const b = easeIO(clamp((f - R2.grua[1]) / (d - R2.grua[1])));
    const pos = mezclaV(mezclaV([-23.3, 5.6, 1.6], [-23.2, 9.0, 4.0], a), [-17.5, 9.2, 3.2], b);
    const mira = mezclaV(mezclaV([-19.0, 5.3, 0.2], [-2, 2.2, -4], a), [-1, 0.8, -3], b);
    const brilloCofres = easeIO(clamp((f - R2.cofres) / 10));
    return {
      pos, mira, kV: 1, fovV: 72,
      pico: pico(MIRADOR, Math.PI / 2, { ...POSE.reposo(f), cabeza: [0.12 * a, 0.25 * Math.sin(f / 40) * a] }),
      luces: COFRES.map((c) => ({ pos: [c[0], 1.0, c[2]] as V3, color: [1.0, 0.8, 0.35] as [number, number, number], radio: 2.6, fuerza: 0.95 * brilloCofres })),
      particulas: f >= R2.cofres ? COFRES.map((c, i): Emisor => ({ tipo: "destellos", pos: [c[0], 0.7, c[2]], edad: f - R2.cofres, n: 6, radio: 0.55, color: "#FFE08A", semilla: 70 + i })) : [],
      ...ciudad(),
    };
  },
  Capa: ({ plano }) => {
    const f = useCurrentFrame();
    void plano;
    return <Titular texto="CIUDAD ANTIGUA" desde={R2.ciudad} hasta={R2.cofres - 6} resalta="CIUDAD ANTIGUA" color={COLORES.principal} />;
  },
  sonidos: () => [...en([R2.grua[0]], "zumbido", 0.35), ...en([R2.cofres + 2], "brillo", 0.55)],
};

// ================================================================= 3. Corrió hacia el primero… y pisó un bloque extraño: un chillador de sculk.
// voz: «Corrió hacia el primero» 12,14–13,12 s → f 6–36 · «pisó» ≈ 13,85 s → f 58 · «un chillador de sculk» 15,33–16,47 s → f 102–136
const C1 = CHILLADORES.c1;
const R3 = { pisa: 58, atras: [82, 100], nombre: 102 };
const x3 = (f: number) => (f <= R3.pisa ? lerp(-5, C1[0] - 0.05, f / R3.pisa) : lerp(C1[0] - 0.05, C1[0] - 1.45, easeIO(clamp((f - R3.atras[0]) / (R3.atras[1] - R3.atras[0])))));
const ySobre = (x: number, c: V3) => 0.5 * clamp((0.62 - Math.abs(x - c[0])) / 0.12);
export const PisaChillador: Animacion = {
  plano: (f, d) => {
    const x = x3(f);
    const corre = f < R3.pisa;
    const b = easeIO(clamp((f - 46) / 24));
    const pos = mezclaV([x + 2.8, 1.2, 2.0], mezclaV([2.7, 1.6, 4.4], [2.6, 1.55, 4.1], clamp((f - 70) / (d - 70))), b);
    const mira = mezclaV([x, 0.95, 0], [2.0, 0.9, 0], b);
    const miraV = mezclaV([x, 0.95, 0], [1.3, 0.9, 0], b);
    const baja = easeIO(clamp((f - R3.pisa - 2) / 12));
    const atras = f >= R3.atras[0] && f < R3.atras[1];
    const pose = corre ? POSE.correr(f) : atras ? { ...POSE.andar(f, 0.6), cabeza: [0.55, 0] as [number, number] } : POSE.miraAbajo(f, baja);
    return {
      pos, mira, miraV, kV: 1.2, fovV: 66,
      pico: pico([x, ySobre(x, C1), 0], Math.PI / 2, pose),
      activos: { c1: 0.35 * enciende(f, R3.pisa, 20) },
      ondas: corre ? pisadas([x, 0, 0], f, 9) : f >= R3.pisa ? [{ tipo: "suelo", pos: sobre(C1), edad: f - R3.pisa, n: 1, alcance: 1.6, vida: 18 }] : [],
      ...ciudad(),
    };
  },
  Capa: () => <Titular texto={"CHILLADOR\nDE SCULK"} desde={R3.nombre} resalta="SCULK" color={COLORES.principal} />,
  sonidos: () => [...en(cada(4, R3.pisa, 9), "paso", 0.28), ...en([R3.pisa], "paso", 0.55), ...en([R3.pisa + 1], "sensor", 0.3)],
};

// ================================================================= 4. Chilló, y todo se volvió más oscuro.
// voz: «Chilló» 16,86–17,27 s → f 6–18 · «más oscuro» ≈ 18,6 s → f 58
const R4 = { chilla: 5, oscuro: [40, 64] };
export const TodoMasOscuro: Animacion = {
  plano: (f, d) => {
    const salto = clamp((f - R4.chilla - 1) / 10);
    const x = lerp(C1[0] - 1.45, C1[0] - 1.9, easeIO(salto));
    const osc = easeIO(clamp((f - R4.oscuro[0]) / (R4.oscuro[1] - R4.oscuro[0])));
    const susto = Math.sin(Math.PI * clamp((f - R4.chilla) / 22));
    const pose = f < R4.chilla ? POSE.miraAbajo(f, 1) : f < R4.chilla + 22 ? POSE.susto(f, susto) : POSE.alrededor(f);
    const t = clamp(f / d);
    return {
      pos: mezclaV([4.1, 1.2, 3.2], [3.6, 1.2, 2.7], t), mira: [0.9, 0.95, 0], kV: 1.25, fovV: 64,
      luces: [resplandor(C1, enciende(f, R4.chilla, 40))],
      pico: pico([x, 0, 0], Math.PI / 2, pose, { susto: f >= R4.chilla }),
      activos: { c1: enciende(f, R4.chilla, 40) },
      ondas: f >= R4.chilla ? [chillido(C1, f - R4.chilla), chillido(C1, f - R4.chilla - 30)] : [],
      temblor: 0.02 * Math.max(0, 1 - Math.abs(f - R4.chilla - 3) / 8),
      ...ciudad(osc),
    };
  },
  Capa: () => <Aviso n={useCurrentFrame() >= R4.chilla + 1 ? 1 : 0} desde={R4.chilla - 3} ultimo={R4.chilla + 1} />,
  sonidos: () => [...en([R4.chilla - 1], "chillido", 0.7), ...en([R4.oscuro[0] + 4], "latido", 0.45)],
};

// ================================================================= 5. Pico, nervioso, siguió corriendo.
// voz: 19,68–21,57 s → f 7–64
const S2 = SENSORES.s2, S5 = SENSORES.s5;
const X5 = C1[0] - 1.9;
const x5 = (f: number) => lerp(X5, 6.6, f / 69);
const z5 = (f: number) => lerp(0, 0.6, f / 69);
const fPasa = (x: number) => Math.round(((x - X5) / (6.6 - X5)) * 69);
const R5 = { s2: fPasa(S2[0]), s5: fPasa(S5[0] - 0.5) };
export const SiguioCorriendo: Animacion = {
  plano: (f) => {
    const x = x5(f), z = z5(f);
    return {
      pos: [x + 3.4, 1.55, z + 1.7], mira: [x, 1.05, z], kV: 1.2, fovV: 66,
      pico: pico([x, ySobre(x, CHILLADORES.c2) * 0, z], mirarA([0, 0, 0], [1, 0, 0.09]), POSE.correr(f + 3), { susto: true }),
      activos: { s2: enciende(f, R5.s2, 26), s5: enciende(f, R5.s5, 26) },
      ondas: [
        ...pisadas([x, 0, z], f, 9),
        ...(f >= R5.s2 ? [{ tipo: "suelo", pos: sobre(S2), edad: f - R5.s2, n: 2, alcance: 2.6, vida: 24 } as Onda] : []),
        ...(f >= R5.s5 ? [{ tipo: "suelo", pos: sobre(S5), edad: f - R5.s5, n: 2, alcance: 2.6, vida: 24 } as Onda] : []),
      ],
      ...ciudad(0.85),
    };
  },
  Capa: () => <Aviso n={1} desde={-100} ultimo={-100} />,
  sonidos: () => [...en(cada(2, 69, 9), "paso", 0.32), ...en([R5.s2, R5.s5], "sensor", 0.4)],
};

// ================================================================= 6. Otro chillido.
// voz: 21,95–22,67 s → f 6–27
const C2 = CHILLADORES.c2;
export const OtroChillido: Animacion = {
  plano: (f, d) => {
    const t = easeIO(clamp(f / d));
    return {
      pos: mezclaV([2.9, 0.6, 0.1], [3.1, 0.62, 0.3], t), mira: [5.0, 0.85, 2.0], fov: 48, kV: 1.15, fovV: 64, alabeo: 0.1,
      luces: [resplandor(C2, enciende(f, 3, 30))],
      activos: { c2: enciende(f, 3, 30) },
      ondas: f >= 3 ? [chillido(C2, f - 3)] : [],
      temblor: 0.025 * Math.max(0, 1 - Math.abs(f - 5) / 6),
      ...ciudad(0.9),
    };
  },
  Capa: () => <Aviso n={useCurrentFrame() >= 5 ? 2 : 1} desde={-100} ultimo={5} />,
  sonidos: () => en([2], "chillido", 0.72),
};

// ================================================================= 7. Y otro.
// voz: 22,99–23,48 s → f 4–19
const C4 = CHILLADORES.c4;
export const YOtro: Animacion = {
  plano: (f, d) => {
    const t = easeIO(clamp(f / d));
    return {
      pos: mezclaV([10.7, 1.95, 1.5], [10.45, 1.8, 1.2], t), mira: [8.8, 0.75, -0.75], fov: 52, kV: 1.15, fovV: 66, alabeo: -0.12,
      activos: { c4: enciende(f, 2, 30), c2: 0.4 },
      luces: [resplandor(C4, enciende(f, 2, 30))],
      ondas: f >= 2 ? [chillido(C4, f - 2)] : [],
      temblor: 0.03 * Math.max(0, 1 - Math.abs(f - 4) / 6),
      ...ciudad(0.95),
    };
  },
  Capa: () => <Aviso n={useCurrentFrame() >= 4 ? 3 : 2} desde={-100} ultimo={4} />,
  sonidos: () => en([1], "chillido", 0.75),
};

// ================================================================= 8. Al cuarto, el suelo tembló… y salió el Warden.
// voz: «cuarto» ≈ 24,2 s → f 15 · «tembló» ≈ 25,2 s → f 45 · «salió el Warden» 26,08–27,29 s → f 71–107
const P8: V3 = [6.9, 0, 0.6];
const W8: V3 = [11.3, 0, 0.5];
const R8 = { chilla: 13, tiembla: [30, 66], sale: [64, 100], ruge: 97, nombre: 86 };
export const SaleElWarden: Animacion = {
  plano: (f, d) => {
    const sale = easeIO(clamp((f - R8.sale[0]) / (R8.sale[1] - R8.sale[0])));
    const tiembla = f >= R8.tiembla[0] && f < R8.sale[1] ? 0.05 + 0.04 * Math.sin(f * 1.7) : 0;
    const b = easeIO(clamp((f - 56) / 20));
    const c = easeIO(clamp((f - 90) / 14));
    const pos = mezclaV(mezclaV([7.8, 1.7, 6.5], [8.0, 1.5, 5.8], b), [9.7, 1.9, 4.4], c);
    const mira = mezclaV(mezclaV([8.6, 1.0, 0.3], [8.9, 1.7, 0.5], b), [11.0, 2.45, 0.5], c);
    const retro = easeIO(clamp((f - 40) / 16));
    const x = lerp(P8[0], P8[0] - 0.7, retro);
    const susto = Math.sin(Math.PI * clamp((f - R8.chilla) / 20));
    const pose = f < R8.chilla ? POSE.alrededor(f) : f < R8.chilla + 20 ? POSE.susto(f, susto) : POSE.susto(f, 0.55 + 0.1 * Math.sin(f / 4));
    const particulas: Emisor[] = [];
    if (f >= R8.tiembla[0]) particulas.push({ tipo: "fragmentos", pos: [W8[0], 0.05, W8[2]], edad: (f - R8.tiembla[0]) % 26, n: 8, color: "#123742", semilla: 80 + Math.floor((f - R8.tiembla[0]) / 26), fuerza: 0.5 });
    if (f >= R8.sale[0] && f < R8.sale[1] + 20) particulas.push(
      { tipo: "fragmentos", pos: [W8[0], 0.1, W8[2]], edad: (f - R8.sale[0]) % 18, n: 16, color: "#3A3A45", semilla: 90 + Math.floor((f - R8.sale[0]) / 18), fuerza: 1.1 },
      { tipo: "humo", pos: [W8[0], 0.2, W8[2]], edad: f - R8.sale[0], n: 10, radio: 0.8, semilla: 95 });
    return {
      pos, mira, kV: 1.6, fovV: 70, temblor: tiembla,
      pico: pico([x, 0, P8[2]], Math.PI / 2, pose, { susto: true }),
      warden: f >= R8.sale[0] - 2 ? warden(W8, -Math.PI / 2, POSE_W.quieto(f), { sale, ruge: clamp((f - R8.ruge) / 7), latido: f }) : undefined,
      activos: { c4: enciende(f, R8.chilla, 36) },
      luces: [resplandor(C4, enciende(f, R8.chilla, 36)), rellenoWarden(W8, sale)],
      ondas: f >= R8.chilla ? [chillido(C4, f - R8.chilla)] : [],
      particulas,
      ...ciudad(0.95),
    };
  },
  Capa: () => (
    <>
      <Aviso n={useCurrentFrame() >= R8.chilla + 1 ? 4 : 3} desde={-100} ultimo={R8.chilla + 1} hasta={58} />
      <Titular texto="EL WARDEN" desde={R8.nombre} resalta="WARDEN" escala={1.25} />
    </>
  ),
  sonidos: () => [...en([R8.chilla - 1], "chillido", 0.8), ...en([R8.tiembla[0] + 2], "retumbo", 0.6), ...en([R8.sale[0] + 4], "retumbo", 0.4), ...en([R8.ruge], "rugido", 0.6)],
};

// ================================================================= 9. Es ciego, pero te encuentra por el ruido.
// voz: «Es ciego» 27,64–28,18 s → f 5–22 · «por el ruido» ≈ 29,1 s → f 50
const P9: V3 = [P8[0] - 0.7, 0, P8[2]];
const R9 = { paso: 26, siente: 42 };
export const EsCiego: Animacion = {
  plano: (f, d) => {
    const t = easeIO(clamp(f / d));
    const siente = easeIO(clamp((f - R9.siente) / 8));
    const giraCabeza = easeIO(clamp((f - R9.siente - 4) / 12));
    const pose: PoseWarden = f < R9.siente ? POSE_W.quieto(f + 112) : { ...POSE_W.olfatea(f, siente), cabeza: [0.25 * siente, -0.12 * giraCabeza] };
    return {
      pos: mezclaV([7.3, 1.5, 3.9], [7.6, 1.6, 3.4], t), mira: [10.8, 2.0, 0.4], kV: 1.25, fovV: 66,
      pico: pico(P9, Math.PI / 2, POSE.susto(f, 0.5), { susto: true }),
      warden: warden(W8, -Math.PI / 2, pose, { siente, latido: f + 112 }),
      luces: [rellenoWarden(W8)],
      ondas: f >= R9.paso ? [{ tipo: "suelo", pos: [P9[0], 0, P9[2]], edad: f - R9.paso, n: 3, alcance: 5.4, vida: 30 }] : [],
      ...ciudad(0.85),
    };
  },
  Capa: () => <Titular texto="ES CIEGO" desde={4} resalta="CIEGO" />,
  sonidos: () => [...en([4, 30], "latido", 0.55), ...en([R9.paso], "paso", 0.4), ...en([R9.siente], "sensor", 0.45)],
};

// ================================================================= 10. Pico no tuvo ninguna oportunidad.
// voz: 29,92–31,81 s → f 5–62 · «ninguna oportunidad» ≈ f 32–62
const R10 = { gira: 4, carga: [8, 32], golpe: 34, poof: 44, negro: 54 };
export const SinOportunidad: Animacion = {
  plano: (f, d) => {
    const t = easeIO(clamp(f / d));
    const huye = easeIO(clamp((f - R10.gira) / 8));
    const xP = lerp(P9[0], P9[0] - 1.4, clamp((f - 10) / 26)) - 0.9 * easeIO(clamp((f - R10.golpe) / 8));
    const carga = easeIO(clamp((f - R10.carga[0]) / (R10.carga[1] - R10.carga[0])));
    const xW = lerp(W8[0], P9[0] + 1.25, carga);
    const g = clamp((f - (R10.golpe - 13)) / 24);
    const poseW = f < R10.golpe - 13 ? POSE_W.andar(f, 1.3) : POSE_W.golpe(g);
    const tumba = easeIO(clamp((f - R10.golpe) / 10)) * 1.3;
    const destello = f >= R10.golpe ? Math.max(0, 0.85 * (1 - (f - R10.golpe) / 9)) : 0;
    return {
      pos: mezclaV([6.6, 2.2, 7.3], [6.3, 2.0, 6.7], t), mira: [7.4, 1.35, 0.5], miraV: [6.6, 1.35, 0.5], kV: 1.5, fovV: 70,
      pico: f < R10.poof ? pico([xP, 0, P9[2]], lerp(Math.PI / 2, -Math.PI / 2, huye), f < R10.golpe ? POSE.correr(f) : POSE.susto(f, 0.8), { susto: true, tumba, lampara: f < R10.golpe + 4 }) : undefined,
      warden: warden([xW, 0, W8[2]], -Math.PI / 2, poseW, { siente: 1, latido: f + 181, ruge: f < 12 ? clamp(f / 5) * (1 - clamp((f - 8) / 4)) : 0 }),
      particulas: f >= R10.poof ? [{ tipo: "vapor", pos: [xP, 0.6, P9[2]], edad: f - R10.poof, n: 24, radio: 0.75, semilla: 99, fuerza: 0.9 }] : [],
      luces: [rellenoWarden([xW, 0, W8[2]])],
      temblor: f >= R10.golpe && f < R10.golpe + 8 ? 0.12 : 0,
      destello,
      negro: easeIO(clamp((f - R10.negro) / (d - R10.negro - 1))),
      ...ciudad(0.85),
    };
  },
  sonidos: () => [...en([R10.carga[0]], "rugido", 0.4), ...en(cada(R10.carga[0] + 4, R10.golpe - 8, 9), "paso", 0.4), ...en([R10.golpe], "golpe", 0.55), ...en([R10.poof], "muerte", 0.6)],
};

// ================================================================= 11. En una ciudad antigua, camina siempre agachado: así el sculk no te detecta.
// voz: «camina siempre agachado» 33,51–34,71 s → f 43–79 · «no te detecta» ≈ 35,9–36,7 s → f 115–138
const S4 = SENSORES.s4;
const R11 = { titular: 44, check: 112, x0: -16.2, x1: -9.4 };
const x11 = (f: number, d: number) => lerp(R11.x0, R11.x1, clamp((f - 4) / (d - 4)));
export const CaminaAgachado: Animacion = {
  plano: (f, d) => {
    const x = x11(f, d);
    return {
      pos: [x + 4.2, 1.7, -1.4], mira: [x - 0.2, 0.55, 1.1], kV: 1.35, fovV: 64,
      pico: pico([x, 0, 1.0], Math.PI / 2, POSE.sigilo(f)),
      negro: 1 - easeIO(clamp(f / 10)),
      ...ciudad(),
    };
  },
  Capa: ({ plano, dur }) => {
    const f = useCurrentFrame();
    return (
      <>
        <Titular texto="CAMINA AGACHADO" desde={R11.titular} resalta="AGACHADO" color={COLORES.principal} />
        <Check plano={plano(f)} en={[S4[0], 1.05, S4[2]]} tam={120} p={clamp((f - R11.check) / 12)} />
        {void dur}
      </>
    );
  },
  sonidos: () => en([R11.check], "acierto", 0.5),
};

// ================================================================= 12. Y si aparece el Warden, lanza una bola de nieve lejos: irá a buscar el ruido.
// voz: «Y si aparece el Warden» 37,04–38,01 s → f 5–34 · «lanza» ≈ 38,3 s → f 43 · «lejos» ≈ 39,5 s → f 79 · «irá a buscar el ruido» 40,10–41,07 s → f 97–126
const P12: V3 = [-9.4, 0, 1.0];
const L12: V3 = [1.0, 0, -6.0];
const R12 = { llega: 34, lanza: [34, 58], suelta: 47, cae: 80, gira: [84, 98], va: 98, titular: 42 };
const W12a: V3 = [-0.6, 0, 0.3], W12b: V3 = [-3.4, 0, 0.3];
const bola = (f: number): V3 => {
  const t = clamp((f - R12.suelta) / (R12.cae - R12.suelta));
  const ini: V3 = [P12[0] + 0.45, 1.45, P12[2] - 0.3];
  return [lerp(ini[0], L12[0], t), lerp(ini[1], 0.12, t) + 5.2 * t * (1 - t), lerp(ini[2], L12[2], t)];
};
export const BolaDeNieve: Animacion = {
  plano: (f, d) => {
    // el Warden entra por la calle, se para, oye la bola y va hacia el ruido
    const entra = easeIO(clamp(f / R12.llega));
    const gira = easeIO(clamp((f - R12.gira[0]) / (R12.gira[1] - R12.gira[0])));
    const va = clamp((f - R12.va) / (d - R12.va));
    const wPos: V3 = f < R12.va ? mezclaV(W12a, W12b, entra) : mezclaV(W12b, mezclaV(W12b, L12, 0.6), va);
    const giroW = lerp(-Math.PI / 2, mirarA(W12b, L12), gira);
    const poseW = f < R12.llega ? POSE_W.andar(f) : f < R12.va ? POSE_W.olfatea(f, 0.6 + 0.4 * gira) : POSE_W.andar(f);
    const siente = f >= R12.cae ? Math.max(0, 1 - Math.max(0, f - R12.cae - 20) / 30) : 0;
    // Pico: agachado, lanza y se aleja despacio
    const g = clamp((f - R12.lanza[0]) / (R12.lanza[1] - R12.lanza[0]));
    const giroP = f < R12.lanza[0] ? Math.PI / 2 : lerp(Math.PI / 2, mirarA(P12, L12), easeIO(clamp((f - R12.lanza[0]) / 8)) * (1 - easeIO(clamp((f - 90) / 12))));
    const xP = f < 100 ? P12[0] : lerp(P12[0], P12[0] - 1.6, clamp((f - 100) / (d - 100)));
    const poseP = f < R12.lanza[0] ? POSE.sigilo(f, 0.2) : f < R12.lanza[1] ? POSE.lanzar(g) : f < 100 ? POSE.sigilo(f, 0.15) : POSE.sigilo(f);
    const vuela = f >= R12.suelta && f < R12.cae;
    const t = easeIO(clamp(f / d));
    return {
      pos: mezclaV([-6.5, 7.8, 10.5], [-6.0, 7.4, 9.8], t), mira: [-3.6, 0.6, -2.2], miraV: [-5.6, 0.6, -2.2], kV: 1, fovV: 84,
      pico: pico([xP, 0, P12[2]], f >= 100 ? -Math.PI / 2 : giroP, poseP, { mano: f < R12.suelta ? "bolaNieve" : null }),
      warden: warden(wPos, giroW, poseW, { siente, latido: f }),
      objetos: vuela ? [0, 1, 2, 3].map((k) => ({ obj: "bolaNieve" as const, pos: bola(f - 1.6 * k), rot: [0, 0.4, f * 0.3] as V3, escala: 0.85 * (1 - 0.22 * k), brillo: 0.6, neutro: 0.8 })) : [],
      ondas: [
        ...(f >= R12.cae ? [{ tipo: "suelo", pos: L12, edad: f - R12.cae, n: 3, alcance: 4.2, vida: 30 } as Onda] : []),
        ...(f < R12.llega ? pisadas(wPos, f, 15, 2.4) : f >= R12.va ? pisadas(wPos, f - R12.va, 15, 2.4) : []),
      ],
      particulas: f >= R12.cae ? [{ tipo: "fragmentos", pos: [L12[0], 0.15, L12[2]], edad: f - R12.cae, n: 14, color: "#F2F6FA", semilla: 120, fuerza: 0.8 }] : [],
      ...ciudad(),
    };
  },
  Capa: () => <Titular texto="BOLA DE NIEVE" desde={R12.titular} resalta="BOLA DE NIEVE" color={COLORES.principal} />,
  sonidos: () => [
    ...en(cada(2, R12.llega, 15), "paso", 0.35), ...en([R12.suelta], "lanzar", 0.6), ...en([R12.cae], "nieve", 0.7),
    ...en([R12.cae + 4], "sensor", 0.4), ...en(cada(R12.va + 2, 134, 15), "paso", 0.3),
  ],
};

// ================================================================= 13. ¿Te has cruzado alguna vez con el Warden?
// voz: 41,55–43,22 s → f 7–57
const P13: V3 = [MIRADOR[0], MIRADOR[1], 0.6];
const CAM13: V3 = [-23.2, 5.45, 4.5];
const wardenLejos = (f: number) => warden([-9 + 0.5 * Math.sin(f / 60), 0, -2.5], mirarA([-9, 0, -2.5], [-16, 0, 2]) + 0.4 * Math.sin(f / 40), POSE_W.olfatea(f, 0.5), { latido: f });
export const TeHasCruzado: Animacion = {
  plano: (f, d) => {
    const t = easeIO(clamp(f / d));
    const k = Math.sin(Math.PI * clamp((f - 10) / 40));
    return {
      pos: mezclaV(CAM13, [-22.8, 5.35, 4.1], t), mira: [-18.7, 5.3, -0.6], miraV: [-18.7, 3.6, -0.6], kV: 1, fovV: 90,
      pico: pico(P13, mirarA(P13, CAM13), f < 10 ? POSE.reposo(f) : POSE.encoger(f, k)),
      warden: wardenLejos(f + 1240),
      luces: [rellenoWarden([-9, 0, -2.5], 0.8)],
      ...ciudad(),
    };
  },
  Capa: () => <Titular texto={"¿TE HAS CRUZADO\nCON EL WARDEN?"} desde={3} resalta="WARDEN" />,
};

// ================================================================= 14. Cuéntamelo en comentarios, y sígueme para la próxima historia.
// voz: «Cuéntamelo en comentarios» 43,61–44,63 s → f 6–36 · «sígueme» ≈ 45,0 s → f 47
export const Siguenos: Animacion = {
  plano: (f, d) => {
    const t = easeIO(clamp(f / d));
    return {
      pos: mezclaV([-22.8, 5.35, 4.1], [-22.3, 5.25, 3.6], t), mira: mezclaV([-18.7, 5.3, -0.6], [-17.2, 5.3, 0.7], easeIO(clamp((f - 10) / 30))), miraV: [-18.7, 3.6, -0.6], kV: 1, fovV: 90,
      pico: pico(P13, mirarA(P13, CAM13), f < 8 ? POSE.reposo(f) : POSE.saludar(f)),
      warden: wardenLejos(f + 1303),
      luces: [rellenoWarden([-9, 0, -2.5], 0.8)],
      negro: easeIO(clamp((f - (d - 14)) / 13)),
      ...ciudad(),
    };
  },
  Capa: () => (
    <>
      <Titular texto="CUÉNTAMELO" desde={3} hasta={38} resalta="CUÉNTAMELO" color={COLORES.principal} />
      <BotonSeguir desde={46} />
    </>
  ),
  sonidos: () => en([46], "brillo", 0.45),
};

export const ANIMACIONES: Record<string, Animacion> = {
  CiudadBajoTusPies, CiudadAntigua, PisaChillador, TodoMasOscuro, SiguioCorriendo, OtroChillido, YOtro,
  SaleElWarden, EsCiego, SinOportunidad, CaminaAgachado, BolaDeNieve, TeHasCruzado, Siguenos,
};
