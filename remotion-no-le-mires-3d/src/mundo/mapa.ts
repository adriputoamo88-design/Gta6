// El mundo de la historia, bloque a bloque: un bosque cruzado por un camino de tierra que lleva al río.
// Junto al río está la casa de Pico, a medio terminar: le falta el alero del tejado que da al camino.
//  - El camino va de oeste a este (eje x) por z = 0. La casa está al sur del camino, con la puerta mirando al río.
//  - El enderman aparece entre los árboles, al noroeste (z negativa).
//  - El río corre de norte a sur entre x = 11 y x = 15.
//  - Al oeste de la casa hay un refugio con el techo a dos bloques del suelo.
// Solo se guardan los bloques que pueden verse (los que tocan aire o un bloque que no es entero).
import { TIPOS, type NombreTipo } from "./bloques";
import type { V3 } from "./tipos";

export type Bloque = {
  id: number;
  x: number; y: number; z: number;
  tipo: NombreTipo;
  /** Factor de luz (< 1 = más oscuro). */
  sombra?: number;
  /** Bloque dinámico: se ve cuando desde ≤ progreso[grupo] < hasta. */
  grupo?: string; desde?: number; hasta?: number;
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
  const d = TIPOS[t] as { forma: string; transparente?: boolean; recorte?: boolean };
  return d.forma === "cubo" && !d.transparente;
};
const pone = (x: number, y: number, z: number, tipo: NombreTipo, extra?: Partial<Bloque>) => {
  const k = clave(x, y, z);
  if (entero(tipo)) { celdas.set(k, { tipo, extra }); sueltos.delete(k); }
  else { celdas.delete(k); sueltos.set(k, { x, y, z, tipo, extra }); }
};
const ocupado = (x: number, y: number, z: number) => celdas.has(clave(x, y, z)) || sueltos.has(clave(x, y, z));
const caja = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, tipo: (x: number, y: number, z: number) => NombreTipo) => {
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) pone(x, y, z, tipo(x, y, z));
};

// ================================================================= lugares de la historia
export const LIMITES = { x0: -46, x1: 40, z0: -36, z1: 26 };
/** El río: agua entre x0 y x1 (bloques), superficie en y = SUPERFICIE. */
export const RIO = { x0: 11, x1: 15, superficie: -0.14, fondo: -2 };
/** Camino de tierra (z entre -1 y 1) desde el oeste hasta la orilla. */
export const CAMINO = { z: 0, x0: -46, x1: 9 };
/** La casa de Pico, al sur del camino y junto al río. Paredes de 3 bloques (y 0–2) y tejado a dos aguas. La puerta da al río (este). */
export const CASA = { x0: 1, x1: 6, z0: 3, z1: 8 };
/** El hueco del tejado: el último bloque que le falta (alero norte, el que da al camino). */
export const HUECO: V3 = [2, 3, CASA.z0 - 1];
/** Bloques del alero que Pico pone al anochecer (en este orden). */
export const ALERO = [5, 4, 3];
/** La puerta (pared este). */
export const PUERTA: V3 = [CASA.x1, 0, 5];
/** Donde Pico se para a poner el último bloque (en el camino, mirando al tejado). */
export const PICO0: V3 = [2.0, 0, -0.1];
/** Donde está el enderman: entre los árboles, al noroeste. */
export const ENDER0: V3 = [-5.5, 0, -8.5];
/** Refugio de dos bloques de alto (para el consejo). */
export const REFUGIO = { x0: -10, x1: -8, z0: 4, z1: 6, techo: 2 };
/** Huerto de calabazas, entre la casa y el río. */
export const CALABAZAS: V3[] = [[8, 0, 7], [9, 0, 8], [8, 0, 9], [7, 0, 9]];

const enRio = (x: number) => x >= RIO.x0 && x <= RIO.x1;
const enCamino = (x: number, z: number) => Math.abs(z - CAMINO.z) <= 1 && x >= CAMINO.x0 && x <= CAMINO.x1;
const enCasa = (x: number, z: number) => x >= CASA.x0 - 1 && x <= CASA.x1 + 1 && z >= CASA.z0 - 1 && z <= CASA.z1 + 1;
const enRefugio = (x: number, z: number) => x >= REFUGIO.x0 && x <= REFUGIO.x1 && z >= REFUGIO.z0 && z <= REFUGIO.z1;

