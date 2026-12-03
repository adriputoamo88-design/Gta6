// El mundo de la historia, bloque a bloque. Dos zonas separadas entre sí:
//  1. CIUDAD (alrededor de 0,0,0): una caverna enorme de la oscuridad profunda con una ciudad antigua:
//     calle de baldosas, una gran puerta de pizarra reforzada, torres y muros de ladrillo de pizarra,
//     manchas de sculk, sensores, chilladores, cofres y faroles de almas. Al oeste, el mirador de Pico.
//  2. CORTE (x = 200): un corte del terreno, de la hierba hasta una ciudad diminuta en el fondo (el gancho).
// Solo se guardan los bloques que pueden verse (los que tocan aire o un bloque que no es entero).
import { TIPOS, type NombreTipo } from "./bloques";
import type { V3 } from "./tipos";

export type Bloque = {
  id: number;
  x: number; y: number; z: number;
  tipo: NombreTipo;
  /** Bloque dinámico: se ve cuando desde ≤ progreso[grupo] < hasta. */
  grupo?: string; desde?: number; hasta?: number;
  /** Factor de luz (< 1 = más oscuro): el fondo de los huecos del corte. */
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
const sueltos: { x: number; y: number; z: number; tipo: NombreTipo; extra?: Partial<Bloque> }[] = [];
const entero = (t: NombreTipo) => {
  const d = TIPOS[t] as { forma: string; transparente?: boolean };
  return d.forma === "cubo" && !d.transparente;
};
const pone = (x: number, y: number, z: number, tipo: NombreTipo, extra?: Partial<Bloque>) => {
  if (entero(tipo)) celdas.set(clave(x, y, z), { tipo, extra });
  else { celdas.delete(clave(x, y, z)); sueltos.push({ x, y, z, tipo, extra }); }
};
const caja = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, tipo: (x: number, y: number, z: number) => NombreTipo) => {
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) pone(x, y, z, tipo(x, y, z));
};
const COLOR_ALMA: [number, number, number] = [0.28, 0.82, 1.0];
const farol = (x: number, y: number, z: number, fuerza = 0.95, radio = 7) => {
  pone(x, y, z, "farolAlma");
  LUCES_FIJAS.push({ pos: [x, y + 0.35, z], color: COLOR_ALMA, radio, fuerza, parpadeo: 0.05 });
};
/** Ladrillo de pizarra con alguna mancha de sculk. */
const ladrillo = (x: number, y: number, z: number): NombreTipo => (ruido(x, y, z, 11) > 0.86 ? "sculk" : "ladrillosPizarra");

// ================================================================= 1. la caverna y la ciudad antigua
export const CAVERNA = { c: [-2, 0, -3] as V3, r: [30, 15, 20] as V3 };
const dentro = (x: number, y: number, z: number) => {
  if (y < 0) return false;
  const [cx, cy, cz] = CAVERNA.c, [rx, ry, rz] = CAVERNA.r;
  const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2;
  return d * (0.9 + 0.2 * ruido(Math.floor(x / 3), Math.floor(y / 3), Math.floor(z / 3), 5)) < 1;
};
/** Suelo de la ciudad: calle de baldosas, plaza con borde de ladrillo y, fuera, pizarra con manchas de sculk. */
const suelo = (x: number, z: number): NombreTipo => {
  const calle = Math.abs(z) <= 1 && x >= -17 && x <= 15;
  if (calle) return "baldosasPizarra";
  const plaza = Math.abs(x) <= 12 && z >= -9 && z <= 6;
  if (plaza) {
    if (Math.abs(x) === 12 || z === -9 || z === 6) return "ladrillosPizarra";
    return ruido(x, 0, z, 7) > 0.84 ? "sculk" : "baldosasPizarra";
  }
  return ruido(Math.floor(x / 2), 0, Math.floor(z / 2), 8) > 0.6 ? "sculk" : "pizarraProfunda";
};
{
  const vecinos: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (let x = -34; x <= 30; x++) for (let y = -1; y <= 17; y++) for (let z = -25; z <= 19; z++) {
    if (dentro(x, y, z)) continue;
    if (!vecinos.some(([a, b, c]) => dentro(x + a, y + b, z + c))) continue;
    pone(x, y, z, y === -1 ? suelo(x, z) : ruido(x, y, z, 6) > 0.8 ? "sculk" : "pizarraProfunda");
  }
}

