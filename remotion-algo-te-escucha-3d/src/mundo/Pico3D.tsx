// «Pico», el minero protagonista: personaje ORIGINAL hecho de bloques (el mismo del vídeo anterior del canal).
// Casco turquesa con lámpara, barba castaña, chaleco naranja con bandas reflectantes, camisa azul,
// peto de armadura (mientras lo tiene) y su pico de diamante. Mueve la boca con la voz y parpadea.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { geoCajas, type Caja } from "./bloques";
import { pintaCaraPico, textura, texturaHalo } from "./texturas";
import { geoObjeto, type NombreObjeto } from "./objetos";
import type { EstadoPico } from "./tipos";

export const COLORES_PICO = {
  piel: "#C98C62", casco: "#1FB3C4", cascoS: "#168A98", lampara: "#FFF1B8", chaleco: "#FF7A21", chalecoS: "#D9600F",
  banda: "#E9F2F5", camisa: "#3F6FA8", guante: "#8B5A2B", peto: "#2C3E66", bota: "#3A2A20", cinturon: "#5A3D22",
  hebilla: "#D9B45A", barba: "#5A3522", armadura: "#C9CED6", armaduraS: "#9097A3",
};
const C = COLORES_PICO;

type Pieza = { malla: THREE.Mesh; base: THREE.Color; emite?: boolean };
const mat = (hex: string) => new THREE.MeshBasicMaterial({ color: hex, vertexColors: true, transparent: true });

/** Cómo se coge cada objeto: posición del punto de agarre en el sprite (píxeles) y giro. */
const AGARRE: Record<NombreObjeto, { px: [number, number]; giroY: number; escala: number; inclina: number }> = {
  pico: { px: [3, 12], giroY: -Math.PI / 2, escala: 0.95, inclina: 0.25 },
  diamante: { px: [8, 8], giroY: 0, escala: 0.5, inclina: 0 },
  armadura: { px: [8, 6], giroY: 0, escala: 0.6, inclina: 0 },
  netherita: { px: [8, 8], giroY: 0, escala: 0.5, inclina: 0 },
  cubo: { px: [8, 1], giroY: -0.35, escala: 0.62, inclina: 0 },
  bolaNieve: { px: [8, 8], giroY: 0, escala: 0.42, inclina: 0 },
};

