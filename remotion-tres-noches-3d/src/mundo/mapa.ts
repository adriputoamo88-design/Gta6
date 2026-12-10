// El mundo de la historia, bloque a bloque: una pradera rodeada de colinas y árboles.
//  - Al este, la casa de Pico: paredes de tablones, ventanas, una puerta al sur, la cama, la mesa con el farol y el cofre.
//  - Al oeste, la casa nueva a medio construir (sus muros crecen capa a capa).
//  - Al sur del camino, el campo de trigo con su canal de agua.
//  - Al norte, una colina con la entrada de la mina: un túnel con vigas, raíles, antorchas y menas.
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
  /** Capa de los muros de la casa nueva (crecen mientras Pico construye). */
  obra?: number;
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
/** La casa nueva: muros de 3 capas (y = 0, 1, 2), de x0 a x1 y de z0 a z1. La capa de arriba está a medias.
 *  Cada bloque tiene un turno («obra»): la capa (0, 1, 2) o, los tres últimos, 3, 4 y 5. Con plano.obra = n se ven
 *  completos los turnos < n − 1 y el turno n − 1 aparece con un rebote. */
export const OBRA = { x0: -13, x1: -7, z0: -6, z1: 0, capas: 3 };
/** Hueco de la puerta de la casa nueva (muro sur). */
export const PUERTA_OBRA: V3 = [-10, 0, OBRA.z1];
/** El trozo del muro que Pico termina la tercera noche (muro sur, capa de arriba, al este de la puerta). */
export const ULTIMOS: V3[] = [[-9, 2, 0], [-8, 2, 0], [-7, 2, 0]];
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
/** El campo de trigo: de x0 a x1 y de z0 a z1, con un canal de agua en x = canal. */
export const CAMPO = { x0: -5, x1: 2, z0: 7, z1: 12, canal: -2 };
/** La mina: la colina va de x −8 a 8 y de z −30 a −14; el túnel (3 de ancho, 3 de alto) entra por z = −14 hasta z = fondo. */
export const MINA = { x0: -1, x1: 1, boca: -14, fondo: -22 };
/** El frente del túnel, donde Pico pica la segunda noche. */
export const FRENTE: V3 = [0, 0, MINA.fondo];

// ---------------------------------------------------------------- el terreno: llano en el centro y colinas alrededor
const llano = (x: number, z: number) => x >= -30 && x <= 27 && z >= -26 && z <= 19;
/** Altura del terreno (en bloques) en cada columna. */
/** La colina de la mina: un acantilado al sur (z = −14) y una loma detrás. */
const colina = (x: number, z: number) => {
  if (x < -9 || x > 9 || z > -14 || z < -32) return 0;
  const ax = Math.abs(x);
  const frente = ax <= 3 ? 5 : ax === 4 ? 4 : ax === 5 ? 4 : ax === 6 ? 3 : ax === 7 ? 2 : 1;
  const atras = Math.min(3, Math.floor((-14 - z) / 2));
  return Math.max(1, frente + atras - (ax >= 7 ? 1 : 0));
};
const altura = (x: number, z: number) => {
  if (llano(x, z)) return colina(x, z);
  // distancia al borde del llano
  const dx = x < -30 ? -30 - x : x > 27 ? x - 27 : 0;
  const dz = z < -26 ? -26 - z : z > 19 ? z - 19 : 0;
  const d = Math.max(dx, dz);
  const onda = 0.5 + 0.5 * Math.sin(x * 0.23 + 1.3) * Math.cos(z * 0.19 + 0.4);
  const h = Math.floor(Math.min(9, d * (0.45 + 0.45 * onda) + ruido(Math.floor(x / 3), 0, Math.floor(z / 3), 2) * 1.6));
  return Math.max(0, h, colina(x, z));
};
for (let x = LIMITES.x0; x <= LIMITES.x1; x++) for (let z = LIMITES.z0; z <= LIMITES.z1; z++) {
  const h = altura(x, z);
  pone(x, h - 1, z, "hierba");
  for (let y = h - 2; y >= -2; y--) pone(x, y, z, y < h - 3 ? (ruido(x, y, z, 3) > 0.93 ? "menaCarbon" : "piedra") : "tierra");
}

