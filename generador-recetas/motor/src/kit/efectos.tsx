// Efectos dentro del Mundo: vapor, chorrito que cae, lluvia de trocitos (rallar, salpimentar), destello y etiqueta pegada a un objeto.
import React from "react";
import { C, FONT_SERIF, clamp, k, pop, rnd } from "./util";

/** Vapor que sube (columnas onduladas semitransparentes) desde (x, y) */
export const Vapor: React.FC<{ t: number; x: number; y: number; ancho?: number; fuerza?: number; seed?: number }> = ({ t, x, y, ancho = 220, fuerza = 1, seed = 1 }) => {
  if (fuerza <= 0) return null;
  const R = rnd(seed);
  return (
    <g opacity={0.55 * clamp(fuerza)}>
      {Array.from({ length: 5 }, (_, i) => {
        const ox = (R() - 0.5) * ancho, per = 2 + R() * 1.5, u = ((t / per + R()) % 1 + 1) % 1;
        const yy = y - u * 260, xx = x + ox + Math.sin(t * 2 + i) * 20;
        return <path key={i} d={`M${xx} ${yy} q-30 -50 0 -100 t0 -100`} fill="none" stroke="#fff" strokeWidth={34 * (1 - u * 0.5)} strokeLinecap="round" opacity={Math.sin(u * Math.PI)} filter="url(#sbs)" />;
      })}
    </g>
  );
};

/** Chorrito (líquido) de (x1,y1) a (x2,y2) mientras u va de 0 a 1; `ancho` del chorro */
export const Chorro: React.FC<{ x1: number; y1: number; x2: number; y2: number; u: number; color?: string; ancho?: number }> = ({ x1, y1, x2, y2, u, color = "#DCE8EE", ancho = 14 }) => {
  if (u <= 0 || u >= 1) return null;
  const ini = clamp(u * 3), fin = clamp((u - 0.75) * 4);
  const px = (f: number) => x1 + (x2 - x1) * f, py = (f: number) => y1 + (y2 - y1) * f;
  return (
    <g>
      <line x1={px(fin)} y1={py(fin)} x2={px(ini)} y2={py(ini)} stroke={color} strokeWidth={ancho} strokeLinecap="round" opacity={0.9} />
      {ini >= 1 && <circle cx={x2} cy={y2} r={ancho * 2 * (1 - fin)} fill={color} opacity={0.6} />}
    </g>
  );
};

/** Lluvia de trocitos que caen sobre un punto (rallar limón o queso, pimienta, sal, ajo picado). Activa entre a y b */
export const Cae: React.FC<{ t: number; a: number; b: number; x: number; y: number; ancho?: number; color?: string; tam?: number; n?: number; seed?: number; forma?: "punto" | "tira" }> = ({ t, a, b, x, y, ancho = 120, color = "#FFF0A0", tam = 7, n = 40, seed = 7, forma = "punto" }) => {
  if (t < a || t > b + 0.6) return null;
  const R = rnd(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const t0 = a + R() * (b - a), ox = (R() - 0.5) * ancho, oy = (R() - 0.5) * ancho * 0.6, rot = R() * 180, sz = tam * (0.6 + R() * 0.8);
        const u = k(t, t0, t0 + 0.35);
        if (t < t0) return null;
        const yy = y + oy - (1 - u) * 60, xx = x + ox;
        return forma === "tira"
          ? <rect key={i} x={xx - sz} y={yy - sz * 0.25} width={sz * 2} height={sz * 0.5} rx={sz * 0.25} fill={color} transform={`rotate(${rot} ${xx} ${yy})`} opacity={0.4 + u * 0.6} />
          : <circle key={i} cx={xx} cy={yy} r={sz * 0.5} fill={color} opacity={0.4 + u * 0.6} />;
      })}
    </g>
  );
};

/** Brillo en estrella (cuando algo queda perfecto) */
export const Destello: React.FC<{ t: number; at: number; x: number; y: number; s?: number }> = ({ t, at, x, y, s = 1 }) => {
  const u = k(t, at, at + 0.6);
  if (u <= 0 || u >= 1) return null;
  const e = Math.sin(u * Math.PI) * s;
  return <path transform={`translate(${x} ${y}) scale(${e}) rotate(${u * 90})`} d="M0 -50 L10 -10 L50 0 L10 10 L0 50 L-10 10 L-50 0 L-10 -10Z" fill="#fff" />;
};

/** Etiqueta manuscrita verde con línea, pegada a un ingrediente (como «pasta», «ajo»). Dentro del Mundo. */
export const Etiqueta: React.FC<{ t: number; at: number; x: number; y: number; texto: string; dx?: number; dy?: number }> = ({ t, at, x, y, texto, dx = 40, dy = -60 }) => {
  const p = pop(t, at, 0.35);
  if (p <= 0) return null;
  const w = texto.length * 21 + 44;
  return (
    <g opacity={Math.min(1, p * 2)}>
      <path d={`M${x} ${y} Q${x + dx * 0.4} ${y + dy * 0.9} ${x + dx} ${y + dy}`} fill="none" stroke={C.unaOscura} strokeWidth={3} strokeDasharray={`${p * 200} 400`} />
      <g transform={`translate(${x + dx} ${y + dy}) scale(${p}) rotate(-6)`}>
        <rect x={-6} y={-32} width={w} height={54} rx={12} fill={C.una} />
        <text x={w / 2 - 6} y={6} textAnchor="middle" fontFamily={FONT_SERIF} fontSize={44} fill={C.verdeTexto}>{texto}</text>
      </g>
    </g>
  );
};
