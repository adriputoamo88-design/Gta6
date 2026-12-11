import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import guion from "../data/guion.json";
import timing from "../public/timing/guion.json";
import boca from "../public/timing/boca.json";
import { ANIMACIONES, type Escena } from "./Animaciones";
import { Mundo } from "./mundo/Mundo";

const nivelVoz = (frame: number) => {
  const v = boca.valores as number[];
  return v[Math.max(0, Math.min(v.length - 1, frame))] ?? 0;
};

// Música de fondo: baja cuando habla la voz (ducking suave) y entra y sale con fundido.
const vozSuavizada = (fr: number) => {
  let suma = 0;
  for (let k = -8; k <= 4; k++) suma += Math.min(1, nivelVoz(fr + k) * 1.6);
  return suma / 13;
};
// Sin fundido largo al final: el vídeo termina en «…escucha» y enlaza en bucle con «Hay algo mortal escondido en este río…».
const volumenMusica = (fr: number, total: number) => {
  const fundido = interpolate(fr, [0, 3, total - 4, total - 1], [0, 1, 1, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (0.26 - 0.14 * vozSuavizada(fr)) * fundido;
};

export const Video: React.FC = () => {
  const f = useCurrentFrame();
  const { fps, durationInFrames, width, height } = useVideoConfig();
  const escenas = guion.escenas as Escena[];
  const tramos = escenas.flatMap((e, i) => {
    const t = timing.tramos.find((x) => x.id === e.id);
    if (!t) return [];
    const desde = Math.round(t.inicio * fps);
    const hasta = i === escenas.length - 1 ? durationInFrames : Math.round(t.fin * fps);
    return [{ e, desde, hasta, anim: ANIMACIONES[e.animacion] }];
  }).filter((t) => t.anim && t.hasta > t.desde);
  const actual = tramos.find((t) => f >= t.desde && f < t.hasta) ?? tramos[tramos.length - 1];
  const plano = actual.anim.plano(f - actual.desde, actual.hasta - actual.desde);
  return (
    <AbsoluteFill style={{ backgroundColor: "#000000" }}>
      <ThreeCanvas width={width} height={height} flat gl={{ antialias: true }} camera={{ fov: 60, near: 0.05, far: 300 }}>
        <Mundo f={f} plano={plano} w={width} h={height} voz={nivelVoz(f)} />
      </ThreeCanvas>
      {/* viñeta suave para dar profundidad */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.45) 100%)" }} />
      {/* bajo el agua: rayos de luz que bajan desde la superficie, motas y una viñeta azul verdosa */}
      {plano.submarino ? (() => {
        const k = plano.submarino;
        const rayos = [0.14, 0.3, 0.47, 0.63, 0.8].map((x, i) => {
          const mov = Math.sin(f * 0.025 + i * 1.7) * 0.03;
          const op = (0.08 + 0.06 * Math.sin(f * 0.05 + i * 2.3)) * k;
          return <div key={i} style={{ position: "absolute", top: "-10%", left: `${(x + mov) * 100}%`, width: `${7 + (i % 2) * 5}%`, height: "95%",
            background: "linear-gradient(180deg, rgba(170,255,240,0.9), rgba(120,230,220,0) 100%)", opacity: op, transform: `skewX(${-12 + i * 5}deg)`, filter: "blur(18px)" }} />;
        });
        return (
          <AbsoluteFill style={{ pointerEvents: "none" }}>
            {rayos}
            <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 40%, rgba(0,40,45,0) 45%, rgba(0,28,34,${0.55 * k}) 100%)` }} />
          </AbsoluteFill>
        );
      })() : null}
      {/* peligro: una viñeta verde azulada que late como un corazón cuando los ahogados están cerca */}
      {plano.peligro ? (() => {
        const k = plano.peligro;
        const pulso = 0.5 + 0.5 * Math.sin((f / 14) * Math.PI * 2);
        return <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, rgba(10,60,60,0) ${50 - 10 * k * pulso}%, rgba(8,70,72,${0.45 * k}) 85%, rgba(2,30,34,${0.72 * k}) 100%)` }} />;
      })() : null}
      <Audio src={staticFile(guion.config.audio)} />
      <Audio src={staticFile(guion.config.musica)} volume={(fr) => volumenMusica(fr, durationInFrames)} />
      {tramos.map(({ e, desde, hasta, anim }) => {
        const Capa = anim.Capa;
        if (!Capa) return null;
        const dur = hasta - desde;
        return (
          <Sequence key={e.id} from={desde} durationInFrames={dur} name={`${e.id} · ${e.animacion}`}>
            <Capa dur={dur} escena={e} plano={(lf) => anim.plano(lf, dur)} />
          </Sequence>
        );
      })}
      {tramos.flatMap(({ e, desde, hasta, anim }) =>
        (anim.sonidos?.(hasta - desde) ?? []).map((so, i) => {
          const src = (guion.config.efectos as Record<string, string>)[so.efecto];
          if (!src) return null;
          return (
            <Sequence key={`${e.id}-s${i}`} from={desde + so.f} durationInFrames={60} layout="none" name={`${e.id} · ${so.efecto}`}>
              <Audio src={staticFile(src)} volume={so.volumen} />
            </Sequence>
          );
        }))}
      {plano.destello ? <AbsoluteFill style={{ backgroundColor: plano.colorDestello ?? "#FFFFFF", opacity: plano.destello, mixBlendMode: "screen" }} /> : null}
      {plano.negro ? <AbsoluteFill style={{ backgroundColor: "#000000", opacity: plano.negro }} /> : null}
    </AbsoluteFill>
  );
};
