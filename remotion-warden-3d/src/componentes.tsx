// Capa 2D sobre el mundo: titulares, marcas proyectadas sobre la escena 3D, bocadillo, interfaz de juego y botón final.
import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORES, FUENTE, TINTA, useLayout } from "./estilo";
import { MAPAS, type NombreObjeto } from "./mundo/objetos";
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

/** Palabra en la zona del titular que se tacha con una raya roja (lo que se pierde). */
export const Tachado: React.FC<{ texto: string; desde: number; tacha: number; hasta?: number; color?: string }> = ({ texto, desde, tacha, hasta, color }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 11, stiffness: 170 } });
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  const raya = ease((f - tacha) / 7);
  return (
    <div style={{ position: "absolute", left: L.w / 2, top: L.texto.y, transform: `translate(-50%, -50%) scale(${s * fuera})`,
      fontFamily: FUENTE, fontSize: L.texto.tam, color: color ?? COLORES.texto, ...contorno(12), textShadow: `0 9px 0 ${TINTA}`, whiteSpace: "nowrap" }}>
      <span style={{ opacity: 1 - 0.35 * raya }}>{texto}</span>
      {raya > 0 && (
        <div style={{ position: "absolute", left: "-5%", top: "52%", height: L.texto.tam * 0.17, width: `${110 * raya}%`, background: "#F2545B",
          border: `6px solid ${TINTA}`, borderRadius: 10, transform: "translateY(-50%) rotate(-3deg)" }} />
      )}
    </div>
  );
};

// ---------------------------------------------------------------- marcas proyectadas sobre el mundo 3D
const usePunto = (plano: Plano, p: V3) => {
  const { width, height } = useVideoConfig();
  return proyectar(plano, p, width, height);
};

export const CruzRoja: React.FC<{ plano: Plano; en: V3; tam: number; p: number }> = ({ plano, en, tam, p }) => {
  const q = usePunto(plano, en); const L = useLayout();
  if (p <= 0 || !q.delante) return null;
  const t = ease(p), k = (L.vertical ? 1.1 : 1) * tam, h = k / 2;
  const t1 = clamp(t * 2), t2 = clamp(t * 2 - 1);
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <g strokeLinecap="round" fill="none">
          {[TINTA, "#F2545B"].map((c, i) => (
            <g key={c} stroke={c} strokeWidth={k * (i ? 0.12 : 0.2)}>
              <line x1={q.x - h} y1={q.y - h} x2={q.x - h + k * t1} y2={q.y - h + k * t1} />
              {t2 > 0 && <line x1={q.x + h} y1={q.y - h} x2={q.x + h - k * t2} y2={q.y - h + k * t2} />}
            </g>
          ))}
        </g>
      </svg>
    </AbsoluteFill>
  );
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

