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

/** encimera de madera vista desde arriba: tablones verticales con vetas fijas y la sombra de una ventana */
const TABLONES = (() => {
  const R = rnd(11), out: { x: number; w: number; tono: number; vetas: string[]; nudos: [number, number, number][] }[] = [];
  let x = -1500;
  while (x < 2600) {
    const w = 150 + R() * 70, vetas: string[] = [], nudos: [number, number, number][] = [];
    for (let j = 0; j < 6; j++) {
      let vx = x + 12 + R() * (w - 24), y = -1500;
      let d = `M${vx.toFixed(0)} ${y}`;
      while (y < 3500) { const ny = y + 300 + R() * 300; const nx = Math.min(x + w - 6, Math.max(x + 6, vx + (R() - 0.5) * 26)); d += ` Q${((vx + nx) / 2 + (R() - 0.5) * 18).toFixed(0)} ${((y + ny) / 2).toFixed(0)} ${nx.toFixed(0)} ${ny.toFixed(0)}`; vx = nx; y = ny; }
      vetas.push(d);
    }
    if (R() < 0.6) nudos.push([x + 30 + R() * (w - 60), -800 + R() * 3600, 10 + R() * 14]);
    out.push({ x, w, tono: R(), vetas, nudos });
    x += w;
  }
  return out;
})();
export const Marmol: React.FC<{ sombraVentana?: boolean }> = ({ sombraVentana = true }) => (
  <g>
    <rect x={-1500} y={-1500} width={4080} height={4920} fill={C.marmol} />
    {TABLONES.map((t, i) => (
      <g key={i}>
        <rect x={t.x} y={-1500} width={t.w} height={4920} fill={t.tono < 0.33 ? "#946541" : t.tono < 0.66 ? C.marmol : "#A8784D"} />
        {t.vetas.map((d, j) => <path key={j} d={d} fill="none" stroke={j % 2 ? C.venaSuave : C.vena} strokeWidth={j % 2 ? 3 : 2} strokeLinecap="round" opacity={0.55} />)}
        {t.nudos.map(([nx, ny, r], j) => <ellipse key={j} cx={nx} cy={ny} rx={r * 0.7} ry={r * 1.6} fill="none" stroke={C.vena} strokeWidth={3} opacity={0.6} />)}
        <line x1={t.x} y1={-1500} x2={t.x} y2={3420} stroke="#6A4528" strokeWidth={4} opacity={0.7} />
        <line x1={t.x + 4} y1={-1500} x2={t.x + 4} y2={3420} stroke="#C89A6A" strokeWidth={2} opacity={0.35} />
      </g>
    ))}
    {sombraVentana && (
      <g opacity={0.1} transform="rotate(-28 540 960)">
        {[0, 1, 2, 3].map((i) => <rect key={i} x={-600 + i * 520} y={-900} width={360} height={3800} fill="#FFF3D6" filter="url(#sb)" />)}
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
