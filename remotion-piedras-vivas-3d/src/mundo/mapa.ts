// El mundo de la historia, bloque a bloque:
//  - La SALA de la fortaleza donde pica Pico: 13 × 13 bloques por dentro y 6 de alto, de ladrillos de piedra
//    (algunos con musgo y otros agrietados), antorchas en las paredes, telarañas en las esquinas, una ventana con barrotes
//    y una puerta al pasillo del este. Las paredes tienen dos bloques de grosor y detrás hay roca.
//  - Pico pica en la pared norte (z = −7). Los bloques que rompe están en ROTOS, en orden; el cuarto es una piedra
//    infestada: de ahí sale la primera lepisma.
//  - INFESTADAS: bloques de las paredes que parecen ladrillos normales, pero esconden una lepisma
//    (ordenados de más cerca a más lejos de Pico: salen en ese orden).
//  - Detrás de la pared norte está la sala del portal del End (marcos con ojos, un foso de lava y la jaula de lepismas).
//  - Lejos, al este (x ≈ 220), unas montañas con nieve en las cumbres: allí también se esconden lepismas (MONTE.infestada).
// Solo se guardan los bloques que pueden verse (los que tocan aire o un bloque que no es entero) y los de la zona donde
// pica Pico (aparecen al romper los de delante).
import { TIPOS, type NombreTipo } from "./bloques";
import type { V3 } from "./tipos";

export type Bloque = {
  id: number;
  x: number; y: number; z: number;
  tipo: NombreTipo;
  /** Factor de luz (< 1 = más oscuro). */
  sombra?: number;
};
export type Luz = { pos: V3; color: [number, number, number]; radio: number; fuerza: number; parpadeo?: number; /** false = luz de relleno, sin halo visible. */ halo?: boolean };

const ruido = (x: number, y: number, z: number, s = 0) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + s * 19.3) * 43758.5453;
  return v - Math.floor(v);
};
export const clave = (x: number, y: number, z: number) => `${x},${y},${z}`;

export const BLOQUES: Bloque[] = [];
export const LUCES_FIJAS: Luz[] = [];
/** Punta de la llama de cada antorcha de la sala (para las llamitas que se mueven). */
export const ANTORCHAS: V3[] = [];

// ---------------------------------------------------------------- construcción: celdas enteras y bloques sueltos
type Celda = { tipo: NombreTipo; extra?: Partial<Bloque> };
const celdas = new Map<string, Celda>();
const sueltos = new Map<string, { x: number; y: number; z: number; tipo: NombreTipo; extra?: Partial<Bloque> }>();
/** Bloques que se guardan aunque estén tapados (la pared donde pica Pico). */
const siempre = new Set<string>();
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
const caja = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, fn: (x: number, y: number, z: number) => void) => {
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) fn(x, y, z);
};

// ================================================================= lugares de la historia
/** El interior de la sala (aire): de x0 a x1, de z0 a z1 y de y = 0 a y = alto − 1. */
export const SALA = { x0: -6, x1: 6, z0: -6, z1: 6, alto: 6 };
/** Donde está Pico picando (de cara a la pared norte, giro = π). */
export const P_PICA: V3 = [0, 0, -5.6];
/** Los bloques que rompe Pico, en orden: «un bloque, otro, otro más»… y el cuarto, la piedra con la lepisma. */
export const ROTOS: V3[] = [[0, 1, -7], [1, 1, -7], [-1, 1, -7], [0, 0, -7]];
/** Bloques infestados de las paredes de la sala, de más cerca a más lejos del sitio donde pica Pico. */
export const INFESTADAS: V3[] = (() => {
  const lista: V3[] = [
    // pared norte (z = −7)
    [-3, 0, -7], [-3, 1, -7], [3, 1, -7], [-4, 2, -7], [2, 3, -7], [4, 3, -7], [-2, 3, -7], [5, 0, -7], [-6, 1, -7], [6, 4, -7], [-5, 4, -7],
    // pared oeste (x = −7), sin tocar la ventana
    [-7, 0, -5], [-7, 3, -2], [-7, 0, 3], [-7, 3, -4], [-7, 4, 3],
    // pared este (x = 7), sin tocar la puerta
    [7, 1, -5], [7, 3, -2], [7, 2, 3], [7, 0, 5],
    // pared sur (z = 7)
    [-3, 1, 7], [2, 0, 7], [4, 3, 7],
  ];
  const d = (p: V3) => Math.hypot(p[0] - ROTOS[3][0], p[1] - ROTOS[3][1], p[2] - ROTOS[3][2]);
  return lista.sort((a, b) => d(a) - d(b));
})();
/** La puerta al pasillo del este (x = 7, de z0 a z1, 3 de alto). */
export const PUERTA = { x: 7, z0: -1, z1: 1, alto: 3 };
/** La sala del portal del End, detrás de la pared norte. */
export const PORTAL = { x0: -5, x1: 5, z0: -22, z1: -11, alto: 7, centro: [0, 1, -17] as V3 };
/** Las montañas (lejos, al este): centro, tamaño y el bloque infestado de un acantilado. */
export const MONTE = { cx: 220, cz: 0, r: 46, infestada: [0, 0, 0] as V3 };

