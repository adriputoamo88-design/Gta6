// Capa 2D sobre el mundo: titulares, número de paso, marcas proyectadas sobre la escena e interfaz de juego.
import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORES, FUENTE, TINTA, useLayout } from "./estilo";
import { TIPOS, type NombreTipo } from "./mundo/bloques";
import { colorMedio } from "./mundo/texturas";
import { proyectar } from "./mundo/camara";
import type { Plano, V3 } from "./mundo/tipos";

// ---------------------------------------------------------------- utilidades
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeIO = (x: number) => { const p = clamp(x); return p * p * (3 - 2 * p); };
/** Progreso 0..1 entre dos fracciones de la escena. */
export const tramo = (f: number, dur: number, a: number, b: number) => clamp((f / dur - a) / Math.max(0.001, b - a));
export const mezclaV = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${TINTA}`, paintOrder: "stroke fill" });

// ---------------------------------------------------------------- titulares
export const Titular: React.FC<{ texto: string; desde?: number; hasta?: number; resalta?: string; escala?: number }> = ({
  texto, desde = 0, hasta, resalta, escala = 1,
}) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 11, stiffness: 160 } });
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  const lineas = texto.split("\n");
  return (
    <div
      style={{
        position: "absolute", left: L.texto.x - L.texto.ancho / 2, width: L.texto.ancho, top: L.texto.y,
        transform: `translateY(-50%) scale(${s * fuera})`, textAlign: "center", fontFamily: FUENTE,
        fontSize: L.texto.tam * escala, lineHeight: 1.08, letterSpacing: 1,
        ...contorno(12), textShadow: `0 9px 0 ${TINTA}, 0 0 40px rgba(0,0,0,0.35)`,
      }}
    >
      {lineas.map((l, i) => (
        <div key={i} style={{ color: resalta && l.includes(resalta) ? COLORES.acento : COLORES.texto }}>{l}</div>
      ))}
    </div>
  );
};

/** Número de paso + palabra clave, en una fila. */
export const Paso: React.FC<{ n: number; palabra: string; desde?: number; hasta?: number }> = ({ n, palabra, desde = 0, hasta }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 10, stiffness: 170 } });
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  const D = L.vertical ? 132 : 122;
  return (
    <div style={{ position: "absolute", left: L.texto.x - L.texto.ancho / 2, width: L.texto.ancho, top: L.texto.y,
      transform: `translateY(-50%) scale(${s * fuera})`, display: "flex", alignItems: "center", justifyContent: "center", gap: 26 }}>
      <div style={{ width: D, height: D, borderRadius: D, background: COLORES.acento, border: `9px solid ${TINTA}`,
        boxShadow: `0 9px 0 ${TINTA}, 0 0 50px ${COLORES.acento}88`, display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: FUENTE, fontSize: D * 0.6, color: TINTA, transform: `rotate(${Math.sin(f / 9) * 4}deg)`, flexShrink: 0 }}>
        {n}
      </div>
      <div style={{ fontFamily: FUENTE, fontSize: L.texto.tam * 0.92, color: COLORES.texto, ...contorno(12),
        textShadow: `0 9px 0 ${TINTA}`, letterSpacing: 1 }}>{palabra}</div>
    </div>
  );
};

// ---------------------------------------------------------------- marcas proyectadas sobre el mundo 3D
const usePunto = (plano: Plano, p: V3) => {
  const { width, height } = useVideoConfig();
  return proyectar(plano, p, width, height);
};

export const CruzRoja: React.FC<{ plano: Plano; en: V3; tam: number; p: number }> = ({ plano, en, tam, p }) => {
  const q = usePunto(plano, en);
  const L = useLayout();
  if (p <= 0 || !q.delante) return null;
  const t = ease(p) , k = (L.vertical ? 1.15 : 1) * tam, h = k / 2;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <g strokeLinecap="round" fill="none">
          {[TINTA, "#F2545B"].map((c, i) => (
            <g key={c} stroke={c} strokeWidth={k * (i ? 0.12 : 0.2)}>
              <line x1={q.x - h} y1={q.y - h} x2={q.x - h + k * t} y2={q.y - h + k * t} />
              <line x1={q.x + h} y1={q.y - h} x2={q.x + h - k * Math.max(0, t * 2 - 1) * 1} y2={q.y - h + k * Math.max(0, t * 2 - 1)} />
            </g>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/** Texto pequeño anclado a un punto del mundo (cotas, «+1»…). */
export const Etiqueta: React.FC<{ plano: Plano; en: V3; texto: string; p: number; color?: string; tam?: number; dy?: number }> = ({
  plano, en, texto, p, color = COLORES.acento, tam = 70, dy = 0,
}) => {
  const q = usePunto(plano, en);
  const L = useLayout();
  if (p <= 0 || !q.delante) return null;
  const s = spring({ frame: Math.round(p * 20), fps: 30, config: { damping: 9, stiffness: 180 } });
  return (
    <div style={{ position: "absolute", left: q.x, top: q.y + dy, transform: `translate(-50%, -50%) scale(${s})`, fontFamily: FUENTE,
      fontSize: tam * (L.vertical ? 1.1 : 1), color, ...contorno(10), textShadow: `0 7px 0 ${TINTA}`, whiteSpace: "nowrap" }}>
      {texto}
    </div>
  );
};

/** Cota entre dos puntos del mundo, con su número en medio. */
export const Cota: React.FC<{ plano: Plano; a: V3; b: V3; texto: string; p: number }> = ({ plano, a, b, texto, p }) => {
  const A = usePunto(plano, a), B = usePunto(plano, b);
  const L = useLayout();
  if (p <= 0 || !A.delante || !B.delante) return null;
  const t = ease(p);
  const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
  const x1 = mx + (A.x - mx) * t, y1 = my + (A.y - my) * t, x2 = mx + (B.x - mx) * t, y2 = my + (B.y - my) * t;
  const ang = Math.atan2(B.y - A.y, B.x - A.x), nx = -Math.sin(ang) * 16, ny = Math.cos(ang) * 16;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {[TINTA, "#F5F7FA"].map((c, i) => (
          <g key={c} stroke={c} strokeWidth={i ? 6 : 13} strokeLinecap="round">
            <line x1={x1} y1={y1} x2={x2} y2={y2} />
            <line x1={x1 - nx} y1={y1 - ny} x2={x1 + nx} y2={y1 + ny} />
            <line x1={x2 - nx} y1={y2 - ny} x2={x2 + nx} y2={y2 + ny} />
          </g>
        ))}
      </svg>
      <div style={{ position: "absolute", left: mx, top: my, transform: `translate(-50%, -50%) scale(${t})`, fontFamily: FUENTE,
        fontSize: L.vertical ? 74 : 64, color: COLORES.acento, ...contorno(10), textShadow: `0 6px 0 ${TINTA}` }}>{texto}</div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- interfaz de juego (solo en primera persona)
const icono = (tipo: NombreTipo) => {
  const t = TIPOS[tipo];
  const caras = t.caras ?? ["blanco", "blanco", "blanco"];
  return { arriba: colorMedio(caras[0]), lado: colorMedio(caras[2]) };
};
const oscurece = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v * k).toString(16).padStart(2, "0"));
  return `#${c.join("")}`;
};

