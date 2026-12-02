import { useVideoConfig } from "remotion";
import guion from "../data/guion.json";

export type Colores = { fondo: string; principal: string; acento: string; texto: string };
export const COLORES: Colores = guion.config.colores;
export const TINTA = "#0B1322";
export const FUENTE = "Titular";

/** Zona de titulares: arriba y centrada, lejos de los bordes y de los botones de Shorts, Reels y TikTok. */
export const useLayout = () => {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  return vertical
    ? { vertical, w: width, h: height, texto: { x: 540, y: 370, ancho: 960, tam: 92 }, barra: { y: 1440, celda: 84 } }
    : { vertical, w: width, h: height, texto: { x: 960, y: 190, ancho: 1500, tam: 86 }, barra: { y: 930, celda: 68 } };
};
