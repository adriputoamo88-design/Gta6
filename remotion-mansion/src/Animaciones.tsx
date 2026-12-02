import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import {
  Brote, Bloque, CruzRoja, Destellos, Escenario, Paso, Suelo, Titular, clamp, ease, easeIO, poseAndar, poseMartillo, rebote, tramo,
} from "./componentes";
import { B, COMPLETA, Mansion, Progreso, X, Y, camara } from "./Mansion";
import { COLORES, MAT } from "./estilo";

export type Escena = { id: string; texto: string; animacion: string; titular?: string; paso?: number };
export type AnimProps = { dur: number; escena: Escena };

// ---------------------------------------------------------------- la «casa caja» del principio
const CB = 84;
const CasaCajaSVG: React.FC<{ escala?: number; cx?: number; opacidad?: number; derrumbe?: number }> = ({ escala = 1, cx = 540, opacidad = 1, derrumbe = 0 }) => {
  const t = CB * escala; const x0 = cx - 3.5 * t;
  const celdas: React.ReactNode[] = [];
  for (let c = 0; c < 7; c++) for (let r = 0; r < 5; r++) {
    const tipo = c === 3 && r < 2 ? "puerta" : (c === 1 || c === 5) && r === 2 ? "cristal" : "caja";
    let x = x0 + c * t, y = 880 - (r + 1) * t, rot = 0, op = 1;
    if (derrumbe > 0) {
      const a = clamp(derrumbe * 1.4 - r * 0.05); const sd = ((c * 7 + r * 13) % 11) / 11 - 0.5;
      x += sd * 900 * a; y += -420 * a + 1300 * a * a; rot = sd * 500 * a; op = 1 - clamp((a - 0.6) / 0.4);
    }
    celdas.push(<g key={`${c}-${r}`} opacity={op} transform={`rotate(${rot} ${x + t / 2} ${y + t / 2})`}><Bloque x={x} y={y} t={t} tipo={tipo as "caja"} /></g>);
  }
  return <g opacity={opacidad}>{celdas}</g>;
};

// ================================================================ escenas (una por frase del guion)
export const CasaCaja: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const anda = tramo(f, dur, 0, 0.35);
  const bx = -40 + 220 * ease(anda);
  const pose = anda < 1 ? poseAndar(f) : { brazoD: 150, brazoI: 12, inclina: 8, cejas: -0.6, sonrisa: false, mirada: [0.7, -0.4] as [number, number] };
  return (
    <AbsoluteFill>
      <Escenario entrada>
        <Suelo />
        <CasaCajaSVG />
        <Brote x={bx} y={900} s={2.7} pose={pose} />
        {anda >= 1 && <text x={bx + 70} y={560 + Math.sin(f / 6) * 8} fontFamily="Titular" fontSize={90} fill={COLORES.acento} stroke={MAT.tinta} strokeWidth={6} paintOrder="stroke">?</text>}
      </Escenario>
      <Titular texto="¿UNA CAJA?" desde={Math.round(dur * 0.3)} resalta="CAJA" />
    </AbsoluteFill>
  );
};

export const MismoError: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const z = 1 - 0.32 * easeIO(tramo(f, dur, 0, 0.25));
  const sh = clamp(tramo(f, dur, 0.12, 0.2)) * (1 - tramo(f, dur, 0.6, 0.7));
  return (
    <AbsoluteFill>
      <Escenario>
        <Suelo />
        <g transform={`translate(540 880) scale(${z}) translate(-540 -880)`}>
          {[-1, 1].map((sd, i) => {
            const a = clamp(tramo(f, dur, 0.18 + i * 0.08, 0.3 + i * 0.08));
            const s = 1.7 * a - 0.7 * a * a;
            return a > 0 ? <g key={sd} transform={`translate(${540 + sd * 720} 880) scale(${Math.max(0.01, s)}) translate(${-(540 + sd * 720)} -880)`}>
              <CasaCajaSVG cx={540 + sd * 720} opacidad={0.75} /></g> : null;
          })}
          <CasaCajaSVG />
          <Brote x={180} y={900} s={2.7} pose={{ brazoI: 12 + 55 * sh, brazoD: 12 + 55 * sh, cejas: 0.5 * sh, inclina: -4 * sh }} />
        </g>
      </Escenario>
      <Titular texto={"EL MISMO\nERROR"} desde={Math.round(dur * 0.35)} resalta="ERROR" />
    </AbsoluteFill>
  );
};

