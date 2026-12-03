import * as THREE from "three";
import type { Plano, V3 } from "./tipos";

/** Ajusta la cámara para un plano. En vertical se aleja (o se abre) para que no se corte nada importante
 *  y la imagen baja un poco para dejar sitio a los titulares de arriba. */
export const configurarCamara = (cam: THREE.PerspectiveCamera, p: Plano, w: number, h: number) => {
  const vertical = h > w;
  const mira = vertical && p.miraV ? p.miraV : p.mira;
  let pos = p.pos;
  let fov = p.fov ?? (p.primera ? 72 : 50);
  if (vertical) {
    if (p.primera) fov = p.fovV ?? Math.min(95, fov * 1.22);
    else {
      const k = p.kV ?? 1.6;
      pos = [mira[0] + (p.pos[0] - mira[0]) * k, mira[1] + (p.pos[1] - mira[1]) * k, mira[2] + (p.pos[2] - mira[2]) * k];
      fov = p.fovV ?? fov * 1.12;
    }
  }
  const t = p.temblor ?? 0;
  cam.fov = fov;
  cam.aspect = w / h;
  cam.near = 0.05;
  cam.far = 700;
  cam.position.set(pos[0], pos[1], pos[2]);
  cam.up.set(0, 1, 0);
  cam.lookAt(mira[0] + t * Math.sin(pos[0] * 13.1), mira[1] + t * Math.cos(pos[2] * 11.7), mira[2]);
  if (p.alabeo) cam.rotateZ(p.alabeo);
  const baja = p.primera ? 0 : vertical ? 0.075 : 0.03;
  if (baja) cam.setViewOffset(w, h, 0, -h * baja, w, h);
  else cam.clearViewOffset();
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld(true);
};

const tmp = new THREE.PerspectiveCamera();
const v = new THREE.Vector3();
/** Posición en pantalla (px) de un punto del mundo. */
export const proyectar = (p: Plano, punto: V3, w: number, h: number) => {
  configurarCamara(tmp, p, w, h);
  v.set(punto[0], punto[1], punto[2]).project(tmp);
  return { x: (v.x + 1) / 2 * w, y: (1 - v.y) / 2 * h, delante: v.z < 1 };
};
