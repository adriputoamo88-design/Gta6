// Capa 2D sobre el mundo 3D: titulares, marcas ancladas a puntos de la escena (check, distancia, «¡PLOF!»),
// el aviso de los chilladores, el medidor de ruido y el botón final. Todo en la zona central, nunca en los bordes.
import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { COLORES, FUENTE, TINTA, useLayout } from "./estilo";
import { proyectar } from "./mundo/camara";
import type { Plano, V3 } from "./mundo/tipos";

// ---------------------------------------------------------------- utilidades
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeIO = (x: number) => { const p = clamp(x); return p * p * (3 - 2 * p); };
export const mezclaV = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
export const contorno = (px: number): React.CSSProperties => ({ WebkitTextStroke: `${px}px ${TINTA}`, paintOrder: "stroke fill" });

// ---------------------------------------------------------------- titular (arriba y centrado, nunca en los bordes)
export const Titular: React.FC<{ texto: string; desde?: number; hasta?: number; resalta?: string; escala?: number; color?: string; tiembla?: number }> = ({
  texto, desde = 0, hasta, resalta, escala = 1, color, tiembla = 0,
}) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 11, stiffness: 160 } });
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  // si una línea es larga, la letra se reduce para que el titular (incluido el rebote de entrada) no se acerque a los bordes
  const letras = Math.max(...texto.split("\n").map((l) => l.length));
  const tam = Math.min(L.texto.tam * escala, (L.texto.ancho * 0.8) / (letras * 0.66));
  const dx = tiembla * 9 * Math.sin(f * 2.7), dy = tiembla * 6 * Math.cos(f * 3.3);
  return (
    <div style={{
      position: "absolute", left: L.texto.x - L.texto.ancho / 2 + dx, width: L.texto.ancho, top: L.texto.y + dy,
      transform: `translateY(-50%) scale(${s * fuera})`, textAlign: "center", fontFamily: FUENTE,
      fontSize: tam, lineHeight: 1.08, letterSpacing: 1,
      ...contorno(12), textShadow: `0 9px 0 ${TINTA}, 0 0 40px rgba(0,0,0,0.45)`,
    }}>
      {texto.split("\n").map((l, i) => (
        <div key={i} style={{ color: resalta && l.includes(resalta) ? (color ?? COLORES.acento) : COLORES.texto }}>{l}</div>
      ))}
    </div>
  );
};

// ---------------------------------------------------------------- marcas ancladas al mundo 3D
const usePunto = (plano: Plano, p: V3) => {
  const { width, height } = useVideoConfig();
  return proyectar(plano, p, width, height);
};

/** Check verde que se dibuja sobre un punto del mundo (p: 0..1). */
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

/** Texto anclado a un punto del mundo (p: 0..1 entra con rebote). */
export const Etiqueta: React.FC<{ plano: Plano; en: V3; texto: string; p: number; color?: string; tam?: number; dy?: number; golpe?: number }> = ({
  plano, en, texto, p, color = COLORES.texto, tam = 60, dy = 0, golpe = 0,
}) => {
  const q = usePunto(plano, en); const L = useLayout();
  if (p <= 0 || !q.delante) return null;
  const s = spring({ frame: Math.round(p * 20), fps: 30, config: { damping: 9, stiffness: 180 } });
  return (
    <div style={{ position: "absolute", left: q.x, top: q.y + dy, transform: `translate(-50%, -50%) scale(${s * (1 + 0.25 * golpe)})`, fontFamily: FUENTE,
      fontSize: tam * (L.vertical ? 1.1 : 1), color, ...contorno(10), textShadow: `0 7px 0 ${TINTA}`, whiteSpace: "nowrap" }}>
      {texto}
    </div>
  );
};

