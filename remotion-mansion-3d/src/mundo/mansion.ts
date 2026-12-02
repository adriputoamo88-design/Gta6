// Construcción del mundo bloque a bloque: casa caja, marcas, mansión, detalles, árboles.
// Cada bloque ocupa [x−0,5, x+0,5] × [y, y+1] × [z−0,5, z+0,5]. El suelo está en y = 0 y la fachada mira a +z.
import type { NombreTipo } from "./bloques";

export type Bloque = {
  tipo: NombreTipo;
  x: number; y: number; z: number;
  /** Giro en cuartos de vuelta alrededor de Y (0 → mira a +z, 1 → +x, 2 → −z, 3 → −x). */
  rot: number;
  etapa: string;
  orden: number;
  /** Contraventana: lado de la bisagra respecto a la ventana y centro de la ventana. */
  bisagra?: { lado: -1 | 1; vx: number; vy: number; vz: number };
  /** Ventana iluminable (paneles interiores). */
  ventana?: boolean;
  /** Etapa cuyo bloque, en la misma celda, sustituye a este. */
  sustituidoPor?: string;
  grupo?: string;
};

const m4 = (n: number) => ((n % 4) + 4) % 4;

// ---------------------------------------------------------------- plantas
/** Planta baja: rectángulo de 21 × 15 y un ala a cada lado (forma de U). */
export const en1 = (x: number, z: number) =>
  (x >= -10 && x <= 10 && z >= -14 && z <= 0) || (((x >= -10 && x <= -6) || (x >= 6 && x <= 10)) && z >= 1 && z <= 6);
const dilata = (f: (x: number, z: number) => boolean) => (x: number, z: number) => {
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (f(x + dx, z + dz)) return true;
  return false;
};
/** Segundo piso: sobresale un bloque por todos los lados. */
export const en2 = dilata(en1);
/** Tejado: un bloque más de alero. */
export const enT = dilata(en2);

const borde = (f: (x: number, z: number) => boolean, x: number, z: number) => {
  if (!f(x, z)) return false;
  for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) if (!f(x + dx, z + dz)) return true;
  return false;
};
const esquina = (f: (x: number, z: number) => boolean, x: number, z: number) => {
  const o = (a: number, b: number) => !f(a, b);
  const convexa = (o(x + 1, z) || o(x - 1, z)) && (o(x, z + 1) || o(x, z - 1));
  const cuatroDentro = !o(x + 1, z) && !o(x - 1, z) && !o(x, z + 1) && !o(x, z - 1);
  const diagonal = o(x + 1, z + 1) || o(x - 1, z + 1) || o(x + 1, z - 1) || o(x - 1, z - 1);
  return convexa || (cuatroDentro && diagonal);
};
/** Orientación hacia fuera de una pared (cuartos de vuelta). */
const haciaFuera = (f: (x: number, z: number) => boolean, x: number, z: number) =>
  !f(x, z + 1) ? 0 : !f(x + 1, z) ? 1 : !f(x, z - 1) ? 2 : 3;
const muroX = (f: (x: number, z: number) => boolean, x: number, z: number) => !f(x, z + 1) || !f(x, z - 1);

