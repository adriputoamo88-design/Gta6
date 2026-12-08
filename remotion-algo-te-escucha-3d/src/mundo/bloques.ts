// Formas, geometrías y materiales de los bloques del mundo.
import * as THREE from "three";
import { textura } from "./texturas";

export type Caja = [number, number, number, number, number, number];

// Sombreado fijo por cara (como en los juegos de bloques): arriba claro, laterales y base más oscuros.
// Valores lineales equivalentes a 1 · 0,84 · 0,70 · 0,55 en pantalla.
const LUZ_CARA = { py: 1, ny: 0.27, pz: 0.68, nz: 0.68, px: 0.46, nx: 0.46 };

type Cara = "px" | "nx" | "py" | "ny" | "pz" | "nz";
const CARAS: Cara[] = ["px", "nx", "py", "ny", "pz", "nz"];

/** Geometría de una o varias cajas. modo 3 → grupos [arriba, abajo, lado]; modo 6 → [+x, −x, +y, −y, +z, −z]. */
export const geoCajas = (cajas: Caja[], modo: 3 | 6 = 3, uvPropia = false) => {
  const nGrupos = modo;
  const buckets: { pos: number[]; uv: number[]; col: number[] }[] = Array.from({ length: nGrupos }, () => ({ pos: [], uv: [], col: [] }));
  for (const [x0, y0, z0, x1, y1, z1] of cajas) {
    for (const c of CARAS) {
      let q: [number, number, number][];
      switch (c) {
        case "px": q = [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]; break;
        case "nx": q = [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]; break;
        case "pz": q = [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]; break;
        case "nz": q = [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]; break;
        case "py": q = [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]; break;
        default: q = [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]];
      }
      const uv = (p: [number, number, number]): [number, number] => {
        if (uvPropia) {
          // la textura entera en cada cara, sea cual sea el tamaño de la caja
          const nx = (p[0] - x0) / (x1 - x0), ny = (p[1] - y0) / (y1 - y0), nz = (p[2] - z0) / (z1 - z0);
          switch (c) {
            case "px": return [1 - nz, ny];
            case "nx": return [nz, ny];
            case "pz": return [nx, ny];
            case "nz": return [1 - nx, ny];
            case "py": return [nx, 1 - nz];
            default: return [nx, nz];
          }
        }
        switch (c) {
          case "px": return [0.5 - p[2], p[1] + 0.5];
          case "nx": return [p[2] + 0.5, p[1] + 0.5];
          case "pz": return [p[0] + 0.5, p[1] + 0.5];
          case "nz": return [0.5 - p[0], p[1] + 0.5];
          case "py": return [p[0] + 0.5, 0.5 - p[2]];
          default: return [p[0] + 0.5, p[2] + 0.5];
        }
      };
      const g = modo === 6 ? CARAS.indexOf(c) : c === "py" ? 0 : c === "ny" ? 1 : 2;
      const b = buckets[g];
      const l = LUZ_CARA[c];
      for (const i of [0, 1, 2, 0, 2, 3]) {
        b.pos.push(...q[i]);
        b.uv.push(...uv(q[i]));
        b.col.push(l, l, l);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  const pos: number[] = [], uvs: number[] = [], col: number[] = [];
  let inicio = 0;
  buckets.forEach((b, i) => {
    pos.push(...b.pos); uvs.push(...b.uv); col.push(...b.col);
    const n = b.pos.length / 3;
    geo.addGroup(inicio, n, i);
    inicio += n;
  });
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  geo.computeBoundingSphere();
  return geo;
};

export type Forma = "cubo" | "escalera" | "losa" | "placa" | "poste" | "farol" | "baranda" | "panel" | "lamina" | "liquido" | "liquidoBajo" | "cama" | "antorcha" | "sensor" | "chillador" | "cofre" | "alfombra" | "estalactita" | "estalactitaBase" | "estalactitaPunta" | "estalagmita";
const FORMAS: Record<Forma, Caja[]> = {
  cubo: [[-0.5, -0.5, -0.5, 0.5, 0.5, 0.5]],
  escalera: [[-0.5, -0.5, -0.5, 0.5, 0, 0.5], [-0.5, 0, -0.5, 0.5, 0.5, 0]],
  losa: [[-0.5, -0.5, -0.5, 0.5, 0, 0.5]],
  placa: [[-0.5, -0.5, -0.5, 0.5, 0.5, -0.3125]],
  poste: [[-0.125, -0.5, -0.125, 0.125, 0.5, 0.125]],
  farol: [[-0.19, -0.5, -0.19, 0.19, -0.04, 0.19], [-0.11, -0.04, -0.11, 0.11, 0.06, 0.11]],
  baranda: [[-0.125, -0.5, -0.125, 0.125, 0.5, 0.125], [-0.5, -0.05, -0.0625, 0.5, 0.125, 0.0625], [-0.5, 0.28, -0.0625, 0.5, 0.45, 0.0625]],
  panel: [[-0.5, -0.5, -0.5, 0.5, 0.5, -0.42]],
  lamina: [[-0.5, -0.5, -0.5, 0.5, -0.42, 0.5]],
  liquido: [[-0.5, -0.5, -0.5, 0.5, 0.375, 0.5]],
  liquidoBajo: [[-0.5, -0.5, -0.5, 0.5, -0.12, 0.5]],
  cama: [[-0.5, -0.5, -0.5, 0.5, 0.0625, 0.5]],
  antorcha: [[-0.0625, -0.5, -0.0625, 0.0625, 0.125, 0.0625]],
  // sensor de sculk: base de media altura y cuatro tentáculos
  sensor: [[-0.5, -0.5, -0.5, 0.5, 0, 0.5],
    [-0.3, 0, -0.05, -0.18, 0.4, 0.07], [0.18, 0, -0.07, 0.3, 0.36, 0.05], [-0.06, 0, -0.3, 0.06, 0.34, -0.18], [-0.05, 0, 0.18, 0.07, 0.42, 0.3]],
  // chillador de sculk: base de media altura y un borde de hueso arriba
  chillador: [[-0.5, -0.5, -0.5, 0.5, 0, 0.5],
    [-0.5, 0, -0.5, 0.5, 0.14, -0.36], [-0.5, 0, 0.36, 0.5, 0.14, 0.5], [-0.5, 0, -0.36, -0.36, 0.14, 0.36], [0.36, 0, -0.36, 0.5, 0.14, 0.36]],
  cofre: [[-0.4375, -0.5, -0.4375, 0.4375, 0.375, 0.4375], [-0.0625, -0.0625, 0.4375, 0.0625, 0.1875, 0.5]],
  // capa fina de sculk sobre el suelo
  alfombra: [[-0.5, -0.5, -0.5, 0.5, -0.44, 0.5]],
  // espeleotemas: cuelgan del techo (estalactitas) o salen del suelo (estalagmitas), cada vez más finos
  estalactita: [[-0.25, 0.1, -0.25, 0.25, 0.5, 0.25], [-0.17, -0.2, -0.17, 0.17, 0.1, 0.17], [-0.09, -0.45, -0.09, 0.09, -0.2, 0.09]],
  estalactitaBase: [[-0.3, -0.05, -0.3, 0.3, 0.5, 0.3], [-0.24, -0.5, -0.24, 0.24, -0.05, 0.24]],
  estalactitaPunta: [[-0.2, 0.1, -0.2, 0.2, 0.5, 0.2], [-0.12, -0.25, -0.12, 0.12, 0.1, 0.12], [-0.05, -0.5, -0.05, 0.05, -0.25, 0.05]],
  estalagmita: [[-0.25, -0.5, -0.25, 0.25, -0.1, 0.25], [-0.17, -0.1, -0.17, 0.17, 0.2, 0.17], [-0.09, 0.2, -0.09, 0.09, 0.45, 0.09]],
};
const geoCache = new Map<Forma, THREE.BufferGeometry>();
export const geoForma = (f: Forma) => {
  let g = geoCache.get(f);
  if (!g) { g = geoCajas(FORMAS[f]); geoCache.set(f, g); }
  return g;
};

/** Tipos de bloque: forma + texturas [arriba, abajo, lado]. */
export type TipoBloque = {
  forma: Forma;
  caras: [string, string, string] | null;
  transparente?: boolean;
  recorte?: boolean;
  /** Emite luz propia: no se oscurece de noche. */
  luz?: boolean;
  /** Brillo mínimo: sus puntos de luz se ven aunque esté a oscuras (sculk). */
  minimo?: number;
};

const igual = (t: string): [string, string, string] => [t, t, t];
export const TIPOS = {
  hierba: { forma: "cubo", caras: ["hierbaTop", "tierra", "hierbaLado"] },
  piedraLadrillo: { forma: "cubo", caras: igual("piedraLadrillo") },
  robleOscuro: { forma: "cubo", caras: ["robleOscuroTop", "robleOscuroTop", "robleOscuroLado"] },
  tablonesClaros: { forma: "cubo", caras: igual("tablonesClaros") },
  tablonesOscuros: { forma: "cubo", caras: igual("tablonesOscuros") },
  tablonesRoble: { forma: "cubo", caras: igual("tablonesRoble") },
  cristal: { forma: "cubo", caras: igual("cristal"), transparente: true },
  panel: { forma: "panel", caras: null },
  trampilla: { forma: "placa", caras: igual("trampilla") },
  puertaAbajo: { forma: "placa", caras: ["tablonesOscuros", "tablonesOscuros", "puertaAbajo"] },
  puertaArriba: { forma: "placa", caras: ["tablonesOscuros", "tablonesOscuros", "puertaArriba"] },
  pizarra: { forma: "cubo", caras: igual("pizarra") },
  pizarraEscalera: { forma: "escalera", caras: igual("pizarra") },
  pizarraLosa: { forma: "losa", caras: igual("pizarra") },
  piedraEscalera: { forma: "escalera", caras: igual("piedraLadrillo") },
  hojas: { forma: "cubo", caras: igual("hojas"), recorte: true },
  seto: { forma: "cubo", caras: igual("seto") },
  camino: { forma: "lamina", caras: igual("camino") },
  lanaCian: { forma: "cubo", caras: igual("lanaCian") },
  lanaBlanca: { forma: "cubo", caras: igual("lanaBlanca") },
  farol: { forma: "farol", caras: igual("farol"), luz: true },
  poste: { forma: "poste", caras: igual("tablonesOscuros") },
  baranda: { forma: "baranda", caras: igual("tablonesOscuros") },
  troncoRoble: { forma: "cubo", caras: ["troncoTop", "troncoTop", "troncoLado"] },
  // ---- cueva e historia de Pico
  pizarraProfunda: { forma: "cubo", caras: ["pizarraProfundaTop", "pizarraProfundaTop", "pizarraProfunda"] },
  menaDiamante: { forma: "cubo", caras: igual("menaDiamante") },
  piedra: { forma: "cubo", caras: igual("piedra") },
  tierra: { forma: "cubo", caras: igual("tierra") },
  roca: { forma: "cubo", caras: igual("roca") },
  obsidiana: { forma: "cubo", caras: igual("obsidiana") },
  lava: { forma: "liquido", caras: igual("lava"), luz: true },
  lavaBaja: { forma: "liquidoBajo", caras: igual("lava"), luz: true },
  agua: { forma: "liquido", caras: igual("agua"), transparente: true },
  aguaBaja: { forma: "liquidoBajo", caras: igual("agua"), transparente: true },
  camaPie: { forma: "cama", caras: ["lanaRoja", "tablonesRoble", "camaLado"] },
  camaCabeza: { forma: "cama", caras: ["lanaBlanca", "tablonesRoble", "camaLado"] },
  antorcha: { forma: "antorcha", caras: igual("antorcha"), luz: true },
  // ---- la ciudad antigua de la oscuridad profunda
  baldosasPizarra: { forma: "cubo", caras: igual("baldosasPizarra") },
  ladrillosPizarra: { forma: "cubo", caras: igual("ladrillosPizarra") },
  ladrillosLosa: { forma: "losa", caras: igual("ladrillosPizarra") },
  ladrillosEscalera: { forma: "escalera", caras: igual("ladrillosPizarra") },
  pizarraReforzada: { forma: "cubo", caras: ["pizarraReforzadaTop", "pizarraReforzadaTop", "pizarraReforzadaLado"] },
  sculk: { forma: "cubo", caras: igual("sculk"), minimo: 0.3 },
  sculkCapa: { forma: "alfombra", caras: igual("sculk"), minimo: 0.3 },
  sensor: { forma: "sensor", caras: ["sensorTop", "sculk", "sensorLado"], minimo: 0.32 },
  chillador: { forma: "chillador", caras: ["chilladorTop", "sculk", "chilladorLado"], minimo: 0.34 },
  cofre: { forma: "cofre", caras: ["cofreTop", "cofreTop", "cofreLado"] },
  farolAlma: { forma: "farol", caras: igual("farolAlma"), luz: true },
  posteOscuro: { forma: "poste", caras: igual("robleOscuroLado") },
  nieve: { forma: "cubo", caras: igual("nieve") },
  estalactita: { forma: "estalactita", caras: igual("espeleotema") },
  estalactitaBase: { forma: "estalactitaBase", caras: igual("espeleotema") },
  estalactitaPunta: { forma: "estalactitaPunta", caras: igual("espeleotema") },
  estalagmita: { forma: "estalagmita", caras: igual("espeleotema") },
} satisfies Record<string, TipoBloque>;
export type NombreTipo = keyof typeof TIPOS;

const matCache = new Map<string, THREE.Material | THREE.Material[]>();
export const materialTipo = (n: NombreTipo) => {
  const hit = matCache.get(n);
  if (hit) return hit;
  const t: TipoBloque = TIPOS[n];
  let m: THREE.Material | THREE.Material[];
  if (!t.caras) {
    m = new THREE.MeshBasicMaterial({ color: "#ffffff", vertexColors: true });
  } else {
    m = t.caras.map((c) => new THREE.MeshBasicMaterial({
      map: textura(c), vertexColors: true,
      transparent: !!t.transparente, depthWrite: !t.transparente,
      alphaTest: t.recorte ? 0.5 : 0,
    }));
  }
  matCache.set(n, m);
  return m;
};
