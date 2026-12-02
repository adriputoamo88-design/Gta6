// Texturas de píxeles 16×16 ORIGINALES, generadas por código (no son recursos de ningún juego).
import * as THREE from "three";

export type RGBA = [number, number, number, number];
const N = 16;

export const hexRGBA = (h: string, a = 255): RGBA => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16), a];
/** Ruido determinista 0..1 (mismo resultado en cada render). */
export const ruido = (x: number, y: number, s: number) => {
  const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
const mezclaRuido = (x: number, y: number, s: number) => 0.55 * ruido(Math.floor(x / 2), Math.floor(y / 2), s) + 0.45 * ruido(x, y, s + 9);
const elige = (pal: string[], r: number) => hexRGBA(pal[Math.min(pal.length - 1, Math.floor(r * pal.length))]);

type Pintor = (x: number, y: number) => RGBA;

const VERDES = ["#4A9438", "#55A541", "#5FB24A", "#4C8D37", "#68BB50"];
const TIERRA = ["#7A5434", "#86603C", "#6C4A2E", "#93694A"];

const tablas = (pal: string[], linea: string, veta: string, s: number): Pintor => (x, y) => {
  const fila = Math.floor(y / 4);
  if (y % 4 === 3) return hexRGBA(linea);
  if (x === (fila * 7 + 3) % 16) return hexRGBA(veta);
  return elige(pal, 0.6 * ruido(Math.floor(x / 3), y, s + fila) + 0.4 * ruido(x, y, s));
};

const tronco = (pal: string[], s: number): Pintor => (x, y) =>
  elige(pal, 0.6 * ruido(x, 0, s) + 0.4 * ruido(x, Math.floor(y / 3), s + 1));

const anillos = (pal: string[], corteza: string[], s: number): Pintor => (x, y) => {
  const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
  if (d > 6.5) return elige(corteza, ruido(x, y, s));
  return hexRGBA(pal[Math.floor(d) % 2]);
};

const lana = (pal: string[], s: number): Pintor => (x, y) => elige(pal, 0.5 * ruido((x + y) % 3, Math.floor(y / 2), s) + 0.5 * ruido(x, y, s + 3));

export const PINTORES: Record<string, Pintor> = {
  hierbaTop: (x, y) => elige(VERDES, mezclaRuido(x, y, 1)),
  hierbaLado: (x, y) => {
    const borde = 3 + (ruido(x, 0, 2) > 0.5 ? 1 : 0) + (ruido(x, 0, 3) > 0.82 ? 1 : 0);
    return y < borde ? elige(VERDES, ruido(x, y, 4)) : elige(TIERRA, mezclaRuido(x, y, 5));
  },
  tierra: (x, y) => elige(TIERRA, mezclaRuido(x, y, 5)),
  piedraLadrillo: (x, y) => {
    const fila = Math.floor(y / 4);
    if (y % 4 === 3 || (x + (fila % 2) * 4) % 8 === 7) return hexRGBA("#5C616D");
    return elige(["#8D93A0", "#979DAA", "#A2A8B4", "#858B98"], mezclaRuido(x, y, 6));
  },
  robleOscuroLado: tronco(["#2B1F16", "#38291D", "#443222", "#503B28"], 7),
  robleOscuroTop: anillos(["#6A4E35", "#57402B"], ["#2B1F16", "#38291D", "#443222"], 8),
  tablonesClaros: tablas(["#E6D3A6", "#DCC798", "#EDDDB6", "#D3BD8C"], "#B09766", "#C2A976", 10),
  tablonesOscuros: tablas(["#4E3727", "#583F2C", "#45301F", "#5F4430"], "#2B1E14", "#3A2919", 11),
  tablonesRoble: tablas(["#B8874F", "#AE7F49", "#C29258", "#A57744"], "#7A5630", "#946A3E", 12),
  cristal: (x, y) => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return [222, 240, 248, 255];
    if ((x - y === 3 || x - y === 4) && x > 3 && x < 10) return [255, 255, 255, 170];
    if (x - y === -6 && x > 7 && x < 12) return [255, 255, 255, 130];
    return [196, 230, 246, 60];
  },
  trampilla: (x, y) => {
    if (x < 2 || x > 13 || y < 2 || y > 13) return hexRGBA("#4A3020");
    if (y % 4 === 1) return hexRGBA("#553823");
    return elige(["#7A5434", "#6E4A2C", "#835B38"], ruido(x, y, 13));
  },
  pizarra: (x, y) => {
    if (x % 4 === 3 || y % 4 === 3) return hexRGBA("#242832");
    return elige(["#454A5A", "#4F5566", "#3E4352", "#575D70"], 0.6 * ruido(Math.floor(x / 4) + Math.floor(y / 4) * 7, 0, 14) + 0.4 * ruido(x, y, 15));
  },
  puertaAbajo: (x, y) => {
    if (x < 2 || x > 13 || y > 13) return hexRGBA("#2E2016");
    if (x === 7 || x === 8) return hexRGBA("#3A291B");
    if (y === 6 && x === 11) return hexRGBA("#C9B26A");
    return elige(["#5A4030", "#4E3727", "#634634"], ruido(x, y, 16));
  },
  puertaArriba: (x, y) => {
    if (x < 2 || x > 13 || y < 2) return hexRGBA("#2E2016");
    if (y >= 4 && y <= 10 && ((x >= 3 && x <= 6) || (x >= 9 && x <= 12))) return hexRGBA(y === 5 && (x === 4 || x === 10) ? "#E4F5FC" : "#9BD3EC");
    if (x === 7 || x === 8) return hexRGBA("#3A291B");
    return elige(["#5A4030", "#4E3727", "#634634"], ruido(x, y, 17));
  },
  hojas: (x, y) => {
    if (ruido(x, y, 18) < 0.13) return [0, 0, 0, 0];
    return elige(["#2C7531", "#37873A", "#43994A", "#27682C"], mezclaRuido(x, y, 19));
  },
  seto: (x, y) => elige(["#2F7D36", "#3A8F40", "#46A24B", "#2A6E30"], mezclaRuido(x, y, 20)),
  camino: (x, y) => elige(["#C9A469", "#BE985E", "#D3B178", "#B48D55"], mezclaRuido(x, y, 21)),
  lanaCian: lana(["#2EC4F1", "#28B5E0", "#38CEF7", "#22A6D0"], 22),
  lanaBlanca: lana(["#F2F4F7", "#E2E6EC", "#FFFFFF", "#D5DAE2"], 23),
  farol: (x, y) => {
    if (x < 3 || x > 12 || y < 2 || y > 13 || y === 7 || y === 8) return hexRGBA("#2B2F3A");
    return elige(["#FFE08A", "#FFC85A", "#FFD36E", "#FFF0B5"], ruido(x, y, 24));
  },
  troncoLado: tronco(["#5E4630", "#6B5038", "#4F3B28", "#755A3E"], 25),
  troncoTop: anillos(["#B48A57", "#9E7748"], ["#5E4630", "#6B5038"], 26),
  blanco: () => [255, 255, 255, 255],
};

