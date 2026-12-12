// El mundo de la historia, bloque a bloque: una pradera con colinas al fondo, árboles y flores. Debajo, tierra y piedra.
// Todo pasa en el mismo sitio y la obra va por ETAPAS (cada bloque tiene la etapa en la que aparece, e0, y en la que se va, e1):
//  1 · el hoyo de 3 bloques en (0, 0) y su tapa        2 · la cueva de 5 × 5 × 2        3 · el túnel hacia el este (hasta x = 32)
//  4 · antorchas en la cueva                            5 · la casita de tierra (7 × 7, 3 de alto) con puerta de madera
//  6 · el enderman se lleva un bloque de la pared       7 · la casa pasa a ser de tablones (con ventanas, mesa, cofre y antorcha)
//  8 · un charco de lava al lado de la casa             9 · parte de la madera se quema   10 · la casa pasa a ser de piedra
// 11 · el zombi tumba la puerta de madera              12 · puerta de hierro             13 · botón al lado de la puerta
// 14 · la cama                                         15 · el creeper abre un cráter    16 · el cráter, reparado
// 17 · la muralla (anillo a 9 bloques)                 18 · el borde que sobresale (anillo a 10 bloques, arriba del todo)
// 19 · el castillo: torres, almenas, torre central, banderas y antorchas.
// Dentro de una etapa, los bloques aparecen (o se van) en su `orden` (0..1) según el progreso de la obra.
// Solo se guardan los bloques del terreno que pueden verse (tocan aire) y todo el plano z = 0 del subsuelo (para el corte de maqueta).
import { TIPOS, type NombreTipo } from "./bloques";
import type { V3 } from "./tipos";

export type Bloque = {
  id: number;
  x: number; y: number; z: number;
  tipo: NombreTipo;
  /** Factor de luz (< 1 = más oscuro). */
  sombra?: number;
  /** Bajo tierra, junto a la cueva: recibe la luz de la cueva (casi negra) en vez de la del cielo. */
  cueva?: boolean;
  /** Etapa en la que aparece y en la que desaparece (sin valor: siempre). */
  e0?: number; e1?: number;
  /** Orden dentro de su etapa (0..1). */
  orden?: number;
  /** Solo existe con esta etiqueta activa / solo sin ella. */
  tag?: string; notag?: string;
};
export type Luz = { pos: V3; color: [number, number, number]; radio: number; fuerza: number; parpadeo?: number; /** false = luz de relleno, sin halo visible. */ halo?: boolean };

export const ETAPA = {
  prado: 0, hoyo: 1, cueva: 2, tunel: 3, antorchas: 4, casaTierra: 5, hueco: 6, casaMadera: 7, lava: 8, quema: 9, casaPiedra: 10,
  puertaRota: 11, puertaHierro: 12, boton: 13, cama: 14, explosion: 15, reparada: 16, muralla: 17, borde: 18, castillo: 19,
} as const;

const ruido = (x: number, y: number, z: number, s = 0) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + s * 19.3) * 43758.5453;
  return v - Math.floor(v);
};
export const clave = (x: number, y: number, z: number) => `${x},${y},${z}`;

export const BLOQUES: Bloque[] = [];
export const LUCES_FIJAS: Luz[] = [];

