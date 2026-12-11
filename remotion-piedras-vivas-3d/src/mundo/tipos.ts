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
  /** Objeto en la mano derecha («bloque» = un bloque de tablones). */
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
  /** 0..1: el objeto de la mano brilla con un encantamiento (reflejo violeta). */
  encanto?: number;
};
/** La lepisma: un bicho pequeño que se esconde dentro de los bloques de piedra. */
export type EstadoLepisma = {
  pos: V3;
  /** Hacia dónde mira (radianes; 0 → mira a +z). */
  giro: number;
  /** 0..1: corre (el cuerpo se ondula deprisa y las patas se mueven). */
  corre?: number;
  /** Desfase de la ondulación (para que no se muevan todas igual). */
  fase?: number;
  /** Levanta la cabeza (sisea). */
  alza?: number;
  /** Altura sobre el suelo (salta, cae de la pared). */
  salto?: number;
  /** Giro sobre su eje (al recibir un golpe da una vuelta). */
  vuelco?: number;
  /** 0..1: recibe un golpe (se tiñe de rojo). */
  dano?: number;
  /** 0..1: visible (0 = no está). */
  aparece?: number;
  /** 0..1: los ojos brillan en violeta. */
  ojos?: number;
  escala?: number;
};
/** Un objeto suelto en el mundo (flota, gira y brilla). */
export type EstadoObjeto = { nombre: NombreObjeto; pos: V3; giro: number; escala?: number; brillo?: number; aparece?: number };

export type TipoParticula = "fragmentos" | "humo" | "destellos" | "llamas" | "ceniza" | "golpe" | "polvo" | "puf" | "motas" | "chispas" | "cae" | "runas";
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
  lepismas?: EstadoLepisma[];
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
  /** Bajo tierra: color del fondo y de la niebla (no se ve el cielo). */
  fondo?: string;
  /** Bloques rotos (claves "x,y,z" de mapa.ts): no se dibujan. */
  quitados?: string[];
  /** Bloques que se están picando: grieta de 0 a 1. */
  grietas?: { en: V3; k: number }[];
  /** Los bloques infestados «despiertan»: brillan en violeta los que están a menos de `radio` del origen. */
  aviso?: { origen: V3; radio: number; k: number };
  /** Los bloques infestados tiemblan (0..1). */
  tiemblan?: number;
  /** Tamaño de la luna (1 por defecto). */
  lunaTam?: number;
  /** Objetos sueltos que flotan y giran (lo que sueltan los mobs). */
  objetos?: EstadoObjeto[];
  /** 0..1: fundido a negro / destello de color. */
  negro?: number;
  destello?: number;
  colorDestello?: string;
  /** 0..1: viñeta de peligro (las lepismas están cerca). */
  peligro?: number;
};
