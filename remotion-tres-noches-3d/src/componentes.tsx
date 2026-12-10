// Capa 2D sobre el mundo: titulares, marcas proyectadas sobre la escena 3D (el contador de noches sin dormir, los corazones
// de Pico, el bocadillo de lo que piensa, las señales que apuntan a una parte del phantom, la barra de durabilidad de los
// élitros, las ondas del chillido, las zetas del sueño y los rayos del sol) y el botón final.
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
  // si una línea es larga, la letra se reduce para que el titular (incluido el rebote de entrada) no se acerque a los bordes
  const letras = Math.max(...texto.split("\n").map((l) => l.length));
  const tam = Math.min(L.texto.tam * escala, (L.texto.ancho * 0.8) / (letras * 0.66));
  return (
    <div style={{
      position: "absolute", left: L.texto.x - L.texto.ancho / 2, width: L.texto.ancho, top: L.texto.y,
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

// ---------------------------------------------------------------- iconos de píxeles (SVG): luna, corazón, bombilla
type Px = { filas: string[]; paleta: Record<string, string> };
const LUNA: Px = {
  filas: [".kkkkkk.", "kaaabaak", "kaabaaak", "kaaaaabk", "kabaaaak", "kaaabaak", "kaaaaaak", ".kkkkkk."],
  paleta: { k: "#0A0E1A", a: "#F4F3E2", b: "#C9CBB8" },
};
const LUNA_VACIA: Px = {
  filas: [".kkkkkk.", "kddddddk", "kddddddk", "kddddddk", "kddddddk", "kddddddk", "kddddddk", ".kkkkkk."],
  paleta: { k: "#0A0E1A", d: "#2A3358" },
};
const LUNA_VERDE: Px = {
  filas: [".kkkkkk.", "kaaabaak", "kaabaaak", "kaaaaabk", "kabaaaak", "kaaabaak", "kaaaaaak", ".kkkkkk."],
  paleta: { k: "#0A0E1A", a: "#9CFFC9", b: "#4FD99A" },
};
const CORAZON: Px = {
  filas: [".kk.kk.", "kaabaak", "kabaaak", "kaaaaak", ".kaaak.", "..kak..", "...k..."],
  paleta: { k: "#0A0E1A", a: "#F2394A", b: "#FFB3B8" },
};
const CORAZON_VACIO: Px = {
  filas: [".kk.kk.", "kddkddk", "kdddddk", "kdddddk", ".kdddk.", "..kdk..", "...k..."],
  paleta: { k: "#0A0E1A", d: "#3A2230" },
};
const BOMBILLA: Px = {
  filas: ["..kkkk..", ".kaaaak.", "kaabaaak", "kaaaaaak", "kaaaaaak", ".kaaaak.", "..kggk..", "..kggk..", "...kk..."],
  paleta: { k: "#0A0E1A", a: "#FFE66B", b: "#FFFDE8", g: "#9AA3B2" },
};
const Pixeles: React.FC<{ px: Px; tam: number; brillo?: string }> = ({ px, tam, brillo }) => {
  const w = px.filas[0].length, h = px.filas.length, c = tam / Math.max(w, h);
  return (
    <svg width={w * c} height={h * c} viewBox={`0 0 ${w} ${h}`} shapeRendering="crispEdges" style={{ overflow: "visible", filter: brillo ? `drop-shadow(0 0 ${tam * 0.18}px ${brillo})` : undefined }}>
      {px.filas.flatMap((f, y) => [...f].map((ch, x) => (ch === "." ? null : <rect key={`${x}-${y}`} x={x} y={y} width={1.02} height={1.02} fill={px.paleta[ch]} />)))}
    </svg>
  );
};

/** Contador de noches: tres lunas bajo el titular que se encienden una a una. llenas: 0..3 (con decimales = la que se enciende). */
export const Lunas: React.FC<{ llenas: number; desde: number; hasta?: number; y?: number; alerta?: number }> = ({ llenas, desde, hasta, y, alerta = 0 }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 12, stiffness: 170 } });
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  const tam = L.vertical ? 120 : 104;
  return (
    <div style={{ position: "absolute", left: L.w / 2, top: y ?? L.texto.y + (L.vertical ? 150 : 120), transform: `translate(-50%, -50%) scale(${s * fuera})`, display: "flex", gap: tam * 0.35 }}>
      {[0, 1, 2].map((i) => {
        const k = clamp(llenas - i);
        const pop = k > 0 && k < 1 ? 1 + 0.25 * Math.sin(Math.PI * k) : 1;
        // alerta: con las tres lunas encendidas, se tiñen de verde y tiemblan (ya pueden aparecer los phantoms)
        const tiembla = alerta > 0 ? Math.sin(f * 1.7 + i * 2) * 3 * alerta : 0;
        return (
          <div key={i} style={{ position: "relative", width: tam, height: tam, transform: `translate(${tiembla}px, ${-tiembla * 0.6}px) scale(${pop})` }}>
            <div style={{ position: "absolute", inset: 0 }}><Pixeles px={LUNA_VACIA} tam={tam} /></div>
            <div style={{ position: "absolute", inset: 0, opacity: k * (1 - alerta) }}><Pixeles px={LUNA} tam={tam} brillo="#C9D6FF" /></div>
            {alerta > 0 && <div style={{ position: "absolute", inset: 0, opacity: k * alerta }}><Pixeles px={LUNA_VERDE} tam={tam} brillo={COLORES.principal} /></div>}
          </div>
        );
      })}
    </div>
  );
};

