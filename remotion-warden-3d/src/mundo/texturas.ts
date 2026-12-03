// Texturas de píxeles 16×16 ORIGINALES, generadas por código (no son recursos de ningún juego).
// Para esta historia: la oscuridad profunda (pizarra, baldosas y ladrillos de pizarra, sculk, sensores, chilladores,
// cofres, faroles de almas) y las caras de Pico y del Warden.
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

// ---------------------------------------------------------------- oscuridad profunda y ciudad antigua
const SCULK = ["#0A1C24", "#0D232C", "#0F2A34", "#08161D", "#112F3A"];
const PIZ = ["#43434D", "#4B4B56", "#3D3D47", "#52525D", "#383841"];
/** Puntos de luz del sculk: racimos fijos de 1 a 3 píxeles. */
const puntoSculk = (x: number, y: number, s: number) => {
  const r = ruido(Math.floor(x / 3), Math.floor(y / 3), s);
  if (r < 0.55) return 0;
  const cx = Math.floor(x / 3) * 3 + 1 + Math.floor(ruido(Math.floor(x / 3), Math.floor(y / 3), s + 1) * 2) - 1;
  const cy = Math.floor(y / 3) * 3 + 1;
  const d = Math.abs(x - cx) + Math.abs(y - cy);
  return d === 0 ? 2 : d === 1 && r > 0.8 ? 1 : 0;
};
Object.assign(PINTORES, {
  baldosasPizarra: (x: number, y: number): RGBA => {
    if (x % 4 === 3 || y % 4 === 3) return hexRGBA("#1F1F26");
    const t = ruido(Math.floor(x / 4), Math.floor(y / 4), 60);
    if ((x % 4 === 0 || y % 4 === 0) && ruido(x, y, 61) > 0.4) return hexRGBA("#5A5A66");
    return elige(PIZ, 0.7 * t + 0.3 * ruido(x, y, 62));
  },
  ladrillosPizarra: (x: number, y: number): RGBA => {
    const fila = Math.floor(y / 4);
    if (y % 4 === 3 || (x + (fila % 2) * 4) % 8 === 7) return hexRGBA("#202027");
    const b = ruido(Math.floor((x + (fila % 2) * 4) / 8), fila, 63);
    if (y % 4 === 0 && ruido(x, y, 64) > 0.45) return hexRGBA("#5C5C68");
    return elige(PIZ, 0.65 * b + 0.35 * ruido(x, y, 65));
  },
  pizarraReforzadaLado: (x: number, y: number): RGBA => {
    // marco metálico oscuro con remaches y placa central clara
    if (x <= 1 || x >= 14 || y <= 1 || y >= 14) return hexRGBA((x + y) % 3 === 0 ? "#26282D" : "#2F3238");
    if ((x === 2 || x === 13) && (y === 2 || y === 13)) return hexRGBA("#C9CDD2");
    if (x >= 5 && x <= 10 && y >= 4 && y <= 11) return elige(["#8E9398", "#9DA2A7", "#80858A"], ruido(x, y, 66));
    if (x === 4 || x === 11) return hexRGBA("#1B1C20");
    return elige(["#3A3D44", "#44474E", "#34373D"], ruido(x, y, 67));
  },
  pizarraReforzadaTop: (x: number, y: number): RGBA => {
    if (x <= 1 || x >= 14 || y <= 1 || y >= 14) return hexRGBA("#2C2F35");
    if (x === 7 || x === 8 || y === 7 || y === 8) return hexRGBA("#1B1C20");
    return elige(["#70757B", "#7D8288", "#666B71"], mezclaRuido(x, y, 68));
  },
  sculk: (x: number, y: number): RGBA => {
    const p = puntoSculk(x, y, 69);
    if (p === 2) return hexRGBA(ruido(x, y, 70) > 0.5 ? "#9FFBFF" : "#47E6EE");
    if (p === 1) return hexRGBA("#1C8E9C");
    return elige(SCULK, mezclaRuido(x, y, 71));
  },
  sensorTop: (x: number, y: number): RGBA => {
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    if (d < 2) return hexRGBA("#2FE6D2");
    if (d < 3) return hexRGBA("#0E5560");
    if (d > 6.5) return hexRGBA("#1D4A55");
    return PINTORES.sculk(x, y);
  },
  sensorLado: (x: number, y: number): RGBA => {
    // arriba (filas 2–8): los tentáculos; abajo: la base de sculk con borde claro
    if (y < 8) return hexRGBA(y <= 3 ? "#B8FCFF" : y <= 5 ? "#3FE3EE" : "#1AA6B4");
    if (y === 8) return hexRGBA("#1D4A55");
    return PINTORES.sculk(x, y);
  },
  chilladorTop: (x: number, y: number): RGBA => {
    const d = Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5));
    if (d > 5.2) return elige(["#E9E4D2", "#D8D1BA", "#F3EFE2"], ruido(x, y, 72));
    if (d > 4.2) return hexRGBA("#0A1A20");
    const r = Math.abs(x - 7.5) + Math.abs(y - 7.5);
    if (r < 2.2) return hexRGBA("#BFFFF9");
    if (r < 3.4) return hexRGBA("#2DE2D0");
    return hexRGBA("#0F4D58");
  },
  chilladorLado: (x: number, y: number): RGBA => {
    if (y < 9) return elige(["#E9E4D2", "#D8D1BA", "#C9C1A6"], ruido(x, y, 73));
    if (y === 9 && x % 3 !== 1) return hexRGBA("#BDB59A");
    return PINTORES.sculk(x, y);
  },
  cofreTop: (x: number, y: number): RGBA => {
    if (x === 0 || x === 15 || y === 0 || y === 15) return hexRGBA("#3E2611");
    return elige(["#9A6633", "#8A5A2B", "#A8723B", "#7E5126"], 0.6 * ruido(Math.floor(x / 4), y, 74) + 0.4 * ruido(x, y, 75));
  },
  cofreLado: (x: number, y: number): RGBA => {
    if ((x === 7 || x === 8) && y >= 5 && y <= 9) return hexRGBA(y === 7 ? "#5D6168" : "#C3C7CD");
    if (x === 0 || x === 15 || y === 15 || y === 6) return hexRGBA("#3E2611");
    if (y === 2) return hexRGBA("#3E2611");
    return elige(["#9A6633", "#8A5A2B", "#A8723B", "#7E5126"], 0.6 * ruido(x, Math.floor(y / 4), 76) + 0.4 * ruido(x, y, 77));
  },
  farolAlma: (x: number, y: number): RGBA => {
    if (x < 3 || x > 12 || y < 2 || y > 13 || y === 7 || y === 8) return hexRGBA("#232832");
    return elige(["#8FF6FF", "#4FE3F2", "#2CC9D9", "#D6FDFF"], ruido(x, y, 78));
  },
  nieve: (x: number, y: number): RGBA => elige(["#F4F8FB", "#E6EEF4", "#FFFFFF", "#DCE6EE"], mezclaRuido(x, y, 79)),
} as Record<string, Pintor>);

