// Capa 2D sobre el mundo: titulares, marcas proyectadas sobre la escena 3D (la línea de la mirada, el temporizador,
// la diana, la regla de altura, el check) y el botón final.
import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORES, FUENTE, TINTA, useLayout } from "./estilo";
import { proyectar } from "./mundo/camara";
import type { Plano, V3 } from "./mundo/tipos";

// ---------------------------------------------------------------- utilidades
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeIO = (x: number) => { const p = clamp(x); return p * p * (3 - 2 * p); };
/** Progreso 0..1 entre dos fracciones de la escena. */
export const tramo = (f: number, dur: number, a: number, b: number) => clamp((f / dur - a) / Math.max(0.001, b - a));
export const mezclaV = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

export const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${TINTA}`, paintOrder: "stroke fill" });

// ---------------------------------------------------------------- titular (arriba y centrado, nunca en los bordes)
export const Titular: React.FC<{ texto: string; desde?: number; hasta?: number; resalta?: string; escala?: number; color?: string }> = ({
  texto, desde = 0, hasta, resalta, escala = 1, color,
}) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 11, stiffness: 160 } });
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  return (
    <div style={{
      position: "absolute", left: L.texto.x - L.texto.ancho / 2, width: L.texto.ancho, top: L.texto.y,
      transform: `translateY(-50%) scale(${s * fuera})`, textAlign: "center", fontFamily: FUENTE,
      fontSize: L.texto.tam * escala, lineHeight: 1.08, letterSpacing: 1,
      ...contorno(12), textShadow: `0 9px 0 ${TINTA}, 0 0 40px rgba(0,0,0,0.45)`,
    }}>
      {texto.split("\n").map((l, i) => (
        <div key={i} style={{ color: resalta && l.includes(resalta) ? (color ?? COLORES.acento) : COLORES.texto }}>{l}</div>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------- marcas proyectadas sobre el mundo 3D
const usePunto = (plano: Plano, p: V3) => {
  const { width, height } = useVideoConfig();
  return proyectar(plano, p, width, height);
};

export const Check: React.FC<{ plano: Plano; en: V3; tam: number; p: number }> = ({ plano, en, tam, p }) => {
  const q = usePunto(plano, en); const L = useLayout();
  if (p <= 0 || !q.delante) return null;
  const k = (L.vertical ? 1.1 : 1) * tam;
  const pts: [number, number][] = [[-0.45, 0.02], [-0.12, 0.34], [0.48, -0.32]];
  const largo = Math.hypot(0.33, 0.32) + Math.hypot(0.6, 0.66);
  const d = `M ${q.x + pts[0][0] * k} ${q.y + pts[0][1] * k} L ${q.x + pts[1][0] * k} ${q.y + pts[1][1] * k} L ${q.x + pts[2][0] * k} ${q.y + pts[2][1] * k}`;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {[TINTA, "#4ADE80"].map((c, i) => (
          <path key={c} d={d} fill="none" stroke={c} strokeWidth={k * (i ? 0.12 : 0.2)} strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray={largo * k} strokeDashoffset={largo * k * (1 - ease(p))} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** Texto anclado a un punto del mundo. tachado: 0..1 (una raya roja lo cruza). */
export const Etiqueta: React.FC<{ plano: Plano; en: V3; texto: string; p: number; color?: string; tam?: number; dy?: number; tachado?: number }> = ({
  plano, en, texto, p, color = COLORES.acento, tam = 64, dy = 0, tachado = 0,
}) => {
  const q = usePunto(plano, en); const L = useLayout();
  if (p <= 0 || !q.delante) return null;
  const s = spring({ frame: Math.round(p * 20), fps: 30, config: { damping: 9, stiffness: 180 } });
  return (
    <div style={{ position: "absolute", left: q.x, top: q.y + dy, transform: `translate(-50%, -50%) scale(${s})`, fontFamily: FUENTE,
      fontSize: tam * (L.vertical ? 1.1 : 1), color, ...contorno(10), textShadow: `0 7px 0 ${TINTA}`, whiteSpace: "nowrap" }}>
      {texto}
      {tachado > 0 && (
        <div style={{ position: "absolute", left: "-6%", top: "50%", height: tam * 0.16, width: `${112 * ease(tachado)}%`, background: "#F2545B",
          border: `5px solid ${TINTA}`, borderRadius: 8, transform: "translateY(-50%) rotate(-4deg)" }} />
      )}
    </div>
  );
};

// ---------------------------------------------------------------- botón final «¡Sígueme!»
export const BotonSeguir: React.FC<{ desde: number }> = ({ desde }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 9, stiffness: 150 } });
  const latido = 1 + 0.04 * Math.sin((f - desde) / 5);
  const tam = L.vertical ? 84 : 72;
  return (
    <div style={{ position: "absolute", left: L.w / 2, top: L.boton, transform: `translate(-50%, -50%) scale(${s * latido})`,
      background: COLORES.acento, border: `9px solid ${TINTA}`, borderRadius: 26, padding: `${tam * 0.28}px ${tam * 0.75}px`,
      boxShadow: `0 12px 0 ${TINTA}, 0 0 60px ${COLORES.acento}99`, fontFamily: FUENTE, fontSize: tam, color: TINTA, whiteSpace: "nowrap" }}>
      ¡SÍGUEME!
    </div>
  );
};

// ---------------------------------------------------------------- la mirada: una línea de puntos que va de unos ojos a otros
export const Mirada: React.FC<{ plano: Plano; de: V3; a: V3; p: number; fuera?: number; color?: string }> = ({ plano, de, a, p, fuera = 0, color = COLORES.principal }) => {
  const f = useCurrentFrame(); const L = useLayout();
  const q1 = usePunto(plano, de), q2 = usePunto(plano, a);
  if (p <= 0 || fuera >= 1 || !q1.delante || !q2.delante) return null;
  const t = ease(p);
  const x2 = q1.x + (q2.x - q1.x) * t, y2 = q1.y + (q2.y - q1.y) * t;
  const k = L.vertical ? 1.15 : 1;
  const op = 1 - fuera;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: op }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <line x1={q1.x} y1={q1.y} x2={x2} y2={y2} stroke={TINTA} strokeWidth={15 * k} strokeLinecap="round" strokeDasharray={`${26 * k} ${18 * k}`} strokeDashoffset={-f * 3} />
        <line x1={q1.x} y1={q1.y} x2={x2} y2={y2} stroke={color} strokeWidth={8 * k} strokeLinecap="round" strokeDasharray={`${26 * k} ${18 * k}`} strokeDashoffset={-f * 3}
          style={{ filter: `drop-shadow(0 0 ${12 * k}px ${color})` }} />
      </svg>
    </AbsoluteFill>
  );
};

/** Temporizador circular: se llena en «dura» fotogramas y muestra el texto en el centro. */
export const Temporizador: React.FC<{ x: number; y: number; desde: number; dura: number; texto: string; hasta?: number; r?: number }> = ({ x, y, desde, dura, texto, hasta, r = 110 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 12, stiffness: 180 } });
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  const lleno = clamp((f - desde - 4) / dura);
  const R = r * (L.vertical ? 1.15 : 1), C = 2 * Math.PI * R;
  const golpe = lleno >= 1 ? Math.max(0, 1 - (f - desde - 4 - dura) / 10) : 0;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s * fuera * (1 + 0.12 * golpe)})` }}>
      <svg width={R * 2 + 60} height={R * 2 + 60} viewBox={`${-R - 30} ${-R - 30} ${R * 2 + 60} ${R * 2 + 60}`} style={{ overflow: "visible" }}>
        <circle r={R} fill="rgba(11,8,23,0.72)" stroke={TINTA} strokeWidth={30} />
        <circle r={R} fill="none" stroke="#2A1E40" strokeWidth={16} />
        <circle r={R} fill="none" stroke={lleno >= 1 ? COLORES.acento : COLORES.principal} strokeWidth={16} strokeLinecap="round"
          strokeDasharray={C} strokeDashoffset={C * (1 - lleno)} transform="rotate(-90)"
          style={{ filter: `drop-shadow(0 0 ${10 + 30 * golpe}px ${lleno >= 1 ? COLORES.acento : COLORES.principal})` }} />
        <text textAnchor="middle" dominantBaseline="central" fontFamily={FUENTE} fontSize={R * 0.62} fill={COLORES.texto}
          stroke={TINTA} strokeWidth={10} paintOrder="stroke">{texto}</text>
      </svg>
    </div>
  );
};

