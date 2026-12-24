// Tiempos del episodio actual (src/ep.ts lo escribe el servidor). Todo se mide en SEGUNDOS ABSOLUTOS del video.
import { G, T } from "../ep";

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL: number = T.total;
export const FIN = TOTAL / FPS;

export type Linea = { id: string; tipo?: string; txt: string; tts?: string; nosub?: boolean };
export type Escena = { id: string; titulo?: string; auto?: boolean; accion?: string; imagen?: string; lineas: Linea[];
  /** escenas de BENEFICIO (las dibuja el motor, kit/cuerpo.tsx) */
  organo?: string; nutriente?: string; efecto?: string; alimento?: string };
export type Ingrediente = { nombre: string; tipo: string; color?: string };
export type Guion = {
  titulo: string; plato?: string; colorPlato?: string; nicho?: string; ingredientes?: Ingrediente[];
  cocina?: string; variante?: string; dato?: string; escenas: Escena[];
};
export const GUION = G as unknown as Guion;
export const ESC = T.escenas as { id: string; s: number; e: number }[];
type Voz = { s: number; e: number };
const VOZ = T.voz as Record<string, Voz>;
const PAL = (((T as unknown) as { pal?: Record<string, [number, number][]> }).pal ?? {});
export const LINEAS: (Linea & Voz & { escena: string })[] = GUION.escenas.flatMap((e) =>
  e.lineas.filter((l) => VOZ[l.id]).map((l) => ({ ...l, ...VOZ[l.id], escena: e.id })));

/** frase de voz por id ("s03b") → {s, e} en segundos absolutos */
export const V = (id: string): Voz => {
  if (!VOZ[id]) throw new Error(`No existe la frase ${id}`);
  return VOZ[id];
};
/** escena por id ("s03") → {s, e} */
export const esc = (id: string) => {
  const e = ESC.find((x) => x.id === id);
  if (!e) throw new Error(`No existe la escena ${id}`);
  return e;
};
/** momento dentro de una frase: en(id, 0.5) = a mitad de la frase */
export const en = (id: string, u: number) => { const v = V(id); return v.s + (v.e - v.s) * u; };
/** primera línea de un tipo (gancho, dato, ingredientes, paso, cierre) */
export const tipo = (t: string) => LINEAS.find((l) => l.tipo === t);
export const tipos = (t: string) => LINEAS.filter((l) => l.tipo === t);
/** tiempos de cada palabra hablada de una línea (si Whisper los midió) */
export const palabras = (id: string): [number, number][] => PAL[id] ?? [];

/** ¿habla el narrador en el segundo t? */
export const habla = (t: number) => LINEAS.some((v) => t >= v.s - 0.05 && t < v.e + 0.1);

