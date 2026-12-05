// El mundo de la historia, bloque a bloque: una pradera rodeada de colinas y árboles.
//  - En el centro, la torre de piedra que Pico lleva tres noches construyendo (crece en la cámara rápida).
//  - Al este, la casa de Pico: paredes de tablones, ventanas de cristal, una puerta al sur, la cama y un farol dentro.
//  - Un camino de tierra une la torre con la puerta de la casa.
//  - El sol sale por el este (+x), detrás de las colinas.
// Solo se guardan los bloques que pueden verse (los que tocan aire o un bloque que no es entero).
import { TIPOS, type NombreTipo } from "./bloques";
import type { V3 } from "./tipos";

export type Bloque = {
  id: number;
  x: number; y: number; z: number;
  tipo: NombreTipo;
  /** Factor de luz (< 1 = más oscuro). */
  sombra?: number;
  /** Capa de la torre (crece en la cámara rápida). */
  torre?: number;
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
  return d.forma === "cubo" && !d.transparente && !d.recorte;
};
const pone = (x: number, y: number, z: number, tipo: NombreTipo, extra?: Partial<Bloque>) => {
  const k = clave(x, y, z);
  if (entero(tipo)) { celdas.set(k, { tipo, extra }); sueltos.delete(k); }
  else { celdas.delete(k); sueltos.set(k, { x, y, z, tipo, extra }); }
};
const quita = (x: number, y: number, z: number) => { const k = clave(x, y, z); celdas.delete(k); sueltos.delete(k); };
const ocupado = (x: number, y: number, z: number) => celdas.has(clave(x, y, z)) || sueltos.has(clave(x, y, z));

// ================================================================= lugares de la historia
export const LIMITES = { x0: -46, x1: 46, z0: -42, z1: 28 };
/** La torre de Pico: 3×3 bloques de ladrillo de piedra, 8 capas (la de arriba, y = 7). Pico trabaja encima (y = 8). */
export const TORRE = { x0: -6, x1: -4, z0: -4, z1: -2, capas: 8 };
export const CIMA: V3 = [(TORRE.x0 + TORRE.x1) / 2, TORRE.capas, (TORRE.z0 + TORRE.z1) / 2];
/** La casa: paredes de x0 a x1 y de z0 a z1 (exterior); dentro, de 5 a 9 y de −3 a 1. Techo a y = 4. */
export const CASA = { x0: 4, x1: 10, z0: -4, z1: 2, alto: 4 };
/** Hueco de la puerta (pared sur) y el punto de delante. */
export const PUERTA: V3 = [7, 0, CASA.z1];
/** La cama: cabecera al norte (z = −3) y pies en z = −2, pegada a la pared oeste. */
export const CAMA = { x: 5, cabeza: -3, pies: -2, alto: 0.5625 };
/** La ventana del este (por donde entra el sol). */
export const VENTANA_ESTE: V3 = [CASA.x1, 1.5, -1];
/** El farol de dentro, sobre una mesa. */
export const FAROL_DENTRO: V3 = [9, 1, -3];

// ---------------------------------------------------------------- el terreno: llano en el centro y colinas alrededor
const llano = (x: number, z: number) => x >= -30 && x <= 27 && z >= -26 && z <= 19;
/** Altura del terreno (en bloques) en cada columna. */
const altura = (x: number, z: number) => {
  if (llano(x, z)) return 0;
  // distancia al borde del llano
  const dx = x < -30 ? -30 - x : x > 27 ? x - 27 : 0;
  const dz = z < -26 ? -26 - z : z > 19 ? z - 19 : 0;
  const d = Math.max(dx, dz);
  const onda = 0.5 + 0.5 * Math.sin(x * 0.23 + 1.3) * Math.cos(z * 0.19 + 0.4);
  const h = Math.floor(Math.min(9, d * (0.45 + 0.45 * onda) + ruido(Math.floor(x / 3), 0, Math.floor(z / 3), 2) * 1.6));
  return Math.max(0, h);
};
for (let x = LIMITES.x0; x <= LIMITES.x1; x++) for (let z = LIMITES.z0; z <= LIMITES.z1; z++) {
  const h = altura(x, z);
  pone(x, h - 1, z, "hierba");
  for (let y = h - 2; y >= -2; y--) pone(x, y, z, y < h - 3 ? "piedra" : "tierra");
}

