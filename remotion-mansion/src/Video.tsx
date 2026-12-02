import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import guion from "../data/guion.json";
import timing from "../public/timing/guion.json";
import boca from "../public/timing/boca.json";
import { ANIMACIONES, Escena } from "./Animaciones";
import { Fondo, OffsetContext, VozContext } from "./componentes";

const nivelVoz = (frameAbs: number) => {
  const v = boca.valores as number[];
  return v[Math.max(0, Math.min(v.length - 1, frameAbs))] ?? 0;
};

// Música de fondo: baja cuando habla la voz (ducking suave) y entra y sale con fundido.
const vozSuavizada = (fr: number) => {
  let suma = 0;
  for (let k = -8; k <= 4; k++) suma += Math.min(1, nivelVoz(fr + k) * 1.6);
  return suma / 13;
};
const volumenMusica = (fr: number, total: number) => {
  const fundido = interpolate(fr, [0, 12, total - 45, total - 1], [0, 1, 1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (0.2 - 0.12 * vozSuavizada(fr)) * fundido;
};

export const Video: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const escenas = guion.escenas as Escena[];
  const tramos = timing.tramos;
  const noche = tramos.find((t) => t.id === "e17");
  const nocheF = noche
    ? interpolate(f, [noche.inicio * fps, (noche.inicio + (noche.fin - noche.inicio) * 0.18) * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : 0;
  return (
    <VozContext.Provider value={nivelVoz}>
      <AbsoluteFill style={{ backgroundColor: guion.config.colores.fondo }}>
        <Fondo noche={nocheF} />
        <Audio src={staticFile(guion.config.audio)} />
        <Audio src={staticFile(guion.config.musica)} volume={(fr) => volumenMusica(fr, durationInFrames)} />
        {escenas.map((e, i) => {
          const t = tramos.find((x) => x.id === e.id);
          if (!t) return null;
          const desde = Math.round(t.inicio * fps);
          const hasta = i === escenas.length - 1 ? durationInFrames : Math.round(t.fin * fps);
          const Comp = ANIMACIONES[e.animacion];
          if (!Comp || hasta <= desde) return null;
          return (
            <Sequence key={e.id} from={desde} durationInFrames={hasta - desde} name={`${e.id} · ${e.animacion}`}>
              <OffsetContext.Provider value={desde}>
                <Comp dur={hasta - desde} escena={e} />
              </OffsetContext.Provider>
            </Sequence>
          );
        })}
      </AbsoluteFill>
    </VozContext.Provider>
  );
};