// ---------------------------------------------------------------- el suelo: hierba, la orilla de arena y el lecho del río
for (let x = LIMITES.x0; x <= LIMITES.x1; x++) for (let z = LIMITES.z0; z <= LIMITES.z1; z++) {
  if (enRio(x)) {
    pone(x, RIO.fondo - 1, z, ruido(x, 0, z, 3) > 0.35 ? "grava" : "arena");
    continue;
  }
  const orilla = x === RIO.x0 - 1 || x === RIO.x1 + 1 || (x === RIO.x0 - 2 && ruido(x, 0, z, 4) > 0.5) || (x === RIO.x1 + 2 && ruido(x, 0, z, 5) > 0.55);
  pone(x, -1, z, orilla ? "arena" : "hierba");
  // paredes del cauce
  if (x === RIO.x0 - 1 || x === RIO.x1 + 1) for (let yy = -2; yy >= RIO.fondo - 1; yy--) pone(x, yy, z, yy === -2 ? "arena" : "tierra");
}
// el camino de tierra (una capa fina sobre la hierba)
for (let x = CAMINO.x0; x <= CAMINO.x1; x++) for (let z = -1; z <= 1; z++) {
  if (Math.abs(z) === 1 && ruido(x, 0, z, 6) > 0.7) continue;
  pone(x, 0, z, "camino");
}
// un caminito de la puerta al río
for (let x = CASA.x1 + 1; x <= RIO.x0 - 2; x++) for (let z = 4; z <= 6; z++) if (!(Math.abs(z - 5) === 1 && ruido(x, 1, z, 6) > 0.6)) pone(x, 0, z, "camino");

// ---------------------------------------------------------------- árboles
const arboles: [number, number, number][] = [];
const arbol = (x: number, z: number, alto: number, base = 0) => {
  for (let y = base; y < base + alto; y++) pone(x, y, z, "troncoRoble");
  const top = base + alto;
  for (let y = top - 2; y <= top + 1; y++) {
    const r = y < top ? 2 : 1;
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
      if (dx === 0 && dz === 0 && y < top) continue;
      const esquina = Math.abs(dx) === r && Math.abs(dz) === r;
      if (esquina && (y === top + 1 || ruido(x + dx, y, z + dz, 7) > 0.45)) continue;
      if (!ocupado(x + dx, y, z + dz)) pone(x + dx, y, z + dz, "hojas");
    }
  }
  arboles.push([x, z, alto]);
};
/** Zonas sin árboles: el camino, el río, el claro del enderman, la casa, el huerto y el refugio. */
const libre = (x: number, z: number) => {
  if (Math.abs(z) <= 4 && x <= 10) return false;
  if (x >= -16 && x <= 12 && z > 0 && z <= 13) return false;
  if (x >= RIO.x0 - 4 && x <= RIO.x1 + 3) return false;
  if (Math.hypot(x - ENDER0[0], z - ENDER0[2]) < 3.2) return false;
  // delante de la casa, al norte del camino (por ahí van las cámaras)
  if (x >= 2 && x <= 10 && z >= -9) return false;
  return true;
};
// los árboles que enmarcan al enderman
arbol(-9, -8, 5); arbol(-2, -9, 6); arbol(-6, -12, 5); arbol(-12, -5, 5); arbol(0, -5, 5);
// los árboles del bosque, en una rejilla con saltos
for (let gx = LIMITES.x0 + 2; gx <= LIMITES.x1 - 2; gx += 5) for (let gz = LIMITES.z0 + 2; gz <= LIMITES.z1 - 2; gz += 5) {
  const x = gx + Math.floor(ruido(gx, 1, gz, 8) * 3) - 1;
  const z = gz + Math.floor(ruido(gx, 2, gz, 9) * 3) - 1;
  if (!libre(x, z) || ruido(gx, 3, gz, 10) < 0.2) continue;
  if (arboles.some(([ax, az]) => Math.abs(ax - x) < 4 && Math.abs(az - z) < 4)) continue;
  arbol(x, z, 4 + Math.floor(ruido(x, 4, z, 11) * 3));
}
// hierba alta por el bosque
for (let x = LIMITES.x0; x <= LIMITES.x1; x++) for (let z = LIMITES.z0; z <= LIMITES.z1; z++) {
  if (enRio(x) || x === RIO.x0 - 1 || x === RIO.x1 + 1 || enCamino(x, z) || enCasa(x, z) || enRefugio(x, z)) continue;
  if (ocupado(x, 0, z) || ruido(x, 5, z, 12) < 0.86) continue;
  if (Math.hypot(x - PICO0[0], z - PICO0[2]) < 2.5 || Math.hypot(x - ENDER0[0], z - ENDER0[2]) < 1.5) continue;
  if (x >= CASA.x1 && x <= RIO.x0 && z >= 2 && z <= 10) continue;
  pone(x, 0, z, "hierbaAlta");
}