// ================================================================= lugares de la historia
/** Mundo: de −R a R en x y z. Fondo del subsuelo. */
const R = 48, FONDO = -24;
/** El hoyo de la primera noche: la columna (0, 0) de y = −1 a −3. */
export const HOYO: V3 = [0, -3, 0];
/** La cueva: de x0 a x1, de z0 a z1, y = −3 y −2. */
export const CUEVA = { x0: -2, x1: 2, z0: -2, z1: 2, y0: -3, y1: -2 };
/** El túnel hacia el este (z = 0). */
export const TUNEL = { x0: 3, x1: 32, z: 0 };
/** La casa: muros en x = ±3 y z = ±3, de y = 0 a 2; tejado en y = 3. Puerta en (0, 0..1, 3). */
export const CASA = { r: 3, alto: 3, puerta: [0, 0, 3] as V3 };
/** El botón, por fuera, a la derecha de la puerta. */
export const BOTON: V3 = [1, 1, 4];
/** La cama, dentro, contra la pared del fondo. */
export const CAMA = { cabeza: [-2, 0, -2] as V3, pie: [-2, 0, -1] as V3 };
/** El charco de lava (a un bloque del muro este, sin tocarlo). */
export const LAVA: V3[] = [[5, -1, 0], [5, -1, 1], [6, -1, 0], [6, -1, 1]];
/** Donde explota el creeper (delante, a la izquierda de la casa). */
export const EXPLOSION: V3 = [-4.6, 0.6, 2.2];
/** La muralla: anillo cuadrado a M bloques del centro, de y = 0 a 3. El borde: anillo a M + 1, en y = 3. */
export const MURALLA = { r: 9, alto: 4, borde: 10 };
/** Plano del corte de lado (perfil de la muralla). */
export const CORTE_X = -4;
/** Antorchas de la cueva (punta de la llama). */
export const ANTORCHAS_CUEVA: V3[] = [];
/** Antorcha dentro de la casa (punta de la llama). */
export const ANTORCHA_CASA: V3 = [0, 1.82, -2.38];
/** Antorchas del castillo (punta de la llama). */
export const ANTORCHAS_CASTILLO: V3[] = [];
/** Bloques de madera que arden y desaparecen (etapa 9), con su orden. */
export const QUEMA: { en: V3; orden: number }[] = [];
/** Puntas de las banderas del castillo. */
export const BANDERAS: V3[] = [];

// ---------------------------------------------------------------- construcción
type Celda = { tipo: NombreTipo; extra?: Partial<Bloque> };
/** Terreno (se guarda solo lo que se ve). */
const celdas = new Map<string, Celda>();
/** Plantas y bloques sueltos del terreno. */
const sueltos: Omit<Bloque, "id">[] = [];
/** Bloques con etapa (siempre se guardan). */
const obra: Omit<Bloque, "id">[] = [];
/** Celdas que en algún momento quedan vacías (hoyo, cueva, túnel, cráter): cuentan como aire para decidir qué se ve. */
const huecos = new Set<string>();
const entero = (t: NombreTipo) => {
  const d = TIPOS[t] as { forma: string; transparente?: boolean; recorte?: boolean };
  return d.forma === "cubo" && !d.transparente && !d.recorte;
};
const pone = (x: number, y: number, z: number, tipo: NombreTipo, extra?: Partial<Bloque>) => celdas.set(clave(x, y, z), { tipo, extra });
const suelto = (x: number, y: number, z: number, tipo: NombreTipo, extra?: Partial<Bloque>) => sueltos.push({ x, y, z, tipo, ...extra });
const etapa = (x: number, y: number, z: number, tipo: NombreTipo, e: Partial<Bloque>) => obra.push({ x, y, z, tipo, orden: 0, ...e });
const enMundo = (x: number, z: number) => Math.abs(x) <= R && Math.abs(z) <= R;

// ---------------------------------------------------------------- terreno: llano en el centro, colinas suaves alrededor
const ALTURA = new Map<string, number>();
/** Altura del suelo (y de la cara de arriba de la hierba = 0 en el llano). */
export const alturaSuelo = (x: number, z: number) => {
  const k = `${x},${z}`;
  const h0 = ALTURA.get(k);
  if (h0 !== undefined) return h0;
  const r = Math.hypot(x, z * 1.15);
  const fondo = z < 0 ? 1.25 : 0.55;
  const v = r < 22 ? 0 : Math.max(0, Math.floor(((r - 22) * 0.2 + 1.6 * Math.sin(x * 0.21 + 0.7) * Math.cos(z * 0.17) + 1.2 * ruido(Math.floor(x / 3), 0, Math.floor(z / 3), 3)) * fondo));
  ALTURA.set(k, v);
  return v;
};
{
  for (let x = -R; x <= R; x++) for (let z = -R; z <= R; z++) {
    const h = alturaSuelo(x, z);
    pone(x, h - 1, z, "hierba");
    for (let y = h - 2; y >= FONDO; y--) {
      let t: NombreTipo = y >= h - 3 && y >= -3 ? "tierra" : y === FONDO ? "pizarraProfunda" : "piedra";
      if (t === "piedra" && y <= -5) { const q = ruido(x, y, z, 4); if (q > 0.965) t = "menaCarbon"; else if (q > 0.95 && y <= -6) t = "menaHierro"; }
      pone(x, y, z, t);
    }
  }
}

