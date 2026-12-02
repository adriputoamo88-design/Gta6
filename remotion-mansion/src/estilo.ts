import { useVideoConfig } from "remotion";
import guion from "../data/guion.json";

export type Colores = { fondo: string; principal: string; acento: string; texto: string };
export const COLORES: Colores = guion.config.colores;

// Colores de los materiales (estilo 2D plano, armonizados con la paleta)
export const MAT = {
  tinta: "#0B1322",
  piedra: ["#8E97A8", "#6B7385"],
  roble: ["#5E3D27", "#45301F"],
  tablones: ["#EBD3A0", "#C9AE78"],
  cristal: ["#9FDDF7", "#5E3D27"],
  trampilla: ["#9A6539", "#74492A"],
  pizarra: ["#4A5068", "#363B52"],
  caja: ["#B58C61", "#93704C"],
  puerta: ["#7A4A2A", "#5A361E"],
  seto: ["#3FA055", "#2E7E42"],
  camino: ["#D9C08F", "#B9A070"],
  losa: ["#B0B6C4", "#8D94A6"],
  valla: ["#7E5430", "#5E3D23"],
  farol: ["#FFD27A", "#3B4257"],
  hierba: ["#57B36A", "#3F8F52"],
  tierra: ["#22334A", "#1A283B"],
} as const;

export const FUENTE = "Titular";

/** Disposición: escenario cuadrado de 1080 y zona de texto. En vertical el texto va encima; en horizontal, a la izquierda. */
export const useLayout = () => {
  const { width, height } = useVideoConfig();
  const vertical = height > width;
  return vertical
    ? { vertical, escenario: { x: 0, y: 470, lado: 1080 }, texto: { x: 540, y: 330, ancho: 960, tam: 92 } }
    : { vertical, escenario: { x: 800, y: 0, lado: 1080 }, texto: { x: 420, y: 540, ancho: 720, tam: 84 } };
};