export const PlanoUnMaterial: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = 150;
  const linea = ease(tramo(f, dur, 0.15, 0.4));
  return (
    <AbsoluteFill>
      <Escenario entrada>
        {[0, 1, 2, 3, 4].map((c) => [0, 1, 2, 3].map((r) => (
          <Bloque key={`${c}-${r}`} x={165 + c * t} y={240 + r * t} t={t} tipo={c === 2 && r >= 2 ? "puerta" : "caja"} />
        )))}
        {/* regla: pared totalmente plana */}
        <line x1={150} y1={215} x2={150 + 780 * linea} y2={215} stroke={COLORES.principal} strokeWidth={10} strokeLinecap="round" />
        <CruzRoja cx={540} cy={540} tam={520} p={tramo(f, dur, 0.68, 0.8)} />
      </Escenario>
      <Titular texto="PLANO" desde={Math.round(dur * 0.2)} dy={-60} />
      <Titular texto="1 MATERIAL" desde={Math.round(dur * 0.5)} dy={60} resalta="1 MATERIAL" />
    </AbsoluteFill>
  );
};

export const SeisPasos: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const d = tramo(f, dur, 0.02, 0.45);
  const corre = tramo(f, dur, 0.3, 0.55);
  const salto = tramo(f, dur, 0.58, 0.82);
  const h = Math.sin(Math.PI * salto) * 150;
  return (
    <AbsoluteFill>
      <Escenario>
        <Suelo />
        <CasaCajaSVG derrumbe={d} />
        {d > 0 && d < 1 && [0, 1, 2, 3, 4, 5].map((k) => (
          <ellipse key={k} cx={300 + k * 95} cy={870} rx={70 + d * 120} ry={30 + d * 40} fill="#E9E2D6" opacity={0.6 * (1 - d)} />
        ))}
        <Brote x={180 + 360 * ease(corre)} y={900} s={2.7}
          pose={corre < 1 ? poseAndar(f) : { brazoI: 150, brazoD: 150, salto: h, cejas: 0.6, aplastar: salto > 0 && salto < 1 ? -0.5 : 0 }} />
        {f > dur * 0.5 && <Destellos cx={540} cy={560} R={260} />}
      </Escenario>
      <Titular texto="6 PASOS" desde={Math.round(dur * 0.45)} escala={1.45} resalta="6 PASOS" />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- el plano azul (planta)
const Tarjeta: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g>
    <rect x={98} y={128} width={884} height={780} rx={34} fill="#000" opacity={0.3} />
    <rect x={80} y={110} width={884} height={780} rx={34} fill="#123A63" stroke={COLORES.principal} strokeWidth={6} />
    {[...Array(28).keys()].map((i) => <line key={`v${i}`} x1={110 + i * 30} y1={120} x2={110 + i * 30} y2={880} stroke={COLORES.principal} strokeOpacity={0.16} strokeWidth={2} />)}
    {[...Array(25).keys()].map((i) => <line key={`h${i}`} x1={90} y1={140 + i * 30} x2={954} y2={140 + i * 30} stroke={COLORES.principal} strokeOpacity={0.16} strokeWidth={2} />)}
    {children}
  </g>
);

const Trazo: React.FC<{ d: string; p: number; color?: string; w?: number }> = ({ d, p, color = "#F2FBFF", w = 9 }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp(p)} />
);

export const OlvidaCuadrado: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Escenario entrada>
        <Tarjeta>
          <Trazo d="M342 300 H702 V660 H342 Z" p={tramo(f, dur, 0.3, 0.65)} />
          <CruzRoja cx={522} cy={480} tam={420} p={tramo(f, dur, 0.7, 0.85)} />
        </Tarjeta>
        <Brote x={150} y={1010} s={2.4} pose={{ brazoD: 105 + Math.sin(f / 8) * 6, brazoI: 10, mirada: [0.8, -0.4] }} />
      </Escenario>
      <Paso n={1} palabra="LA PLANTA" desde={0} />
    </AbsoluteFill>
  );
};

