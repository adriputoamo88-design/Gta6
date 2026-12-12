// Capa 2D sobre el mundo: titulares, etiquetas y señales que apuntan a un punto de la escena 3D, medidas, la marca ✓
// y el aspa ✗, ondas, el «¡ZAS!» de un golpe, las lunas de las noches sin dormir, el contador y la barra de resistencia
// (tierra contra piedra). También hay gráficos de reserva que este vídeo no usa: barras de vida, cronómetro y botón de seguir.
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
export const Titular: React.FC<{ texto: string; desde?: number; hasta?: number; resalta?: string; escala?: number; color?: string; yV?: number }> = ({
  texto, desde = 0, hasta, resalta, escala = 1, color, yV,
}) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 11, stiffness: 160 } });
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  // si una línea es larga, la letra se reduce para que el titular (incluido el rebote de entrada) no se acerque a los bordes
  const letras = Math.max(...texto.split("\n").map((l) => l.length));
  const tam = Math.min(L.texto.tam * escala, (L.texto.ancho * 0.8) / (letras * 0.66));
  return (
    <div style={{
      position: "absolute", left: L.texto.x - L.texto.ancho / 2, width: L.texto.ancho, top: L.vertical && yV !== undefined ? yV : L.texto.y,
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
  // nunca se sale de los márgenes: si el punto queda fuera, la etiqueta se queda pegada por dentro
  const fs = tam * (L.vertical ? 1.1 : 1);
  const medioAncho = (fs * 0.72 * texto.length) / 2, medioAlto = fs * 0.75;
  const x = Math.max(L.margen + medioAncho, Math.min(L.w - L.margen - medioAncho, q.x));
  const y = Math.max(L.margen + medioAlto, Math.min(L.h - L.margen - medioAlto, q.y + dy));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, fontFamily: FUENTE,
      fontSize: fs, color, ...contorno(10), textShadow: `0 7px 0 ${TINTA}`, whiteSpace: "nowrap" }}>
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

// ---------------------------------------------------------------- iconos de píxeles (SVG): corazón
type Px = { filas: string[]; paleta: Record<string, string> };
const CORAZON: Px = {
  filas: [".kk.kk.", "kaabaak", "kabaaak", "kaaaaak", ".kaaak.", "..kak..", "...k..."],
  paleta: { k: "#0A0E1A", a: "#F2394A", b: "#FFB3B8" },
};
const CORAZON_VACIO: Px = {
  filas: [".kk.kk.", "kddkddk", "kdddddk", "kdddddk", ".kdddk.", "..kdk..", "...k..."],
  paleta: { k: "#0A0E1A", d: "#3A2230" },
};
const Pixeles: React.FC<{ px: Px; tam: number; brillo?: string }> = ({ px, tam, brillo }) => {
  const w = px.filas[0].length, h = px.filas.length, c = tam / Math.max(w, h);
  return (
    <svg width={w * c} height={h * c} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" style={{ overflow: "visible", filter: brillo ? `drop-shadow(0 0 ${tam * 0.18}px ${brillo})` : undefined }}>
      {px.filas.flatMap((f, y) => [...f].map((ch, x) => (ch === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={px.paleta[ch]} />)))}
    </svg>
  );
};

/** Ondas de sonido: arcos que se abren desde un punto del mundo (el chillido). */
export const Ondas: React.FC<{ plano: Plano; en: V3; p: number; color?: string }> = ({ plano, en, p, color = COLORES.principal }) => {
  const q = usePunto(plano, en); const L = useLayout();
  if (p <= 0 || p >= 1 || !q.delante) return null;
  const k = L.vertical ? 1.2 : 1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {[0, 1, 2].map((i) => {
          const t = clamp(p * 1.6 - i * 0.25);
          if (t <= 0 || t >= 1) return null;
          const r = (60 + 360 * ease(t)) * k;
          return [TINTA, color].map((c, j) => (
            <circle key={`${i}-${j}`} cx={q.x} cy={q.y} r={r} fill="none" stroke={c} strokeWidth={(j ? 9 : 17) * k} opacity={1 - t}
              strokeDasharray={`${r * 0.5} ${r * 0.28}`} transform={`rotate(${20 + i * 25} ${q.x} ${q.y})`} style={j ? { filter: `drop-shadow(0 0 12px ${c})` } : undefined} />
          ));
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** Rayos de sol: abanico de luz que sale del sol (posición en pantalla) y se mueve despacio. */
export const Rayos: React.FC<{ plano: Plano; sol: V3; p: number }> = ({ plano, sol, p }) => {
  const q = usePunto(plano, sol); const f = useCurrentFrame(); const L = useLayout();
  if (p <= 0) return null;
  const giro = f * 0.25;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen", opacity: p }}>
      <div style={{ position: "absolute", inset: 0,
        background: `repeating-conic-gradient(from ${giro}deg at ${q.x}px ${q.y}px, rgba(255,214,140,0.34) 0deg 4deg, rgba(255,214,140,0) 4deg 11deg)`,
        WebkitMaskImage: `radial-gradient(circle at ${q.x}px ${q.y}px, rgba(0,0,0,1) 0px, rgba(0,0,0,0.55) ${L.w * 0.35}px, rgba(0,0,0,0) ${L.w * 0.85}px)`,
        maskImage: `radial-gradient(circle at ${q.x}px ${q.y}px, rgba(0,0,0,1) 0px, rgba(0,0,0,0.55) ${L.w * 0.35}px, rgba(0,0,0,0) ${L.w * 0.85}px)` }} />
      <div style={{ position: "absolute", inset: 0, background: `radial-gradient(circle at ${q.x}px ${q.y}px, rgba(255,226,160,0.55) 0px, rgba(255,190,110,0.18) ${L.w * 0.2}px, rgba(0,0,0,0) ${L.w * 0.5}px)` }} />
    </AbsoluteFill>
  );
};

/** Señal: un punto sobre una parte del mundo 3D y una línea hasta su etiqueta (desplazada dx, dy en pantalla). */
export const Senal: React.FC<{ plano: Plano; en: V3; texto: string; p: number; dx: number; dy: number; color?: string }> = ({ plano, en, texto, p, dx, dy, color = COLORES.principal }) => {
  const q = usePunto(plano, en); const L = useLayout();
  if (p <= 0 || !q.delante) return null;
  const k = L.vertical ? 1.15 : 1;
  const e = ease(p);
  // la etiqueta nunca se acerca a los bordes de la pantalla
  const anchoE = (texto.length * 0.72 * 52 + 52) * k, altoE = 86 * k;
  const lx = Math.max(L.margen + anchoE / 2, Math.min(L.w - L.margen - anchoE / 2, q.x + dx * k * e));
  const ly = Math.max(L.margen + altoE / 2, Math.min(L.h - L.margen - altoE / 2, q.y + dy * k * e));
  const s = spring({ frame: Math.round(p * 20), fps: 30, config: { damping: 10, stiffness: 180 } });
  return (
    <>
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
          {[TINTA, color].map((c, i) => (
            <g key={c}>
              <line x1={q.x} y1={q.y} x2={lx} y2={ly} stroke={c} strokeWidth={(i ? 6 : 13) * k} strokeLinecap="round" />
              <circle cx={q.x} cy={q.y} r={(i ? 11 : 16) * k * s} fill={c} />
            </g>
          ))}
        </svg>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: lx, top: ly, transform: `translate(-50%, -50%) scale(${s})`, background: color, border: `${7 * k}px solid ${TINTA}`,
        borderRadius: 18 * k, padding: `${10 * k}px ${24 * k}px`, boxShadow: `0 ${8 * k}px 0 ${TINTA}`, fontFamily: FUENTE, fontSize: 52 * k, color: TINTA, whiteSpace: "nowrap" }}>
        {texto}
      </div>
    </>
  );
};


// ---------------------------------------------------------------- barra de vida (10 corazones, como en el juego)
/** Barra de vida centrada en la parte de abajo (lejos del borde). perdidos: 0..10 (con decimales = el que se rompe).
 *  aviso: 0..1, los corazones que se van a perder parpadean en rojo. cura: 0..1, los perdidos vuelven a llenarse (destello verde). */
export const BarraVida: React.FC<{ desde: number; hasta?: number; perdidos: number; aviso?: number; avisoN?: number; cura?: number; y?: number; texto?: string; pTexto?: number }> = ({
  desde, hasta, perdidos, aviso = 0, avisoN = 4, cura = 0, y, texto, pTexto = 0,
}) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 12, stiffness: 170 } });
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  const tam = L.vertical ? 74 : 62;
  const top = y ?? (L.vertical ? 1390 : 850);
  const parpadeo = aviso > 0 ? 0.5 + 0.5 * Math.sin(f * 0.9) : 0;
  return (
    <div style={{ position: "absolute", left: L.w / 2, top, transform: `translate(-50%, -50%) scale(${s * fuera})`, display: "flex", alignItems: "center", gap: tam * 0.08,
      background: "rgba(7,26,36,0.55)", border: `${tam * 0.09}px solid ${TINTA}`, borderRadius: tam * 0.35, padding: `${tam * 0.16}px ${tam * 0.24}px` }}>
      {Array.from({ length: 10 }, (_, i) => {
        const k = clamp(perdidos - (9 - i)) * (1 - cura);
        const enRiesgo = i >= 10 - avisoN && k < 1;
        const rompe = k > 0 && k < 1;
        const tiembla = rompe ? Math.sin(f * 2.3 + i) * 5 : enRiesgo ? Math.sin(f * 1.4 + i) * 2 * aviso : 0;
        const brillo = rompe ? "#FF3B4E" : cura > 0 && cura < 1 && i >= 10 - avisoN ? "#5CF29A" : enRiesgo && aviso > 0 ? `rgba(255,59,78,${parpadeo * aviso})` : undefined;
        return (
          <div key={i} style={{ position: "relative", transform: `translate(${tiembla}px, ${rompe ? 10 * k : 0}px) rotate(${rompe ? 18 * k : 0}deg) scale(${rompe ? 1.3 - 0.3 * k : 1 + 0.12 * (enRiesgo ? aviso * parpadeo : 0)})` }}>
            <Pixeles px={k >= 1 ? CORAZON_VACIO : CORAZON} tam={tam} brillo={brillo} />
          </div>
        );
      })}
      {texto && pTexto > 0 && (
        <div style={{ position: "absolute", right: tam * 0.1, bottom: "100%", marginBottom: tam * 0.2, transformOrigin: "50% 100%", transform: `scale(${spring({ frame: Math.round(pTexto * 20), fps: 30, config: { damping: 8, stiffness: 200 } })})`,
          fontFamily: FUENTE, fontSize: tam * 1.05, color: "#FF4D5E", ...contorno(9), textShadow: `0 7px 0 ${TINTA}`, whiteSpace: "nowrap" }}>{texto}</div>
      )}
    </div>
  );
};

