// Texturas de píxeles 16×16 ORIGINALES, generadas por código (no son recursos de ningún juego).
// Es la biblioteca de texturas del canal (también trae las de historias anteriores: la pradera, el río, la casa de Pico…).
// Para esta historia: los ladrillos de piedra de la fortaleza (con musgo, agrietados y cincelados), los barrotes, las telarañas,
// las antorchas, el portal del End y su jaula, la nieve y los abetos de las montañas, y las grietas que salen al picar.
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
  // ---- cueva
  pizarraProfunda: (x, y) => {
    const veta = ruido(x, 0, 30) > 0.72 && ruido(x, Math.floor(y / 5), 31) > 0.4;
    return veta ? hexRGBA("#2A2A33") : elige(["#3A3A45", "#43434F", "#4C4C59", "#353540", "#55555F"], 0.55 * ruido(x, Math.floor(y / 3), 32) + 0.45 * ruido(x, y, 33));
  },
  pizarraProfundaTop: (x, y) => elige(["#3A3A45", "#43434F", "#4C4C59", "#353540"], mezclaRuido(x, y, 34)),
  menaDiamante: (x, y) => {
    // racimos de cristales de diamante sobre pizarra profunda
    const racimos: [number, number][] = [[3, 3], [11, 4], [6, 10], [12, 12], [2, 13]];
    for (const [cx, cy] of racimos) {
      const d = Math.abs(x - cx) + Math.abs(y - cy);
      if (d === 0) return hexRGBA("#E8FFFF");
      if (d === 1) return hexRGBA(ruido(x, y, 35) > 0.5 ? "#5FF0FA" : "#2FC9D9");
      if (d === 2 && ruido(x, y, 36) > 0.55) return hexRGBA("#1E8F9E");
    }
    return PINTORES.pizarraProfunda(x, y);
  },
  piedra: (x, y) => elige(["#77777C", "#828287", "#8D8D92", "#6E6E73", "#98989C"], mezclaRuido(x, y, 37)),
  roca: (x, y) => {
    // piedras redondeadas con juntas oscuras
    const cx = Math.floor((x + (Math.floor(y / 4) % 2) * 2) / 4), cy = Math.floor(y / 4);
    const lx = (x + (cy % 2) * 2) % 4, ly = y % 4;
    if ((lx === 0 && ly === 0) || lx === 3 || ly === 3) return hexRGBA(ruido(cx, cy, 38) > 0.5 ? "#4E4E53" : "#57575C");
    return elige(["#8A8A8F", "#9A9A9F", "#7C7C81", "#A6A6AA"], 0.6 * ruido(cx, cy, 39) + 0.4 * ruido(x, y, 40));
  },
  obsidiana: (x, y) => {
    if (ruido(x, y, 41) > 0.9) return hexRGBA("#6A4FB0");
    return elige(["#120D1F", "#1B1430", "#251B40", "#0E0A18", "#2E2350"], mezclaRuido(x, y, 42));
  },
  lava: (x, y) => {
    const v = 0.5 + 0.5 * Math.sin((x + 2 * Math.sin(y * 0.8)) * 0.9 + ruido(Math.floor(x / 3), Math.floor(y / 3), 43) * 3);
    return elige(["#C8300A", "#E8470C", "#FF6A12", "#FF8C1E", "#FFB33A", "#FFD45E"], 0.7 * v + 0.3 * ruido(x, y, 44));
  },
  agua: (x, y) => {
    const v = 0.5 + 0.5 * Math.sin((x * 0.7 + y * 1.3) + ruido(Math.floor(x / 4), y, 45) * 2);
    const c = elige(["#2457C9", "#2C66DA", "#3676E6", "#4588F0"], 0.65 * v + 0.35 * ruido(x, y, 46));
    return [c[0], c[1], c[2], 185];
  },
  lanaRoja: lana(["#C8332F", "#B52C29", "#D63D38", "#A92623"], 47),
  camaLado: (x, y) => y < 7 ? PINTORES.lanaRoja(x, y) : y < 9 ? hexRGBA("#E9E2D0") : PINTORES.tablonesRoble(x, y),
  antorcha: (x, y) => {
    if (y <= 5) return elige(["#FFF3B0", "#FFD45E", "#FFB33A"], ruido(x, y, 48));
    if (y <= 7) return elige(["#FF8C1E", "#FFB33A"], ruido(x, y, 49));
    return elige(["#6B4A2B", "#5A3D22", "#7A5532"], ruido(x, y, 50));
  },
  grieta: () => [0, 0, 0, 0],
  blanco: () => [255, 255, 255, 255],
};

