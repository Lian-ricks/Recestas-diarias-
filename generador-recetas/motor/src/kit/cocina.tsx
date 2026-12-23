// Encimera vista desde arriba: fogón de inducción, olla, sartén, tabla, cuchillo, rallador, planta, trapo, bol, cubiertos.
// Todo va DENTRO de <Mundo>. Colores planos con degradados suaves y sombras desenfocadas (sin contornos negros).
import React from "react";
import { Sombra } from "./mundo";
import { C, clamp, k, lerp, rnd } from "./util";

type P = { x: number; y: number; rot?: number; s?: number };
const T = (p: P, extra = "") => `translate(${p.x} ${p.y}) rotate(${p.rot ?? 0}) scale(${p.s ?? 1}) ${extra}`;

/** Fogón de inducción negro. `fuegos` = posiciones de los anillos relativas al centro; `on` = 0..1 encendido de cada uno */
export const Fogon: React.FC<P & { w?: number; h?: number; fuegos?: [number, number, number][]; on?: number[] }> = ({ w = 820, h = 640, fuegos = [[-200, 0, 170], [200, 0, 190]], on = [], ...p }) => (
  <g transform={T(p)}>
    <rect x={-w / 2 + 16} y={-h / 2 + 26} width={w} height={h} rx={34} fill="#22262f" opacity={0.25} filter="url(#sb)" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={34} fill={C.fogon} />
    <rect x={-w / 2 + 6} y={-h / 2 + 6} width={w - 12} height={h - 12} rx={30} fill="none" stroke={C.fogonLuz} strokeWidth={3} />
    <path d={`M${-w / 2 + 40} ${-h / 2 + 30} L${-w / 2 + 160} ${-h / 2 + 30}`} stroke="#fff" strokeOpacity={0.08} strokeWidth={10} strokeLinecap="round" />
    {fuegos.map(([fx, fy, r], i) => (
      <g key={i}>
        {(on[i] ?? 0) > 0 && <circle cx={fx} cy={fy} r={r * 1.12} fill="url(#gBrasa)" opacity={on[i]} />}
        <circle cx={fx} cy={fy} r={r} fill="none" stroke={(on[i] ?? 0) > 0.5 ? "#7a2a22" : C.anillo} strokeWidth={4} />
        <circle cx={fx} cy={fy} r={r * 0.62} fill="none" stroke={C.anillo} strokeWidth={2} opacity={0.6} />
      </g>
    ))}
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={w / 2 - 150 + i * 32} cy={h / 2 - 34} r={7} fill="#3c3c44" />)}
  </g>
);

/** Burbujas de agua hirviendo (deterministas) dentro de un círculo de radio r */
export const Burbujas: React.FC<{ t: number; r: number; fuerza?: number; seed?: number; color?: string }> = ({ t, r, fuerza = 1, seed = 3, color = "#FFFFFF" }) => {
  const R = rnd(seed), n = Math.round(26 * fuerza);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = R() * Math.PI * 2, d = Math.sqrt(R()) * r * 0.85, per = 0.6 + R() * 0.8, fase = R();
        const u = ((t / per + fase) % 1 + 1) % 1;
        const rr = (3 + R() * 9) * Math.sin(u * Math.PI);
        return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={Math.max(0, rr)} fill="none" stroke={color} strokeWidth={2.2} opacity={0.75 * (1 - u * 0.5)} />;
      })}
    </g>
  );
};

