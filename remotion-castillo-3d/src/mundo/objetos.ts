// Objetos de la historia, dibujados como sprites de píxeles 16×16 ORIGINALES.
// En 3D se «extruyen» en vóxeles (un cubito por píxel) y en 2D se usan como iconos de la barra de objetos.
import * as THREE from "three";

export type NombreObjeto = "diamante" | "pico" | "picoHierro" | "armadura" | "netherita" | "cubo" | "bolaNieve" | "azada" | "espada" | "membrana" | "elitros";
type Mapa = (string | null)[][]; // [y][x] → color o vacío

const desdeFilas = (filas: string[], paleta: Record<string, string>): Mapa =>
  filas.map((f) => [...f].map((ch) => (ch === "." ? null : paleta[ch] ?? null)));

const vacio = (): Mapa => Array.from({ length: 16 }, () => Array<string | null>(16).fill(null));

// ---------------------------------------------------------------- diamante: gema tallada
const DIAMANTE = desdeFilas([
  "................",
  "................",
  "....kkkkkkkk....",
  "...kaabbbbbcck..",
  "..kaabbbbbbccdk.",
  ".kbbbbbbbbccddk.",
  "..kbbbbbbccddk..",
  "...kbbbbbccdk...",
  "....kbbbbcdk....",
  ".....kbbbcdk....",
  "......kbbdk.....",
  ".......kbk......",
  "........k.......",
  "................",
  "................",
  "................",
], { k: "#0E3B45", a: "#E8FFFF", b: "#7FF4FB", c: "#2FC9D9", d: "#1A97A8" });

// ---------------------------------------------------------------- picos (de diamante y de hierro): cabeza en arco + mango en diagonal
const hazPico = (claro: string, medio: string, oscuro: string, borde: string, brillo: string) => {
  const m = vacio();
  const pon = (x: number, y: number, c: string) => { if (x >= 0 && x < 16 && y >= 0 && y < 16) m[y][x] = c; };
  // mango
  for (let i = 0; i <= 8; i++) { pon(2 + i, 13 - i, "#8A6238"); pon(3 + i, 13 - i, "#5A3D22"); }
  // cabeza: curva de (2,3) a (12,13) que pasa cerca de la esquina superior derecha
  const P0 = [2, 3], C = [14, 1], P2 = [12, 13];
  for (let k = 0; k <= 60; k++) {
    const t = k / 60;
    const x = (1 - t) * (1 - t) * P0[0] + 2 * (1 - t) * t * C[0] + t * t * P2[0];
    const y = (1 - t) * (1 - t) * P0[1] + 2 * (1 - t) * t * C[1] + t * t * P2[1];
    const xi = Math.round(x), yi = Math.round(y);
    pon(xi, yi, t < 0.15 || t > 0.85 ? medio : claro);
    pon(xi, yi + 1, oscuro);
  }
  pon(2, 3, borde); pon(12, 13, borde); pon(12, 2, brillo); pon(11, 2, brillo);
  return m;
};
const PICO = hazPico("#7FF4FB", "#2FC9D9", "#1A97A8", "#0E3B45", "#E8FFFF");
const PICO_HIERRO = hazPico("#D8DEE5", "#A9B1BB", "#7C8592", "#3A4048", "#FFFFFF");

// ---------------------------------------------------------------- armadura (peto de hierro)
const ARMADURA = desdeFilas([
  "................",
  "..kkkk....kkkk..",
  ".kaabk....kbbck.",
  ".kabbkkkkkkbbck.",
  ".kabbbbbbbbbbck.",
  ".kkabbbbbbbbckk.",
  "..kabbbbbbbbck..",
  "..kabbbbbbbbck..",
  "..kabbbbbbbbck..",
  "..kabbbbbbbbck..",
  "..kabbbbbbbbck..",
  "..kkkkkkkkkkkk..",
  "................",
  "................",
  "................",
  "................",
], { k: "#3A3F4A", a: "#F2F4F7", b: "#C9CED6", c: "#9097A3" });