// ---------------------------------------------------------------- el bosque de noche, el río y la casa de Pico
Object.assign(PINTORES, {
  arena: (x: number, y: number): RGBA => elige(["#D9C98F", "#E2D39C", "#CFBD80", "#E8DBA8"], mezclaRuido(x, y, 60)),
  grava: (x: number, y: number): RGBA => elige(["#5F5A58", "#6E6866", "#7D7774", "#8C8682", "#9A9490"], 0.65 * ruido(Math.floor(x / 2), Math.floor(y / 2), 61) + 0.35 * ruido(x, y, 62)),
  /** Hierba alta: briznas sueltas sobre fondo transparente. */
  hierbaAlta: (x: number, y: number): RGBA => {
    if (x % 3 === 2) return [0, 0, 0, 0];
    const alto = 3 + Math.floor(ruido(x, 0, 63) * 9);
    if (y < alto) return [0, 0, 0, 0];
    return elige(["#3F8A33", "#4C9B3C", "#5AAE47", "#357A2C"], ruido(x, y, 64));
  },
  /** Ventana con luz cálida: marco de madera y cuatro cristales. */
  ventanaLuz: (x: number, y: number): RGBA => {
    if (x <= 1 || x >= 14 || y <= 1 || y >= 14 || x === 7 || x === 8 || y === 7 || y === 8) return hexRGBA(x <= 0 || x >= 15 || y <= 0 || y >= 15 ? "#4A3020" : "#6B4A2B");
    return elige(["#FFD27A", "#FFC45E", "#FFE09C", "#FFCB6B"], ruido(Math.floor(x / 3), Math.floor(y / 3), 70));
  },
  /** La luna, cuadrada como en los juegos de bloques, con cráteres. */
  luna: (x: number, y: number): RGBA => {
    if (x <= 1 || x >= 14 || y <= 1 || y >= 14) return [0, 0, 0, 0];
    const crater = [[5, 5], [10, 8], [6, 10], [11, 4]].some(([cx, cy]) => Math.abs(x - cx) + Math.abs(y - cy) <= 1);
    if (crater) return hexRGBA("#C9CBB8");
    return elige(["#F4F3E2", "#ECEBD6", "#FAF9EC", "#E2E1CC"], ruido(x, y, 71));
  },
} as Record<string, Pintor>);


