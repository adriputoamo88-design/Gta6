// El mundo de la historia, bloque a bloque: un valle con un río ancho que corre de oeste a este.
//  - El río mide 20 bloques de orilla a orilla (de z = −10 a z = 9) y es más hondo en el centro (hasta 5 bloques).
//    En el fondo hay arena, grava, arcilla, hierba marina y kelp. El agua (la superficie) se dibuja aparte (Mundo.tsx → Rio).
//  - En la orilla norte, la casa de Pico, con la puerta mirando al río, un farol fuera y luz en las ventanas.
//  - En la orilla sur, el camino por el que llega Pico y un farol junto al agua.
//  - Un poco al este, el sitio del puente de tablones, que se construye bloque a bloque (ver PUENTE).
//  - El sol sale por el este (+x), al fondo del valle, sobre el río.
// Solo se guardan los bloques que pueden verse (los que tocan aire o un bloque que no es entero).
import { TIPOS, type NombreTipo } from "./bloques";
import type { V3 } from "./tipos";

export type Bloque = {
  id: number;
  x: number; y: number; z: number;
  tipo: NombreTipo;
  /** Factor de luz (< 1 = más oscuro). */
  sombra?: number;
  /** Turno del puente: aparece cuando plano.obra pasa de este número. */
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
export const LIMITES = { x0: -60, x1: 60, z0: -40, z1: 34 };
/** El río: de z0 a z1 (20 bloques de ancho). La superficie del agua está a y = nivel. */
export const RIO = { z0: -10, z1: 9, nivel: -0.12 };
/** Profundidad del río en cada fila (1 en las orillas, 5 en el centro). El fondo está a y = −prof. */
export const profundidad = (z: number) => (z < RIO.z0 || z > RIO.z1 ? 0 : Math.min(5, 1 + Math.min(z - RIO.z0, RIO.z1 - z)));
/** Por dónde cruza Pico: de la orilla sur a la norte siguiendo x = 0. */
export const ORILLA_SUR: V3 = [0, 0, RIO.z1 + 1.6];
export const ORILLA_NORTE: V3 = [0, 0, RIO.z0 - 1.6];
/** La casa de Pico (orilla norte): paredes de x0 a x1 y de z0 a z1; la puerta mira al río (al sur). */
export const CASA = { x0: -3, x1: 3, z0: -23, z1: -17, alto: 4 };
export const PUERTA: V3 = [0, 0, CASA.z1];
/** La cama y el farol de dentro. */
export const CAMA = { x: -2, cabeza: -22, pies: -21, alto: 0.5625 };
export const FAROL_DENTRO: V3 = [2, 1, -22];
/** El farol de la orilla sur, junto al agua (de donde sale Pico). */
export const FAROL_SUR: V3 = [-2, 0, RIO.z1 + 2];
/** El puente: tablones de la orilla sur a la norte en x = PUENTE.x. Bloque k (empezando por el sur) tiene turno k. */
export const PUENTE = { x: 9, z0: RIO.z0, z1: RIO.z1, nivel: -1 };

// ---------------------------------------------------------------- el terreno: un valle llano con el río en medio y colinas alrededor
const llano = (x: number, z: number) => x >= -40 && x <= 40 && z >= -32 && z <= 27;
/** Altura del suelo (en bloques) en cada columna, sin contar el cauce del río. */
const altura = (x: number, z: number) => {
  if (llano(x, z)) return 0;
  const dx = x < -40 ? -40 - x : x > 40 ? x - 40 : 0;
  const dz = z < -32 ? -32 - z : z > 27 ? z - 27 : 0;
  // junto al río, las colinas se apartan un poco para dejar ver el valle
  const d = Math.max(dx * (z >= RIO.z0 - 4 && z <= RIO.z1 + 4 ? 0.35 : 1), dz);
  const onda = 0.5 + 0.5 * Math.sin(x * 0.23 + 1.3) * Math.cos(z * 0.19 + 0.4);
  return Math.max(0, Math.floor(Math.min(9, d * (0.45 + 0.45 * onda) + ruido(Math.floor(x / 3), 0, Math.floor(z / 3), 2) * 1.6)));
};
const enRio = (z: number) => z >= RIO.z0 && z <= RIO.z1;
for (let x = LIMITES.x0; x <= LIMITES.x1; x++) for (let z = LIMITES.z0; z <= LIMITES.z1; z++) {
  if (enRio(z)) {
    // el cauce: el fondo a −prof, de arena, grava o arcilla, con piedra debajo
    const prof = profundidad(z);
    const r = ruido(x, 1, z, 3);
    const fondo: NombreTipo = r > 0.78 ? "grava" : r > 0.62 && prof >= 3 ? "arcilla" : "arena";
    pone(x, -prof - 1, z, fondo);
    for (let y = -prof - 2; y >= -8; y--) pone(x, y, z, y > -prof - 3 ? "arena" : "piedra");
    continue;
  }
  const h = altura(x, z);
  // las orillas: una franja de arena junto al agua
  const orilla = (z === RIO.z0 - 1 || z === RIO.z1 + 1 || (ruido(x, 2, z, 4) > 0.55 && (z === RIO.z0 - 2 || z === RIO.z1 + 2))) && h === 0;
  pone(x, h - 1, z, orilla ? "arena" : "hierba");
  for (let y = h - 2; y >= -8; y--) pone(x, y, z, y < h - 3 ? "piedra" : orilla && y === h - 2 ? "arena" : "tierra");
}

// ---------------------------------------------------------------- el fondo del río: hierba marina y kelp
for (let x = LIMITES.x0; x <= LIMITES.x1; x++) for (let z = RIO.z0; z <= RIO.z1; z++) {
  const prof = profundidad(z);
  if (prof < 2) continue;
  // por donde cruza Pico y por donde baja la cámara, sin plantas altas
  const pasillo = x >= -2 && x <= 2;
  const r = ruido(x, 3, z, 5);
  if (!pasillo && prof >= 3 && r > 0.9) {
    const alto = Math.min(prof - 1, 1 + Math.floor(ruido(x, 4, z, 6) * prof));
    for (let k = 0; k < alto; k++) pone(x, -prof + k, z, k === alto - 1 ? "kelpPunta" : "kelp");
  } else if (r > (pasillo ? 0.82 : 0.66)) pone(x, -prof, z, "algaMarina");
}

// ---------------------------------------------------------------- caminos de tierra a las dos orillas
const CAMINO: [number, number][] = [];
for (let z = RIO.z0 - 1; z >= CASA.z1 + 1; z--) CAMINO.push([0, z]); // de la orilla norte a la puerta
for (let z = RIO.z1 + 1; z <= 24; z++) CAMINO.push([z > 15 ? -Math.round((z - 15) * 0.6) : 0, z]); // la orilla sur, hacia el sur
for (let z = RIO.z1 + 1; z <= RIO.z1 + 3; z++) for (let x = 1; x < PUENTE.x; x++) if (z === RIO.z1 + 2) CAMINO.push([x, z]); // al puente
for (let z = RIO.z0 - 2; z >= RIO.z0 - 4; z--) if (z === RIO.z0 - 3) for (let x = 1; x < PUENTE.x; x++) CAMINO.push([x, z]);
for (const [x, z] of CAMINO) pone(x, 0, z, "camino");
const enCamino = (x: number, z: number) => CAMINO.some(([a, b]) => a === x && b === z);

// ---------------------------------------------------------------- faroles de las orillas
pone(FAROL_SUR[0], 0, FAROL_SUR[2], "farol");
LUCES_FIJAS.push({ pos: [FAROL_SUR[0], 0.5, FAROL_SUR[2]], color: [1.0, 0.76, 0.42], radio: 6.5, fuerza: 0.95, parpadeo: 0.05 });

// ---------------------------------------------------------------- la casa de Pico
{
  const { x0, x1, z0, z1, alto } = CASA;
  for (let x = x0 + 1; x < x1; x++) for (let z = z0 + 1; z < z1; z++) { pone(x, -1, z, "tablonesRoble"); quita(x, 0, z); }
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) for (let y = 0; y < alto; y++) {
    const borde = x === x0 || x === x1 || z === z0 || z === z1;
    if (!borde) continue;
    const esquina = (x === x0 || x === x1) && (z === z0 || z === z1);
    pone(x, y, z, esquina ? "troncoRoble" : y === 0 ? "roca" : "tablonesRoble");
  }
  quita(PUERTA[0], 0, z1); quita(PUERTA[0], 1, z1);
  // ventanas que dan al río, con la luz de dentro
  for (const [x, z] of [[-2, z1], [2, z1], [x0, -20], [x1, -20]] as [number, number][]) { pone(x, 1, z, "ventana"); pone(x, 2, z, "ventana"); }
  for (let x = x0; x <= x1; x++) for (let z = z0; z <= z1; z++) pone(x, alto, z, "tablonesOscuros");
  for (let k = 0; k <= 3; k++) for (let x = x0 - 1 + k; x <= x1 + 1 - k; x++) for (let z = z0 - 1; z <= z1 + 1; z++) {
    if (k < 3 && x > x0 - 1 + k && x < x1 + 1 - k) continue;
    pone(x, alto + 1 + k, z, "tablonesOscuros");
  }
  pone(CAMA.x, 0, CAMA.cabeza, "camaCabeza"); pone(CAMA.x, 0, CAMA.pies, "camaPie");
  pone(FAROL_DENTRO[0], 0, FAROL_DENTRO[2], "tablonesRoble");
  pone(FAROL_DENTRO[0], 1, FAROL_DENTRO[2], "farol");
  LUCES_FIJAS.push({ pos: [FAROL_DENTRO[0], 1.4, FAROL_DENTRO[2]], color: [1.0, 0.74, 0.42], radio: 6.5, fuerza: 0.95, parpadeo: 0.04 });
  pone(2, 0, -18, "cofre");
  // un farol fuera, junto a la puerta
  pone(PUERTA[0] + 1, 0, z1 + 1, "farol");
  LUCES_FIJAS.push({ pos: [PUERTA[0] + 1, 0.45, z1 + 1], color: [1.0, 0.76, 0.42], radio: 5.5, fuerza: 0.85, parpadeo: 0.05 });
}

