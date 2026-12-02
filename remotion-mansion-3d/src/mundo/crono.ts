// Cuándo aparece (y desaparece) cada bloque, a partir de los tramos de public/timing/guion.json.
import guion from "../../data/guion.json";
import timing from "../../public/timing/guion.json";
import { BLOQUES, type Bloque } from "./mansion";
import { ruido } from "./texturas";

export const FPS = 30;

/** Fotograma absoluto en la fracción «a» de la escena que usa la animación «anim». */
export const momento = (anim: string, a: number) => {
  const e = guion.escenas.find((x) => x.animacion === anim);
  const t = e && timing.tramos.find((x) => x.id === e.id);
  if (!t) return Infinity;
  return (t.inicio + (t.fin - t.inicio) * a) * FPS;
};

export type Entrada = "pop" | "cae" | "crece" | "abre" | "ya";
export type Salida = "explota" | "encoge" | "derrumba" | "corte";
type Etapa = { anim?: string; a?: number; b?: number; entrada: Entrada; salida?: { anim: string; a: number; b: number; tipo: Salida } };

/** Calendario de obra (fracciones de cada escena). */
export const ETAPAS: Record<string, Etapa> = {
  casa: { entrada: "ya", salida: { anim: "SeisPasos", a: 0.16, b: 0.42, tipo: "explota" } },
  vecinas: { entrada: "ya" },
  arboles: { entrada: "ya" },
  marcaCuadrado: { anim: "OlvidaCuadrado", a: 0.14, b: 0.4, entrada: "pop", salida: { anim: "OlvidaCuadrado", a: 0.7, b: 0.86, tipo: "encoge" } },
  marcaRect: { anim: "PlantaEnU", a: 0.05, b: 0.45, entrada: "pop", salida: { anim: "Cimientos", a: 0.6, b: 0.6, tipo: "corte" } },
  marcaAlas: { anim: "PlantaEnU", a: 0.52, b: 0.84, entrada: "pop", salida: { anim: "Cimientos", a: 0.6, b: 0.6, tipo: "corte" } },
  cimientos: { anim: "Cimientos", a: 0.14, b: 0.56, entrada: "cae" },
  muestraPilar: { anim: "MezclaMateriales", a: 0.3, b: 0.5, entrada: "crece" },
  muestraPared: { anim: "MezclaMateriales", a: 0.66, b: 0.8, entrada: "pop" },
  pilares1: { anim: "PilaresParedes", a: 0.03, b: 0.42, entrada: "crece" },
  paredes1: { anim: "PilaresParedes", a: 0.45, b: 0.93, entrada: "pop" },
  cristal1: { anim: "VentanasVoladizo", a: 0.03, b: 0.2, entrada: "pop" },
  puerta: { anim: "VentanasVoladizo", a: 0.04, b: 0.1, entrada: "pop" },
  trampillas: { anim: "VentanasVoladizo", a: 0.12, b: 0.32, entrada: "abre" },
  suelo2: { anim: "VentanasVoladizo", a: 0.48, b: 0.62, entrada: "cae" },
  pilares2: { anim: "VentanasVoladizo", a: 0.6, b: 0.72, entrada: "crece" },
  paredes2: { anim: "VentanasVoladizo", a: 0.68, b: 0.86, entrada: "pop" },
  cristal2: { anim: "VentanasVoladizo", a: 0.84, b: 0.96, entrada: "pop" },
  tejadoPlano: { anim: "TejadoPlano", a: 0.1, b: 0.34, entrada: "cae", salida: { anim: "TejadoPlano", a: 0.6, b: 0.82, tipo: "derrumba" } },
  tejado: { anim: "TejadoPendiente", a: 0.03, b: 0.66, entrada: "cae" },
  buhardillas: { anim: "TejadoPendiente", a: 0.68, b: 0.9, entrada: "pop" },
  balcon: { anim: "DetallesLista", a: 0.03, b: 0.17, entrada: "pop" },
  chimenea: { anim: "DetallesLista", a: 0.28, b: 0.38, entrada: "crece" },
  faroles: { anim: "DetallesLista", a: 0.53, b: 0.63, entrada: "pop" },
  camino: { anim: "DetallesLista", a: 0.77, b: 0.88, entrada: "pop" },
  setos: { anim: "DetallesLista", a: 0.8, b: 0.95, entrada: "pop" },
};

