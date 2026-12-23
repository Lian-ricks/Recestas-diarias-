// Cámara y lienzo del mundo (1080×1920, vista desde arriba). Una escena devuelve <Mundo cam={…}> con la encimera,
// los utensilios y las manos; encima (fuera del Mundo) van las etiquetas en coordenadas de pantalla.
import React from "react";
import { C, io, k, lerp, outC, rnd } from "./util";
import { PlastilinaFiltro } from "./doctor";

export type Cam = { cx: number; cy: number; z: number; r?: number };
/** plano general: todo el lienzo 1080×1920 */
export const GENERAL: Cam = { cx: 540, cy: 960, z: 1 };

/** cámara por claves: [{ t, cx, cy, z }, …] con transición suave entre claves (ordenadas por t) */
export const camara = (t: number, claves: ({ t: number } & Cam)[]): Cam => {
  if (!claves.length) return GENERAL;
  if (t <= claves[0].t) return claves[0];
  for (let i = 1; i < claves.length; i++) {
    const a = claves[i - 1], b = claves[i];
    if (t < b.t) { const u = io(k(t, a.t, b.t)); return { cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), z: lerp(a.z, b.z, u), r: lerp(a.r ?? 0, b.r ?? 0, u) }; }
  }
  return claves[claves.length - 1];
};
/** pequeño «golpe» de zoom en cada corte (segundos de corte) */
export const golpeZoom = (c: Cam, t: number, cortes: number[], f = 0.05): Cam => {
  let z = c.z;
  for (const cut of cortes) if (t >= cut && t < cut + 0.3) z *= 1 + f * (1 - outC(k(t, cut, cut + 0.3)));
  return { ...c, z };
};
/** deriva lenta (la cámara nunca está quieta): suma un zoom lento a lo largo de una escena */
export const deriva = (c: Cam, t: number, a: number, b: number, dz = 0.06): Cam => ({ ...c, z: c.z * (1 + dz * io(k(t, a, b))) });
/** punto del mundo → punto de pantalla (para poner etiquetas sobre un objeto) */
export const scr = (c: Cam, x: number, y: number): [number, number] => [540 + (x - c.cx) * c.z, 960 + (y - c.cy) * c.z];
/** mezcla de dos cámaras (u de 0 a 1) */
export const mv = (a: Cam, b: Cam, u: number): Cam => ({ cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), z: lerp(a.z, b.z, u), r: lerp(a.r ?? 0, b.r ?? 0, u) });

/** encimera de mármol: vetas suaves fijas y la sombra de una ventana */
const VETAS = (() => {
  const R = rnd(11), out: string[] = [];
  for (let i = 0; i < 14; i++) {
    let x = -400 + R() * 1900, y = -600 + R() * 3200;
    let d = `M${x.toFixed(0)} ${y.toFixed(0)}`;
    for (let j = 0; j < 7; j++) { const nx = x + 120 + R() * 260, ny = y + (R() - 0.35) * 260; d += ` Q${(x + nx) / 2 + (R() - 0.5) * 120} ${(y + ny) / 2 + (R() - 0.5) * 160} ${nx.toFixed(0)} ${ny.toFixed(0)}`; x = nx; y = ny; }
    out.push(d);
  }
  return out;
})();
export const Marmol: React.FC<{ sombraVentana?: boolean }> = ({ sombraVentana = true }) => (
  <g>
    <rect x={-1500} y={-1500} width={4080} height={4920} fill={C.marmol} />
    {VETAS.map((d, i) => <path key={i} d={d} fill="none" stroke={i % 3 ? C.venaSuave : C.vena} strokeWidth={i % 3 ? 3 : 5} strokeLinecap="round" opacity={0.9} />)}
    {sombraVentana && (
      <g opacity={0.07} transform="rotate(-28 540 960)">
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-600 + i * 520} y={-900} width={360} height={3800} fill="#3a3f55" filter="url(#sb)" />)}
      </g>
    )}
  </g>
);

export const Mundo: React.FC<{ cam: Cam; fondo?: string; marmol?: boolean; children?: React.ReactNode }> = ({ cam, fondo = C.marmol, marmol = true, children }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, background: fondo }}>
    <defs>
      <PlastilinaFiltro id="plastilina" />
      <PlastilinaFiltro id="plastilinaSuave" fuerza={0.6} />
      <filter id="sb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
      <filter id="sbs" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
      <filter id="brillo" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="22" /></filter>
      <radialGradient id="gAgua" cx="0.45" cy="0.4" r="0.7"><stop offset="0" stopColor="#F2F7FA" /><stop offset="1" stopColor="#C9D9E1" /></radialGradient>
      <radialGradient id="gSarten" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor="#3C3C42" /><stop offset="1" stopColor="#1F1F23" /></radialGradient>
      <radialGradient id="gAcero" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#F4F6F8" /><stop offset="0.6" stopColor="#C9CED5" /><stop offset="1" stopColor="#9AA1AA" /></radialGradient>
      <radialGradient id="gSalsa" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor="#E9BE5A" /><stop offset="1" stopColor="#C8902C" /></radialGradient>
      <radialGradient id="gPlato" cx="0.45" cy="0.4" r="0.7"><stop offset="0.7" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E6E8EC" /></radialGradient>
      <radialGradient id="gBrasa" cx="0.5" cy="0.5" r="0.5"><stop offset="0.75" stopColor="#E5482E" stopOpacity="0" /><stop offset="0.9" stopColor="#FF6A3D" stopOpacity="0.9" /><stop offset="1" stopColor="#E5482E" stopOpacity="0" /></radialGradient>
    </defs>
    <g transform={`translate(540 960) rotate(${cam.r ?? 0}) scale(${cam.z}) translate(${-cam.cx} ${-cam.cy})`}>
      {marmol && <Marmol />}
      <g filter="url(#plastilinaSuave)">{children}</g>
    </g>
  </svg>
);

/** sombra suave bajo un objeto (elipse desenfocada, desplazada hacia abajo a la derecha) */
export const Sombra: React.FC<{ x: number; y: number; rx: number; ry?: number; o?: number; dx?: number; dy?: number }> = ({ x, y, rx, ry, o = 0.18, dx = 14, dy = 22 }) => (
  <ellipse cx={x + dx} cy={y + dy} rx={rx} ry={ry ?? rx} fill="#2b2f3a" opacity={o} filter="url(#sb)" />
);