// ---------------------------------------------------------------- lingote de netherita
const NETHERITA = desdeFilas([
  "................",
  "................",
  "................",
  "................",
  "....kkkkkkkk....",
  "...kaabbbbbbk...",
  "..kabbbbbbbbck..",
  ".kbbbbbbbbbbcck.",
  ".kccccccccccddk.",
  "..kkkkkkkkkkkk..",
  "................",
  "................",
  "................",
  "................",
  "................",
  "................",
], { k: "#1A1418", a: "#D2C2CE", b: "#6E5E69", c: "#51434C", d: "#382D34" });

// ---------------------------------------------------------------- cubo de agua
const CUBO = desdeFilas([
  "....kkkkkkkk....",
  "...k........k...",
  "...kkkkkkkkkk...",
  "..kvvwwwwwwwwk..",
  "..kwwwwwwwwwwk..",
  "..kbbbbbbbbcck..",
  "...kbbbbbbcck...",
  "...kbbbbbbcck...",
  "...kabbbbbcck...",
  "....kbbbbcck....",
  "....kbbbbcck....",
  "....kkkkkkkk....",
  "................",
  "................",
  "................",
  "................",
], { k: "#2E333D", a: "#F2F4F7", b: "#B8BEC8", c: "#8A919C", w: "#3A7AE8", v: "#8CC0FF" });

// ---------------------------------------------------------------- bola de nieve
const BOLA_NIEVE = desdeFilas([
  "................",
  "................",
  "................",
  "................",
  "......kkkk......",
  ".....kaabbk.....",
  "....kaabbbbk....",
  "....kabbbbck....",
  "....kbbbbbck....",
  "....kbbbbcck....",
  ".....kbccck.....",
  "......kkkk......",
  "................",
  "................",
  "................",
  "................",
], { k: "#8FA6B8", a: "#FFFFFF", b: "#EAF2F8", c: "#C9D8E4" });

// ---------------------------------------------------------------- azada de hierro (para los cultivos)
const AZADA = (() => {
  const m = vacio();
  const pon = (x: number, y: number, c: string) => { if (x >= 0 && x < 16 && y >= 0 && y < 16) m[y][x] = c; };
  for (let i = 0; i <= 9; i++) { pon(2 + i, 14 - i, "#8A6238"); pon(3 + i, 14 - i, "#5A3D22"); }
  for (let x = 7; x <= 13; x++) { pon(x, 3, x < 9 ? "#C9D0D8" : "#E9EDF2"); pon(x, 4, "#9AA2AD"); }
  pon(7, 5, "#C9D0D8"); pon(7, 6, "#9AA2AD"); pon(13, 3, "#6E7682"); pon(13, 4, "#6E7682");
  return m;
})();

// ---------------------------------------------------------------- espada de hierro
const ESPADA = (() => {
  const m = vacio();
  const pon = (x: number, y: number, c: string) => { if (x >= 0 && x < 16 && y >= 0 && y < 16) m[y][x] = c; };
  for (let i = 0; i <= 7; i++) { pon(6 + i, 9 - i, "#C9D0D8"); pon(6 + i, 8 - i, "#F2F5F8"); pon(7 + i, 9 - i, "#8F98A4"); }
  pon(14, 1, "#F2F5F8");
  for (const [x, y] of [[3, 8], [4, 9], [5, 10], [6, 11], [7, 12]]) pon(x, y, "#4A3A2A");
  pon(4, 11, "#7A5532"); pon(3, 12, "#5A3D22"); pon(2, 13, "#7A5532"); pon(1, 14, "#3A3A3E");
  return m;
})();

