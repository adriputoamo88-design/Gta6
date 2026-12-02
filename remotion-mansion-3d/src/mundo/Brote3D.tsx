// «Brote», el personaje original del canal, hecho de bloques: cabeza cúbica con un brote verde,
// chaqueta ámbar y bufanda cian. Mueve la boca con la voz y parpadea.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { geoCajas, type Caja } from "./bloques";
import { pintaCara, textura, texturaHalo } from "./texturas";
import type { EstadoBrote } from "./tipos";

const C = {
  piel: "#FFD6AE", chaqueta: "#FFB703", chaquetaS: "#D9930A", pantalon: "#3A4A7A", bota: "#2B2433",
  cinturon: "#8A5530", bufanda: "#2EC4F1", bufandaS: "#1E8FB5", hoja: "#62C460", tallo: "#3F9C46",
};

type Pieza = { malla: THREE.Mesh; base: THREE.Color[] };
const mat = (hex: string, map?: THREE.Texture) => new THREE.MeshBasicMaterial(map ? { color: hex, vertexColors: true, map } : { color: hex, vertexColors: true });

export const Brote3D: React.FC<{ e: EstadoBrote; f: number; voz: number; tinte: THREE.Color; noche: number }> = ({ e, f, voz, tinte, noche }) => {
  const m = useMemo(() => {
    const piezas: Pieza[] = [];
    const caja = (c: Caja, hex: string, padre: THREE.Object3D) => {
      const material = mat(hex);
      const malla = new THREE.Mesh(geoCajas([c]), material);
      padre.add(malla);
      piezas.push({ malla, base: [new THREE.Color(hex)] });
      return malla;
    };
    const raiz = new THREE.Group();
    const cuerpo = new THREE.Group();
    raiz.add(cuerpo);
    // sombra
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: texturaHalo(), color: "#000000", transparent: true, opacity: 0.4, depthWrite: false }));
    sombra.position.y = 0.03;
    raiz.add(sombra);
    // piernas
    const piernas = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.13, 0.7, 0); cuerpo.add(g);
      caja([-0.12, -0.56, -0.13, 0.12, 0, 0.13], C.pantalon, g);
      caja([-0.13, -0.7, -0.15, 0.13, -0.56, 0.15], C.bota, g);
      return g;
    });
    // torso
    caja([-0.27, 0.7, -0.16, 0.27, 1.36, 0.16], C.chaqueta, cuerpo);
    caja([-0.28, 0.7, -0.17, 0.28, 0.78, 0.17], C.cinturon, cuerpo);
    caja([-0.03, 0.78, 0.16, 0.03, 1.3, 0.175], C.chaquetaS, cuerpo);
    caja([-0.3, 1.32, -0.2, 0.3, 1.45, 0.2], C.bufanda, cuerpo);
    caja([0.06, 0.98, 0.16, 0.18, 1.34, 0.22], C.bufandaS, cuerpo);
    // brazos (pivote en el hombro). Índice 0 = brazo derecho del personaje (lado −x), 1 = izquierdo (+x)
    const brazos = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.38, 1.32, 0); cuerpo.add(g);
      caja([-0.11, -0.54, -0.12, 0.11, 0.04, 0.12], C.chaqueta, g);
      caja([-0.12, -0.56, -0.13, 0.12, -0.48, 0.13], C.chaquetaS, g);
      caja([-0.095, -0.68, -0.1, 0.095, -0.54, 0.1], C.piel, g);
      return g;
    });
    const pulgar = caja([-0.04, -0.74, 0.06, 0.04, -0.6, 0.15], C.piel, brazos[0]);
    pulgar.rotation.x = 0;
    // farol en la mano izquierda
    const farol = new THREE.Group(); farol.position.set(0, -0.8, 0.05); brazos[1].add(farol);
    const farolMalla = new THREE.Mesh(geoCajas([[-0.14, -0.2, -0.14, 0.14, 0.14, 0.14]], 3, true), new THREE.MeshBasicMaterial({ map: textura("farol"), vertexColors: true }));
    farol.add(farolMalla);
    caja([-0.03, 0.14, -0.03, 0.03, 0.24, 0.03], "#2B2F3A", farol);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: "#FFC861", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    halo.scale.set(3.2, 3.2, 1);
    farol.add(halo);
    // cabeza (cara en +z)
    const cabeza = new THREE.Group(); cabeza.position.set(0, 1.44, 0); cuerpo.add(cabeza);
    const caras = {
      normal: textura("caraNormal", pintaCara("cerrada", false)),
      habla: textura("caraHabla", pintaCara("abierta", false)),
      parpado: textura("caraParpado", pintaCara("cerrada", true)),
    };
    const piel = mat(C.piel), frente = mat("#ffffff", caras.normal);
    const cabezaMalla = new THREE.Mesh(geoCajas([[-0.3, 0, -0.3, 0.3, 0.6, 0.3]], 6, true), [piel, piel, piel, piel, frente, piel]);
    cabeza.add(cabezaMalla);
    piezas.push({ malla: cabezaMalla, base: [new THREE.Color(C.piel)] });
    caja([-0.035, 0.6, -0.035, 0.035, 0.8, 0.035], C.tallo, cabeza);
    const hojaI = caja([0, -0.03, -0.07, 0.2, 0.03, 0.07], C.hoja, cabeza); hojaI.position.set(0.02, 0.78, 0); hojaI.rotation.z = 0.45;
    const hojaD = caja([-0.2, -0.03, -0.07, 0, 0.03, 0.07], C.hoja, cabeza); hojaD.position.set(-0.02, 0.74, 0); hojaD.rotation.z = -0.35;
    return { raiz, cuerpo, piernas, brazos, cabeza, piezas, frente, caras, farol, farolMalla, halo, pulgar, sombra };
  }, []);

  useLayoutEffect(() => {
    const { raiz, cuerpo, piernas, brazos, cabeza, piezas, frente, caras, farol, farolMalla, halo, pulgar } = m;
    const p = e.pose;
    raiz.position.set(e.pos[0], e.pos[1], e.pos[2]);
    raiz.rotation.set(0, e.giro, 0);
    cuerpo.position.y = p.salto ?? 0;
    cuerpo.rotation.x = p.inclina ?? 0;
    const [dAx, dAz] = p.brazoD ?? [0, 0.08];
    const [iAx, iAz] = p.brazoI ?? [0, 0.08];
    brazos[0].rotation.set(-dAx, 0, -dAz);
    brazos[1].rotation.set(-iAx, 0, iAz);
    piernas[0].rotation.x = -(p.piernaD ?? 0);
    piernas[1].rotation.x = -(p.piernaI ?? 0);
    const [ct, cg] = p.cabeza ?? [0, 0];
    cabeza.rotation.set(-ct, cg, 0);
    // cara: parpadeo y boca
    const parpadea = f % 97 < 4;
    const habla = !e.calla && voz > 0.3;
    frente.map = parpadea ? caras.parpado : habla ? caras.habla : caras.normal;
    pulgar.visible = !!e.pulgar;
    farol.visible = !!e.farol;
    // el farol queda colgando en vertical aunque se mueva el brazo
    farol.rotation.set(iAx, 0, -iAz);
    // color: luz ambiente y, de noche, la luz cálida del farol
    const luzFarol = e.farol ? Math.min(1, noche * 1.2) : 0;
    const t = tinte.clone().lerp(new THREE.Color(1.0, 0.72, 0.45), 0.62 * luzFarol);
    for (const pz of piezas) {
      const mm = pz.malla.material;
      if (Array.isArray(mm)) for (const x of mm) (x as THREE.MeshBasicMaterial).color.copy(x === frente ? new THREE.Color(1, 1, 1) : pz.base[0]).multiply(t);
      else (mm as THREE.MeshBasicMaterial).color.copy(pz.base[0]).multiply(t);
    }
    (farolMalla.material as THREE.MeshBasicMaterial).color.setRGB(1 + 0.5 * luzFarol, 1 + 0.2 * luzFarol, 1);
    (halo.material as THREE.SpriteMaterial).opacity = 0.25 + 0.65 * luzFarol;
  });
  return <primitive object={m.raiz} />;
};
