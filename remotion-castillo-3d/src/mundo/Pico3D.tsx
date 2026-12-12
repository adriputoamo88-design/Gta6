// «Pico», el minero protagonista: personaje ORIGINAL hecho de bloques (el mismo de los vídeos anteriores del canal).
// Casco turquesa con lámpara, barba castaña, chaleco naranja con bandas reflectantes y camisa azul.
// Mueve la boca con la voz y parpadea. Puede poner cara de susto, de cansado (con ojeras), bostezar, dormir tumbado en la cama,
// llevar un bloque en la mano y ponerse rojo cuando le golpean.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { geoCajas, type Caja } from "./bloques";
import { pintaCaraDe, textura, texturaHalo, type CaraPico } from "./texturas";
import { geoObjeto, type NombreObjeto } from "./objetos";
import type { BloqueMano, EstadoPico } from "./tipos";

export const COLORES_PICO = {
  piel: "#C98C62", casco: "#1FB3C4", cascoS: "#168A98", lampara: "#FFF1B8", chaleco: "#FF7A21", chalecoS: "#D9600F",
  banda: "#E9F2F5", camisa: "#3F6FA8", guante: "#8B5A2B", peto: "#2C3E66", bota: "#3A2A20", cinturon: "#5A3D22",
  hebilla: "#D9B45A", barba: "#5A3522",
};
const C = COLORES_PICO;

type Pieza = { malla: THREE.Mesh; base: THREE.Color; emite?: boolean };
const mat = (hex: string) => new THREE.MeshBasicMaterial({ color: hex, vertexColors: true, transparent: true });

/** Cómo se coge cada objeto: posición del punto de agarre en el sprite (píxeles) y giro. */
const AGARRE: Record<NombreObjeto, { px: [number, number]; giroY: number; escala: number; inclina: number }> = {
  pico: { px: [3, 12], giroY: -Math.PI / 2, escala: 0.95, inclina: 0.25 },
  picoHierro: { px: [3, 12], giroY: -Math.PI / 2, escala: 0.95, inclina: 0.25 },
  diamante: { px: [8, 8], giroY: 0, escala: 0.5, inclina: 0 },
  armadura: { px: [8, 6], giroY: 0, escala: 0.6, inclina: 0 },
  netherita: { px: [8, 8], giroY: 0, escala: 0.5, inclina: 0 },
  cubo: { px: [8, 1], giroY: -0.35, escala: 0.62, inclina: 0 },
  bolaNieve: { px: [8, 8], giroY: 0, escala: 0.42, inclina: 0 },
  azada: { px: [3, 13], giroY: -Math.PI / 2, escala: 0.95, inclina: 0.25 },
  espada: { px: [4, 11], giroY: -Math.PI / 2, escala: 0.95, inclina: 0.25 },
  membrana: { px: [8, 8], giroY: 0, escala: 0.5, inclina: 0 },
  elitros: { px: [8, 8], giroY: 0, escala: 0.6, inclina: 0 },
};