// ---------------------------------------------------------------- 1 · el hoyo y su tapa · 2 · la cueva · 3 · el túnel
{
  const cava = (x: number, y: number, z: number, e1: number, orden: number) => {
    const k = clave(x, y, z);
    const c = celdas.get(k);
    if (!c) return;
    celdas.delete(k); huecos.add(k);
    etapa(x, y, z, c.tipo, { e1, orden, cueva: y < -1 });
  };
  cava(0, -1, 0, ETAPA.hoyo, 0.06); cava(0, -2, 0, ETAPA.hoyo, 0.32); cava(0, -3, 0, ETAPA.hoyo, 0.58);
  // la tapa (Pico la rompe al salir, en la etapa 5: desde entonces el hoyo es la entrada a la cueva desde la casa)
  etapa(0, -1, 0, "tierra", { e0: ETAPA.hoyo, e1: ETAPA.casaTierra, orden: 0.9 });
  for (let x = CUEVA.x0; x <= CUEVA.x1; x++) for (let z = CUEVA.z0; z <= CUEVA.z1; z++) for (let y = CUEVA.y0; y <= CUEVA.y1; y++) {
    if (x === 0 && z === 0) continue;
    const d = Math.hypot(x, z) + (y === CUEVA.y1 ? 0.15 : 0);
    cava(x, y, z, ETAPA.cueva, Math.min(0.97, d / 3.1));
  }
  for (let x = TUNEL.x0; x <= TUNEL.x1; x++) for (let y = CUEVA.y0; y <= CUEVA.y1; y++)
    cava(x, y, TUNEL.z, ETAPA.tunel, (x - TUNEL.x0 + (y === CUEVA.y1 ? 0 : 0.5)) / (TUNEL.x1 - TUNEL.x0 + 1));
  // 4 · antorchas en las paredes de la cueva (dos al fondo y una en cada lado)
  const ant: [number, number, number, NombreTipo, V3][] = [
    [-1, -2, -2, "antorchaN", [0, 0.32, -0.38]], [1, -2, -2, "antorchaN", [0, 0.32, -0.38]],
    [-2, -2, 0, "antorchaO", [-0.38, 0.32, 0]], [2, -2, -1, "antorchaE", [0.38, 0.32, 0]],
  ];
  ant.forEach(([x, y, z, t, o], i) => {
    etapa(x, y, z, t, { e0: ETAPA.antorchas, orden: i / ant.length });
    ANTORCHAS_CUEVA.push([x + o[0], y + 0.5 + o[1], z + o[2]]);
  });
}

// ---------------------------------------------------------------- 8 · el charco de lava (la hierba vuelve en la etapa 10)
{
  for (const [x, y, z] of LAVA) {
    const k = clave(x, y, z);
    celdas.delete(k); huecos.add(k);
    etapa(x, y, z, "hierba", { e1: ETAPA.lava, orden: 0.1 });
    etapa(x, y, z, "lava", { e0: ETAPA.lava, e1: ETAPA.casaPiedra, orden: 0.1 });
    etapa(x, y, z, "hierba", { e0: ETAPA.casaPiedra, orden: 0.02 });
  }
}

