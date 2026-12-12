// Escena 3D: el cielo (sol, luna y estrellas), los bloques de la obra según la etapa (aparecen con un pequeño rebote),
// el corte de maqueta (se ve el subsuelo y el interior de la casa), la cueva oscura con luz de antorchas, grietas,
// madera que arde, el rayo, la lluvia, halos de luz, partículas (fragmentos, polvo, nubes, llamas, explosión, confeti…),
// Pico y los monstruos (zombis, enderman, phantoms, creeper y arañas).
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { TIPOS, geoCajas, geoForma, materialTipo, type NombreTipo, type TipoBloque } from "./bloques";
import { BLOQUES, LUCES_FIJAS, clave, type Bloque } from "./mapa";
import { Zombi3D } from "./Zombi3D";
import { Ender3D } from "./Ender3D";
import { Phantom3D } from "./Phantom3D";
import { Creeper3D } from "./Creeper3D";
import { Arana3D } from "./Arana3D";
import { configurarCamara } from "./camara";
import { pintaGrieta, textura, texturaHalo } from "./texturas";
import { Pico3D } from "./Pico3D";
import { geoObjeto } from "./objetos";
import { cieloDe, lucesDe, luzEn } from "./luz";
import type { Emisor, Plano, V3 } from "./tipos";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => { const p = clamp(x); return p * p * (3 - 2 * p); };

const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _P = new THREE.Vector3(), _S = new THREE.Vector3();
const _C = new THREE.Color();
const CERO = new THREE.Matrix4().makeScale(0, 0, 0);

// ---------------------------------------------------------------- cámara y niebla
const Camara: React.FC<{ plano: Plano; w: number; h: number }> = ({ plano, w, h }) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => { configurarCamara(cam, plano, w, h); });
  return null;
};

const Niebla: React.FC<{ plano: Plano }> = ({ plano }) => {
  const scene = useThree((s) => s.scene);
  const cosas = useMemo(() => ({ fondo: new THREE.Color(), niebla: new THREE.Fog("#000000", 10, 40) }), []);
  useLayoutEffect(() => {
    if (plano.fondo) {
      // bajo tierra: todo lo lejano se pierde en la oscuridad
      cosas.fondo.set(plano.fondo);
      cosas.niebla.color.copy(cosas.fondo);
      const [a, b] = plano.niebla ?? [7, 30];
      cosas.niebla.near = a; cosas.niebla.far = b;
    } else {
      const c = cieloDe(plano.hora ?? 0.4);
      cosas.fondo.copy(c.horizonte);
      cosas.niebla.color.copy(c.horizonte);
      const [a, b] = plano.niebla ?? [40, 130];
      cosas.niebla.near = a; cosas.niebla.far = b;
    }
    scene.background = cosas.fondo;
    scene.fog = cosas.niebla;
  });
  return null;
};