// ---------------------------------------------------------------- la casa de Pico (a medio terminar: le falta el alero del tejado)
{
  const { x0, x1, z0, z1 } = CASA;
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = 0; y <= 2; y++) {
    const borde = x === x0 || x === x1 || z === z0 || z === z1;
    if (!borde) continue;
    const esquina = (x === x0 || x === x1) && (z === z0 || z === z1);
    pone(x, y, z, esquina ? "troncoRoble" : "tablonesRoble");
  }
  // ventanas encendidas: dos al camino (norte), una al oeste y una al río
  for (const [x, y, z] of [[x0 + 3, 1, z0], [x0 + 1, 1, z0], [x0, 1, z0 + 3], [x1, 1, z1 - 1]] as V3[]) {
    pone(x, y, z, "ventana");
    LUCES_FIJAS.push({ pos: [x + (x === x0 ? -0.9 : x === x1 ? 0.9 : 0), y + 0.5, z + (z === z0 ? -0.9 : 0)], color: [1.0, 0.72, 0.36], radio: 4.2, fuerza: 0.7, parpadeo: 0.03 });
  }
  // la puerta, en la pared que da al río
  pone(PUERTA[0], 0, PUERTA[2], "puertaAbajoE"); pone(PUERTA[0], 1, PUERTA[2], "puertaArribaE");
  // tejado a dos aguas (cumbrera de oeste a este); los frontones se cierran con tablones
  for (let k = 0; k <= 3; k++) for (let z = z0 - 1 + k; z <= z1 + 1 - k; z++) for (let x = x0 - 1; x <= x1 + 1; x++) {
    if (k < 3 && z > z0 - 1 + k && z < z1 + 1 - k) {
      if ((x === x0 || x === x1) && k < 3) pone(x, 3 + k, z, "tablonesRoble");
      continue;
    }
    const y = 3 + k;
    // el alero norte se termina al anochecer y el hueco es el último bloque
    if (k === 0 && z === z0 - 1 && x === HUECO[0]) { pone(x, y, z, "tablonesOscuros", { grupo: "ultimo", desde: 0.5 }); continue; }
    const i = k === 0 && z === z0 - 1 ? ALERO.indexOf(x) : -1;
    if (i >= 0) { pone(x, y, z, "tablonesOscuros", { grupo: "alero", desde: (i + 0.5) / ALERO.length }); continue; }
    pone(x, y, z, "tablonesOscuros");
  }
  // un farol junto a la puerta
  pone(x1 + 1, 0, PUERTA[2] - 1, "farol");
  LUCES_FIJAS.push({ pos: [x1 + 1, 0.4, PUERTA[2] - 1], color: [1.0, 0.75, 0.4], radio: 5, fuerza: 0.85, parpadeo: 0.05 });
}
// el huerto de calabazas
for (const [x, y, z] of CALABAZAS) pone(x, y, z, "calabaza");

// ---------------------------------------------------------------- el refugio: un techo a dos bloques del suelo (el enderman no cabe)
{
  const { x0, x1, z0, z1, techo } = REFUGIO;
  // pared de piedra al fondo (norte) y el techo; por delante queda abierto
  for (let x = x0 - 1; x <= x1 + 1; x++) for (let y = 0; y < techo; y++) pone(x, y, z0 - 1, x === x0 - 1 || x === x1 + 1 ? "troncoRoble" : "piedraLadrillo");
  for (let x = x0 - 1; x <= x1 + 1; x++) for (let z = z0 - 1; z <= z1 + 1; z++) pone(x, techo, z, "tablonesOscuros");
  // un farol dentro
  pone(x0 - 1, 0, z0, "farol");
  LUCES_FIJAS.push({ pos: [x0 - 1, 0.5, z0], color: [1.0, 0.75, 0.4], radio: 4.5, fuerza: 0.8, parpadeo: 0.05 });
}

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

/** Altura del suelo (donde se apoyan los pies) en una columna. */
export const sueloEn = (x: number) => (enRio(Math.round(x)) ? RIO.fondo : 0);
/** true si el punto está en un bloque de aire (para comprobar que la cámara no se mete en un bloque). */
const SOLIDOS = new Set([...celdas.keys()]);
export const esAire = (x: number, y: number, z: number) => !SOLIDOS.has(clave(Math.round(x), Math.floor(y), Math.round(z)));