/** Corazones de Pico sobre su cabeza: «perdidos» se van vaciando (con un parpadeo rojo al perder uno). */
export const Corazones: React.FC<{ plano: Plano; en: V3; p: number; perdidos: number; total?: number }> = ({ plano, en, p, perdidos, total = 5 }) => {
  const q = usePunto(plano, en); const L = useLayout(); const f = useCurrentFrame();
  if (p <= 0 || !q.delante) return null;
  const tam = L.vertical ? 62 : 54;
  return (
    <div style={{ position: "absolute", left: q.x, top: q.y, transform: `translate(-50%, -100%) scale(${ease(p)})`, display: "flex", gap: tam * 0.12 }}>
      {Array.from({ length: total }, (_, i) => {
        const k = clamp(perdidos - (total - 1 - i));
        const lleno = k < 1;
        const tiembla = k > 0 && k < 1 ? Math.sin(f * 2.1) * 4 : 0;
        return (
          <div key={i} style={{ transform: `translateY(${tiembla}px) scale(${k > 0 && k < 1 ? 1.25 - 0.25 * k : 1})`, opacity: lleno ? 1 : 0.9 }}>
            <Pixeles px={lleno ? CORAZON : CORAZON_VACIO} tam={tam} brillo={lleno && k > 0 ? "#FF3B4E" : undefined} />
          </div>
        );
      })}
    </div>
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

/** Zetas del sueño que suben desde la cabeza de Pico. */
export const Zetas: React.FC<{ plano: Plano; en: V3; desde: number }> = ({ plano, en, desde }) => {
  const q = usePunto(plano, en); const L = useLayout(); const f = useCurrentFrame();
  if (f < desde || !q.delante) return null;
  const k = L.vertical ? 1.15 : 1;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const t = ((f - desde) / 36 + i / 3) % 1;
        if (f - desde < i * 12) return null;
        return (
          <div key={i} style={{ position: "absolute", left: q.x + (40 + 70 * t + 10 * Math.sin(t * 6)) * k, top: q.y - 150 * t * k, transform: `translate(-50%, -50%) rotate(-12deg) scale(${0.5 + 0.7 * t})`,
            opacity: Math.sin(Math.PI * t), fontFamily: FUENTE, fontSize: 70 * k, color: COLORES.texto, ...contorno(9), textShadow: `0 6px 0 ${TINTA}` }}>Z</div>
        );
      })}
    </>
  );
};

