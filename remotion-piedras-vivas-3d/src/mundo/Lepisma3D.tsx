// La lepisma de esta historia, hecha de bloques con colores propios (no usa recursos del juego).
// Un bicho pequeño y gris de seis segmentos que se estrechan hacia la cola, con placas más claras en el lomo,
// dos pinchos en la espalda, dos antenas que tiemblan, seis patitas y dos «colas» finas. Sus ojos pueden encenderse
// en violeta (cuando despierta dentro de la pared). Al correr, el cuerpo se ondula como una serpiente.
// Mide 0,85 de largo (Pico mide 2,1 de alto). La cabeza mira hacia +z.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { geoCajas, type Caja } from "./bloques";
import { texturaHalo } from "./texturas";
import type { EstadoLepisma } from "./tipos";

export const COLORES_LEPISMA = {
  cuerpo: "#8F98A8", placa: "#B9C1CE", oscuro: "#5E6675", vientre: "#4A515E", pata: "#3B414C", antena: "#6F7888",
  ojo: "#1A1626", ojoLuz: "#D2BFFF",
};
const C = COLORES_LEPISMA;

/** Segmentos de la cabeza a la cola: [largo, ancho, alto]. */
const SEGMENTOS: [number, number, number][] = [
  [0.15, 0.2, 0.15], [0.16, 0.28, 0.2], [0.18, 0.34, 0.25], [0.16, 0.3, 0.21], [0.13, 0.22, 0.16], [0.1, 0.13, 0.11],
];
const LARGO = SEGMENTOS.reduce((a, s) => a + s[0], 0);

type Pieza = { malla: THREE.Mesh; base: THREE.Color; ojo?: boolean };
const mat = (hex: string) => new THREE.MeshBasicMaterial({ color: hex, vertexColors: true, transparent: true });

