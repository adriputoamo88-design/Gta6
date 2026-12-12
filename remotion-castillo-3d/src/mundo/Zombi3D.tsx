// El zombi de esta historia (el modelo del ahogado de un vídeo anterior del canal, con zombi = 1):
// (no usa recursos del juego). Piel verde azulada con manchas, camisa rota del color del agua, algas que le cuelgan
// de la cabeza, los hombros y la cintura, y ojos turquesa que brillan en la oscuridad. Puede llevar un tridente.
// Con zombi = 1 es un zombi normal (piel verde y camisa azul): sirve para enseñar cómo se convierte bajo el agua.
// Con la luz del sol se tiñe de naranja (arde).
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { geoCajas, type Caja } from "./bloques";
import { hexRGBA, ruido, textura, texturaHalo, type RGBA } from "./texturas";
import type { EstadoAhogado, EstadoTridente } from "./tipos";

export const COLORES_AHOGADO = {
  piel: "#4FA596", pielZombi: "#6BAA4E",
  camisa: "#2D7486", camisaZombi: "#3F7FC0",
  pantalon: "#27485A", pantalonZombi: "#33407A",
  alga: "#3C8F3A", algaOscura: "#2A6B2C",
  ojo: "#86FBFF", halo: "#5EF2FF",
  tridente: "#3FAE9E", tridenteClaro: "#8CF0E0", tridenteOscuro: "#22766C",
};
const C = COLORES_AHOGADO;

// ---------------------------------------------------------------- texturas en gris (el color lo pone el material)
const gris = (v: number, a = 255): RGBA => [v, v, v, a];
const pielGris = (x: number, y: number): RGBA => {
  const r = ruido(x, y, 150), m = ruido(Math.floor(x / 3), Math.floor(y / 3), 151);
  return gris(m > 0.72 ? 168 : r > 0.8 ? 214 : 236 - Math.floor(r * 18));
};
const telaGris = (x: number, y: number): RGBA => {
  // tela rota: rasgones más oscuros y el borde de abajo deshilachado
  if (y >= 13 && ruido(x, 0, 152) > 0.5) return gris(120);
  const r = ruido(x, y, 153);
  return gris(r > 0.86 ? 150 : 225 - Math.floor(ruido(Math.floor(x / 2), Math.floor(y / 2), 154) * 30));
};
const caraGris = (boca: boolean) => (x: number, y: number): RGBA => {
  // cuencas de los ojos (encima van los ojos que brillan) y una boca oscura
  if (y >= 6 && y <= 8 && ((x >= 3 && x <= 6) || (x >= 9 && x <= 12))) return hexRGBA("#13201E");
  if (boca ? y >= 11 && y <= 13 && x >= 5 && x <= 10 : y === 12 && x >= 5 && x <= 10) return hexRGBA(boca && y === 13 ? "#3A1A20" : "#1A1214");
  if (y >= 3 && y <= 4 && ((x >= 3 && x <= 6) || (x >= 9 && x <= 12)) && ruido(x, y, 155) > 0.4) return gris(150);
  return pielGris(x, y);
};
const algaTex = (x: number, y: number): RGBA => {
  const c = 4 + Math.round(Math.sin(y * 0.9 + x) * 2);
  return Math.abs(x % 8 - c) <= 2 || ruido(x, y, 156) > 0.55 ? gris(200 + Math.floor(ruido(x, y, 157) * 55)) : [0, 0, 0, 0];
};

type Pieza = { malla: THREE.Mesh; base: THREE.Color; zombi?: THREE.Color; brilla?: boolean };