// ---------------------------------------------------------------- el puente (se construye bloque a bloque; postes en las dos orillas)
for (let z = PUENTE.z1; z >= PUENTE.z0; z--) pone(PUENTE.x, PUENTE.nivel, z, "tablonesRoble", { obra: PUENTE.z1 - z });
for (const z of [PUENTE.z1 + 1, PUENTE.z0 - 1]) for (const dx of [-1, 1]) pone(PUENTE.x + dx, 0, z, "poste");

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
/** Zonas sin árboles: el río y sus orillas, la casa, el puente y por donde va la cámara. */
const libre = (x: number, z: number) => {
  if (z >= RIO.z0 - 4 && z <= RIO.z1 + 4) return false;
  if (x >= -8 && x <= 14 && z >= -28 && z <= 24) return false;
  return true;
};
// árboles que enmarcan la casa y las orillas
arbol(-8, -19, 5); arbol(7, -21, 6); arbol(-9, 17, 5); arbol(16, 16, 5); arbol(-15, -16, 5); arbol(18, -17, 6);
for (let gx = LIMITES.x0 + 2; gx <= LIMITES.x1 - 2; gx += 5) for (let gz = LIMITES.z0 + 2; gz <= LIMITES.z1 - 2; gz += 5) {
  const x = gx + Math.floor(ruido(gx, 1, gz, 8) * 3) - 1;
  const z = gz + Math.floor(ruido(gx, 2, gz, 9) * 3) - 1;
  if (!libre(x, z) || ruido(gx, 3, gz, 10) < 0.25) continue;
  if (arboles.some(([ax, az]) => Math.abs(ax - x) < 4 && Math.abs(az - z) < 4)) continue;
  arbol(x, z, 4 + Math.floor(ruido(x, 4, z, 11) * 3));
}

