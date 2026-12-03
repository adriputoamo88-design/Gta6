// Escena 3D: fondo y niebla, bloques con luz de bloque (el sculk brilla un poco por sí mismo y los sensores y
// chilladores se encienden al activarse), ondas de sonido, partículas, objetos sueltos, Pico y el Warden.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { TIPOS, geoCajas, geoForma, materialTipo, type NombreTipo, type TipoBloque } from "./bloques";
import { BLOQUES, LUCES_FIJAS, type Bloque } from "./mapa";
import { configurarCamara } from "./camara";
import { pintaGrieta, textura, texturaHalo } from "./texturas";
import { geoObjeto, type NombreObjeto } from "./objetos";
import { Pico3D, COLORES_PICO } from "./Pico3D";
import { Warden3D } from "./Warden3D";
import { lucesDe, luzEn } from "./luz";
import type { Emisor, Plano } from "./tipos";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => { const p = clamp(x); return p * p * (3 - 2 * p); };
const salidaAtras = (x: number) => { const t = clamp(x) - 1; return 1 + 2.70158 * t * t * t + 1.70158 * t * t; };
const AMB_DEFECTO: [number, number, number] = [0.09, 0.1, 0.14];

const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _P = new THREE.Vector3(), _S = new THREE.Vector3();
const _C = new THREE.Color();
const _ACT = new THREE.Color();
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
    cosas.fondo.set(plano.fondo ?? "#05070D");
    cosas.niebla.color.copy(cosas.fondo);
    const [a, b] = plano.niebla ?? [10, 42];
    cosas.niebla.near = a; cosas.niebla.far = b;
    scene.background = cosas.fondo;
    scene.fog = cosas.niebla;
  });
  return null;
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
    const amb = plano.ambiente ?? AMB_DEFECTO;
    const prog = plano.progreso ?? {};
    for (const [tipo, lista] of GRUPOS) {
      const malla = refs.current.get(tipo);
      if (!malla) continue;
      const t: TipoBloque = TIPOS[tipo];
      for (let k = 0; k < lista.length; k++) {
        const b = lista[k];
        let s = 1;
        if (b.grupo) {
          const p = prog[b.grupo] ?? 0;
          const desde = b.desde ?? -Infinity, hasta = b.hasta ?? Infinity;
          if (p < desde || p >= hasta) { malla.setMatrixAt(k, CERO); continue; }
          if (Number.isFinite(desde)) s = 0.3 + 0.7 * salidaAtras((p - desde) / 0.035);
        }
        _M.compose(_P.set(b.x, b.y + 0.5 - (1 - s) * 0.5, b.z), _Q.identity(), _S.set(s, s, s));
        malla.setMatrixAt(k, _M);
        if (t.luz) _C.setRGB(1.05 + 0.08 * Math.sin(f * 0.2 + b.x + b.z), 1, 1);
        else luzEn(b.x, b.y + 0.5, b.z, amb, luces, _C);
        if (b.sombra) _C.multiplyScalar(b.sombra);
        if (t.minimo) {
          // el sculk respira: un brillo mínimo que sube y baja despacio
          const m = t.minimo * (0.85 + 0.15 * Math.sin(f * 0.07 + b.x * 0.9 + b.z * 1.3));
          _C.setRGB(Math.max(_C.r, m), Math.max(_C.g, m), Math.max(_C.b, m));
        }
        const act = b.clave ? plano.activos?.[b.clave] ?? 0 : 0;
        if (act > 0) _C.lerp(_ACT.setRGB(1.6, 2.2, 2.3), Math.min(1, act));
        malla.setColorAt(k, _C);
      }
      malla.instanceMatrix.needsUpdate = true;
      if (malla.instanceColor) malla.instanceColor.needsUpdate = true;
    }
    // lava y agua que se mueven
    textura("lava").offset.set(Math.sin(f * 0.02) * 0.06, -f * 0.0035);
    textura("agua").offset.set(f * 0.004, -f * 0.012);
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

