// El Warden de esta historia, hecho de bloques con colores y texturas propias:
// casi tres bloques de alto, piel verde azulada muy oscura, sin ojos, dos tentáculos en la cabeza que se
// iluminan cuando percibe una vibración y un pecho abierto donde laten unas almas de luz.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { geoCajas, type Caja } from "./bloques";
import { pintaCaraWarden, pintaPechoWarden, textura, texturaHalo } from "./texturas";
import type { EstadoWarden } from "./tipos";

export const COLORES_WARDEN = {
  piel: "#103B46", pielS: "#0B2D35", pierna: "#0D323C", pie: "#082329", mano: "#0A2A31",
  antena: "#15606A", antenaLuz: "#8FFCF4", alma: "#62F5EA", punto: "#2DE2D0",
};
const C = COLORES_WARDEN;
const mat = (hex: string) => new THREE.MeshBasicMaterial({ color: hex, vertexColors: true });
type Pieza = { malla: THREE.Mesh; base: THREE.Color; brilla?: "alma" | "antena" | "punto" };

/** Pulso del latido: dos golpes seguidos y una pausa, cada 26 fotogramas. */
export const pulsoLatido = (f: number) => {
  const t = ((f % 26) + 26) % 26;
  return Math.exp(-t / 3.5) + (t >= 7 ? 0.7 * Math.exp(-(t - 7) / 3.5) : 0);
};