const IconoBloque: React.FC<{ tipo: NombreTipo; s: number }> = ({ tipo, s }) => {
  const { arriba, lado } = icono(tipo);
  const a = s * 0.42, h = s * 0.25;
  const cx = 0, top = -s * 0.36;
  const p = (pts: number[][]) => pts.map((q) => q.join(",")).join(" ");
  return (
    <g>
      <polygon points={p([[cx, top], [cx + a, top + h], [cx, top + 2 * h], [cx - a, top + h]])} fill={arriba} stroke={TINTA} strokeWidth={s * 0.03} />
      <polygon points={p([[cx - a, top + h], [cx, top + 2 * h], [cx, top + 2 * h + a * 1.05], [cx - a, top + h + a * 1.05]])} fill={oscurece(lado, 0.84)} stroke={TINTA} strokeWidth={s * 0.03} />
      <polygon points={p([[cx + a, top + h], [cx, top + 2 * h], [cx, top + 2 * h + a * 1.05], [cx + a, top + h + a * 1.05]])} fill={oscurece(lado, 0.66)} stroke={TINTA} strokeWidth={s * 0.03} />
    </g>
  );
};

export const Interfaz: React.FC<{ hud: NonNullable<Plano["hud"]> }> = ({ hud }) => {
  const L = useLayout();
  const c = L.barra.celda, n = hud.items.length, ancho = c * n;
  const x0 = L.w / 2 - ancho / 2, y0 = L.barra.y - c / 2;
  const m = L.vertical ? 20 : 17;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {/* mira */}
        <g stroke="#F5F7FA" strokeWidth={4} opacity={0.9} style={{ mixBlendMode: "difference" }}>
          <line x1={L.w / 2 - m} y1={L.h / 2} x2={L.w / 2 + m} y2={L.h / 2} />
          <line x1={L.w / 2} y1={L.h / 2 - m} x2={L.w / 2} y2={L.h / 2 + m} />
        </g>
        {/* barra de objetos */}
        <rect x={x0 - 6} y={y0 - 6} width={ancho + 12} height={c + 12} rx={6} fill="rgba(11,19,34,0.55)" stroke={TINTA} strokeWidth={4} />
        {hud.items.map((t, i) => (
          <g key={i}>
            <rect x={x0 + i * c + 3} y={y0 + 3} width={c - 6} height={c - 6} rx={4} fill="rgba(150,160,180,0.28)" stroke="rgba(245,247,250,0.35)" strokeWidth={2} />
            <g transform={`translate(${x0 + i * c + c / 2} ${y0 + c / 2 + c * 0.04})`}><IconoBloque tipo={t} s={c * 0.92} /></g>
          </g>
        ))}
        <rect x={x0 + hud.slot * c - 4} y={y0 - 4} width={c + 8} height={c + 8} rx={7} fill="none" stroke="#F5F7FA" strokeWidth={6} />
        <rect x={x0 + hud.slot * c - 9} y={y0 - 9} width={c + 18} height={c + 18} rx={9} fill="none" stroke={TINTA} strokeWidth={4} />
      </svg>
    </AbsoluteFill>
  );
};