// ---------------------------------------------------------------- 15 · el cráter del creeper (el terreno; los muros, más abajo)
const dExp = (x: number, y: number, z: number) => Math.hypot(x - EXPLOSION[0], y + 0.5 - EXPLOSION[1], z - EXPLOSION[2]);
const R_TIERRA = 2.75, R_PIEDRA = 1.85;
{
  for (let x = -9; x <= 0; x++) for (let z = -2; z <= 7; z++) for (let y = -4; y <= -1; y++) {
    if (dExp(x, y, z) > R_TIERRA) continue;
    const k = clave(x, y, z);
    const c = celdas.get(k);
    if (!c) continue;
    celdas.delete(k); huecos.add(k);
    etapa(x, y, z, c.tipo, { e1: ETAPA.explosion, orden: 0.3 });
    etapa(x, y, z, c.tipo, { e0: ETAPA.reparada, orden: (dExp(x, y, z) / R_TIERRA) * 0.6 });
  }
}

// ---------------------------------------------------------------- la casa: tierra (5) → tablones (7) → piedra (10)
{
  const { r } = CASA;
  type Pieza = { x: number; y: number; z: number; ventana: boolean; puerta: boolean; techo: boolean };
  const piezas: Pieza[] = [];
  for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) for (let y = 0; y <= 3; y++) {
    const muro = Math.abs(x) === r || Math.abs(z) === r;
    if (y < 3 && !muro) continue;
    const puerta = x === 0 && z === r && y <= 1;
    const ventana = y === 1 && ((z === r && Math.abs(x) === 2) || (Math.abs(x) === r && z === 0) || (z === -r && x === 0));
    piezas.push({ x, y, z, ventana, puerta, techo: y === 3 });
  }
  // orden de construcción: por filas de abajo arriba, dando la vuelta a la casa
  const ordenDe = (p: Pieza) => {
    if (p.techo) return 0.72 + 0.27 * (Math.hypot(p.x, p.z) / (r * 1.42));
    const a = (Math.atan2(p.x, p.z) + Math.PI) / (Math.PI * 2);
    return (p.y + a) / 3 * 0.72;
  };
  const HUECO: V3 = [2, 1, 3];
  for (const p of piezas) {
    if (p.puerta) continue;
    const o = ordenDe(p);
    const esHueco = p.x === HUECO[0] && p.y === HUECO[1] && p.z === HUECO[2];
    // 5 · tierra (con hierba arriba en el tejado); el bloque del hueco se lo lleva el enderman en la etapa 6
    etapa(p.x, p.y, p.z, p.techo ? "hierba" : "tierra", { e0: ETAPA.casaTierra, e1: esHueco ? ETAPA.hueco : ETAPA.casaMadera, orden: esHueco ? 0.5 : o });
    // 7 · tablones (las ventanas, de cristal). Parte de la madera arde en la etapa 9 (el muro este, cerca de la lava, y la esquina del tejado donde cae el rayo)
    const arde = !p.ventana && ((p.x === r && p.z >= -1) || (p.techo && p.x >= 1 && p.z >= 0));
    if (arde) QUEMA.push({ en: [p.x, p.y, p.z], orden: clamp01((p.techo ? Math.hypot(p.x - 2, p.z - 2) / 3 : (p.y === 0 ? 0.1 : 0.25) + Math.abs(p.z - 0.5) * 0.15)) });
    const ordenQuema = arde ? clamp01((p.techo ? Math.hypot(p.x - 2, p.z - 2) / 3 : (p.y === 0 ? 0.1 : 0.25) + Math.abs(p.z - 0.5) * 0.15)) : 0;
    etapa(p.x, p.y, p.z, p.ventana ? "cristal" : p.techo ? "tablonesOscuros" : "tablonesRoble", {
      e0: ETAPA.casaMadera, e1: p.ventana ? undefined : arde ? ETAPA.quema : ETAPA.casaPiedra, orden: arde ? ordenQuema : o,
    });
    if (p.ventana) continue;
    // 10 · piedra (con el cráter del creeper en la 15 y la reparación en la 16)
    const roto = dExp(p.x, p.y, p.z) <= R_PIEDRA;
    const tipo: NombreTipo = p.techo ? "piedraLadrillo" : "roca";
    etapa(p.x, p.y, p.z, tipo, { e0: ETAPA.casaPiedra, e1: roto ? ETAPA.explosion : undefined, orden: arde ? ordenQuema * 0.5 : 0.5 * o + 0.5 });
    if (roto) etapa(p.x, p.y, p.z, tipo, { e0: ETAPA.reparada, orden: 0.6 + 0.4 * (dExp(p.x, p.y, p.z) / R_PIEDRA) });
  }
  // puerta de madera (5 → 11), puerta de hierro (12) cerrada o abierta, botón (13)
  const [px, , pz] = CASA.puerta;
  etapa(px, 0, pz, "maderaAbajo", { e0: ETAPA.casaTierra, e1: ETAPA.puertaRota, orden: 0.98 });
  etapa(px, 1, pz, "maderaArriba", { e0: ETAPA.casaTierra, e1: ETAPA.puertaRota, orden: 0.98 });
  etapa(px, 0, pz, "hierroAbajo", { e0: ETAPA.puertaHierro, orden: 0.3, notag: "abierta" });
  etapa(px, 1, pz, "hierroArriba", { e0: ETAPA.puertaHierro, orden: 0.3, notag: "abierta" });
  etapa(px, 0, pz, "hierroAbajoAbierta", { e0: ETAPA.puertaHierro, orden: 0.3, tag: "abierta" });
  etapa(px, 1, pz, "hierroArribaAbierta", { e0: ETAPA.puertaHierro, orden: 0.3, tag: "abierta" });
  etapa(BOTON[0], BOTON[1], BOTON[2], "boton", { e0: ETAPA.boton, orden: 0.3 });
  // dentro: mesa, cofre y antorcha (7); la cama (14)
  etapa(2, 0, -2, "mesaTrabajo", { e0: ETAPA.casaMadera, orden: 0.99 });
  etapa(1, 0, -2, "cofre", { e0: ETAPA.casaMadera, orden: 0.99 });
  etapa(0, 1, -2, "antorchaN", { e0: ETAPA.casaMadera, orden: 0.99 });
  etapa(CAMA.cabeza[0], 0, CAMA.cabeza[2], "camaCabeza", { e0: ETAPA.cama, orden: 0.5 });
  etapa(CAMA.pie[0], 0, CAMA.pie[2], "camaPie", { e0: ETAPA.cama, orden: 0.5 });
}