// ---------------------------------------------------------------- halos de luz (antorchas y lava)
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
      const k = 0.38 * Math.min(1.2, l.fuerza) * fl * (l.radio > 9 ? 0.55 : 1);
      pos.set(l.pos, i * 3);
      col.set([l.color[0] * k, l.color[1] * k, l.color[2] * k], i * 3);
    }
    (g.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    (g.getAttribute("color") as THREE.BufferAttribute).needsUpdate = true;
  });
  return <primitive object={cosas.puntos} />;
};

// ---------------------------------------------------------------- contorno de selección y grieta al picar
const Seleccion: React.FC<{ plano: Plano }> = ({ plano }) => {
  const cosas = useMemo(() => {
    const lineas = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.006, 1.006, 1.006)),
      new THREE.LineBasicMaterial({ color: "#0B0F18", transparent: true, opacity: 0.85 }));
    const grietas = Array.from({ length: 10 }, (_, i) => textura(`grieta${i}`, pintaGrieta(i)));
    const caja = new THREE.Mesh(new THREE.BoxGeometry(1.012, 1.012, 1.012),
      new THREE.MeshBasicMaterial({ map: grietas[0], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
    return { lineas, caja, grietas };
  }, []);
  useLayoutEffect(() => {
    const { lineas, caja, grietas } = cosas;
    lineas.visible = !!plano.apunta;
    if (plano.apunta) lineas.position.set(plano.apunta[0], plano.apunta[1] + 0.5, plano.apunta[2]);
    const g = plano.grieta;
    caja.visible = !!g && g.p > 0.02 && g.p < 1;
    if (g) {
      caja.position.set(g.en[0], g.en[1] + 0.5, g.en[2]);
      (caja.material as THREE.MeshBasicMaterial).map = grietas[Math.min(9, Math.floor(g.p * 10))];
    }
  });
  return <><primitive object={cosas.lineas} /><primitive object={cosas.caja} /></>;
};