// ---------------------------------------------------------------- la roca alrededor de todo
caja(-12, -4, -26, 12, 10, 12, (x, y, z) => pone(x, y, z, ruido(x, y, z, 1) > 0.93 ? "grava" : ruido(x, y, z, 2) > 0.95 ? "menaCarbon" : "piedra"));

/** Ladrillo de piedra al azar: normal, con musgo o agrietado. */
const ladrillo = (x: number, y: number, z: number): NombreTipo => {
  const r = ruido(x, y, z, 3);
  return r > 0.84 ? "ladrilloMusgo" : r > 0.7 ? "ladrilloAgrietado" : "piedraLadrillo";
};

// ---------------------------------------------------------------- la sala
{
  const { x0, x1, z0, z1, alto } = SALA;
  // paredes, suelo y techo de ladrillo (dos bloques de grosor); dentro, aire
  caja(x0 - 2, -2, z0 - 2, x1 + 2, alto + 1, z1 + 2, (x, y, z) => pone(x, y, z, ladrillo(x, y, z)));
  caja(x0, 0, z0, x1, alto - 1, z1, (x, y, z) => quita(x, y, z));
  // el suelo: más musgo junto a las paredes
  caja(x0, -1, z0, x1, -1, z1, (x, y, z) => {
    const borde = Math.min(x - x0, x1 - x, z - z0, z1 - z);
    pone(x, y, z, ruido(x, y, z, 4) > (borde < 2 ? 0.55 : 0.82) ? "ladrilloMusgo" : ruido(x, y, z, 5) > 0.78 ? "ladrilloAgrietado" : "piedraLadrillo");
  });
  // una franja de ladrillo cincelado a media altura y columnas en las esquinas
  for (let x = x0; x <= x1; x++) for (const z of [z0 - 1, z1 + 1]) pone(x, 3, z, "ladrilloCincelado");
  for (let z = z0; z <= z1; z++) for (const x of [x0 - 1, x1 + 1]) pone(x, 3, z, "ladrilloCincelado");
  for (const [x, z] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]] as [number, number][]) for (let y = 0; y < alto; y++) pone(x, y, z, y === 3 ? "ladrilloCincelado" : "piedraLadrillo");
  // la puerta al pasillo del este (y el pasillo, que se pierde en la oscuridad)
  caja(PUERTA.x, 0, PUERTA.z0, 18, PUERTA.alto - 1, PUERTA.z1, (x, y, z) => quita(x, y, z));
  caja(PUERTA.x + 2, -1, PUERTA.z0 - 1, 19, PUERTA.alto, PUERTA.z1 + 1, (x, y, z) => {
    if (z < PUERTA.z0 || z > PUERTA.z1 || y === -1 || y === PUERTA.alto || x === 19) pone(x, y, z, ladrillo(x, y, z));
  });
  pone(PUERTA.x + 4, 0, PUERTA.z1, "escaleraRota");
  // la ventana con barrotes de la pared oeste (detrás, un pasillo oscuro)
  for (let z = -1; z <= 1; z++) for (let y = 1; y <= 2; y++) pone(x0 - 1, y, z, "barrotes");
  caja(x0 - 5, 1, -1, x0 - 2, 2, 1, (x, y, z) => quita(x, y, z));
  // telarañas en las esquinas del techo y escombros en el suelo
  for (const [x, y, z] of [[x0, alto - 1, z0], [x1, alto - 1, z1], [x0, alto - 1, z1], [x1, alto - 2, z0], [x0, alto - 2, z0 + 1], [x1 - 1, alto - 1, z1]] as V3[]) pone(x, y, z, "telarana");
  pone(x0 + 1, 0, z1 - 1, "losaLadrillo"); pone(x1 - 1, 0, z1 - 2, "escaleraRota"); pone(x0 + 1, 0, z0 + 2, "losaLadrillo");
  // antorchas en las paredes (dos por pared)
  const antorchas: [V3, NombreTipo][] = [
    [[-3, 2, z0], "antorchaN"], [[3, 2, z0], "antorchaN"],
    [[-3, 2, z1], "antorchaS"], [[3, 2, z1], "antorchaS"],
    [[x0, 2, -4], "antorchaO"], [[x0, 2, 4], "antorchaO"],
    [[x1, 2, -4], "antorchaE"], [[x1, 2, 4], "antorchaE"],
  ];
  for (const [p, t] of antorchas) {
    pone(p[0], p[1], p[2], t);
    const dx = t === "antorchaO" ? -0.35 : t === "antorchaE" ? 0.35 : 0, dz = t === "antorchaN" ? -0.35 : t === "antorchaS" ? 0.35 : 0;
    LUCES_FIJAS.push({ pos: [p[0] + dx, p[1] + 0.35, p[2] + dz], color: [1.0, 0.68, 0.34], radio: 7.5, fuerza: 0.95, parpadeo: 0.08 });
    ANTORCHAS.push([p[0] + dx * 1.1, p[1] + 0.32, p[2] + dz * 1.1]);
  }
  // la pared donde pica Pico: se guarda entera (al romper un bloque se ve el de detrás)
  caja(-3, -1, z0 - 3, 3, 3, z0 - 1, (x, y, z) => siempre.add(clave(x, y, z)));
  for (const [x, y, z] of ROTOS) pone(x, y, z, "piedraLadrillo");
  pone(ROTOS[3][0], ROTOS[3][1], ROTOS[3][2], "ladrilloInfestado");
  // los bloques infestados (iguales por fuera)
  for (const [x, y, z] of INFESTADAS) pone(x, y, z, "ladrilloInfestado");
}

