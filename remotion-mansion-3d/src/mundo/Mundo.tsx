// Escena 3D: cielo, suelo, bloques, nubes, humo, luces, personaje y mano en primera persona.
import React, { useLayoutEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { TIPOS, geoCajas, geoForma, materialTipo, type NombreTipo, type TipoBloque } from "./bloques";
import { BLOQUES, CHIMENEA, FAROLES, VECINAS, type Bloque } from "./mansion";
import { INFO, luzVentana, nivelNoche, type Info } from "./crono";
import { configurarCamara } from "./camara";
import { texturaHalo, textura } from "./texturas";
import { Brote3D } from "./Brote3D";
import type { Plano } from "./tipos";

// ---------------------------------------------------------------- utilidades
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const suave = (x: number) => { const p = clamp(x); return p * p * (3 - 2 * p); };
const salidaAtras = (x: number) => { const t = clamp(x) - 1; return 1 + 2.70158 * t * t * t + 1.70158 * t * t; };
const lin = (hex: string) => new THREE.Color(hex);
const mezclaColor = (out: THREE.Color, a: THREE.Color, b: THREE.Color, t: number) => out.copy(a).lerp(b, t);
/** Tres claves: día (0), atardecer (0,5) y noche (1). */
const tresClaves = (out: THREE.Color, dia: THREE.Color, tarde: THREE.Color, noche: THREE.Color, n: number) =>
  n < 0.5 ? mezclaColor(out, dia, tarde, suave(n * 2)) : mezclaColor(out, tarde, noche, suave((n - 0.5) * 2));

const LUZ = { dia: new THREE.Color(1, 1, 1), tarde: new THREE.Color(0.95, 0.6, 0.42), noche: new THREE.Color(0.05, 0.07, 0.18) };
/** Color por el que se multiplica todo lo que no emite luz. */
export const colorLuz = (noche: number, out = new THREE.Color()) => tresClaves(out, LUZ.dia, LUZ.tarde, LUZ.noche, noche);

const CIELO = {
  arriba: [lin("#3F8FE0"), lin("#33457F"), lin("#040714")],
  horizonte: [lin("#BFE3F7"), lin("#F2A463"), lin("#132147")],
};

// ---------------------------------------------------------------- cámara
const Camara: React.FC<{ plano: Plano; w: number; h: number }> = ({ plano, w, h }) => {
  const cam = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  useLayoutEffect(() => { configurarCamara(cam, plano, w, h); });
  return null;
};

// ---------------------------------------------------------------- cielo, sol, luna, estrellas y niebla
const Cielo: React.FC<{ noche: number }> = ({ noche }) => {
  const { scene, camera } = useThree();
  const cosas = useMemo(() => {
    const mat = new THREE.ShaderMaterial({
      uniforms: { arriba: { value: new THREE.Color() }, horizonte: { value: new THREE.Color() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "uniform vec3 arriba; uniform vec3 horizonte; varying vec3 vP; void main(){ float t = pow(clamp(vP.y * 1.7, 0.0, 1.0), 0.75); gl_FragColor = vec4(mix(horizonte, arriba, t), 1.0); \n#include <colorspace_fragment>\n }",
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    const esfera = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), mat);
    esfera.renderOrder = -10;
    const cuadro = textura("blanco");
    const sol = new THREE.Sprite(new THREE.SpriteMaterial({ map: cuadro, color: "#FFF6C8", fog: false, depthWrite: false, transparent: true }));
    sol.scale.set(34, 34, 1);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: "#FFE9A8", fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    halo.scale.set(140, 140, 1);
    const luna = new THREE.Sprite(new THREE.SpriteMaterial({ map: cuadro, color: "#E6ECF8", fog: false, depthWrite: false, transparent: true }));
    luna.scale.set(22, 22, 1);
    const halLuna = new THREE.Sprite(new THREE.SpriteMaterial({ map: texturaHalo(), color: "#7FA0E0", fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    halLuna.scale.set(90, 90, 1);
    const n = 700, pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const a = Math.sin(i * 12.9898) * 43758.5453, b = Math.sin(i * 78.233) * 43758.5453;
      const u = a - Math.floor(a), v = b - Math.floor(b);
      const th = u * Math.PI * 2, y = 0.08 + v * 0.92, r = Math.sqrt(1 - y * y);
      pos.set([Math.cos(th) * r * 450, y * 450, Math.sin(th) * r * 450], i * 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const estrellas = new THREE.Points(g, new THREE.PointsMaterial({ color: "#FFFFFF", size: 2.4, sizeAttenuation: false, transparent: true, fog: false, depthWrite: false }));
    const grupo = new THREE.Group();
    grupo.add(esfera, halo, sol, halLuna, luna, estrellas);
    const niebla = new THREE.Fog("#BFE3F7", 45, 150);
    return { grupo, mat, sol, halo, luna, halLuna, estrellas, niebla };
  }, []);
  useLayoutEffect(() => {
    const { grupo, mat, sol, halo, luna, halLuna, estrellas, niebla } = cosas;
    const arriba = tresClaves(new THREE.Color(), CIELO.arriba[0], CIELO.arriba[1], CIELO.arriba[2], noche);
    const hor = tresClaves(new THREE.Color(), CIELO.horizonte[0], CIELO.horizonte[1], CIELO.horizonte[2], noche);
    mat.uniforms.arriba.value.copy(arriba);
    mat.uniforms.horizonte.value.copy(hor);
    grupo.position.copy(camera.position);
    const dirSol = new THREE.Vector3(0.42, 0.3 - 0.36 * clamp(noche * 1.6), -1).normalize().multiplyScalar(420);
    sol.position.copy(dirSol); halo.position.copy(dirSol);
    (sol.material as THREE.SpriteMaterial).opacity = 1 - suave((noche - 0.35) / 0.3);
    (halo.material as THREE.SpriteMaterial).opacity = 0.55 * (1 - suave((noche - 0.3) / 0.3));
    const dirLuna = new THREE.Vector3(-0.55, 0.42, -1).normalize().multiplyScalar(420);
    luna.position.copy(dirLuna); halLuna.position.copy(dirLuna);
    (luna.material as THREE.SpriteMaterial).opacity = suave((noche - 0.6) / 0.35);
    (halLuna.material as THREE.SpriteMaterial).opacity = 0.5 * suave((noche - 0.6) / 0.35);
    (estrellas.material as THREE.PointsMaterial).opacity = suave((noche - 0.65) / 0.3);
    niebla.color.copy(hor);
    // en los planos aéreos la niebla se aleja para que el suelo no se vea lavado
    const alto = Math.max(0, camera.position.y - 10);
    niebla.near = 45 - 15 * noche + alto * 2.2; niebla.far = 150 - 40 * noche + alto * 3.5;
    scene.fog = niebla;
    scene.background = hor;
  });
  return <primitive object={cosas.grupo} />;
};

// ---------------------------------------------------------------- suelo de hierba (un plano con la textura repetida por bloque)
const Suelo: React.FC<{ tinte: THREE.Color }> = ({ tinte }) => {
  const malla = useMemo(() => {
    const L = 420;
    const g = new THREE.PlaneGeometry(L, L, 1, 1);
    g.rotateX(-Math.PI / 2);
    const uv = g.getAttribute("uv") as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L, uv.getY(i) * L);
    g.translate(0.5, 0, 0.5);
    const m = new THREE.MeshBasicMaterial({ map: textura("hierbaTop") });
    return new THREE.Mesh(g, m);
  }, []);
  useLayoutEffect(() => { (malla.material as THREE.MeshBasicMaterial).color.copy(tinte); });
  return <primitive object={malla} />;
};

// ---------------------------------------------------------------- bloques (una malla instanciada por tipo)
const GRUPOS = (() => {
  const m = new Map<NombreTipo, { bloques: Bloque[]; info: Info[] }>();
  for (const b of BLOQUES) {
    const g = m.get(b.tipo) ?? { bloques: [], info: [] };
    g.bloques.push(b); g.info.push(INFO.get(b)!);
    m.set(b.tipo, g);
  }
  return m;
})();

const _M = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _P = new THREE.Vector3(), _S = new THREE.Vector3();
const CERO = new THREE.Matrix4().makeScale(0, 0, 0);
const FUERA: [number, number][] = [[0, 1], [1, 0], [0, -1], [-1, 0]];

/** Transformación de un bloque en el fotograma f. Devuelve false si no se ve. */
const transformar = (b: Bloque, i: Info, f: number, plano: Plano, out: THREE.Matrix4): boolean => {
  if (b.grupo) {
    if (plano.vecinas === undefined) return false;
    const k = VECINAS.findIndex((_, j) => b.grupo === `vecina${j}`);
    const de = plano.vecinas - k * 7 - i.azar[0] * 3;
    if (de < 0) return false;
    const s = 0.2 + 0.8 * salidaAtras(de / 8);
    const v = VECINAS[k];
    _P.set(v[0] + (b.x - v[0]) * s, b.y * s + 0.5 * s, v[1] - 3 + (b.z - v[1] + 3) * s);
    _Q.setFromEuler(_E.set(0, b.rot * Math.PI / 2, 0));
    out.compose(_P, _Q, _S.set(s, s, s));
    return true;
  }
  if (f < i.t0) return false;
  let px = b.x, py = b.y + 0.5, pz = b.z, sx = 1, sy = 1, sz = 1, rx = 0, ry = b.rot * Math.PI / 2, rz = 0;
  const de = f - i.t0;
  if (i.entrada === "pop" && de < 7) { const s = 0.25 + 0.75 * salidaAtras(de / 7); sx = sy = sz = s; }
  if (i.entrada === "cae" && de < 8) { const t = de / 8; py += 2.4 * (1 - t * t); }
  if (i.entrada === "crece" && de < 6) { const t = suave(de / 6); sy = Math.max(0.001, t); py = b.y + t / 2; }
  if (b.bisagra) {
    // contraventana: aparece cerrada sobre la ventana y se abre hacia fuera
    const { lado, vx, vy, vz } = b.bisagra;
    const abierta = i.entrada === "abre" ? suave((de - 8) / 10) : 1;
    const phi = -lado * Math.PI * (1 - abierta);
    const hx = lado * 0.5, hz = 0.5 + 0.09375;
    const cx0 = lado - hx, cz0 = 1 - hz;
    const cx = hx + cx0 * Math.cos(phi) + cz0 * Math.sin(phi), cz = hz - cx0 * Math.sin(phi) + cz0 * Math.cos(phi);
    const th = b.rot * Math.PI / 2;
    px = vx + cx * Math.cos(th) + cz * Math.sin(th);
    pz = vz - cx * Math.sin(th) + cz * Math.cos(th);
    py = vy + 0.5;
    ry = th + phi;
    if (de < 7) { const s = 0.25 + 0.75 * salidaAtras(de / 7); sx = sy = sz = s; }
  }
  if (f >= i.t1 && i.salida) {
    const ds = f - i.t1;
    const [a1, a2, a3] = i.azar;
    if (i.salida === "corte") return false;
    if (i.salida === "encoge") { if (ds >= 6) return false; const s = 1 - suave(ds / 6); sx *= s; sy *= s; sz *= s; }
    if (i.salida === "explota") {
      if (ds >= 42) return false;
      const dx = b.x, dy = b.y - 0.8, dz = b.z + 3 + 2.5;
      const L = Math.hypot(dx, dy, dz) || 1;
      const vx = (dx / L) * (0.2 + 0.22 * a1), vy = 0.2 + 0.24 * a2, vz = (dz / L) * (0.2 + 0.22 * a3) + 0.04;
      px += vx * ds; pz += vz * ds;
      py = Math.max(0.5, py + vy * ds - 0.5 * 0.026 * ds * ds);
      rx += (a1 - 0.5) * 0.45 * ds; rz += (a3 - 0.5) * 0.45 * ds;
      const s = 1 - suave((ds - 26) / 16); sx *= s; sy *= s; sz *= s;
    }
    if (i.salida === "derrumba") {
      if (ds >= 30) return false;
      py -= 0.5 * 0.032 * ds * ds; px += (a1 - 0.5) * 0.06 * ds; pz += (a2 - 0.5) * 0.06 * ds;
      rx += (a2 - 0.5) * 0.14 * ds; rz += (a3 - 0.5) * 0.14 * ds;
      const s = 1 - suave((ds - 16) / 14); sx *= s; sy *= s; sz *= s;
    }
  }
  // las marcas del suelo, un pelo más estrechas para que no parpadeen contra los cimientos
  if (b.y < 0) { sx *= 0.97; sz *= 0.97; }
  _Q.setFromEuler(_E.set(rx, ry, rz, "YXZ"));
  out.compose(_P.set(px, py, pz), _Q, _S.set(sx, sy, sz));
  return true;
};

const PANEL_DIA = lin("#1A2335"), CALIDO = new THREE.Color(1.0, 0.6, 0.2), FAROL_NOCHE = new THREE.Color(1.6, 1.15, 0.55);
const _C = new THREE.Color();

const Bloques: React.FC<{ f: number; plano: Plano; noche: number; tinte: THREE.Color }> = ({ f, plano, noche, tinte }) => {
  const refs = useRef(new Map<NombreTipo, THREE.InstancedMesh>());
  useLayoutEffect(() => {
    for (const [tipo, g] of GRUPOS) {
      const malla = refs.current.get(tipo);
      if (!malla) continue;
      const t: TipoBloque = TIPOS[tipo];
      for (let k = 0; k < g.bloques.length; k++) {
        const b = g.bloques[k];
        const visible = transformar(b, g.info[k], f, plano, _M);
        malla.setMatrixAt(k, visible ? _M : CERO);
        if (tipo === "panel") {
          _C.copy(PANEL_DIA).multiply(tinte).lerp(CALIDO, luzVentana(b, f));
        } else if (t.luz) {
          _C.set(1, 1, 1).lerp(FAROL_NOCHE, noche);
        } else _C.copy(tinte);
        malla.setColorAt(k, _C);
      }
      malla.instanceMatrix.needsUpdate = true;
      if (malla.instanceColor) malla.instanceColor.needsUpdate = true;
    }
  });
  return (
    <>
      {[...GRUPOS].map(([tipo, g]) => (
        <instancedMesh
          key={tipo}
          ref={(m) => { if (m) refs.current.set(tipo, m); }}
          args={[geoForma(TIPOS[tipo].forma), materialTipo(tipo), g.bloques.length]}
          frustumCulled={false}
        />
      ))}
    </>
  );
};

// ---------------------------------------------------------------- nubes planas que se desplazan
const Nubes: React.FC<{ f: number; tinte: THREE.Color }> = ({ f, tinte }) => {
  const cosas = useMemo(() => {
    const geo = geoCajas([[-0.5, -0.5, -0.5, 0.5, 0.5, 0.5]]);
    const mat = new THREE.MeshBasicMaterial({ color: "#ffffff", vertexColors: true, transparent: true, opacity: 0.86, depthWrite: false });
    const piezas: { m: THREE.Mesh; x: number }[] = [];
    const grupo = new THREE.Group();
    for (let i = 0; i < 16; i++) {
      const r = (s: number) => { const v = Math.sin(i * 91.7 + s * 17.3) * 43758.5453; return v - Math.floor(v); };
      const cx = -200 + r(1) * 400, cz = -170 + r(2) * 240, y = 52 + r(3) * 8;
      const n = 1 + Math.floor(r(4) * 3);
      for (let j = 0; j < n; j++) {
        const m = new THREE.Mesh(geo, mat);
        m.scale.set(8 + r(5 + j) * 14, 2, 6 + r(8 + j) * 10);
        m.position.set(0, y, cz + (r(11 + j) - 0.5) * 8);
        grupo.add(m);
        piezas.push({ m, x: cx + (r(14 + j) - 0.5) * 14 });
      }
    }
    return { grupo, piezas, mat };
  }, []);
  useLayoutEffect(() => {
    for (const p of cosas.piezas) p.m.position.x = ((p.x + f * 0.05 + 220) % 440 + 440) % 440 - 220;
    cosas.mat.color.copy(tinte).lerp(new THREE.Color(1, 1, 1), 0.15);
  });
  return <primitive object={cosas.grupo} />;
};

// ---------------------------------------------------------------- humo de la chimenea
const Humo: React.FC<{ f: number; tinte: THREE.Color }> = ({ f, tinte }) => {
  const N = 12;
  const malla = useMemo(() => {
    const m = new THREE.InstancedMesh(geoCajas([[-0.5, -0.5, -0.5, 0.5, 0.5, 0.5]]), new THREE.MeshBasicMaterial({ color: "#D9DDE4", vertexColors: true, transparent: true, opacity: 0.62, depthWrite: false }), N);
    m.frustumCulled = false;
    return m;
  }, []);
  const cima = BLOQUES.filter((b) => b.etapa === "chimenea").map((b) => INFO.get(b)!.t0).reduce((a, b) => Math.max(a, b), -Infinity);
  useLayoutEffect(() => {
    for (let i = 0; i < N; i++) {
      const vivo = f - cima - 4;
      const fase = ((f / 70 + i / N) % 1);
      if (vivo < fase * 70 || vivo < 0) { malla.setMatrixAt(i, CERO); continue; }
      const s = 0.35 + 0.95 * fase * (1 - suave((fase - 0.8) / 0.2));
      _Q.setFromEuler(_E.set(fase * 1.3, fase * 2 + i, 0));
      _M.compose(_P.set(CHIMENEA.x + Math.sin(i * 2.1 + fase * 3) * 0.4 + fase * 2.2, CHIMENEA.cima + 0.4 + fase * 7, CHIMENEA.z + fase * 0.8), _Q, _S.set(s, s, s));
      malla.setMatrixAt(i, _M);
    }
    malla.instanceMatrix.needsUpdate = true;
    (malla.material as THREE.MeshBasicMaterial).color.copy(lin("#D9DDE4")).multiply(tinte);
  });
  return <primitive object={malla} />;
};

// ---------------------------------------------------------------- luces de noche: halos en ventanas y faroles, y charcos de luz en el suelo
const PANELES = BLOQUES.filter((b) => b.ventana && b.etapa !== "casa" && b.etapa !== "vecinas");
const Luces: React.FC<{ f: number; noche: number }> = ({ f, noche }) => {
  const cosas = useMemo(() => {
    const n = PANELES.length + FAROLES.length;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3);
    PANELES.forEach((b, i) => { const [ox, oz] = FUERA[b.rot]; pos.set([b.x + ox * 0.7, b.y + 0.5, b.z + oz * 0.7], i * 3); });
    FAROLES.forEach(([x, y, z], j) => pos.set([x, y + 0.25, z], (PANELES.length + j) * 3));
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const halos = new THREE.Points(g, new THREE.PointsMaterial({ map: texturaHalo(), size: 3.4, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    halos.frustumCulled = false;
    // charcos de luz: delante de las ventanas de la planta baja y bajo los faroles
    const suelo = PANELES.filter((b) => b.y === 2);
    const charcos = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: texturaHalo(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), suelo.length + FAROLES.length);
    charcos.frustumCulled = false;
    return { halos, col, g, charcos, suelo };
  }, []);
  useLayoutEffect(() => {
    const { col, g, charcos, suelo } = cosas;
    const farol = suave((noche - 0.55) / 0.3);
    PANELES.forEach((b, i) => { const l = luzVentana(b, f) * 0.55; col.set([l, l * 0.62, l * 0.22], i * 3); });
    FAROLES.forEach((_, j) => col.set([farol * 0.9, farol * 0.62, farol * 0.25], (PANELES.length + j) * 3));
    (g.getAttribute("color") as THREE.BufferAttribute).needsUpdate = true;
    suelo.forEach((b, k) => {
      const [ox, oz] = FUERA[b.rot];
      _M.compose(_P.set(b.x + ox * 2.2, 0.06, b.z + oz * 2.2), _Q.identity(), _S.set(4.2, 1, 4.2));
      charcos.setMatrixAt(k, _M);
      const l = luzVentana(b, f) * 0.5;
      charcos.setColorAt(k, _C.setRGB(l, l * 0.6, l * 0.22));
    });
    FAROLES.forEach(([x, , z], j) => {
      _M.compose(_P.set(x, 0.07, z), _Q.identity(), _S.set(5, 1, 5));
      charcos.setMatrixAt(suelo.length + j, _M);
      charcos.setColorAt(suelo.length + j, _C.setRGB(farol * 0.6, farol * 0.42, farol * 0.16));
    });
    charcos.instanceMatrix.needsUpdate = true;
    if (charcos.instanceColor) charcos.instanceColor.needsUpdate = true;
  });
  return <><primitive object={cosas.halos} /><primitive object={cosas.charcos} /></>;
};

// ---------------------------------------------------------------- contorno del bloque al que se apunta
const Seleccion: React.FC<{ plano: Plano }> = ({ plano }) => {
  const lineas = useMemo(() => new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(1.004, 1.004, 1.004)),
    new THREE.LineBasicMaterial({ color: "#0B0F18", transparent: true, opacity: 0.75 })), []);
  useLayoutEffect(() => {
    lineas.visible = !!plano.apunta;
    if (plano.apunta) lineas.position.set(plano.apunta[0], plano.apunta[1] + 0.5, plano.apunta[2]);
  });
  return <primitive object={lineas} />;
};

// ---------------------------------------------------------------- mano en primera persona (se dibuja siempre encima)
const PIEL = lin("#FFD6AE"), MANGA = lin("#FFB703");
const matEncima = (color: THREE.Color | null, map?: THREE.Texture) =>
  new THREE.MeshBasicMaterial({ color: color ?? "#ffffff", map, vertexColors: true, depthTest: false, depthWrite: false, transparent: true, fog: false });
const matsObjeto = new Map<NombreTipo, THREE.Material[]>();
const materialEnMano = (tipo: NombreTipo) => {
  let m = matsObjeto.get(tipo);
  if (!m) {
    const t: TipoBloque = TIPOS[tipo];
    m = (t.caras ?? ["blanco", "blanco", "blanco"]).map((c) => {
      const x = matEncima(null, textura(c));
      x.alphaTest = 0.3;
      return x;
    });
    matsObjeto.set(tipo, m);
  }
  return m;
};

const Brazo: React.FC<{ plano: Plano; w: number; h: number; f: number; tinte: THREE.Color }> = ({ plano, w, h, f, tinte }) => {
  const cosas = useMemo(() => {
    const grupo = new THREE.Group();
    grupo.matrixAutoUpdate = false;
    const pivote = new THREE.Group();
    const manga = new THREE.Mesh(geoCajas([[-0.13, -0.13, 0.17, 0.13, 0.13, 1.3]]), matEncima(MANGA.clone()));
    const mano = new THREE.Mesh(geoCajas([[-0.12, -0.12, 0, 0.12, 0.12, 0.17]]), matEncima(PIEL.clone()));
    const puno = new THREE.Mesh(geoCajas([[-0.145, -0.145, 0.17, 0.145, 0.145, 0.3]]), matEncima(lin("#D9930A")));
    manga.renderOrder = 1000; puno.renderOrder = 1001; mano.renderOrder = 1002;
    const objeto = new THREE.Mesh(geoForma("cubo"), materialEnMano("tablonesRoble"));
    objeto.renderOrder = 1003;
    objeto.scale.setScalar(0.27);
    objeto.position.set(-0.02, 0.13, -0.1);
    objeto.rotation.set(0.15, 0.7, 0);
    pivote.add(manga, puno, mano, objeto);
    grupo.add(pivote);
    const cam = new THREE.PerspectiveCamera();
    return { grupo, pivote, manga, mano, puno, objeto, cam };
  }, []);
  useLayoutEffect(() => {
    const { grupo, pivote, manga, mano, puno, objeto, cam } = cosas;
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
      new THREE.Vector3(nx * d * th + Math.sin(f / 4.5) * 0.02 * bob - g * 0.1, ny * d * tv + Math.abs(Math.cos(f / 4.5)) * 0.03 * bob - g * 0.05, -d + g * 0.08),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(0.6 - g * 0.75, 0.42 - g * 0.25, 0, "YXZ")),
      new THREE.Vector3(1, 1, 1));
    grupo.matrix.copy(cam.matrixWorld).multiply(local);
    grupo.matrixWorldNeedsUpdate = true;
    pivote.position.set(0, 0, 0);
    objeto.visible = !!b.item;
    if (b.item) {
      const m = materialEnMano(b.item);
      objeto.material = m;
      objeto.geometry = geoForma(TIPOS[b.item].forma);
      for (const x of m) (x as THREE.MeshBasicMaterial).color.copy(tinte);
    }
    (manga.material as THREE.MeshBasicMaterial).color.copy(MANGA).multiply(tinte);
    (mano.material as THREE.MeshBasicMaterial).color.copy(PIEL).multiply(tinte);
    (puno.material as THREE.MeshBasicMaterial).color.copy(lin("#D9930A")).multiply(tinte);
  });
  return <primitive object={cosas.grupo} />;
};

// ---------------------------------------------------------------- todo junto
export const Mundo: React.FC<{ f: number; plano: Plano; w: number; h: number; voz: number }> = ({ f, plano, w, h, voz }) => {
  const noche = nivelNoche(f);
  const tinte = colorLuz(noche);
  return (
    <>
      <Camara plano={plano} w={w} h={h} />
      <Cielo noche={noche} />
      <Suelo tinte={tinte} />
      <Bloques f={f} plano={plano} noche={noche} tinte={tinte} />
      <Nubes f={f} tinte={tinte} />
      <Humo f={f} tinte={tinte} />
      <Luces f={f} noche={noche} />
      <Seleccion plano={plano} />
      {plano.brote && <Brote3D e={plano.brote} f={f} voz={voz} tinte={tinte} noche={noche} />}
      <Brazo plano={plano} w={w} h={h} f={f} tinte={tinte} />
    </>
  );
};