// ---------------------------------------------------------------- la pradera, la casa, el cielo y los personajes
Object.assign(PINTORES, {
  mesaTop: (x: number, y: number): RGBA => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return hexRGBA("#5A3D22");
    if (x === 5 || x === 10 || y === 5 || y === 10) return hexRGBA("#6B4A2B");
    return elige(["#B8874F", "#AE7F49", "#C29258"], ruido(x, y, 80));
  },
  mesaLado: (x: number, y: number): RGBA => {
    if (y <= 2) return elige(["#8A6238", "#7A5630"], ruido(x, y, 81));
    // herramientas colgadas: un serrucho y un martillo de píxeles
    if (y >= 5 && y <= 11 && x >= 2 && x <= 6) return hexRGBA(x === 2 || y === 11 ? "#5A3D22" : "#B9C2CC");
    if (y >= 5 && y <= 12 && x === 11) return hexRGBA("#6B4A2B");
    if (y >= 5 && y <= 7 && x >= 9 && x <= 13) return hexRGBA("#8E96A3");
    return PINTORES.tablonesRoble(x, y);
  },
  alfombraVerde: (x: number, y: number): RGBA => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return hexRGBA("#E8C35A");
    if ((x + y) % 6 === 0 || (x - y + 16) % 6 === 0) return hexRGBA("#2E7D5B");
    return elige(["#3C9A6E", "#43A577", "#379063"], ruido(x, y, 82));
  },
  cofreTop: (x: number, y: number): RGBA => {
    if (x <= 0 || x >= 15 || y <= 0 || y >= 15) return hexRGBA("#3A2616");
    return elige(["#A9733B", "#9C6A35", "#B47D44"], 0.6 * ruido(Math.floor(x / 4), y, 83) + 0.4 * ruido(x, y, 84));
  },
  cofreLado: (x: number, y: number): RGBA => {
    if (x <= 0 || x >= 15 || y <= 0 || y >= 15 || y === 5) return hexRGBA("#3A2616");
    if (x >= 7 && x <= 8 && y >= 4 && y <= 7) return hexRGBA(y === 4 ? "#F2E6B8" : "#D7C27A");
    return elige(["#A9733B", "#9C6A35", "#B47D44"], 0.6 * ruido(x, Math.floor(y / 3), 85) + 0.4 * ruido(x, y, 86));
  },
  florRoja: (x: number, y: number): RGBA => {
    if (x === 7 || x === 8) { if (y >= 7) return hexRGBA(y > 12 ? "#2F7A2A" : "#3E8F34"); }
    if (y >= 9 && y <= 11 && (x === 5 || x === 10) && y === 10) return hexRGBA("#3E8F34");
    const d = Math.abs(x - 7.5) + Math.abs(y - 4.5);
    if (d <= 3) return hexRGBA(d <= 1 ? "#3B1A12" : ruido(x, y, 87) > 0.5 ? "#E23B2E" : "#C92A20");
    return [0, 0, 0, 0];
  },
  florAmarilla: (x: number, y: number): RGBA => {
    if (x === 7 || x === 8) { if (y >= 7) return hexRGBA(y > 12 ? "#2F7A2A" : "#3E8F34"); }
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 4.5));
    if (d <= 2.5) return hexRGBA(d <= 1 ? "#F2A51A" : ruido(x, y, 88) > 0.5 ? "#FFE14A" : "#FFD21E");
    return [0, 0, 0, 0];
  },
  /** El sol, cuadrado como la luna, con el centro más claro. */
  sol: (x: number, y: number): RGBA => {
    if (x <= 1 || x >= 14 || y <= 1 || y >= 14) return [0, 0, 0, 0];
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    return hexRGBA(d < 3 ? "#FFFDE8" : d < 5 ? "#FFF2A8" : "#FFD860");
  },
  /** Piel del phantom: azul pizarra moteado, con escamas más claras. */
  phantomPiel: (x: number, y: number): RGBA => {
    if ((x + 2 * y) % 7 === 0 && ruido(x, y, 89) > 0.4) return hexRGBA("#6C7FB8");
    return elige(["#36446F", "#3E4E7E", "#46578C", "#323F68", "#4B5E96"], mezclaRuido(x, y, 90));
  },
  /** Ala del phantom: membrana gris verdosa con nervios oscuros. */
  phantomAla: (x: number, y: number): RGBA => {
    if (y % 5 === 0 || x === 0) return hexRGBA("#4A5A86");
    if (x === 15) return hexRGBA("#5E6E9A");
    return elige(["#A7B6CF", "#9CABC6", "#B3C1D8", "#94A3BF"], 0.6 * ruido(x, Math.floor(y / 5), 91) + 0.4 * ruido(x, y, 92));
  },
  /** Pelo del gato: naranja atigrado. */
  gatoPiel: (x: number, y: number): RGBA => {
    if ((x + Math.floor(y / 2)) % 5 === 0) return hexRGBA("#B5601C");
    return elige(["#E8913A", "#EE9C45", "#DD8530", "#F2A752"], mezclaRuido(x, y, 93));
  },
  gatoBlanco: (x: number, y: number): RGBA => elige(["#F6EBDD", "#FBF3E8", "#EEDFCC"], ruido(x, y, 94)),
  // ---- «De hoyo a castillo»
  enderPiel: (x: number, y: number): RGBA => {
    if (ruido(x, y, 72) > 0.93) return hexRGBA("#24132E");
    return elige(["#0B090F", "#100D15", "#15111B", "#0D0B12"], mezclaRuido(x, y, 73));
  },
  // puerta de hierro: chapa gris clara con remaches y dos ventanitas arriba
  hierroBorde: (x: number, y: number): RGBA => elige(["#C9CED3", "#BFC5CB", "#D3D8DC"], ruido(x, y, 95)),
  hierroAbajo: (x: number, y: number): RGBA => {
    if (x < 2 || x > 13 || y > 13) return hexRGBA("#8E959C");
    if ((x === 3 || x === 12) && (y === 3 || y === 11)) return hexRGBA("#6F767D");
    if (y === 7) return hexRGBA("#A9B0B6");
    return elige(["#D5DADE", "#C8CED3", "#DEE2E5"], 0.6 * ruido(x, Math.floor(y / 4), 96) + 0.4 * ruido(x, y, 97));
  },
  hierroArriba: (x: number, y: number): RGBA => {
    if (x < 2 || x > 13 || y < 2) return hexRGBA("#8E959C");
    if (y >= 4 && y <= 8 && ((x >= 4 && x <= 6) || (x >= 9 && x <= 11))) return hexRGBA(y === 4 ? "#3A4A5A" : "#26313D");
    if ((x === 3 || x === 12) && y === 12) return hexRGBA("#6F767D");
    return elige(["#D5DADE", "#C8CED3", "#DEE2E5"], 0.6 * ruido(x, Math.floor(y / 4), 98) + 0.4 * ruido(x, y, 99));
  },
  // bandera roja con una franja dorada
  bandera: (x: number, y: number): RGBA => {
    if (y >= 7 && y <= 9) return elige(["#FFC23A", "#F2B02A", "#FFD25A"], ruido(x, y, 100));
    return elige(["#D2382F", "#C22F28", "#DE463B", "#B82A24"], ruido(x, y, 101));
  },
} as Record<string, Pintor>);

