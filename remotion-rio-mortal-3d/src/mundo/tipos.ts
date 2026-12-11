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

export type EstadoPico = {
  pos: V3;
  /** Hacia dónde mira (radianes; 0 → mira a +z). */
  giro: number;
  pose: Pose;
  /** Objeto en la mano derecha («bloque» = un bloque de tablones para la casa nueva). */
  mano?: NombreObjeto | "bloque" | null;
  /** Lámpara del casco encendida. */
  lampara?: boolean;
  calla?: boolean;
  /** Tamaño (1 por defecto). */
  escala?: number;
  /** Cara (normal por defecto). */
  cara?: Cara;
  /** 0..1: recibe un golpe (se tiñe de rojo). */
  dano?: number;
  /** 0..1: tumbado boca arriba (en la cama). Gira desde los pies hacia atrás. */
  tumbado?: number;
  /** 0..1: levanta el escudo con la mano izquierda (0 = no lo lleva). */
  escudo?: number;
  /** 0..1: mojado (más oscuro y brillante, sin sombra en el suelo). */
  mojado?: number;
};
/** El ahogado: un zombi cubierto de algas que vive en el fondo del río (o, con zombi = 1, un zombi normal). */
export type EstadoAhogado = {
  pos: V3;
  /** Hacia dónde mira (radianes; 0 → mira a +z). */
  giro: number;
  pose: Pose;
  /** Inclinación de todo el cuerpo hacia delante (nadar, subir del fondo). */
  inclina?: number;
  /** Brillo de los ojos (1 por defecto). */
  ojos?: number;
  /** Lleva un tridente en la mano derecha. */
  tridente?: boolean;
  /** 0..1: arde con la luz del sol. */
  fuego?: number;
  /** 0..1: visible (0 = no está). */
  aparece?: number;
  /** 0..1: sombra oscura en el agua, sin detalles (los ojos se ven). */
  silueta?: number;
  /** 0..1: de zombi (1) a ahogado (0): la piel y la ropa cambian de color. */
  zombi?: number;
  /** 0..1: tiembla (se está convirtiendo). */
  tiembla?: number;
  /** 0..1: boca abierta (gruñe). */
  boca?: number;
  escala?: number;
  /** 0..1: recibe un golpe (se tiñe de rojo). */
  dano?: number;
};
/** Un tridente suelto (volando o clavado). La punta va hacia delante (+z local). */
export type EstadoTridente = { pos: V3; giro: number; cabeceo: number; giroPropio?: number; brillo?: number };

/** Un objeto suelto en el mundo (flota, gira y brilla). */
export type EstadoObjeto = { nombre: NombreObjeto; pos: V3; giro: number; escala?: number; brillo?: number; aparece?: number };

export type TipoParticula = "fragmentos" | "humo" | "destellos" | "llamas" | "ceniza" | "golpe" | "zeta" | "polvo" | "puf" | "burbujas" | "chapoteo" | "gotas" | "motas" | "chispas";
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
  ahogados?: EstadoAhogado[];
  tridentes?: EstadoTridente[];
  particulas?: Emisor[];
  /** Hora del día: 0 = medianoche, 0,25 = amanecer, 0,5 = mediodía, 0,75 = atardecer. Mueve el sol, la luna y el color del cielo. */
  hora?: number;
  /** Dirección de la luna (si no, la opuesta al sol). */
  luna?: V3;
  /** Luz ambiente (lineal); si no, sale de la hora. */
  ambiente?: [number, number, number];
  luces?: Luz[];
  /** Niebla [cerca, lejos]. */
  niebla?: [number, number];
  /** Progreso del puente (ver PUENTE en mapa.ts): 0 = no hay puente, 20 = terminado. */
  obra?: number;
  /** 0..1: plano bajo el agua (rayos de luz, viñeta azul y ondulación). */
  submarino?: number;
  /** Tamaño de la luna (1 por defecto). */
  lunaTam?: number;
  /** Objetos sueltos que flotan y giran (lo que sueltan los mobs). */
  objetos?: EstadoObjeto[];
  /** Puerta de la casa: 0 = abierta, 1 = cerrada. */
  puerta?: number;
  /** 0..1: fundido a negro / destello de color. */
  negro?: number;
  destello?: number;
  colorDestello?: string;
  /** 0..1: viñeta de peligro (los ahogados están cerca). */
  peligro?: number;
};