// ---------------------------------------------------------------- 17 · la muralla · 18 · el borde · 19 · el castillo
{
  const { r: M, alto, borde: B } = MURALLA;
  const anillo = (r: number) => {
    const lista: [number, number][] = [];
    for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) if (Math.max(Math.abs(x), Math.abs(z)) === r) lista.push([x, z]);
    return lista;
  };
  const vuelta = (x: number, z: number) => (Math.atan2(x, z) + Math.PI) / (Math.PI * 2);
  for (const [x, z] of anillo(M)) for (let y = 0; y < alto; y++) {
    const puerta = x === 0 && z === M && y <= 1;
    if (puerta) { etapa(x, y, z, y === 0 ? "hierroAbajo" : "hierroArriba", { e0: ETAPA.muralla, orden: 0.97 }); continue; }
    etapa(x, y, z, "piedraLadrillo", { e0: ETAPA.muralla, orden: Math.min(0.96, (y + vuelta(x, z)) / alto) });
  }
  for (const [x, z] of anillo(B)) etapa(x, alto - 1, z, "piedraLadrillo", { e0: ETAPA.borde, orden: vuelta(x, z) });
  // 19 · el castillo: aparece en oleadas desde el centro hacia fuera y de abajo arriba
  const ola = (x: number, y: number, z: number) => Math.min(0.98, 0.08 + (Math.max(Math.abs(x), Math.abs(z)) / (B + 1)) * 0.55 + (y / 10) * 0.35);
  const cas = (x: number, y: number, z: number, t: NombreTipo) => etapa(x, y, z, t, { e0: ETAPA.castillo, orden: ola(x, y, z) });
  // almenas sobre la muralla (una sí, una no)
  for (const [x, z] of anillo(B)) if ((x + z) % 2 === 0 && !(Math.abs(x) >= M - 1 && Math.abs(z) >= M - 1)) cas(x, alto, z, "piedraLadrillo");
  // torres en las esquinas: 3 × 3, de y = 0 a 6, con almenas
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const cx = sx * M, cz = sz * M;
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) {
      for (let y = 0; y <= 6; y++) {
        const ya = Math.max(Math.abs(cx + dx), Math.abs(cz + dz)) === B && y === alto - 1;
        if (ya || (Math.max(Math.abs(cx + dx), Math.abs(cz + dz)) === M && y < alto)) continue; // ya está (muralla o borde)
        cas(cx + dx, y, cz + dz, y === 6 ? "piedraLadrillo" : (y + dx + dz) % 3 === 0 ? "ladrilloMusgo" : "piedraLadrillo");
      }
      if (Math.abs(dx) === 1 && Math.abs(dz) === 1) cas(cx + dx, 7, cz + dz, "piedraLadrillo");
    }
    // bandera: un poste y una tela roja
    cas(cx, 7, cz, "poste"); cas(cx, 8, cz, "poste"); cas(cx, 9, cz, "poste");
    etapa(cx, 9, cz, "bandera", { e0: ETAPA.castillo, orden: 0.99 });
    BANDERAS.push([cx, 10, cz]);
  }
  // la casa se convierte en el torreón: almenas en el tejado y una torre central con bandera
  for (let x = -3; x <= 3; x++) for (let z = -3; z <= 3; z++) {
    if (Math.max(Math.abs(x), Math.abs(z)) === 3 && (x + z) % 2 === 0) cas(x, 4, z, "piedraLadrillo");
  }
  for (let x = -1; x <= 1; x++) for (let z = -1; z <= 1; z++) for (let y = 4; y <= 6; y++) cas(x, y, z, y === 5 && x === 0 && Math.abs(z) === 1 ? "cristal" : "piedraLadrillo");
  for (const [x, z] of anillo(1)) if ((x + z) % 2 !== 0) cas(x, 7, z, "piedraLadrillo");
  cas(0, 7, 0, "poste"); cas(0, 8, 0, "poste"); cas(0, 9, 0, "poste");
  etapa(0, 9, 0, "bandera", { e0: ETAPA.castillo, orden: 0.99 });
  BANDERAS.push([0, 10, 0]);
  // antorchas sobre la muralla, a los lados de la puerta y en el centro de cada lado
  const ants: V3[] = [[-2, alto, B], [2, alto, B], [-B, alto, 0], [B, alto, 0], [0, alto, -B], [-5, alto, B], [5, alto, B]];
  for (const [x, y, z] of ants) {
    if ((x + z) % 2 === 0) continue; // en el hueco entre almenas
    cas(x, y, z, "antorcha");
    ANTORCHAS_CASTILLO.push([x, y + 0.2, z]);
  }
}