/** Cara del gato (16×16): ojos amarillos con pupila de rendija, nariz rosa y morro blanco. boca 0..1. */
export const pintaCaraGato = (abierta: boolean, cerrados: boolean): Pintor => (x, y) => {
  const ojo = (y >= 5 && y <= 7) && ((x >= 3 && x <= 5) || (x >= 10 && x <= 12));
  if (ojo) {
    if (cerrados) return hexRGBA(y === 6 ? "#5A2E10" : "#E8913A");
    return hexRGBA(x === 4 || x === 11 ? "#1A1206" : "#F5D33A");
  }
  if (y >= 9 && y <= 13 && x >= 5 && x <= 10) {
    if (y === 9 && (x === 7 || x === 8)) return hexRGBA("#F28CA0");
    if (abierta && y >= 11 && y <= 13 && x >= 6 && x <= 9) return hexRGBA(y === 13 ? "#F28CA0" : "#5A1A22");
    if (!abierta && y === 11 && (x === 6 || x === 9)) return hexRGBA("#7A4A30");
    return PINTORES.gatoBlanco(x, y);
  }
  if (y === 10 && (x <= 2 || x >= 13)) return hexRGBA("#F6EBDD");
  return PINTORES.gatoPiel(x, y);
};

// ---------------------------------------------------------------- cara de Pico (16×16): ojos grandes, cejas pobladas y barba
const PIEL_P = "#C98C62", PIEL_PS = "#B5774F", BARBA = "#5A3522", BARBA_S = "#472918", CEJA = "#3B2416";
export type CaraPico = "normal" | "habla" | "parpado" | "susto" | "cansado" | "cansadoHabla" | "dormido" | "bostezo" | "contento";
export const pintaCaraDe = (c: CaraPico): Pintor => {
  switch (c) {
    case "habla": return pintaCaraPico("abierta", false);
    case "parpado": return pintaCaraPico("cerrada", true);
    case "susto": return pintaCaraPico("abierta", false, true);
    case "cansado": return pintaCaraPico("cerrada", false, false, "cansado");
    case "cansadoHabla": return pintaCaraPico("abierta", false, false, "cansado");
    case "dormido": return pintaCaraPico("cerrada", true, false, "dormido");
    case "bostezo": return pintaCaraPico("abierta", true, false, "bostezo");
    case "contento": return pintaCaraPico("abierta", false, false, "contento");
    default: return pintaCaraPico("cerrada", false);
  }
};
export const pintaCaraPico = (boca: "cerrada" | "abierta", parpado: boolean, susto = false, modo: "normal" | "cansado" | "dormido" | "bostezo" | "contento" = "normal"): Pintor => (x, y) => {
  const enOjoX = (x >= 3 && x <= 6) || (x >= 9 && x <= 12);
  // cansado: párpados a medio cerrar y ojeras moradas
  if (modo === "cansado") {
    if (y === 4 && ((x >= 3 && x <= 6) || (x >= 9 && x <= 12))) return hexRGBA(CEJA);
    if (enOjoX && y === 5) return hexRGBA("#A86A48");
    if (enOjoX && y === 6) return hexRGBA((x === 5 || x === 10) ? "#1B2433" : "#E8ECF2");
    if (enOjoX && y === 7) return hexRGBA("#7B5A86");
    if (enOjoX && y === 8) return hexRGBA("#9A6E7E");
  }
  // dormido y bostezo: ojos cerrados en arco, sin cejas tensas
  if (modo === "dormido" || modo === "bostezo") {
    if (y === 4 && ((x >= 3 && x <= 6) || (x >= 9 && x <= 12))) return hexRGBA(CEJA);
    if (enOjoX && y === 6) return hexRGBA("#2B1A12");
    if (enOjoX && (y === 5 || y === 7)) return hexRGBA(PIEL_P);
    if (modo === "bostezo" && y >= 10 && y <= 13 && x >= 5 && x <= 10) return hexRGBA((y === 10 || y === 13) && (x === 5 || x === 10) ? BARBA : y === 13 ? "#E06A6A" : "#4A161A");
  }
  // contento: ojos que sonríen y boca abierta
  if (modo === "contento") {
    if (y === 3 && ((x >= 3 && x <= 6) || (x >= 9 && x <= 12))) return hexRGBA(CEJA);
    if (enOjoX && y === 6 && (x === 3 || x === 6 || x === 9 || x === 12)) return hexRGBA("#2B1A12");
    if (enOjoX && y === 5 && (x === 4 || x === 5 || x === 10 || x === 11)) return hexRGBA("#2B1A12");
    if (enOjoX && (y === 6 || y === 7)) return hexRGBA(PIEL_P);
  }
  // susto: cejas levantadas, ojos muy abiertos con pupila pequeña y boca en «O»
  if (susto) {
    if (y === 3 && ((x >= 3 && x <= 6) || (x >= 9 && x <= 12))) return hexRGBA(CEJA);
    const ojo = ((x >= 3 && x <= 6) || (x >= 9 && x <= 12)) && y >= 4 && y <= 7;
    if (ojo) return hexRGBA((x === 5 || x === 10) && (y === 5 || y === 6) ? "#1B2433" : "#F7F9FC");
    if (y >= 11 && y <= 13 && x >= 6 && x <= 9) return hexRGBA((y === 11 || y === 13) && (x === 6 || x === 9) ? BARBA : "#3A1014");
  }
  // cejas
  if (y === 4 && ((x >= 3 && x <= 6) || (x >= 9 && x <= 12))) return hexRGBA(CEJA);
  // ojos: blanco grande con pupila que mira un poco hacia dentro
  const enOjo = (x >= 3 && x <= 6) || (x >= 9 && x <= 12);
  if (enOjo && y >= 5 && y <= 7) {
    if (parpado) return hexRGBA(y === 6 ? "#2B1A12" : PIEL_P);
    const pupila = (x === 5 || x === 6 || x === 9 || x === 10) && y >= 6;
    if (pupila) return hexRGBA("#1B2433");
    return hexRGBA("#F7F9FC");
  }
  // nariz
  if ((x === 7 || x === 8) && y >= 7 && y <= 9) return hexRGBA(y === 9 ? PIEL_PS : "#D99A6E");
  // bigote y barba
  if (y === 10 && x >= 4 && x <= 11) return hexRGBA(BARBA_S);
  if (y >= 11) {
    const bocaZona = x >= 6 && x <= 9 && y >= 11 && y <= 12;
    if (bocaZona && boca === "abierta") return hexRGBA(y === 12 && (x === 7 || x === 8) ? "#E06A6A" : "#5A1E22");
    if (bocaZona && boca === "cerrada" && y === 11) return hexRGBA("#3A1A14");
    if (x <= 1 || x >= 14) return hexRGBA(y > 12 ? BARBA : PIEL_PS);
    return hexRGBA(ruido(x, y, 51) > 0.7 ? BARBA_S : BARBA);
  }
  if (x === 0 || x === 15) return hexRGBA(PIEL_PS);
  return hexRGBA(PIEL_P);
};

