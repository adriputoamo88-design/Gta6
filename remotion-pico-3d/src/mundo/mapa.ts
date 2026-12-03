// El mundo de la historia, bloque a bloque. Cinco zonas separadas entre sí:
//  1. GALERÍA (0,0,0): túnel de pizarra profunda con 12 menas de diamante y el bloque fatídico bajo los pies de Pico.
//  2. CUEVA (justo debajo): una gran cueva hueca con un lago de lava en el fondo.
//  3. CUARTO (x = 100): la habitación con la cama donde reaparece.
//  4. MAQUETA (x = −100): corte de terreno para explicar «nunca piques hacia abajo» y «baja en escalera».
//  5. CHARCO (x = −200): lava a la que se echa agua (obsidiana y roca).
// Solo se guardan los bloques que pueden verse (los que tocan aire).
import type { NombreTipo } from "./bloques";
import type { V3 } from "./tipos";

export type Bloque = {
  id: number;
  x: number; y: number; z: number;
  tipo: NombreTipo;
  /** Bloque dinámico: se ve cuando desde ≤ progreso[grupo] < hasta. */
  grupo?: string; desde?: number; hasta?: number;
  /** Factor de luz (< 1 = más oscuro): el fondo de los huecos de la maqueta, para que se lean como cavidades. */
  sombra?: number;
};
export type Luz = { pos: V3; color: [number, number, number]; radio: number; fuerza: number; parpadeo?: number };

const ruido = (x: number, y: number, z: number, s = 0) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + s * 19.3) * 43758.5453;
  return v - Math.floor(v);
};
const clave = (x: number, y: number, z: number) => `${x},${y},${z}`;

export const BLOQUES: Bloque[] = [];
export const LUCES_FIJAS: Luz[] = [];
const pon = (x: number, y: number, z: number, tipo: NombreTipo, extra: Partial<Bloque> = {}) =>
  BLOQUES.push({ id: BLOQUES.length, x, y, z, tipo, ...extra });

// ================================================================= 1 + 2. galería y cueva (un solo volumen de roca)
export const GALERIA = { x0: -14, x1: 2, y0: 0, y1: 2, z0: -1, z1: 1 };
/** El bloque que pica Pico, justo bajo sus pies. */
export const HOYO: V3 = [0, -1, 0];
export const PICO_INICIO: V3 = [0, 0, 0];
export const CUEVA = { c: [0, -9.5, 0.5] as V3, r: [11.5, 8, 9.5] as V3 };
export const NIVEL_LAVA = -14; // las celdas con y ≤ −14 dentro de la cueva son lava
export const SUPERFICIE_LAVA = NIVEL_LAVA + 0.875; // altura de la superficie

/** Menas de diamante en las paredes del túnel, en el orden en que las pica Pico (de la más lejana a la más cercana). */
export const MENAS: V3[] = [
  [-13, 1, -2], [-12, 0, 2], [-11, 2, -2], [-10, 1, 2], [-9, 0, -2], [-8, 2, 2],
  [-7, 1, -2], [-6, 0, 2], [-5, 2, -2], [-4, 1, 2], [-3, 0, -2], [-2, 2, 2],
];
export const ANTORCHAS_GALERIA: V3[] = [[-11, 0, 1], [-6, 0, -1], [2, 0, 1]];

const enGaleria = (x: number, y: number, z: number) =>
  x >= GALERIA.x0 && x <= GALERIA.x1 && y >= GALERIA.y0 && y <= GALERIA.y1 && z >= GALERIA.z0 && z <= GALERIA.z1;