// ---------------------------------------------------------------- hierba alta, flores y juncos en las orillas
for (let x = LIMITES.x0; x <= LIMITES.x1; x++) for (let z = LIMITES.z0; z <= LIMITES.z1; z++) {
  if (enRio(z)) continue;
  const y = altura(x, z);
  if (ocupado(x, y, z) || enCamino(x, z)) continue;
  if (x >= CASA.x0 - 1 && x <= CASA.x1 + 1 && z >= CASA.z0 - 1 && z <= CASA.z1 + 2) continue;
  if (Math.abs(x - PUENTE.x) <= 1 && (z === PUENTE.z0 - 1 || z === PUENTE.z1 + 1)) continue;
  if (Math.abs(x) <= 1 && (z === RIO.z0 - 1 || z === RIO.z1 + 1)) continue; // donde entra y sale Pico
  const junto = z === RIO.z0 - 1 || z === RIO.z1 + 1;
  const r = ruido(x, 5, z, 12);
  if (junto && r > 0.6) pone(x, y, z, "juncos");
  else if (!junto && r > 0.88) pone(x, y, z, "hierbaAlta");
  else if (!junto && r > 0.865) pone(x, y, z, ruido(x, 6, z, 13) > 0.5 ? "florRoja" : "florAmarilla");
}

// ---------------------------------------------------------------- volcado: solo lo que se ve
{
  const vecinos: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const [k, c] of celdas) {
    const [x, y, z] = k.split(",").map(Number);
    // los tablones del puente siempre se guardan: aparecen uno a uno
    if (c.extra?.obra === undefined && !vecinos.some(([a, b, d]) => !celdas.has(clave(x + a, y + b, z + d)))) continue;
    BLOQUES.push({ id: BLOQUES.length, x, y, z, tipo: c.tipo, ...c.extra });
  }
  for (const b of sueltos.values()) BLOQUES.push({ id: BLOQUES.length, x: b.x, y: b.y, z: b.z, tipo: b.tipo, ...b.extra });
}