// ---------------------------------------------------------------- «Piedras vivas»: la fortaleza, el portal, las montañas y las grietas
const LADRILLO = ["#8D93A0", "#979DAA", "#A2A8B4", "#858B98"];
const juntaLadrillo = (x: number, y: number) => { const fila = Math.floor(y / 4); return y % 4 === 3 || (x + (fila % 2) * 4) % 8 === 7; };
/** Una grieta en zigzag que baja desde (x0, 0): devuelve true si el píxel está en la grieta. */
const enGrieta = (x: number, y: number, x0: number, s: number, largo = 16) => {
  if (y >= largo) return false;
  let cx = x0;
  for (let k = 0; k <= y; k++) cx += ruido(k, 0, s) > 0.62 ? 1 : ruido(k, 1, s) < 0.3 ? -1 : 0;
  return x === cx;
};
Object.assign(PINTORES, {
  ladrilloMusgo: (x: number, y: number): RGBA => {
    // musgo en manchas, sobre todo abajo y en las juntas
    const m = ruido(Math.floor(x / 3), Math.floor(y / 3), 200) * 0.7 + ruido(x, y, 201) * 0.3 + (y > 9 ? 0.18 : 0) + (juntaLadrillo(x, y) ? 0.15 : 0);
    if (m > 0.62) return elige(["#4E7A3A", "#5C8A42", "#41692F", "#6B9A4C"], ruido(x, y, 202));
    return PINTORES.piedraLadrillo(x, y);
  },
  ladrilloAgrietado: (x: number, y: number): RGBA => {
    if (enGrieta(x, y, 5, 210, 12) || enGrieta(x, y - 4, 11, 211, 10)) return hexRGBA("#3E424C");
    if (juntaLadrillo(x, y)) return hexRGBA(ruido(x, y, 212) > 0.7 ? "#4A4F5A" : "#5C616D");
    return elige(["#868C99", "#8F95A2", "#7E8491", "#989EAB"], 0.55 * ruido(Math.floor(x / 2), Math.floor(y / 2), 213) + 0.45 * ruido(x, y, 214));
  },
  ladrilloCincelado: (x: number, y: number): RGBA => {
    // marco y un rombo tallado en el centro
    if (x === 0 || x === 15 || y === 0 || y === 15) return hexRGBA("#5C616D");
    if (x === 1 || x === 14 || y === 1 || y === 14) return hexRGBA("#B0B6C2");
    const d = Math.abs(x - 7.5) + Math.abs(y - 7.5);
    if (d > 4.5 && d < 6) return hexRGBA("#666B77");
    if (d <= 4.5 && d > 3) return hexRGBA("#AEB4C0");
    return elige(LADRILLO, mezclaRuido(x, y, 215));
  },
  barrotes: (x: number, y: number): RGBA => {
    // barras verticales de hierro con dos travesaños
    const barra = x % 4 === 1 || x % 4 === 2;
    const trav = y === 1 || y === 2 || y === 13 || y === 14;
    if (!barra && !trav) return [0, 0, 0, 0];
    return hexRGBA(x % 4 === 1 ? "#9AA1AA" : "#6E757E");
  },
  telarana: (x: number, y: number): RGBA => {
    // hilos que salen de una esquina y anillos que los cruzan
    const dx = x - 1, dy = y - 1, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
    const radial = [0.05, 0.42, 0.85, 1.25, 1.52].some((t) => Math.abs(a - t) < 0.5 / Math.max(1, r));
    const anillo = [4, 8, 12, 15.5].some((t) => Math.abs(r - t) < 0.5) && ruido(x, y, 216) > 0.25;
    if ((radial || anillo) && r < 17) return [236, 238, 242, 230];
    return [0, 0, 0, 0];
  },
  piedraEnd: (x: number, y: number): RGBA => elige(["#DCDDA0", "#E6E7AE", "#D1D294", "#EDEEB9"], mezclaRuido(x, y, 220)),
  marcoTop: (x: number, y: number): RGBA => {
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    if (d < 3) return hexRGBA("#1E4A44");
    if (d < 4) return hexRGBA("#2F6E62");
    return elige(["#3E8E79", "#4A9E86", "#358070"], ruido(x, y, 221));
  },
  marcoOjoTop: (x: number, y: number): RGBA => {
    const d = Math.hypot(x - 7.5, y - 7.5);
    if (d < 1.2) return hexRGBA("#0E2A22");
    if (d < 3.4) return elige(["#5FF2B0", "#3FD996", "#7FFFC6"], ruido(x, y, 222));
    if (Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)) < 4) return hexRGBA("#2F6E62");
    return elige(["#3E8E79", "#4A9E86", "#358070"], ruido(x, y, 223));
  },
  marcoLado: (x: number, y: number): RGBA => y < 4 ? elige(["#3E8E79", "#4A9E86", "#358070"], ruido(x, y, 224)) : y === 4 ? hexRGBA("#2A5C50") : PINTORES.piedraEnd(x, y),
  jaula: (x: number, y: number): RGBA => {
    // jaula de hierro oscuro: borde grueso y una rejilla
    if (x === 0 || x === 15 || y === 0 || y === 15) return hexRGBA("#1B2128");
    if (x % 5 === 0 || y % 5 === 0) return hexRGBA(ruido(x, y, 225) > 0.5 ? "#2E3843" : "#26303A");
    return [0, 0, 0, 0];
  },
  nieveTop: (x: number, y: number): RGBA => elige(["#F4F8FC", "#E8F0F8", "#FFFFFF", "#DCE7F2"], mezclaRuido(x, y, 226)),
  nieveLado: (x: number, y: number): RGBA => {
    const borde = 3 + (ruido(x, 0, 227) > 0.5 ? 1 : 0) + (ruido(x, 0, 228) > 0.8 ? 1 : 0);
    return y < borde ? elige(["#F4F8FC", "#E8F0F8", "#FFFFFF"], ruido(x, y, 229)) : PINTORES.piedra(x, y);
  },
  troncoAbetoLado: (x: number, y: number): RGBA => elige(["#3B2A1C", "#463222", "#33241A", "#4F3A28"], 0.6 * ruido(x, 0, 230) + 0.4 * ruido(x, Math.floor(y / 3), 231)),
  troncoAbetoTop: (x: number, y: number): RGBA => {
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    if (d > 6.5) return elige(["#3B2A1C", "#463222"], ruido(x, y, 232));
    return hexRGBA(Math.floor(d) % 2 ? "#7A5A3A" : "#6A4C30");
  },
  hojasAbeto: (x: number, y: number): RGBA => {
    if (ruido(x, y, 233) < 0.12) return [0, 0, 0, 0];
    return elige(["#2A4F3A", "#335C44", "#23442F", "#3C6A4E"], mezclaRuido(x, y, 234));
  },
});
/** Grietas al picar un bloque (etapa 1 a 4): líneas oscuras que crecen desde el centro; el resto es transparente. */
export const pintaGrieta = (etapa: number) => (x: number, y: number): RGBA => {
  const largo = [0, 4, 8, 12, 16][etapa] ?? 16;
  const lineas: [number, number, number][] = [[7, 240, 0], [3, 241, 2], [11, 242, 1], [9, 243, 5]];
  for (let i = 0; i < Math.min(4, etapa + 1); i++) {
    const [x0, s, y0] = lineas[i];
    if (y >= y0 && enGrieta(x, y - y0, x0, s, largo)) return [20, 22, 28, 235];
    // ramas horizontales
    if (etapa >= 3 && y === 6 + i * 2 && Math.abs(x - x0) < etapa && ruido(x, y, s + 9) > 0.35) return [20, 22, 28, 200];
  }
  return [0, 0, 0, 0];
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

// ---------------------------------------------------------------- «Tres noches sin dormir»: los cultivos, la mina y la casa nueva
Object.assign(PINTORES, {
  /** Tierra de cultivo húmeda, con surcos. */
  cultivoTop: (x: number, y: number): RGBA => {
    if (y % 4 === 0) return elige(["#3A2414", "#40281A"], ruido(x, y, 120));
    return elige(["#5A3A22", "#4E321D", "#654229", "#553620"], mezclaRuido(x, y, 121));
  },
  /** Trigo maduro: tallos dorados con espigas (fondo transparente). */
  trigo: (x: number, y: number): RGBA => {
    if (x % 4 === 3) return [0, 0, 0, 0];
    const col = Math.floor(x / 4);
    const alto = 1 + Math.floor(ruido(col, 0, 122) * 3);
    if (y < alto) return [0, 0, 0, 0];
    if (y < alto + 5) return elige(["#E8C25A", "#D9A93C", "#F2D77A", "#C99632"], ruido(x, y, 123));
    return elige(["#B89A3E", "#A88A34", "#C4A84A"], ruido(x, y, 124));
  },
  /** Trigo joven: brotes verdes y cortos. */
  trigoVerde: (x: number, y: number): RGBA => {
    if (x % 3 === 1) return [0, 0, 0, 0];
    const alto = 7 + Math.floor(ruido(x, 0, 125) * 5);
    if (y < alto) return [0, 0, 0, 0];
    return elige(["#4FA83A", "#5CBA45", "#3F9030", "#6CC650"], ruido(x, y, 126));
  },
  menaHierro: (x: number, y: number): RGBA => {
    const pts: [number, number][] = [[3, 4], [10, 2], [12, 9], [5, 11], [8, 7]];
    for (const [cx, cy] of pts) {
      const d = Math.abs(x - cx) + Math.abs(y - cy);
      if (d === 0) return hexRGBA("#F1D2B2");
      if (d === 1) return hexRGBA(ruido(x, y, 127) > 0.5 ? "#D8A986" : "#C48F6A");
    }
    return PINTORES.piedra(x, y);
  },
  menaCarbon: (x: number, y: number): RGBA => {
    const pts: [number, number][] = [[4, 3], [11, 5], [6, 10], [12, 12], [2, 8]];
    for (const [cx, cy] of pts) {
      const d = Math.abs(x - cx) + Math.abs(y - cy);
      if (d === 0) return hexRGBA("#3A3A3E");
      if (d === 1) return hexRGBA(ruido(x, y, 128) > 0.5 ? "#1E1E22" : "#2A2A2E");
    }
    return PINTORES.piedra(x, y);
  },
  /** Raíles sobre traviesas de madera (fondo transparente). */
  rail: (x: number, y: number): RGBA => {
    if (x === 3 || x === 12) return hexRGBA(y % 4 === 0 ? "#8A8F99" : "#B4BAC4");
    if (y % 4 === 1 || y % 4 === 2) return x >= 1 && x <= 14 ? elige(["#6B4A2B", "#7A5532", "#5A3D22"], ruido(x, y, 129)) : [0, 0, 0, 0];
    return [0, 0, 0, 0];
  },
});

// ---------------------------------------------------------------- «Algo mortal en el río»: el fondo del río y sus plantas
Object.assign(PINTORES, {
  /** Arcilla gris azulada del lecho del río. */
  arcilla: (x: number, y: number): RGBA => elige(["#8E96A6", "#98A0B0", "#868E9E", "#A2AAB8"], mezclaRuido(x, y, 140)),
  /** Hierba marina: hojas finas y onduladas. */
  algaMarina: (x: number, y: number): RGBA => {
    for (const [c, f] of [[3, 0.7], [7, 1.3], [11, 0.9], [14, 1.6]] as [number, number][]) {
      const cx = Math.round(c + Math.sin(y * 0.55 + f * 3) * 1.2);
      if (x === cx && y >= Math.floor(3 + f * 2)) return elige(["#2F8A3C", "#3A9E46", "#287A34"], ruido(x, y, 141));
    }
    return [0, 0, 0, 0];
  },
  /** Kelp: un tallo con hojas a los lados, en zigzag. */
  kelp: (x: number, y: number): RGBA => {
    const cx = 7 + Math.round(Math.sin(y * 0.8) * 1.5);
    if (Math.abs(x - cx) <= 1) return elige(["#3F7A2A", "#4A8A30", "#356A24"], ruido(x, y, 142));
    const hoja = (y % 6 === 2 && x > cx && x < cx + 5) || (y % 6 === 5 && x < cx && x > cx - 5);
    if (hoja) return elige(["#5A9E36", "#4E8E2F"], ruido(x, y, 143));
    return [0, 0, 0, 0];
  },
  kelpPunta: (x: number, y: number): RGBA => {
    if (y < 6) return [0, 0, 0, 0];
    const cx = 7 + Math.round(Math.sin(y * 0.8) * 1.5);
    if (Math.abs(x - cx) <= 1 - (y < 9 ? 1 : 0)) return elige(["#5A9E36", "#4A8A30"], ruido(x, y, 144));
    if (y % 5 === 1 && Math.abs(x - cx) < 4) return hexRGBA("#4E8E2F");
    return [0, 0, 0, 0];
  },
  /** Juncos de la orilla. */
  juncos: (x: number, y: number): RGBA => {
    for (const [c, alto] of [[2, 2], [5, 0], [9, 3], [12, 1]] as [number, number][]) {
      if (x === c && y >= alto) return y < alto + 3 && c % 2 === 1 ? hexRGBA("#6B4A2B") : elige(["#5E8F3A", "#6FA044", "#557F33"], ruido(x, y, 145));
    }
    return [0, 0, 0, 0];
  },
});
