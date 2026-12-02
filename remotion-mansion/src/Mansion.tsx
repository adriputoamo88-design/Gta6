import React from "react";
import { useCurrentFrame } from "remotion";
import { Bloque, Tipo, clamp, ease, rebote, Suelo } from "./componentes";
import { COLORES, MAT } from "./estilo";

// Fachada en coordenadas del escenario (1080x1080): bloque de 44 px, suelo en y=880, columna 0 en el centro.
export const B = 44;
export const X = (c: number) => 540 + (c - 0.5) * B;
export const Y = (r: number) => 880 - (r + 1) * B; // parte superior del bloque de la fila r (r=0 es la fila de cimientos)

export type Etapa =
  | "cimientos" | "pilares" | "paredes" | "ventanas" | "trampillas" | "piso2" | "voladizo"
  | "tejado" | "buhardillas" | "balcon" | "chimenea" | "faroles" | "camino" | "setos";
export type Progreso = Partial<Record<Etapa, number>>;
type Anim = "cae" | "crece" | "pop" | "gira";
type El = { etapa: Etapa; tipo: Exclude<Tipo, "tinta">; c: number; r: number; w?: number; h?: number; anim: Anim; capa: number };

const ELEMENTOS: El[] = (() => {
  const E: El[] = [];
  [...Array(21).keys()].map((i) => i - 10).sort((a, b) => Math.abs(a) - Math.abs(b) || a - b)
    .forEach((c) => E.push({ etapa: "cimientos", tipo: "piedra", c, r: 0, anim: "cae", capa: 0 }));
  [-10, -7, -6, -2, 2, 6, 7, 10].forEach((c) => E.push({ etapa: "pilares", tipo: "roble", c, r: 1, h: 4, anim: "crece", capa: Math.abs(c) >= 7 ? 1 : 0 }));
  [-5, -4, -3, -1, 1, 3, 4, 5].forEach((c) => E.push({ etapa: "paredes", tipo: "tablones", c, r: 1, h: 4, anim: "crece", capa: 0 }));
  E.push({ etapa: "paredes", tipo: "tablones", c: 0, r: 3, h: 2, anim: "crece", capa: 0 });
  E.push({ etapa: "paredes", tipo: "puerta", c: 0, r: 1, h: 2, anim: "pop", capa: 0 });
  [-9, -8, 8, 9].forEach((c) => E.push({ etapa: "paredes", tipo: "tablones", c, r: 1, h: 4, anim: "crece", capa: 1 }));
  [-4, 4].forEach((c) => E.push({ etapa: "ventanas", tipo: "cristal", c, r: 2, h: 2, anim: "pop", capa: 0 }));
  E.push({ etapa: "ventanas", tipo: "cristal", c: -9, r: 2, w: 2, h: 2, anim: "pop", capa: 1 });
  E.push({ etapa: "ventanas", tipo: "cristal", c: 8, r: 2, w: 2, h: 2, anim: "pop", capa: 1 });
  [-5, -3, 3, 5].forEach((c) => E.push({ etapa: "trampillas", tipo: "trampilla", c, r: 2, h: 2, anim: "gira", capa: 0 }));
  E.push({ etapa: "piso2", tipo: "roble", c: -7, r: 5, w: 15, anim: "cae", capa: 0 });
  [-7, -3, 3, 7].forEach((c) => E.push({ etapa: "piso2", tipo: "roble", c, r: 6, h: 3, anim: "crece", capa: 0 }));
  [-6, -5, -4, -2, -1, 0, 1, 2, 4, 5, 6].forEach((c) => E.push({ etapa: "piso2", tipo: "tablones", c, r: 6, h: 3, anim: "crece", capa: 0 }));
  [-5, 0, 5].forEach((c) => E.push({ etapa: "piso2", tipo: "cristal", c, r: 6, h: 2, anim: "pop", capa: 0 }));
  [-6, -4, 4, 6].forEach((c) => E.push({ etapa: "piso2", tipo: "trampilla", c, r: 6, h: 2, anim: "gira", capa: 0 }));
  for (let k = 0; k < 9; k++) E.push({ etapa: "tejado", tipo: "pizarra", c: -8 + k, r: 9 + k, w: 17 - 2 * k, anim: "cae", capa: 0 });
  [[-10, 4], [7, 4]].forEach(([c, w]) => E.push({ etapa: "tejado", tipo: "pizarra", c, r: 5, w, anim: "cae", capa: 1 }));
  [[-9, 2], [8, 2]].forEach(([c, w]) => E.push({ etapa: "tejado", tipo: "pizarra", c, r: 6, w, anim: "cae", capa: 1 }));
  [-4, 4].forEach((c) => {
    E.push({ etapa: "buhardillas", tipo: "tablones", c: c - 1, r: 11, w: 3, anim: "pop", capa: 2 });
    E.push({ etapa: "buhardillas", tipo: "cristal", c, r: 11, anim: "pop", capa: 2 });
    E.push({ etapa: "buhardillas", tipo: "pizarra", c: c - 1, r: 12, w: 3, anim: "pop", capa: 2 });
    E.push({ etapa: "buhardillas", tipo: "pizarra", c, r: 13, anim: "pop", capa: 2 });
  });
  E.push({ etapa: "chimenea", tipo: "piedra", c: 5, r: 13, h: 5, anim: "crece", capa: 3 });
  return E;
})();