// ---------------------------------------------------------------- partículas
type Part = { x: number; y: number; z: number; s: number; c: THREE.Color; brillo: boolean; alfa: number };
const az = (i: number, k: number, s: number) => { const v = Math.sin(i * 12.9898 + k * 78.233 + s * 37.719) * 43758.5453; return v - Math.floor(v); };
const calcular = (e: Emisor, out: Part[]) => {
  const n = e.n ?? 14, sd = e.semilla ?? 1, F = e.fuerza ?? 1, R = e.radio ?? 0.4;
  const base = new THREE.Color(e.color ?? "#888888");
  for (let i = 0; i < n; i++) {
    const r = (k: number) => az(i, k, sd);
    let edad = e.edad;
    let vida = 24, x = e.pos[0], y = e.pos[1], z = e.pos[2], s = 0.1, brillo = false, alfa = 1;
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
      case "salpicadura": {
        vida = 26 + r(1) * 12; if (edad < 0 || edad > vida) continue;
        const ang = r(2) * Math.PI * 2, v = (0.03 + r(3) * 0.07) * F;
        x += Math.cos(ang) * (v * edad + r(4) * R); z += Math.sin(ang) * (v * edad + r(4) * R);
        y += (0.1 + r(5) * 0.18) * F * edad - 0.009 * edad * edad;
        s = 0.14 * (1 - suave((edad - vida * 0.5) / (vida * 0.5)));
        brillo = true;
        c.setRGB(1.2, 0.45 + r(6) * 0.4, 0.06);
        break;
      }
      case "chispas": {
        vida = 30 + r(1) * 40;
        edad = ((edad + r(9) * vida * 3) % vida);
        x += (r(2) - 0.5) * 2 * R + Math.sin(edad * 0.15 + i) * 0.12; z += (r(3) - 0.5) * 2 * R;
        y += edad * (0.02 + r(4) * 0.035) * F;
        s = 0.08 + 0.06 * r(5); brillo = true;
        alfa = Math.sin(Math.PI * edad / vida);
        c.setRGB(1.0, 0.5 + 0.4 * r(6), 0.12);
        break;
      }
      case "destellos": {
        vida = 26 + r(1) * 20;
        edad = ((edad + r(9) * vida * 2) % vida);
        x += (r(2) - 0.5) * 2 * R; z += (r(3) - 0.5) * 2 * R; y += (r(4) - 0.2) * 2 * R + edad * 0.01;
        s = 0.1; brillo = true; alfa = Math.sin(Math.PI * edad / vida) ** 2;
        c.set(e.color ?? "#E8FFFF");
        break;
      }
      case "humo": case "vapor": {
        const ciclo = e.tipo === "vapor" && e.n && e.n < 0 ? 0 : 1; void ciclo;
        vida = e.tipo === "humo" ? 46 + r(1) * 24 : 22 + r(1) * 14;
        if (e.tipo === "vapor") { if (edad - r(9) * 10 < 0 || edad - r(9) * 10 > vida) continue; edad -= r(9) * 10; }
        else edad = ((edad + r(9) * vida * 2) % vida);
        x += (r(2) - 0.5) * 2 * R + Math.sin(edad * 0.08 + i) * 0.25; z += (r(3) - 0.5) * 2 * R;
        y += edad * (e.tipo === "humo" ? 0.022 : 0.06) * F;
        s = e.tipo === "humo" ? 0.14 + edad * 0.005 : 0.18 + edad * 0.012;
        alfa = 1 - suave((edad - vida * 0.5) / (vida * 0.5));
        c.set(e.tipo === "humo" ? "#5A5A60" : "#E8EEF5");
        break;
      }
      case "gotas": {
        vida = 16; edad = ((edad + r(9) * vida * 2) % vida);
        x += (r(2) - 0.5) * R; z += (r(3) - 0.5) * R; y -= 0.012 * edad * edad + r(4) * 0.2;
        s = 0.09 + 0.05 * r(5);
        c.setRGB(0.25, 0.5, 1.0);
        break;
      }
    }
    if (s <= 0.001) continue;
    out.push({ x, y, z, s, c, brillo, alfa });
  }
};

