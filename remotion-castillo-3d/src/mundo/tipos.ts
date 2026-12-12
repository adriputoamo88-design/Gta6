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

/** Cara de Pico. */
export type Cara = "normal" | "susto" | "cansado" | "dormido" | "bostezo" | "contento";

/** Bloque que Pico lleva en la mano (para construir). */
export type BloqueMano = "tierra" | "tablones" | "piedra" | "ladrillo" | "antorcha" | "cama" | "boton";

export type EstadoPico = {
  pos: V3;
  /** Hacia dónde mira (radianes; 0 → mira a +z). */
  giro: number;
  pose: Pose;
  /** Objeto en la mano derecha («bloque» = el bloque de `bloqueMano`). */
  mano?: NombreObjeto | "bloque" | null;
  /** Qué bloque lleva cuando mano = «bloque» (tablones por defecto). */
  bloqueMano?: BloqueMano;
  /** Lámpara del casco encendida. */
  lampara?: boolean;
  calla?: boolean;
  /** Tamaño (1 por defecto). */
  escala?: number;
  cara?: Cara;
  /** 0..1: recibe un golpe (se tiñe de rojo). */
  dano?: number;
  /** 0..1: tumbado boca arriba (en la cama). Gira desde los pies hacia atrás. */
  tumbado?: number;
  escudo?: number;
  mojado?: number;
  encanto?: number;
};

/** El zombi (el modelo del ahogado de vídeos anteriores con zombi = 1). */
export type EstadoZombi = {
  pos: V3;
  giro: number;
  pose: Pose;
  inclina?: number;
  ojos?: number;
  tridente?: boolean;
  fuego?: number;
  aparece?: number;
  silueta?: number;
  /** 0..1: de zombi (1) a ahogado (0). Aquí siempre 1. */
  zombi?: number;
  tiembla?: number;
  boca?: number;
  escala?: number;
  dano?: number;
};
export type EstadoAhogado = EstadoZombi;
export type EstadoTridente = { pos: V3; giro: number; cabeceo: number; giroPropio?: number; brillo?: number };

export type PoseEnder = {
  brazoI?: [number, number];
  brazoD?: [number, number];
  piernaI?: number;
  piernaD?: number;
  cabeza?: [number, number];
  inclina?: number;
  salto?: number;
};
export type EstadoEnder = {
  pos: V3;
  giro: number;
  pose: PoseEnder;
  ira?: number;
  tiembla?: number;
  /** 0..1: se teletransporta (0 = no está). */
  aparece?: number;
  dano?: number;
  ojos?: number;
  /** Bloque que lleva en brazos (tierra o hierba con tierra). */
  bloque?: "tierra" | "hierba" | null;
};

export type EstadoPhantom = {
  pos: V3;
  giro: number;
  cabeceo?: number;
  alabeo?: number;
  aleteo: number;
  fuerzaAleteo?: number;
  ojos?: number;
  fuego?: number;
  aparece?: number;
  escala?: number;
  dano?: number;
  silueta?: number;
};

/** El creeper: cuatro patas cortas y cuerpo alto. Al encenderse se hincha y parpadea en blanco. */
export type EstadoCreeper = {
  pos: V3;
  giro: number;
  /** Fase de los pasos (avanza al andar). */
  paso?: number;
  /** 0..1: cuánto anda (amplitud de las patas). */
  anda?: number;
  /** 0..1: se hincha antes de explotar. */
  hincha?: number;
  /** 0..1: visible. */
  aparece?: number;
  escala?: number;
};

/** La araña: ocho patas, ojos rojos. Puede trepar por una pared (cabeceo = −π/2: sube en vertical). */
export type EstadoArana = {
  pos: V3;
  /** Rumbo (radianes; 0 → mira a +z). */
  giro: number;
  /** Cabeceo: 0 = en el suelo, −π/2 = en una pared, subiendo. */
  cabeceo?: number;
  /** Fase de las patas. */
  paso?: number;
  /** 0..1: amplitud del movimiento de las patas. */
  anda?: number;
  /** 0..1: forcejea (las patas se agitan, atascada). */
  forcejea?: number;
  aparece?: number;
  escala?: number;
  ojos?: number;
};