// la gran puerta de pizarra reforzada (al fondo de la plaza)
export const PUERTA = { x: 0, z: -11 };
caja(-8, 8, 0, 0, -13, -9, ladrillo);
caja(-7, 7, 1, 1, -12, -10, ladrillo);
caja(-6, -5, 2, 9, -11, -11, () => "pizarraReforzada");
caja(5, 6, 2, 9, -11, -11, () => "pizarraReforzada");
caja(-6, 6, 10, 10, -11, -11, () => "pizarraReforzada");
caja(-4, 4, 9, 9, -11, -11, () => "ladrillosPizarra");
farol(-8, 1, -9); farol(8, 1, -9); farol(-3, 2, -10, 0.8, 6); farol(3, 2, -10, 0.8, 6);

// torres y muros
caja(-13, -11, 0, 5, -7, -5, ladrillo); farol(-12, 6, -6);
caja(10, 12, 0, 6, -8, -6, ladrillo); farol(11, 7, -7);
caja(16, 18, 0, 4, 3, 5, ladrillo); farol(17, 5, 4);
caja(-16, -14, 0, 4, 3, 5, ladrillo); farol(-15, 5, 4);
caja(-12, -7, 0, 1, -3, -3, ladrillo);
caja(4, 10, 0, 1, -4, -4, ladrillo);
caja(-11, -6, 0, 1, 4, 4, ladrillo);
caja(11, 14, 0, 1, 4, 4, ladrillo);
// arco de entrada a la ciudad, al oeste de la calle
caja(-15, -15, 0, 3, -2, -2, ladrillo);
caja(-15, -15, 0, 3, 2, 2, ladrillo);
caja(-15, -15, 4, 4, -2, 2, () => "ladrillosPizarra");
farol(-15, 5, -2, 0.85, 6); farol(-15, 5, 2, 0.85, 6);
// pilares con farol a lo largo de la calle
for (const [x, z] of [[-2, -3], [-2, 3], [8, -3], [12, -2]] as [number, number][]) { caja(x, x, 0, 1, z, z, ladrillo); farol(x, 2, z, 0.85, 6.5); }

// el mirador de Pico (al oeste, sobre la ciudad)
export const MIRADOR: V3 = [-20, 4, 0];
caja(-26, -19, 0, 3, -4, 3, (x, y, z) => (ruido(x, y, z, 12) > 0.8 ? "sculk" : "pizarraProfunda"));
caja(-26, -23, 4, 4, -4, 3, () => "pizarraProfunda");
caja(-26, -25, 5, 6, -3, 2, () => "pizarraProfunda");
farol(-22, 4, 2, 0.9, 6);

// cofres con botín
export const COFRES: V3[] = [[5, 0, -3], [-9, 0, 2], [3, 0, -7], [-4, 0, -6], [14, 0, -2]];
for (const [x, y, z] of COFRES) pone(x, y, z, "cofre");