/** Vida de un mob (4 corazones), encima de él. perdidos: 0..4 (con decimales = el que se rompe). */
export const BarraMob: React.FC<{ plano: Plano; en: V3; p: number; perdidos: number; aviso?: number }> = ({ plano, en, p, perdidos, aviso = 0 }) => {
  const q = usePunto(plano, en); const L = useLayout(); const f = useCurrentFrame();
  if (p <= 0 || !q.delante) return null;
  const s = spring({ frame: Math.round(p * 20), fps: 30, config: { damping: 10, stiffness: 190 } });
  const tam = L.vertical ? 62 : 52;
  const parpadeo = aviso > 0 ? 0.5 + 0.5 * Math.sin(f * 0.9) : 0;
  // nunca pegada a los bordes
  const x = Math.max(L.margen + tam * 3, Math.min(L.w - L.margen - tam * 3, q.x)), y = Math.max(L.margen + tam, Math.min(L.h - L.margen - tam, q.y));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) scale(${s})`, display: "flex", gap: tam * 0.08,
      background: "rgba(14,12,24,0.6)", border: `${tam * 0.09}px solid ${TINTA}`, borderRadius: tam * 0.3, padding: `${tam * 0.12}px ${tam * 0.18}px` }}>
      {Array.from({ length: 4 }, (_, i) => {
        const k = clamp(perdidos - (3 - i));
        const rompe = k > 0 && k < 1;
        const brillo = rompe ? "#FF3B4E" : aviso > 0 && k < 1 ? `rgba(255,59,78,${parpadeo * aviso})` : undefined;
        return (
          <div key={i} style={{ transform: `translate(${rompe ? Math.sin(f * 2.3 + i) * 4 : 0}px, ${rompe ? 10 * k : 0}px) rotate(${rompe ? 18 * k : 0}deg) scale(${rompe ? 1.3 - 0.3 * k : 1})` }}>
            <Pixeles px={k >= 1 ? CORAZON_VACIO : CORAZON} tam={tam} brillo={brillo} />
          </div>
        );
      })}
    </div>
  );
};

/** Aspa roja (✗) dibujada sobre un punto del mundo. */
export const Cruz: React.FC<{ plano: Plano; en: V3; tam: number; p: number }> = ({ plano, en, tam, p }) => {
  const q = usePunto(plano, en); const L = useLayout();
  if (p <= 0 || !q.delante) return null;
  const k = (L.vertical ? 1.1 : 1) * tam;
  const raya = (x0: number, y0: number, x1: number, y1: number, t: number) => `M ${q.x + x0 * k} ${q.y + y0 * k} L ${q.x + (x0 + (x1 - x0) * t) * k} ${q.y + (y0 + (y1 - y0) * t) * k}`;
  const t1 = ease(clamp(p * 2)), t2 = ease(clamp(p * 2 - 1));
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
        {[TINTA, "#F2545B"].map((c, i) => (
          <g key={c} fill="none" stroke={c} strokeWidth={k * (i ? 0.12 : 0.2)} strokeLinecap="round">
            <path d={raya(-0.4, -0.4, 0.4, 0.4, t1)} />
            {t2 > 0 && <path d={raya(0.4, -0.4, -0.4, 0.4, t2)} />}
          </g>
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- medida: una flecha entre dos puntos del mundo con su etiqueta
export const Medida: React.FC<{ plano: Plano; a: V3; b: V3; p: number; texto: string; color?: string }> = ({ plano, a, b, p, texto, color = COLORES.acento }) => {
  const qa = usePunto(plano, a), qb = usePunto(plano, b); const L = useLayout();
  if (p <= 0 || !qa.delante || !qb.delante) return null;
  const k = L.vertical ? 1.2 : 1;
  const t = ease(p);
  const ex = qa.x + (qb.x - qa.x) * t, ey = qa.y + (qb.y - qa.y) * t;
  const ang = Math.atan2(qb.y - qa.y, qb.x - qa.x);
  const punta = (x: number, y: number, dir: number) => {
    const l = 34 * k;
    return `M ${x + Math.cos(dir + 2.6) * l} ${y + Math.sin(dir + 2.6) * l} L ${x} ${y} L ${x + Math.cos(dir - 2.6) * l} ${y + Math.sin(dir - 2.6) * l}`;
  };
  const mx = (qa.x + qb.x) / 2, my = (qa.y + qb.y) / 2;
  const s = spring({ frame: Math.max(0, Math.round((p - 0.55) * 40)), fps: 30, config: { damping: 9, stiffness: 180 } });
  return (
    <>
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }}>
          {[TINTA, color].map((c, i) => (
            <g key={c} fill="none" stroke={c} strokeWidth={(i ? 8 : 17) * k} strokeLinecap="round" strokeLinejoin="round">
              <line x1={qa.x} y1={qa.y} x2={ex} y2={ey} strokeDasharray={`${26 * k} ${18 * k}`} />
              <path d={punta(qa.x, qa.y, ang + Math.PI)} />
              {t > 0.97 && <path d={punta(qb.x, qb.y, ang)} />}
            </g>
          ))}
        </svg>
      </AbsoluteFill>
      {p > 0.55 && (
        <div style={{ position: "absolute", left: mx, top: my, transform: `translate(-50%, -50%) scale(${s})`, background: color, border: `${7 * k}px solid ${TINTA}`,
          borderRadius: 18 * k, padding: `${8 * k}px ${24 * k}px`, boxShadow: `0 ${8 * k}px 0 ${TINTA}`, fontFamily: FUENTE, fontSize: 60 * k, color: TINTA, whiteSpace: "nowrap" }}>
          {texto}
        </div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- cronómetro: un anillo que se llena y cuenta los segundos
export const Cronometro: React.FC<{ desde: number; p: number; segundos: number; hasta?: number; alerta?: number; y?: number }> = ({ desde, p, segundos, hasta, alerta = 0, y }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 11, stiffness: 170 } });
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  const tam = L.vertical ? 250 : 210;
  const r = tam * 0.4, c = 2 * Math.PI * r;
  const col = alerta > 0 ? COLORES.principal : COLORES.acento;
  const late = 1 + 0.06 * alerta * Math.max(0, Math.sin(f * 0.6));
  return (
    <div style={{ position: "absolute", left: L.w / 2, top: y ?? L.texto.y + (L.vertical ? 40 : 30), width: tam, height: tam, transform: `translate(-50%, -50%) scale(${s * fuera * late})` }}>
      <svg width={tam} height={tam} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <circle cx={tam / 2} cy={tam / 2} r={r} fill="rgba(7,26,36,0.8)" stroke={TINTA} strokeWidth={tam * 0.17} />
        <circle cx={tam / 2} cy={tam / 2} r={r} fill="none" stroke={col} strokeWidth={tam * 0.09} strokeDasharray={c} strokeDashoffset={c * (1 - clamp(p))}
          strokeLinecap="round" transform={`rotate(-90 ${tam / 2} ${tam / 2})`} style={{ filter: `drop-shadow(0 0 ${tam * 0.06}px ${col})` }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FUENTE, fontSize: tam * 0.3, color: COLORES.texto, ...contorno(8) }}>
        {Math.floor(segundos)} s
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- impacto: estrella de cómic con texto (el golpe del tridente en el escudo)
export const Impacto: React.FC<{ plano: Plano; en: V3; p: number; texto: string; color?: string }> = ({ plano, en, p, texto, color = COLORES.acento }) => {
  const q = usePunto(plano, en); const L = useLayout(); const f = useCurrentFrame();
  if (p <= 0 || p >= 1 || !q.delante) return null;
  const k = L.vertical ? 1.15 : 1;
  const s = spring({ frame: Math.round(p * 26), fps: 30, config: { damping: 7, stiffness: 220 } });
  const fuera = p > 0.8 ? 1 - (p - 0.8) / 0.2 : 1;
  const R = 230 * k, r = 140 * k, n = 12;
  const pts = Array.from({ length: n * 2 }, (_, i) => {
    const a = (i / (n * 2)) * Math.PI * 2 + 0.2;
    const rr = i % 2 ? r : R * (0.85 + 0.15 * Math.sin(i * 7.3));
    return `${Math.cos(a) * rr},${Math.sin(a) * rr}`;
  }).join(" ");
  // la estrella no se sale de la pantalla
  const cx = Math.max(L.margen + R, Math.min(L.w - L.margen - R, q.x)), cy = Math.max(L.margen + R, Math.min(L.h - L.margen - R, q.y));
  return (
    <div style={{ position: "absolute", left: cx, top: cy, transform: `translate(-50%, -50%) scale(${s}) rotate(${-8 + 2 * Math.sin(f)}deg)`, opacity: fuera, width: R * 2, height: R * 2 }}>
      <svg width={R * 2} height={R * 2} viewBox={`${-R} ${-R} ${R * 2} ${R * 2}`} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <polygon points={pts} fill={TINTA} transform="scale(1.1)" />
        <polygon points={pts} fill={color} />
        <polygon points={pts} fill="#FFFFFF" opacity={0.55} transform="scale(0.55)" />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: FUENTE, fontSize: 92 * k, color: COLORES.texto,
        ...contorno(12), textShadow: `0 8px 0 ${TINTA}`, whiteSpace: "nowrap" }}>{texto}</div>
    </div>
  );
};

// ---------------------------------------------------------------- noches sin dormir: lunas que aparecen una a una
export const Noches: React.FC<{ desde: number; marcas: number[]; hasta?: number; texto?: string }> = ({ desde, marcas, hasta, texto }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  const tam = L.vertical ? 150 : 128, hueco = tam * 1.35;
  const y = L.texto.y + (L.vertical ? 30 : 10);
  const s0 = spring({ frame: f - desde, fps, config: { damping: 12, stiffness: 160 } });
  return (
    <div style={{ position: "absolute", left: L.w / 2, top: y, transform: `translate(-50%, -50%) scale(${fuera})`, display: "flex", flexDirection: "column", alignItems: "center", gap: tam * 0.18 }}>
      <div style={{ display: "flex", gap: hueco - tam }}>
        {marcas.map((m, i) => {
          const s = f >= m ? spring({ frame: f - m, fps, config: { damping: 8, stiffness: 190 } }) : 0;
          return (
            <svg key={i} width={tam} height={tam} viewBox="-50 -50 100 100" style={{ transform: `scale(${s})`, overflow: "visible", filter: "drop-shadow(0 0 18px rgba(255,236,160,0.55))" }}>
              <circle r={44} fill={TINTA} />
              <circle r={36} fill="#FFE9A8" />
              <circle cx={16} cy={-12} r={30} fill={TINTA} />
              <circle cx={-14} cy={8} r={5} fill="#E8CF85" />
              <circle cx={-4} cy={-18} r={3.5} fill="#E8CF85" />
            </svg>
          );
        })}
      </div>
      {texto && (
        <div style={{ fontFamily: FUENTE, fontSize: tam * 0.48, color: "#FF6B6B", ...contorno(10), textShadow: `0 7px 0 ${TINTA}`, transform: `scale(${s0})`, whiteSpace: "nowrap" }}>{texto}</div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- contador grande (el de las noches sin dormir: 3 → 0)
export const Contador: React.FC<{ desde: number; valores: [number, number][]; hasta?: number; etiqueta?: string }> = ({ desde, valores, hasta, etiqueta }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  let actual = valores[0];
  for (const v of valores) if (f >= v[0]) actual = v;
  const s = spring({ frame: f - Math.max(desde, actual[0]), fps, config: { damping: 7, stiffness: 220 } });
  const cero = actual[1] === 0;
  const tam = L.vertical ? 200 : 190;
  return (
    <div style={{ position: "absolute", left: L.w / 2, top: L.texto.y + (L.vertical ? 150 : 50), transform: `translate(-50%, -50%) scale(${fuera})`, display: "flex", flexDirection: L.vertical ? "column" : "row", alignItems: "center", gap: tam * (L.vertical ? 0.12 : 0.2) }}>
      {etiqueta && <div style={{ fontFamily: FUENTE, fontSize: tam * 0.32, color: COLORES.texto, ...contorno(9), textShadow: `0 6px 0 ${TINTA}`, whiteSpace: "nowrap" }}>{etiqueta}</div>}
      <div style={{ width: tam, height: tam, borderRadius: tam * 0.22, background: cero ? COLORES.principal : "#FF5A5F", border: `${tam * 0.06}px solid ${TINTA}`,
        boxShadow: `0 ${tam * 0.06}px 0 ${TINTA}, 0 0 50px ${cero ? COLORES.principal : "#FF5A5F"}88`, display: "flex", alignItems: "center", justifyContent: "center",
        transform: `scale(${0.6 + 0.4 * s})`, fontFamily: FUENTE, fontSize: tam * 0.7, color: TINTA }}>
        {actual[1]}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- resistencia a explosiones: tierra contra piedra (× 12)
export const Resistencia: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || f > hasta + 8) return null;
  const fuera = 1 - ease((f - hasta) / 8);
  const s = spring({ frame: f - desde, fps, config: { damping: 12, stiffness: 160 } });
  const k = L.vertical ? 0.95 : 1;
  const ancho = (L.vertical ? 700 : 900) * k, alto = 64 * k, fs = 50 * k;
  const crece = (d: number) => ease((f - desde - d) / 22);
  const fila = (nombre: string, valor: string, frac: number, color: string, d: number) => (
    <div style={{ display: "flex", alignItems: "center", gap: 22 * k }}>
      <div style={{ width: 250 * k, textAlign: "right", fontFamily: FUENTE, fontSize: fs, color: COLORES.texto, ...contorno(8), textShadow: `0 5px 0 ${TINTA}` }}>{nombre}</div>
      <div style={{ width: ancho * 0.62, height: alto, background: "rgba(10,14,26,0.75)", border: `${6 * k}px solid ${TINTA}`, borderRadius: 14 * k, overflow: "hidden" }}>
        <div style={{ width: `${100 * frac * crece(d)}%`, height: "100%", background: color, boxShadow: "inset 0 -10px 0 rgba(0,0,0,0.25)" }} />
      </div>
      <div style={{ width: 110 * k, fontFamily: FUENTE, fontSize: fs, color, ...contorno(8), textShadow: `0 5px 0 ${TINTA}`, opacity: crece(d + 10) }}>{valor}</div>
    </div>
  );
  const sB = spring({ frame: f - desde - 40, fps, config: { damping: 7, stiffness: 200 } });
  return (
    <div style={{ position: "absolute", left: L.w / 2, top: L.vertical ? L.h * 0.69 : L.h * 0.72, transform: `translate(-50%, -50%) scale(${s * fuera})`, display: "flex", flexDirection: "column", gap: 18 * k, alignItems: "flex-start" }}>
      {fila("TIERRA", "0,5", 0.5 / 6, "#B07A4A", 0)}
      {fila("PIEDRA", "6", 1, "#B9BEC6", 8)}
      {f >= desde + 40 && (
        <div style={{ position: "absolute", right: (L.vertical ? 0 : -40) * k, top: -128 * k, transform: `scale(${sB}) rotate(-8deg)`, background: COLORES.acento, border: `${7 * k}px solid ${TINTA}`, borderRadius: 18 * k,
          padding: `${4 * k}px ${20 * k}px`, boxShadow: `0 ${7 * k}px 0 ${TINTA}`, fontFamily: FUENTE, fontSize: 70 * k, color: TINTA }}>×12</div>
      )}
    </div>
  );
};