// ---------------------------------------------------------------- el camino de tierra: de la torre a la puerta de la casa
const CAMINO: [number, number][] = [];
for (let z = TORRE.z1 + 1; z <= 4; z++) CAMINO.push([-5, z]);
for (let x = -4; x <= PUERTA[0]; x++) CAMINO.push([x, 4]);
CAMINO.push([PUERTA[0], 3]);
for (const [x, z] of CAMINO) pone(x, 0, z, "camino");
const enCamino = (x: number, z: number) => CAMINO.some(([a, b]) => a === x && b === z);

// ---------------------------------------------------------------- la torre (cada bloque sabe en qué capa está)
for (let y = 0; y < TORRE.capas; y++) for (let x = TORRE.x0; x <= TORRE.x1; x++) for (let z = TORRE.z0; z <= TORRE.z1; z++) {
  // la capa de arriba está a medias (Pico la está terminando)
  if (y === TORRE.capas - 1 && x === TORRE.x1 && z === TORRE.z0) continue;
  pone(x, y, z, y === 0 ? "roca" : "piedraLadrillo", { torre: y });
}
// unos ladrillos apilados al pie de la torre y una mesa de trabajo
pone(-8, 0, -1, "piedraLadrillo"); pone(-8, 1, -1, "piedraLadrillo"); pone(-8, 0, 0, "piedraLadrillo");
pone(-3, 0, 0, "mesaTrabajo");

// ---------------------------------------------------------------- la casa de Pico
{
  const { x0, x1, z0, z1, alto } = CASA;
  // suelo de tablones
  for (let x = x0 + 1; x < x1; x++) for (let z = z0 + 1; z < z1; z++) { pone(x, -1, z, "tablonesRoble"); quita(x, 0, z); }
  // paredes
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = 0; y < alto; y++) {
    const borde = x === x0 || x === x1 || z === z0 || z === z1;
    if (!borde) continue;
    const esquina = (x === x0 || x === x1) && (z === z0 || z === z1);
    pone(x, y, z, esquina ? "troncoRoble" : y === 0 ? "roca" : "tablonesRoble");
  }
  // la puerta (hueco; la hoja de la puerta es una pieza aparte que se abre y se cierra)
  quita(PUERTA[0], 0, z1); quita(PUERTA[0], 1, z1);
  // ventanas de cristal
  for (const [x, z] of [[x1, -1], [x0, -1], [5, z1], [9, z1]] as [number, number][]) { pone(x, 1, z, "cristal"); pone(x, 2, z, "cristal"); }
  // techo plano por dentro y tejado escalonado por fuera
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) pone(x, alto, z, "tablonesOscuros");
  for (let k = 0; k <= 3; k++) for (let z = z0 - 1 + k; z <= z1 + 1 - k; z++) for (let x = x0 - 1; x <= x1 + 1; x++) {
    if (k < 3 && z > z0 - 1 + k && z < z1 + 1 - k) continue;
    pone(x, alto + 1 + k, z, "tablonesOscuros");
  }
  // la cama (cabecera al norte), una mesa con el farol y una alfombra
  pone(CAMA.x, 0, CAMA.cabeza, "camaCabeza"); pone(CAMA.x, 0, CAMA.pies, "camaPie");
  pone(FAROL_DENTRO[0], 0, FAROL_DENTRO[2], "tablonesRoble");
  pone(FAROL_DENTRO[0], 1, FAROL_DENTRO[2], "farol");
  LUCES_FIJAS.push({ pos: [FAROL_DENTRO[0], 1.4, FAROL_DENTRO[2]], color: [1.0, 0.74, 0.42], radio: 6.5, fuerza: 0.95, parpadeo: 0.04 });
  for (let x = 6; x <= 8; x++) for (let z = -2; z <= 0; z++) pone(x, 0, z, "alfombra");
  pone(9, 0, 1, "cofre");
  // un farol fuera, junto a la puerta
  pone(PUERTA[0] + 1, 0, z1 + 1, "farol");
  LUCES_FIJAS.push({ pos: [PUERTA[0] + 1, 0.45, z1 + 1], color: [1.0, 0.76, 0.42], radio: 4.6, fuerza: 0.8, parpadeo: 0.05 });
}