// sensores y chilladores de sculk (se iluminan con plano.activos[clave])
export const CHILLADORES: Record<string, V3> = { c1: [2, 0, 0], c2: [5, 0, 2], c3: [-1, 0, -2], c4: [9, 0, -1] };
export const SENSORES: Record<string, V3> = { s1: [-3, 0, 1], s2: [4, 0, -2], s3: [-12, 0, 2], s4: [-9, 0, -1], s5: [7, 0, 3], s6: [-14, 0, 0] };
for (const [k, [x, y, z]] of Object.entries(CHILLADORES)) pone(x, y, z, "chillador", { clave: k });
for (const [k, [x, y, z]] of Object.entries(SENSORES)) pone(x, y, z, "sensor", { clave: k });
// alfombras de sculk sobre el suelo, alrededor de los chilladores y en los rincones
for (let x = -16; x <= 16; x++) for (let z = -9; z <= 8; z++) {
  if (Math.abs(z) <= 1 && x >= -17 && x <= 15) continue;
  if (celdas.has(clave(x, 0, z)) || sueltos.some((b) => b.x === x && b.y === 0 && b.z === z)) continue;
  if (ruido(x, 0, z, 13) > 0.9) pone(x, 0, z, "sculkCapa");
}

// ================================================================= 2. corte del terreno (la cámara mira desde +z)
export const CORTE = { x: 200, suelo: -33 };
{
  const OX = CORTE.x;
  const hueco = (x: number, y: number, z: number) => y >= -33 && y <= -27 && Math.abs(x) <= 6 && z >= -2 && z <= 0;
  const capa = (x: number, y: number, z: number): NombreTipo => {
    if (y === 0) return "hierba";
    if (y >= -3) return "tierra";
    if (ruido(x, y, z, 15) > 0.955) return "menaDiamante";
    if (y >= -15) return "piedra";
    return y <= -20 && ruido(x, y, z, 16) > 0.86 ? "sculk" : "pizarraProfunda";
  };
  for (let x = -7; x <= 7; x++) for (let y = -36; y <= 0; y++) for (let z = -4; z <= 0; z++) {
    if (hueco(x, y, z)) continue;
    const bordeHueco = hueco(x + 1, y, z) || hueco(x - 1, y, z) || hueco(x, y + 1, z) || hueco(x, y - 1, z) || hueco(x, y, z + 1);
    const tipo: NombreTipo = bordeHueco && ruido(x, y, z, 14) > 0.45 ? "sculk" : capa(x, y, z);
    pone(OX + x, y, z, tipo, bordeHueco && z === -3 ? { sombra: 0.6 } : undefined);
  }
  // una bolsa de lava a media altura
  for (const [x, y] of [[3, -19], [4, -19], [4, -18]]) pone(OX + x, y, 0, "lava");
  LUCES_FIJAS.push({ pos: [OX + 3.6, -18.6, 0.6], color: [1.0, 0.5, 0.15], radio: 3.2, fuerza: 0.75, parpadeo: 0.08 });
  // la ciudad en miniatura
  caja(OX - 2, OX - 2, -33, -29, -2, -2, () => "pizarraReforzada");
  caja(OX + 2, OX + 2, -33, -29, -2, -2, () => "pizarraReforzada");
  caja(OX - 2, OX + 2, -28, -28, -2, -2, () => "pizarraReforzada");
  caja(OX - 5, OX - 5, -33, -31, -2, -2, ladrillo);
  caja(OX + 5, OX + 5, -33, -30, -2, -2, ladrillo);
  farol(OX - 5, -30, -2, 1.0, 6); farol(OX + 5, -29, -2, 1.0, 6); farol(OX, -33, -1, 0.9, 5);
  pone(OX - 3, -33, -1, "chillador"); pone(OX + 3, -33, -1, "chillador"); pone(OX - 1, -33, 0, "sensor"); pone(OX + 4, -33, 0, "cofre");
}

// ---------------------------------------------------------------- volcado: solo lo que se ve
{
  const vecinos: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const [k, c] of celdas) {
    const [x, y, z] = k.split(",").map(Number);
    if (!vecinos.some(([a, b, d]) => !celdas.has(clave(x + a, y + b, z + d)))) continue;
    BLOQUES.push({ id: BLOQUES.length, x, y, z, tipo: c.tipo, ...c.extra });
  }
  for (const b of sueltos) BLOQUES.push({ id: BLOQUES.length, x: b.x, y: b.y, z: b.z, tipo: b.tipo, ...b.extra });
}