// ---------------------------------------------------------------- el tridente (también suelto, cuando vuela)
/** Un tridente de bloques: mango largo con anillas y tres puntas. Mide 1,5; la punta va hacia +z. */
export const crearTridente = () => {
  const g = new THREE.Group();
  const mats: { m: THREE.MeshBasicMaterial; base: THREE.Color }[] = [];
  const pieza = (c: Caja, hex: string) => {
    const m = new THREE.MeshBasicMaterial({ color: hex, vertexColors: true, transparent: true });
    g.add(new THREE.Mesh(geoCajas([c]), m));
    mats.push({ m, base: new THREE.Color(hex) });
  };
  pieza([-0.035, -0.035, -0.75, 0.035, 0.035, 0.5], C.tridente);
  for (const z of [-0.6, -0.2, 0.2]) pieza([-0.05, -0.05, z, 0.05, 0.05, z + 0.06], C.tridenteOscuro);
  pieza([-0.22, -0.04, 0.48, 0.22, 0.04, 0.56], C.tridenteOscuro);
  pieza([-0.04, -0.04, 0.56, 0.04, 0.04, 0.98], C.tridenteClaro);
  for (const s of [-1, 1]) pieza([s * 0.18 - 0.035, -0.035, 0.5, s * 0.18 + 0.035, 0.035, 0.84], C.tridenteClaro);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: C.halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  halo.position.set(0, 0, 0.72); halo.scale.set(0.9, 0.9, 1); g.add(halo);
  return { g, mats, halo };
};

export const Tridente3D: React.FC<{ e: EstadoTridente; luz: THREE.Color }> = ({ e, luz }) => {
  const t = useMemo(() => { const r = crearTridente(); r.g.rotation.order = "YXZ"; return r; }, []);
  useLayoutEffect(() => {
    t.g.position.set(e.pos[0], e.pos[1], e.pos[2]);
    t.g.rotation.set(e.cabeceo, e.giro, e.giroPropio ?? 0);
    const b = e.brillo ?? 0.4;
    for (const { m, base } of t.mats) m.color.copy(base).multiply(luz).lerp(base, 0.35 + 0.4 * b);
    (t.halo.material as THREE.SpriteMaterial).opacity = 0.55 * b;
  });
  return <primitive object={t.g} />;
};

