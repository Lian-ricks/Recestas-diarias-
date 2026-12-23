// Manos del DR. Salud vistas desde arriba (palma hacia abajo): plastilina, sin uñas, manga de bata blanca con puño lima.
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

// Manos de plastilina del DR. Salud: dedos gorditos y redondeados, sin uñas, y manga de bata blanca con puño verde lima.
const DEDOS = [
  { x: -40, L: 84, w: 33, a: -9 },
  { x: -12, L: 94, w: 34, a: -2 },
  { x: 15, L: 88, w: 33, a: 5 },
  { x: 40, L: 70, w: 29, a: 13 },
];
const PIEL = { base: "#F1B48C", sombra: "#D98F66", luz: "#FAD0AE" };
const BATA = { base: "#F6F3EC", sombra: "#D9D3C6", puno: "#C8EE3A", punoSombra: "#A2C92A" };

const Dedo: React.FC<{ x: number; y: number; L: number; w: number; a: number; c: number; sombra?: boolean }> = ({ x, y, L, w, a, c, sombra }) => {
  const largo = L * (1 - 0.62 * clamp(c));
  return (
    <g transform={`translate(${x} ${y}) rotate(${a})`}>
      <rect x={-w / 2} y={-largo} width={w} height={largo + 18} rx={w / 2} fill={sombra ? undefined : PIEL.base} stroke={sombra ? undefined : PIEL.sombra} strokeWidth={sombra ? 0 : 3} />
      {!sombra && <ellipse cx={-w * 0.16} cy={-largo + w * 0.45} rx={w * 0.17} ry={w * 0.32} fill={PIEL.luz} opacity={0.85} />}
      {!sombra && <path d={`M${-w * 0.25} ${-largo * 0.4} q${w * 0.25} ${5} ${w * 0.5} 0`} fill="none" stroke={PIEL.sombra} strokeWidth={2.5} strokeLinecap="round" opacity={0.55} />}
    </g>
  );
};

const ManoForma: React.FC<Omit<ManoProps, "x" | "y" | "rot" | "s" | "lado">> = ({ cierra = 0, indice, pulgar = 0, abre = 0, manga = true, sombra }) => {
  const piel = sombra ? undefined : PIEL.base;
  const borde = sombra ? undefined : PIEL.sombra;
  const sw = sombra ? 0 : 3;
  const ta = lerp(-48, -14, clamp(pulgar));
  return (
    <g>
      {manga && (
        <g>
          <path d="M-70 70 C-84 300 -92 600 -96 900 L98 900 C94 600 86 300 72 70 Z" fill={sombra ? undefined : BATA.base} stroke={sombra ? undefined : BATA.sombra} strokeWidth={sw + 1} />
          {!sombra && <path d="M-40 160 C-50 400 -54 650 -56 900" fill="none" stroke="#FFFFFF" strokeWidth={16} strokeLinecap="round" opacity={0.7} />}
          {!sombra && <path d="M40 180 C46 420 50 660 52 900" fill="none" stroke={BATA.sombra} strokeWidth={8} strokeLinecap="round" opacity={0.6} />}
          <rect x={-74} y={56} width={148} height={56} rx={26} fill={sombra ? undefined : BATA.puno} stroke={sombra ? undefined : BATA.punoSombra} strokeWidth={sw} />
        </g>
      )}
      <g transform={`translate(-50 22) rotate(${ta})`}>
        <rect x={-18} y={-72} width={36} height={92} rx={18} fill={piel} stroke={borde} strokeWidth={sw} />
        {!sombra && <ellipse cx={-6} cy={-54} rx={6} ry={11} fill={PIEL.luz} opacity={0.85} />}
      </g>
      {DEDOS.map((d, i) => (
        <Dedo key={i} x={d.x * (1 + abre * 0.15)} y={-48} L={d.L} w={d.w} a={d.a * (1 + abre * 1.6)} c={i === 0 && indice !== undefined ? indice : cierra} sombra={sombra} />
      ))}
      <path d="M-62 -60 C-68 -20 -64 40 -54 74 L54 74 C64 40 68 -20 60 -60 C32 -76 -32 -76 -62 -60 Z" fill={piel} stroke={borde} strokeWidth={sw} />
      {!sombra && (
        <g>
          <ellipse cx={-26} cy={-6} rx={18} ry={34} fill={PIEL.luz} opacity={0.6} />
          <path d="M-40 -50 q12 -5 22 0 M-14 -54 q12 -5 24 0 M12 -52 q12 -5 22 0" fill="none" stroke={PIEL.sombra} strokeWidth={3} strokeLinecap="round" opacity={0.55} />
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
      {sombra && <g transform={`translate(18 30) ${tr}`} fill="#2b2f3a" opacity={0.22} filter="url(#sbs)"><ManoForma {...resto} sombra /></g>}
      <g transform={tr} filter="url(#plastilina)"><ManoForma {...resto} /></g>
    </g>
  );
};

/** punta del índice en coordenadas del mundo (para que un dedo toque algo exacto) */
export const puntaIndice = (m: { x: number; y: number; rot?: number; s?: number; lado?: "der" | "izq" }): [number, number] => {
  const esp = m.lado === "izq" ? -1 : 1, s = 1.5 * (m.s ?? 1), r = ((m.rot ?? 0) * Math.PI) / 180;
  const lx = -40 * esp * s, ly = (-48 - 84 - 6) * s;
  return [m.x + lx * Math.cos(r) - ly * Math.sin(r), m.y + lx * Math.sin(r) + ly * Math.cos(r)];
};