const Particulas: React.FC<{ f: number; plano: Plano }> = ({ f, plano }) => {
  const MAX = 700;
  const cosas = useMemo(() => {
    const geo = geoCajas([[-0.5, -0.5, -0.5, 0.5, 0.5, 0.5]]);
    const solidos = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: "#ffffff", vertexColors: true }), MAX);
    const nubes = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ color: "#ffffff", vertexColors: true, transparent: true, opacity: 0.4, depthWrite: false }), MAX);
    const pos = new Float32Array(MAX * 3), col = new Float32Array(MAX * 3);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const brillos = new THREE.Points(g, new THREE.PointsMaterial({ map: texturaHalo(), size: 0.55, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    for (const o of [solidos, nubes, brillos]) o.frustumCulled = false;
    return { solidos, nubes, brillos, pos, col, g };
  }, []);
  useLayoutEffect(() => {
    const { solidos, nubes, pos, col, g } = cosas;
    const lista: Part[] = [];
    for (const e of plano.particulas ?? []) calcular(e, lista);
    const luces = lucesDe(plano, f), amb = plano.ambiente ?? AMB_DEFECTO;
    let a = 0, b = 0, c = 0;
    for (const p of lista) {
      if (p.brillo) {
        if (c >= MAX) continue;
        pos.set([p.x, p.y, p.z], c * 3);
        col.set([p.c.r * p.alfa, p.c.g * p.alfa, p.c.b * p.alfa], c * 3);
        c++;
        if (p.c.r > 1 && a < MAX) { _M.compose(_P.set(p.x, p.y, p.z), _Q.identity(), _S.setScalar(p.s * 0.8)); solidos.setMatrixAt(a, _M); solidos.setColorAt(a, _C.setRGB(1, 0.55, 0.12)); a++; }
        continue;
      }
      const nube = p.alfa < 1 || p.c.getHex() === 0xe8eef5 || p.c.getHex() === 0x5a5a60;
      const malla = nube ? nubes : solidos;
      const idx = nube ? b++ : a++;
      if (idx >= MAX) continue;
      _M.compose(_P.set(p.x, p.y, p.z), _Q.setFromEuler(_E.set(p.x * 3, p.y * 2, 0)), _S.setScalar(p.s * (nube ? Math.max(0.2, p.alfa) : 1)));
      malla.setMatrixAt(idx, _M);
      luzEn(p.x, p.y, p.z, amb, luces, _C);
      malla.setColorAt(idx, _C.multiply(p.c).multiplyScalar(nube ? 1.4 : 1.15));
    }
    for (let i = a; i < MAX; i++) solidos.setMatrixAt(i, CERO);
    for (let i = b; i < MAX; i++) nubes.setMatrixAt(i, CERO);
    for (let i = c; i < MAX; i++) col.set([0, 0, 0], i * 3);
    for (const m of [solidos, nubes]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
    (g.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
    (g.getAttribute("color") as THREE.BufferAttribute).needsUpdate = true;
  });
  return <><primitive object={cosas.solidos} /><primitive object={cosas.nubes} /><primitive object={cosas.brillos} /></>;
};

// ---------------------------------------------------------------- objetos sueltos (vóxeles)
const Objetos: React.FC<{ f: number; plano: Plano }> = ({ f, plano }) => {
  const MAX = 24;
  const cosas = useMemo(() => Array.from({ length: MAX }, () => {
    const m = new THREE.Mesh(geoObjeto("diamante"), new THREE.MeshBasicMaterial({ vertexColors: true, color: "#ffffff", transparent: true }));
    m.frustumCulled = false;
    return m;
  }), []);
  useLayoutEffect(() => {
    const luces = lucesDe(plano, f), amb = plano.ambiente ?? AMB_DEFECTO;
    const lista = plano.objetos ?? [];
    cosas.forEach((m, i) => {
      const o = lista[i];
      m.visible = !!o;
      if (!o) return;
      const q = o.quema ?? 0;
      m.geometry = geoObjeto(o.obj);
      m.position.set(o.pos[0], o.pos[1], o.pos[2]);
      m.rotation.set(o.rot[0], o.rot[1], o.rot[2]);
      m.scale.setScalar(o.escala * (1 - suave((q - 0.6) / 0.4)));
      const mat = m.material as THREE.MeshBasicMaterial;
      luzEn(o.pos[0], o.pos[1], o.pos[2], amb, luces, mat.color);
      if (o.neutro) { const L = 0.35 * mat.color.r + 0.5 * mat.color.g + 0.15 * mat.color.b; mat.color.lerp(_C.setRGB(L, L, L), o.neutro); }
      mat.color.multiplyScalar(1.15 + (o.brillo ?? 0));
      if (q > 0) mat.color.lerp(new THREE.Color(1.3, 0.4, 0.05), Math.min(1, q * 1.8)).multiplyScalar(1 - 0.6 * suave((q - 0.4) / 0.6));
      m.visible = q < 0.995;
    });
  });
  return <>{cosas.map((m, i) => <primitive key={i} object={m} />)}</>;
};

// ---------------------------------------------------------------- mano en primera persona (se dibuja siempre encima)
const matEncima = (hex: string) =>
  new THREE.MeshBasicMaterial({ color: hex, vertexColors: true, depthTest: false, depthWrite: false, transparent: true, fog: false });
const Brazo: React.FC<{ plano: Plano; w: number; h: number; f: number }> = ({ plano, w, h, f }) => {
  const cosas = useMemo(() => {
    const grupo = new THREE.Group();
    grupo.matrixAutoUpdate = false;
    const manga = new THREE.Mesh(geoCajas([[-0.13, -0.13, 0.17, 0.13, 0.13, 1.3]]), matEncima(COLORES_PICO.camisa));
    const guante = new THREE.Mesh(geoCajas([[-0.135, -0.135, -0.02, 0.135, 0.135, 0.19]]), matEncima(COLORES_PICO.guante));
    manga.renderOrder = 1000; guante.renderOrder = 1001;
    const objeto = new THREE.Mesh(geoObjeto("pico"), matEncima("#ffffff"));
    objeto.renderOrder = 1002;
    grupo.add(manga, guante, objeto);
    const cam = new THREE.PerspectiveCamera();
    return { grupo, manga, guante, objeto, cam };
  }, []);
  useLayoutEffect(() => {
    const { grupo, manga, guante, objeto, cam } = cosas;
    const b = plano.brazo;
    grupo.visible = !!b;
    if (!b) return;
    configurarCamara(cam, plano, w, h);
    const d = 1.05;
    const tv = Math.tan((cam.fov * Math.PI) / 360), th = tv * cam.aspect;
    const vertical = h > w;
    const nx = vertical ? 0.5 : 0.56, ny = vertical ? -0.5 : -0.52;
    const bob = b.bob ?? 0;
    const g = Math.sin(Math.PI * clamp(b.golpe));
    const local = new THREE.Matrix4().compose(
      new THREE.Vector3(nx * d * th + Math.sin(f / 4.5) * 0.02 * bob - g * 0.12, ny * d * tv + Math.abs(Math.cos(f / 4.5)) * 0.03 * bob - g * 0.02, -d + g * 0.1),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0.6 - g * 0.9, 0.42 - g * 0.3, 0, "YXZ")),
      new THREE.Vector3(1, 1, 1));
    grupo.matrix.copy(cam.matrixWorld).multiply(local);
    grupo.matrixWorldNeedsUpdate = true;
    objeto.visible = !!b.item;
    if (b.item) {
      objeto.geometry = geoObjeto(b.item as NombreObjeto);
      const e = b.item === "pico" ? 0.62 : 0.42;
      objeto.scale.setScalar(e);
      if (b.item === "pico") { objeto.position.set(0.02, 0.2, -0.02); objeto.rotation.set(-0.2, Math.PI / 2 + 0.15, 0.55); }
      else { objeto.position.set(0, 0.16, -0.05); objeto.rotation.set(0.1, 0.6, 0); }
    }
    const luces = lucesDe(plano, f), amb = plano.ambiente ?? AMB_DEFECTO;
    const l = luzEn(plano.pos[0], plano.pos[1], plano.pos[2], amb, luces, new THREE.Color());
    l.r = Math.max(l.r, 0.35); l.g = Math.max(l.g, 0.33); l.b = Math.max(l.b, 0.32);
    (manga.material as THREE.MeshBasicMaterial).color.set(COLORES_PICO.camisa).multiply(l);
    (guante.material as THREE.MeshBasicMaterial).color.set(COLORES_PICO.guante).multiply(l);
    (objeto.material as THREE.MeshBasicMaterial).color.copy(l).multiplyScalar(1.15);
  });
  return <primitive object={cosas.grupo} />;
};