// ---------------------------------------------------------------- caras del personaje (16×16)
const PIEL = "#FFD6AE", PIEL_S = "#F3C597", OJO = "#2B2433", MEJILLA = "#FF9F96";
export const pintaCara = (boca: "cerrada" | "abierta", parpado: boolean): Pintor => (x, y) => {
  // ojos
  const ojoX = x === 4 || x === 5 || x === 10 || x === 11;
  if (parpado) { if (ojoX && y === 7) return hexRGBA(OJO); }
  else if (ojoX && y >= 6 && y <= 8) return (y === 6 && (x === 5 || x === 11)) ? hexRGBA("#FFFFFF") : hexRGBA(OJO);
  if ((x === 3 || x === 12) && y === 10) return hexRGBA(MEJILLA);
  if (boca === "cerrada" && y === 11 && x >= 6 && x <= 9) return hexRGBA("#962F44");
  if (boca === "abierta" && y >= 11 && y <= 12 && x >= 6 && x <= 9) return hexRGBA(y === 12 && (x === 7 || x === 8) ? "#F07A88" : "#7A2236");
  return hexRGBA(y > 14 ? PIEL_S : PIEL);
};

// ---------------------------------------------------------------- creación de texturas de three.js
const cache = new Map<string, THREE.DataTexture>();
export const pinta = (fn: Pintor) => {
  const d = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) d.set(fn(x, y), ((N - 1 - y) * N + x) * 4);
  return d;
};
export const textura = (nombre: string, fn?: Pintor) => {
  const hit = cache.get(nombre);
  if (hit) return hit;
  const pintor = fn ?? PINTORES[nombre];
  if (!pintor) throw new Error(`Textura desconocida: ${nombre}`);
  const t = new THREE.DataTexture(pinta(pintor), N, N, THREE.RGBAFormat);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestMipmapLinearFilter;
  t.generateMipmaps = true;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  cache.set(nombre, t);
  return t;
};

/** Color medio de una textura (para los iconos 2D de la barra de objetos). */
export const colorMedio = (nombre: string, filas: [number, number] = [0, 16]) => {
  const fn = PINTORES[nombre];
  let r = 0, g = 0, b = 0, n = 0;
  for (let y = filas[0]; y < filas[1]; y++) for (let x = 0; x < 16; x++) {
    const c = fn(x, y);
    if (c[3] < 128) continue;
    r += c[0]; g += c[1]; b += c[2]; n++;
  }
  const h = (v: number) => Math.round(v / Math.max(1, n)).toString(16).padStart(2, "0");
  return `#${h(r)}${h(g)}${h(b)}`;
};

/** Degradado radial suave (halos de luz) y vertical (haces de luz). */
export const texturaHalo = () => {
  const hit = cache.get("__halo");
  if (hit) return hit;
  const S = 64, d = new Uint8Array(S * S * 4);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const r = Math.hypot(x - S / 2 + 0.5, y - S / 2 + 0.5) / (S / 2);
    const a = Math.max(0, 1 - r); const v = a * a * (3 - 2 * a);
    d.set([255, 255, 255, Math.round(255 * v)], (y * S + x) * 4);
  }
  const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  cache.set("__halo", t);
  return t;
};
export const texturaHaz = () => {
  const hit = cache.get("__haz");
  if (hit) return hit;
  const W = 16, H = 64, d = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const v = y / (H - 1); const lado = 1 - Math.pow(Math.abs(x - (W - 1) / 2) / ((W - 1) / 2), 2);
    d.set([255, 255, 255, Math.round(255 * Math.pow(v, 1.6) * lado)], (y * W + x) * 4);
  }
  const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  cache.set("__haz", t);
  return t;
};