export type Info = { t0: number; t1: number; entrada: Entrada; salida: Salida | null; luz: number; azar: [number, number, number] };

const calcula = () => {
  const info = new Map<Bloque, Info>();
  const porEtapa = new Map<string, Bloque[]>();
  for (const b of BLOQUES) {
    const l = porEtapa.get(b.etapa) ?? [];
    l.push(b);
    porEtapa.set(b.etapa, l);
  }
  for (const [nombre, lista] of porEtapa) {
    const e = ETAPAS[nombre];
    if (!e) throw new Error(`Etapa sin calendario: ${nombre}`);
    const ordenados = [...lista].sort((p, q) => p.orden - q.orden);
    const n = ordenados.length;
    const A = e.anim ? momento(e.anim, e.a ?? 0) : -Infinity;
    const B = e.anim ? momento(e.anim, e.b ?? 0) : -Infinity;
    const SA = e.salida ? momento(e.salida.anim, e.salida.a) : Infinity;
    const SB = e.salida ? momento(e.salida.anim, e.salida.b) : Infinity;
    ordenados.forEach((b, i) => {
      const k = n > 1 ? i / (n - 1) : 0;
      info.set(b, {
        t0: e.entrada === "ya" ? -Infinity : A + (B - A) * k,
        t1: e.salida ? SA + (SB - SA) * k : Infinity,
        entrada: e.entrada,
        salida: e.salida?.tipo ?? null,
        luz: Infinity,
        azar: [ruido(b.x, b.z, b.y + 1), ruido(b.z, b.y, b.x + 2), ruido(b.y, b.x, b.z + 3)],
      });
    });
  }
  // bloques sustituidos por otros en la misma celda (buhardillas y chimenea sobre el tejado)
  const celda = (b: Bloque) => `${b.x},${b.y},${b.z}`;
  const porCelda = new Map<string, Bloque[]>();
  for (const b of BLOQUES) porCelda.set(celda(b), [...(porCelda.get(celda(b)) ?? []), b]);
  for (const b of BLOQUES) {
    if (!b.sustituidoPor) continue;
    const otro = porCelda.get(celda(b))?.find((o) => o.etapa === b.sustituidoPor);
    const e = ETAPAS[b.sustituidoPor];
    const t = otro ? info.get(otro)!.t0 : e.anim ? momento(e.anim, e.a ?? 0) : Infinity;
    const i = info.get(b)!;
    i.t1 = Math.min(i.t1, t);
    i.salida = i.salida ?? "corte";
  }
  // ventanas que se encienden de noche, de izquierda a derecha
  const ventanas = BLOQUES.filter((b) => b.ventana && b.etapa !== "casa" && b.etapa !== "vecinas")
    .sort((p, q) => p.x + ruido(p.y, p.z, 7) * 4 - (q.x + ruido(q.y, q.z, 7) * 4));
  const LA = momento("NochePelicula", 0.3), LB = momento("NochePelicula", 0.6);
  ventanas.forEach((b, i) => { info.get(b)!.luz = LA + (LB - LA) * (i / Math.max(1, ventanas.length - 1)); });
  return info;
};
export const INFO = calcula();

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => { const p = clamp(x); return p * p * (3 - 2 * p); };

/** 0 = día, 0,5 = atardecer, 1 = noche. */
export const nivelNoche = (f: number) => suave((f - momento("NochePelicula", 0)) / (momento("NochePelicula", 0.28) - momento("NochePelicula", 0)));

/** Intensidad de la luz de una ventana (0..1). */
export const luzVentana = (b: Bloque, f: number) => {
  const i = INFO.get(b);
  if (!i || !isFinite(i.luz)) return 0;
  const t = clamp((f - i.luz) / 5);
  return t * (0.92 + 0.08 * Math.sin(f / 5 + b.x * 1.7 + b.y));
};
