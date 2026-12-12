// La araña de esta historia, hecha de bloques con colores y texturas propias (no usa recursos del juego):
// cabeza con ocho ojos rojos que brillan, cuerpo pequeño y abdomen grande y peludo, y ocho patas largas que se mueven
// por parejas. Puede andar por el suelo o trepar por una pared (cabeceo = −π/2) y forcejear cuando se queda atascada.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { geoCajas, type Caja } from "./bloques";
import { hexRGBA, ruido, textura, texturaHalo, type RGBA } from "./texturas";
import type { EstadoArana } from "./tipos";

const pielArana = (x: number, y: number): RGBA => {
  const r = 0.5 * ruido(Math.floor(x / 2), Math.floor(y / 2), 170) + 0.5 * ruido(x, y, 171);
  if (ruido(x, y, 172) > 0.88) return hexRGBA("#5A4A44");
  return hexRGBA(["#2A2220", "#332926", "#3C302C", "#241D1B"][Math.min(3, Math.floor(r * 4))]);
};
const abdomenArana = (x: number, y: number): RGBA => {
  // una mancha clara en forma de reloj de arena en el lomo
  const cx = Math.abs(x - 7.5), cy = Math.abs(y - 7.5);
  if (cx < 1.6 + Math.abs(y - 7.5) * 0.35 && cy < 5 && cx < 3) return hexRGBA(ruido(x, y, 173) > 0.5 ? "#7A5C3A" : "#8C6A44");
  return pielArana(x, y);
};

type Pieza = { malla: THREE.Mesh; base: THREE.Color; brilla?: boolean };

