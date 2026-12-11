// Luz de bloques, como en los juegos de bloques: cada punto recibe la luz del cielo (ambiente, que cambia con la hora)
// más la de los faroles, la lámpara del casco de Pico, los ojos de los ahogados y su fuego, que se apaga con la distancia.
import * as THREE from "three";
import { LUCES_FIJAS, type Luz } from "./mapa";
import type { Plano, V3 } from "./tipos";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => { const p = clamp(x); return p * p * (3 - 2 * p); };
const mezcla = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] =>
  [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// colores del cielo: noche, amanecer y día
const NOCHE = { cenit: new THREE.Color("#040817"), horizonte: new THREE.Color("#12204A"), amb: [0.2, 0.23, 0.42] as [number, number, number] };
const ALBA = { cenit: new THREE.Color("#2A3570"), horizonte: new THREE.Color("#E58A6A"), amb: [0.78, 0.58, 0.52] as [number, number, number] };
const DIA = { cenit: new THREE.Color("#3D83DA"), horizonte: new THREE.Color("#A9D5FF"), amb: [1.0, 1.0, 1.0] as [number, number, number] };

export type Cielo = {
  /** Dirección hacia el sol (unitaria). */
  dirSol: THREE.Vector3;
  cenit: THREE.Color;
  horizonte: THREE.Color;
  ambiente: [number, number, number];
  /** 1 = noche cerrada (estrellas a tope), 0 = de día. */
  noche: number;
  /** Cuánto resplandor naranja hay en el horizonte (amanecer). */
  crepusculo: number;
};

/** El cielo a una hora (0 = medianoche, 0,25 = amanecer por el este, 0,5 = mediodía). */
export const cieloDe = (hora: number): Cielo => {
  const th = (hora - 0.25) * Math.PI * 2;
  const dirSol = new THREE.Vector3(Math.cos(th), Math.sin(th), -0.22).normalize();
  const elev = dirSol.y;
  const k1 = suave((elev + 0.3) / 0.3);
  const k2 = suave((elev - 0.02) / 0.33);
  const cenit = NOCHE.cenit.clone().lerp(ALBA.cenit, k1).lerp(DIA.cenit, k2);
  const horizonte = NOCHE.horizonte.clone().lerp(ALBA.horizonte, k1).lerp(DIA.horizonte, k2);
  const ambiente = mezcla(mezcla(NOCHE.amb, ALBA.amb, k1), DIA.amb, k2);
  return { dirSol, cenit, horizonte, ambiente, noche: 1 - k1, crepusculo: k1 * (1 - k2) };
};

/** Posición de la lámpara del casco de Pico (delante de la frente). */
export const posLampara = (p: NonNullable<Plano["pico"]>): V3 => {
  const e = p.escala ?? 1;
  return [p.pos[0] + Math.sin(p.giro) * 0.42 * e, p.pos[1] + 2.0 * e + (p.pose.salto ?? 0), p.pos[2] + Math.cos(p.giro) * 0.42 * e];
};

/** Posición de los ojos de un ahogado (delante de la cara). */
export const posOjosAhogado = (e: NonNullable<Plano["ahogados"]>[number]): V3 => {
  const k = e.escala ?? 1, inc = e.inclina ?? 0;
  const alto = 1.69 * k, delante = 0.36 * k;
  const y = Math.cos(inc) * alto - Math.sin(inc) * delante, h = Math.sin(inc) * alto + Math.cos(inc) * delante;
  return [e.pos[0] + Math.sin(e.giro) * h, e.pos[1] + y, e.pos[2] + Math.cos(e.giro) * h];
};

/** Todas las luces activas en un plano. */
export const lucesDe = (plano: Plano, f: number, conPropias = true): Luz[] => {
  const extra: Luz[] = [];
  const p = plano.pico;
  if (conPropias && p?.lampara && !(p.tumbado && p.tumbado > 0.5)) extra.push({ pos: posLampara(p), color: [1.0, 0.9, 0.7], radio: 7, fuerza: 0.8, halo: false });
  for (const e of plano.ahogados ?? []) {
    const ap = e.aparece ?? 1;
    if (ap < 0.05) continue;
    // los ojos dan una luz turquesa débil; al arder, una luz naranja fuerte
    const ojos = (e.ojos ?? 1) * ap * (1 - (e.fuego ?? 0)) * (1 - (e.zombi ?? 0));
    if (conPropias && ojos > 0.02) extra.push({ pos: posOjosAhogado(e), color: [0.35, 0.95, 1.0], radio: 3.2, fuerza: 0.5 * ojos, halo: false });
    if (e.fuego && e.fuego > 0.05) extra.push({ pos: [e.pos[0], e.pos[1] + 1.1, e.pos[2]], color: [1.0, 0.55, 0.2], radio: 6, fuerza: 0.9 * e.fuego * ap, halo: false });
  }
  return [...LUCES_FIJAS, ...(plano.luces ?? []), ...extra].map((l) =>
    l.parpadeo ? { ...l, fuerza: l.fuerza * (1 - l.parpadeo * (0.5 + 0.5 * Math.sin(f * 0.9 + l.pos[0] * 3.1) * Math.sin(f * 0.37 + l.pos[2]))) } : l);
};

/** Color de la luz en un punto (lineal, puede pasar de 1 un poco). */
export const luzEn = (x: number, y: number, z: number, amb: [number, number, number], luces: Luz[], out: THREE.Color) => {
  let r = amb[0], g = amb[1], b = amb[2];
  for (const l of luces) {
    const dx = x - l.pos[0], dy = y - l.pos[1], dz = z - l.pos[2];
    const d2 = dx * dx + dy * dy + dz * dz;
    if (d2 >= l.radio * l.radio) continue;
    const k = 1 - Math.sqrt(d2) / l.radio;
    const a = k * k * l.fuerza;
    r += l.color[0] * a; g += l.color[1] * a; b += l.color[2] * a;
  }
  return out.setRGB(Math.max(0, Math.min(1.25, r)), Math.max(0, Math.min(1.25, g)), Math.max(0, Math.min(1.25, b)));
};
