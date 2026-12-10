// El phantom de esta historia, hecho de bloques con colores y texturas propias (no usa recursos del juego):
// cuerpo plano y alargado de color azul pizarra, alas de membrana en dos tramos que baten, cola en dos piezas que ondula
// y ojos verdes que brillan en la noche. Con la luz del sol se tiñe de naranja y arde.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { geoCajas, type Caja } from "./bloques";
import { textura, texturaHalo } from "./texturas";
import type { EstadoPhantom } from "./tipos";

export const COLORES_PHANTOM = { piel: "#ffffff", ala: "#ffffff", ojo: "#8CFF6B", ojoCentro: "#E9FFD8", boca: "#141A2E", halo: "#7CFF5A" };
const C = COLORES_PHANTOM;
type Pieza = { malla: THREE.Mesh; base: THREE.Color; brilla?: boolean; mapa: THREE.Texture | null };

export const Phantom3D: React.FC<{ e: EstadoPhantom; f: number; luz: THREE.Color }> = ({ e, f, luz }) => {
  const m = useMemo(() => {
    const piezas: Pieza[] = [];
    const piel = textura("phantomPiel"), ala = textura("phantomAla");
    const caja = (c: Caja, padre: THREE.Object3D, mapa: THREE.Texture | null, hex = "#ffffff", brilla = false) => {
      const malla = new THREE.Mesh(geoCajas([c], 3, true), new THREE.MeshBasicMaterial({ color: hex, vertexColors: !brilla, map: mapa, transparent: true }));
      padre.add(malla);
      piezas.push({ malla, base: new THREE.Color(hex), brilla, mapa });
      return malla;
    };
    const raiz = new THREE.Group();
    raiz.rotation.order = "YXZ";
    const cuerpo = new THREE.Group(); raiz.add(cuerpo);
    // cuerpo y lomo con una cresta de escamas
    caja([-0.32, -0.12, -0.46, 0.32, 0.12, 0.46], cuerpo, piel);
    for (const z of [-0.3, -0.05, 0.2]) caja([-0.06, 0.12, z, 0.06, 0.2, z + 0.16], cuerpo, piel);
    // cabeza (delante, +z) con los ojos y una boca oscura
    const cabeza = new THREE.Group(); cabeza.position.set(0, 0.02, 0.46); cuerpo.add(cabeza);
    caja([-0.35, -0.16, 0, 0.35, 0.18, 0.44], cabeza, piel);
    caja([-0.22, -0.13, 0.44, 0.22, -0.07, 0.452], cabeza, null, C.boca, true);
    const halos: THREE.Sprite[] = [];
    for (const s of [-1, 1]) {
      caja([s > 0 ? 0.08 : -0.3, 0.02, 0.44, s > 0 ? 0.3 : -0.08, 0.12, 0.456], cabeza, null, C.ojo, true);
      caja([s > 0 ? 0.15 : -0.23, 0.045, 0.455, s > 0 ? 0.23 : -0.15, 0.095, 0.462], cabeza, null, C.ojoCentro, true);
      const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: C.halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      h.position.set(s * 0.19, 0.07, 0.52); cabeza.add(h); halos.push(h);
    }
    // alas: tramo interior (pivote en el costado) y tramo exterior (pivote al final del interior)
    const alas = [-1, 1].map((s) => {
      const hombro = new THREE.Group(); hombro.position.set(s * 0.32, 0.06, 0.08); cuerpo.add(hombro);
      caja(s > 0 ? [0, -0.035, -0.36, 0.78, 0.035, 0.34] : [-0.78, -0.035, -0.36, 0, 0.035, 0.34], hombro, ala);
      const codo = new THREE.Group(); codo.position.set(s * 0.78, 0, 0); hombro.add(codo);
      caja(s > 0 ? [0, -0.03, -0.32, 0.72, 0.03, 0.2] : [-0.72, -0.03, -0.32, 0, 0.03, 0.2], codo, ala);
      // borde de ataque más oscuro (un hueso)
      caja(s > 0 ? [0, -0.045, 0.2, 0.7, 0.045, 0.27] : [-0.7, -0.045, 0.2, 0, 0.045, 0.27], codo, piel);
      return { hombro, codo, s };
    });
    // cola en dos piezas
    const cola1 = new THREE.Group(); cola1.position.set(0, 0, -0.46); cuerpo.add(cola1);
    caja([-0.2, -0.08, -0.46, 0.2, 0.08, 0], cola1, piel);
    const cola2 = new THREE.Group(); cola2.position.set(0, 0, -0.46); cola1.add(cola2);
    caja([-0.12, -0.05, -0.42, 0.12, 0.05, 0], cola2, piel);
    caja([-0.26, -0.02, -0.58, 0.26, 0.02, -0.38], cola2, ala);
    // resplandor del fuego (solo se ve cuando arde)
    const brasa = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: "#FF8A2A", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 }));
    cuerpo.add(brasa);
    return { raiz, cuerpo, alas, cola1, cola2, piezas, halos, brasa };
  }, []);

  useLayoutEffect(() => {
    const { raiz, cuerpo, alas, cola1, cola2, piezas, halos, brasa } = m;
    const ap = e.aparece ?? 1, fuego = e.fuego ?? 0, esc = e.escala ?? 1;
    const sil = e.silueta ?? 0, dano = e.dano ?? 0;
    const ojos = (e.ojos ?? 1) * (1 - 0.75 * sil);
    const rojo = new THREE.Color(1.0, 0.18, 0.16);
    raiz.visible = ap > 0.01;
    raiz.position.set(e.pos[0], e.pos[1], e.pos[2]);
    raiz.rotation.set(e.cabeceo ?? 0, e.giro, e.alabeo ?? 0);
    raiz.scale.setScalar(esc * (0.6 + 0.4 * Math.min(1, ap)));
    // aleteo: el tramo exterior va un poco retrasado; el cuerpo sube y baja con cada batida
    const A = e.fuerzaAleteo ?? 1;
    const fase = e.aleteo;
    for (const { hombro, codo, s } of alas) {
      hombro.rotation.z = s * (0.18 + 0.55 * A * Math.sin(fase));
      codo.rotation.z = s * (0.1 + 0.45 * A * Math.sin(fase - 0.7));
    }
    cuerpo.position.y = -0.06 * A * Math.sin(fase);
    cola1.rotation.x = 0.18 * Math.sin(fase - 1.2);
    cola2.rotation.x = 0.28 * Math.sin(fase - 2.0);
    // color: la luz del lugar; al arder, naranja que parpadea
    const naranja = new THREE.Color(1.6, 0.55 + 0.25 * Math.sin(f * 1.7), 0.12);
    // ardiendo de verdad: la piel deja de verse y todo el cuerpo es fuego que parpadea
    const quema = fuego > 0.45;
    piezas.forEach((pz, i) => {
      const x = pz.malla.material as THREE.MeshBasicMaterial;
      const mapa = quema ? null : pz.mapa;
      if (x.map !== mapa) { x.map = mapa; x.needsUpdate = true; }
      if (quema) {
        const k = 0.5 + 0.5 * Math.sin(f * 1.9 + i * 1.3);
        x.color.setRGB(1.0, 0.38 + 0.3 * k, 0.06 + 0.1 * k);
        x.opacity = Math.min(1, ap * 1.4);
        return;
      }
      if (pz.brilla) x.color.copy(pz.base).multiplyScalar(pz.base.g > 0.5 ? (0.8 + 0.35 * ojos) * (1 - 0.65 * sil) : 1 - 0.8 * sil);
      else {
        x.color.copy(pz.base).multiply(luz).multiplyScalar(1.15);
        // de noche el cuerpo se separa del cielo con un poco de azul
        x.color.r = Math.max(x.color.r, 0.22); x.color.g = Math.max(x.color.g, 0.25); x.color.b = Math.max(x.color.b, 0.38);
        // silueta: casi negra, con un leve tono azul de la noche
        if (sil > 0) x.color.lerp(new THREE.Color(0.012, 0.016, 0.035), sil);
      }
      if (fuego > 0) x.color.lerp(naranja, Math.min(1, fuego / 0.45) * 0.8);
      if (dano > 0) x.color.lerp(rojo, dano * 0.9);
      x.opacity = Math.min(1, ap * 1.4);
    });
    for (const h of halos) {
      const sm = h.material as THREE.SpriteMaterial;
      sm.color.set(C.halo).lerp(new THREE.Color("#FFB238"), Math.min(1, fuego));
      sm.opacity = Math.min(1, ap * 1.5) * Math.min(0.9, 0.35 + 0.3 * ojos + 0.4 * fuego) * (1 - 0.7 * sil);
      h.scale.setScalar(0.34 + 0.16 * ojos + 0.2 * fuego);
    }
    const bm = brasa.material as THREE.SpriteMaterial;
    bm.opacity = Math.min(1, ap * 1.5) * Math.min(1, fuego) * (0.75 + 0.25 * Math.sin(f * 1.3));
    brasa.scale.setScalar(2.6 * Math.min(1, fuego) + 0.01);
  });
  return <primitive object={m.raiz} />;
};