// ---------------------------------------------------------------- membrana de phantom (dibujo original)
const MEMBRANA = desdeFilas([
  "................",
  "................",
  "...kk......kk...",
  "..kaak....kaak..",
  "..kabakkkkabak..",
  ".kabbbaaaabbbak.",
  ".kabbbbbbbbcbak.",
  ".kabcbbbbbbbbak.",
  "..kabbbbcbbbak..",
  "..kabbbbbbbbak..",
  "...kabbcbbbak...",
  "...kabbbbbbk....",
  "....kabbbak.....",
  ".....kkabk......",
  ".......kk.......",
  "................",
], { k: "#5E5A78", a: "#F4F2FA", b: "#D2CEE2", c: "#A8A2C2" });

// ---------------------------------------------------------------- élitros (dibujo original)
const ELITROS = desdeFilas([
  "................",
  "..kkkk....kkkk..",
  ".kaabbk..kbbaak.",
  ".kabbbk..kbbbak.",
  ".kabcbk..kbcbak.",
  ".kabcbk..kbcbak.",
  ".kabbbk..kbbbak.",
  ".kabcbk..kbcbak.",
  ".kabcbbkkbbcbak.",
  "..kbbbbkkbbbbk..",
  "..kbcbbkkbbcbk..",
  "...kbbk..kbbk...",
  "...kbbk..kbbk...",
  "....kk....kk....",
  "................",
  "................",
], { k: "#2E2A3E", a: "#D4CEEC", b: "#968FBC", c: "#6C6592" });

export const MAPAS: Record<NombreObjeto, Mapa> = { diamante: DIAMANTE, pico: PICO, picoHierro: PICO_HIERRO, armadura: ARMADURA, netherita: NETHERITA, cubo: CUBO, bolaNieve: BOLA_NIEVE, azada: AZADA, espada: ESPADA, membrana: MEMBRANA, elitros: ELITROS };

// ---------------------------------------------------------------- geometría de vóxeles (centrada; 1 unidad = 16 píxeles)
const LUZ = { py: 1, ny: 0.35, pz: 1, nz: 0.62, px: 0.8, nx: 0.55 };
const hexLin = (hex: string) => new THREE.Color(hex); // three convierte de sRGB a lineal

const geoCache = new Map<NombreObjeto, THREE.BufferGeometry>();
export const geoObjeto = (n: NombreObjeto) => {
  const hit = geoCache.get(n);
  if (hit) return hit;
  const m = MAPAS[n];
  const pos: number[] = [], col: number[] = [];
  const p = 1 / 16, grosor = 1.4 / 16;
  const lleno = (x: number, y: number) => x >= 0 && x < 16 && y >= 0 && y < 16 && !!m[y][x];
  const quad = (q: number[][], c: THREE.Color, l: number) => {
    for (const i of [0, 1, 2, 0, 2, 3]) { pos.push(...q[i]); col.push(c.r * l, c.g * l, c.b * l); }
  };
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const hex = m[y][x];
    if (!hex) continue;
    const c = hexLin(hex);
    const x0 = (x - 8) * p, x1 = x0 + p, y1 = (8 - y) * p, y0 = y1 - p, z0 = -grosor / 2, z1 = grosor / 2;
    quad([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], c, LUZ.pz);
    quad([[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]], c, LUZ.nz);
    if (!lleno(x, y - 1)) quad([[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]], c, LUZ.py);
    if (!lleno(x, y + 1)) quad([[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], c, LUZ.ny);
    if (!lleno(x + 1, y)) quad([[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]], c, LUZ.px);
    if (!lleno(x - 1, y)) quad([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], c, LUZ.nx);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.computeBoundingSphere();
  geoCache.set(n, g);
  return g;
};

/** Color medio de un objeto (para teñir partículas, por ejemplo). */
export const colorObjeto = (n: NombreObjeto) => {
  let r = 0, g = 0, b = 0, k = 0;
  for (const fila of MAPAS[n]) for (const hex of fila) {
    if (!hex) continue;
    const v = parseInt(hex.slice(1), 16);
    r += (v >> 16) & 255; g += (v >> 8) & 255; b += v & 255; k++;
  }
  const h = (x: number) => Math.round(x / Math.max(1, k)).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
};
