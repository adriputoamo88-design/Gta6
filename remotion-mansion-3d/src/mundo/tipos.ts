import type { NombreTipo } from "./bloques";

export type V3 = [number, number, number];

/** Ángulos en radianes. brazo: [adelante/atrás, abrir hacia el lado]. */
export type Pose = {
  brazoI?: [number, number];
  brazoD?: [number, number];
  piernaI?: number;
  piernaD?: number;
  /** [inclinar arriba/abajo, girar a los lados] */
  cabeza?: [number, number];
  salto?: number;
  inclina?: number;
};

export type EstadoBrote = {
  pos: V3;
  /** Hacia dónde mira (radianes; 0 → mira a +z, hacia la cámara de la fachada). */
  giro: number;
  pose: Pose;
  farol?: boolean;
  pulgar?: boolean;
  /** Fuerza la boca cerrada (por ejemplo, al pedir silencio). */
  calla?: boolean;
};

/** Lo que se ve en un fotograma: cámara, interfaz de juego y personaje. */
export type Plano = {
  pos: V3;
  mira: V3;
  /** Campo de visión vertical en la composición horizontal. */
  fov?: number;
  /** Cámara en primera persona (se ve la mano y la interfaz). */
  primera?: boolean;
  /** En vertical, cuánto se aleja la cámara de tercera persona para que quepa todo (por defecto 1,6). */
  kV?: number;
  temblor?: number;
  hud?: { slot: number; items: NombreTipo[] };
  brazo?: { item: NombreTipo | null; golpe: number; bob?: number };
  /** Bloque al que apunta la mira (se dibuja el contorno de selección). */
  apunta?: V3;
  brote?: EstadoBrote;
  /** Fotogramas desde que empiezan a aparecer las casas vecinas (o undefined si no se ven). */
  vecinas?: number;
  /** 0..1: fundido a negro. */
  negro?: number;
};