/** Onomatopeya de cómic sobre un punto del mundo: estrella blanca con el texto dentro. */
export const Estallido: React.FC<{ plano: Plano; en: V3; texto: string; desde: number; hasta: number; tam?: number }> = ({ plano, en, texto, desde, hasta, tam = 70 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  const q = usePunto(plano, en);
  if (f < desde || f > hasta + 8 || !q.delante) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 8, stiffness: 220 } });
  const fuera = 1 - ease((f - hasta) / 8);
  const k = tam * (L.vertical ? 1.15 : 1);
  const R = k * 1.9, r = k * 1.25, n = 12;
  const pts = Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r : R * (0.9 + 0.1 * Math.sin(i * 2.3));
    return `${Math.cos(a) * rr},${Math.sin(a) * rr * 0.72}`;
  }).join(" ");
  // se coloca un poco por encima del punto y nunca cerca de los bordes
  const x = Math.max(L.margen + R, Math.min(L.w - L.margen - R, q.x));
  const y = Math.max(L.margen + R, q.y - k * 1.2);
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s * fuera}) rotate(${-6 + 3 * Math.sin((f - desde) / 3)}deg)` }}>
      <svg width={R * 2 + 24} height={R * 1.5 + 24} viewBox={`${-R - 12} ${-R * 0.75 - 12} ${R * 2 + 24} ${R * 1.5 + 24}`} style={{ display: "block", filter: `drop-shadow(0 8px 0 ${TINTA})` }}>
        <polygon points={pts} fill={COLORES.texto} stroke={TINTA} strokeWidth={10} strokeLinejoin="round" />
      </svg>
      <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", fontFamily: FUENTE, fontSize: k, color: COLORES.acento, ...contorno(9), whiteSpace: "nowrap" }}>
        {texto}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- aviso de los chilladores
/** Cuatro chilladores en miniatura en la zona del titular: se encienden con cada chillido; el cuarto, en ámbar. */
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

// ---------------------------------------------------------------- medidor de ruido
/** Medidor de ruido en la zona del titular: barras de sonido y una lectura en decibelios.
 *  nivel: 0 = silencio (barras planas y «0 dB»), 1 = mucho ruido (barras altas, en ámbar). */
export const Medidor: React.FC<{ nivel: (f: number) => number; desde: number; hasta?: number }> = ({ nivel, desde, hasta }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 13, stiffness: 170 } });
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  const n = 9, ancho = L.vertical ? 44 : 38, gap = ancho * 0.5, alto = L.vertical ? 170 : 140;
  const v = clamp(nivel(f));
  const total = n * ancho + (n - 1) * gap;
  const color = v > 0.66 ? COLORES.acento : COLORES.principal;
  const db = Math.round(v * 90);
  const tam = L.vertical ? 72 : 62;
  return (
    <div style={{ position: "absolute", left: L.w / 2, top: L.texto.y, transform: `translate(-50%, -50%) scale(${s * fuera})`, display: "flex", alignItems: "center", gap: ancho * 1.2 }}>
      <div style={{ position: "relative", width: total, height: alto }}>
        {Array.from({ length: n }, (_, i) => {
          const forma = 0.35 + 0.65 * Math.sin(Math.PI * (i + 0.5) / n);
          const vibra = 0.55 + 0.45 * Math.abs(Math.sin(f * 0.9 + i * 1.7) * Math.cos(f * 0.37 + i * 0.6));
          const h = Math.max(ancho * 0.8, alto * v * forma * vibra);
          return (
            <div key={i} style={{ position: "absolute", left: i * (ancho + gap), top: (alto - h) / 2, width: ancho, height: h, borderRadius: ancho / 2,
              background: color, border: `7px solid ${TINTA}`, boxShadow: `0 7px 0 ${TINTA}, 0 0 28px ${color}88` }} />
          );
        })}
      </div>
      <div style={{ fontFamily: FUENTE, fontSize: tam, color: COLORES.texto, ...contorno(9), textShadow: `0 6px 0 ${TINTA}`, whiteSpace: "nowrap", minWidth: tam * 2.6 }}>
        {db} dB
      </div>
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