/** Bombilla que se enciende sobre la cabeza de Pico (tiene una idea). */
export const Bombilla: React.FC<{ plano: Plano; en: V3; p: number }> = ({ plano, en, p }) => {
  const q = usePunto(plano, en); const L = useLayout(); const f = useCurrentFrame();
  if (p <= 0 || !q.delante) return null;
  const s = spring({ frame: Math.round(p * 20), fps: 30, config: { damping: 8, stiffness: 200 } });
  const tam = L.vertical ? 120 : 100;
  return (
    <div style={{ position: "absolute", left: q.x, top: q.y, transform: `translate(-50%, -100%) scale(${s}) rotate(${4 * Math.sin(f / 5)}deg)` }}>
      <Pixeles px={BOMBILLA} tam={tam} brillo="#FFE66B" />
    </div>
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

/** Bocadillo de pensamiento sobre la cabeza de Pico (con tres burbujas que bajan hasta él). */
export const Bocadillo: React.FC<{ plano: Plano; en: V3; texto: string; p: number; dx?: number; dy?: number }> = ({ plano, en, texto, p, dx = 150, dy = -150 }) => {
  const q = usePunto(plano, en); const L = useLayout(); const f = useCurrentFrame();
  if (p <= 0 || !q.delante) return null;
  const k = L.vertical ? 1.15 : 1;
  const s = spring({ frame: Math.round(p * 24), fps: 30, config: { damping: 9, stiffness: 170 } });
  const bx = q.x + dx * k, by = q.y + dy * k + 4 * Math.sin(f / 9);
  const tam = 62 * k;
  return (
    <>
      {[0.22, 0.45].map((t, i) => (
        <div key={i} style={{ position: "absolute", left: q.x + (bx - q.x) * t, top: q.y + (by + 50 * k - q.y) * t, width: (16 + 12 * i) * k, height: (16 + 12 * i) * k,
          transform: `translate(-50%, -50%) scale(${clamp(p * 3 - i * 0.5)})`, borderRadius: "50%", background: "#FFFFFF", border: `${5 * k}px solid ${TINTA}` }} />
      ))}
      <div style={{ position: "absolute", left: bx, top: by, transform: `translate(-50%, -50%) scale(${s})`, background: "#FFFFFF", border: `${8 * k}px solid ${TINTA}`,
        borderRadius: 60 * k, padding: `${tam * 0.32}px ${tam * 0.6}px`, boxShadow: `0 ${9 * k}px 0 ${TINTA}`, fontFamily: FUENTE, fontSize: tam, color: TINTA, whiteSpace: "nowrap" }}>
        {texto}
      </div>
    </>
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

/** Barra de durabilidad bajo un objeto: se llena de rojo a verde. */
export const Durabilidad: React.FC<{ plano: Plano; en: V3; p: number; valor: number }> = ({ plano, en, p, valor }) => {
  const q = usePunto(plano, en); const L = useLayout();
  if (p <= 0 || !q.delante) return null;
  const k = L.vertical ? 1.2 : 1;
  const w = 380 * k, h = 38 * k;
  const v = clamp(valor);
  const col = v < 0.5 ? `rgb(242, ${Math.round(70 + 300 * v)}, 70)` : `rgb(${Math.round(242 - 330 * (v - 0.5))}, 220, 100)`;
  return (
    <div style={{ position: "absolute", left: q.x, top: q.y, transform: `translate(-50%, -50%) scale(${ease(p)})`, width: w, height: h, background: COLORES.fondo,
      border: `${7 * k}px solid ${TINTA}`, borderRadius: 10 * k, boxShadow: `0 ${8 * k}px 0 ${TINTA}`, overflow: "hidden" }}>
      <div style={{ width: `${v * 100}%`, height: "100%", background: col, boxShadow: `0 0 ${18 * k}px ${col}` }} />
    </div>
  );
};
