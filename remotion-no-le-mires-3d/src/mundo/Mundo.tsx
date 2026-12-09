// Escena 3D: cielo del atardecer a la noche (sol, luna y estrellas), niebla, bloques con luz de bloque, el río, halos de luz,
// partículas (las del enderman, el teletransporte y el agua), Pico y el enderman.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { TIPOS, geoCajas, geoForma, materialTipo, type NombreTipo, type TipoBloque } from "./bloques";
import { BLOQUES, LIMITES, LUCES_FIJAS, RIO, type Bloque } from "./mapa";
import { configurarCamara } from "./camara";
import { textura, texturaHalo } from "./texturas";
import { Pico3D } from "./Pico3D";
import { Ender3D } from "./Ender3D";
import { lucesDe, luzEn } from "./luz";
import type { Emisor, Plano } from "./tipos";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => { const p = clamp(x); return p * p * (3 - 2 * p); };
/** 0 → 1 pasándose un poco y volviendo (al colocar un bloque). */
const rebote = (x: number) => { const p = clamp(x) - 1; return 1 + 2.7 * p * p * p + 1.7 * p * p; };
export const AMB_NOCHE: [number, number, number] = [0.2, 0.23, 0.4];

const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _P = new THREE.Vector3(), _S = new THREE.Vector3();
const _C = new THREE.Color();
const CERO = new THREE.Matrix4().makeScale(0, 0, 0);

// ---------------------------------------------------------------- cámara, fondo y niebla
const Camara: React.FC<{ plano: Plano; w: number; h: number }> = ({ plano, w, h }) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => { configurarCamara(cam, plano, w, h); });
  return null;
};

const Fondo: React.FC<{ plano: Plano }> = ({ plano }) => {
  const scene = useThree((s) => s.scene);
  const cosas = useMemo(() => ({ fondo: new THREE.Color(), niebla: new THREE.Fog("#000000", 10, 40) }), []);
  useLayoutEffect(() => {
    cosas.fondo.set(plano.fondo ?? "#0A1026");
    cosas.niebla.color.copy(cosas.fondo);
    const [a, b] = plano.niebla ?? [22, 75];
    cosas.niebla.near = a; cosas.niebla.far = b;
    scene.background = cosas.fondo;
    scene.fog = cosas.niebla;
  });
  return null;
};