// ---------------------------------------------------------------- árboles, hierba alta y flores (fuera de donde pasa la historia)
const libre = (x: number, z: number) => {
  const m = Math.max(Math.abs(x), Math.abs(z));
  if (m <= MURALLA.borde + 1) return false;
  if (Math.abs(x) <= 6 && z > 0 && z <= 22) return false; // el camino de la cámara por delante
  return true;
};
{
  const ARBOLES: [number, number][] = [[-15, -7], [14, -13], [-19, 4], [19, 3], [6, -19], [-8, -20], [-24, -14], [25, -9], [-14, 15], [16, 14], [0, -26], [-29, 3], [29, 6]];
  for (const [x, z] of ARBOLES) {
    const h = alturaSuelo(x, z);
    const alto = 4 + Math.floor(ruido(x, 1, z, 5) * 2);
    for (let k = 0; k < alto; k++) suelto(x, h + k, z, "troncoRoble");
    for (let y = h + alto - 2; y <= h + alto + 1; y++) {
      const rr = y >= h + alto ? 1 : 2;
      for (let dx = -rr; dx <= rr; dx++) for (let dz = -rr; dz <= rr; dz++) {
        if (dx === 0 && dz === 0 && y < h + alto) continue;
        if (Math.abs(dx) === rr && Math.abs(dz) === rr && ruido(x + dx, y, z + dz, 6) > 0.4) continue;
        suelto(x + dx, y, z + dz, "hojas");
      }
    }
  }
  for (let x = -R + 1; x < R; x++) for (let z = -R + 1; z < R; z++) {
    if (!libre(x, z) || ARBOLES.some(([a, b]) => Math.abs(a - x) <= 2 && Math.abs(b - z) <= 2)) continue;
    const q = ruido(x, 2, z, 7);
    const h = alturaSuelo(x, z);
    if (q > 0.925) suelto(x, h, z, "hierbaAlta");
    else if (q > 0.915) suelto(x, h, z, "florRoja");
    else if (q > 0.905) suelto(x, h, z, "florAmarilla");
  }
  // algo de hierba alta dentro del patio del castillo (lejos de la casa)
  for (let x = -8; x <= 8; x++) for (let z = -8; z <= 8; z++) {
    if (Math.max(Math.abs(x), Math.abs(z)) <= 5 || z > 4 || dExp(x, 0, z) < 3.5) continue;
    if (ruido(x, 3, z, 8) > 0.9) etapa(x, 0, z, "hierbaAlta", { e0: ETAPA.muralla, orden: 0.5 });
  }
}

