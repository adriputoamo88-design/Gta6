// El mundo de la historia, bloque a bloque: la oscuridad profunda.
//  - LA BAJADA (al oeste): una escalera de minero excavada en la roca. Arriba, dos antorchas cálidas; abajo, solo el
//    resplandor azul del sculk.
//  - LA CUEVA: una caverna alargada (eje x) con el suelo casi entero de sculk, columnas de pizarra profunda, estalactitas
//    y estalagmitas, sensores repartidos y cuatro chilladores en el camino de Pico (z ≈ 0).
//  - El Warden sale del suelo al este del cuarto chillador.
// Solo se guardan los bloques que pueden verse (los que tocan aire o un bloque que no es entero).
import { TIPOS, type NombreTipo } from "./bloques";
import type { V3 } from "./tipos";

export type Bloque = {
  id: number;
  x: number; y: number; z: number;
  tipo: NombreTipo;
  /** Bloque dinámico: se ve cuando desde ≤ progreso[grupo] < hasta. */
  grupo?: string; desde?: number; hasta?: number;
  /** Factor de luz (< 1 = más oscuro). */
  sombra?: number;
  /** Nombre del bloque para iluminarlo cuando se activa (sensores y chilladores): plano.activos[clave]. */
  clave?: string;
};
export type Luz = { pos: V3; color: [number, number, number]; radio: number; fuerza: number; parpadeo?: number; /** false = luz de relleno, sin halo visible. */ halo?: boolean };

const ruido = (x: number, y: number, z: number, s = 0) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + s * 19.3) * 43758.5453;
  return v - Math.floor(v);
};
const clave = (x: number, y: number, z: number) => `${x},${y},${z}`;

export const BLOQUES: Bloque[] = [];
export const LUCES_FIJAS: Luz[] = [];

// ---------------------------------------------------------------- construcción: celdas enteras y bloques sueltos
type Celda = { tipo: NombreTipo; extra?: Partial<Bloque> };
const celdas = new Map<string, Celda>();
const sueltos = new Map<string, { x: number; y: number; z: number; tipo: NombreTipo; extra?: Partial<Bloque> }>();
const entero = (t: NombreTipo) => {
  const d = TIPOS[t] as { forma: string; transparente?: boolean };
  return d.forma === "cubo" && !d.transparente;
};
const pone = (x: number, y: number, z: number, tipo: NombreTipo, extra?: Partial<Bloque>) => {
  const k = clave(x, y, z);
  if (entero(tipo)) { celdas.set(k, { tipo, extra }); sueltos.delete(k); }
  else { celdas.delete(k); sueltos.set(k, { x, y, z, tipo, extra }); }
};
const ocupado = (x: number, y: number, z: number) => celdas.has(clave(x, y, z)) || sueltos.has(clave(x, y, z));

// ================================================================= la bajada: escalera de minero
/** Altura del suelo de la bajada: 12 bloques arriba en x = −38 y 0 al llegar a la cueva (x = −26). */
export const BAJADA = { arriba: -38, abajo: -26, alto: 12 };
export const sueloBajada = (x: number) => Math.max(0, Math.min(BAJADA.alto, BAJADA.abajo - Math.floor(x)));
const enBajada = (x: number, y: number, z: number) =>
  x >= -44 && x <= BAJADA.abajo + 1 && Math.abs(z) <= 1 && y >= sueloBajada(x) && y <= sueloBajada(x) + 3;

// ================================================================= la cueva
export const CUEVA = { c: [-1, 0, 0] as V3, r: [31, 11, 14] as V3 };
const enCueva = (x: number, y: number, z: number) => {
  if (y < 0) return false;
  const [cx, cy, cz] = CUEVA.c, [rx, ry, rz] = CUEVA.r;
  // techo ondulado y paredes irregulares
  const ond = 0.85 + 0.3 * ruido(Math.floor(x / 4), Math.floor(y / 3), Math.floor(z / 4), 5);
  const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
  return d * ond < 1;
};
/** Columnas de pizarra profunda (del suelo al techo). */
export const COLUMNAS: [number, number, number][] = [[-17, -7, 1], [-6, -9, 1], [8, 7, 1], [18, -6, 1], [-12, 8, 0], [2, -10, 0]];
const enColumna = (x: number, z: number) => COLUMNAS.some(([cx, cz, r]) => Math.max(Math.abs(x - cx), Math.abs(z - cz)) <= r);
export const esAire = (x: number, y: number, z: number) => (enCueva(x, y, z) && !enColumna(x, z)) || enBajada(x, y, z);

{
  const vecinos: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (let x = -46; x <= 34; x++) for (let y = -1; y <= 17; y++) for (let z = -17; z <= 17; z++) {
    if (esAire(x, y, z)) continue;
    if (!vecinos.some(([a, b, c]) => esAire(x + a, y + b, z + c))) continue;
    // el suelo de la cueva es casi todo sculk; las paredes y el techo, pizarra profunda con manchas
    const sueloCueva = enCueva(x, y + 1, z) && !enBajada(x, y + 1, z);
    const r = ruido(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 8);
    let tipo: NombreTipo = "pizarraProfunda";
    if (sueloCueva) tipo = r > 0.22 ? "sculk" : "pizarraProfunda";
    else if (x > -30 && ruido(x, y, z, 6) > 0.72) tipo = "sculk";
    if (enBajada(x, y + 1, z) && x < -31) tipo = ruido(x, y, z, 9) > 0.5 ? "piedra" : "pizarraProfunda";
    pone(x, y, z, tipo);
  }
}