// ---------------------------------------------------------------- la sala del portal del End (detrás de la pared norte)
{
  const { x0, x1, z0, z1, alto } = PORTAL;
  caja(x0 - 2, -2, z0 - 2, x1 + 2, alto + 1, z1 + 2, (x, y, z) => pone(x, y, z, ladrillo(x, y, z)));
  caja(x0, 0, z0, x1, alto - 1, z1, (x, y, z) => quita(x, y, z));
  // foso de lava delante de la escalera
  for (let x = -2; x <= 2; x++) for (const z of [-13, -12]) { quita(x, -1, z); pone(x, -2, z, "lava"); }
  // escalera y plataforma
  for (let x = -1; x <= 1; x++) pone(x, 0, -14, "escaleraLadrillo");
  caja(-3, 0, -20, 3, 0, -15, (x, y, z) => pone(x, y, z, "piedraLadrillo"));
  // el marco del portal: 12 marcos alrededor de un hueco de 3 × 3 (algunos con ojo)
  const [cx, , cz] = PORTAL.centro;
  const ojos = new Set(["-1,-2", "1,2", "2,0", "-2,1", "0,-2"]);
  for (let dx = -2; dx <= 2; dx++) for (let dz = -2; dz <= 2; dz++) {
    const borde = Math.abs(dx) === 2 || Math.abs(dz) === 2;
    if (!borde || (Math.abs(dx) === 2 && Math.abs(dz) === 2)) continue;
    pone(cx + dx, 1, cz + dz, ojos.has(`${dx},${dz}`) ? "marcoOjo" : "marcoPortal");
  }
  // la jaula de las lepismas, en lo alto de la escalera
  pone(2, 1, -15, "jaula");
  // antorchas
  for (const [p, t] of [[[x0, 3, -16], "antorchaO"], [[x1, 3, -16], "antorchaE"], [[-3, 3, z0], "antorchaN"], [[3, 3, z0], "antorchaN"]] as [V3, NombreTipo][]) {
    pone(p[0], p[1], p[2], t);
    LUCES_FIJAS.push({ pos: [p[0], p[1] + 0.35, p[2]], color: [1.0, 0.68, 0.34], radio: 7, fuerza: 0.85, parpadeo: 0.08 });
  }
  // la luz de la lava y el resplandor verde de los ojos
  LUCES_FIJAS.push({ pos: [0, -1, -12.5], color: [1.0, 0.45, 0.12], radio: 7, fuerza: 1.0, parpadeo: 0.1 });
  LUCES_FIJAS.push({ pos: [cx, 2.2, cz], color: [0.35, 0.95, 0.75], radio: 6, fuerza: 0.6, halo: false });
}

