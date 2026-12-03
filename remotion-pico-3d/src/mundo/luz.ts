// Luz de bloques, como en los juegos de bloques: cada punto recibe la luz ambiente más la de las antorchas,
// la lava y la lámpara de Pico, que se apaga con la distancia.
import * as THREE from "three";
import { LUCES_FIJAS, type Luz } from "./mapa";
import type { Plano, V3 } from "./tipos";

/** Posición de la lámpara del casco de Pico (delante de la frente). */
export const posLampara = (p: NonNullable<Plano["pico"]>): V3 => {
  const e = p.escala ?? 1;
  return [p.pos[0] + Math.sin(p.giro) * 0.42 * e, p.pos[1] + 2.0 * e + (p.pose.salto ?? 0), p.pos[2] + Math.cos(p.giro) * 0.42 * e];
};

/** Todas las luces activas en un plano. */
export const lucesDe = (plano: Plano, f: number, conLampara = true): Luz[] => {
  const extra: Luz[] = [];
  if (conLampara && plano.pico?.lampara && (plano.pico.quema ?? 0) < 0.6) extra.push({ pos: posLampara(plano.pico), color: [1.0, 0.9, 0.7], radio: 8, fuerza: 1.0 });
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
