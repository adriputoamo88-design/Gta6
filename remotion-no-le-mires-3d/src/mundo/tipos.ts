import type { NombreObjeto } from "./objetos";
import type { Luz } from "./mapa";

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
  /** 0..1: agachado (el torso se inclina desde la cadera y el cuerpo baja). */
  agacha?: number;
};

export type EstadoPico = {
  pos: V3;
  /** Hacia dónde mira (radianes; 0 → mira a +z). */
  giro: number;
  pose: Pose;
  /** Objeto en la mano derecha. */
  mano?: NombreObjeto | null;
  /** Lámpara del casco encendida. */
  lampara?: boolean;
  calla?: boolean;
  /** Tamaño (1 por defecto). */
  escala?: number;
  /** Cara de susto (ojos muy abiertos, boca en «O»). */
  susto?: boolean;
  /** Calabaza tallada en la cabeza: 0 = no la lleva; 0..1 = cae desde arriba; 1 = puesta. */
  calabaza?: number;
};

/** Pose del enderman. brazo: [adelante/atrás, abrir hacia el lado]. */
export type PoseEnder = {
  brazoI?: [number, number];
  brazoD?: [number, number];
  piernaI?: number;
  piernaD?: number;
  /** [inclinar arriba/abajo, girar a los lados] */
  cabeza?: [number, number];
  inclina?: number;
  salto?: number;
};
export type EstadoEnder = {
  pos: V3;
  giro: number;
  pose: PoseEnder;
  /** 0..1: enfadado (la cabeza se abre: boca abierta). */
  ira?: number;
  /** 0..1: tiembla. */
  tiembla?: number;
  /** 0..1: se teletransporta (0 = no está; al aparecer y desaparecer se estira y brilla). */
  aparece?: number;
  /** 0..1: recibe daño (se tiñe de rojo). */
  dano?: number;
  /** Brillo de los ojos (1 por defecto). */
  ojos?: number;
};

export type TipoParticula = "fragmentos" | "humo" | "destellos" | "gotas" | "portal" | "estallido" | "chapuzon";
/** Emisor de partículas: la posición de cada partícula se calcula a partir de la edad (fotogramas). */
export type Emisor = { tipo: TipoParticula; pos: V3; edad: number; n?: number; color?: string; semilla?: number; fuerza?: number; radio?: number; alto?: number };

/** Lo que se ve en un fotograma. */
export type Plano = {
  pos: V3;
  mira: V3;
  /** Punto al que mira la cámara en la composición vertical (si no, el mismo que en horizontal). */
  miraV?: V3;
  /** Campo de visión vertical en la composición horizontal. */
  fov?: number;
  /** En vertical, cuánto se aleja la cámara para que quepa todo (por defecto 1,6). */
  kV?: number;
  /** Campo de visión en la composición vertical (si no, se calcula solo). */
  fovV?: number;
  temblor?: number;
  /** Inclinación lateral de la cámara (radianes). */
  alabeo?: number;
  pico?: EstadoPico;
  ender?: EstadoEnder;
  particulas?: Emisor[];
  /** Luz ambiente (lineal) y luces extra de la escena. */
  ambiente?: [number, number, number];
  luces?: Luz[];
  /** Color de fondo y niebla [cerca, lejos]. */
  fondo?: string;
  niebla?: [number, number];
  /** 0..1: fundido a negro / destello de color. */
  negro?: number;
  destello?: number;
  colorDestello?: string;
  /** 0..1: viñeta morada de peligro (la mirada del enderman). */
  peligro?: number;
  /** Cielo: 0 = atardecer (sol bajo, cielo naranja y morado) … 1 = noche (luna y estrellas). Por defecto, noche. */
  cielo?: number;
  /** Progreso de los bloques dinámicos (grupos del mapa): «alero» y «ultimo». */
  progreso?: Record<string, number>;
};