const VENTANAS_LUZ: [number, number, number, number][] = [[-4, 2, 1, 2], [4, 2, 1, 2], [-9, 2, 2, 2], [8, 2, 2, 2], [-5, 6, 1, 2], [0, 6, 1, 2], [5, 6, 1, 2], [-4, 11, 1, 1], [4, 11, 1, 1]];

const elAnim = (el: El, a: number, node: React.ReactNode, key: string) => {
  if (a <= 0) return null;
  const w = (el.w ?? 1) * B, h = (el.h ?? 1) * B, x = X(el.c), y = Y(el.r + (el.h ?? 1) - 1);
  const base = y + h, cx = x + w / 2, cy = y + h / 2;
  if (el.anim === "cae") return <g key={key} transform={`translate(0 ${-(1 - rebote(a)) * 160})`} opacity={clamp(a * 4)}>{node}</g>;
  if (el.anim === "crece") return <g key={key} transform={`translate(0 ${base}) scale(1 ${ease(a)}) translate(0 ${-base})`}>{node}</g>;
  if (el.anim === "gira") return <g key={key} transform={`translate(${cx} 0) scale(${ease(a)} 1) translate(${-cx} 0)`}>{node}</g>;
  const s = a < 1 ? 1.7 * a - 0.7 * a * a : 1; // pop con un pequeño rebote
  return <g key={key} transform={`translate(${cx} ${cy}) scale(${Math.max(0.01, s)}) translate(${-cx} ${-cy})`}>{node}</g>;
};