/** Bloques que Pico puede llevar en la mano: texturas [arriba, abajo, lado] y forma. */
const BLOQUE_MANO: Record<BloqueMano, { caras: [string, string, string]; escala: [number, number, number] }> = {
  tierra: { caras: ["tierra", "tierra", "tierra"], escala: [1, 1, 1] },
  tablones: { caras: ["tablonesRoble", "tablonesRoble", "tablonesRoble"], escala: [1, 1, 1] },
  piedra: { caras: ["roca", "roca", "roca"], escala: [1, 1, 1] },
  ladrillo: { caras: ["piedraLadrillo", "piedraLadrillo", "piedraLadrillo"], escala: [1, 1, 1] },
  antorcha: { caras: ["antorcha", "antorcha", "antorcha"], escala: [0.3, 1.6, 0.3] },
  cama: { caras: ["lanaRoja", "tablonesRoble", "camaLado"], escala: [1.2, 0.6, 1.6] },
  boton: { caras: ["piedra", "piedra", "piedra"], escala: [0.6, 0.4, 0.3] },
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
    // brazos (pivote en el hombro). 0 = derecho (−x), 1 = izquierdo (+x)
    const brazos = [-1, 1].map((s) => {
      const g = new THREE.Group(); g.position.set(s * 0.39, 1.32, 0); arriba.add(g);
      caja([-0.11, -0.5, -0.12, 0.11, 0.06, 0.12], C.camisa, g);
      caja([-0.12, -0.68, -0.13, 0.12, -0.48, 0.13], C.guante, g);
      return g;
    });
    // objeto en la mano derecha
    const agarre = new THREE.Group(); agarre.position.set(0, -0.6, 0.02); brazos[0].add(agarre);
    const objeto = new THREE.Mesh(geoObjeto("pico"), new THREE.MeshBasicMaterial({ vertexColors: true, color: "#ffffff" }));
    agarre.add(objeto);
    // reflejo violeta del encantamiento, en el centro de la hoja de la espada
    const encanto = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: "#B08CFF", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    encanto.position.set(0.16, 0.16, 0); encanto.scale.set(0.9, 0.9, 1);
    objeto.add(encanto);
    // cabeza (cara en +z), barba y casco con lámpara
    const cabeza = new THREE.Group(); cabeza.position.set(0, 1.4, 0); arriba.add(cabeza);
    const nombres: CaraPico[] = ["normal", "habla", "parpado", "susto", "cansado", "cansadoHabla", "dormido", "bostezo", "contento"];
    const caras = Object.fromEntries(nombres.map((n) => [n, textura(`caraPico-${n}`, pintaCaraDe(n))])) as Record<CaraPico, THREE.DataTexture>;
    const piel = mat(C.piel), frente = new THREE.MeshBasicMaterial({ color: "#ffffff", vertexColors: true, map: caras.normal, transparent: true });
    const cabezaMalla = new THREE.Mesh(geoCajas([[-0.3, 0, -0.3, 0.3, 0.6, 0.3]], 6, true), [piel, piel, piel, piel, frente, piel]);
    cabeza.add(cabezaMalla);
    piezas.push({ malla: cabezaMalla, base: new THREE.Color(C.piel) });
    caja([-0.31, -0.03, 0.05, 0.31, 0.2, 0.31], C.barba, cabeza);
    const casco = new THREE.Group(); cabeza.add(casco);
    caja([-0.33, 0.5, -0.33, 0.33, 0.72, 0.33], C.casco, casco);
    caja([-0.36, 0.5, -0.36, 0.36, 0.55, 0.38], C.cascoS, casco);
    caja([-0.04, 0.72, -0.2, 0.04, 0.78, 0.2], C.cascoS, casco);
    const lampara = caja([-0.09, 0.56, 0.33, 0.09, 0.7, 0.41], C.lampara, casco, true);
    // un bloque de tablones claros en la mano (para la casa nueva)
    const ladrillo = new THREE.Mesh(geoCajas([[-0.15, -0.15, -0.15, 0.15, 0.15, 0.15]], 3, true), [0, 1, 2].map(() => new THREE.MeshBasicMaterial({ map: textura("tablonesRoble"), vertexColors: true, transparent: true })));
    ladrillo.position.set(0, -0.72, 0.14);
    brazos[0].add(ladrillo);
    piezas.push({ malla: ladrillo, base: new THREE.Color("#ffffff") });
    // escudo en la mano izquierda: tablones con borde de hierro y la franja naranja del chaleco de Pico
    const escudo = new THREE.Group(); arriba.add(escudo);
    caja([-0.28, -0.4, -0.035, 0.28, 0.4, 0.035], "#9A6A3A", escudo);
    caja([-0.3, 0.36, -0.045, 0.3, 0.42, 0.045], "#A9B2B8", escudo);
    caja([-0.3, -0.42, -0.045, 0.3, -0.36, 0.045], "#A9B2B8", escudo);
    caja([-0.3, -0.42, -0.045, -0.24, 0.42, 0.045], "#A9B2B8", escudo);
    caja([0.24, -0.42, -0.045, 0.3, 0.42, 0.045], "#A9B2B8", escudo);
    caja([-0.07, -0.36, 0.035, 0.07, 0.36, 0.05], C.chaleco, escudo);
    caja([-0.24, 0.02, 0.035, 0.24, 0.1, 0.05], C.chaleco, escudo);
    caja([-0.06, 0, 0.05, 0.06, 0.12, 0.07], "#D4DCE0", escudo);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: "#FFE6A0", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    halo.scale.set(1.6, 1.6, 1); halo.position.set(0, 0.63, 0.5);
    cabeza.add(halo);
    raiz.rotation.order = "YXZ";
    return { raiz, cuerpo, sup, piernas, brazos, cabeza, piezas, frente, caras, agarre, objeto, lampara, halo, sombra, ladrillo, escudo, encanto };
  }, []);

  useLayoutEffect(() => {
    const { raiz, cuerpo, sup, piernas, brazos, cabeza, piezas, frente, caras, agarre, objeto, lampara, halo, sombra, ladrillo, escudo, encanto } = m;
    const p = e.pose;
    const esc = e.escala ?? 1;
    raiz.position.set(e.pos[0], e.pos[1], e.pos[2]);
    // tumbado: gira hacia atrás desde los pies (queda boca arriba)
    const tumb = e.tumbado ?? 0;
    raiz.rotation.set(-tumb * Math.PI / 2, e.giro, 0);
    raiz.scale.set(esc, esc, esc);
    const agacha = p.agacha ?? 0;
    cuerpo.position.y = (p.salto ?? 0) - 0.14 * agacha;
    cuerpo.rotation.x = p.inclina ?? 0;
    sup.rotation.x = 0.5 * agacha;
    const [dAx, dAz] = p.brazoD ?? [0, 0.08];
    const [iAx, iAz] = p.brazoI ?? [0, 0.08];
    brazos[0].rotation.set(-dAx, 0, -dAz);
    brazos[1].rotation.set(-iAx, 0, iAz);
    piernas[0].rotation.x = -(p.piernaD ?? 0);
    piernas[1].rotation.x = -(p.piernaI ?? 0);
    const [ct, cg] = p.cabeza ?? [0, 0];
    cabeza.rotation.set(-ct, cg, 0);
    // cara (Pico no narra: la boca solo se mueve con la voz cuando no está callado)
    const parpadea = f % 89 < 4;
    const habla = !e.calla && voz > 0.3;
    const cara = e.cara ?? "normal";
    let t: CaraPico = cara === "susto" ? "susto" : cara === "dormido" ? "dormido" : cara === "bostezo" ? "bostezo" : cara === "contento" ? "contento"
      : cara === "cansado" ? (habla ? "cansadoHabla" : "cansado") : habla ? "habla" : "normal";
    if (parpadea && (cara === "normal" || cara === "cansado" || cara === "contento")) t = "parpado";
    frente.map = caras[t];
    // objeto en la mano
    ladrillo.visible = e.mano === "bloque";
    if (ladrillo.visible) {
      const t = BLOQUE_MANO[e.bloqueMano ?? "tablones"];
      (ladrillo.material as THREE.MeshBasicMaterial[]).forEach((x, i) => { x.map = textura(t.caras[i]); });
      ladrillo.scale.set(...t.escala);
    }
    objeto.visible = !!e.mano && e.mano !== "bloque";
    if (e.mano && e.mano !== "bloque") {
      const a = AGARRE[e.mano];
      objeto.geometry = geoObjeto(e.mano);
      objeto.scale.setScalar(a.escala);
      objeto.position.set(-(a.px[0] + 0.5 - 8) / 16 * a.escala, -(8 - a.px[1] - 0.5) / 16 * a.escala, 0);
      agarre.rotation.set(Math.PI / 2 - 0.35 + a.inclina, a.giroY, 0, "XYZ");
      if (e.mano === "cubo") agarre.rotation.set(0.1, a.giroY, 0);
    }
    // escudo: colgado a un lado (0) o levantado delante del pecho (1); sin escudo, no se ve
    const esc1 = e.escudo;
    escudo.visible = esc1 !== undefined;
    if (esc1 !== undefined) {
      const k = Math.max(0, Math.min(1, esc1));
      escudo.position.set(0.5 - 0.36 * k, 0.78 + 0.32 * k, 0.1 + 0.36 * k);
      escudo.rotation.set(0, 0.35 - 0.6 * k, 0.06 * (1 - k));
    }
    // lámpara
    const enc = e.lampara ? 1 : 0;
    halo.visible = enc > 0;
    (halo.material as THREE.SpriteMaterial).opacity = 0.9;
    // color: la luz del lugar (y rojo si le golpean)
    const dano = e.dano ?? 0;
    const rojo = new THREE.Color(1.25, 0.15, 0.12);
    for (const pz of piezas) {
      const mm = pz.malla.material as THREE.MeshBasicMaterial | THREE.MeshBasicMaterial[];
      const lista = Array.isArray(mm) ? mm : [mm];
      for (const x of lista) {
        const base = x === frente ? new THREE.Color(1, 1, 1) : pz.base;
        if (pz.emite) x.color.copy(base).multiplyScalar(enc ? 1.25 : 0.45);
        else x.color.copy(base).multiply(luz).multiplyScalar(1 - 0.18 * (e.mojado ?? 0));
        if (dano > 0) x.color.lerp(rojo, Math.min(1, dano) * 0.75);
      }
    }
    void lampara;
    // el objeto de la mano: con la luz del lugar y, si está encantado, un brillo violeta que va y viene
    const om = (objeto.material as THREE.MeshBasicMaterial).color.copy(luz).multiplyScalar(1.1);
    const enc2 = e.encanto ?? 0;
    if (enc2 > 0) om.lerp(new THREE.Color(0.95, 0.62, 1.6), enc2 * (0.35 + 0.25 * Math.sin(f * 0.3)));
    encanto.visible = enc2 > 0.01;
    (encanto.material as THREE.SpriteMaterial).opacity = 0.8 * enc2 * (0.75 + 0.25 * Math.sin(f * 0.37));
    // sin sombra cuando está en el agua
    sombra.visible = !e.mojado;
    (sombra.material as THREE.MeshBasicMaterial).opacity = 0.45 * (1 - tumb);
  });
  return <primitive object={m.raiz} />;
};
