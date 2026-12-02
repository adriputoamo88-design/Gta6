import React, { createContext, useContext } from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from "remotion";
import { COLORES, FUENTE, MAT, useLayout } from "./estilo";

// ---------------------------------------------------------------- utilidades
export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
export const easeIO = (x: number) => { const p = clamp(x); return p * p * (3 - 2 * p); };
export const rebote = (x: number) => {
  let p = clamp(x); const n = 7.5625, d = 2.75;
  if (p < 1 / d) return n * p * p;
  if (p < 2 / d) { p -= 1.5 / d; return n * p * p + 0.75; }
  if (p < 2.5 / d) { p -= 2.25 / d; return n * p * p + 0.9375; }
  p -= 2.625 / d; return n * p * p + 0.984375;
};
/** Progreso 0..1 entre dos fracciones de la escena. */
export const tramo = (f: number, dur: number, a: number, b: number) => clamp((f / dur - a) / Math.max(0.001, b - a));

// Nivel de la voz (para mover la boca del personaje), lo calcula Video.tsx
export const VozContext = createContext<(frameAbs: number) => number>(() => 0);
export const OffsetContext = createContext<number>(0);
export const useBoca = () => {
  const nivel = useContext(VozContext);
  const off = useContext(OffsetContext);
  const f = useCurrentFrame();
  return nivel(f + off);
};

// ---------------------------------------------------------------- escenario (SVG 1080x1080 recolocado según el formato)
export const Escenario: React.FC<{ children: React.ReactNode; entrada?: boolean }> = ({ children, entrada = false }) => {
  const L = useLayout();
  const f = useCurrentFrame(); const { fps } = useVideoConfig();
  const s = entrada ? spring({ frame: f, fps, config: { damping: 14, stiffness: 120 } }) : 1;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg
        viewBox="0 0 1080 1080"
        style={{ position: "absolute", left: L.escenario.x, top: L.escenario.y, width: L.escenario.lado, height: L.escenario.lado, overflow: "visible" }}
      >
        <defs>
          <filter id="brillo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
          <filter id="brilloSuave" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
        </defs>
        <g transform={`translate(540 600) scale(${0.85 + 0.15 * s}) translate(-540 -600)`} opacity={entrada ? clamp(s * 1.4) : 1}>
          {children}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- titulares (solo en el centro de su zona, nunca en los bordes)
export const Titular: React.FC<{ texto: string; desde?: number; hasta?: number; resalta?: string; dy?: number; escala?: number }> = ({
  texto, desde = 0, hasta, resalta, dy = 0, escala = 1,
}) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 11, stiffness: 160 } });
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  const lineas = texto.split("\n");
  return (
    <div
      style={{
        position: "absolute", left: L.texto.x - L.texto.ancho / 2, width: L.texto.ancho, top: L.texto.y + dy * (L.vertical ? 1 : 0.9),
        transform: `translateY(-50%) scale(${s * fuera})`, textAlign: "center", fontFamily: FUENTE,
        fontSize: L.texto.tam * escala, lineHeight: 1.08, color: COLORES.texto, letterSpacing: 1,
        WebkitTextStroke: `10px ${COLORES.fondo}`, paintOrder: "stroke fill",
        textShadow: `0 10px 0 ${MAT.tinta}`,
      }}
    >
      {lineas.map((l, i) => (
        <div key={i} style={{ color: resalta && l.includes(resalta) ? COLORES.acento : COLORES.texto }}>{l}</div>
      ))}
    </div>
  );
};

