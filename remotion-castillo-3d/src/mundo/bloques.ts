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

export type Forma = "cubo" | "escalera" | "losa" | "placa" | "poste" | "farol" | "baranda" | "panel" | "lamina" | "liquido" | "liquidoBajo" | "cama" | "antorcha" | "planta" | "alfombra" | "cofre"
  | "antorchaN" | "antorchaS" | "antorchaO" | "antorchaE" | "barrotes" | "marco" | "placaFrente" | "placaAbierta" | "boton" | "bandera";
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
  // planta: dos láminas finas cruzadas (hierba alta)
  planta: [[-0.45, -0.5, -0.01, 0.45, 0.3, 0.01], [-0.01, -0.5, -0.45, 0.01, 0.3, 0.45]],
  alfombra: [[-0.5, -0.5, -0.5, 0.5, -0.44, 0.5]],
  cofre: [[-0.44, -0.5, -0.44, 0.44, 0.38, 0.44]],
  // antorchas clavadas en la pared (N = pared al norte, −z; S = al sur, +z; O = al oeste, −x; E = al este, +x)
  antorchaN: [[-0.0625, -0.3, -0.44, 0.0625, 0.325, -0.315]],
  antorchaS: [[-0.0625, -0.3, 0.315, 0.0625, 0.325, 0.44]],
  antorchaO: [[-0.44, -0.3, -0.0625, -0.315, 0.325, 0.0625]],
  antorchaE: [[0.315, -0.3, -0.0625, 0.44, 0.325, 0.0625]],
  // barrotes de hierro en una ventana de la pared oeste (plano y–z)
  barrotes: [[-0.0625, -0.5, -0.5, 0.0625, 0.5, 0.5]],
  // marco del portal del End: un bloque de 13/16 de alto
  marco: [[-0.5, -0.5, -0.5, 0.5, 0.3125, 0.5]],
  // puertas por la cara de fuera del muro (+z) y la misma puerta abierta (pegada al lado izquierdo del hueco)
  placaFrente: [[-0.5, -0.5, 0.3125, 0.5, 0.5, 0.5]],
  placaAbierta: [[-0.5, -0.5, -0.5, -0.3125, 0.5, 0.5]],
  // botón pegado a la pared que tiene detrás (−z)
  boton: [[-0.19, -0.125, -0.5, 0.19, 0.125, -0.37]],
  // tela de una bandera, colgada del poste hacia +x
  bandera: [[0.12, -0.08, -0.03, 0.98, 0.46, 0.03]],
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
  // ---- el bosque de noche y el río
  arena: { forma: "cubo", caras: igual("arena") },
  grava: { forma: "cubo", caras: igual("grava") },
  hierbaAlta: { forma: "planta", caras: igual("hierbaAlta"), recorte: true },
  calabaza: { forma: "cubo", caras: ["calabazaTop", "calabazaTop", "calabazaLado"] },
  ventana: { forma: "cubo", caras: ["tablonesRoble", "tablonesRoble", "ventanaLuz"], luz: true },
  tablonesLosa: { forma: "losa", caras: igual("tablonesOscuros") },
  // ---- la pradera y la casa de Pico
  mesaTrabajo: { forma: "cubo", caras: ["mesaTop", "tablonesRoble", "mesaLado"] },
  alfombra: { forma: "alfombra", caras: igual("alfombraVerde") },
  cofre: { forma: "cofre", caras: ["cofreTop", "cofreTop", "cofreLado"] },
  florRoja: { forma: "planta", caras: igual("florRoja"), recorte: true },
  florAmarilla: { forma: "planta", caras: igual("florAmarilla"), recorte: true },
  // ---- «Tres noches sin dormir»: cultivos, mina y casa nueva
  cultivo: { forma: "cubo", caras: ["cultivoTop", "tierra", "tierra"] },
  trigo: { forma: "planta", caras: igual("trigo"), recorte: true },
  trigoVerde: { forma: "planta", caras: igual("trigoVerde"), recorte: true },
  menaHierro: { forma: "cubo", caras: igual("menaHierro") },
  menaCarbon: { forma: "cubo", caras: igual("menaCarbon") },
  rail: { forma: "lamina", caras: igual("rail"), recorte: true },
  // ---- «Algo mortal en el río»: el fondo del río
  arcilla: { forma: "cubo", caras: igual("arcilla") },
  algaMarina: { forma: "planta", caras: igual("algaMarina"), recorte: true },
  kelp: { forma: "planta", caras: igual("kelp"), recorte: true },
  kelpPunta: { forma: "planta", caras: igual("kelpPunta"), recorte: true },
  juncos: { forma: "planta", caras: igual("juncos"), recorte: true },
  // ---- «Piedras vivas»: la fortaleza, la sala del portal y las montañas
  ladrilloMusgo: { forma: "cubo", caras: igual("ladrilloMusgo") },
  ladrilloAgrietado: { forma: "cubo", caras: igual("ladrilloAgrietado") },
  ladrilloCincelado: { forma: "cubo", caras: igual("ladrilloCincelado") },
  /** Igual que un ladrillo de piedra por fuera… pero dentro hay una lepisma. */
  ladrilloInfestado: { forma: "cubo", caras: igual("piedraLadrillo") },
  /** Igual que la piedra de la montaña por fuera… pero dentro hay una lepisma. */
  piedraInfestada: { forma: "cubo", caras: igual("piedra") },
  losaLadrillo: { forma: "losa", caras: igual("piedraLadrillo") },
  escaleraLadrillo: { forma: "escalera", caras: igual("piedraLadrillo") },
  escaleraRota: { forma: "escalera", caras: igual("ladrilloAgrietado") },
  barrotes: { forma: "barrotes", caras: igual("barrotes"), recorte: true },
  telarana: { forma: "planta", caras: igual("telarana"), recorte: true },
  antorchaN: { forma: "antorchaN", caras: igual("antorcha"), luz: true },
  antorchaS: { forma: "antorchaS", caras: igual("antorcha"), luz: true },
  antorchaO: { forma: "antorchaO", caras: igual("antorcha"), luz: true },
  antorchaE: { forma: "antorchaE", caras: igual("antorcha"), luz: true },
  marcoPortal: { forma: "marco", caras: ["marcoTop", "piedraEnd", "marcoLado"] },
  marcoOjo: { forma: "marco", caras: ["marcoOjoTop", "piedraEnd", "marcoLado"] },
  jaula: { forma: "cubo", caras: igual("jaula"), recorte: true },
  nieve: { forma: "cubo", caras: ["nieveTop", "piedra", "nieveLado"] },
  troncoAbeto: { forma: "cubo", caras: ["troncoAbetoTop", "troncoAbetoTop", "troncoAbetoLado"] },
  hojasAbeto: { forma: "cubo", caras: igual("hojasAbeto"), recorte: true },
  // ---- «De hoyo a castillo»: puertas, botón y bandera
  maderaAbajo: { forma: "placaFrente", caras: ["tablonesOscuros", "tablonesOscuros", "puertaAbajo"] },
  maderaArriba: { forma: "placaFrente", caras: ["tablonesOscuros", "tablonesOscuros", "puertaArriba"] },
  hierroAbajo: { forma: "placaFrente", caras: ["hierroBorde", "hierroBorde", "hierroAbajo"] },
  hierroArriba: { forma: "placaFrente", caras: ["hierroBorde", "hierroBorde", "hierroArriba"] },
  hierroAbajoAbierta: { forma: "placaAbierta", caras: ["hierroBorde", "hierroBorde", "hierroAbajo"] },
  hierroArribaAbierta: { forma: "placaAbierta", caras: ["hierroBorde", "hierroBorde", "hierroArriba"] },
  boton: { forma: "boton", caras: igual("piedra") },
  bandera: { forma: "bandera", caras: igual("bandera") },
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