export const Arana3D: React.FC<{ e: EstadoArana; f: number; luz: THREE.Color }> = ({ e, f, luz }) => {
  const m = useMemo(() => {
    const piezas: Pieza[] = [];
    const piel = textura("aranaPiel", pielArana), lomo = textura("aranaLomo", abdomenArana);
    const caja = (c: Caja, padre: THREE.Object3D, mapa: THREE.Texture | null = piel, hex = "#ffffff", brilla = false) => {
      const malla = new THREE.Mesh(geoCajas([c], 3, true), new THREE.MeshBasicMaterial({ color: hex, map: mapa, vertexColors: !brilla, transparent: true }));
      padre.add(malla);
      piezas.push({ malla, base: new THREE.Color(hex), brilla });
      return malla;
    };
    const raiz = new THREE.Group(); raiz.rotation.order = "YXZ";
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.7).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: texturaHalo(), color: "#000000", transparent: true, opacity: 0.5, depthWrite: false }));
    sombra.position.y = 0.03; raiz.add(sombra);
    const cuerpo = new THREE.Group(); cuerpo.position.y = 0.42; raiz.add(cuerpo);
    // tórax, cabeza (delante, +z) y abdomen (detrás)
    caja([-0.24, -0.16, -0.22, 0.24, 0.16, 0.2], cuerpo);
    const cabeza = new THREE.Group(); cabeza.position.set(0, 0.02, 0.2); cuerpo.add(cabeza);
    caja([-0.25, -0.2, 0, 0.25, 0.22, 0.42], cabeza);
    const abdomen = new THREE.Group(); abdomen.position.set(0, 0.06, -0.22); cuerpo.add(abdomen);
    caja([-0.38, -0.26, -0.82, 0.38, 0.3, 0], abdomen, lomo);
    // ocho ojos rojos: dos grandes y seis pequeños
    const halos: THREE.Sprite[] = [];
    const ojos: Caja[] = [
      [-0.17, 0.02, 0.42, -0.06, 0.12, 0.435], [0.06, 0.02, 0.42, 0.17, 0.12, 0.435],
      [-0.21, 0.15, 0.42, -0.15, 0.2, 0.435], [0.15, 0.15, 0.42, 0.21, 0.2, 0.435],
      [-0.1, 0.15, 0.42, -0.04, 0.2, 0.435], [0.04, 0.15, 0.42, 0.1, 0.2, 0.435],
      [-0.22, -0.07, 0.42, -0.17, -0.02, 0.435], [0.17, -0.07, 0.42, 0.22, -0.02, 0.435],
    ];
    for (const o of ojos) caja(o, cabeza, null, "#FF2A2A", true);
    for (const s of [-1, 1]) {
      const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: "#FF3B30", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      h.position.set(s * 0.11, 0.08, 0.5); cabeza.add(h); halos.push(h);
    }
    // patas: cuatro por lado. Cada una sale del tórax hacia fuera y baja (dos tramos: muslo y pata)
    const patas: { g: THREE.Group; rodilla: THREE.Group; lado: number; abre: number; i: number }[] = [];
    [0.16, 0.05, -0.06, -0.17].forEach((z, i) => {
      for (const lado of [-1, 1]) {
        const g = new THREE.Group(); g.rotation.order = "YZX"; g.position.set(lado * 0.22, 0, z); cuerpo.add(g);
        const largo1 = 0.5, largo2 = 0.62;
        caja(lado > 0 ? [0, -0.045, -0.045, largo1, 0.045, 0.045] : [-largo1, -0.045, -0.045, 0, 0.045, 0.045], g);
        const rodilla = new THREE.Group(); rodilla.position.set(lado * largo1, 0, 0); g.add(rodilla);
        caja(lado > 0 ? [0, -0.04, -0.04, largo2, 0.04, 0.04] : [-largo2, -0.04, -0.04, 0, 0.04, 0.04], rodilla);
        patas.push({ g, rodilla, lado, abre: [0.75, 0.25, -0.25, -0.75][i], i });
      }
    });
    return { raiz, cuerpo, cabeza, abdomen, patas, piezas, halos, sombra };
  }, []);

  useLayoutEffect(() => {
    const { raiz, cuerpo, abdomen, patas, piezas, halos, sombra } = m;
    const ap = e.aparece ?? 1, anda = e.anda ?? 0, paso = e.paso ?? 0, lucha = e.forcejea ?? 0, ojos = e.ojos ?? 1;
    raiz.visible = ap > 0.01;
    raiz.position.set(e.pos[0], e.pos[1], e.pos[2]);
    raiz.rotation.set(e.cabeceo ?? 0, e.giro, 0);
    raiz.scale.setScalar(e.escala ?? 1);
    cuerpo.position.y = 0.42 + 0.025 * anda * Math.abs(Math.sin(paso * 2)) + 0.03 * lucha * Math.sin(f * 1.7);
    abdomen.rotation.x = 0.05 * Math.sin(f * 0.15) + 0.08 * lucha * Math.sin(f * 1.3);
    for (const p of patas) {
      // las patas se mueven en dos grupos alternos (como las arañas de verdad)
      const fase = paso + (p.i % 2 === 0 ? 0 : Math.PI) + (p.lado > 0 ? Math.PI : 0);
      const agita = lucha * Math.sin(f * 1.9 + p.i * 1.3 + p.lado);
      const yaw = p.abre + 0.32 * anda * Math.sin(fase) + 0.35 * agita;
      const levanta = 0.2 * anda * Math.max(0, Math.cos(fase)) + 0.3 * lucha * Math.max(0, Math.sin(f * 1.5 + p.i));
      const zr = 0.25 + levanta;
      p.g.rotation.set(0, p.lado > 0 ? -yaw : yaw, p.lado > 0 ? zr : -zr);
      p.rodilla.rotation.set(0, 0, p.lado > 0 ? -1.25 : 1.25);
    }
    for (const pz of piezas) {
      const x = pz.malla.material as THREE.MeshBasicMaterial;
      if (pz.brilla) x.color.copy(pz.base).multiplyScalar(0.7 + 0.6 * ojos);
      else x.color.copy(pz.base).multiply(luz).multiplyScalar(1.2);
      x.opacity = Math.min(1, ap * 1.5);
    }
    for (const h of halos) {
      (h.material as THREE.SpriteMaterial).opacity = Math.min(1, ap * 1.5) * 0.55 * ojos;
      h.scale.setScalar(0.32);
    }
    // en la pared no hay sombra en el suelo
    sombra.visible = Math.abs(e.cabeceo ?? 0) < 0.3;
    (sombra.material as THREE.MeshBasicMaterial).opacity = 0.45 * ap;
  });
  return <primitive object={m.raiz} />;
};