// ---------------------------------------------------------------- ondas de sonido
// «suelo»: anillos que se abren sobre el suelo desde donde se hace ruido.
// «chillido»: anillos que suben desde un chillador de sculk.
const Ondas: React.FC<{ plano: Plano }> = ({ plano }) => {
  const MAX = 48;
  const cosas = useMemo(() => {
    const geo = new THREE.RingGeometry(0.86, 1, 48).rotateX(-Math.PI / 2);
    return Array.from({ length: MAX }, () => {
      const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: "#2DE2D0", transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false }));
      m.frustumCulled = false;
      return m;
    });
  }, []);
  useLayoutEffect(() => {
    let k = 0;
    for (const o of plano.ondas ?? []) {
      const n = o.n ?? 3, vida = o.vida ?? (o.tipo === "chillido" ? 26 : 30), periodo = o.tipo === "chillido" ? 7 : 9;
      for (let i = 0; i < n && k < MAX; i++) {
        const edad = o.edad - i * periodo;
        if (edad < 0 || edad > vida) continue;
        const t = edad / vida;
        const m = cosas[k++];
        m.visible = true;
        const mat = m.material as THREE.MeshBasicMaterial;
        mat.color.set(o.color ?? (o.tipo === "chillido" ? "#4FC8FF" : "#2DE2D0"));
        if (o.tipo === "chillido") {
          m.position.set(o.pos[0], o.pos[1] + 0.55 + t * 2.6, o.pos[2]);
          m.scale.setScalar(0.28 + 0.5 * t);
          mat.opacity = Math.sin(Math.PI * Math.min(1, t * 1.2)) * 0.95;
        } else {
          m.position.set(o.pos[0], o.pos[1] + 0.06, o.pos[2]);
          m.scale.setScalar(0.2 + (o.alcance ?? 3) * t);
          mat.opacity = (1 - t) * 0.9;
        }
      }
    }
    for (; k < MAX; k++) cosas[k].visible = false;
  });
  return <>{cosas.map((m, i) => <primitive key={i} object={m} />)}</>;
};