// ---------------------------------------------------------------- cielo: bóveda de color, sol y luna cuadrados y estrellas
// plano.cielo: 0 = atardecer (el sol se pone por el oeste, detrás del bosque) … 1 = noche cerrada.
const DIR_LUNA = new THREE.Vector3(0.9, 0.3, -0.6).normalize();
const DIR_SOL = new THREE.Vector3(-0.82, 0.07, -0.57).normalize();
const hexL = (h: string) => new THREE.Color(h);
/** Colores de la bóveda: [horizonte junto al sol, horizonte lejos del sol, a media altura, cénit]. */
const TARDE = ["#FF8A3D", "#D0607A", "#5E3C8E", "#1D1850"].map(hexL);
const NOCHE_C = ["#232A5C", "#1A2150", "#0F1538", "#060A1E"].map(hexL);
const Cielo: React.FC<{ f: number; cielo: number }> = ({ f, cielo }) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const cosas = useMemo(() => {
    const grupo = new THREE.Group();
    // bóveda
    const geoB = new THREE.SphereGeometry(450, 48, 24);
    const nv = geoB.getAttribute("position").count;
    const colB = new Float32Array(nv * 3);
    geoB.setAttribute("color", new THREE.BufferAttribute(colB, 3));
    const boveda = new THREE.Mesh(geoB, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
    grupo.add(boveda);
    // estrellas
    const n = 700, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), base: number[] = [];
    for (let i = 0; i < n; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 43758.5453;
      const u = a - Math.floor(a), v = b - Math.floor(b);
      const th = u * Math.PI * 2, y = 0.04 + 0.96 * v * v;
      const r = Math.sqrt(1 - y * y);
      pos.set([Math.cos(th) * r * 420, y * 420, Math.sin(th) * r * 420], i * 3);
      base.push(0.35 + 0.65 * ((Math.sin(i * 3.7) * 9999) % 1 + 1) % 1);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const estrellas = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.6, sizeAttenuation: false, vertexColors: true, fog: false, depthWrite: false, transparent: true }));
    grupo.add(estrellas);
    const luna = new THREE.Mesh(new THREE.PlaneGeometry(34, 34), new THREE.MeshBasicMaterial({ map: textura("luna"), transparent: true, fog: false, depthWrite: false, color: new THREE.Color(1.15, 1.15, 1.1) }));
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: "#8FA6FF", transparent: true, opacity: 0.42, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    halo.scale.set(130, 130, 1);
    // el sol: un cuadrado naranja con un gran halo
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({ color: "#FFD08A", transparent: true, fog: false, depthWrite: false }));
    const haloSol = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: "#FF9A4A", transparent: true, opacity: 0.8, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
    haloSol.scale.set(260, 260, 1);
    for (const o of [boveda, estrellas, luna, halo, sol, haloSol]) { o.frustumCulled = false; grupo.add(o); }
    boveda.renderOrder = -12; estrellas.renderOrder = -11; sol.renderOrder = -10; haloSol.renderOrder = -10; luna.renderOrder = -9; halo.renderOrder = -9;
    return { grupo, boveda, geoB, colB, estrellas, luna, halo, sol, haloSol, col, base, g };
  }, []);
  useLayoutEffect(() => {
    const { grupo, geoB, colB, luna, halo, sol, haloSol, col, base, g } = cosas;
    grupo.position.copy(cam.position);
    const k = clamp(cielo);
    // bóveda: mezcla de los colores según la altura y la cercanía al sol
    const P = geoB.getAttribute("position") as THREE.BufferAttribute;
    const c0 = new THREE.Color(), c1 = new THREE.Color(), dir = new THREE.Vector3();
    for (let i = 0; i < P.count; i++) {
      dir.set(P.getX(i), P.getY(i), P.getZ(i)).normalize();
      const alt = Math.max(0, dir.y);
      const cerca = Math.pow(Math.max(0, dir.dot(DIR_SOL) * 0.5 + 0.5), 3);
      const cols = (C: THREE.Color[], out: THREE.Color) => {
        out.copy(C[1]).lerp(C[0], cerca);
        if (alt < 0.35) out.lerp(C[2], suave(alt / 0.35));
        else out.copy(C[2]).lerp(C[3], suave((alt - 0.35) / 0.65));
        if (dir.y < 0) out.multiplyScalar(0.6);
        return out;
      };
      cols(TARDE, c0); cols(NOCHE_C, c1);
      c0.lerp(c1, k);
      colB.set([c0.r, c0.g, c0.b], i * 3);
    }
    (geoB.getAttribute("color") as THREE.BufferAttribute).needsUpdate = true;
    // sol: baja y se apaga al hacerse de noche
    const dSol = DIR_SOL.clone(); dSol.y -= 0.12 * k; dSol.normalize();
    sol.position.copy(dSol.clone().multiplyScalar(400)); haloSol.position.copy(sol.position);
    sol.lookAt(cam.position);
    const vSol = 1 - suave(k / 0.55);
    (sol.material as THREE.MeshBasicMaterial).opacity = vSol;
    (haloSol.material as THREE.SpriteMaterial).opacity = 0.8 * vSol;
    sol.visible = haloSol.visible = vSol > 0.01;
    // luna y estrellas: aparecen al hacerse de noche
    const p = DIR_LUNA.clone().multiplyScalar(400);
    luna.position.copy(p); halo.position.copy(p);
    luna.lookAt(cam.position);
    const vNoche = suave((k - 0.3) / 0.6);
    (luna.material as THREE.MeshBasicMaterial).opacity = 0.25 + 0.75 * vNoche;
    (halo.material as THREE.SpriteMaterial).opacity = 0.42 * vNoche;
    for (let i = 0; i < base.length; i++) {
      const b = base[i] * (0.75 + 0.25 * Math.sin(f * 0.15 + i * 1.7)) * vNoche;
      col.set([b * 0.9, b * 0.92, b], i * 3);
    }
    (g.getAttribute("color") as THREE.BufferAttribute).needsUpdate = true;
  });
  return <primitive object={cosas.grupo} />;
};