const enCueva = (x: number, y: number, z: number) => {
  if (y >= -1) return false; // el suelo del túnel (y = −1) es lo único que separa la galería de la cueva
  if (x === 0 && z === 0 && y >= -4) return true; // justo bajo el bloque fatídico, hueco
  const [cx, cy, cz] = CUEVA.c, [rx, ry, rz] = CUEVA.r;
  const d = ((x - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
  return d * (0.88 + 0.24 * ruido(Math.floor(x / 2), Math.floor(y / 2), Math.floor(z / 2), 1)) < 1;
};
const esLava = (x: number, y: number, z: number) => enCueva(x, y, z) && y <= NIVEL_LAVA;
const MENA_SET = new Set(MENAS.map(([x, y, z]) => clave(x, y, z)));

{
  // celdas «aire» (incluye las que pueden quedar vacías: menas y el hoyo) para saber qué bloques se ven
  const aire = (x: number, y: number, z: number) =>
    enGaleria(x, y, z) || (enCueva(x, y, z) && !esLava(x, y, z)) || MENA_SET.has(clave(x, y, z)) || (x === HOYO[0] && y === HOYO[1] && z === HOYO[2]);
  const vecinos: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (let x = -16; x <= 16; x++) for (let y = -19; y <= 4; y++) for (let z = -13; z <= 14; z++) {
    if (enGaleria(x, y, z) || (enCueva(x, y, z) && !esLava(x, y, z))) continue;
    const k = clave(x, y, z);
    const visible = vecinos.some(([dx, dy, dz]) => aire(x + dx, y + dy, z + dz));
    if (!visible) continue;
    if (MENA_SET.has(k)) { pon(x, y, z, "menaDiamante", { grupo: `mena${MENAS.findIndex(([a, b, c]) => a === x && b === y && c === z)}`, hasta: 1 }); continue; }
    if (x === HOYO[0] && y === HOYO[1] && z === HOYO[2]) { pon(x, y, z, "pizarraProfunda", { grupo: "hoyo", hasta: 1 }); continue; }
    if (esLava(x, y, z)) { if (!esLava(x, y + 1, z) && aire(x, y + 1, z)) pon(x, y, z, "lava"); else if (!esLava(x, y + 1, z)) pon(x, y, z, "pizarraProfunda"); continue; }
    pon(x, y, z, ruido(x, y, z, 2) > 0.93 ? "roca" : "pizarraProfunda");
  }
  for (const [x, y, z] of ANTORCHAS_GALERIA) {
    pon(x, y, z, "antorcha");
    LUCES_FIJAS.push({ pos: [x, y + 0.8, z], color: [1.0, 0.72, 0.38], radio: 7.5, fuerza: 1.05, parpadeo: 0.08 });
  }
  // el resplandor del lago de lava
  for (let x = -9; x <= 9; x += 4.5) for (let z = -7; z <= 8; z += 5) {
    if (esLava(Math.round(x), NIVEL_LAVA, Math.round(z))) LUCES_FIJAS.push({ pos: [x, SUPERFICIE_LAVA + 1.2, z], color: [1.0, 0.42, 0.1], radio: 11, fuerza: 1.15, parpadeo: 0.12 });
  }
}

// ================================================================= 3. cuarto con la cama
export const CUARTO = { x: 100 };
export const CAMA: V3 = [99, 0, -2]; // cabecera; los pies en z = −1
{
  const X0 = 98, X1 = 102, Z0 = -2, Z1 = 2;
  for (let x = X0 - 1; x <= X1 + 1; x++) for (let z = Z0 - 1; z <= Z1 + 1; z++) {
    pon(x, -1, z, "tablonesRoble");
    pon(x, 3, z, "tablonesOscuros");
    const borde = x === X0 - 1 || x === X1 + 1 || z === Z0 - 1 || z === Z1 + 1;
    if (!borde) continue;
    const esquina = (x === X0 - 1 || x === X1 + 1) && (z === Z0 - 1 || z === Z1 + 1);
    for (let y = 0; y <= 2; y++) {
      const ventana = z === Z0 - 1 && y === 1 && (x === 100 || x === 101);
      pon(x, y, z, esquina ? "troncoRoble" : ventana ? "cristal" : "tablonesRoble");
    }
  }
  pon(CAMA[0], 0, CAMA[2], "camaCabeza");
  pon(CAMA[0], 0, CAMA[2] + 1, "camaPie");
  pon(102, 0, -2, "antorcha");
  LUCES_FIJAS.push({ pos: [102, 0.8, -2], color: [1.0, 0.72, 0.38], radio: 8, fuerza: 1.0, parpadeo: 0.08 });
}

// ================================================================= 4. maqueta: corte del terreno (la cámara mira desde +z)
export const MAQUETA = { x: -100, pozo: -3, escalera0: 1 };
{
  const OX = MAQUETA.x;
  const pozo = (x: number, y: number) => x === MAQUETA.pozo && y <= -1 && y >= -5;
  const bolsa = (x: number, y: number) => x >= -5 && x <= -1 && y >= -9 && y <= -6;
  const escalon = (x: number, y: number) => { const k = x - MAQUETA.escalera0; return k >= 0 && k <= 6 && (y === -k || y === -k - 1); };
  for (let x = -8; x <= 8; x++) for (let y = -11; y <= 0; y++) for (let z = -1; z <= 0; z++) {
    const cavidad = pozo(x, y) || bolsa(x, y) || escalon(x, y);
    if (z === 0 && cavidad) {
      if (bolsa(x, y) && y === -9) pon(OX + x, y, z, "lava");
      continue;
    }
    const tipo: NombreTipo = y === 0 ? "hierba" : y >= -2 ? "tierra" : y >= -5 ? "piedra" : "pizarraProfunda";
    pon(OX + x, y, z, tipo, cavidad ? { sombra: 0.42 } : {});
  }
  LUCES_FIJAS.push({ pos: [OX - 3, -7.5, 0.6], color: [1.0, 0.45, 0.12], radio: 5, fuerza: 1.1, parpadeo: 0.12 });
}

// ================================================================= 5. charco: lava (fuente y corriente) a la que se echa agua
export const CHARCO = { x: -200 };
/** Celdas de lava quieta (se vuelven obsidiana) y de lava que corre (se vuelven roca), con la distancia al agua. */
export const LAVA_QUIETA: [number, number][] = [];
export const LAVA_CORRE: [number, number][] = [];
export const AGUA_FUENTE: [number, number] = [-3, 0];
{
  const OX = CHARCO.x;
  for (let x = -5; x <= 5; x++) for (let z = -3; z <= 3; z++) {
    pon(OX + x, -1, z, "piedra");
    const borde = x === -5 || x === 5 || z === -3 || z === 3;
    if (borde) { pon(OX + x, 0, z, "piedra"); if (z === -3) { pon(OX + x, 1, z, "piedra"); pon(OX + x, 2, z, x % 3 === 0 ? "roca" : "piedra"); } continue; }
    if (x >= -1 && x <= 1 && z >= -1 && z <= 1) LAVA_QUIETA.push([x, z]);
    else if (x >= 2 && x <= 4 && z >= -1 && z <= 1) LAVA_CORRE.push([x, z]);
  }
  // cada celda: lava hasta que llega el agua; después, obsidiana o roca. El agua avanza desde la fuente.
  const dist = ([x, z]: [number, number]) => Math.abs(x - AGUA_FUENTE[0]) + Math.abs(z - AGUA_FUENTE[1]);
  const T0 = 0.3, VEL = 0.045; // progreso en el que el agua toca la primera celda y lo que tarda por bloque
  const llega = (c: [number, number]) => T0 + VEL * dist(c);
  for (const c of LAVA_QUIETA) {
    pon(OX + c[0], 0, c[1], "lava", { grupo: "agua", hasta: llega(c) });
    pon(OX + c[0], 0, c[1], "obsidiana", { grupo: "agua", desde: llega(c) });
  }
  for (const c of LAVA_CORRE) {
    pon(OX + c[0], 0, c[1], "lavaBaja", { grupo: "agua", hasta: llega(c) });
    pon(OX + c[0], 0, c[1], "roca", { grupo: "agua", desde: llega(c) });
  }
  for (let x = -4; x <= 4; x++) for (let z = -2; z <= 2; z++) {
    const c: [number, number] = [x, z];
    if (LAVA_QUIETA.some(([a, b]) => a === x && b === z) || LAVA_CORRE.some(([a, b]) => a === x && b === z)) continue;
    pon(OX + x, 0, z, x === AGUA_FUENTE[0] && z === AGUA_FUENTE[1] ? "agua" : "aguaBaja", { grupo: "agua", desde: T0 - 0.08 + VEL * dist(c) });
  }
  // su resplandor lo pone la escena (se apaga a medida que el agua enfría la lava)
}
export const LLEGADA_AGUA = (x: number, z: number) => 0.3 + 0.045 * (Math.abs(x - AGUA_FUENTE[0]) + Math.abs(z - AGUA_FUENTE[1]));