// ---------------------------------------------------------------- el ahogado
export const Ahogado3D: React.FC<{ e: EstadoAhogado; f: number; luz: THREE.Color }> = ({ e, f, luz }) => {
  const m = useMemo(() => {
    const piezas: Pieza[] = [];
    const piel = textura("ahogadoPiel", pielGris), tela = textura("ahogadoTela", telaGris), alga = textura("ahogadoAlga", algaTex);
    const caja = (c: Caja, padre: THREE.Object3D, mapa: THREE.Texture | null, hex: string, zombi?: string, brilla = false) => {
      const malla = new THREE.Mesh(geoCajas([c], 3, true), new THREE.MeshBasicMaterial({ color: hex, vertexColors: !brilla, map: mapa, transparent: true, alphaTest: mapa === alga ? 0.5 : 0 }));
      padre.add(malla);
      piezas.push({ malla, base: new THREE.Color(hex), zombi: zombi ? new THREE.Color(zombi) : undefined, brilla });
      return malla;
    };
    const raiz = new THREE.Group(); raiz.rotation.order = "YXZ";
    const cuerpo = new THREE.Group(); raiz.add(cuerpo);
    // piernas: pantalón roto y pies descalzos
    const piernas = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.125, 0.7, 0); cuerpo.add(g);
      caja([-0.125, -0.5, -0.125, 0.125, 0, 0.125], g, tela, C.pantalon, C.pantalonZombi);
      caja([-0.12, -0.7, -0.12, 0.12, -0.5, 0.12], g, piel, C.piel, C.pielZombi);
      return g;
    });
    const arriba = new THREE.Group(); cuerpo.add(arriba);
    // torso: camisa rota con la piel asomando y algas en la cintura
    caja([-0.25, 0.7, -0.13, 0.25, 1.4, 0.13], arriba, piel, C.piel, C.pielZombi);
    caja([-0.265, 0.86, -0.145, 0.265, 1.41, 0.145], arriba, tela, C.camisa, C.camisaZombi);
    const algas: THREE.Mesh[] = [];
    for (const [x, z, l] of [[-0.2, 0.15, 0.32], [0.05, 0.15, 0.22], [0.2, -0.15, 0.3], [-0.1, -0.15, 0.26]] as [number, number, number][])
      algas.push(caja([x - 0.06, 0.86 - l, z - 0.01, x + 0.06, 0.9, z + 0.01], arriba, alga, C.alga));
    // brazos (pivote en el hombro): 0 = derecho (−x), 1 = izquierdo (+x)
    const brazos = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.375, 1.32, 0); arriba.add(g);
      caja([-0.115, -0.24, -0.125, 0.115, 0.09, 0.125], g, tela, C.camisa, C.camisaZombi);
      caja([-0.11, -0.66, -0.11, 0.11, -0.24, 0.11], g, piel, C.piel, C.pielZombi);
      algas.push(caja([-0.13, -0.3, -0.02, -0.12 + 0.01, 0.06, 0.02], g, alga, C.algaOscura));
      return g;
    });
    // el tridente en la mano derecha
    const tri = crearTridente();
    const agarre = new THREE.Group(); agarre.position.set(0, -0.6, 0.02); brazos[0].add(agarre); agarre.add(tri.g);
    // cabeza (cara en +z) con mechones de algas y ojos que brillan
    const cabeza = new THREE.Group(); cabeza.position.set(0, 1.4, 0); arriba.add(cabeza);
    const caras = [textura("ahogadoCara", caraGris(false)), textura("ahogadoCaraBoca", caraGris(true))];
    const matPiel = new THREE.MeshBasicMaterial({ color: C.piel, vertexColors: true, map: piel, transparent: true });
    const frente = new THREE.MeshBasicMaterial({ color: C.piel, vertexColors: true, map: caras[0], transparent: true });
    const cabezaMalla = new THREE.Mesh(geoCajas([[-0.28, 0, -0.28, 0.28, 0.56, 0.28]], 6, true), [matPiel, matPiel, matPiel, matPiel, frente, matPiel]);
    cabeza.add(cabezaMalla);
    piezas.push({ malla: cabezaMalla, base: new THREE.Color(C.piel), zombi: new THREE.Color(C.pielZombi) });
    // algas como pelo: una capa encima y mechones que cuelgan por los lados y la nuca
    caja([-0.3, 0.5, -0.3, 0.3, 0.6, 0.3], cabeza, alga, C.alga);
    for (const [x, z, l] of [[-0.29, 0.1, 0.42], [0.29, -0.05, 0.5], [0.29, 0.18, 0.3], [-0.29, -0.2, 0.36], [0.05, -0.29, 0.5], [-0.18, -0.29, 0.4]] as [number, number, number][]) {
      const lado = Math.abs(x) > 0.28;
      algas.push(caja(lado ? [x - 0.015, 0.55 - l, z - 0.07, x + 0.015, 0.58, z + 0.07] : [x - 0.07, 0.55 - l, z - 0.015, x + 0.07, 0.58, z + 0.015], cabeza, alga, C.algaOscura));
    }
    const ojos: THREE.Mesh[] = [], halos: THREE.Sprite[] = [];
    for (const s of [-1, 1]) {
      ojos.push(caja([s > 0 ? 0.04 : -0.2, 0.25, 0.28, s > 0 ? 0.2 : -0.04, 0.33, 0.29], cabeza, null, C.ojo, undefined, true));
      const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: C.halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      h.position.set(s * 0.12, 0.29, 0.34); cabeza.add(h); halos.push(h);
    }
    return { raiz, cuerpo, arriba, piernas, brazos, cabeza, piezas, frente, caras, ojos, halos, algas, tri, agarre };
  }, []);

  useLayoutEffect(() => {
    const { raiz, cuerpo, piernas, brazos, cabeza, piezas, frente, caras, halos, algas, tri, agarre } = m;
    const p = e.pose;
    const esc = e.escala ?? 1;
    const tiembla = e.tiembla ?? 0;
    const tx = tiembla * 0.035 * Math.sin(f * 2.3), tz = tiembla * 0.035 * Math.cos(f * 2.9);
    raiz.position.set(e.pos[0] + tx, e.pos[1], e.pos[2] + tz);
    raiz.rotation.set(e.inclina ?? 0, e.giro, 0);
    raiz.scale.setScalar(esc);
    cuerpo.position.y = p.salto ?? 0;
    const [dAx, dAz] = p.brazoD ?? [1.45, 0.05];
    const [iAx, iAz] = p.brazoI ?? [1.45, 0.05];
    brazos[0].rotation.set(-dAx, 0, -dAz);
    brazos[1].rotation.set(-iAx, 0, iAz);
    piernas[0].rotation.x = -(p.piernaD ?? 0);
    piernas[1].rotation.x = -(p.piernaI ?? 0);
    const [ct, cg] = p.cabeza ?? [0, 0];
    cabeza.rotation.set(-ct, cg, 0);
    // las algas se mecen
    algas.forEach((a, i) => { a.rotation.x = 0.12 * Math.sin(f * 0.11 + i * 1.7); a.rotation.z = 0.06 * Math.sin(f * 0.09 + i); });
    // tridente: siempre apunta hacia delante y un poco hacia arriba, levante el brazo lo que lo levante
    tri.g.visible = !!e.tridente;
    agarre.rotation.set(dAx - 0.3, 0, 0);
    // cara
    frente.map = caras[(e.boca ?? 0) > 0.5 ? 1 : 0];
    // color: la luz del lugar; de zombi a ahogado; silueta; fuego; daño
    const z = e.zombi ?? 0, sil = e.silueta ?? 0, fuego = e.fuego ?? 0, dano = e.dano ?? 0, ap = e.aparece ?? 1;
    const oscuro = new THREE.Color(0.015, 0.04, 0.055), naranja = new THREE.Color(1.15, 0.5, 0.14), rojo = new THREE.Color(1.25, 0.15, 0.12);
    const ojoBrillo = (e.ojos ?? 1) * (1 - z) * (1 - 0.5 * fuego);
    for (const pz of piezas) {
      const mm = pz.malla.material as THREE.MeshBasicMaterial | THREE.MeshBasicMaterial[];
      for (const x of Array.isArray(mm) ? mm : [mm]) {
        const base = pz.zombi ? pz.base.clone().lerp(pz.zombi, z) : pz.base;
        if (pz.brilla) {
          // los ojos: turquesa que brilla (de zombi, apagados)
          x.color.copy(base).multiplyScalar(0.25 + 1.0 * ojoBrillo);
          if (z > 0.5) x.color.setRGB(0.05, 0.08, 0.06);
        } else {
          x.color.copy(base).multiply(luz);
          if (sil > 0) x.color.lerp(oscuro, sil);
          if (fuego > 0) x.color.lerp(naranja, fuego * 0.75);
          if (dano > 0) x.color.lerp(rojo, Math.min(1, dano) * 0.75);
        }
        x.opacity = ap;
      }
    }
    for (const t of tri.mats) t.m.color.copy(t.base).multiply(luz).lerp(oscuro, sil).lerp(t.base, 0.25);
    (tri.halo.material as THREE.SpriteMaterial).opacity = 0.35 * ap * (1 - sil * 0.6);
    halos.forEach((h) => {
      (h.material as THREE.SpriteMaterial).opacity = Math.min(0.9, 0.7 * ojoBrillo) * ap;
      h.scale.setScalar(0.42 + 0.06 * Math.sin(f * 0.2));
    });
    raiz.visible = ap > 0.01;
  });
  return <primitive object={m.raiz} />;
};

/** En esta historia, siempre como zombi (piel verde, camisa azul). */
export const Zombi3D = Ahogado3D;