// ---------------------------------------------------------------- el camino de tierra: de la casa nueva a la casa de Pico, y a la mina
const CAMINO: [number, number][] = [];
for (let z = OBRA.z1 + 1; z <= 4; z++) CAMINO.push([PUERTA_OBRA[0], z]);
for (let x = PUERTA_OBRA[0] + 1; x <= PUERTA[0]; x++) CAMINO.push([x, 4]);
CAMINO.push([PUERTA[0], 3]);
for (let z = 3; z >= MINA.boca + 1; z--) CAMINO.push([0, z]);
for (const [x, z] of CAMINO) pone(x, 0, z, "camino");
const enCamino = (x: number, z: number) => CAMINO.some(([a, b]) => a === x && b === z);

// ---------------------------------------------------------------- la casa nueva: muros de tablones claros con esquinas de tronco
for (let y = 0; y < OBRA.capas; y++) for (let x = OBRA.x0; x <= OBRA.x1; x++) for (let z = OBRA.z0; z <= OBRA.z1; z++) {
  const borde = x === OBRA.x0 || x === OBRA.x1 || z === OBRA.z0 || z === OBRA.z1;
  if (!borde) continue;
  if (x === PUERTA_OBRA[0] && z === OBRA.z1 && y < 2) continue; // hueco de la puerta
  if (y === 1 && (x === OBRA.x0 || x === OBRA.x1) && (z === -4 || z === -2)) continue; // ventanas
  // la capa de arriba solo está hecha en parte: el muro norte, el oeste y medio muro sur
  if (y === OBRA.capas - 1 && (x === OBRA.x1 && z > OBRA.z0 && z < OBRA.z1)) continue;
  const esquina = (x === OBRA.x0 || x === OBRA.x1) && (z === OBRA.z0 || z === OBRA.z1);
  // los tres últimos bloques tienen su propio turno (3, 4 y 5): Pico los coloca uno a uno la tercera noche
  const ultimo = ULTIMOS.findIndex(([a, b, c]) => a === x && b === y && c === z);
  pone(x, y, z, esquina ? "troncoRoble" : y === 0 ? "roca" : "tablonesClaros", { obra: ultimo >= 0 ? OBRA.capas + ultimo : y });
}
// el suelo de la casa nueva (tierra apisonada) y material apilado delante
for (let x = OBRA.x0 + 1; x < OBRA.x1; x++) for (let z = OBRA.z0 + 1; z < OBRA.z1; z++) pone(x, -1, z, "tablonesClaros");
pone(-15, 0, -3, "tablonesClaros"); pone(-15, 1, -3, "tablonesClaros"); pone(-15, 0, -2, "tablonesClaros"); pone(-15, 0, -1, "troncoRoble");
pone(-14, 0, 1, "mesaTrabajo"); pone(-14, 0, 2, "cofre");
LUCES_FIJAS.push({ pos: [-14, 1.3, 3], color: [1.0, 0.74, 0.42], radio: 5.5, fuerza: 0.85, parpadeo: 0.05 });
pone(-14, 0, 3, "farol");

// ---------------------------------------------------------------- el campo de trigo con su canal
for (let x = CAMPO.x0; x <= CAMPO.x1; x++) for (let z = CAMPO.z0; z <= CAMPO.z1; z++) {
  if (x === CAMPO.canal) { pone(x, -1, z, "agua"); continue; }
  pone(x, -1, z, "cultivo");
  pone(x, 0, z, ruido(x, 1, z, 4) > 0.82 ? "trigoVerde" : "trigo");
}
// un borde de troncos alrededor del campo
for (let x = CAMPO.x0 - 1; x <= CAMPO.x1 + 1; x++) for (const z of [CAMPO.z0 - 1, CAMPO.z1 + 1]) pone(x, -1, z, "troncoRoble");
for (let z = CAMPO.z0; z <= CAMPO.z1; z++) for (const x of [CAMPO.x0 - 1, CAMPO.x1 + 1]) pone(x, -1, z, "troncoRoble");
pone(CAMPO.x1 + 2, 0, CAMPO.z0, "farol");
LUCES_FIJAS.push({ pos: [CAMPO.x1 + 2, 0.45, CAMPO.z0], color: [1.0, 0.76, 0.42], radio: 5, fuerza: 0.75, parpadeo: 0.05 });