/** Espagueti: crudo en abanico (al echarlo), o cocido en nido. `cocido` 0..1, `giro` en grados (al remover) */
export const Espagueti: React.FC<{ r: number; cocido?: number; giro?: number; seed?: number; color?: string; n?: number }> = ({ r, cocido = 1, giro = 0, seed = 5, color = C.pasta, n = 70 }) => {
  const R = rnd(seed);
  if (cocido < 0.5) {
    // abanico: palitos rectos desde un punto, como cuando se echan a la olla
    return (
      <g>
        {Array.from({ length: 46 }, (_, i) => {
          const a = (i / 46) * Math.PI * 2 + R() * 0.1, L = r * (0.85 + R() * 0.2);
          return <line key={i} x1={Math.cos(a) * 18} y1={Math.sin(a) * 18} x2={Math.cos(a) * L} y2={Math.sin(a) * L} stroke={color} strokeWidth={4} strokeLinecap="round" />;
        })}
      </g>
    );
  }
  return (
    <g transform={`rotate(${giro})`}>
      {Array.from({ length: n }, (_, i) => {
        const cx = (R() - 0.5) * r * 0.5, cy = (R() - 0.5) * r * 0.5, rr = r * (0.25 + R() * 0.65), a0 = R() * 360, sw = 140 + R() * 160;
        const p0 = [cx + rr * Math.cos((a0 * Math.PI) / 180), cy + rr * Math.sin((a0 * Math.PI) / 180)];
        const a1 = ((a0 + sw) * Math.PI) / 180, p1 = [cx + rr * Math.cos(a1), cy + rr * Math.sin(a1)];
        const d = `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} A${rr.toFixed(1)} ${rr.toFixed(1)} 0 0 1 ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={C.pastaOscura} strokeWidth={6.5} strokeLinecap="round" opacity={0.55} />
            <path d={d} fill="none" stroke={color} strokeWidth={4.5} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

/** Olla de acero con asas. `agua` (bool), `hierve` 0..1, children = lo que hay dentro (se recorta al círculo) */
export const Olla: React.FC<P & { t: number; r?: number; agua?: boolean; hierve?: number; colorAgua?: string; children?: React.ReactNode }> = ({ t, r = 200, agua = true, hierve = 0, colorAgua, children, ...p }) => {
  const id = `olla${Math.round(p.x)}${Math.round(p.y)}`;
  return (
    <g transform={T(p)}>
      <Sombra x={0} y={0} rx={r + 20} o={0.28} />
      <rect x={-r - 62} y={-22} width={70} height={44} rx={18} fill={C.aceroOscuro} />
      <rect x={r - 8} y={-22} width={70} height={44} rx={18} fill={C.aceroOscuro} />
      <circle r={r + 12} fill="url(#gAcero)" />
      <circle r={r - 4} fill={C.aceroOscuro} />
      <clipPath id={id}><circle r={r - 12} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <circle r={r - 12} fill={agua ? colorAgua ?? "url(#gAgua)" : "#B9C0C8"} />
        {children}
        {agua && hierve > 0 && <Burbujas t={t} r={r - 12} fuerza={hierve} />}
        <ellipse cx={-r * 0.3} cy={-r * 0.35} rx={r * 0.45} ry={r * 0.18} fill="#fff" opacity={0.18} transform={`rotate(-30 ${-r * 0.3} ${-r * 0.35})`} />
      </g>
      <circle r={r + 6} fill="none" stroke={C.aceroLuz} strokeWidth={4} opacity={0.8} />
    </g>
  );
};

/** Sartén antiadherente con mango largo (`mango` = ángulo en grados, 0 = hacia la derecha). children = contenido (recortado) */
export const Sarten: React.FC<P & { r?: number; mango?: number; children?: React.ReactNode }> = ({ r = 210, mango = 35, children, ...p }) => {
  const id = `sarten${Math.round(p.x)}${Math.round(p.y)}`;
  return (
    <g transform={T(p)}>
      <Sombra x={0} y={0} rx={r + 16} o={0.3} />
      <g transform={`rotate(${mango})`}>
        <Sombra x={r + 200} y={0} rx={170} ry={26} o={0.25} />
        <rect x={r - 10} y={-20} width={90} height={40} rx={10} fill={C.aceroOscuro} />
        <rect x={r + 70} y={-26} width={320} height={52} rx={26} fill={C.acero} />
        <rect x={r + 80} y={-18} width={290} height={14} rx={7} fill={C.aceroLuz} opacity={0.8} />
        <circle cx={r + 362} cy={0} r={10} fill={C.aceroOscuro} />
      </g>
      <circle r={r + 10} fill="#18181B" />
      <circle r={r} fill="url(#gSarten)" />
      <clipPath id={id}><circle r={r - 6} /></clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
      <circle r={r + 6} fill="none" stroke="#4a4a52" strokeWidth={3} />
    </g>
  );
};

/** Salsa o líquido que cubre el fondo (forma un poco ondulada). `nivel` 0..1 = tamaño, `t` para que tiemble */
export const Salsa: React.FC<{ r: number; nivel?: number; color?: string; t?: number; seed?: number; brillo?: boolean }> = ({ r, nivel = 1, color = "url(#gSalsa)", t = 0, seed = 2, brillo = true }) => {
  if (nivel <= 0) return null;
  const R = rnd(seed), n = 14, rr = r * clamp(nivel);
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, d = rr * (0.9 + R() * 0.12 + 0.02 * Math.sin(t * 3 + i));
    return [Math.cos(a) * d, Math.sin(a) * d];
  });
  const d = pts.map((q, i) => { const s = pts[(i + 1) % n]; return `${i ? "" : `M${q[0].toFixed(1)} ${q[1].toFixed(1)}`} Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${((q[0] + s[0]) / 2).toFixed(1)} ${((q[1] + s[1]) / 2).toFixed(1)}`; }).join(" ") + "Z";
  return (
    <g>
      <path d={d} fill={color} />
      {brillo && <ellipse cx={-rr * 0.3} cy={-rr * 0.3} rx={rr * 0.35} ry={rr * 0.14} fill="#fff" opacity={0.22} transform={`rotate(-35 ${-rr * 0.3} ${-rr * 0.3})`} />}
    </g>
  );
};

/** Trocitos esparcidos (ajo picado, ralladura, pimienta, hierbas…) dentro de un radio. `n` cuántos, `u` 0..1 cuántos ya cayeron */
export const Trocitos: React.FC<{ r: number; n?: number; u?: number; color?: string; tam?: number; seed?: number; forma?: "punto" | "tira" | "hoja" }> = ({ r, n = 30, u = 1, color = "#F7F0D8", tam = 7, seed = 9, forma = "punto" }) => {
  const R = rnd(seed), vis = Math.round(n * clamp(u));
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = R() * Math.PI * 2, d = Math.sqrt(R()) * r, rot = R() * 180, sz = tam * (0.6 + R() * 0.8);
        if (i >= vis) return null;
        const x = Math.cos(a) * d, y = Math.sin(a) * d;
        if (forma === "tira") return <rect key={i} x={x - sz} y={y - sz * 0.25} width={sz * 2} height={sz * 0.5} rx={sz * 0.25} fill={color} transform={`rotate(${rot} ${x} ${y})`} />;
        if (forma === "hoja") return <ellipse key={i} cx={x} cy={y} rx={sz} ry={sz * 0.5} fill={color} transform={`rotate(${rot} ${x} ${y})`} />;
        return <circle key={i} cx={x} cy={y} r={sz * 0.5} fill={color} />;
      })}
    </g>
  );
};

/** Tabla de cortar de madera con agujero */
export const Tabla: React.FC<P & { w?: number; h?: number }> = ({ w = 380, h = 250, ...p }) => (
  <g transform={T(p)}>
    <rect x={-w / 2 + 14} y={-h / 2 + 22} width={w} height={h} rx={24} fill="#2b2f3a" opacity={0.2} filter="url(#sb)" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={24} fill={C.madera} />
    <rect x={-w / 2 + 8} y={-h / 2 + 8} width={w - 16} height={h - 16} rx={18} fill={C.maderaLuz} opacity={0.35} />
    {[0.25, 0.45, 0.7].map((f, i) => <path key={i} d={`M${-w / 2 + 20} ${-h / 2 + h * f} q${w * 0.3} ${-10} ${w * 0.6} 0 t${w * 0.3} 4`} fill="none" stroke={C.maderaOscura} strokeWidth={2} opacity={0.35} />)}
    <circle cx={w / 2 - 34} cy={-h / 2 + 34} r={12} fill={C.marmol} />
  </g>
);

/** Cuchillo de chef (hoja de acero y mango oscuro); punta hacia la izquierda con rot = 0 */
export const Cuchillo: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <Sombra x={0} y={0} rx={180} ry={22} o={0.22} />
    <path d="M-200 6 C-170 -30 -40 -34 40 -30 L40 18 L-196 18 Z" fill={C.acero} />
    <path d="M-196 14 L40 14 L40 18 L-196 18 Z" fill={C.aceroLuz} />
    <rect x={40} y={-24} width={150} height={38} rx={14} fill="#4A2E22" />
    <circle cx={80} cy={-5} r={5} fill={C.acero} /><circle cx={140} cy={-5} r={5} fill={C.acero} />
  </g>
);

/** Rallador plano (microplane) */
export const Rallador: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <Sombra x={0} y={0} rx={230} ry={30} o={0.22} />
    <rect x={-210} y={-28} width={330} height={56} rx={10} fill={C.acero} />
    {Array.from({ length: 22 }, (_, i) => <rect key={i} x={-198 + i * 14.5} y={-18} width={6} height={36} rx={3} fill={C.aceroOscuro} opacity={0.6} />)}
    <rect x={120} y={-22} width={120} height={44} rx={20} fill="#2E2E33" />
  </g>
);

/** Planta de albahaca en maceta, vista desde arriba */
export const Planta: React.FC<P & { t?: number }> = ({ t = 0, ...p }) => {
  const R = rnd(21);
  return (
    <g transform={T(p)}>
      <Sombra x={0} y={0} rx={120} o={0.25} />
      <circle r={92} fill={C.maceta} /><circle r={80} fill={C.macetaOscura} />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * 360 + R() * 20, L = 70 + R() * 50, mueve = Math.sin(t * 1.5 + i) * 2;
        return (
          <g key={i} transform={`rotate(${a + mueve})`}>
            <ellipse cx={L * 0.55} cy={0} rx={L * 0.55} ry={L * 0.28} fill={i % 3 ? C.hoja : C.hojaLuz} />
            <line x1={6} y1={0} x2={L * 0.95} y2={0} stroke={C.hojaOscura} strokeWidth={2} opacity={0.6} />
          </g>
        );
      })}
      <circle r={20} fill={C.hojaLuz} />
    </g>
  );
};

/** Trapo de cocina doblado, con rayas */
export const Trapo: React.FC<P & { w?: number; h?: number; color?: string }> = ({ w = 300, h = 220, color = "#7FA36B", ...p }) => (
  <g transform={T(p)}>
    <rect x={-w / 2 + 10} y={-h / 2 + 16} width={w} height={h} rx={12} fill="#2b2f3a" opacity={0.15} filter="url(#sb)" />
    <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={12} fill="#EFE9DD" />
    {[0.18, 0.26, 0.74, 0.82].map((f, i) => <rect key={i} x={-w / 2} y={-h / 2 + h * f} width={w} height={8} fill={color} opacity={0.8} />)}
  </g>
);

/** Bol hondo. children = contenido (recortado). */
export const Bol: React.FC<P & { r?: number; color?: string; children?: React.ReactNode }> = ({ r = 120, color = "#FFFFFF", children, ...p }) => {
  const id = `bol${Math.round(p.x)}${Math.round(p.y)}`;
  return (
    <g transform={T(p)}>
      <Sombra x={0} y={0} rx={r + 10} o={0.22} />
      <circle r={r} fill={color} />
      <circle r={r * 0.84} fill="#EDEFF2" />
      <clipPath id={id}><circle r={r * 0.84} /></clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
      <ellipse cx={-r * 0.45} cy={-r * 0.5} rx={r * 0.3} ry={r * 0.1} fill="#fff" opacity={0.6} transform={`rotate(-35 ${-r * 0.45} ${-r * 0.5})`} />
    </g>
  );
};

/** Cuchara de madera / cucharón (cabeza hacia la izquierda con rot = 0) */
export const Cuchara: React.FC<P & { acero?: boolean }> = ({ acero, ...p }) => (
  <g transform={T(p)}>
    <Sombra x={60} y={0} rx={200} ry={30} o={0.2} />
    <ellipse cx={-120} cy={0} rx={62} ry={46} fill={acero ? C.acero : C.madera} />
    <ellipse cx={-122} cy={-4} rx={44} ry={30} fill={acero ? C.aceroOscuro : C.maderaOscura} opacity={0.35} />
    <rect x={-70} y={-11} width={330} height={22} rx={11} fill={acero ? C.acero : C.madera} />
  </g>
);

/** Pinzas de cocina abiertas `abre` 0..1 (puntas hacia la izquierda con rot = 0) */
export const Pinzas: React.FC<P & { abre?: number }> = ({ abre = 0.3, ...p }) => (
  <g transform={T(p)}>
    <Sombra x={60} y={0} rx={200} ry={30} o={0.2} />
    {[-1, 1].map((sg) => (
      <g key={sg} transform={`rotate(${sg * lerp(2, 9, abre)} 230 0)`}>
        <path d={`M-150 ${sg * 8} L230 ${sg * 14} L230 ${sg * 30} L-150 ${sg * 24} Z`} fill={C.acero} />
        <path d={`M-150 ${sg * 10} q-20 ${sg * 6} -30 ${sg * 18}`} stroke={C.aceroOscuro} strokeWidth={8} strokeLinecap="round" fill="none" />
      </g>
    ))}
    <rect x={160} y={-30} width={90} height={60} rx={20} fill="#2E2E33" />
  </g>
);

/** Tenedor */
export const Tenedor: React.FC<P> = (p) => (
  <g transform={T(p)}>
    <Sombra x={40} y={0} rx={170} ry={18} o={0.18} />
    <rect x={-60} y={-9} width={260} height={18} rx={9} fill={C.acero} />
    <path d="M-60 -24 L-60 24 L-80 24 L-80 -24 Z" fill={C.acero} />
    {[-22, -8, 8, 22].map((y) => <rect key={y} x={-160} y={y - 3.5} width={90} height={7} rx={3.5} fill={C.acero} />)}
  </g>
);

/** Vaso visto desde arriba con líquido, hielo y rodaja opcional */
export const Vaso: React.FC<P & { r?: number; color?: string; nivel?: number; hielo?: number; rodaja?: string }> = ({ r = 110, color = "#F4D35E", nivel = 1, hielo = 3, rodaja, ...p }) => {
  const R = rnd(31);
  return (
    <g transform={T(p)}>
      <Sombra x={0} y={0} rx={r} o={0.2} />
      <circle r={r} fill="#F4F8FA" opacity={0.95} />
      <circle r={r * 0.9 * clamp(nivel)} fill={color} opacity={0.9} />
      {Array.from({ length: hielo }, (_, i) => { const a = R() * 6.28, d = R() * r * 0.45; return <rect key={i} x={Math.cos(a) * d - 26} y={Math.sin(a) * d - 26} width={52} height={52} rx={10} fill="#fff" opacity={0.55} transform={`rotate(${R() * 90} ${Math.cos(a) * d} ${Math.sin(a) * d})`} />; })}
      {rodaja && <g transform={`translate(${r * 0.35} ${-r * 0.3})`}><circle r={34} fill={rodaja} /><circle r={27} fill="#FFF6C8" opacity={0.7} /></g>}
      <circle r={r} fill="none" stroke="#fff" strokeWidth={6} opacity={0.9} />
    </g>
  );
};

/** cuánto ha avanzado una acción entre dos segundos (atajo de k para las escenas) */
export const avance = (t: number, a: number, b: number) => k(t, a, b);