export const Warden3D: React.FC<{ e: EstadoWarden; f: number; luz: THREE.Color }> = ({ e, f, luz }) => {
  const m = useMemo(() => {
    const piezas: Pieza[] = [];
    const caja = (c: Caja, hex: string, padre: THREE.Object3D, brilla?: Pieza["brilla"]) => {
      const malla = new THREE.Mesh(geoCajas([c]), mat(hex));
      padre.add(malla);
      piezas.push({ malla, base: new THREE.Color(hex), brilla });
      return malla;
    };
    const raiz = new THREE.Group();
    const cuerpo = new THREE.Group(); raiz.add(cuerpo);
    // piernas (pivote en la cadera)
    const piernas = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.3, 1.0, 0); cuerpo.add(g);
      caja([-0.21, -0.86, -0.23, 0.21, 0, 0.23], C.pierna, g);
      caja([-0.23, -1.0, -0.28, 0.23, -0.84, 0.27], C.pie, g);
      caja([-0.05 + s * 0.08, -0.55, 0.23, 0.05 + s * 0.08, -0.45, 0.245], C.punto, g, "punto");
      return g;
    });
    // tronco (pivote en la cadera, para inclinarse)
    const tronco = new THREE.Group(); tronco.position.set(0, 1.0, 0); cuerpo.add(tronco);
    caja([-0.64, 0, -0.33, 0.64, 1.28, 0.33], C.piel, tronco);
    caja([-0.66, 1.02, -0.35, 0.66, 1.3, 0.35], C.pielS, tronco);
    // pecho: costillas y el hueco con las almas que laten
    const pecho = new THREE.Mesh(geoCajas([[-0.5, 0.3, 0.33, 0.5, 1.1, 0.345]], 3, true),
      new THREE.MeshBasicMaterial({ map: textura("wardenPecho", pintaPechoWarden()), vertexColors: true }));
    tronco.add(pecho);
    piezas.push({ malla: pecho, base: new THREE.Color("#ffffff") });
    caja([-0.15, 0.52, 0.335, 0.15, 0.92, 0.36], C.alma, tronco, "alma");
    const haloAlma = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: C.alma, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    haloAlma.position.set(0, 0.72, 0.45); tronco.add(haloAlma);
    // puntos de luz en los hombros
    for (const s of [-1, 1]) caja([s * 0.42 - 0.06, 1.14, 0.34, s * 0.42 + 0.06, 1.22, 0.36], C.punto, tronco, "punto");
    // brazos largos (pivote en el hombro). 0 = derecho (−x), 1 = izquierdo (+x)
    const brazos = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.82, 1.14, 0); tronco.add(g);
      caja([-0.18, -1.32, -0.19, 0.18, 0.12, 0.19], C.piel, g);
      caja([-0.2, -1.5, -0.21, 0.2, -1.22, 0.21], C.mano, g);
      caja([-0.04, -0.7, 0.19, 0.04, -0.6, 0.205], C.punto, g, "punto");
      return g;
    });
    // cabeza (cara en +z) con dos tentáculos
    const cabeza = new THREE.Group(); cabeza.position.set(0, 1.28, 0.04); tronco.add(cabeza);
    const caras = { normal: textura("wardenCara", pintaCaraWarden(false)), ruge: textura("wardenCaraRuge", pintaCaraWarden(true)) };
    const piel = mat(C.piel);
    const frente = new THREE.MeshBasicMaterial({ color: "#ffffff", vertexColors: true, map: caras.normal });
    const cabezaMalla = new THREE.Mesh(geoCajas([[-0.47, 0, -0.38, 0.47, 0.82, 0.38]], 6, true), [piel, piel, piel, piel, frente, piel]);
    cabeza.add(cabezaMalla);
    piezas.push({ malla: cabezaMalla, base: new THREE.Color(C.piel) });
    const antenas = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.45, 0.5, -0.02); cabeza.add(g);
      const a = caja(s > 0 ? [0, -0.05, -0.05, 0.5, 0.6, 0.05] : [-0.5, -0.05, -0.05, 0, 0.6, 0.05], C.antena, g, "antena");
      return { g, a };
    });
    return { raiz, cuerpo, piernas, tronco, brazos, cabeza, frente, caras, piezas, antenas, haloAlma };
  }, []);

  useLayoutEffect(() => {
    const { raiz, cuerpo, piernas, tronco, brazos, cabeza, frente, caras, piezas, antenas, haloAlma } = m;
    const p = e.pose;
    const sale = e.sale ?? 1, ruge = e.ruge ?? 0, siente = e.siente ?? 0;
    raiz.visible = sale > 0.001;
    raiz.position.set(e.pos[0], e.pos[1] - 3.1 * (1 - sale), e.pos[2]);
    raiz.rotation.set(0, e.giro, 0);
    cuerpo.position.y = p.salto ?? 0;
    tronco.rotation.x = (p.inclina ?? 0) - 0.18 * ruge;
    const [dAx, dAz] = p.brazoD ?? [0, 0.1];
    const [iAx, iAz] = p.brazoI ?? [0, 0.1];
    brazos[0].rotation.set(-dAx, 0, -(dAz + 0.5 * ruge));
    brazos[1].rotation.set(-iAx, 0, iAz + 0.5 * ruge);
    piernas[0].rotation.x = -(p.piernaD ?? 0);
    piernas[1].rotation.x = -(p.piernaI ?? 0);
    const [ct, cg] = p.cabeza ?? [0, 0];
    cabeza.rotation.set(-ct - 0.45 * ruge, cg, 0);
    frente.map = ruge > 0.3 ? caras.ruge : caras.normal;
    // los tentáculos se abren y se iluminan al percibir algo
    antenas[0].g.rotation.set(0, 0, 0.35 + 0.25 * siente + 0.06 * Math.sin(f / 5));
    antenas[1].g.rotation.set(0, 0, -0.35 - 0.25 * siente - 0.06 * Math.sin(f / 5 + 1));
    const latido = pulsoLatido(e.latido ?? f);
    for (const pz of piezas) {
      const mm = pz.malla.material as THREE.MeshBasicMaterial | THREE.MeshBasicMaterial[];
      const lista = Array.isArray(mm) ? mm : [mm];
      for (const x of lista) {
        const base = x === frente ? new THREE.Color(1, 1, 1) : pz.base;
        if (pz.brilla === "alma") x.color.copy(base).multiplyScalar(0.55 + 0.75 * latido);
        else if (pz.brilla === "punto") x.color.copy(base).multiplyScalar(0.55 + 0.35 * latido);
        else if (pz.brilla === "antena") x.color.copy(base).multiply(luz).lerp(new THREE.Color(C.antenaLuz), Math.min(1, siente));
        else x.color.copy(base).multiply(luz);
      }
    }
    const sm = haloAlma.material as THREE.SpriteMaterial;
    sm.opacity = 0.35 + 0.55 * latido;
    haloAlma.scale.setScalar(0.9 + 0.5 * latido);
  });
  return <primitive object={m.raiz} />;
};