/** Recorrido alrededor de la casa empezando por la esquina delantera izquierda (0..1). */
const vuelta = (x: number, z: number) => {
  const a = Math.atan2(x, z + 4);
  return (((a + 1.19) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) / (2 * Math.PI);
};

// ---------------------------------------------------------------- generación
const bloques: Bloque[] = [];
const celdas = new Map<string, Bloque>();
const clave = (x: number, y: number, z: number) => `${x},${y},${z}`;
const pon = (tipo: NombreTipo, x: number, y: number, z: number, etapa: string, orden: number, extra: Partial<Bloque> = {}) => {
  const b: Bloque = { tipo, x, y, z, rot: 0, etapa, orden, ...extra };
  const k = clave(x, y, z);
  const previo = celdas.get(k);
  if (previo && previo.tipo !== "panel" && b.tipo !== "panel") previo.sustituidoPor = etapa;
  if (b.tipo !== "panel") celdas.set(k, b);
  bloques.push(b);
  return b;
};

// --- casa caja (un solo material, plana). Se rompe en el paso «seis pasos».
const casaCaja = (ox: number, oz: number, etapa: string, grupo?: string) => {
  for (let x = -3; x <= 3; x++) for (let z = -6; z <= 0; z++) for (let y = 0; y <= 4; y++) {
    const pared = x === -3 || x === 3 || z === -6 || z === 0;
    if (y < 4 && !pared) continue;
    const orden = Math.hypot(x, z + 0.5, y - 1);
    if (z === 0 && x === 0 && y <= 1) { pon(y === 0 ? "puertaAbajo" : "puertaArriba", ox + x, y, oz + z, etapa, orden, { grupo }); continue; }
    if (z === 0 && Math.abs(x) === 2 && y === 1) {
      pon("cristal", ox + x, y, oz + z, etapa, orden, { grupo });
      pon("panel", ox + x, y, oz + z, etapa, orden, { grupo });
      continue;
    }
    pon("tablonesRoble", ox + x, y, oz + z, etapa, orden, { grupo });
  }
};
casaCaja(0, -3, "casa");
export const VECINAS: [number, number][] = [[-12, -2], [12, -2], [-8, -17], [8, -17], [0, -21]];
VECINAS.forEach(([x, z], i) => casaCaja(x, z, "vecinas", `vecina${i}`));

// --- marcas en el suelo (lana enterrada a ras de suelo)
const Y_MARCA = -0.97;
for (let x = -3; x <= 3; x++) for (let z = -7; z <= -1; z++) {
  if (x === -3 || x === 3 || z === -7 || z === -1) pon("lanaBlanca", x, Y_MARCA, z, "marcaCuadrado", Math.atan2(x, z + 4));
}
{
  // rectángulo 21 × 15: se traza desde la esquina delantera izquierda
  const perim: [number, number][] = [];
  for (let x = -10; x <= 10; x++) perim.push([x, 0]);
  for (let z = -1; z >= -14; z--) perim.push([10, z]);
  for (let x = 9; x >= -10; x--) perim.push([x, -14]);
  for (let z = -13; z <= -1; z++) perim.push([-10, z]);
  perim.forEach(([x, z], i) => pon("lanaCian", x, Y_MARCA, z, "marcaRect", i));
  for (const s of [-1, 1]) {
    const ala: [number, number][] = [];
    for (let z = 1; z <= 6; z++) ala.push([s * 10, z]);
    for (let z = 1; z <= 6; z++) ala.push([s * 6, z]);
    for (let x = 7; x <= 9; x++) ala.push([s * x, 6]);
    ala.forEach(([x, z]) => pon("lanaCian", x, Y_MARCA, z, "marcaAlas", z + (Math.abs(x) === 8 ? 0.5 : 0)));
  }
}

// --- cimientos de piedra (+1 bloque sobre el terreno)
for (let x = -10; x <= 10; x++) for (let z = -14; z <= 6; z++) {
  if (en1(x, z)) pon("piedraLadrillo", x, 0, z, "cimientos", Math.hypot(x + 10, z - 6));
}
for (let x = -1; x <= 1; x++) pon("piedraEscalera", x, 0, 1, "cimientos", 40);

// --- muestra del paso 3 (primer pilar oscuro y primera pared clara, en el ala izquierda)
const MUESTRA_PILAR: [number, number] = [-10, 6];
const MUESTRA_PARED: [number, number] = [-9, 6];

// --- planta baja
for (let x = -10; x <= 10; x++) for (let z = -14; z <= 6; z++) {
  if (!borde(en1, x, z)) continue;
  const mx = muroX(en1, x, z);
  const pilar = esquina(en1, x, z) || (mx ? m4(Math.abs(x)) === 2 : m4(z) === 2);
  const ventana = !pilar && (mx ? m4(Math.abs(x)) === 0 : m4(z) === 0) && !(x === 0 && z === 0);
  const puerta = x === 0 && z === 0;
  const rot = haciaFuera(en1, x, z);
  const p = vuelta(x, z);
  const esMuestraPilar = x === MUESTRA_PILAR[0] && z === MUESTRA_PILAR[1];
  const esMuestraPared = x === MUESTRA_PARED[0] && z === MUESTRA_PARED[1];
  for (let y = 1; y <= 3; y++) {
    if (pilar) { pon("robleOscuro", x, y, z, esMuestraPilar ? "muestraPilar" : "pilares1", p * 10 + y * 0.01); continue; }
    if (puerta && y <= 2) { pon(y === 1 ? "puertaAbajo" : "puertaArriba", x, y, z, "puerta", y, { rot }); continue; }
    if (ventana && y >= 2) {
      pon("cristal", x, y, z, "cristal1", p);
      pon("panel", x, y, z, "cristal1", p, { rot, ventana: true });
      // contraventanas a los dos lados (se abren hacia fuera)
      const [tx, tz] = rot === 0 || rot === 2 ? [1, 0] : [0, 1];
      const [nx, nz] = [[0, 1], [1, 0], [0, -1], [-1, 0]][rot];
      for (const lado of [-1, 1] as const) {
        const sx = x + lado * tx + nx, sz = z + lado * tz + nz;
        // el lado se expresa en el sistema local de la ventana (x local = tangente girada)
        const ladoLocal = (rot === 0 || rot === 3 ? lado : -lado) as -1 | 1;
        pon("trampilla", sx, y, sz, "trampillas", p + (lado + 1) * 0.001, { rot, bisagra: { lado: ladoLocal, vx: x, vy: y, vz: z } });
      }
      continue;
    }
    pon("tablonesClaros", x, y, z, esMuestraPared ? "muestraPared" : "paredes1", p * 10 + y * 0.01);
  }
}

// --- suelo del segundo piso (vuelo de 1 bloque)
for (let x = -11; x <= 11; x++) for (let z = -15; z <= 7; z++) {
  if (en2(x, z)) pon("tablonesOscuros", x, 4, z, "suelo2", Math.hypot(x + 11, z - 7));
}

// --- segundo piso
for (let x = -11; x <= 11; x++) for (let z = -15; z <= 7; z++) {
  if (!borde(en2, x, z)) continue;
  const mx = muroX(en2, x, z);
  const pilar = esquina(en2, x, z) || (mx ? m4(Math.abs(x)) === 3 : m4(z) === 1);
  const ventana = !pilar && (mx ? m4(Math.abs(x)) === 1 : m4(z) === 3);
  const balcon = x === 0 && z === 1;
  const rot = haciaFuera(en2, x, z);
  const p = vuelta(x, z);
  for (let y = 5; y <= 8; y++) {
    if (pilar) { pon("robleOscuro", x, y, z, "pilares2", p * 10 + y * 0.01); continue; }
    const hueco = (balcon && (y === 5 || y === 6)) || (ventana && (y === 6 || y === 7));
    if (hueco) {
      pon("cristal", x, y, z, "cristal2", p);
      pon("panel", x, y, z, "cristal2", p, { rot, ventana: true });
      continue;
    }
    pon(y === 8 ? "tablonesOscuros" : "tablonesClaros", x, y, z, "paredes2", p * 10 + y * 0.01);
  }
}

// --- tejado plano (el error: aparece y se cae)
for (let x = -11; x <= 11; x++) for (let z = -15; z <= 7; z++) {
  if (en2(x, z)) pon("tablonesRoble", x, 9, z, "tejadoPlano", Math.hypot(x, z + 4));
}
// el tejado plano no sustituye a nada: se quita de la tabla de celdas para que el tejado bueno no lo «sustituya»
for (const b of bloques) if (b.etapa === "tejadoPlano") celdas.delete(clave(b.x, b.y, b.z));

// --- tejado de pizarra en pendiente (a cuatro aguas, con limas en las esquinas)
const altura = new Map<string, number>();
const distT = (x: number, z: number) => {
  if (!enT(x, z)) return 0;
  for (let r = 1; r < 20; r++) {
    for (let dx = -r; dx <= r; dx++) for (let dz = -r; dz <= r; dz++) {
      if (Math.max(Math.abs(dx), Math.abs(dz)) !== r) continue;
      if (!enT(x + dx, z + dz)) return r;
    }
  }
  return 20;
};
for (let x = -12; x <= 12; x++) for (let z = -16; z <= 8; z++) altura.set(`${x},${z}`, distT(x, z));
const h = (x: number, z: number) => altura.get(`${x},${z}`) ?? 0;
export const alturaTejado = (x: number, z: number) => 8 + h(x, z);
for (let x = -12; x <= 12; x++) for (let z = -16; z <= 8; z++) {
  const d = h(x, z);
  if (!d) continue;
  const baja = (a: number, b: number) => h(a, b) < d;
  const pz = baja(x, z + 1), nz = baja(x, z - 1), px = baja(x + 1, z), nx = baja(x - 1, z);
  const orden = d + vuelta(x, z) * 0.9;
  if ((pz && nz) || (px && nx) || (!pz && !nz && !px && !nx)) { pon("pizarra", x, 8 + d, z, "tejado", orden); continue; }
  const rot = pz ? 0 : nz ? 2 : px ? 1 : 3;
  pon("pizarraEscalera", x, 8 + d, z, "tejado", orden, { rot });
}

// --- buhardillas (dos, en el faldón delantero)
for (const c of [-3, 3]) {
  const zf = 0;
  const y0 = alturaTejado(c, zf); // 11
  // ocultar el tejado que queda dentro del cuerpo de la buhardilla
  for (let x = c - 1; x <= c + 1; x++) for (let z = zf - 1; z <= zf; z++) {
    const k = clave(x, alturaTejado(x, z), z);
    const b = celdas.get(k);
    if (b && b.etapa === "tejado") b.sustituidoPor = "buhardillas";
  }
  let o = 0;
  for (let y = y0; y <= y0 + 1; y++) for (let x = c - 1; x <= c + 1; x++) for (let z = zf - 1; z <= zf; z++) {
    if (z === zf && x === c) { pon("cristal", x, y, z, "buhardillas", o); pon("panel", x, y, z, "buhardillas", o++, { ventana: true }); continue; }
    pon(z === zf && x !== c ? "robleOscuro" : "tablonesClaros", x, y, z, "buhardillas", o++);
  }
  // frontón y tejadillo
  for (const [x, y] of [[c - 1, y0 + 2], [c, y0 + 2], [c + 1, y0 + 2], [c, y0 + 3]]) pon("tablonesClaros", x, y, zf, "buhardillas", o++);
  for (let z = zf - 2; z <= zf + 1; z++) {
    pon("pizarraEscalera", c - 2, y0 + 2, z, "buhardillas", o++, { rot: 3 });
    pon("pizarraEscalera", c + 2, y0 + 2, z, "buhardillas", o++, { rot: 1 });
    pon("pizarraEscalera", c - 1, y0 + 3, z, "buhardillas", o++, { rot: 3 });
    pon("pizarraEscalera", c + 1, y0 + 3, z, "buhardillas", o++, { rot: 1 });
    pon("pizarraLosa", c, y0 + 4, z, "buhardillas", o++);
  }
}

// --- detalles: balcón, chimenea, faroles, camino y setos
for (let x = -2; x <= 2; x++) for (let z = 2; z <= 3; z++) pon("tablonesOscuros", x, 4, z, "balcon", Math.abs(x) + z * 0.1);
for (const x of [-2, 2]) for (let y = 0; y <= 3; y++) pon("robleOscuro", x, y, 3, "balcon", 3 + y * 0.1);
for (let x = -2; x <= 2; x++) pon("baranda", x, 5, 3, "balcon", 6 + Math.abs(x) * 0.1);
for (const x of [-2, 2]) pon("baranda", x, 5, 2, "balcon", 6.5, { rot: 1 });

export const CHIMENEA = { x: 7, z: -10, cima: alturaTejado(7, -10) + 4 };
for (let y = alturaTejado(7, -10) - 1; y < CHIMENEA.cima; y++) pon("piedraLadrillo", CHIMENEA.x, y, CHIMENEA.z, "chimenea", y);

export const FAROLES: [number, number, number][] = [[-2, 2, 7], [2, 2, 7], [-2, 2, 13], [2, 2, 13]];
for (const [x, yf, z] of FAROLES) {
  pon("poste", x, 0, z, "faroles", z + 0.1);
  pon("poste", x, 1, z, "faroles", z + 0.2);
  pon("farol", x, yf, z, "faroles", z + 0.3);
}
for (let z = 2; z <= 21; z++) for (let x = -1; x <= 1; x++) pon("camino", x, 0, z, "camino", z + Math.abs(x) * 0.3);
for (let z = 8; z <= 21; z++) for (const x of [-3, 3]) pon("seto", x, 0, z, "setos", z);

// --- árboles (siempre)
const arbol = (ox: number, oz: number, alto: number) => {
  for (let y = 0; y < alto; y++) pon("troncoRoble", ox, y, oz, "arboles", 0);
  for (let y = alto - 2; y <= alto + 1; y++) {
    const r = y >= alto ? 1 : 2;
    for (let x = -r; x <= r; x++) for (let z = -r; z <= r; z++) {
      if (x === 0 && z === 0 && y < alto) continue;
      if (Math.abs(x) === r && Math.abs(z) === r && (r === 2 || y === alto + 1)) continue;
      pon("hojas", ox + x, y, oz + z, "arboles", 0);
    }
  }
};
const ARBOLES: [number, number, number][] = [
  [-21, -12, 5], [21, -13, 6], [-25, 3, 5], [25, 3, 5], [-31, -4, 6], [18, 19, 5], [-10, -28, 6], [13, -29, 5],
  [-36, -20, 6], [38, -24, 5], [-42, 8, 6], [40, 12, 6], [-30, -40, 5], [30, -42, 6], [0, -46, 6], [-52, -6, 5], [52, -4, 6], [-20, -50, 6], [22, 36, 5], [-47, 26, 6],
];
ARBOLES.forEach(([x, z, a]) => arbol(x, z, a));

export const BLOQUES = bloques;