// ---------------------------------------------------------------- árboles
const arboles: [number, number][] = [];
const arbol = (x: number, z: number, alto: number) => {
  const base = altura(x, z);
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
  arboles.push([x, z]);
};
/** Zonas sin árboles: la torre, la casa, el camino y por donde va la cámara. */
const libre = (x: number, z: number) => {
  if (x >= -20 && x <= 20 && z >= -14 && z <= 16) return false;
  if (x >= 20 && z >= -12 && z <= 6) return false; // hacia el amanecer: que se vean las colinas
  return true;
};
// dos árboles que enmarcan la casa y la torre
arbol(14, -8, 5); arbol(-14, -9, 6); arbol(-17, 6, 5); arbol(15, 9, 5);
for (let gx = LIMITES.x0 + 2; gx <= LIMITES.x1 - 2; gx += 5) for (let gz = LIMITES.z0 + 2; gz <= LIMITES.z1 - 2; gz += 5) {
  const x = gx + Math.floor(ruido(gx, 1, gz, 8) * 3) - 1;
  const z = gz + Math.floor(ruido(gx, 2, gz, 9) * 3) - 1;
  if (!libre(x, z) || ruido(gx, 3, gz, 10) < 0.25) continue;
  if (arboles.some(([ax, az]) => Math.abs(ax - x) < 4 && Math.abs(az - z) < 4)) continue;
  arbol(x, z, 4 + Math.floor(ruido(x, 4, z, 11) * 3));
}

// ---------------------------------------------------------------- hierba alta y flores
for (let x = LIMITES.x0; x <= LIMITES.x1; x++) for (let z = LIMITES.z0; z <= LIMITES.z1; z++) {
  const y = altura(x, z);
  if (ocupado(x, y, z) || enCamino(x, z)) continue;
  if (x >= CASA.x0 - 1 && x <= CASA.x1 + 1 && z >= CASA.z0 - 1 && z <= CASA.z1 + 2) continue;
  if (x >= TORRE.x0 - 2 && x <= TORRE.x1 + 1 && z >= TORRE.z0 - 1 && z <= TORRE.z1 + 2) continue;
  const r = ruido(x, 5, z, 12);
  if (r > 0.88) pone(x, y, z, "hierbaAlta");
  else if (r > 0.865) pone(x, y, z, ruido(x, 6, z, 13) > 0.5 ? "florRoja" : "florAmarilla");
}

// ---------------------------------------------------------------- volcado: solo lo que se ve
{
  const vecinos: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const [k, c] of celdas) {
    const [x, y, z] = k.split(",").map(Number);
    // los bloques de la torre siempre se guardan: al crecer, quedan a la vista
    if (c.extra?.torre === undefined && !vecinos.some(([a, b, d]) => !celdas.has(clave(x + a, y + b, z + d)))) continue;
    BLOQUES.push({ id: BLOQUES.length, x, y, z, tipo: c.tipo, ...c.extra });
  }
  for (const b of sueltos.values()) BLOQUES.push({ id: BLOQUES.length, x: b.x, y: b.y, z: b.z, tipo: b.tipo, ...b.extra });
}