// ---------------------------------------------------------------- volcado: solo lo que se ve
{
  const vecinos: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const solido = (x: number, y: number, z: number) => {
    if (!enMundo(x, z)) return y < alturaSuelo(Math.max(-R, Math.min(R, x)), Math.max(-R, Math.min(R, z))); // fuera del mundo: cuenta como lleno
    const k = clave(x, y, z);
    return celdas.has(k) && !huecos.has(k);
  };
  const junto = (x: number, y: number, z: number) => vecinos.some(([a, b, d]) => huecos.has(clave(x + a, y + b, z + d)));
  for (const [k, c] of celdas) {
    const [x, y, z] = k.split(",").map(Number);
    // los cortes de maqueta dejan ver el plano z = 0 del subsuelo y el plano x = −4 (el perfil de la muralla)
    const plano = (z === 0 && y < alturaSuelo(x, 0) - 1) || (x === CORTE_X && y < alturaSuelo(x, z) - 1 && Math.abs(z) <= 16);
    if (!plano && !vecinos.some(([a, b, d]) => !solido(x + a, y + b, z + d))) continue;
    const cueva = y <= -1 && junto(x, y, z) && !(LAVA.some((l) => Math.abs(l[0] - x) + Math.abs(l[2] - z) <= 1 && y >= -2)) && Math.abs(x - EXPLOSION[0]) + Math.abs(z - EXPLOSION[2]) > 4;
    // el subsuelo, más oscuro cuanto más hondo (en el corte)
    const sombra = y < -1 ? Math.max(0.5, 1 + (y + 1) * 0.06) : undefined;
    BLOQUES.push({ id: BLOQUES.length, x, y, z, tipo: c.tipo, sombra, cueva: cueva || undefined, ...c.extra });
  }
  for (const b of sueltos) BLOQUES.push({ id: BLOQUES.length, ...b });
  for (const b of obra) {
    const sombra = b.y < -1 ? Math.max(0.5, 1 + (b.y + 1) * 0.06) : undefined;
    BLOQUES.push({ id: BLOQUES.length, sombra, ...b });
  }
}
function clamp01(x: number) { return Math.max(0, Math.min(1, x)); }
/** Índice de bloques por posición (puede haber varios por celda, de etapas distintas). */
export const POR_CLAVE = (() => {
  const m = new Map<string, Bloque[]>();
  for (const b of BLOQUES) { const k = clave(b.x, b.y, b.z); const l = m.get(k) ?? []; l.push(b); m.set(k, l); }
  return m;
})();