/** Diana: cuatro esquinas que se cierran sobre un punto del mundo y se fijan (el enderman elige a su presa). */
export const Diana: React.FC<{ plano: Plano; en: V3; p: number; tam?: number; color?: string }> = ({ plano, en, p, tam = 190, color }) => {
  const f = useCurrentFrame(); const L = useLayout();
  const q = usePunto(plano, en);
  if (p <= 0 || !q.delante) return null;
  const t = ease(p);
  const k = (L.vertical ? 1.15 : 1) * tam * (1.9 - 0.9 * t) / 2;
  const fija = p >= 1;
  const c = color ?? (fija ? COLORES.acento : COLORES.principal);
  const l = k * 0.42;
  const giro = (1 - t) * 45;
  const esquinas = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <g transform={`translate(${q.x} ${q.y}) rotate(${giro}) scale(${fija ? 1 + 0.04 * Math.sin(f / 2) : 1})`} opacity={Math.min(1, p * 3)}>
          {[TINTA, c].map((col, i) => (
            <g key={i} stroke={col} strokeWidth={i ? 10 : 18} fill="none" strokeLinecap="square" style={i ? { filter: `drop-shadow(0 0 12px ${c})` } : undefined}>
              {esquinas.map(([sx, sy], j) => (
                <path key={j} d={`M ${sx * k} ${sy * k - sy * l} L ${sx * k} ${sy * k} L ${sx * k - sx * l} ${sy * k}`} />
              ))}
            </g>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Regla de altura junto a un personaje: una barra que sube del suelo a su cabeza con una marca por bloque. */
export const Regla: React.FC<{ plano: Plano; base: V3; alto: number; p: number; texto: string; lado?: number; color?: string }> = ({ plano, base, alto, p, texto, lado = 1, color = COLORES.acento }) => {
  const L = useLayout();
  const q0 = usePunto(plano, base), q1 = usePunto(plano, [base[0], base[1] + alto, base[2]]);
  if (p <= 0 || !q0.delante || !q1.delante) return null;
  const t = ease(p);
  const yTop = q0.y + (q1.y - q0.y) * t;
  const marcas = [1, 2].map((b) => entre(q0.y, q1.y, b / alto)).filter((y) => y >= yTop);
  const tam = L.vertical ? 54 : 46;
  const x = q0.x;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {[TINTA, color].map((c, i) => (
          <g key={i} stroke={c} strokeWidth={i ? 7 : 15} strokeLinecap="round">
            <line x1={x} y1={q0.y} x2={x} y2={yTop} />
            <line x1={x - 22} y1={q0.y} x2={x + 22} y2={q0.y} />
            {t > 0.98 && <line x1={x - 22} y1={yTop} x2={x + 22} y2={yTop} />}
            {marcas.map((y, j) => <line key={j} x1={x - 12} y1={y} x2={x + 12} y2={y} />)}
          </g>
        ))}
      </svg>
      {t > 0.6 && (
        <div style={{ position: "absolute", left: x + lado * 34, top: (q0.y + yTop) / 2, transform: `translate(${lado > 0 ? 0 : -100}%, -50%) scale(${ease((t - 0.6) / 0.4)})`,
          fontFamily: FUENTE, fontSize: tam, color, ...contorno(9), textShadow: `0 6px 0 ${TINTA}`, whiteSpace: "nowrap", lineHeight: 1.05, textAlign: lado > 0 ? "left" : "right" }}>
          {texto.split("\n").map((l, i) => <div key={i}>{l}</div>)}
        </div>
      )}
    </AbsoluteFill>
  );
};
const entre = (y0: number, y1: number, k: number) => y0 + (y1 - y0) * k;

/** Contorno de un bloque (como el recuadro de selección del juego): sus 12 aristas, discontinuas y latiendo. */
export const Contorno: React.FC<{ plano: Plano; bloque: V3; p: number; color?: string }> = ({ plano, bloque, p, color = COLORES.principal }) => {
  const f = useCurrentFrame(); const { width, height } = useVideoConfig(); const L = useLayout();
  if (p <= 0) return null;
  const [bx, by, bz] = bloque;
  const g = 0.52 + 0.04 * Math.sin(f / 4);
  const esq = [-1, 1].flatMap((sx) => [-1, 1].flatMap((sy) => [-1, 1].map((sz) => proyectar(plano, [bx + sx * g, by + 0.5 + sy * g, bz + sz * g], width, height))));
  if (esq.some((q) => !q.delante)) return null;
  const aristas = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const k = L.vertical ? 1.15 : 1;
  const op = ease(p) * (0.75 + 0.25 * Math.sin(f / 3));
  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: op }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {[TINTA, color].map((c, i) => (
          <g key={i} stroke={c} strokeWidth={(i ? 6 : 13) * k} strokeLinecap="round" strokeDasharray={`${18 * k} ${12 * k}`} strokeDashoffset={-f * 2}
            style={i ? { filter: `drop-shadow(0 0 ${10 * k}px ${color})` } : undefined}>
            {aristas.map(([a, b], j) => <line key={j} x1={esq[a].x} y1={esq[a].y} x2={esq[b].x} y2={esq[b].y} />)}
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};