// ---------------------------------------------------------------- la mina: el túnel con vigas, raíles, menas y antorchas
for (let z = MINA.boca; z >= MINA.fondo + 1; z--) for (let x = MINA.x0; x <= MINA.x1; x++) for (let y = 0; y <= 2; y++) quita(x, y, z);
for (let z = MINA.boca; z >= MINA.fondo + 1; z--) for (let x = MINA.x0; x <= MINA.x1; x++) pone(x, -1, z, ruido(x, 2, z, 5) > 0.6 ? "grava" : "piedra");
// marco de la entrada y vigas
for (const z of [MINA.boca, -18]) {
  for (const x of [MINA.x0, MINA.x1]) { pone(x, 0, z, "poste"); pone(x, 1, z, "poste"); }
  for (let x = MINA.x0; x <= MINA.x1; x++) pone(x, 2, z, "tablonesRoble");
}
// raíles por el centro, desde fuera hasta el fondo
for (let z = MINA.boca + 1; z >= MINA.fondo + 1; z--) pone(0, 0, z, "rail");
// menas en las paredes y en el frente
for (const [x, y, z, t] of [[-2, 1, -16, "menaHierro"], [2, 0, -17, "menaCarbon"], [2, 1, -20, "menaHierro"], [-2, 2, -20, "menaCarbon"], [-2, 0, -21, "menaHierro"],
  [0, 1, MINA.fondo, "menaHierro"], [1, 2, MINA.fondo, "menaCarbon"], [-1, 0, MINA.fondo, "menaCarbon"]] as [number, number, number, NombreTipo][]) pone(x, y, z, t);
// antorchas en el suelo junto a las paredes y faroles en la entrada
for (const [x, z] of [[-1, -16], [1, -20]] as [number, number][]) {
  pone(x, 0, z, "antorcha");
  LUCES_FIJAS.push({ pos: [x, 0.7, z], color: [1.0, 0.72, 0.36], radio: 5.5, fuerza: 0.95, parpadeo: 0.08 });
}
for (const x of [-2, 2]) pone(x, 0, MINA.boca + 1, "farol");
LUCES_FIJAS.push({ pos: [0, 0.6, MINA.boca + 1.2], color: [1.0, 0.76, 0.42], radio: 5, fuerza: 0.8, parpadeo: 0.05 });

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
/** Zonas sin árboles: las casas, el campo, el camino, la mina y por donde va la cámara. */
const libre = (x: number, z: number) => {
  if (x >= -20 && x <= 20 && z >= -14 && z <= 16) return false;
  if (x >= -11 && x <= 11 && z >= -32 && z < -14) return false; // la colina de la mina
  if (x >= 20 && z >= -12 && z <= 6) return false; // hacia el amanecer: que se vean las colinas
  return true;
};
// árboles que enmarcan las casas, el campo y la mina
arbol(14, -8, 5); arbol(-17, -9, 6); arbol(-18, 7, 5); arbol(15, 9, 5); arbol(-11, -17, 5); arbol(11, -16, 5);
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
  if (x >= OBRA.x0 - 1 && x <= OBRA.x1 + 2 && z >= OBRA.z0 - 1 && z <= OBRA.z1 + 3) continue;
  if (x >= CAMPO.x0 - 1 && x <= CAMPO.x1 + 2 && z >= CAMPO.z0 - 1 && z <= CAMPO.z1 + 1) continue;
  if (x >= -3 && x <= 3 && z >= MINA.boca && z <= MINA.boca + 2) continue;
  const r = ruido(x, 5, z, 12);
  if (r > 0.88) pone(x, y, z, "hierbaAlta");
  else if (r > 0.865) pone(x, y, z, ruido(x, 6, z, 13) > 0.5 ? "florRoja" : "florAmarilla");
}

// ---------------------------------------------------------------- volcado: solo lo que se ve
{
  const vecinos: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const [k, c] of celdas) {
    const [x, y, z] = k.split(",").map(Number);
    // los bloques de la casa nueva siempre se guardan: al crecer, quedan a la vista
    if (c.extra?.obra === undefined && !vecinos.some(([a, b, d]) => !celdas.has(clave(x + a, y + b, z + d)))) continue;
    BLOQUES.push({ id: BLOQUES.length, x, y, z, tipo: c.tipo, ...c.extra });
  }
  for (const b of sueltos.values()) BLOQUES.push({ id: BLOQUES.length, x: b.x, y: b.y, z: b.z, tipo: b.tipo, ...b.extra });
}
