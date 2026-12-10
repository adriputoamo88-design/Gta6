// El gato de Pico, hecho de bloques con colores y texturas propias: naranja atigrado, con el pecho y las patas blancas
// y ojos amarillos. Puede estar sentado, tumbado (acurrucado), andando o erizado (bufando, con el lomo arqueado).
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { geoCajas, type Caja } from "./bloques";
import { pintaCaraGato, textura, texturaHalo } from "./texturas";
import type { EstadoGato } from "./tipos";

type Pieza = { malla: THREE.Mesh };

export const Gato3D: React.FC<{ e: EstadoGato; luz: THREE.Color }> = ({ e, luz }) => {
  const m = useMemo(() => {
    const piezas: Pieza[] = [];
    const piel = textura("gatoPiel"), blanco = textura("gatoBlanco");
    const mat = (t: THREE.Texture) => new THREE.MeshBasicMaterial({ map: t, vertexColors: true, color: "#ffffff", transparent: true });
    const caja = (c: Caja, padre: THREE.Object3D, t: THREE.Texture = piel) => {
      const malla = new THREE.Mesh(geoCajas([c], 3, true), mat(t));
      padre.add(malla); piezas.push({ malla });
      return malla;
    };
    const raiz = new THREE.Group();
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: texturaHalo(), color: "#000000", transparent: true, opacity: 0.4, depthWrite: false }));
    sombra.position.y = 0.02; raiz.add(sombra);
    // el cuerpo gira desde las patas traseras (para sentarse) y puede arquearse (erizado)
    const cadera = new THREE.Group(); cadera.position.set(0, 0.22, -0.26); raiz.add(cadera);
    const cuerpo = new THREE.Group(); cuerpo.position.set(0, 0, 0.26); cadera.add(cuerpo);
    caja([-0.15, -0.02, -0.3, 0.15, 0.24, 0.28], cuerpo);
    caja([-0.12, 0.0, 0.2, 0.12, 0.2, 0.3], cuerpo, blanco); // pecho
    // patas (delante con pivote en el pecho, detrás en la cadera)
    const patas = [[-0.09, 0.2], [0.09, 0.2], [-0.09, -0.24], [0.09, -0.24]].map(([x, z], i) => {
      const g = new THREE.Group(); g.position.set(x, 0.02, z); (i < 2 ? cuerpo : cuerpo).add(g);
      caja([-0.045, -0.24, -0.045, 0.045, 0, 0.045], g);
      caja([-0.05, -0.24, -0.05, 0.05, -0.18, 0.06], g, blanco);
      return g;
    });
    // cabeza con orejas y cara
    const cabeza = new THREE.Group(); cabeza.position.set(0, 0.24, 0.3); cuerpo.add(cabeza);
    const caras = {
      normal: textura("gatoCara", pintaCaraGato(false, false)),
      boca: textura("gatoCaraBoca", pintaCaraGato(true, false)),
      dormido: textura("gatoCaraDormido", pintaCaraGato(false, true)),
    };
    const frente = new THREE.MeshBasicMaterial({ map: caras.normal, vertexColors: true, color: "#ffffff", transparent: true });
    const pielM = mat(piel);
    const cabezaMalla = new THREE.Mesh(geoCajas([[-0.17, -0.1, -0.12, 0.17, 0.2, 0.16]], 6, true), [pielM, pielM, pielM, pielM, frente, pielM]);
    cabeza.add(cabezaMalla); piezas.push({ malla: cabezaMalla });
    const orejas = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.1, 0.2, 0.0); cabeza.add(g);
      caja([-0.05, 0, -0.03, 0.05, 0.09, 0.04], g);
      return g;
    });
    // cola en dos piezas
    const cola1 = new THREE.Group(); cola1.position.set(0, 0.18, -0.3); cuerpo.add(cola1);
    caja([-0.035, -0.035, -0.3, 0.035, 0.035, 0], cola1);
    const cola2 = new THREE.Group(); cola2.position.set(0, 0, -0.3); cola1.add(cola2);
    caja([-0.035, -0.035, -0.26, 0.035, 0.035, 0], cola2);
    caja([-0.04, -0.04, -0.3, 0.04, 0.04, -0.22], cola2, blanco);
    return { raiz, cadera, cuerpo, patas, cabeza, orejas, cola1, cola2, piezas, frente, caras, sombra };
  }, []);

  useLayoutEffect(() => {
    const { raiz, cadera, cuerpo, patas, cabeza, orejas, cola1, cola2, piezas, frente, caras, sombra } = m;
    const t = e.t, ap = e.aparece ?? 1;
    raiz.visible = ap > 0.01;
    raiz.position.set(e.pos[0], e.pos[1], e.pos[2]);
    raiz.rotation.set(0, e.giro, 0);
    const s = Math.min(1, ap) * (1 + 0.25 * Math.sin(Math.PI * Math.min(1, ap)));
    raiz.scale.setScalar(s);
    // valores por defecto: de pie
    cadera.rotation.x = 0; cadera.position.y = 0.22; cuerpo.position.y = 0;
    cabeza.rotation.set(0, 0, 0);
    for (const p of patas) { p.rotation.x = 0; p.scale.y = 1; }
    cola1.rotation.set(0.9, 0, 0); cola2.rotation.set(0.4, 0, 0);
    for (const o of orejas) o.rotation.set(0, 0, 0);
    let cara: keyof typeof caras = (e.boca ?? 0) > 0.4 ? "boca" : "normal";
    if (t % 97 < 4) cara = "dormido";
    switch (e.pose) {
      case "sentado": {
        // el cuerpo se inclina desde la cadera; las patas de delante quedan verticales y las de detrás, dobladas hacia delante
        const k = 0.55;
        cadera.rotation.x = -k; cadera.position.y = 0.0;
        patas[0].rotation.x = k; patas[1].rotation.x = k;
        patas[2].rotation.x = k - Math.PI / 2; patas[3].rotation.x = k - Math.PI / 2;
        cabeza.rotation.set(k - 0.05 + 0.08 * Math.sin(t / 40), 0.25 * Math.sin(t / 55), 0);
        cola1.rotation.set(1.9, 0.5 * Math.sin(t / 12), 0); cola2.rotation.set(0.3, 0.4 * Math.sin(t / 12 - 1), 0);
        break;
      }
      case "tumbado": {
        // acurrucado: las patas, recogidas debajo del cuerpo
        cadera.position.y = 0.04;
        patas[0].rotation.x = 1.5; patas[1].rotation.x = 1.5;
        patas[2].rotation.x = -1.5; patas[3].rotation.x = -1.5;
        cabeza.rotation.set(0.35, 0.4, 0.1);
        cola1.rotation.set(1.5, 1.3, 0); cola2.rotation.set(0, 1.4, 0);
        cara = "dormido";
        break;
      }
      case "andar": {
        const w = Math.sin(t * 0.5);
        patas[0].rotation.x = 0.6 * w; patas[3].rotation.x = 0.6 * w;
        patas[1].rotation.x = -0.6 * w; patas[2].rotation.x = -0.6 * w;
        cuerpo.position.y = 0.02 * Math.abs(Math.cos(t * 0.5));
        cola1.rotation.set(0.7, 0.3 * Math.sin(t / 6), 0);
        break;
      }
      case "erizado": {
        // lomo arqueado, cola arriba, orejas atrás y un temblor
        cuerpo.position.y = 0.08 + 0.01 * Math.sin(t * 2.3);
        for (const p of patas) { p.rotation.x = 0; p.scale.y = (0.24 + 0.08) / 0.24; }
        cabeza.rotation.set(-0.15, 0.06 * Math.sin(t * 1.9), 0);
        cola1.rotation.set(2.2, 0.08 * Math.sin(t * 2.1), 0); cola2.rotation.set(0.2, 0, 0);
        for (const o of orejas) o.rotation.set(-0.6, 0, 0);
        break;
      }
    }
    frente.map = caras[cara];
    for (const pz of piezas) {
      const mm = pz.malla.material as THREE.MeshBasicMaterial | THREE.MeshBasicMaterial[];
      for (const x of Array.isArray(mm) ? mm : [mm]) { x.color.copy(luz).multiplyScalar(1.1); x.opacity = Math.min(1, ap * 1.5); }
    }
    (sombra.material as THREE.MeshBasicMaterial).opacity = 0.4 * Math.min(1, ap);
  });
  return <primitive object={m.raiz} />;
};
