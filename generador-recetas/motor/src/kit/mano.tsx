// Manos vistas desde arriba (palma hacia abajo), piel clara, uñas largas verde lima y manga de punto beige.
// El origen (x, y) es el centro de la palma; con rot = 0 los dedos apuntan hacia arriba y la manga baja hacia abajo.
import React from "react";
import { C, clamp, lerp } from "./util";

export type ManoProps = {
  x: number; y: number; rot?: number; s?: number;
  /** "der" (por defecto) o "izq" (espejo) */
  lado?: "der" | "izq";
  /** cierre de los dedos 0 (abiertos) .. 1 (puño / agarra) */
  cierra?: number;
  /** cierre solo del índice (para señalar: cierra=0.9, indice=0) */
  indice?: number;
  /** pulgar hacia dentro 0..1 (pinza con el índice) */
  pulgar?: number;
  /** separa los dedos 0..1 */
  abre?: number;
  manga?: boolean;
  sombra?: boolean;
};

const DEDOS = [
  { x: -40, L: 92, w: 27, a: -9 },
  { x: -13, L: 103, w: 28, a: -2 },
  { x: 13, L: 96, w: 26.5, a: 5 },
  { x: 37, L: 76, w: 23, a: 13 },
];

const Una: React.FC<{ w: number; sombra?: boolean }> = ({ w, sombra }) => {
  // uña almendrada larga que sobresale de la punta (y=0 es la punta del dedo)
  const a = w * 0.38, L = 34;
  const d = `M${-a} ${10} C${-a} ${-8} ${-a * 0.7} ${-L + 12} 0 ${-L + 2} C${a * 0.7} ${-L + 12} ${a} ${-8} ${a} ${10} C${a * 0.6} ${16} ${-a * 0.6} ${16} ${-a} ${10}Z`;
  if (sombra) return <path d={d} />;
  return (
    <g>
      <path d={d} fill={C.una} stroke={C.unaOscura} strokeWidth={1.5} />
      <path d={`M${-a * 0.35} ${4} C${-a * 0.4} ${-10} ${-a * 0.2} ${-L + 18} ${a * 0.05} ${-L + 10}`} fill="none" stroke={C.unaLuz} strokeWidth={3} strokeLinecap="round" opacity={0.85} />
    </g>
  );
};

const Dedo: React.FC<{ x: number; y: number; L: number; w: number; a: number; c: number; sombra?: boolean }> = ({ x, y, L, w, a, c, sombra }) => {
  const largo = L * (1 - 0.62 * clamp(c));
  const piel = sombra ? undefined : C.piel;
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <rect x={-w / 2} y={-largo} width={w} height={largo + 16} rx={w / 2} fill={piel} stroke={sombra ? undefined : C.pielSombra} strokeWidth={sombra ? 0 : 1.5} />
      {!sombra && <path d={`M${-w * 0.28} ${-largo * 0.45} q${w * 0.28} ${-4} ${w * 0.56} 0`} fill="none" stroke={C.pielSombra} strokeWidth={2} strokeLinecap="round" opacity={0.7} />}
      {!sombra && <rect x={-w * 0.32} y={-largo + 4} width={w * 0.2} height={largo * 0.7} rx={3} fill={C.pielLuz} opacity={0.6} />}
      <g transform={`translate(0 ${-largo + 6})`}><Una w={w} sombra={sombra} /></g>
    </g>
  );
};

const ManoForma: React.FC<Omit<ManoProps, "x" | "y" | "rot" | "s" | "lado">> = ({ cierra = 0, indice, pulgar = 0, abre = 0, manga = true, sombra }) => {
  const piel = sombra ? undefined : C.piel;
  const borde = sombra ? undefined : C.pielSombra;
  const ta = lerp(-48, -14, clamp(pulgar)); // ángulo del pulgar
  return (
    <g>
      {manga && (
        <g>
          <path d="M-62 70 L-78 900 L82 900 L64 70 Z" fill={sombra ? undefined : C.manga} />
          {!sombra && Array.from({ length: 9 }, (_, i) => <line key={i} x1={-50 + i * 13} y1={150} x2={-62 + i * 16} y2={900} stroke={C.mangaPunto} strokeWidth={3} />)}
          <rect x={-66} y={58} width={132} height={70} rx={18} fill={sombra ? undefined : C.mangaPuno} />
          {!sombra && Array.from({ length: 11 }, (_, i) => <line key={i} x1={-56 + i * 11.2} y1={64} x2={-56 + i * 11.2} y2={122} stroke={C.mangaPunto} strokeWidth={3} strokeLinecap="round" />)}
        </g>
      )}
      {/* pulgar (debajo de la palma) */}
      <g transform={`translate(-46 22) rotate(${ta})`}>
        <rect x={-15} y={-74} width={30} height={92} rx={15} fill={piel} stroke={borde} strokeWidth={sombra ? 0 : 1.5} />
        <g transform="translate(0 -66) scale(1.05)"><Una w={29} sombra={sombra} /></g>
      </g>
      {/* dedos */}
      {DEDOS.map((d, i) => (
        <Dedo key={i} x={d.x * (1 + abre * 0.15)} y={-48} L={d.L} w={d.w} a={d.a * (1 + abre * 1.6)} c={i === 0 && indice !== undefined ? indice : cierra} sombra={sombra} />
      ))}
      {/* palma */}
      <path d="M-58 -62 C-62 -20 -60 40 -50 78 L50 78 C60 40 62 -20 56 -62 C30 -74 -30 -74 -58 -62 Z" fill={piel} stroke={borde} strokeWidth={sombra ? 0 : 1.5} />
      {!sombra && (
        <g>
          <path d="M-44 -52 q12 -5 22 0 M-18 -56 q12 -5 24 0 M10 -54 q12 -5 22 0" fill="none" stroke={C.pielSombra} strokeWidth={2.5} strokeLinecap="round" opacity={0.7} />
          <path d="M-30 -10 C-20 20 -24 50 -30 70" fill="none" stroke={C.pielLuz} strokeWidth={10} strokeLinecap="round" opacity={0.5} />
          <path d="M8 -30 L10 40 M24 -30 L26 36" stroke={C.pielSombra} strokeWidth={2} opacity={0.35} />
        </g>
      )}
    </g>
  );
};

/** Mano con sombra. Ej.: <Mano x={700} y={1300} rot={-25} cierra={0.6} /> */
export const Mano: React.FC<ManoProps> = ({ x, y, rot = 0, s = 1, lado = "der", sombra = true, ...resto }) => {
  const esp = lado === "izq" ? -1 : 1;
  const tr = `translate(${x} ${y}) rotate(${rot}) scale(${1.5 * s * esp} ${1.5 * s})`;
  return (
    <g>
      {sombra && <g transform={`translate(18 30) ${tr}`} fill="#2b2f3a" opacity={0.2} filter="url(#sbs)"><ManoForma {...resto} sombra /></g>}
      <g transform={tr}><ManoForma {...resto} /></g>
    </g>
  );
};

/** punta del índice en coordenadas del mundo (para que un dedo toque algo exacto) */
export const puntaIndice = (m: { x: number; y: number; rot?: number; s?: number; lado?: "der" | "izq" }): [number, number] => {
  const esp = m.lado === "izq" ? -1 : 1, s = 1.5 * (m.s ?? 1), r = ((m.rot ?? 0) * Math.PI) / 180;
  const lx = -40 * esp * s, ly = (-48 - 92 - 30) * s;
  return [m.x + lx * Math.cos(r) - ly * Math.sin(r), m.y + lx * Math.sin(r) + ly * Math.cos(r)];
};