export const PlantaEnU: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const U = 30, ox = 522, oy = 400, a = 10.5 * U, b = 7.5 * U;
  const rect = tramo(f, dur, 0.04, 0.2);
  const alaI = ease(tramo(f, dur, 0.55, 0.66)), alaD = ease(tramo(f, dur, 0.63, 0.74));
  const rot = (t: string, x: number, y: number, at: number) => {
    const p = tramo(f, dur, at, at + 0.06); if (p <= 0) return null; const s = 1.7 * p - 0.7 * p * p;
    return <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontFamily="Titular" fontSize={54} fill={COLORES.acento}
      stroke="#123A63" strokeWidth={8} paintOrder="stroke" transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>{t}</text>;
  };
  return (
    <AbsoluteFill>
      <Escenario>
        <Tarjeta>
          {rect >= 1 && <rect x={ox - a} y={oy - b} width={2 * a} height={2 * b} fill="#2A6FA8" />}
          <Trazo d={`M${ox - a} ${oy - b} H${ox + a} V${oy + b} H${ox - a} Z`} p={rect} />
          {[[-1, alaI], [1, alaD]].map(([sd, p], i) => p > 0 ? (
            <g key={i}>
              <rect x={sd < 0 ? ox - a : ox + a - 5 * U} y={oy + b - 4} width={5 * U} height={6 * U * p + 4} fill="#2A6FA8" />
              <path d={`M${ox + sd * a} ${oy + b} V${oy + b + 6 * U * p} H${ox + sd * (a - 5 * U)} V${oy + b}`} fill="none" stroke="#F2FBFF" strokeWidth={9} strokeLinejoin="round" />
            </g>) : null)}
          {rot("21", ox, oy - b - 40, 0.18)}
          {rot("15", ox - a - 46, oy, 0.27)}
          {alaD >= 1 && <text x={ox} y={oy + 20} textAnchor="middle" dominantBaseline="middle" fontFamily="Titular" fontSize={150} fill="#F2FBFF" opacity={0.85 * tramo(f, dur, 0.8, 0.88)}>U</text>}
        </Tarjeta>
        <Brote x={150} y={1010} s={2.4} pose={{ brazoD: 105 + Math.sin(f / 8) * 6, brazoI: 10, mirada: [0.8, -0.4] }} />
      </Escenario>
      <Titular texto="21 × 15" desde={Math.round(dur * 0.18)} hasta={Math.round(dur * 0.56)} />
      <Titular texto={"EN FORMA\nDE U"} desde={Math.round(dur * 0.78)} resalta="DE U" />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- la obra
export const Cimientos: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const p: Progreso = { cimientos: tramo(f, dur, 0.12, 0.55) };
  const z = 1 + 1.0 * easeIO(tramo(f, dur, 0.62, 0.75));
  const cx = 540 + (X(-9) - 540) * easeIO(tramo(f, dur, 0.62, 0.75));
  const flecha = ease(tramo(f, dur, 0.72, 0.82));
  return (
    <AbsoluteFill>
      <Escenario entrada>
        <g transform={camara(z, cx, 560 + 280 * easeIO(tramo(f, dur, 0.62, 0.75)))}>
          <Mansion p={p} />
          {flecha > 0 && <g>
            <line x1={X(-10) - 26} y1={880} x2={X(-10) - 26} y2={880 - B * flecha} stroke={COLORES.acento} strokeWidth={8} strokeLinecap="round" />
            <path d={`M${X(-10) - 38} ${880 - B + 10} L${X(-10) - 14} ${880 - B + 10} L${X(-10) - 26} ${880 - B - 6} Z`} fill={COLORES.acento} opacity={flecha} />
          </g>}
          <Brote x={760} y={985} s={2.6} pose={poseMartillo(f)} objeto="martillo" voltear />
        </g>
      </Escenario>
      <Paso n={2} palabra="CIMIENTOS" desde={0} hasta={Math.round(dur * 0.6)} />
      <Titular texto="+1 BLOQUE" desde={Math.round(dur * 0.72)} resalta="+1 BLOQUE" />
    </AbsoluteFill>
  );
};