/** Número de paso + palabra clave. */
export const Paso: React.FC<{ n: number; palabra: string; desde?: number; hasta?: number }> = ({ n, palabra, desde = 0, hasta }) => {
  const f = useCurrentFrame(); const { fps } = useVideoConfig(); const L = useLayout();
  if (f < desde || (hasta !== undefined && f > hasta + 8)) return null;
  const s = spring({ frame: f - desde, fps, config: { damping: 10, stiffness: 170 } });
  const fuera = hasta !== undefined ? 1 - ease((f - hasta) / 8) : 1;
  const D = L.vertical ? 150 : 140;
  return (
    <div style={{ position: "absolute", left: L.texto.x - L.texto.ancho / 2, width: L.texto.ancho, top: L.texto.y - (L.vertical ? 40 : 30),
      transform: `translateY(-50%) scale(${s * fuera})`, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div style={{ width: D, height: D, borderRadius: D, background: COLORES.acento, border: `9px solid ${COLORES.fondo}`,
        boxShadow: `0 10px 0 ${MAT.tinta}, 0 0 60px ${COLORES.acento}66`, display: "flex", alignItems: "center", justifyContent: "center",
        fontFamily: FUENTE, fontSize: D * 0.62, color: COLORES.fondo, transform: `rotate(${Math.sin(f / 9) * 4}deg)` }}>
        {n}
      </div>
      <div style={{ fontFamily: FUENTE, fontSize: L.texto.tam * 0.9, color: COLORES.texto, WebkitTextStroke: `10px ${COLORES.fondo}`,
        paintOrder: "stroke fill", textShadow: `0 9px 0 ${MAT.tinta}`, letterSpacing: 1 }}>{palabra}</div>
    </div>
  );
};

// ---------------------------------------------------------------- fondo (cuadrícula técnica que se desplaza + partículas)
export const Fondo: React.FC<{ noche: number }> = ({ noche }) => {
  const f = useCurrentFrame(); const { width, height } = useVideoConfig();
  const off = (f * 0.6) % 60;
  const estrellas = Array.from({ length: 70 }, (_, i) => ({ x: (i * 397) % width, y: (i * 271) % (height * 0.75), r: 1.5 + (i % 3) }));
  const cuadros = Array.from({ length: 14 }, (_, i) => ({ x: (i * 157 + 60) % width, v: 0.4 + (i % 5) * 0.15, s: 14 + (i % 4) * 10, ph: i * 130 }));
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, ${mezcla("#1B3150", "#0B1030", noche)} 0%, ${mezcla(COLORES.fondo, "#05070F", noche)} 75%)` }}>
      <svg width={width} height={height} style={{ position: "absolute" }}>
        <defs>
          <pattern id="rejilla" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform={`translate(${off} ${off})`}>
            <path d="M 60 0 L 0 0 0 60" fill="none" stroke={COLORES.principal} strokeOpacity={0.09 * (1 - noche * 0.7)} strokeWidth={2} />
          </pattern>
        </defs>
        <rect width={width} height={height} fill="url(#rejilla)" />
        {cuadros.map((c, i) => {
          const y = height - ((f * c.v * 2 + c.ph) % (height + 200)) + 100;
          return <rect key={i} x={c.x} y={y} width={c.s} height={c.s} rx={3} fill="none" stroke={COLORES.principal} strokeOpacity={0.22 * (1 - noche)} strokeWidth={3}
            transform={`rotate(${(f + c.ph) * 0.4} ${c.x + c.s / 2} ${y + c.s / 2})`} />;
        })}
        {noche > 0 && estrellas.map((e, i) => (
          <circle key={i} cx={e.x} cy={e.y} r={e.r} fill="#FFF8E0" opacity={noche * (0.5 + 0.5 * Math.sin(f / 12 + i))} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

export const mezcla = (a: string, b: string, t: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)); const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const c = pa.map((v, i) => Math.round(v + (pb[i] - v) * clamp(t)));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
};

// ---------------------------------------------------------------- personaje propio: constructor con cabeza de cubo y un brote
export type Pose = {
  brazoI?: number; brazoD?: number; piernaI?: number; piernaD?: number; salto?: number; inclina?: number; cejas?: number;
  mirada?: [number, number]; sonrisa?: boolean; shh?: boolean; aplastar?: number;
};
const PIEL = "#FFD6AE", PIEL_S = "#EDB892", CHAQUETA = COLORES.acento, CHAQUETA_S = "#D9930A", PANTALON = "#3A4A7A",
  ZAPATO = "#2B2433", CINTURON = "#8A5530", BUFANDA = COLORES.principal, BUFANDA_S = "#1E8FB5", HOJA = "#62C460", HOJA_S = "#3F9C46";

export const Brote: React.FC<{ x: number; y: number; s?: number; pose?: Pose; voltear?: boolean; objeto?: "martillo" | "farol" | null; luz?: number }> = ({
  x, y, s = 2.6, pose = {}, voltear = false, objeto = null, luz = 0,
}) => {
  const f = useCurrentFrame(); const boca = useBoca();
  const { brazoI = 8, brazoD = 8, piernaI = 0, piernaD = 0, salto = 0, inclina = 0, cejas = 0, mirada = [0, 0], sonrisa = true, shh = false, aplastar = 0 } = pose;
  const sw = 2.6; const k = INK;
  const parpadeo = f % 113 < 4;
  const vaiven = Math.sin(f / 13) * 9;
  const sx = 1 + aplastar * 0.08, sy = 1 - aplastar * 0.12;
  const aI = (brazoI * Math.PI) / 180;
  const manoI: [number, number] = [-18 - 25 * Math.sin(aI), -52 + 25 * Math.cos(aI)];
  return (
    <g transform={`translate(${x} ${y - salto}) scale(${(voltear ? -s : s) * sx} ${s * sy})`}>
      <ellipse cx={0} cy={2} rx={26} ry={5} fill="#000" opacity={0.25} transform={`translate(0 ${salto / s})`} />
      {[[-8.5, piernaI, -14], [8.5, piernaD, 3]].map(([px, a, rx], i) => (
        <g key={i} transform={`rotate(${a} ${px} -26)`}>
          <rect x={rx} y={-26} width={11} height={24} rx={4} fill={PANTALON} stroke={k} strokeWidth={sw} />
          <rect x={rx - 1.5} y={-7} width={14} height={7.5} rx={3.5} fill={ZAPATO} stroke={k} strokeWidth={sw} />
        </g>
      ))}
      <rect x={-18.5} y={-57} width={37} height={33} rx={10} fill={CHAQUETA} stroke={k} strokeWidth={sw} />
      <line x1={0} y1={-54} x2={0} y2={-31} stroke={CHAQUETA_S} strokeWidth={1.6} />
      <rect x={-13} y={-45} width={9} height={7} rx={2} fill={CHAQUETA_S} stroke={k} strokeWidth={1.8} />
      <rect x={-19} y={-31.5} width={38} height={6} rx={2} fill={CINTURON} stroke={k} strokeWidth={sw} />
      <rect x={-3.5} y={-31.5} width={7} height={6} rx={1.5} fill={COLORES.principal} stroke={k} strokeWidth={1.6} />
      {/* brazo izquierdo */}
      <g transform={`rotate(${brazoI} -18 -52)`}>
        <rect x={-23} y={-52} width={10} height={24} rx={5} fill={CHAQUETA} stroke={k} strokeWidth={sw} />
        <circle cx={-18} cy={-27} r={6.2} fill={PIEL} stroke={k} strokeWidth={sw} />
      </g>
      {objeto === "farol" && (
        <g transform={`translate(${manoI[0]} ${manoI[1]})`}>
          {luz > 0 && <circle cx={0} cy={11} r={34} fill="#FFC861" opacity={0.45 * luz} filter="url(#brillo)" />}
          <line x1={0} y1={0} x2={0} y2={5} stroke={k} strokeWidth={1.6} />
          <rect x={-6} y={4} width={12} height={4} rx={1} fill={MAT.farol[1]} stroke={k} strokeWidth={1.6} />
          <rect x={-5} y={8} width={10} height={12} rx={2} fill={MAT.farol[0]} stroke={k} strokeWidth={2} />
        </g>
      )}
      {/* bufanda */}
      <rect x={-16} y={-59.5} width={32} height={7} rx={3.5} fill={BUFANDA} stroke={k} strokeWidth={sw} />
      <g transform={`rotate(${vaiven * 0.6} 10 -55)`}>
        <rect x={6.5} y={-55} width={7} height={13} rx={3} fill={BUFANDA_S} stroke={k} strokeWidth={sw} />
      </g>
      {/* brazo derecho (con herramienta) */}
      <g transform={`rotate(${-brazoD} 18 -52)`}>
        {objeto === "martillo" && (
          <g>
            <line x1={18} y1={-29} x2={18} y2={-11} stroke={k} strokeWidth={6.5} strokeLinecap="round" />
            <line x1={18} y1={-29} x2={18} y2={-11} stroke="#AA7444" strokeWidth={3.6} strokeLinecap="round" />
            <rect x={9} y={-14.5} width={18} height={9} rx={2.5} fill="#96A0B4" stroke={k} strokeWidth={sw} />
          </g>
        )}
        <rect x={13} y={-52} width={10} height={24} rx={5} fill={CHAQUETA} stroke={k} strokeWidth={sw} />
        <circle cx={18} cy={-27} r={6.2} fill={PIEL} stroke={k} strokeWidth={sw} />
      </g>
      {/* cabeza */}
      <g transform={`rotate(${inclina} 0 -58)`}>
        <rect x={-23} y={-98} width={46} height={41} rx={12} fill={PIEL} stroke={k} strokeWidth={sw} />
        <rect x={-19} y={-65} width={38} height={5} rx={2.5} fill={PIEL_S} />
        <g transform={`rotate(${vaiven} 0 -98)`}>
          <line x1={0} y1={-98} x2={0} y2={-107} stroke={HOJA_S} strokeWidth={2.6} strokeLinecap="round" />
          <ellipse cx={-6.5} cy={-109.5} rx={7.5} ry={3.8} fill={HOJA_S} stroke={k} strokeWidth={2.2} transform="rotate(25 -6.5 -109.5)" />
          <ellipse cx={6.5} cy={-109.5} rx={7.5} ry={3.8} fill={HOJA} stroke={k} strokeWidth={2.2} transform="rotate(-25 6.5 -109.5)" />
        </g>
        {[-1, 1].map((sd) => {
          const ex = sd * 10.5, ey = -79;
          return (
            <g key={sd}>
              {parpadeo ? (
                <line x1={ex - 5} y1={ey} x2={ex + 5} y2={ey} stroke={k} strokeWidth={2.4} strokeLinecap="round" />
              ) : (
                <>
                  <ellipse cx={ex} cy={ey} rx={6} ry={7.2} fill="#fff" stroke={k} strokeWidth={2.2} />
                  <circle cx={ex + mirada[0] * 2.2} cy={ey + mirada[1] * 2.2 + 0.5} r={3.6} fill={k} />
                  <circle cx={ex + mirada[0] * 2.2 + 1.2} cy={ey + mirada[1] * 2.2 - 0.8} r={1.1} fill="#fff" />
                </>
              )}
              <line x1={ex - 4.5} y1={-89 - cejas * 2 + sd * cejas * 0.8} x2={ex + 4.5} y2={-89 - cejas * 2 - sd * cejas * 0.8} stroke={k} strokeWidth={2.4} strokeLinecap="round" />
              <ellipse cx={sd * 16} cy={-71.5} rx={4} ry={2.4} fill="#FF9F96" opacity={0.85} />
            </g>
          );
        })}
        {shh ? (
          <rect x={-2} y={-73} width={4.5} height={13} rx={2.2} fill={PIEL} stroke={k} strokeWidth={2} />
        ) : boca > 0.08 ? (
          <g>
            <ellipse cx={0} cy={-67} rx={4 + 2.5 * boca} ry={1.5 + 4.2 * boca} fill="#962F44" stroke={k} strokeWidth={2} />
            <ellipse cx={0} cy={-67 + 2.2 * boca} rx={2.6 * boca + 0.5} ry={1.3 * boca + 0.2} fill="#F07A88" />
          </g>
        ) : sonrisa ? (
          <path d="M -5.5 -70 Q 0 -63.5 5.5 -70" fill="none" stroke={k} strokeWidth={2.4} strokeLinecap="round" />
        ) : (
          <line x1={-4} y1={-67} x2={4} y2={-67} stroke={k} strokeWidth={2.4} strokeLinecap="round" />
        )}
      </g>
    </g>
  );
};
const INK = MAT.tinta;

// Poses frecuentes
export const poseMartillo = (f: number): Pose => ({ brazoD: 60 + 75 * Math.abs(Math.sin(f / 4.5)), brazoI: 14, mirada: [0.7, 0.2] });
export const poseAndar = (f: number): Pose => {
  const s = Math.sin(f / 3.3);
  return { piernaI: 20 * s, piernaD: -20 * s, brazoI: 8 + 18 * s, brazoD: 8 - 18 * s, salto: Math.abs(Math.cos(f / 3.3)) * 6 };
};

// ---------------------------------------------------------------- bloques planos
export type Tipo = keyof typeof MAT;
export const Bloque: React.FC<{ x: number; y: number; t: number; tipo: Exclude<Tipo, "tinta">; w?: number; h?: number }> = ({ x, y, t, tipo, w = 1, h = 1 }) => {
  const [base, osc] = MAT[tipo] as readonly [string, string];
  const W = t * w, H = t * h; const lw = Math.max(1.5, t * 0.05);
  const lineas: React.ReactNode[] = [];
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
    const bx = x + i * t, by = y + j * t, key = `${i}-${j}`;
    if (tipo === "piedra") lineas.push(<path key={key} d={`M${bx} ${by + t / 2}H${bx + t}M${bx + t / 2} ${by}V${by + t / 2}M${bx} ${by + t / 2}V${by + t}`} stroke={osc} strokeWidth={lw} />);
    else if (tipo === "roble") lineas.push(<path key={key} d={`M${bx + t * 0.3} ${by}V${by + t}M${bx + t * 0.68} ${by}V${by + t}`} stroke={osc} strokeWidth={lw} />);
    else if (tipo === "tablones") lineas.push(<path key={key} d={`M${bx} ${by + t / 2}H${bx + t}M${bx + t * (j % 2 ? 0.3 : 0.7)} ${by}V${by + t / 2}`} stroke={osc} strokeWidth={lw} />);
    else if (tipo === "pizarra") lineas.push(<path key={key} d={`M${bx} ${by + t / 2}H${bx + t}M${bx + t * (j % 2 ? 0.25 : 0.75)} ${by}V${by + t}`} stroke={osc} strokeWidth={lw} />);
    else if (tipo === "trampilla" || tipo === "puerta") lineas.push(<path key={key} d={`M${bx + t * 0.33} ${by + t * 0.12}V${by + t * 0.88}M${bx + t * 0.66} ${by + t * 0.12}V${by + t * 0.88}`} stroke={osc} strokeWidth={lw} />);
    else if (tipo === "caja") lineas.push(<g key={key}><rect x={bx + t * 0.2} y={by + t * 0.25} width={t * 0.12} height={t * 0.12} fill={osc} /><rect x={bx + t * 0.62} y={by + t * 0.6} width={t * 0.12} height={t * 0.12} fill={osc} /></g>);
  }
  if (tipo === "cristal") {
    const m = t * 0.13;
    return (
      <g>
        <rect x={x} y={y} width={W} height={H} fill={osc} stroke={INK} strokeWidth={lw} />
        <rect x={x + m} y={y + m} width={W - 2 * m} height={H - 2 * m} fill={base} />
        {Array.from({ length: h }, (_, j) => <line key={j} x1={x + t * 0.3} y1={y + j * t + t * 0.75} x2={x + t * 0.7} y2={y + j * t + t * 0.3} stroke="#F2FBFF" strokeWidth={t * 0.07} strokeLinecap="round" />)}
        {h > 1 && <line x1={x} y1={y + H / 2} x2={x + W} y2={y + H / 2} stroke={osc} strokeWidth={t * 0.1} />}
      </g>
    );
  }
  if (tipo === "seto") {
    return <g><rect x={x} y={y} width={W} height={H} rx={Math.min(W, H) * 0.45} fill={base} stroke={INK} strokeWidth={lw} />
      {Array.from({ length: w * 3 }, (_, i) => <circle key={i} cx={x + ((i * 37) % 100) / 100 * W * 0.8 + W * 0.1} cy={y + ((i * 53) % 100) / 100 * H * 0.6 + H * 0.2} r={t * 0.08} fill={osc} />)}</g>;
  }
  return (
    <g>
      <rect x={x} y={y} width={W} height={H} fill={base} />
      <rect x={x} y={y} width={W} height={t * 0.08} fill="#ffffff" opacity={0.22} />
      <rect x={x} y={y + H - t * 0.08} width={W} height={t * 0.08} fill={osc} />
      {lineas}
      {tipo === "puerta" && <circle cx={x + W - t * 0.25} cy={y + H * 0.55} r={t * 0.07} fill={COLORES.acento} />}
      <rect x={x} y={y} width={W} height={H} fill="none" stroke={INK} strokeWidth={lw} />
    </g>
  );
};

export const Suelo: React.FC<{ y?: number; noche?: number }> = ({ y = 880 }) => (
  <g>
    <rect x={-1500} y={y} width={4080} height={1600} fill={MAT.tierra[0]} />
    <rect x={-1500} y={y} width={4080} height={18} fill={MAT.hierba[0]} />
    <rect x={-1500} y={y + 18} width={4080} height={8} fill={MAT.hierba[1]} />
    {Array.from({ length: 40 }, (_, i) => <rect key={i} x={-1500 + i * 104} y={y + 50 + (i % 3) * 40} width={14} height={14} fill={MAT.tierra[1]} />)}
  </g>
);

// ---------------------------------------------------------------- estrellitas
export const Destellos: React.FC<{ cx: number; cy: number; R: number; color?: string; n?: number }> = ({ cx, cy, R, color = "#FFE9A6", n = 8 }) => {
  const f = useCurrentFrame();
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const ph = ((f / 30) * 1.3 + i / n) % 1; const a = (i * 2.399) % (Math.PI * 2); const rr = R * (0.6 + ((i * 37) % 10) / 20);
        const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr * 0.75; const s = 18 * Math.sin(Math.PI * ph);
        if (s < 1) return null;
        return <path key={i} d={`M${x} ${y - s}L${x + s * 0.28} ${y - s * 0.28}L${x + s} ${y}L${x + s * 0.28} ${y + s * 0.28}L${x} ${y + s}L${x - s * 0.28} ${y + s * 0.28}L${x - s} ${y}L${x - s * 0.28} ${y - s * 0.28}Z`} fill={color} />;
      })}
    </g>
  );
};

export const CruzRoja: React.FC<{ cx: number; cy: number; tam: number; p: number }> = ({ cx, cy, tam, p }) => {
  if (p <= 0) return null;
  const q = ease(p); const h = tam / 2;
  return (
    <g strokeLinecap="round">
      <line x1={cx - h} y1={cy - h} x2={cx - h + tam * q} y2={cy - h + tam * q} stroke="#F2545B" strokeWidth={tam * 0.13} />
      <line x1={cx + h} y1={cy - h} x2={cx + h - tam * q} y2={cy - h + tam * q} stroke="#F2545B" strokeWidth={tam * 0.13} />
    </g>
  );
};

export { Easing, interpolate };