// ---------------------------------------------------------------- bloques (una malla instanciada por tipo)
const GRUPOS = (() => {
  const m = new Map<NombreTipo, Bloque[]>();
  for (const b of BLOQUES) { const g = m.get(b.tipo) ?? []; g.push(b); m.set(b.tipo, g); }
  return m;
})();

const Bloques: React.FC<{ f: number; plano: Plano }> = ({ f, plano }) => {
  const refs = useRef(new Map<NombreTipo, THREE.InstancedMesh>());
  useLayoutEffect(() => {
    const luces = lucesDe(plano, f);
    const amb = plano.ambiente ?? AMB_NOCHE;
    const prog = plano.progreso ?? {};
    for (const [tipo, lista] of GRUPOS) {
      const malla = refs.current.get(tipo);
      if (!malla) continue;
      const t: TipoBloque = TIPOS[tipo];
      for (let k = 0; k < lista.length; k++) {
        const b = lista[k];
        // bloques dinámicos: aparecen (con un pequeño rebote) cuando el progreso de su grupo llega a «desde»
        let s = 1;
        if (b.grupo) {
          const p = prog[b.grupo] ?? 0;
          const desde = b.desde ?? -Infinity, hasta = b.hasta ?? Infinity;
          if (p < desde || p >= hasta) { malla.setMatrixAt(k, CERO); continue; }
          if (Number.isFinite(desde)) s = 0.3 + 0.7 * rebote((p - desde) / 0.06);
        }
        _M.compose(_P.set(b.x, b.y + 0.5, b.z), _Q.identity(), _S.set(s, s, s));
        malla.setMatrixAt(k, _M);
        if (t.luz) _C.setRGB(1.05 + 0.06 * Math.sin(f * 0.2 + b.x + b.z), 1, 1);
        else luzEn(b.x, b.y + 0.5, b.z, amb, luces, _C);
        if (b.sombra) _C.multiplyScalar(b.sombra);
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
          args={[geoForma(TIPOS[tipo].forma), materialTipo(tipo), lista.length]} frustumCulled={false} />
      ))}
    </>
  );
};

// ---------------------------------------------------------------- el río: una sola caja de agua transparente (se dibuja al final)
const Rio: React.FC<{ f: number; plano: Plano }> = ({ f, plano }) => {
  const malla = useMemo(() => {
    const geo = geoCajas([[RIO.x0 - 0.5, RIO.fondo, LIMITES.z0 - 0.5, RIO.x1 + 0.5, RIO.superficie, LIMITES.z1 + 0.5]]);
    const mat = new THREE.MeshBasicMaterial({ map: textura("agua"), vertexColors: true, transparent: true, depthWrite: false, color: "#ffffff" });
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = 10; m.frustumCulled = false;
    return m;
  }, []);
  useLayoutEffect(() => {
    textura("agua").offset.set(f * 0.004, -f * 0.01);
    const amb = plano.ambiente ?? AMB_NOCHE;
    const c = (malla.material as THREE.MeshBasicMaterial).color;
    c.setRGB(0.15 + amb[0] * 1.5, 0.2 + amb[1] * 1.5, 0.3 + amb[2] * 1.4);
  });
  return <primitive object={malla} />;
};