export const MezclaMateriales: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const a1 = tramo(f, dur, 0.15, 0.35), a2 = tramo(f, dur, 0.4, 0.6);
  const pop = (a: number) => Math.max(0.01, 1.7 * a - 0.7 * a * a);
  return (
    <AbsoluteFill>
      <Escenario>
        <g opacity={0.35}><Mansion p={{ cimientos: 1 }} /></g>
        {a1 > 0 && <g transform={`translate(390 500) scale(${pop(a1)}) translate(-390 -500)`}><Bloque x={290} y={400} t={200} tipo="roble" /></g>}
        {a2 > 0 && <g transform={`translate(690 500) scale(${pop(a2)}) translate(-690 -500)`}><Bloque x={590} y={400} t={200} tipo="tablones" /></g>}
        {a2 > 0.5 && <text x={540} y={515} textAnchor="middle" dominantBaseline="middle" fontFamily="Titular" fontSize={110} fill={COLORES.acento} stroke={MAT.tinta} strokeWidth={8} paintOrder="stroke">+</text>}
        <Brote x={150} y={985} s={2.6} pose={{ brazoD: 95, brazoI: 12, mirada: [0.8, -0.3] }} />
      </Escenario>
      <Paso n={3} palabra="MATERIALES" desde={0} />
    </AbsoluteFill>
  );
};

export const PilaresParedes: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const p: Progreso = { cimientos: 1, pilares: tramo(f, dur, 0.02, 0.42), paredes: tramo(f, dur, 0.6, 0.95) };
  const cota = ease(tramo(f, dur, 0.3, 0.4)) * (1 - tramo(f, dur, 0.58, 0.62));
  return (
    <AbsoluteFill>
      <Escenario>
        <Mansion p={p} />
        {cota > 0 && <g opacity={cota}>
          <line x1={X(-6) + B / 2} y1={Y(4) - 26} x2={X(-6) + B / 2 + 4 * B * cota} y2={Y(4) - 26} stroke={COLORES.acento} strokeWidth={7} />
          {[X(-6) + B / 2, X(-2) + B / 2].map((x, i) => <line key={i} x1={x} y1={Y(4) - 42} x2={x} y2={Y(4) - 10} stroke={COLORES.acento} strokeWidth={7} />)}
        </g>}
        <Brote x={120} y={985} s={2.6} pose={poseMartillo(f)} objeto="martillo" />
      </Escenario>
      <Titular texto={"CADA 4\nBLOQUES"} desde={Math.round(dur * 0.28)} hasta={Math.round(dur * 0.56)} resalta="CADA 4" />
      <Titular texto={"OSCURO\n+ CLARO"} desde={Math.round(dur * 0.6)} resalta="+ CLARO" />
    </AbsoluteFill>
  );
};

const PISO1: Progreso = { cimientos: 1, pilares: 1, paredes: 1 };

export const Profundidad: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const z = 1 + 0.18 * easeIO(f / dur);
  return (
    <AbsoluteFill>
      <Escenario>
        <g transform={camara(z, 540, 700)}>
          <Mansion p={PISO1} />
          <Brote x={800} y={985} s={2.6} pose={{ brazoD: 140, brazoI: 12, mirada: [-0.6, -0.6] }} voltear />
        </g>
      </Escenario>
      <Paso n={4} palabra="PROFUNDIDAD" desde={0} />
    </AbsoluteFill>
  );
};