// antorchas en la parte alta de la bajada (luz cálida)
const antorcha = (x: number, z: number) => {
  const y = sueloBajada(x);
  pone(x, y, z, "antorcha");
  LUCES_FIJAS.push({ pos: [x, y + 0.45, z], color: [1.0, 0.68, 0.32], radio: 6.5, fuerza: 0.9, parpadeo: 0.1 });
};
antorcha(-37, 1); antorcha(-33, -1);

// sensores y chilladores de sculk (se iluminan con plano.activos[clave])
export const CHILLADORES: Record<string, V3> = { c1: [-15, 0, 0], c2: [-8, 0, 1], c3: [-2, 0, -1], c4: [4, 0, 0] };
export const SENSORES: Record<string, V3> = {
  s1: [-21, 0, 2], s2: [-11, 0, -3], s3: [-5, 0, 3], s4: [0, 0, 4], s5: [7, 0, -3], s6: [12, 0, 3], s7: [-19, 0, -3], s8: [14, 0, -4],
};
for (const [k, [x, y, z]] of Object.entries(CHILLADORES)) pone(x, y, z, "chillador", { clave: k });
for (const [k, [x, y, z]] of Object.entries(SENSORES)) pone(x, y, z, "sensor", { clave: k });
// dos chilladores más, lejos del camino
for (const [x, z] of [[15, 5], [-13, -6]]) pone(x, 0, z, "chillador");

/** Dónde sale el Warden y dónde cae la bola de nieve. */
export const SALIDA_WARDEN: V3 = [10, 0, 0.5];
export const CAE_BOLA: V3 = [9, 0, -9];
/** Dónde espera el Warden en el gancho y en el final (mirando hacia la bajada). */
export const ACECHO: V3 = [-13.5, 0, 0];

// alfombras de sculk, estalagmitas y estalactitas
/** Zonas despejadas (sin estalagmitas ni alfombras): [x, z, radio]. */
export const DESPEJADO: [number, number, number][] = [
  [SALIDA_WARDEN[0], SALIDA_WARDEN[2], 3.5], [CAE_BOLA[0], CAE_BOLA[2], 2.5], [-12.5, -4.5, 2.5], [-8, 7, 2.5], [-3, 0, 3.5],
];
const libre = (x: number, z: number) => {
  if (Math.abs(z) <= 2 && x > -28) return false; // el camino de Pico
  return !DESPEJADO.some(([cx, cz, r]) => Math.hypot(x - cx, z - cz) < r);
};
for (let x = -28; x <= 29; x++) for (let z = -13; z <= 13; z++) {
  if (!enCueva(x, 0, z) || enColumna(x, z) || ocupado(x, 0, z)) continue;
  const r = ruido(x, 0, z, 13);
  if (r > 0.86 && libre(x, z)) pone(x, 0, z, "sculkCapa");
  else if (r < 0.035 && libre(x, z)) pone(x, 0, z, "estalagmita");
}
for (let x = -26; x <= 28; x++) for (let z = -12; z <= 12; z++) {
  if (enColumna(x, z) || ruido(x, 7, z, 14) < 0.9) continue;
  // el primer bloque de techo encima del suelo
  let y = 1;
  while (y < 16 && enCueva(x, y, z)) y++;
  if (y >= 16 || y < 4) continue;
  // la mitad son dobles: una base gruesa pegada al techo y una punta debajo
  if (ruido(x, 8, z, 15) > 0.5 && y - 2 > 3) { pone(x, y - 1, z, "estalactitaBase"); pone(x, y - 2, z, "estalactitaPunta"); }
  else pone(x, y - 1, z, "estalactita");
}

// resplandor del sculk: luces de relleno azules repartidas por el suelo (sin halo)
for (const [x, z] of [[-20, -5], [-14, 5], [-7, -4], [-1, 6], [5, -6], [11, 5], [17, -2], [23, 4], [-24, 0], [0, 0], [9, -10], [-10, 10]] as [number, number][])
  LUCES_FIJAS.push({ pos: [x, 1.2, z], color: [0.16, 0.55, 0.85], radio: 7, fuerza: 0.32, halo: false });

// ---------------------------------------------------------------- volcado: solo lo que se ve
{
  const vecinos: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const [k, c] of celdas) {
    const [x, y, z] = k.split(",").map(Number);
    if (!vecinos.some(([a, b, d]) => !celdas.has(clave(x + a, y + b, z + d)))) continue;
    BLOQUES.push({ id: BLOQUES.length, x, y, z, tipo: c.tipo, ...c.extra });
  }
  for (const b of sueltos.values()) BLOQUES.push({ id: BLOQUES.length, x: b.x, y: b.y, z: b.z, tipo: b.tipo, ...b.extra });
}