// ---------------------------------------------------------------- cielo: cúpula con degradado, estrellas, luna y sol
const Cielo: React.FC<{ f: number; plano: Plano }> = ({ f, plano }) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const cosas = useMemo(() => {
    const grupo = new THREE.Group();
    // cúpula
    const cupula = new THREE.SphereGeometry(460, 48, 24);
    cupula.setAttribute("color", new THREE.BufferAttribute(new Float32Array(cupula.getAttribute("position").count * 3), 3));
    const domo = new THREE.Mesh(cupula, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    // estrellas
    const n = 700, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), base: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 43758.5453;
      const u = a - Math.floor(a), v = b - Math.floor(b);
      const th = u * Math.PI * 2, y = 0.06 + 0.94 * v * v;
      const r = Math.sqrt(1 - y * y);
      pos.set([Math.cos(th) * r * 420, y * 420, Math.sin(th) * r * 420], i * 3);
      base.push(0.35 + 0.65 * ((Math.sin(i * 3.7) * 9999) % 1 + 1) % 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const estrellas = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.6, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    // luna y sol (cuadrados) con su halo
    const disco = (t: string, tam: number, color: THREE.Color) => new THREE.Mesh(new THREE.PlaneGeometry(tam, tam), new THREE.MeshBasicMaterial({ map: textura(t), transparent: true, fog: false, depthWrite: false, color }));
    const luna = disco("luna", 32, new THREE.Color(1.15, 1.15, 1.1));
    luna.userData.tam = 1;
    const sol = disco("sol", 40, new THREE.Color(1.2, 1.15, 1.05));
    const halo = (color: string, tam: number) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color, transparent: true, opacity: 0.4, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
      s.scale.set(tam, tam, 1); return s;
    };
    const haloLuna = halo("#8FA6FF", 130), haloSol = halo("#FFC46B", 260);
    for (const o of [domo, estrellas, luna, sol, haloLuna, haloSol]) { o.frustumCulled = false; o.renderOrder = -10; grupo.add(o); }
    return { grupo, domo, cupula, estrellas, luna, sol, haloLuna, haloSol, col, base, g };
  }, []);
  useLayoutEffect(() => {
    const { grupo, cupula, estrellas, luna, sol, haloLuna, haloSol, col, base, g } = cosas;
    grupo.position.copy(cam.position);
    // bajo tierra no se ve el cielo
    grupo.visible = !plano.fondo;
    const c = cieloDe(plano.hora ?? 0.9);
    // degradado de la cúpula: horizonte → cénit, con el resplandor del sol en el horizonte al amanecer
    const p = cupula.getAttribute("position") as THREE.BufferAttribute;
    const cc = cupula.getAttribute("color") as THREE.BufferAttribute;
    const sx = c.dirSol.x, sz = c.dirSol.z, sl = Math.hypot(sx, sz) || 1;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) / 460, y = p.getY(i) / 460, z = p.getZ(i) / 460;
      const alto = Math.pow(Math.max(0, y), 0.55);
      _C.copy(c.horizonte).lerp(c.cenit, alto);
      if (y < 0) _C.multiplyScalar(0.75);
      const hl = Math.hypot(x, z) || 1;
      const haciaSol = Math.max(0, (x * sx + z * sz) / (hl * sl));
      const resplandor = c.crepusculo * Math.pow(haciaSol, 3) * Math.pow(1 - Math.min(1, Math.abs(y) * 1.6), 2);
      _C.r += resplandor * 1.0; _C.g += resplandor * 0.5; _C.b += resplandor * 0.15;
      cc.setXYZ(i, _C.r, _C.g, _C.b);
    }
    cc.needsUpdate = true;
    // estrellas: titilan y se apagan al amanecer
    for (let i = 0; i < base.length; i++) {
      const k = base[i] * (0.75 + 0.25 * Math.sin(f * 0.15 + i * 1.7)) * c.noche;
      col.set([k * 0.9, k * 0.92, k], i * 3);
    }
    (g.getAttribute("color") as THREE.BufferAttribute).needsUpdate = true;
    estrellas.visible = c.noche > 0.01;
    // luna
    const dl = plano.luna ? new THREE.Vector3(...plano.luna).normalize() : c.dirSol.clone().multiplyScalar(-1);
    luna.position.copy(dl.clone().multiplyScalar(400)); haloLuna.position.copy(luna.position);
    luna.lookAt(0, 0, 0);
    const tl = plano.lunaTam ?? 1;
    luna.scale.setScalar(tl);
    // la luna grande, un poco menos brillante para que se vean sus manchas
    (luna.material as THREE.MeshBasicMaterial).color.setScalar(Math.max(0.78, 1.15 - 0.18 * (tl - 1))); haloLuna.scale.set(130 * (0.6 + 0.4 * tl), 130 * (0.6 + 0.4 * tl), 1);
    (luna.material as THREE.MeshBasicMaterial).opacity = 0.25 + 0.75 * c.noche;
    (haloLuna.material as THREE.SpriteMaterial).opacity = 0.42 * c.noche / Math.max(1, (plano.lunaTam ?? 1) * 0.9);
    luna.visible = haloLuna.visible = dl.y > -0.05;
    // sol
    sol.position.copy(c.dirSol.clone().multiplyScalar(400)); haloSol.position.copy(sol.position);
    sol.lookAt(0, 0, 0);
    sol.visible = haloSol.visible = c.dirSol.y > -0.12;
    (haloSol.material as THREE.SpriteMaterial).opacity = 0.35 + 0.4 * c.crepusculo;
  });
  return <primitive object={cosas.grupo} />;
};

// ---------------------------------------------------------------- bloques (una malla instanciada por tipo)
const GRUPOS = (() => {
  const m = new Map<NombreTipo, Bloque[]>();
  for (const b of BLOQUES) { const g = m.get(b.tipo) ?? []; g.push(b); m.set(b.tipo, g); }
  return m;
})();

/** Luz ambiente de la cueva (casi negra) y la de un punto: bajo el suelo, la de la cueva. */
const AMB_CUEVA: [number, number, number] = [0.07, 0.07, 0.1];
const enZona = (plano: Plano, x: number, y: number, z: number) => {
  const zc = plano.zonaCueva;
  return !!zc && x >= zc[0] - 0.5 && x <= zc[3] + 0.5 && y >= zc[1] && y <= zc[4] + 1 && z >= zc[2] - 0.5 && z <= zc[5] + 0.5;
};
export const ambienteEn = (plano: Plano, p: V3): [number, number, number] =>
  enZona(plano, p[0], p[1] + 0.5, p[2]) ? (plano.ambCueva ?? AMB_CUEVA) : (plano.ambiente ?? cieloDe(plano.hora ?? 0.5).ambiente);

/** ¿Existe el bloque en este plano? Devuelve 0 (no está) o su tamaño (rebote al aparecer). */
const presencia = (b: Bloque, plano: Plano, tags: Set<string>) => {
  const et = plano.etapa, ob = plano.obra;
  if (b.tag && !tags.has(b.tag)) return 0;
  if (b.notag && tags.has(b.notag)) return 0;
  const o = b.orden ?? 0;
  if (b.e1 !== undefined && (et > b.e1 || (et === b.e1 && (ob === undefined || o < ob)))) return 0;
  if (b.e0 !== undefined) {
    if (et < b.e0) return 0;
    if (et === b.e0 && ob !== undefined) {
      if (o >= ob) return 0;
      // rebote: crece deprisa, se pasa un poco y vuelve
      const t = clamp((ob - o) / 0.045);
      return t >= 1 ? 1 : 0.35 + 0.65 * t + 0.12 * Math.sin(t * Math.PI);
    }
  }
  return 1;
};