/** Un objeto suelto en el mundo (flota, gira y brilla). */
export type EstadoObjeto = { nombre: NombreObjeto; pos: V3; giro: number; escala?: number; brillo?: number; aparece?: number };

export type TipoParticula = "fragmentos" | "humo" | "destellos" | "llamas" | "ceniza" | "golpe" | "polvo" | "puf" | "motas" | "chispas" | "cae" | "runas" | "lluvia" | "explosion" | "zeta" | "confeti";
/** Emisor de partículas: la posición de cada partícula se calcula a partir de la edad (fotogramas). */
export type Emisor = { tipo: TipoParticula; pos: V3; edad: number; n?: number; color?: string; semilla?: number; fuerza?: number; radio?: number; alto?: number };

/** Lo que se ve en un fotograma. */
export type Plano = {
  pos: V3;
  mira: V3;
  /** Punto al que mira la cámara en la composición vertical (si no, el mismo que en horizontal). */
  miraV?: V3;
  fov?: number;
  /** En vertical, cuánto se aleja la cámara para que quepa todo (por defecto 1,6). */
  kV?: number;
  fovV?: number;
  temblor?: number;
  alabeo?: number;
  pico?: EstadoPico;
  zombis?: EstadoZombi[];
  ender?: EstadoEnder;
  phantoms?: EstadoPhantom[];
  creepers?: EstadoCreeper[];
  aranas?: EstadoArana[];
  particulas?: Emisor[];
  /** Hora del día: 0 = medianoche, 0,25 = amanecer, 0,5 = mediodía, 0,75 = atardecer. */
  hora?: number;
  luna?: V3;
  /** Luz ambiente al aire libre (lineal); si no, sale de la hora. */
  ambiente?: [number, number, number];
  /** Luz ambiente de la cueva (los bloques y personajes de debajo del suelo). Por defecto, casi negra. */
  ambCueva?: [number, number, number];
  luces?: Luz[];
  niebla?: [number, number];
  /** Fondo liso (sin cielo). */
  fondo?: string;
  /** Etapa de la obra (ver mapa.ts): qué bloques existen. */
  etapa: number;
  /** 0..1: progreso de la etapa actual (los bloques de esta etapa aparecen, y los que acaban en ella se van, en su orden). Sin obra, la etapa está terminada. */
  obra?: number;
  /** Etiquetas activas (variantes de bloques: la puerta de hierro abierta…). */
  tags?: string[];
  /** Corte de maqueta: no se dibujan los bloques con z mayor que este valor (se ve el interior de la casa y el subsuelo). */
  corte?: number;
  /** Corte de lado: no se dibujan los bloques con x mayor que este valor (perfil de la muralla). */
  corteX?: number;
  /** Zona de cueva [x0, y0, z0, x1, y1, z1] (bloques, inclusive): ahí solo hay la luz de la cueva y la de las antorchas. */
  zonaCueva?: [number, number, number, number, number, number];
  /** Bloques quitados a mano (claves "x,y,z"). */
  quitados?: string[];
  /** Bloques que se están rompiendo: grieta de 0 a 1. */
  grietas?: { en: V3; k: number }[];
  /** Bloques que arden (llamas encima) y cuánto se han quemado (0..1: se oscurecen). */
  arden?: { en: V3; k: number }[];
  /** Un rayo cae en este punto (k: 1 → 0). */
  rayo?: { en: V3; k: number };
  /** Lluvia (0..1). */
  lluvia?: number;
  objetos?: EstadoObjeto[];
  negro?: number;
  destello?: number;
  colorDestello?: string;
  /** 0..1: viñeta roja de peligro. */
  peligro?: number;
  lunaTam?: number;
};
