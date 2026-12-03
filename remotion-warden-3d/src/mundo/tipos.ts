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
  /** Lleva puesta la armadura. */
  armadura?: boolean;
  /** Lámpara del casco encendida. */
  lampara?: boolean;
  /** 0..1: se quema (se tiñe de naranja y se deshace). */
  quema?: number;
  /** 0..1: aparece (reaparecer). */
  aparece?: number;
  calla?: boolean;
  /** Tamaño (1 por defecto). */
  escala?: number;
  /** Cara de susto (ojos muy abiertos, boca en «O»). */
  susto?: boolean;
  /** Ángulo de caída hacia atrás (radianes) al recibir el golpe. */
  tumba?: number;
};

/** Pose del Warden. brazo: [adelante/atrás, abrir hacia el lado]. */
export type PoseWarden = {
  brazoI?: [number, number];
  brazoD?: [number, number];
  piernaI?: number;
  piernaD?: number;
  /** [inclinar arriba/abajo, girar a los lados] */
  cabeza?: [number, number];
  inclina?: number;
  salto?: number;
};
export type EstadoWarden = {
  pos: V3;
  giro: number;
  pose: PoseWarden;
  /** 0..1: sale del suelo (0 = enterrado). */
  sale?: number;
  /** 0..1: ruge (boca abierta y cabeza hacia atrás). */
  ruge?: number;
  /** 0..1: percibe una vibración (los tentáculos de la cabeza se iluminan). */
  siente?: number;
  /** Fotograma del latido (las almas del pecho laten). */
  latido?: number;
};

/** Ondas de sonido: anillos en el suelo que se abren (ruido) o anillos que suben (chillido). */
export type Onda = { tipo: "suelo" | "chillido"; pos: V3; edad: number; color?: string; n?: number; alcance?: number; vida?: number };

/** Objeto suelto en el mundo (vóxeles). */
export type ObjetoMundo = { obj: NombreObjeto; pos: V3; rot: V3; escala: number; quema?: number; brillo?: number; /** 0..1: cuánto conserva su color propio bajo luz de color (p. ej. junto a la lava). */ neutro?: number };

export type TipoParticula = "fragmentos" | "chispas" | "humo" | "vapor" | "destellos" | "gotas" | "salpicadura";
/** Emisor de partículas: la posición de cada partícula se calcula a partir de la edad (fotogramas). */
export type Emisor = { tipo: TipoParticula; pos: V3; edad: number; n?: number; color?: string; semilla?: number; fuerza?: number; radio?: number };

/** Lo que se ve en un fotograma. */
export type Plano = {
  pos: V3;
  mira: V3;
  /** Punto al que mira la cámara en la composición vertical (si no, el mismo que en horizontal). */
  miraV?: V3;
  /** Campo de visión vertical en la composición horizontal. */
  fov?: number;
  /** Cámara en primera persona (se ve la mano y la interfaz). */
  primera?: boolean;
  /** En vertical, cuánto se aleja la cámara de tercera persona para que quepa todo (por defecto 1,6). */
  kV?: number;
  /** Campo de visión en la composición vertical (si no, se calcula solo). */
  fovV?: number;
  temblor?: number;
  /** Inclinación lateral de la cámara (radianes). */
  alabeo?: number;
  hud?: { slot: number; items: ({ obj: NombreObjeto; n?: number } | null)[]; corazones?: number };
  brazo?: { item: NombreObjeto | null; golpe: number; bob?: number };
  /** Bloque al que apunta la mira (contorno de selección) y grieta 0..1 sobre él. */
  apunta?: V3;
  grieta?: { en: V3; p: number };
  pico?: EstadoPico;
  warden?: EstadoWarden;
  ondas?: Onda[];
  /** Bloques que se iluminan (sensores y chilladores activados): clave del bloque → 0..1. */
  activos?: Record<string, number>;
  /** 0..1: efecto de oscuridad (la pantalla se oscurece y late). */
  oscuridad?: number;
  objetos?: ObjetoMundo[];
  particulas?: Emisor[];
  /** Progreso de los bloques dinámicos (grupos del mapa). */
  progreso?: Record<string, number>;
  /** Luz ambiente (lineal) y luces extra de la escena. */
  ambiente?: [number, number, number];
  luces?: Luz[];
  /** Color de fondo y niebla [cerca, lejos]. */
  fondo?: string;
  niebla?: [number, number];
  /** 0..1: fundido a negro / destello blanco. */
  negro?: number;
  destello?: number;
};