/** Bocadillo de pensamiento junto a la cabeza del personaje. */
export const Bocadillo: React.FC<{ plano: Plano; en: V3; texto: string; desde: number; hasta?: number }> = ({ plano, en, texto, desde, hasta }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  const q = usePunto(plano, en);
  if (f < desde || (hasta !== undefined && f > hasta + 8) || !q.delante) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 10, stiffness: 170 } });
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  const tam = L.vertical ? 66 : 58;
  // el bocadillo se coloca por encima y a un lado de la cabeza, sin salirse de la zona segura
  const ancho = tam * texto.length * 0.56 + 90;
  const x = Math.max(L.margen + ancho / 2, Math.min(L.w - L.margen - ancho / 2, q.x + (L.vertical ? 0 : ancho * 0.35)));
  const y = Math.max(L.texto.y + (L.vertical ? 260 : 170), q.y - (L.vertical ? 230 : 190));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {[0, 1, 2].map((i) => {
        const t = clamp((f - desde - i * 3) / 6) * fuera;
        const r = [16, 24, 34][i] * (L.vertical ? 1.15 : 1);
        const bx = q.x + (x - q.x) * (0.2 + i * 0.22), by = q.y - 40 + (y - q.y + 40) * (0.2 + i * 0.22);
        return <div key={i} style={{ position: "absolute", left: bx - r / 2, top: by - r / 2, width: r, height: r, borderRadius: r,
          background: COLORES.texto, border: `6px solid ${TINTA}`, transform: `scale(${t})` }} />;
      })}
      <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s * fuera})`, background: COLORES.texto,
        border: `8px solid ${TINTA}`, borderRadius: 60, padding: `${tam * 0.35}px ${tam * 0.7}px`, boxShadow: `0 10px 0 ${TINTA}`,
        fontFamily: FUENTE, fontSize: tam, color: TINTA, whiteSpace: "nowrap" }}>
        {texto}
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- iconos de píxeles (los mismos sprites que en 3D)
export const IconoObjeto: React.FC<{ obj: NombreObjeto; s: number }> = ({ obj, s }) => {
  const m = MAPAS[obj]; const p = s / 16;
  return (
    <g transform={`translate(${-s / 2} ${-s / 2})`}>
      {m.flatMap((fila, y) => fila.map((c, x) => (c ? <rect key={`${x}-${y}`} x={x * p} y={y * p} width={p + 0.4} height={p + 0.4} fill={c} /> : null)))}
    </g>
  );
};
const CORAZON = ["..##.##..", ".#######.", "#########", "#########", ".#######.", "..#####..", "...###...", "....#...."];
const Corazon: React.FC<{ x: number; y: number; p: number; lleno: boolean }> = ({ x, y, p, lleno }) => (
  <g transform={`translate(${x} ${y})`}>
    {CORAZON.flatMap((fila, j) => [...fila].map((ch, i) => (ch === "#" ? (
      <rect key={`${i}-${j}`} x={i * p} y={j * p} width={p + 0.3} height={p + 0.3}
        fill={!lleno ? "#3A2230" : (i === 2 && j === 1) || (i === 1 && j === 2) ? "#FFC2C2" : j > 4 ? "#B81E2D" : "#E8323F"} />
    ) : null)))}
  </g>
);

export const Interfaz: React.FC<{ hud: NonNullable<Plano["hud"]> }> = ({ hud }) => {
  const L = useLayout();
  const c = L.barra.celda, n = hud.items.length, ancho = c * n;
  const x0 = L.w / 2 - ancho / 2, y0 = L.barra.y - c / 2;
  const m = L.vertical ? 20 : 17;
  const pc = c * 0.045;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        <g stroke="#F5F7FA" strokeWidth={4} opacity={0.9}>
          <line x1={L.w / 2 - m} y1={L.h / 2} x2={L.w / 2 + m} y2={L.h / 2} />
          <line x1={L.w / 2} y1={L.h / 2 - m} x2={L.w / 2} y2={L.h / 2 + m} />
        </g>
        {hud.corazones !== undefined && Array.from({ length: 10 }, (_, i) => (
          <Corazon key={i} x={x0 + i * pc * 10.5} y={y0 - pc * 12} p={pc} lleno={i < hud.corazones!} />
        ))}
        <rect x={x0 - 6} y={y0 - 6} width={ancho + 12} height={c + 12} rx={6} fill="rgba(11,16,32,0.6)" stroke={TINTA} strokeWidth={4} />
        {hud.items.map((it, i) => (
          <g key={i}>
            <rect x={x0 + i * c + 3} y={y0 + 3} width={c - 6} height={c - 6} rx={4} fill="rgba(150,160,180,0.22)" stroke="rgba(245,247,250,0.3)" strokeWidth={2} />
            {it && <g transform={`translate(${x0 + i * c + c / 2} ${y0 + c / 2})`}><IconoObjeto obj={it.obj} s={c * 0.74} /></g>}
            {it?.n !== undefined && it.n > 1 && (
              <text x={x0 + (i + 1) * c - 8} y={y0 + c - 8} textAnchor="end" fontFamily={FUENTE} fontSize={c * 0.36} fill="#F5F7FA"
                stroke={TINTA} strokeWidth={c * 0.08} paintOrder="stroke">{it.n}</text>
            )}
          </g>
        ))}
        <rect x={x0 + hud.slot * c - 4} y={y0 - 4} width={c + 8} height={c + 8} rx={7} fill="none" stroke="#F5F7FA" strokeWidth={6} />
        <rect x={x0 + hud.slot * c - 9} y={y0 - 9} width={c + 18} height={c + 18} rx={9} fill="none" stroke={TINTA} strokeWidth={4} />
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- nivel de aviso de los chilladores
/** Cuatro chilladores en miniatura en la zona del titular: se van encendiendo con cada chillido; el cuarto, en rojo. */
export const Aviso: React.FC<{ n: number; desde: number; ultimo: number; hasta?: number }> = ({ n, desde, ultimo, hasta }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 12, stiffness: 170 } });
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  const tam = L.vertical ? 118 : 96, gap = tam * 0.32;
  return (
    <div style={{ position: "absolute", left: L.w / 2, top: L.texto.y, transform: `translate(-50%, -50%) scale(${s * fuera})`, display: "flex", gap }}>
      {[0, 1, 2, 3].map((i) => {
        const lleno = i < n;
        const golpe = lleno && i === n - 1 ? Math.max(0, 1 - (f - ultimo) / 9) : 0;
        const color = i === 3 ? COLORES.acento : COLORES.principal;
        return (
          <svg key={i} width={tam} height={tam} viewBox="0 0 16 16" shapeRendering="crispEdges"
            style={{ transform: `scale(${1 + 0.4 * golpe})`, filter: `drop-shadow(0 6px 0 ${TINTA})${lleno ? ` drop-shadow(0 0 ${18 + 30 * golpe}px ${color})` : ""}` }}>
            <rect x={0} y={0} width={16} height={16} fill={TINTA} />
            <rect x={1} y={1} width={14} height={14} fill={lleno ? "#E9E4D2" : "#3A4048"} />
            <rect x={3} y={3} width={10} height={10} fill="#071318" />
            <rect x={5} y={5} width={6} height={6} fill={lleno ? color : "#0F2A34"} />
            {lleno && <rect x={7} y={7} width={2} height={2} fill="#FFFFFF" />}
          </svg>
        );
      })}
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