// ---------------------------------------------------------------- cara del Warden (16×16): sin ojos, boca de dientes pálidos
const W_PIEL = ["#0F3A44", "#124552", "#0C333C", "#154C59"];
export const pintaCaraWarden = (ruge: boolean): Pintor => (x, y) => {
  // ceja ósea y cuencas vacías (no tiene ojos)
  if (y >= 3 && y <= 4 && x >= 2 && x <= 13) return hexRGBA(y === 3 ? "#0A262E" : "#082027");
  if (y >= 5 && y <= 6 && ((x >= 3 && x <= 5) || (x >= 10 && x <= 12))) return hexRGBA("#061A20");
  // puntos de luz en las mejillas
  if ((x === 1 || x === 14) && (y === 7 || y === 9)) return hexRGBA("#2DE2D0");
  // boca
  const b0 = ruge ? 8 : 11, b1 = ruge ? 15 : 13;
  if (y >= b0 && y <= b1 && x >= 3 && x <= 12) {
    if ((y === b0 || y === b1) && x % 2 === 0) return hexRGBA("#D7E8E2");
    if (ruge && y > b0 + 1 && y < b1 - 1 && x >= 6 && x <= 9) return hexRGBA("#2DE2D0");
    return hexRGBA("#03100F");
  }
  return elige(W_PIEL, mezclaRuido(x, y, 80));
};
/** Pecho del Warden: costillas pálidas alrededor del hueco donde laten las almas. */
export const pintaPechoWarden = (): Pintor => (x, y) => {
  const dx = Math.abs(x - 7.5);
  if (dx < 2.6 && y >= 4 && y <= 11) return hexRGBA("#03100F");
  if ((y === 4 || y === 7 || y === 10) && dx < 6.5) return hexRGBA(dx < 3.2 ? "#A9CFC8" : "#D7E8E2");
  if ((y === 5 || y === 8 || y === 11) && dx >= 2.6 && dx < 6) return hexRGBA("#7FA8A1");
  return elige(W_PIEL, mezclaRuido(x, y, 81));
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

// ---------------------------------------------------------------- cara de Pico (16×16): ojos grandes, cejas pobladas y barba
const PIEL_P = "#C98C62", PIEL_PS = "#B5774F", BARBA = "#5A3522", BARBA_S = "#472918", CEJA = "#3B2416";
export const pintaCaraPico = (boca: "cerrada" | "abierta", parpado: boolean, susto = false): Pintor => (x, y) => {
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

/** Grietas al picar un bloque: 10 etapas, de unas pocas líneas a todo el bloque agrietado. */
export const pintaGrieta = (etapa: number): Pintor => (x, y) => {
  const semillas: [number, number][] = [[7, 7], [3, 11], [12, 4], [5, 2], [13, 12]];
  const r = (etapa + 1) * 1.15;
  for (let k = 0; k < semillas.length && k <= etapa / 2; k++) {
    const [cx, cy] = semillas[k];
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy);
    if (d > r) continue;
    const ang = Math.atan2(dy, dx);
    const rama = Math.abs(Math.sin(ang * 2.5 + k * 1.7));
    if (rama < 0.16 + 0.04 * etapa || (d < 1.2 && etapa > 1)) return [12, 10, 16, 235];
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
