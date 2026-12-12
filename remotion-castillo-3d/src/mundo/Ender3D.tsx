// El enderman de esta historia, hecho de bloques con colores y texturas propias: casi tres bloques de alto,
// piernas y brazos larguísimos, piel casi negra y ojos morados que brillan en la oscuridad.
// Cuando se enfada tiembla y la cabeza se abre (la boca); al teletransportarse se estira y desaparece en un destello.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { geoCajas, type Caja } from "./bloques";
import { textura, texturaHalo } from "./texturas";
import type { EstadoEnder } from "./tipos";

export const COLORES_ENDER = {
  piel: "#ffffff", boca: "#3A0F4A", bocaLuz: "#B04DFF", ojo: "#D16BFF", ojoCentro: "#FFE2FF", halo: "#C060FF",
};
const C = COLORES_ENDER;
type Pieza = { malla: THREE.Mesh; base: THREE.Color; brilla?: "ojo" | "boca" };

/** Alto de cada parte (en bloques). Total: 2,9. */
export const ENDER = { pierna: 1.62, torso: 0.74, cabeza: 0.54 };

export const Ender3D: React.FC<{ e: EstadoEnder; f: number; luz: THREE.Color }> = ({ e, f, luz }) => {
  const m = useMemo(() => {
    const piezas: Pieza[] = [];
    const piel = textura("enderPiel");
    const caja = (c: Caja, hex: string, padre: THREE.Object3D, brilla?: Pieza["brilla"], conTextura = true) => {
      const malla = new THREE.Mesh(geoCajas([c], 3, true), new THREE.MeshBasicMaterial({ color: hex, vertexColors: !brilla, map: conTextura && !brilla ? piel : null, transparent: true }));
      padre.add(malla);
      piezas.push({ malla, base: new THREE.Color(hex), brilla });
      return malla;
    };
    const raiz = new THREE.Group();
    const cuerpo = new THREE.Group(); raiz.add(cuerpo);
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: texturaHalo(), color: "#000000", transparent: true, opacity: 0.5, depthWrite: false }));
    sombra.position.y = 0.03; raiz.add(sombra);
    const { pierna: P, torso: T, cabeza: H } = ENDER;
    // piernas larguísimas (pivote en la cadera)
    const piernas = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.1, P, 0); cuerpo.add(g);
      caja([-0.07, -P, -0.07, 0.07, 0, 0.07], C.piel, g);
      return g;
    });
    // torso (pivote en la cadera, para inclinarse)
    const torso = new THREE.Group(); torso.position.set(0, P, 0); cuerpo.add(torso);
    caja([-0.25, 0, -0.13, 0.25, T, 0.13], C.piel, torso);
    // brazos larguísimos (pivote en el hombro). 0 = derecho (−x), 1 = izquierdo (+x)
    const brazos = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.32, T - 0.05, 0); torso.add(g);
      caja([-0.065, -1.62, -0.065, 0.065, 0.05, 0.065], C.piel, g);
      return g;
    });
    // cabeza: mandíbula abajo y cráneo arriba (con los ojos). Al abrir la boca el cráneo sube.
    const cabeza = new THREE.Group(); cabeza.position.set(0, T, 0); torso.add(cabeza);
    const J = 0.16;
    caja([-0.27, 0, -0.27, 0.27, J, 0.27], C.piel, cabeza);
    const interior = caja([-0.22, J - 0.02, -0.22, 0.22, J + 0.16, 0.22], C.boca, cabeza, "boca");
    const craneo = new THREE.Group(); craneo.position.set(0, J, 0); cabeza.add(craneo);
    caja([-0.27, 0, -0.27, 0.27, H - J, 0.27], C.piel, craneo);
    // ojos: dos rayas moradas con el centro claro
    const halos: THREE.Sprite[] = [];
    for (const s of [-1, 1]) {
      caja([s > 0 ? 0.04 : -0.24, 0.07, 0.27, s > 0 ? 0.24 : -0.04, 0.14, 0.282], C.ojo, craneo, "ojo", false);
      caja([s > 0 ? 0.1 : -0.18, 0.085, 0.281, s > 0 ? 0.18 : -0.1, 0.125, 0.286], C.ojoCentro, craneo, "ojo", false);
      const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: C.halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      h.position.set(s * 0.14, 0.105, 0.34); craneo.add(h); halos.push(h);
    }
    // el bloque que lleva en brazos, delante de la cintura
    const geoB = geoCajas([[-0.27, -0.27, -0.27, 0.27, 0.27, 0.27]], 3, true);
    const matB = (t: [string, string, string]) => t.map((n) => new THREE.MeshBasicMaterial({ map: textura(n), vertexColors: true }));
    const bloques = {
      hierba: new THREE.Mesh(geoB, matB(["hierbaTop", "tierra", "hierbaLado"])),
      tierra: new THREE.Mesh(geoB, matB(["tierra", "tierra", "tierra"])),
    };
    for (const b of Object.values(bloques)) { b.position.set(0, -0.42, 0.62); torso.add(b); }
    return { raiz, cuerpo, piernas, torso, brazos, cabeza, craneo, interior, piezas, halos, sombra, bloques };
  }, []);

  useLayoutEffect(() => {
    const { raiz, cuerpo, piernas, torso, brazos, cabeza, craneo, interior, piezas, halos, sombra, bloques } = m;
    const p = e.pose;
    const ap = e.aparece ?? 1, ira = e.ira ?? 0, tiembla = e.tiembla ?? 0, dano = e.dano ?? 0, ojos = e.ojos ?? 1;
    raiz.visible = ap > 0.01;
    // temblor: pequeños saltos nerviosos en cada fotograma
    const jx = tiembla * 0.05 * Math.sin(f * 7.3), jz = tiembla * 0.05 * Math.cos(f * 9.1);
    raiz.position.set(e.pos[0] + jx, e.pos[1], e.pos[2] + jz);
    raiz.rotation.set(0, e.giro + tiembla * 0.05 * Math.sin(f * 5.7), 0);
    // al teletransportarse se estrecha y se estira
    raiz.scale.set(0.15 + 0.85 * ap, 1 + 0.5 * (1 - ap), 0.15 + 0.85 * ap);
    cuerpo.position.y = p.salto ?? 0;
    torso.rotation.x = p.inclina ?? 0;
    const [dAx, dAz] = p.brazoD ?? [0, 0.04];
    const [iAx, iAz] = p.brazoI ?? [0, 0.04];
    brazos[0].rotation.set(-dAx, 0, -dAz);
    brazos[1].rotation.set(-iAx, 0, iAz);
    piernas[0].rotation.x = -(p.piernaD ?? 0);
    piernas[1].rotation.x = -(p.piernaI ?? 0);
    const [ct, cg] = p.cabeza ?? [0, 0];
    cabeza.rotation.set(-ct, cg, 0);
    craneo.position.y = 0.16 + 0.15 * ira;
    interior.visible = ira > 0.02;
    const blanco = new THREE.Color(1.4, 0.9, 1.8);
    const rojo = new THREE.Color(1.3, 0.12, 0.12);
    for (const pz of piezas) {
      const x = pz.malla.material as THREE.MeshBasicMaterial;
      if (pz.brilla === "ojo") x.color.copy(pz.base).multiplyScalar(0.75 + 0.45 * ojos + 0.3 * ira);
      else if (pz.brilla === "boca") x.color.copy(pz.base).lerp(new THREE.Color(C.bocaLuz), 0.35 + 0.25 * Math.sin(f * 0.6));
      else {
        // la piel apenas recibe luz: es casi negra, pero se separa del fondo con un poco de morado
        x.color.copy(pz.base).multiply(luz).multiplyScalar(1.25);
        x.color.r = Math.max(x.color.r, 0.2); x.color.g = Math.max(x.color.g, 0.17); x.color.b = Math.max(x.color.b, 0.26);
      }
      if (dano > 0) x.color.lerp(rojo, Math.min(1, dano));
      if (ap < 1) x.color.lerp(blanco, (1 - ap) * 0.9);
      x.opacity = Math.min(1, ap * 1.6);
    }
    for (const h of halos) {
      const sm = h.material as THREE.SpriteMaterial;
      sm.opacity = Math.min(1, ap * 1.5) * Math.min(0.85, 0.2 + 0.22 * ojos + 0.2 * ira) * (1 - 0.6 * dano);
      h.scale.setScalar(0.26 + 0.1 * ojos + 0.1 * ira);
    }
    (sombra.material as THREE.MeshBasicMaterial).opacity = 0.5 * ap;
    for (const [n, b] of Object.entries(bloques)) {
      b.visible = e.bloque === n && ap > 0.05;
      for (const x of b.material as THREE.MeshBasicMaterial[]) x.color.copy(luz).multiplyScalar(1.05);
    }
  });
  return <primitive object={m.raiz} />;
};