// ---------------------------------------------------------------- las montañas (con nieve en las cumbres)
{
  const { cx, cz, r } = MONTE;
  const alt = (x: number, z: number) => {
    const dx = x - cx, dz = z - cz;
    // dos picos y una cresta, con ondulaciones
    const p1 = 26 * Math.exp(-((dx + 8) ** 2 + (dz + 14) ** 2) / 380);
    const p2 = 20 * Math.exp(-((dx - 16) ** 2 + (dz + 4) ** 2) / 300);
    const cresta = 12 * Math.exp(-((dz + 22) ** 2) / 200);
    const onda = 2.2 * Math.sin(dx * 0.31 + 1.2) * Math.cos(dz * 0.27) + 1.4 * ruido(Math.floor(dx / 2), 0, Math.floor(dz / 2), 6);
    return Math.max(0, Math.floor(p1 + p2 + cresta + onda));
  };
  const H = new Map<string, number>();
  for (let x = cx - r - 1; x <= cx + r + 1; x++) for (let z = cz - r - 1; z <= cz + r + 1; z++) H.set(`${x},${z}`, alt(x, z));
  const h = (x: number, z: number) => H.get(`${x},${z}`) ?? 0;
  for (let x = cx - r; x <= cx + r; x++) for (let z = cz - r; z <= cz + r; z++) {
    const y = h(x, z);
    const empinado = Math.max(Math.abs(h(x + 1, z) - y), Math.abs(h(x - 1, z) - y), Math.abs(h(x, z + 1) - y), Math.abs(h(x, z - 1) - y)) >= 3;
    const top: NombreTipo = y >= 17 ? "nieve" : empinado || y >= 12 ? (ruido(x, y, z, 7) > 0.35 ? "piedra" : "grava") : "hierba";
    pone(x, y - 1, z, top);
    // por debajo, tierra o piedra hasta el fondo del acantilado más alto de alrededor
    const fondo = Math.min(y - 2, h(x + 1, z) - 1, h(x - 1, z) - 1, h(x, z + 1) - 1, h(x, z - 1) - 1, -2);
    for (let k = y - 2; k >= fondo; k--) pone(x, k, z, top === "hierba" && k > y - 3 ? "tierra" : "piedra");
    if (top === "hierba" && ruido(x, 1, z, 8) > 0.93) pone(x, y, z, "hierbaAlta");
  }
  // abetos en las faldas
  for (let x = cx - r + 3; x <= cx + r - 3; x += 4) for (let z = cz - r + 3; z <= cz + r - 3; z += 4) {
    const tx = x + Math.floor(ruido(x, 2, z, 9) * 3) - 1, tz = z + Math.floor(ruido(x, 3, z, 10) * 3) - 1;
    const y = h(tx, tz);
    if (y > 9 || ruido(x, 4, z, 11) < 0.45 || ocupado(tx, y, tz)) continue;
    const alto = 5 + Math.floor(ruido(tx, 5, tz, 12) * 3);
    for (let k = 0; k < alto; k++) pone(tx, y + k, tz, "troncoAbeto");
    for (let k = 2; k <= alto; k++) {
      const rr = k === alto ? 0 : (alto - k) % 2 === 0 ? 2 : 1;
      for (let dx = -rr; dx <= rr; dx++) for (let dz = -rr; dz <= rr; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > rr + (rr > 1 ? 1 : 0)) continue;
        if (!ocupado(tx + dx, y + k, tz + dz)) pone(tx + dx, y + k, tz + dz, "hojasAbeto");
      }
    }
    pone(tx, y + alto, tz, "hojasAbeto");
  }
  // el bloque infestado: en la pared de un acantilado que mira al sur, a media altura
  let mejor: V3 = [cx, 10, cz], nota = -1;
  for (let x = cx - 20; x <= cx + 20; x++) for (let z = cz - 12; z <= cz + 8; z++) {
    const y = h(x, z), ys = h(x, z + 1);
    const caida = y - ys;
    if (caida < 4 || y < 9 || y > 17) continue;
    const n = caida - Math.abs(x - cx) * 0.1;
    if (n > nota) { nota = n; mejor = [x, ys + 1, z]; }
  }
  pone(mejor[0], mejor[1], mejor[2], "piedraInfestada");
  MONTE.infestada = mejor;
}

// ---------------------------------------------------------------- volcado: solo lo que se ve (y la pared de Pico entera)
{
  const vecinos: V3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  for (const [k, c] of celdas) {
    const [x, y, z] = k.split(",").map(Number);
    if (!siempre.has(k) && !vecinos.some(([a, b, d]) => !celdas.has(clave(x + a, y + b, z + d)))) continue;
    BLOQUES.push({ id: BLOQUES.length, x, y, z, tipo: c.tipo, ...c.extra });
  }
  for (const b of sueltos.values()) BLOQUES.push({ id: BLOQUES.length, x: b.x, y: b.y, z: b.z, tipo: b.tipo, ...b.extra });
}
/** Índice de bloques por posición (para quitarlos o marcarlos). */
export const POR_CLAVE = new Map(BLOQUES.map((b) => [clave(b.x, b.y, b.z), b]));
