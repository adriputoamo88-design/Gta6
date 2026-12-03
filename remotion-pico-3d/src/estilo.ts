import { useVideoConfig } from "remotion";
import guion from "../data/guion.json";

export type Colores = { fondo: string; principal: string; acento: string; texto: string };
export const COLORES: Colores = guion.config.colores;
export const TINTA = "#0A0E1A";
export const FUENTE = "Titular";

/** Zonas seguras: titulares arriba y centrados, lejos de los bordes y de los botones de Shorts, Reels y TikTok. */
export const useLayout = () => {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  return vertical
    ? { vertical, w: width, h: height, margen: 90, texto: { x: 540, y: 380, ancho: 940, tam: 96 }, barra: { y: 1430, celda: 84 }, boton: 1300 }
    : { vertical, w: width, h: height, margen: 140, texto: { x: 960, y: 175, ancho: 1500, tam: 88 }, barra: { y: 935, celda: 70 }, boton: 820 };
};