export const VentanasVoladizo: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const p: Progreso = { ...PISO1, ventanas: tramo(f, dur, 0.02, 0.22), trampillas: tramo(f, dur, 0.22, 0.42), piso2: tramo(f, dur, 0.55, 0.8), voladizo: tramo(f, dur, 0.82, 0.92) };
  const sub = easeIO(tramo(f, dur, 0.5, 0.65));
  const marca = ease(tramo(f, dur, 0.84, 0.92));
  return (
    <AbsoluteFill>
      <Escenario>
        <g transform={camara(1.18 - 0.2 * sub, 540, 720 - 170 * sub)}>
          <Mansion p={p} />
          {marca > 0 && [-1, 1].map((sd) => {
            const x0 = sd < 0 ? X(-6) : X(7), x1 = sd < 0 ? X(-7) : X(8), y = Y(5) - 14;
            return <g key={sd} opacity={marca}>
              <line x1={x0} y1={y} x2={x0 + (x1 - x0) * marca} y2={y} stroke={COLORES.acento} strokeWidth={7} strokeLinecap="round" />
              <path d={`M${x1} ${y} l${-sd * -14} -10 l0 20 Z`} fill={COLORES.acento} />
            </g>;
          })}
          <Brote x={820} y={985} s={2.6} pose={{ brazoD: 120, brazoI: 12, mirada: [-0.6, -0.5] }} voltear />
        </g>
      </Escenario>
      <Titular texto={"SOBRESALE\n1 BLOQUE"} desde={Math.round(dur * 0.82)} resalta="1 BLOQUE" />
    </AbsoluteFill>
  );
};

const PISO2: Progreso = { ...PISO1, ventanas: 1, trampillas: 1, piso2: 1, voladizo: 1 };

export const TejadoPlano: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Escenario>
        <g transform={camara(1, 540, 560)}>
          <Mansion p={PISO2} techoPlano={tramo(f, dur, 0.22, 0.4)} caeTecho={tramo(f, dur, 0.82, 1)} />
          <CruzRoja cx={540} cy={Y(9) + 30} tam={200} p={tramo(f, dur, 0.55, 0.7) * (1 - tramo(f, dur, 0.82, 0.9))} />
          <Brote x={120} y={985} s={2.6} pose={{ brazoD: 10, brazoI: 10, cejas: -0.5, sonrisa: false, inclina: Math.sin(f / 4) * 6, mirada: [0.4, -0.6] }} />
        </g>
      </Escenario>
      <Paso n={5} palabra="TEJADO" desde={0} />
    </AbsoluteFill>
  );
};

export const TejadoPendiente: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const p: Progreso = { ...PISO2, tejado: tramo(f, dur, 0.02, 0.5), buhardillas: tramo(f, dur, 0.72, 0.9) };
  const z = 1 - 0.1 * easeIO(tramo(f, dur, 0, 0.5));
  return (
    <AbsoluteFill>
      <Escenario>
        <g transform={camara(z, 540, 520)}>
          <Mansion p={p} />
          <Brote x={120} y={985} s={2.6} pose={{ brazoD: 150, brazoI: 12, mirada: [0.5, -0.8] }} />
        </g>
      </Escenario>
      <Titular texto="EN PENDIENTE" desde={Math.round(dur * 0.25)} resalta="EN PENDIENTE" />
    </AbsoluteFill>
  );
};

const TECHO: Progreso = { ...PISO2, tejado: 1, buhardillas: 1 };

export const Detalles: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Escenario>
        <g transform={camara(0.9, 540, 500)}>
          <Mansion p={TECHO} />
          <Brote x={120} y={985} s={2.6} pose={{ brazoD: 60 + Math.sin(f / 5) * 20, brazoI: 60 - Math.sin(f / 5) * 20, cejas: 0.4 }} />
        </g>
      </Escenario>
      <Paso n={6} palabra="DETALLES" desde={0} />
    </AbsoluteFill>
  );
};

export const DetallesLista: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame(); const r = f / dur;
  const p: Progreso = { ...TECHO, balcon: tramo(f, dur, 0.05, 0.14), chimenea: tramo(f, dur, 0.22, 0.34), faroles: tramo(f, dur, 0.44, 0.56), camino: tramo(f, dur, 0.68, 0.82), setos: tramo(f, dur, 0.84, 0.96) };
  // cortes rápidos a cada detalle
  const plano = r < 0.2 ? camara(2.0, 540, Y(5) + 20) : r < 0.42 ? camara(1.7, X(5) + B / 2, Y(16)) : r < 0.66 ? camara(2.1, 540, Y(2) + 30) : camara(1.25, 540, 860);
  return (
    <AbsoluteFill>
      <Escenario>
        <g transform={plano}>
          <Mansion p={p} />
          {r >= 0.66 && <Brote x={X(3)} y={1000} s={2.6} pose={{ brazoD: 110, brazoI: 12, mirada: [-0.6, -0.2] }} voltear />}
        </g>
      </Escenario>
    </AbsoluteFill>
  );
};

