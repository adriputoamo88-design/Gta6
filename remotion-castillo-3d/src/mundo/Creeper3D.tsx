// El creeper de esta historia, hecho de bloques con colores y texturas propias (no usa recursos del juego):
// cuerpo alto y estrecho sobre cuatro patas cortas, piel verde a manchas y cara oscura.
// Al encenderse se hincha a golpes y parpadea en blanco, cada vez más deprisa.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { geoCajas, type Caja } from "./bloques";
import { hexRGBA, ruido, textura, texturaHalo, type RGBA } from "./texturas";
import type { EstadoCreeper } from "./tipos";

const VERDES = ["#4FA83E", "#5DBB4A", "#3E8F33", "#6CC957", "#47A03A", "#8AD873"];
const pielCreeper = (x: number, y: number): RGBA => {
  const r = 0.55 * ruido(Math.floor(x / 2), Math.floor(y / 2), 160) + 0.45 * ruido(x, y, 161);
  if (ruido(x, y, 162) > 0.9) return hexRGBA("#2F6E28");
  return hexRGBA(VERDES[Math.min(VERDES.length - 1, Math.floor(r * VERDES.length))]);
};
const caraCreeper = (x: number, y: number): RGBA => {
  const oscuro = hexRGBA("#132112");
  // ojos cuadrados
  if (y >= 4 && y <= 7 && ((x >= 2 && x <= 5) || (x >= 10 && x <= 13))) return y === 4 && (x === 3 || x === 11) ? hexRGBA("#24402A") : oscuro;
  // boca: un bloque central que baja y se abre en dos «colmillos»
  if (y >= 8 && y <= 10 && x >= 6 && x <= 9) return oscuro;
  if (y >= 11 && y <= 13 && ((x >= 4 && x <= 6) || (x >= 9 && x <= 11))) return oscuro;
  if (y === 11 && x >= 6 && x <= 9) return oscuro;
  return pielCreeper(x, y);
};

type Pieza = { malla: THREE.Mesh; base: THREE.Color };

export const Creeper3D: React.FC<{ e: EstadoCreeper; f: number; luz: THREE.Color }> = ({ e, f, luz }) => {
  const m = useMemo(() => {
    const piezas: Pieza[] = [];
    const piel = textura("creeperPiel", pielCreeper), cara = textura("creeperCara", caraCreeper);
    const caja = (c: Caja, padre: THREE.Object3D, mapas: THREE.Texture | THREE.Texture[] = piel) => {
      const lista = Array.isArray(mapas) ? mapas : [mapas];
      const mats = (lista.length === 1 ? [lista[0], lista[0], lista[0]] : lista).map((t) => new THREE.MeshBasicMaterial({ map: t, vertexColors: true, transparent: true }));
      const malla = new THREE.Mesh(geoCajas([c], lista.length === 6 ? 6 : 3, true), mats);
      padre.add(malla);
      piezas.push({ malla, base: new THREE.Color("#ffffff") });
      return malla;
    };
    const raiz = new THREE.Group();
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: texturaHalo(), color: "#000000", transparent: true, opacity: 0.5, depthWrite: false }));
    sombra.position.y = 0.03; raiz.add(sombra);
    const cuerpo = new THREE.Group(); raiz.add(cuerpo);
    // patas: dos delante y dos detrás (pivote arriba)
    const patas = [[-0.13, 0.19], [0.13, 0.19], [-0.13, -0.19], [0.13, -0.19]].map(([x, z]) => {
      const g = new THREE.Group(); g.position.set(x, 0.38, z); cuerpo.add(g);
      caja([-0.13, -0.38, -0.13, 0.13, 0, 0.13], g);
      return g;
    });
    const torso = new THREE.Group(); torso.position.set(0, 0.38, 0); cuerpo.add(torso);
    caja([-0.25, 0, -0.14, 0.25, 0.78, 0.14], torso);
    const cabeza = new THREE.Group(); cabeza.position.set(0, 0.78, 0); torso.add(cabeza);
    // cara en la cara +z (orden de caras en modo 6: +x, −x, +y, −y, +z, −z)
    caja([-0.26, 0, -0.26, 0.26, 0.52, 0.26], cabeza, [piel, piel, piel, piel, cara, piel]);
    return { raiz, cuerpo, patas, torso, cabeza, piezas, sombra };
  }, []);

  useLayoutEffect(() => {
    const { raiz, patas, torso, piezas, sombra } = m;
    const ap = e.aparece ?? 1, h = e.hincha ?? 0, anda = e.anda ?? 0, paso = e.paso ?? 0;
    raiz.visible = ap > 0.01;
    raiz.position.set(e.pos[0], e.pos[1], e.pos[2]);
    raiz.rotation.set(0, e.giro, 0);
    // se hincha a golpes (cada vez más rápido)
    const latido = h > 0 ? 0.5 + 0.5 * Math.sin(f * (0.5 + 1.6 * h)) : 0;
    const s = (e.escala ?? 1) * (1 + 0.16 * h + 0.06 * h * latido);
    raiz.scale.set(s, s * (1 + 0.04 * h), s);
    const a = Math.sin(paso) * 0.55 * anda;
    patas[0].rotation.x = a; patas[3].rotation.x = a;
    patas[1].rotation.x = -a; patas[2].rotation.x = -a;
    torso.rotation.z = 0.03 * anda * Math.sin(paso * 2);
    const blanco = new THREE.Color(1.6, 1.6, 1.6);
    for (const pz of piezas) {
      const mats = pz.malla.material as THREE.MeshBasicMaterial[];
      for (const x of mats) {
        x.color.copy(pz.base).multiply(luz).multiplyScalar(1.05);
        if (h > 0) x.color.lerp(blanco, h * latido * 0.85);
        x.opacity = Math.min(1, ap * 1.5);
      }
    }
    (sombra.material as THREE.MeshBasicMaterial).opacity = 0.5 * ap;
  });
  return <primitive object={m.raiz} />;
};