// ---------------------------------------------------------------- el Warden con la luz del lugar
const WardenIluminado: React.FC<{ plano: Plano; f: number }> = ({ plano, f }) => {
  const e = plano.warden!;
  const luz = useMemo(() => new THREE.Color(), []);
  const luces = lucesDe(plano, f).filter((l) => l.radio !== 5.5); // sin su propia luz
  luzEn(e.pos[0], e.pos[1] + 1.6, e.pos[2], plano.ambiente ?? AMB_DEFECTO, luces, luz);
  luz.r = Math.max(luz.r, 0.3); luz.g = Math.max(luz.g, 0.36); luz.b = Math.max(luz.b, 0.4);
  return <Warden3D e={e} f={f} luz={luz} />;
};

// ---------------------------------------------------------------- Pico con la luz del lugar
const PicoIluminado: React.FC<{ plano: Plano; f: number; voz: number }> = ({ plano, f, voz }) => {
  const e = plano.pico!;
  const luz = useMemo(() => new THREE.Color(), []);
  const luces = lucesDe(plano, f, false);
  luzEn(e.pos[0], e.pos[1] + 1.2, e.pos[2], plano.ambiente ?? AMB_DEFECTO, luces, luz);
  // la lámpara del casco ilumina un poco su propia cara
  if (e.lampara) luz.r = Math.max(luz.r, 0.42), luz.g = Math.max(luz.g, 0.4), luz.b = Math.max(luz.b, 0.38);
  return <Pico3D e={e} f={f} voz={voz} luz={luz} />;
};

// ---------------------------------------------------------------- todo junto
export const Mundo: React.FC<{ f: number; plano: Plano; w: number; h: number; voz: number }> = ({ f, plano, w, h, voz }) => (
  <>
    <Camara plano={plano} w={w} h={h} />
    <Fondo plano={plano} />
    <Bloques f={f} plano={plano} />
    <Halos f={f} plano={plano} />
    <Seleccion plano={plano} />
    <Particulas f={f} plano={plano} />
    <Objetos f={f} plano={plano} />
    {plano.pico && <PicoIluminado plano={plano} f={f} voz={voz} />}
    {plano.warden && <WardenIluminado plano={plano} f={f} />}
    <Ondas plano={plano} />
    <Brazo plano={plano} w={w} h={h} f={f} />
  </>
);