export const Secreto: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const z = 1.35 - 0.47 * easeIO(tramo(f, dur, 0, 0.35));
  const pulgar = tramo(f, dur, 0.3, 0.4);
  return (
    <AbsoluteFill>
      <Escenario>
        <g transform={camara(z, 540, 520 + 120 * (1 - easeIO(tramo(f, dur, 0, 0.35))))}>
          <Mansion p={COMPLETA} />
          <Brote x={140} y={1000} s={2.7} pose={{ brazoD: 12 + 140 * ease(pulgar), brazoI: 12, cejas: 0.5, mirada: [0, 0] }} />
        </g>
        {f > dur * 0.3 && <Destellos cx={540} cy={420} R={420} n={10} />}
      </Escenario>
      <Titular texto={"PROFUNDIDAD\n+ CONTRASTE"} desde={Math.round(dur * 0.3)} resalta="+ CONTRASTE" escala={0.95} />
    </AbsoluteFill>
  );
};

export const NochePelicula: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const noche = easeIO(tramo(f, dur, 0, 0.18));
  const luces = tramo(f, dur, 0.12, 0.55);
  const rayos = ease(tramo(f, dur, 0.5, 0.65));
  const entra = tramo(f, dur, 0.58, 0.7);
  const shh = f / dur > 0.74;
  const z = 0.88 + 0.12 * easeIO(f / dur);
  return (
    <AbsoluteFill>
      <Escenario>
        <g transform={camara(z, 540, 560)}>
          <Mansion p={COMPLETA} noche={noche} luces={luces} rayos={rayos} />
          {entra > 0 && <Brote x={-60 + 240 * ease(entra)} y={1000} s={2.7} objeto="farol" luz={1}
            pose={entra < 1 ? poseAndar(f) : shh ? { brazoI: 30, brazoD: 168, cejas: 0.5, shh: true, mirada: [0, 0] } : { brazoI: 30, brazoD: 10, mirada: [0.5, -0.3] }} />}
        </g>
      </Escenario>
    </AbsoluteFill>
  );
};

export const ParteDos: React.FC<AnimProps> = ({ dur }) => {
  const f = useCurrentFrame();
  const fin = clamp((f - (dur - 12)) / 12);
  return (
    <AbsoluteFill>
      <Escenario>
        <g transform={camara(1.0 + 0.06 * easeIO(f / dur), 540, 560)}>
          <Mansion p={COMPLETA} noche={1} luces={1} rayos={1} />
          <Brote x={180} y={1000} s={2.7} objeto="farol" luz={1} pose={{ brazoI: 30, brazoD: 40 + 30 * Math.abs(Math.sin(f / 5)), cejas: 0.6, mirada: [0, 0] }} />
        </g>
        <Destellos cx={540} cy={420} R={360} color="#FFD27A" n={10} />
      </Escenario>
      <Titular texto="PARTE 2" desde={4} escala={1.5} resalta="PARTE 2" />
      <AbsoluteFill style={{ background: "#05070F", opacity: fin }} />
    </AbsoluteFill>
  );
};

/** Registro: nombre de la animación -> componente (debe coincidir con data/animaciones.json). */
export const ANIMACIONES: Record<string, React.FC<AnimProps>> = {
  CasaCaja, MismoError, PlanoUnMaterial, SeisPasos, OlvidaCuadrado, PlantaEnU, Cimientos, MezclaMateriales,
  PilaresParedes, Profundidad, VentanasVoladizo, TejadoPlano, TejadoPendiente, Detalles, DetallesLista, Secreto,
  NochePelicula, ParteDos,
};

// evitar avisos de importaciones no usadas
void rebote;