// ---------------------------------------------------------------- halos de luz (ventanas y farol)
const Halos: React.FC<{ f: number; plano: Plano }> = ({ f, plano }) => {
  const cosas = useMemo(() => {
    const max = 64;
    const pos = new Float32Array(max * 3), col = new Float32Array(max * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const puntos = new THREE.Points(g, new THREE.PointsMaterial({ map: texturaHalo(), size: 3.2, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    puntos.frustumCulled = false;
    return { puntos, pos, col, g, max };
  }, []);
  useLayoutEffect(() => {
    const { pos, col, g, max } = cosas;
    const luces = [...LUCES_FIJAS, ...(plano.luces ?? [])].slice(0, max);
    for (let i = 0; i < max; i++) {
      const l = luces[i];
      if (!l || l.halo === false) { col.set([0, 0, 0], i * 3); continue; }
      const fl = 1 - (l.parpadeo ?? 0) * (0.5 + 0.5 * Math.sin(f * 0.9 + l.pos[0] * 3.1));
      const k = 0.34 * Math.min(1.2, l.fuerza) * fl * (l.radio > 9 ? 0.55 : 1);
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
const MORADOS = ["#D27BFF", "#A64DFF", "#E9B3FF", "#7E2FD0"];
const calcular = (e: Emisor, out: Part[]) => {
  const n = e.n ?? 14, sd = e.semilla ?? 1, F = e.fuerza ?? 1, R = e.radio ?? 0.4, A = e.alto ?? 2.6;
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
        vida = 46 + r(1) * 24; edad = ((edad + r(9) * vida * 2) % vida);
        x += (r(2) - 0.5) * 2 * R + Math.sin(edad * 0.08 + i) * 0.25; z += (r(3) - 0.5) * 2 * R;
        y += edad * 0.022 * F; s = 0.14 + edad * 0.005;
        alfa = 1 - suave((edad - vida * 0.5) / (vida * 0.5));
        c.set("#5A5A60"); modo = "nube";
        break;
      }
      case "destellos": {
        vida = 26 + r(1) * 20; edad = ((edad + r(9) * vida * 2) % vida);
        x += (r(2) - 0.5) * 2 * R; z += (r(3) - 0.5) * 2 * R; y += (r(4) - 0.2) * 2 * R + edad * 0.01;
        s = 0.1; modo = "brillo"; alfa = Math.sin(Math.PI * edad / vida) ** 2;
        c.set(e.color ?? "#FFF4C8");
        break;
      }
      case "gotas": {
        // gotas que salen disparadas en arco (agua que salpica hacia algo)
        vida = 22 + r(1) * 8; if (edad < 0 || edad > vida) continue;
        const ang = (r(2) - 0.5) * 0.9, v = (0.06 + r(3) * 0.05) * F;
        x += Math.cos(ang) * v * edad * (e.radio ?? 1); z += Math.sin(ang) * v * edad;
        y += (0.12 + r(4) * 0.08) * edad - 0.008 * edad * edad;
        s = 0.08 + 0.04 * r(5); modo = "propio";
        c.setRGB(0.45 + 0.2 * r(6), 0.7 + 0.2 * r(6), 1.0);
        break;
      }
      case "portal": {
        // partículas moradas del enderman: flotan a su alrededor y se mueven despacio
        vida = 40 + r(1) * 30; edad = ((edad + r(9) * vida * 3) % vida);
        const t = edad / vida, ang = r(2) * Math.PI * 2 + t * 1.5;
        const rr = R * (0.5 + 0.7 * r(3)) * (1 - 0.4 * t);
        x += Math.cos(ang) * rr; z += Math.sin(ang) * rr; y += r(4) * A + (r(5) - 0.5) * 0.6 * t;
        // nacen y se apagan encogiendo (no oscureciéndose: una partícula negra delante de la cámara se vería como un agujero)
        alfa = Math.sin(Math.PI * t); s = (0.05 + 0.04 * r(6)) * Math.min(1, alfa * 1.6); modo = "propio";
        c.set(MORADOS[Math.floor(r(7) * MORADOS.length)]).multiplyScalar(1.1);
        break;
      }
      case "estallido": {
        // teletransporte: una nube de partículas moradas sale disparada y se apaga
        vida = 16 + r(1) * 16; if (edad < 0 || edad > vida) continue;
        const t = edad / vida, ang = r(2) * Math.PI * 2, v = (0.05 + r(3) * 0.09) * F;
        const ease = 1 - (1 - t) * (1 - t);
        x += Math.cos(ang) * (0.15 + v * vida * ease); z += Math.sin(ang) * (0.15 + v * vida * ease);
        y += r(4) * A + (r(5) - 0.4) * 0.8 * ease;
        s = (0.07 + 0.06 * r(6)) * (1 - t * 0.85); modo = "propio"; alfa = 1 - t;
        c.set(MORADOS[Math.floor(r(7) * MORADOS.length)]).multiplyScalar(1.25 * (1 - t * 0.3));
        break;
      }
      case "chapuzon": {
        // salpicadura de agua: gotas que suben en corona y caen
        vida = 24 + r(1) * 14; if (edad < 0 || edad > vida) continue;
        const ang = r(2) * Math.PI * 2, v = (0.03 + r(3) * 0.06) * F;
        x += Math.cos(ang) * (v * edad + r(4) * R); z += Math.sin(ang) * (v * edad + r(4) * R);
        y += (0.12 + r(5) * 0.16) * F * edad - 0.009 * edad * edad;
        s = 0.11 * (1 - suave((edad - vida * 0.55) / (vida * 0.45))); modo = "propio";
        c.setRGB(0.55 + 0.35 * r(6), 0.75 + 0.2 * r(6), 1.0);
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
    const nubes = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: "#ffffff", vertexColors: true, transparent: true, opacity: 0.4, depthWrite: false }), MAX);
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
    const luces = lucesDe(plano, f), amb = plano.ambiente ?? AMB_NOCHE;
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
        if (c < MAX && q.s > 0.06) { pos.set([q.x, q.y, q.z], c * 3); col.set([q.c.r * 0.35 * q.alfa, q.c.g * 0.35 * q.alfa, q.c.b * 0.35 * q.alfa], c * 3); c++; }
        continue;
      }
      const nube = q.modo === "nube";
      const malla = nube ? nubes : solidos;
      const idx = nube ? b++ : a++;
      if (idx >= MAX) continue;
      malla.setMatrixAt(idx, _M);
      luzEn(q.x, q.y, q.z, amb, luces, _C);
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
const EnderIluminado: React.FC<{ plano: Plano; f: number }> = ({ plano, f }) => {
  const e = plano.ender!;
  const luz = useMemo(() => new THREE.Color(), []);
  luzEn(e.pos[0], e.pos[1] + 1.6, e.pos[2], plano.ambiente ?? AMB_NOCHE, lucesDe(plano, f, false), luz);
  return <Ender3D e={e} f={f} luz={luz} />;
};

const PicoIluminado: React.FC<{ plano: Plano; f: number; voz: number }> = ({ plano, f, voz }) => {
  const e = plano.pico!;
  const luz = useMemo(() => new THREE.Color(), []);
  luzEn(e.pos[0], e.pos[1] + 1.2, e.pos[2], plano.ambiente ?? AMB_NOCHE, lucesDe(plano, f, false), luz);
  // la lámpara del casco ilumina un poco su propia cara; los ojos del enderman le dan un reflejo morado
  if (e.lampara && (e.calabaza ?? 0) < 1) { luz.r = Math.max(luz.r, 0.5); luz.g = Math.max(luz.g, 0.48); luz.b = Math.max(luz.b, 0.46); }
  return <Pico3D e={e} f={f} voz={voz} luz={luz} />;
};

// ---------------------------------------------------------------- todo junto
export const Mundo: React.FC<{ f: number; plano: Plano; w: number; h: number; voz: number }> = ({ f, plano, w, h, voz }) => (
  <>
    <Camara plano={plano} w={w} h={h} />
    <Fondo plano={plano} />
    <Cielo f={f} cielo={plano.cielo ?? 1} />
    <Bloques f={f} plano={plano} />
    <Halos f={f} plano={plano} />
    <Particulas f={f} plano={plano} />
    {plano.pico && <PicoIluminado plano={plano} f={f} voz={voz} />}
    {plano.ender && <EnderIluminado plano={plano} f={f} />}
    <Rio f={f} plano={plano} />
  </>
);