export const Pico3D: React.FC<{ e: EstadoPico; f: number; voz: number; luz: THREE.Color }> = ({ e, f, voz, luz }) => {
  const m = useMemo(() => {
    const piezas: Pieza[] = [];
    const caja = (c: Caja, hex: string, padre: THREE.Object3D, emite = false) => {
      const malla = new THREE.Mesh(geoCajas([c]), mat(hex));
      padre.add(malla);
      piezas.push({ malla, base: new THREE.Color(hex), emite });
      return malla;
    };
    const raiz = new THREE.Group();
    const cuerpo = new THREE.Group();
    raiz.add(cuerpo);
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: texturaHalo(), color: "#000000", transparent: true, opacity: 0.45, depthWrite: false }));
    sombra.position.y = 0.03;
    raiz.add(sombra);
    // piernas (peto vaquero y botas)
    const piernas = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.13, 0.7, 0); cuerpo.add(g);
      caja([-0.125, -0.56, -0.13, 0.125, 0, 0.13], C.peto, g);
      caja([-0.135, -0.7, -0.15, 0.135, -0.54, 0.17], C.bota, g);
      return g;
    });
    // parte de arriba (torso, brazos y cabeza): gira desde la cadera para agacharse
    const sup = new THREE.Group(); sup.position.set(0, 0.7, 0); cuerpo.add(sup);
    const arriba = new THREE.Group(); arriba.position.set(0, -0.7, 0); sup.add(arriba);
    // torso: camisa, chaleco con bandas reflectantes, cinturón con hebilla
    caja([-0.27, 0.7, -0.16, 0.27, 1.38, 0.16], C.camisa, arriba);
    caja([-0.285, 0.74, -0.175, 0.285, 1.36, 0.175], C.chaleco, arriba);
    caja([-0.29, 0.92, -0.18, 0.29, 0.98, 0.18], C.banda, arriba);
    caja([-0.29, 1.12, -0.18, 0.29, 1.18, 0.18], C.banda, arriba);
    caja([-0.04, 0.74, 0.17, 0.04, 1.36, 0.185], C.camisa, arriba);
    caja([-0.29, 0.7, -0.18, 0.29, 0.78, 0.18], C.cinturon, arriba);
    caja([-0.06, 0.705, 0.18, 0.06, 0.775, 0.195], C.hebilla, arriba);
    // peto de armadura (se puede quitar)
    const armadura = new THREE.Group(); arriba.add(armadura);
    caja([-0.3, 0.86, -0.195, 0.3, 1.4, 0.195], C.armadura, armadura);
    caja([-0.31, 0.86, -0.2, 0.31, 0.92, 0.2], C.armaduraS, armadura);
    caja([-0.12, 1.3, 0.19, 0.12, 1.4, 0.205], C.armaduraS, armadura);
    // brazos (pivote en el hombro). 0 = derecho (−x), 1 = izquierdo (+x)
    const hombreras: THREE.Mesh[] = [];
    const brazos = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.39, 1.32, 0); arriba.add(g);
      caja([-0.11, -0.5, -0.12, 0.11, 0.06, 0.12], C.camisa, g);
      caja([-0.12, -0.68, -0.13, 0.12, -0.48, 0.13], C.guante, g);
      hombreras.push(caja([-0.13, -0.16, -0.14, 0.13, 0.08, 0.14], C.armadura, g));
      return g;
    });
    // objeto en la mano derecha
    const agarre = new THREE.Group(); agarre.position.set(0, -0.6, 0.02); brazos[0].add(agarre);
    const objeto = new THREE.Mesh(geoObjeto("pico"), new THREE.MeshBasicMaterial({ vertexColors: true, color: "#ffffff" }));
    agarre.add(objeto);
    // cabeza (cara en +z), barba y casco con lámpara
    const cabeza = new THREE.Group(); cabeza.position.set(0, 1.4, 0); arriba.add(cabeza);
    const caras = {
      normal: textura("caraPicoNormal", pintaCaraPico("cerrada", false)),
      habla: textura("caraPicoHabla", pintaCaraPico("abierta", false)),
      parpado: textura("caraPicoParpado", pintaCaraPico("cerrada", true)),
      susto: textura("caraPicoSusto", pintaCaraPico("abierta", false, true)),
    };
    const piel = mat(C.piel), frente = new THREE.MeshBasicMaterial({ color: "#ffffff", vertexColors: true, map: caras.normal, transparent: true });
    const cabezaMalla = new THREE.Mesh(geoCajas([[-0.3, 0, -0.3, 0.3, 0.6, 0.3]], 6, true), [piel, piel, piel, piel, frente, piel]);
    cabeza.add(cabezaMalla);
    piezas.push({ malla: cabezaMalla, base: new THREE.Color(C.piel) });
    caja([-0.31, -0.03, 0.05, 0.31, 0.2, 0.31], C.barba, cabeza);
    caja([-0.33, 0.5, -0.33, 0.33, 0.72, 0.33], C.casco, cabeza);
    caja([-0.36, 0.5, -0.36, 0.36, 0.55, 0.38], C.cascoS, cabeza);
    caja([-0.04, 0.72, -0.2, 0.04, 0.78, 0.2], C.cascoS, cabeza);
    const lampara = caja([-0.09, 0.56, 0.33, 0.09, 0.7, 0.41], C.lampara, cabeza, true);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: "#FFE6A0", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    halo.scale.set(1.6, 1.6, 1); halo.position.set(0, 0.63, 0.5);
    cabeza.add(halo);
    return { raiz, cuerpo, sup, piernas, brazos, cabeza, piezas, frente, caras, armadura, hombreras, agarre, objeto, lampara, halo, sombra };
  }, []);

  useLayoutEffect(() => {
    const { raiz, cuerpo, sup, piernas, brazos, cabeza, piezas, frente, caras, armadura, hombreras, agarre, objeto, lampara, halo, sombra } = m;
    const p = e.pose;
    const esc = e.escala ?? 1;
    const aparece = e.aparece ?? 1;
    const quema = e.quema ?? 0;
    raiz.visible = aparece > 0.001 && quema < 0.999;
    raiz.position.set(e.pos[0], e.pos[1], e.pos[2]);
    raiz.rotation.set(0, e.giro, 0);
    raiz.scale.set(esc, esc * (0.15 + 0.85 * Math.min(1, aparece * 1.4)), esc);
    const agacha = p.agacha ?? 0;
    cuerpo.position.y = (p.salto ?? 0) - 0.14 * agacha;
    cuerpo.rotation.x = (p.inclina ?? 0) - (e.tumba ?? 0);
    sup.rotation.x = 0.5 * agacha;
    const [dAx, dAz] = p.brazoD ?? [0, 0.08];
    const [iAx, iAz] = p.brazoI ?? [0, 0.08];
    brazos[0].rotation.set(-dAx, 0, -dAz);
    brazos[1].rotation.set(-iAx, 0, iAz);
    piernas[0].rotation.x = -(p.piernaD ?? 0);
    piernas[1].rotation.x = -(p.piernaI ?? 0);
    const [ct, cg] = p.cabeza ?? [0, 0];
    cabeza.rotation.set(-ct, cg, 0);
    // cara
    const parpadea = f % 89 < 4;
    const habla = !e.calla && voz > 0.3;
    frente.map = e.susto ? (parpadea && f % 178 < 4 ? caras.parpado : caras.susto) : parpadea ? caras.parpado : habla ? caras.habla : caras.normal;
    // armadura y objeto en la mano
    armadura.visible = !!e.armadura;
    for (const h of hombreras) h.visible = !!e.armadura;
    objeto.visible = !!e.mano;
    if (e.mano) {
      const a = AGARRE[e.mano];
      objeto.geometry = geoObjeto(e.mano);
      objeto.scale.setScalar(a.escala);
      objeto.position.set(-(a.px[0] + 0.5 - 8) / 16 * a.escala, -(8 - a.px[1] - 0.5) / 16 * a.escala, 0);
      agarre.rotation.set(Math.PI / 2 - 0.35 + a.inclina, a.giroY, 0, "XYZ");
      if (e.mano === "cubo") agarre.rotation.set(0.1, a.giroY, 0);
    }
    // lámpara
    const enc = e.lampara ? 1 : 0;
    halo.visible = enc > 0 && quema < 0.5;
    (halo.material as THREE.SpriteMaterial).opacity = 0.9 * (1 - quema * 2);
    // color: luz del lugar; al quemarse, se vuelve naranja y se oscurece; al aparecer, sale de un destello blanco
    const fuego = new THREE.Color(1.0, 0.42, 0.08);
    const blanco = new THREE.Color(1.6, 1.6, 1.6);
    const opac = quema > 0.55 ? 1 - (quema - 0.55) / 0.45 : 1;
    for (const pz of piezas) {
      const mm = pz.malla.material as THREE.MeshBasicMaterial | THREE.MeshBasicMaterial[];
      const lista = Array.isArray(mm) ? mm : [mm];
      for (const x of lista) {
        const base = x === frente ? new THREE.Color(1, 1, 1) : pz.base;
        if (pz.emite) x.color.copy(base).multiplyScalar(enc ? 1.25 : 0.45);
        else x.color.copy(base).multiply(luz);
        if (quema > 0) x.color.lerp(fuego, Math.min(1, quema * 1.6)).multiplyScalar(1 - 0.5 * quema);
        if (aparece < 1) x.color.lerp(blanco, 1 - aparece);
        x.opacity = opac * Math.min(1, aparece * 2);
      }
    }
    void lampara;
    (objeto.material as THREE.MeshBasicMaterial).color.copy(luz).multiplyScalar(1.1);
    (sombra.material as THREE.MeshBasicMaterial).opacity = 0.45 * opac * aparece;
  });
  return <primitive object={m.raiz} />;
};