const NARANJA = new THREE.Color(1.3, 0.55, 0.15);
const Bloques: React.FC<{ f: number; plano: Plano }> = ({ f, plano }) => {
  const refs = useRef(new Map<NombreTipo, THREE.InstancedMesh>());
  useLayoutEffect(() => {
    const luces = lucesDe(plano, f);
    const amb = plano.ambiente ?? cieloDe(plano.hora ?? 0.5).ambiente;
    const ambC = plano.ambCueva ?? AMB_CUEVA;
    const quitados = new Set(plano.quitados ?? []);
    const tags = new Set(plano.tags ?? []);
    const corte = plano.corte, corteX = plano.corteX;
    const arden = new Map((plano.arden ?? []).map((a) => [clave(a.en[0], a.en[1], a.en[2]), a.k]));
    for (const [tipo, lista] of GRUPOS) {
      const malla = refs.current.get(tipo);
      if (!malla) continue;
      const t: TipoBloque = TIPOS[tipo];
      for (let k = 0; k < lista.length; k++) {
        const b = lista[k];
        const tam = (corte !== undefined && b.z > corte) || (corteX !== undefined && b.x > corteX) ? 0 : presencia(b, plano, tags);
        if (tam <= 0 || (quitados.size && quitados.has(clave(b.x, b.y, b.z)))) { malla.setMatrixAt(k, CERO); continue; }
        _M.compose(_P.set(b.x, b.y + 0.5, b.z), _Q.identity(), _S.set(tam, tam, tam));
        malla.setMatrixAt(k, _M);
        if (t.luz) _C.setRGB(1.05 + 0.06 * Math.sin(f * 0.2 + b.x + b.z), 1, 1);
        else luzEn(b.x, b.y + 0.5, b.z, enZona(plano, b.x, b.y + 0.5, b.z) ? ambC : amb, luces, _C);
        if (b.sombra) _C.multiplyScalar(b.sombra);
        // madera que arde: primero brilla en naranja y luego se queda negra
        if (arden.size) {
          const q = arden.get(clave(b.x, b.y, b.z));
          if (q !== undefined && q > 0) {
            _C.lerp(NARANJA, Math.min(1, q * 2) * (1 - q) * (0.8 + 0.2 * Math.sin(f * 0.9 + b.id)));
            _C.multiplyScalar(1 - 0.75 * q);
          }
        }
        malla.setColorAt(k, _C);
      }
      malla.instanceMatrix.needsUpdate = true;
      if (malla.instanceColor) malla.instanceColor.needsUpdate = true;
    }
  });
  return (
    <>
      {[...GRUPOS].map(([tipo, lista]) => (
        <instancedMesh key={tipo} ref={(m) => { if (m) refs.current.set(tipo, m); }}
          args={[geoForma(TIPOS[tipo].forma), materialTipo(tipo), lista.length]} frustumCulled={false}
          renderOrder={(TIPOS[tipo] as TipoBloque).transparente ? 5 : 0} />
      ))}
    </>
  );
};

