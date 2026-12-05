import React from "react";
import { Composition, staticFile } from "remotion";
import { loadFont } from "@remotion/fonts";
import guion from "../data/guion.json";
import timing from "../public/timing/guion.json";
import { Video } from "./Video";
import { FUENTE } from "./estilo";

loadFont({ family: FUENTE, url: staticFile(guion.config.fuente), weight: "900" });

const FPS = 30;
const DURACION = Math.ceil(timing.duracion * FPS);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Horizontal" component={Video} durationInFrames={DURACION} fps={FPS} width={1920} height={1080} />
    <Composition id="Vertical" component={Video} durationInFrames={DURACION} fps={FPS} width={1080} height={1920} />
  </>
);