export const Mansion: React.FC<{ p: Progreso; noche?: number; luces?: number; rayos?: number; techoPlano?: number; caeTecho?: number }> = ({
  p, noche = 0, luces = 0, rayos = 0, techoPlano = 0, caeTecho = 0,
}) => {
  const f = useCurrentFrame();
  const porEtapa: Record<string, El[]> = {};
  ELEMENTOS.forEach((e) => { (porEtapa[e.etapa] = porEtapa[e.etapa] || []).push(e); });
  const local = (e: El) => {
    const lista = porEtapa[e.etapa]; const n = lista.length; const i = lista.indexOf(e); const P = p[e.etapa] ?? 0;
    return clamp((P * (n + 1.5) - i) / 1.5);
  };
  const capa = (c: number) => ELEMENTOS.filter((e) => e.capa === c).map((e, i) =>
    elAnim(e, local(e), <Bloque x={X(e.c)} y={Y(e.r + (e.h ?? 1) - 1)} t={B} tipo={e.tipo} w={e.w ?? 1} h={e.h ?? 1} />, `${c}-${i}`));
  const vol = ease(p.voladizo ?? 0);
  const bal = p.balcon ?? 0, cam = p.camino ?? 0, set = p.setos ?? 0, far = p.faroles ?? 0, chim = p.chimenea ?? 0;
  return (
    <g>
      <Suelo />
      {/* césped delantero y camino */}
      <rect x={-1500} y={906} width={4080} height={120} fill="#4C9E5E" />
      {cam > 0 && (() => {
        const q = ease(cam); const yb = 906 + 120 * q; const wb = B * (1 + 2.4 * q);
        return <g><path d={`M${X(0)} 880 L${X(1)} 880 L${540 + wb / 2} ${yb} L${540 - wb / 2} ${yb} Z`} fill={MAT.camino[0]} stroke={MAT.tinta} strokeWidth={2} />
          {[0.25, 0.5, 0.75].filter((v) => v < q).map((v, i) => <ellipse key={i} cx={540 + (i - 1) * 18 * v} cy={880 + 140 * v} rx={10 + 8 * v} ry={5} fill={MAT.camino[1]} />)}</g>;
      })()}
      {capa(0)}
      {vol > 0 && <rect x={X(-6)} y={Y(4) - 0.5} width={13 * B} height={12} fill="#120E28" opacity={0.45 * vol} />}
      {capa(1)}
      {capa(2)}
      {capa(3)}
      {/* humo de la chimenea */}
      {chim >= 1 && [0, 1, 2, 3, 4].map((k) => {
        const ph = ((f / 30) * 0.45 + k / 5) % 1; const R = 10 + ph * 26;
        return <circle key={k} cx={X(5) + B / 2 + Math.sin(ph * 5 + k) * 12} cy={Y(17) - ph * 140} r={R} fill={noche > 0.5 ? "#7B80A8" : "#EEF0F6"} opacity={0.85 * (1 - ph)} />;
      })}
      {/* balcón */}
      {bal > 0 && (() => {
        const s = Math.max(0.01, 1.7 * clamp(bal) - 0.7 * clamp(bal) ** 2); const cx = 540, cy = Y(5) + B;
        return <g transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
          <rect x={X(-2) - 10} y={Y(5) + B - 14} width={5 * B + 20} height={14} fill={MAT.losa[0]} stroke={MAT.tinta} strokeWidth={2} />
          <rect x={X(-2) - 10} y={Y(5) + B - 52} width={5 * B + 20} height={8} fill={MAT.valla[0]} stroke={MAT.tinta} strokeWidth={2} />
          {[...Array(9).keys()].map((i) => <rect key={i} x={X(-2) - 6 + i * 27} y={Y(5) + B - 46} width={6} height={32} fill={MAT.valla[0]} stroke={MAT.tinta} strokeWidth={1.5} />)}
        </g>;
      })()}
      {/* faroles */}
      {[-1, 1].map((sd, i) => {
        const a = clamp(far * 2.2 - i * 0.6); if (a <= 0) return null;
        const cx = 540 + sd * 52, cy = Y(2) + 26; const s = Math.max(0.01, 1.7 * a - 0.7 * a * a);
        return <g key={sd} transform={`translate(${cx} ${cy}) scale(${s}) translate(${-cx} ${-cy})`}>
          <circle cx={cx} cy={cy + 6} r={30} fill="#FFC861" opacity={0.35 + 0.3 * noche} filter="url(#brillo)" />
          <line x1={cx} y1={cy - 16} x2={cx} y2={cy - 8} stroke={MAT.tinta} strokeWidth={3} />
          <rect x={cx - 10} y={cy - 10} width={20} height={5} fill={MAT.farol[1]} stroke={MAT.tinta} strokeWidth={2} />
          <rect x={cx - 8} y={cy - 5} width={16} height={20} rx={3} fill={MAT.farol[0]} stroke={MAT.tinta} strokeWidth={2.5} />
        </g>;
      })}
      {/* setos */}
      {[[-9.5, 4], [5.5, 4]].map(([c, w], i) => {
        const a = clamp(set * 2 - i * 0.5); if (a <= 0) return null;
        const x = X(c), y = 862, cx = x + (w * B) / 2; const s = Math.max(0.01, 1.7 * a - 0.7 * a * a);
        return <g key={i} transform={`translate(${cx} ${y + 50}) scale(${s}) translate(${-cx} ${-(y + 50)})`}><Bloque x={x} y={y} t={B} tipo="seto" w={w} h={1.2} /></g>;
      })}
      {/* tejado plano que no queremos */}
      {techoPlano > 0 && (() => {
        const s = Math.max(0.01, 1.7 * clamp(techoPlano) - 0.7 * clamp(techoPlano) ** 2); const caida = caeTecho * caeTecho * 600;
        return <g transform={`translate(0 ${caida}) translate(540 ${Y(9) + 22}) scale(${s} 1) translate(-540 ${-(Y(9) + 22)})`} opacity={1 - caeTecho}>
          <rect x={X(-8)} y={Y(9) + B - 22} width={17 * B} height={22} fill={MAT.losa[0]} stroke={MAT.tinta} strokeWidth={3} />
        </g>;
      })()}
      {/* noche: oscurecer y encender ventanas */}
      {noche > 0 && <rect x={-1500} y={-1500} width={4080} height={4080} fill="#0A1030" opacity={0.62 * noche} style={{ mixBlendMode: "multiply" }} />}
      {luces > 0 && VENTANAS_LUZ.map(([c, r, w, h], i) => {
        const a = clamp(luces * (VENTANAS_LUZ.length + 1) - i); if (a <= 0) return null;
        const x = X(c), y = Y(r + h - 1), W = w * B, H = h * B; const fl = 0.88 + 0.12 * Math.sin(f / 5 + i);
        return <g key={i} opacity={a * fl}>
          <rect x={x - 26} y={y - 26} width={W + 52} height={H + 52} fill="#FFB84D" opacity={0.55} filter="url(#brillo)" />
          <rect x={x + 6} y={y + 6} width={W - 12} height={H - 12} fill="#FFD98A" />
          {rayos > 0 && <path d={`M${x} ${y + H} L${x + W} ${y + H} L${x + W + 70} ${y + H + 190} L${x - 70} ${y + H + 190} Z`} fill="#FFD27A" opacity={0.22 * rayos} filter="url(#brilloSuave)" />}
        </g>;
      })}
      {noche > 0 && <circle cx={540} cy={Y(2) + 30} r={90} fill="#FFC861" opacity={0.25 * noche * (far > 0 ? 1 : 0)} filter="url(#brillo)" />}
    </g>
  );
};

export const COMPLETA: Progreso = {
  cimientos: 1, pilares: 1, paredes: 1, ventanas: 1, trampillas: 1, piso2: 1, voladizo: 1, tejado: 1, buhardillas: 1,
  balcon: 1, chimenea: 1, faroles: 1, camino: 1, setos: 1,
};

/** Encuadre: escala alrededor de (cx, cy) y lo lleva al centro del escenario. */
export const camara = (z: number, cx: number, cy: number) => `translate(540 560) scale(${z}) translate(${-cx} ${-cy})`;
export { COLORES };