// ---------------------------------------------------------------- el rayo: una línea quebrada de luz del cielo al suelo
const Rayo: React.FC<{ plano: Plano }> = ({ plano }) => {
  const cosas = useMemo(() => {
    const grupo = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({ color: "#EAF2FF", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const matN = new THREE.MeshBasicMaterial({ color: "#7FA8FF", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0.4 });
    // tramos en zigzag (de arriba abajo), con dos ramas
    const pts: V3[] = [[0, 34, 0]];
    for (let i = 1; i <= 14; i++) pts.push([Math.sin(i * 2.7) * 1.3 * (1 - i / 16), 34 - i * (34 / 14), Math.cos(i * 1.9) * 0.9 * (1 - i / 16)]);
    pts[pts.length - 1] = [0, 0, 0];
    const tramo = (a: V3, b: V3, grosor: number, m: THREE.Material) => {
      const va = new THREE.Vector3(...a), vb = new THREE.Vector3(...b);
      const largo = va.distanceTo(vb);
      const malla = new THREE.Mesh(new THREE.BoxGeometry(grosor, largo, grosor), m);
      malla.position.copy(va).add(vb).multiplyScalar(0.5);
      malla.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
      grupo.add(malla);
    };
    for (let i = 0; i < pts.length - 1; i++) { tramo(pts[i], pts[i + 1], 0.22, mat); tramo(pts[i], pts[i + 1], 0.9, matN); }
    for (const [i0, dx] of [[4, 1], [8, -1]] as const) {
      let p = pts[i0];
      for (let k = 0; k < 4; k++) { const q: V3 = [p[0] + dx * (0.9 + 0.3 * k), p[1] - 1.6, p[2] + 0.4 * Math.sin(k * 3)]; tramo(p, q, 0.12, mat); p = q; }
    }
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: "#BFD4FF", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    halo.scale.set(7, 7, 1); grupo.add(halo);
    grupo.traverse((o) => { o.frustumCulled = false; o.renderOrder = 12; });
    return { grupo, mat, matN, halo };
  }, []);
  useLayoutEffect(() => {
    const r = plano.rayo;
    cosas.grupo.visible = !!r && r.k > 0.01;
    if (!r) return;
    cosas.grupo.position.set(...r.en);
    // parpadea al apagarse
    const k = r.k * (r.k < 0.6 ? 0.6 + 0.4 * Math.sin(r.k * 40) : 1);
    cosas.mat.opacity = Math.min(1, k * 1.3);
    cosas.matN.opacity = 0.45 * k;
    (cosas.halo.material as THREE.SpriteMaterial).opacity = 0.9 * k;
  });
  return <primitive object={cosas.grupo} />;
};

// ---------------------------------------------------------------- lluvia: rayitas que caen alrededor de lo que mira la cámara
const Lluvia: React.FC<{ f: number; plano: Plano }> = ({ f, plano }) => {
  const N = 900;
  const cosas = useMemo(() => {
    const malla = new THREE.InstancedMesh(new THREE.BoxGeometry(0.025, 0.7, 0.025), new THREE.MeshBasicMaterial({ color: "#9FB8D8", transparent: true, opacity: 0.45, depthWrite: false }), N);
    malla.frustumCulled = false; malla.renderOrder = 8;
    return { malla };
  }, []);
  useLayoutEffect(() => {
    const k = plano.lluvia ?? 0;
    const { malla } = cosas;
    malla.visible = k > 0.01;
    if (!malla.visible) return;
    const c = plano.mira;
    const n = Math.floor(N * Math.min(1, k));
    for (let i = 0; i < N; i++) {
      if (i >= n) { malla.setMatrixAt(i, CERO); continue; }
      const r1 = az(i, 1, 70), r2 = az(i, 2, 70), r3 = az(i, 3, 70);
      const alto = 16, vel = 0.9 + 0.3 * r3;
      const y = c[1] + 9 - (((f * vel + r3 * alto) % alto) + alto) % alto;
      _M.compose(_P.set(c[0] + (r1 - 0.5) * 34, y, c[2] + (r2 - 0.5) * 34), _Q.setFromEuler(_E.set(0.08, 0, 0.05)), _S.set(1, 1, 1));
      malla.setMatrixAt(i, _M);
    }
    malla.instanceMatrix.needsUpdate = true;
  });
  return <primitive object={cosas.malla} />;
};

// ---------------------------------------------------------------- grietas sobre los bloques que se están picando
const MAX_GRIETAS = 3;
const Grietas: React.FC<{ plano: Plano }> = ({ plano }) => {
  const cosas = useMemo(() => {
    const geo = geoCajas([[-0.506, -0.506, -0.506, 0.506, 0.506, 0.506]], 3, true);
    const etapas = [1, 2, 3, 4].map((n) => textura(`grieta${n}`, pintaGrieta(n)));
    const mallas = Array.from({ length: MAX_GRIETAS }, () => {
      const m = new THREE.MeshBasicMaterial({ map: etapas[0], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      const malla = new THREE.Mesh(geo, m); malla.renderOrder = 6; return malla;
    });
    const grupo = new THREE.Group(); for (const m of mallas) grupo.add(m);
    return { grupo, mallas, etapas };
  }, []);
  useLayoutEffect(() => {
    const lista = plano.grietas ?? [];
    cosas.mallas.forEach((malla, i) => {
      const g = lista[i];
      malla.visible = !!g && g.k > 0.02;
      if (!g || !malla.visible) return;
      malla.position.set(g.en[0], g.en[1] + 0.5, g.en[2]);
      const m = malla.material as THREE.MeshBasicMaterial;
      m.map = cosas.etapas[Math.min(3, Math.floor(g.k * 4))];
    });
  });
  return <primitive object={cosas.grupo} />;
};

// ---------------------------------------------------------------- halos de luz (faroles)
const Halos: React.FC<{ f: number; plano: Plano }> = ({ f, plano }) => {
  const cosas = useMemo(() => {
    const max = 32;
    const pos = new Float32Array(max * 3), col = new Float32Array(max * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const puntos = new THREE.Points(g, new THREE.PointsMaterial({ map: texturaHalo(), size: 3.0, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    puntos.frustumCulled = false;
    return { puntos, pos, col, g, max };
  }, []);
  useLayoutEffect(() => {
    const { pos, col, g, max } = cosas;
    const noche = cieloDe(plano.hora ?? 0.9).noche;
    const luces = [...LUCES_FIJAS, ...(plano.luces ?? [])].slice(0, max);
    for (let i = 0; i < max; i++) {
      const l = luces[i];
      if (!l || l.halo === false) { col.set([0, 0, 0], i * 3); continue; }
      const fl = 1 - (l.parpadeo ?? 0) * (0.5 + 0.5 * Math.sin(f * 0.9 + l.pos[0] * 3.1));
      const k = 0.32 * Math.min(1.2, l.fuerza) * fl * (l.radio > 9 ? 0.55 : 1) * (0.35 + 0.65 * noche);
      pos.set(l.pos, i * 3);
      col.set([l.color[0] * k, l.color[1] * k, l.color[2] * k], i * 3);
    }
    (g.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    (g.getAttribute("color") as THREE.BufferAttribute).needsUpdate = true;
  });
  return <primitive object={cosas.puntos} />;
};

// ---------------------------------------------------------------- partículas
// modo: «luz» = cubito iluminado por el lugar · «propio» = cubito de su propio color (brilla en la noche)
//       «nube» = cubito transparente · «brillo» = punto de luz aditivo
type Part = { x: number; y: number; z: number; s: number; c: THREE.Color; modo: "luz" | "propio" | "nube" | "brillo"; alfa: number };
const az = (i: number, k: number, s: number) => { const v = Math.sin(i * 12.9898 + k * 78.233 + s * 37.719) * 43758.5453; return v - Math.floor(v); };
const FUEGO = ["#FFF1A0", "#FFD23F", "#FF9F1C", "#FF6A13", "#E8410C"];
const calcular = (e: Emisor, out: Part[]) => {
  const n = e.n ?? 14, sd = e.semilla ?? 1, F = e.fuerza ?? 1, R = e.radio ?? 0.4, A = e.alto ?? 1;
  const base = new THREE.Color(e.color ?? "#888888");
  for (let i = 0; i < n; i++) {
    const r = (k: number) => az(i, k, sd);
    let edad = e.edad;
    let vida = 24, x = e.pos[0], y = e.pos[1], z = e.pos[2], s = 0.1, alfa = 1;
    let modo: Part["modo"] = "luz";
    const c = base.clone();
    switch (e.tipo) {
      case "fragmentos": {
        vida = 20 + r(1) * 10; if (edad < 0 || edad > vida) continue;
        const vx = (r(2) - 0.5) * 0.12 * F, vz = (r(3) - 0.5) * 0.12 * F, vy = (0.05 + r(4) * 0.09) * F;
        x += (r(5) - 0.5) * 0.7 + vx * edad; z += (r(6) - 0.5) * 0.7 + vz * edad; y += (r(7) - 0.3) * 0.5 + vy * edad - 0.006 * edad * edad;
        s = 0.11 * (1 - suave((edad - vida * 0.6) / (vida * 0.4)));
        c.multiplyScalar(0.75 + r(8) * 0.5);
        break;
      }
      case "humo": {
        // humo continuo que sube y se disipa
        vida = 40 + r(1) * 24; edad = ((edad + r(9) * vida * 2) % vida);
        x += (r(2) - 0.5) * 2 * R + Math.sin(edad * 0.08 + i) * 0.25; z += (r(3) - 0.5) * 2 * R;
        y += edad * 0.03 * F; s = (0.14 + edad * 0.006) * A;
        alfa = 1 - suave((edad - vida * 0.45) / (vida * 0.55));
        c.set(e.color ?? "#5A5A60"); modo = "nube";
        break;
      }
      case "destellos": {
        vida = 26 + r(1) * 20; edad = ((edad + r(9) * vida * 2) % vida);
        x += (r(2) - 0.5) * 2 * R; z += (r(3) - 0.5) * 2 * R; y += (r(4) - 0.2) * 2 * R + edad * 0.01;
        s = 0.1; modo = "brillo"; alfa = Math.sin(Math.PI * edad / vida) ** 2;
        c.set(e.color ?? "#FFF4C8");
        break;
      }
      case "llamas": {
        // fuego continuo: cubitos que suben deprisa, encogen y pasan de amarillo a rojo
        vida = 12 + r(1) * 12; edad = ((edad + r(9) * vida * 3) % vida);
        const t = edad / vida;
        x += (r(2) - 0.5) * 2 * R + Math.sin(edad * 0.5 + i) * 0.05; z += (r(3) - 0.5) * 2 * R;
        y += (r(4) - 0.5) * R + t * 0.9 * F;
        s = (0.07 + 0.08 * r(5)) * (1 - t) * A; modo = "propio"; alfa = 1 - t;
        c.set(FUEGO[Math.min(FUEGO.length - 1, Math.floor(t * FUEGO.length + r(6) * 1.2))]).multiplyScalar(1.2);
        break;
      }
      case "ceniza": {
        // estallido de ceniza gris y chispas que cae despacio (un mob se consume)
        vida = 30 + r(1) * 26; if (edad < 0 || edad > vida) continue;
        const t = edad / vida, ang = r(2) * Math.PI * 2, v = (0.03 + r(3) * 0.06) * F;
        const ease = 1 - (1 - t) * (1 - t);
        x += Math.cos(ang) * (0.2 + v * vida * ease); z += Math.sin(ang) * (0.2 + v * vida * ease);
        y += (r(4) - 0.4) * 0.8 * ease - 0.012 * edad;
        s = (0.06 + 0.07 * r(5)) * (1 - t * 0.7);
        if (r(7) > 0.7) { modo = "propio"; c.set(FUEGO[Math.floor(r(8) * 3) + 1]); s *= 0.7 * (1 - t); }
        else { modo = "nube"; c.set(r(6) > 0.5 ? "#4A4A52" : "#6E6E78"); alfa = 1 - t; }
        break;
      }
      case "golpe": {
        // golpe: estrellitas que salen disparadas en todas direcciones
        vida = 10 + r(1) * 8; if (edad < 0 || edad > vida) continue;
        const t = edad / vida, ang = r(2) * Math.PI * 2, el = (r(3) - 0.3) * 1.2, v = (0.08 + r(4) * 0.08) * F;
        x += Math.cos(ang) * Math.cos(el) * v * edad; z += Math.sin(ang) * Math.cos(el) * v * edad; y += Math.sin(el) * v * edad;
        s = (0.07 + 0.05 * r(5)) * (1 - t); modo = "propio";
        c.set(r(6) > 0.5 ? "#FFFFFF" : "#FFE27A");
        break;
      }
      case "polvo": {
        // polvo al pisar fuerte o al aterrizar
        vida = 18 + r(1) * 12; if (edad < 0 || edad > vida) continue;
        const t = edad / vida, ang = r(2) * Math.PI * 2, v = (0.02 + r(3) * 0.03) * F;
        x += Math.cos(ang) * (R * r(4) + v * edad); z += Math.sin(ang) * (R * r(4) + v * edad); y += 0.05 + edad * 0.01;
        s = (0.1 + 0.08 * r(5)) * (0.6 + t); modo = "nube"; alfa = 1 - t;
        c.set(e.color ?? "#A7A3A0");
        break;
      }
      case "puf": {
        // nube blanca al morir un mob: cubitos que se abren y se desvanecen
        vida = 16 + r(1) * 10; if (edad < 0 || edad > vida) continue;
        const t = edad / vida, ang = r(2) * Math.PI * 2, el = (r(3) - 0.4) * 1.4, v = (0.03 + r(4) * 0.04) * F;
        const ease = 1 - (1 - t) * (1 - t);
        x += Math.cos(ang) * Math.cos(el) * (0.15 + v * vida * ease); z += Math.sin(ang) * Math.cos(el) * (0.15 + v * vida * ease);
        y += Math.sin(el) * (0.1 + v * vida * ease) + edad * 0.012;
        s = (0.14 + 0.1 * r(5)) * (1 - 0.5 * t); modo = "nube"; alfa = 1 - t;
        c.set(r(6) > 0.5 ? "#F2F2F2" : "#CFCFD6");
        break;
      }
      case "motas": {
        // motas de polvo que flotan despacio en el aire
        vida = 80 + r(1) * 60; edad = ((edad + r(9) * vida) % vida);
        x += (r(2) - 0.5) * 2 * R + Math.sin(edad * 0.03 + i) * 0.3; z += (r(3) - 0.5) * 2 * R; y += (r(4) - 0.5) * 2 * A + edad * 0.004;
        s = 0.05; modo = "brillo"; alfa = 0.3 * Math.sin(Math.PI * edad / vida);
        c.set(e.color ?? "#FFD9A0");
        break;
      }
      case "cae": {
        // polvo y piedrecitas que caen de las paredes que tiemblan
        vida = 22 + r(1) * 16; edad = ((edad + r(9) * vida * 2) % vida);
        x += (r(2) - 0.5) * 2 * R; z += (r(3) - 0.5) * 2 * R;
        y += -0.004 * edad * edad * F - r(4) * 0.3;
        s = r(5) > 0.6 ? 0.07 : 0.035; modo = r(5) > 0.6 ? "luz" : "nube"; alfa = 1 - edad / vida;
        c.set(e.color ?? "#9A9AA2");
        break;
      }
      case "runas": {
        // destellos violetas del encantamiento: suben en espiral alrededor de un punto
        vida = 30 + r(1) * 24; edad = ((edad + r(9) * vida * 2) % vida);
        const t = edad / vida, ang = r(2) * Math.PI * 2 + t * 3;
        x += Math.cos(ang) * R * (0.4 + 0.6 * r(3)); z += Math.sin(ang) * R * (0.4 + 0.6 * r(3)); y += (r(4) - 0.5) * A + t * 0.6 * F;
        s = 0.05 + 0.04 * r(5); modo = r(6) > 0.5 ? "propio" : "brillo"; alfa = Math.sin(Math.PI * t);
        c.set(r(7) > 0.5 ? "#C9A8FF" : "#8E6BFF").multiplyScalar(modo === "propio" ? 1.2 : 1);
        if (modo === "propio") s *= alfa;
        break;
      }
      case "explosion": {
        // explosión: un fogonazo naranja que dura poco y una nube gris y blanca que se abre y sube
        vida = 26 + r(1) * 22; if (edad < 0 || edad > vida) continue;
        const t = edad / vida, ang = r(2) * Math.PI * 2, el = (r(3) - 0.25) * 1.5, v = (0.05 + r(4) * 0.06) * F;
        const ease = 1 - (1 - t) * (1 - t);
        const rr = R * 0.3 + v * vida * ease;
        x += Math.cos(ang) * Math.cos(el) * rr; z += Math.sin(ang) * Math.cos(el) * rr; y += Math.sin(el) * rr * 0.8 + edad * 0.02;
        if (edad < 7 && r(5) > 0.45) { modo = "propio"; c.set(FUEGO[Math.floor(r(6) * 4)]).multiplyScalar(1.3); s = (0.35 + 0.3 * r(7)) * (1 - edad / 7) * A; }
        else { modo = "nube"; c.set(r(6) > 0.55 ? "#F4F4F4" : r(6) > 0.25 ? "#BDBDC4" : "#7C7C84"); s = (0.35 + 0.35 * r(7)) * (0.7 + 0.8 * t) * A; alfa = 1 - t; }
        break;
      }
      case "confeti": {
        // confeti de colores que cae girando (la celebración del castillo)
        vida = 70 + r(1) * 40; edad = ((edad + r(9) * vida * 2) % vida);
        const t = edad / vida;
        x += (r(2) - 0.5) * 2 * R + Math.sin(edad * 0.12 + i) * 0.6; z += (r(3) - 0.5) * 2 * R + Math.cos(edad * 0.1 + i) * 0.4;
        y += A * (1 - t) - 0.5;
        s = 0.12 + 0.06 * r(4); modo = "propio"; alfa = 1;
        c.set(["#FF5A5F", "#FFC23A", "#4ADE80", "#5AB8FF", "#C77DFF", "#FFFFFF"][Math.floor(r(5) * 6)]);
        break;
      }
      case "chispas": {
        // chispas de metal contra metal: salen disparadas y caen
        vida = 8 + r(1) * 9; if (edad < 0 || edad > vida) continue;
        const t = edad / vida, ang = r(2) * Math.PI * 2, el = (r(3) - 0.2) * 1.4, v = (0.09 + r(4) * 0.1) * F;
        x += Math.cos(ang) * Math.cos(el) * v * edad; z += Math.sin(ang) * Math.cos(el) * v * edad; y += Math.sin(el) * v * edad - 0.008 * edad * edad;
        s = (0.04 + 0.04 * r(5)) * (1 - t); modo = "propio";
        c.set(r(6) > 0.5 ? "#FFF6C8" : "#FFC84A").multiplyScalar(1.3);
        break;
      }
    }
    if (s <= 0.001) continue;
    out.push({ x, y, z, s, c, modo, alfa });
  }
};

const Particulas: React.FC<{ f: number; plano: Plano }> = ({ f, plano }) => {
  const MAX = 900;
  const cosas = useMemo(() => {
    const geo = geoCajas([[-0.5, -0.5, -0.5, 0.5, 0.5, 0.5]]);
    const solidos = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: "#ffffff", vertexColors: true }), MAX);
    const propios = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: "#ffffff", fog: false }), MAX);
    const nubes = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: "#ffffff", vertexColors: true, transparent: true, opacity: 0.5, depthWrite: false }), MAX);
    const pos = new Float32Array(MAX * 3), col = new Float32Array(MAX * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const brillos = new THREE.Points(g, new THREE.PointsMaterial({ map: texturaHalo(), size: 0.55, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    for (const o of [solidos, propios, nubes, brillos]) o.frustumCulled = false;
    propios.renderOrder = 11;
    return { solidos, propios, nubes, brillos, pos, col, g };
  }, []);
  useLayoutEffect(() => {
    const { solidos, propios, nubes, pos, col, g } = cosas;
    const lista: Part[] = [];
    for (const e of plano.particulas ?? []) calcular(e, lista);
    const luces = lucesDe(plano, f), amb = plano.ambiente ?? cieloDe(plano.hora ?? 0.9).ambiente;
    let a = 0, p = 0, b = 0, c = 0;
    for (const q of lista) {
      if (q.modo === "brillo") {
        if (c >= MAX) continue;
        pos.set([q.x, q.y, q.z], c * 3);
        col.set([q.c.r * q.alfa, q.c.g * q.alfa, q.c.b * q.alfa], c * 3);
        c++;
        continue;
      }
      _M.compose(_P.set(q.x, q.y, q.z), _Q.setFromEuler(_E.set(q.x * 3, q.y * 2, 0)), _S.setScalar(q.s * (q.modo === "nube" ? Math.max(0.2, q.alfa) : 1)));
      if (q.modo === "propio") {
        if (p >= MAX) continue;
        propios.setMatrixAt(p, _M); propios.setColorAt(p, q.c); p++;
        // un halo suave alrededor de las partículas que brillan
        if (c < MAX && q.s > 0.05) { pos.set([q.x, q.y, q.z], c * 3); col.set([q.c.r * 0.35 * q.alfa, q.c.g * 0.35 * q.alfa, q.c.b * 0.35 * q.alfa], c * 3); c++; }
        continue;
      }
      const nube = q.modo === "nube";
      const malla = nube ? nubes : solidos;
      const idx = nube ? b++ : a++;
      if (idx >= MAX) continue;
      malla.setMatrixAt(idx, _M);
      luzEn(q.x, q.y, q.z, enZona(plano, q.x, q.y, q.z) ? (plano.ambCueva ?? AMB_CUEVA) : amb, luces, _C);
      malla.setColorAt(idx, _C.multiply(q.c).multiplyScalar(nube ? 1.4 : 1.15));
    }
    for (let i = a; i < MAX; i++) solidos.setMatrixAt(i, CERO);
    for (let i = p; i < MAX; i++) propios.setMatrixAt(i, CERO);
    for (let i = b; i < MAX; i++) nubes.setMatrixAt(i, CERO);
    for (let i = c; i < MAX; i++) col.set([0, 0, 0], i * 3);
    for (const m of [solidos, propios, nubes]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    (g.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    (g.getAttribute("color") as THREE.BufferAttribute).needsUpdate = true;
  });
  return <><primitive object={cosas.solidos} /><primitive object={cosas.propios} /><primitive object={cosas.nubes} /><primitive object={cosas.brillos} /></>;
};

// ---------------------------------------------------------------- personajes con la luz del lugar
const luzPersonaje = (plano: Plano, f: number, p: V3, alto: number, minimo: [number, number, number], out: THREE.Color) => {
  luzEn(p[0], p[1] + alto, p[2], ambienteEn(plano, p), lucesDe(plano, f, false), out);
  out.r = Math.max(out.r, minimo[0]); out.g = Math.max(out.g, minimo[1]); out.b = Math.max(out.b, minimo[2]);
  return out;
};
const PicoIluminado: React.FC<{ plano: Plano; f: number; voz: number }> = ({ plano, f, voz }) => {
  const e = plano.pico!;
  const luz = useMemo(() => new THREE.Color(), []);
  luzPersonaje(plano, f, e.pos, 1.2, [0.16, 0.16, 0.2], luz);
  if (e.lampara) { luz.r = Math.max(luz.r, 0.5); luz.g = Math.max(luz.g, 0.48); luz.b = Math.max(luz.b, 0.46); }
  return <Pico3D e={e} f={f} voz={voz} luz={luz} />;
};
const ZombiIluminado: React.FC<{ plano: Plano; f: number; i: number }> = ({ plano, f, i }) => {
  const e = plano.zombis![i];
  const luz = useMemo(() => new THREE.Color(), []);
  luzPersonaje(plano, f, e.pos, 1.2, [0.22, 0.24, 0.28], luz);
  return <Zombi3D e={{ zombi: 1, ...e }} f={f} luz={luz} />;
};
const EnderIluminado: React.FC<{ plano: Plano; f: number }> = ({ plano, f }) => {
  const e = plano.ender!;
  const luz = useMemo(() => new THREE.Color(), []);
  luzPersonaje(plano, f, e.pos, 1.6, [0.3, 0.3, 0.34], luz);
  return <Ender3D e={e} f={f} luz={luz} />;
};
const PhantomIluminado: React.FC<{ plano: Plano; f: number; i: number }> = ({ plano, f, i }) => {
  const e = plano.phantoms![i];
  const luz = useMemo(() => new THREE.Color(), []);
  luzPersonaje(plano, f, e.pos, 0, [0.42, 0.44, 0.6], luz);
  return <Phantom3D e={e} f={f} luz={luz} />;
};
const CreeperIluminado: React.FC<{ plano: Plano; f: number; i: number }> = ({ plano, f, i }) => {
  const e = plano.creepers![i];
  const luz = useMemo(() => new THREE.Color(), []);
  luzPersonaje(plano, f, e.pos, 1, [0.3, 0.3, 0.32], luz);
  return <Creeper3D e={e} f={f} luz={luz} />;
};
const AranaIluminada: React.FC<{ plano: Plano; f: number; i: number }> = ({ plano, f, i }) => {
  const e = plano.aranas![i];
  const luz = useMemo(() => new THREE.Color(), []);
  luzPersonaje(plano, f, e.pos, 0.5, [0.3, 0.28, 0.28], luz);
  return <Arana3D e={e} f={f} luz={luz} />;
};

// ---------------------------------------------------------------- objetos sueltos: flotan, giran y brillan
const ObjetoSuelto: React.FC<{ plano: Plano; f: number; i: number }> = ({ plano, f, i }) => {
  const cosas = useMemo(() => {
    const grupo = new THREE.Group();
    const malla = new THREE.Mesh(geoObjeto("membrana"), new THREE.MeshBasicMaterial({ vertexColors: true, color: "#ffffff", transparent: true }));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: "#FFF2C8", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    grupo.add(halo); grupo.add(malla);
    return { grupo, malla, halo };
  }, []);
  useLayoutEffect(() => {
    const e = plano.objetos![i];
    const { grupo, malla, halo } = cosas;
    const ap = e.aparece ?? 1, esc = (e.escala ?? 1) * (0.3 + 0.7 * Math.min(1, ap));
    grupo.visible = ap > 0.01;
    malla.geometry = geoObjeto(e.nombre);
    grupo.position.set(e.pos[0], e.pos[1] + 0.08 * Math.sin(f / 9 + i), e.pos[2]);
    malla.rotation.set(0, e.giro, 0);
    malla.scale.setScalar(esc);
    const m = malla.material as THREE.MeshBasicMaterial;
    luzEn(e.pos[0], e.pos[1], e.pos[2], ambienteEn(plano, e.pos), lucesDe(plano, f, false), _C);
    const b = e.brillo ?? 0;
    m.color.setRGB(Math.max(_C.r, 0.45 + 0.4 * b), Math.max(_C.g, 0.45 + 0.4 * b), Math.max(_C.b, 0.5 + 0.4 * b));
    m.opacity = Math.min(1, ap * 1.5);
    const hm = halo.material as THREE.SpriteMaterial;
    hm.opacity = 0.55 * b * Math.min(1, ap) * (0.85 + 0.15 * Math.sin(f / 4));
    halo.scale.setScalar(esc * 2.2);
  });
  return <primitive object={cosas.grupo} />;
};
const MAX_OBJETOS = 3;

const lista = (n: number, hay: unknown[] | undefined, fn: (i: number) => React.ReactNode) => Array.from({ length: n }, (_, i) => (hay && hay[i] ? fn(i) : null));

// ---------------------------------------------------------------- todo junto
export const Mundo: React.FC<{ f: number; plano: Plano; w: number; h: number; voz: number }> = ({ f, plano, w, h, voz }) => (
  <>
    <Camara plano={plano} w={w} h={h} />
    <Niebla plano={plano} />
    <Cielo f={f} plano={plano} />
    <Bloques f={f} plano={plano} />
    <Grietas plano={plano} />
    <Halos f={f} plano={plano} />
    <Particulas f={f} plano={plano} />
    <Rayo plano={plano} />
    <Lluvia f={f} plano={plano} />
    {plano.pico && <PicoIluminado plano={plano} f={f} voz={voz} />}
    {plano.ender && <EnderIluminado plano={plano} f={f} />}
    {lista(MAX_OBJETOS, plano.objetos, (i) => <ObjetoSuelto key={`o${i}`} plano={plano} f={f} i={i} />)}
    {lista(6, plano.zombis, (i) => <ZombiIluminado key={`z${i}`} plano={plano} f={f} i={i} />)}
    {lista(6, plano.phantoms, (i) => <PhantomIluminado key={`p${i}`} plano={plano} f={f} i={i} />)}
    {lista(3, plano.creepers, (i) => <CreeperIluminado key={`c${i}`} plano={plano} f={f} i={i} />)}
    {lista(6, plano.aranas, (i) => <AranaIluminada key={`a${i}`} plano={plano} f={f} i={i} />)}
  </>
);