export const Lepisma3D: React.FC<{ e: EstadoLepisma; f: number; luz: THREE.Color }> = ({ e, f, luz }) => {
  const m = useMemo(() => {
    const piezas: Pieza[] = [];
    const caja = (c: Caja, hex: string, padre: THREE.Object3D, ojo = false) => {
      const malla = new THREE.Mesh(geoCajas([c]), mat(hex));
      padre.add(malla);
      piezas.push({ malla, base: new THREE.Color(hex), ojo });
      return malla;
    };
    const raiz = new THREE.Group();
    raiz.rotation.order = "YXZ";
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 1.0).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: texturaHalo(), color: "#000000", transparent: true, opacity: 0.5, depthWrite: false }));
    sombra.position.y = 0.02;
    raiz.add(sombra);
    const cuerpo = new THREE.Group(); raiz.add(cuerpo);
    // cada segmento es un grupo con el pivote en su centro (se colocan a lo largo de una curva cada fotograma)
    const segs = SEGMENTOS.map(([l, w, h], i) => {
      const g = new THREE.Group(); cuerpo.add(g);
      caja([-w / 2, 0.04, -l / 2, w / 2, 0.04 + h, l / 2], C.cuerpo, g);
      // placa clara en el lomo y una línea oscura detrás (las juntas)
      caja([-w / 2 + 0.03, 0.04 + h, -l / 2 + 0.02, w / 2 - 0.03, 0.04 + h + 0.025, l / 2 - 0.01], C.placa, g);
      caja([-w / 2 - 0.005, 0.05, -l / 2 - 0.005, w / 2 + 0.005, 0.04 + h - 0.02, -l / 2 + 0.025], C.oscuro, g);
      caja([-w / 2 + 0.02, 0.02, -l / 2 + 0.02, w / 2 - 0.02, 0.05, l / 2 - 0.02], C.vientre, g);
      return g;
    });
    // pinchos en la espalda (segmento central) y antenas y ojos en la cabeza
    for (const s of [-1, 1]) caja([s * 0.07 - 0.025, 0.31, -0.03, s * 0.07 + 0.025, 0.37, 0.03], C.oscuro, segs[2]);
    const ojos = [-1, 1].map((s) => caja([s * 0.1 - 0.02, 0.1, 0.02, s * 0.1 + 0.02, 0.15, 0.065], C.ojo, segs[0], true));
    const antenas = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.05, 0.16, 0.07); segs[0].add(g);
      caja([-0.012, -0.012, 0, 0.012, 0.012, 0.24], C.antena, g);
      return g;
    });
    // colas finas
    const colas = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.03, 0.09, -0.04); segs[5].add(g);
      caja([-0.01, -0.01, -0.2, 0.01, 0.01, 0], C.antena, g);
      return g;
    });
    // patas: tres pares bajo los segmentos 1, 2 y 3
    const patas = [1, 2, 3].flatMap((i) => [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * SEGMENTOS[i][1] / 2, 0.07, 0); segs[i].add(g);
      caja([s > 0 ? 0 : -0.1, -0.07, -0.018, s > 0 ? 0.1 : 0, -0.04, 0.018], C.pata, g);
      return { g, s, i };
    }));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: "#B596FF", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    halo.scale.set(0.9, 0.9, 1); halo.position.set(0, 0.12, 0.05); segs[0].add(halo);
    return { raiz, cuerpo, segs, ojos, antenas, colas, patas, piezas, sombra, halo };
  }, []);

  useLayoutEffect(() => {
    const { raiz, cuerpo, segs, antenas, colas, patas, piezas, sombra, halo } = m;
    const ap = e.aparece ?? 1;
    const esc = (e.escala ?? 1) * (ap < 1 ? 0.2 + 0.8 * ap : 1);
    raiz.visible = ap > 0.01;
    raiz.position.set(e.pos[0], e.pos[1] + (e.salto ?? 0), e.pos[2]);
    raiz.rotation.set(0, e.giro, e.vuelco ?? 0);
    raiz.scale.setScalar(esc);
    // el cuerpo se ondula: al correr, deprisa y mucho; quieta, respira despacio
    const corre = e.corre ?? 0;
    const fase = (e.fase ?? 0) + f * (0.18 + 0.75 * corre);
    const amp = 0.025 + 0.07 * corre;
    let z = LARGO / 2;
    const cabeceo = e.alza ?? 0;
    for (let i = 0; i < segs.length; i++) {
      const l = SEGMENTOS[i][0];
      z -= l / 2;
      const x = amp * Math.sin(fase - i * 0.95);
      const dx = amp * Math.cos(fase - i * 0.95) * 0.95 / Math.max(0.1, l);
      // al levantar la cabeza (sisear), los dos primeros segmentos se elevan
      const sube = i === 0 ? cabeceo * 0.12 : i === 1 ? cabeceo * 0.05 : 0;
      segs[i].position.set(x, sube, z);
      segs[i].rotation.set(i === 0 ? -cabeceo * 0.6 : i === 1 ? -cabeceo * 0.3 : 0, -Math.atan(dx) * 0.5, 0);
      z -= l / 2 + 0.005;
    }
    cuerpo.position.y = 0.012 * Math.abs(Math.sin(fase * 2)) * corre;
    for (const [k, a] of antenas.entries()) a.rotation.set(-0.25 + 0.12 * Math.sin(f * 0.9 + k * 2) - cabeceo * 0.5, (k ? -1 : 1) * (-0.35 - 0.1 * Math.sin(f * 0.7 + k)), 0);
    for (const [k, c] of colas.entries()) c.rotation.set(0.2, (k ? -1 : 1) * 0.3 + 0.1 * Math.sin(fase + k), 0);
    for (const p of patas) p.g.rotation.set(0, 0.5 * corre * Math.sin(fase * 3 + p.i * 2 + (p.s > 0 ? 0 : Math.PI)), p.s * 0.2);
    // color: la luz del lugar, rojo si recibe un golpe, ojos que se encienden
    const dano = e.dano ?? 0, ojos = e.ojos ?? 0;
    const rojo = new THREE.Color(1.25, 0.15, 0.12), luzOjo = new THREE.Color(C.ojoLuz).multiplyScalar(1.4);
    for (const pz of piezas) {
      const mm = pz.malla.material as THREE.MeshBasicMaterial;
      mm.color.copy(pz.base).multiply(luz);
      if (pz.ojo && ojos > 0) mm.color.lerp(luzOjo, Math.min(1, ojos));
      if (dano > 0) mm.color.lerp(rojo, Math.min(1, dano) * 0.75);
      mm.opacity = Math.min(1, ap * 1.4);
    }
    (halo.material as THREE.SpriteMaterial).opacity = 0.7 * Math.min(1, ojos) * ap;
    halo.visible = ojos > 0.02;
    sombra.visible = (e.salto ?? 0) < 0.6;
    (sombra.material as THREE.MeshBasicMaterial).opacity = 0.5 * ap * Math.max(0, 1 - (e.salto ?? 0) * 1.5);
  });
  return <primitive object={m.raiz} />;
};
