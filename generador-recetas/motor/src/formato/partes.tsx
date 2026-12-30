// Primeros planos del cuerpo para la escena «EN TU CUERPO» del Formato B, con el mismo estilo que anatomia.tsx
// (fondo azul oscuro, piezas translúcidas, brillo y partículas del nutriente que llegan). Coordenadas de PANTALLA:
// dentro de la escena van en <g transform={`translate(0 ${-DY})`}>. Lo importante queda entre y 640 y 1380
// (arriba las etiquetas a ~460–570; abajo los subtítulos a 1450).
//   <Pelo t u at color />      cuero cabelludo en corte: folículos que reciben el nutriente y pelo que brilla
//   <Piel t u at color />      piel en corte: capas y fibras de colágeno que se forman
//   <Unas t u at color />      mano translúcida: el nutriente sube por los dedos y las uñas brillan
//   <Ojo t u at color />       ojo de frente: el nutriente llega al iris y entra la luz
//   <Hueso t u at color />     hueso con su red interior que se va rellenando
//   <Dientes t u at color />   arcada de dientes que se iluminan
// Todos aceptan `z` (zoom suave anclado en el centro de la pieza) y `o` (opacidad, para fundir dos planos).
import React from "react";
import { k, io, lerp, rnd, clamp } from "../kit";
import { Flujo, Brillo, linea } from "./anatomia";

type P = { t: number; u: number; at: number; color: string; z?: number; o?: number };
type Pt = [number, number];

const Lienzo: React.FC<{ id: string; z: number; cx: number; cy: number; o: number; children: React.ReactNode }> = ({ id, z, cx, cy, o, children }) => (
  <g opacity={o}>
    <defs>
      <radialGradient id={`${id}F`} cx="0.5" cy="0.47" r="0.75"><stop offset="0" stopColor="#163A6A" /><stop offset="1" stopColor="#040A16" /></radialGradient>
    </defs>
    <rect x={-200} y={-200} width={1480} height={2320} fill={`url(#${id}F)`} />
    <g transform={`translate(${cx} ${cy}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>
  </g>
);
/** barrido de escáner que baja una vez al activarse */
const Barrido: React.FC<{ t: number; at: number; y0: number; y1: number }> = ({ t, at, y0, y1 }) => {
  const u = k(t, at, at + 1.1);
  if (u <= 0 || u >= 1) return null;
  const y = lerp(y0, y1, io(u));
  return <rect x={-100} y={y - 3} width={1280} height={6} fill="#9FE6FF" opacity={0.35 * Math.sin(Math.PI * u)} />;
};

// ---------- capas de piel (compartidas por Pelo y Piel) ----------
const SUP = 860, DERMIS = 960, FONDO = 1300;
const ondaSup = (x: number, t: number) => SUP + 10 * Math.sin(x / 90) + 3 * Math.sin(x / 31 + t * 0.6);
const Capas: React.FC<{ t: number; id: string }> = ({ t, id }) => {
  const xs = Array.from({ length: 29 }, (_, i) => -40 + i * 42);
  const sup = xs.map((x) => `${x} ${ondaSup(x, t).toFixed(1)}`).join(" L");
  const der = xs.map((x) => `${x} ${(DERMIS + 14 * Math.sin(x / 70 + 1)).toFixed(1)}`).join(" L");
  return (
    <g>
      <defs>
        <linearGradient id={`${id}D`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E8A08C" stopOpacity="0.55" /><stop offset="1" stopColor="#9A4A50" stopOpacity="0.35" /></linearGradient>
        <linearGradient id={`${id}H`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F3D9A6" stopOpacity="0.22" /><stop offset="0.45" stopColor="#C9A060" stopOpacity="0.16" /><stop offset="1" stopColor="#C9A060" stopOpacity="0" /></linearGradient>
      </defs>
      {/* hipodermis, dermis y epidermis */}
      <rect x={-200} y={DERMIS + 220} width={1480} height={900} fill={`url(#${id}H)`} />
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={60 + i * 120 + (i % 2) * 40} cy={DERMIS + 290 + (i % 3) * 22} r={34} fill="#F3D9A6" opacity={0.18} />)}
      <path d={`M${der} L1140 ${DERMIS + 220} L-60 ${DERMIS + 220} Z`} fill={`url(#${id}D)`} />
      <path d={`M${sup} L1140 ${DERMIS + 30} L-60 ${DERMIS + 30} Z`} fill="#F6C3AE" opacity={0.7} />
      <path d={`M${sup}`} stroke="#FFE3D6" strokeWidth={6} fill="none" opacity={0.8} />
      {/* capilares de la dermis: por aquí llega el nutriente */}
      <path d={`M-60 1120 C200 1080 300 1160 540 1120 S880 1080 1140 1120`} stroke="#D2343F" strokeWidth={14} fill="none" opacity={0.85} />
      <path d={`M-60 1120 C200 1080 300 1160 540 1120 S880 1080 1140 1120`} stroke="#FF8A8A" strokeWidth={4} fill="none" opacity={0.6} />
    </g>
  );
};
const CAPILAR: Pt[] = Array.from({ length: 30 }, (_, i) => {
  const x = -60 + i * 41;
  return [x, 1120 + 22 * Math.sin((x / 1200) * Math.PI * 2 + 1.2) * -1] as Pt;
});

// ---------- pelo ----------
const FOL = [170, 360, 540, 720, 910];
export const Pelo: React.FC<P> = ({ t, u, at, color, z: zz = 1, o = 1 }) => {
  const z = zz * 1.3;
  const brilla = u;
  return (
    <Lienzo id="peL" z={z} cx={540} cy={940} o={o}>
      <Capas t={t} id="peC" />
      {FOL.map((x, i) => {
        const base = 1100, ang = -8 + i * 4;
        const vaiv = 6 * Math.sin(t * 1.4 + i);
        const tallo = `M${x} ${base - 20} L${x + 6} ${SUP} C${x + 10 + vaiv} ${SUP - 120} ${x + 30 + vaiv} ${SUP - 220} ${x + 20 + 2 * vaiv} ${SUP - 330}`;
        const grosor = 26 + 6 * brilla;
        return (
          <g key={x} transform={`rotate(${ang} ${x} ${base})`}>
            {/* folículo y bulbo */}
            <path d={`M${x - 24} ${SUP + 10} L${x - 28} ${base - 30} Q${x} ${base + 30} ${x + 28} ${base - 30} L${x + 24} ${SUP + 10}`} fill="#FFD9C8" opacity={0.35} stroke="#FFE7DA" strokeWidth={3} />
            <Brillo id={`peB${i}`} u={brilla} color="#FFD27A"><ellipse cx={x} cy={base - 26} rx={24} ry={30} /></Brillo>
            <ellipse cx={x} cy={base - 26} rx={22} ry={28} fill={brilla > 0.3 ? "#E0A040" : "#B07A40"} />
            {/* tallo del pelo */}
            <path d={tallo} stroke="#3B2418" strokeWidth={grosor} fill="none" strokeLinecap="round" />
            <path d={tallo} stroke="#7A5038" strokeWidth={grosor * 0.4} fill="none" strokeLinecap="round" opacity={0.8} />
            {brilla > 0.05 && <path d={tallo} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeDasharray="26 240" strokeDashoffset={-((t * 160 + i * 50) % 266)} opacity={0.75 * brilla} />}
            {/* raicita de capilar al bulbo */}
            <path d={`M${x} ${base} Q${x + 10} ${base + 20} ${x} 1120`} stroke="#D2343F" strokeWidth={5} fill="none" opacity={0.7} />
          </g>
        );
      })}
      <Flujo t={t} at={at} pts={CAPILAR} color={color} n={14} vel={0.35} r={9} seed={21} />
      {FOL.map((x, i) => <Flujo key={x} t={t} at={at + 0.4 + i * 0.12} pts={[[x, 1120], [x, 1100], [x, 1078]]} color={color} n={3} vel={0.9} r={7} seed={30 + i} />)}
      <Barrido t={t} at={at - 0.3} y0={600} y1={1300} />
    </Lienzo>
  );
};

// ---------- piel ----------
export const Piel: React.FC<P> = ({ t, u, at, color, z: zz = 1, o = 1 }) => {
  const z = zz * 1.3;
  const R = rnd(44);
  const fibras = Array.from({ length: 16 }, (_, i) => ({ y: DERMIS + 40 + (i % 8) * 22, x0: -40 + R() * 300 + (i >= 8 ? 520 : 0), l: 380 + R() * 200, f: R() * 6, d: i / 16 }));
  return (
    <Lienzo id="piL" z={z} cx={540} cy={1000} o={o}>
      <Capas t={t} id="piC" />
      {/* fibras de colágeno: se dibujan (se «forman») a medida que llega la vitamina */}
      {fibras.map((f, i) => {
        const v = clamp(u * 1.6 - f.d * 0.6);
        const d = Array.from({ length: 12 }, (_, j) => `${(f.x0 + (j / 11) * f.l).toFixed(1)} ${(f.y + 9 * Math.sin(j * 1.3 + f.f + t)).toFixed(1)}`).join(" L");
        return (
          <g key={i}>
            <path d={`M${d}`} stroke="#FFD3C2" strokeWidth={5} fill="none" opacity={0.25} />
            {v > 0 && <path d={`M${d}`} stroke="#FFF1E0" strokeWidth={8} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${v} 1`} />}
          </g>
        );
      })}
      <Brillo id="piB" u={u * 0.6} color="#FFE0C8"><rect x={0} y={DERMIS + 30} width={1080} height={170} /></Brillo>
      {/* poro con una gota de sudor y un pelito, para que se lea como piel */}
      <path d={`M780 ${SUP} L784 ${SUP - 140}`} stroke="#3B2418" strokeWidth={10} strokeLinecap="round" />
      <Flujo t={t} at={at} pts={CAPILAR} color={color} n={14} vel={0.35} r={9} seed={22} />
      {[250, 540, 830].map((x, i) => <Flujo key={x} t={t} at={at + 0.4 + i * 0.15} pts={[[x, 1120], [x - 20, 1060], [x + 10, 1010]]} color={color} n={4} vel={0.7} r={7} seed={40 + i} />)}
      <Barrido t={t} at={at - 0.3} y0={600} y1={1300} />
    </Lienzo>
  );
};

// ---------- uñas ----------
// mano abierta de frente (la palma hacia nosotros): dedos como cápsulas con su uña en la punta
const DEDOS: { x: number; y: number; l: number; a: number; w: number }[] = [
  { x: 395, y: 1080, l: 330, a: -14, w: 92 }, { x: 495, y: 1050, l: 400, a: -4, w: 96 },
  { x: 600, y: 1055, l: 380, a: 5, w: 94 }, { x: 700, y: 1085, l: 310, a: 14, w: 86 },
];
export const Unas: React.FC<P> = ({ t, u, at, color, z: zz = 1, o = 1 }) => {
  const z = zz * 1.2;
  const piel = "#7CC8FF";
  return (
    <Lienzo id="unL" z={z} cx={540} cy={820} o={o}>
      <defs><linearGradient id="unU" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF4F0" /><stop offset="1" stopColor="#F2B8B0" /></linearGradient></defs>
      {/* palma y pulgar */}
      <path d="M330 1060 C320 1200 360 1330 440 1400 L700 1400 C760 1320 790 1200 770 1070 Z" fill={piel} opacity={0.16} stroke={piel} strokeWidth={5} strokeOpacity={0.6} />
      <g transform="rotate(-42 380 1290)"><rect x={332} y={1010} width={100} height={290} rx={50} fill={piel} opacity={0.16} stroke={piel} strokeWidth={5} strokeOpacity={0.6} />
        <rect x={348} y={1022} width={68} height={74} rx={30} fill="url(#unU)" opacity={0.5 + 0.5 * u} /></g>
      {DEDOS.map((d, i) => {
        const pts: Pt[] = [[d.x, d.y + 280], [d.x, d.y + 60], [d.x, d.y - d.l + 90]];
        return (
          <g key={i} transform={`rotate(${d.a} ${d.x} ${d.y})`}>
            <rect x={d.x - d.w / 2} y={d.y - d.l} width={d.w} height={d.l + 40} rx={d.w / 2} fill={piel} opacity={0.16} stroke={piel} strokeWidth={5} strokeOpacity={0.6} />
            {/* huesitos de las falanges */}
            {[0.18, 0.5, 0.8].map((f, j) => <rect key={j} x={d.x - 12} y={d.y - d.l * (1 - f) - 10} width={24} height={d.l * 0.26} rx={12} fill="#DDEBFF" opacity={0.18} />)}
            {[0.42, 0.72].map((f) => <path key={f} d={`M${d.x - d.w * 0.32} ${d.y - d.l * (1 - f)} q${d.w * 0.32} 10 ${d.w * 0.64} 0`} stroke={piel} strokeWidth={3} fill="none" opacity={0.5} />)}
            {/* uña */}
            <Brillo id={`unB${i}`} u={u} color="#FFE6EE"><rect x={d.x - d.w * 0.36} y={d.y - d.l + 14} width={d.w * 0.72} height={d.w * 0.86} rx={d.w * 0.3} /></Brillo>
            <rect x={d.x - d.w * 0.36} y={d.y - d.l + 14} width={d.w * 0.72} height={d.w * 0.86} rx={d.w * 0.3} fill="url(#unU)" opacity={0.55 + 0.45 * u} stroke="#FFFFFF" strokeWidth={3} />
            <path d={`M${d.x - d.w * 0.26} ${d.y - d.l + 14 + d.w * 0.66} q${d.w * 0.26} 14 ${d.w * 0.52} 0`} stroke="#FFFFFF" strokeWidth={6} fill="none" opacity={0.7} />
            {u > 0.05 && <rect x={d.x - d.w * 0.22} y={d.y - d.l + 26} width={d.w * 0.14} height={d.w * 0.5} rx={6} fill="#fff" opacity={0.6 * u} />}
            <Flujo t={t} at={at + i * 0.12} pts={pts} color={color} n={5} vel={0.55} r={8} seed={50 + i} />
          </g>
        );
      })}
      <Barrido t={t} at={at - 0.3} y0={600} y1={1400} />
    </Lienzo>
  );
};

// ---------- ojo ----------
export const Ojo: React.FC<P & { iris?: string }> = ({ t, u, at, color, z = 1, o = 1, iris = "#5B8A3A" }) => {
  const cx = 540, cy = 980;
  const pestaneo = Math.max(0, 1 - Math.abs(((t - at + 0.9) % 4.2) - 0.1) / 0.1); // un parpadeo cada 4 s
  const abre = 1 - 0.9 * pestaneo;
  const pupila = 46 - 10 * u + 3 * Math.sin(t * 1.3);
  const R = rnd(61);
  const almendra = `M${cx - 330} ${cy} Q${cx} ${cy - 250 * abre} ${cx + 330} ${cy} Q${cx} ${cy + 230 * abre} ${cx - 330} ${cy} Z`;
  const rayos = io(k(t, at + 0.8, at + 1.6));
  return (
    <Lienzo id="ojL" z={z} cx={cx} cy={cy} o={o}>
      <defs>
        <clipPath id="ojC"><path d={almendra} /></clipPath>
        <radialGradient id="ojI" cx="0.5" cy="0.5" r="0.5"><stop offset="0.3" stopColor="#E9C46A" /><stop offset="0.55" stopColor={iris} /><stop offset="1" stopColor="#1E3A1A" /></radialGradient>
        <radialGradient id="ojS" cx="0.5" cy="0.45" r="0.6"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#C9D6E6" /></radialGradient>
      </defs>
      {/* rayos de luz que entran al ojo */}
      {rayos > 0 && [-1, 0, 1].map((s) => <path key={s} d={`M${cx + s * 260 + 120} ${cy - 560} L${cx + s * 18} ${cy}`} stroke="#FFF2B0" strokeWidth={16} opacity={0.25 * rayos} strokeLinecap="round" />)}
      <path d={`M${cx - 380} ${cy - 30} Q${cx} ${cy - 330} ${cx + 380} ${cy - 30}`} stroke="#7CC8FF" strokeWidth={8} fill="none" opacity={0.5} />
      <path d={almendra} fill="url(#ojS)" />
      <g clipPath="url(#ojC)">
        {Array.from({ length: 8 }, (_, i) => { const a = R() * 6.28; return <path key={i} d={`M${cx + Math.cos(a) * 320} ${cy + Math.sin(a) * 200} q${-Math.cos(a) * 60} 20 ${-Math.cos(a) * 120} ${-Math.sin(a) * 40}`} stroke="#E07A7A" strokeWidth={3} fill="none" opacity={0.5} />; })}
        <Brillo id="ojB" u={u} color="#FFD27A"><circle cx={cx} cy={cy} r={150} /></Brillo>
        <circle cx={cx} cy={cy} r={140} fill="url(#ojI)" />
        {Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * 6.28; return <line key={i} x1={cx + Math.cos(a) * (pupila + 10)} y1={cy + Math.sin(a) * (pupila + 10)} x2={cx + Math.cos(a) * 132} y2={cy + Math.sin(a) * 132} stroke="#2E4A1E" strokeWidth={3} opacity={0.5} />; })}
        <circle cx={cx} cy={cy} r={pupila} fill="#05070A" />
        <ellipse cx={cx - 46} cy={cy - 52} rx={30} ry={20} fill="#fff" opacity={0.9} />
        <circle cx={cx + 40} cy={cy + 36} r={9} fill="#fff" opacity={0.7} />
        {/* párpado (para el parpadeo) */}
        <rect x={cx - 400} y={cy - 400} width={800} height={400 * pestaneo} fill="#2A5A8A" />
      </g>
      <path d={almendra} fill="none" stroke="#9FD6FF" strokeWidth={6} />
      {Array.from({ length: 9 }, (_, i) => { const x = cx - 240 + i * 60; const yb = cy - 210 * abre + Math.abs(i - 4) * 18; return <path key={i} d={`M${x} ${yb} l${(i - 4) * 4} -46`} stroke="#9FD6FF" strokeWidth={6} strokeLinecap="round" />; })}
      {/* el nutriente llega por los vasos del borde y se junta en el iris */}
      {[[[cx - 520, cy + 260], [cx - 330, cy + 120], [cx - 140, cy + 40]], [[cx + 520, cy + 260], [cx + 330, cy + 120], [cx + 140, cy + 40]], [[cx - 520, cy - 300], [cx - 300, cy - 120], [cx - 120, cy - 60]], [[cx + 520, cy - 300], [cx + 300, cy - 120], [cx + 120, cy - 60]]].map((pts, i) => (
        <Flujo key={i} t={t} at={at + i * 0.15} pts={pts as Pt[]} color={color} n={5} vel={0.5} r={9} seed={60 + i} />
      ))}
      <Barrido t={t} at={at - 0.3} y0={650} y1={1300} />
    </Lienzo>
  );
};

// ---------- hueso ----------
const HUESO = "M380 700 C330 640 360 570 430 590 C470 540 560 560 560 630 C560 680 540 700 545 740 L560 1180 C560 1220 600 1240 620 1280 C660 1350 600 1420 540 1390 C500 1440 410 1420 420 1350 C420 1300 450 1260 452 1220 L440 760 C440 730 410 720 380 700 Z";
export const Hueso: React.FC<P> = ({ t, u, at, color, z: zz = 1, o = 1 }) => {
  const z = zz * 1.1;
  const R = rnd(70);
  const celdas = Array.from({ length: 70 }, () => ({ x: 450 + R() * 100, y: 640 + R() * 740, r: 6 + R() * 10, d: R() }));
  return (
    <Lienzo id="huL" z={z} cx={500} cy={1000} o={o}>
      <defs>
        <clipPath id="huC"><path d={HUESO} /></clipPath>
        <linearGradient id="huG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#BFD3E6" /><stop offset="0.5" stopColor="#F4F8FC" /><stop offset="1" stopColor="#A9BFD6" /></linearGradient>
      </defs>
      {/* brazo translúcido alrededor */}
      <path d="M300 560 C300 500 700 500 700 560 L700 1440 C700 1480 300 1480 300 1440 Z" fill="#7CC8FF" opacity={0.08} stroke="#7CC8FF" strokeWidth={5} strokeOpacity={0.45} />
      <Brillo id="huB" u={u} color="#E8F4FF"><path d={HUESO} /></Brillo>
      <path d={HUESO} fill="url(#huG)" opacity={0.55 + 0.4 * u} />
      <g clipPath="url(#huC)">
        {/* red interior: los huecos se van rellenando con el calcio que llega */}
        {celdas.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={c.r} fill={c.d < u ? "#FFFFFF" : "#6A86A6"} opacity={c.d < u ? 0.85 : 0.5} />)}
        <path d="M500 700 L500 1340" stroke="#C9405A" strokeWidth={10} opacity={0.5} />
      </g>
      <path d={HUESO} fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={0.8} />
      <Flujo t={t} at={at} pts={[[760, 1440], [700, 1200], [560, 1000], [500, 900]]} color={color} n={10} vel={0.45} r={9} seed={71} />
      <Flujo t={t} at={at + 0.3} pts={[[240, 560], [330, 800], [450, 1000], [500, 1150]]} color={color} n={10} vel={0.45} r={9} seed={72} />
      <Barrido t={t} at={at - 0.3} y0={600} y1={1450} />
    </Lienzo>
  );
};

// ---------- dientes ----------
const DIENTE = "M-36 -60 C-40 -96 40 -96 36 -60 L32 10 C30 40 14 60 8 40 L0 18 L-8 40 C-14 60 -30 40 -32 10 Z";
export const Dientes: React.FC<P> = ({ t, u, at, color, z = 1, o = 1 }) => {
  const N = 8;
  return (
    <Lienzo id="diL" z={z} cx={540} cy={980} o={o}>
      {/* encía y labios translúcidos */}
      <path d="M140 900 Q540 760 940 900 L940 1000 Q540 880 140 1000 Z" fill="#E77A8A" opacity={0.55} />
      <path d="M140 1080 Q540 1200 940 1080 L940 1160 Q540 1300 140 1160 Z" fill="#E77A8A" opacity={0.55} />
      {[0, 1].map((fila) => Array.from({ length: N }, (_, i) => {
        const f = (i - (N - 1) / 2) / ((N - 1) / 2);
        const x = 540 + f * 360, y = fila === 0 ? 930 - (1 - f * f) * 70 + 60 : 1050 + (1 - f * f) * 70 - 60;
        const s = 1.25 - Math.abs(f) * 0.25;
        const v = clamp(u * 1.5 - Math.abs(f) * 0.5);
        return (
          <g key={`${fila}-${i}`} transform={`translate(${x} ${y}) scale(${s} ${fila === 0 ? s : -s})`}>
            <Brillo id={`diB${fila}${i}`} u={v} color="#FFFFFF"><path d={DIENTE} /></Brillo>
            <path d={DIENTE} fill={v > 0.5 ? "#FFFFFF" : "#D9E2EC"} stroke="#9FB6CC" strokeWidth={3} />
            <path d="M-22 -60 Q-26 -30 -20 -6" stroke="#fff" strokeWidth={7} fill="none" opacity={0.7} strokeLinecap="round" />
          </g>
        );
      }))}
      {u > 0.6 && [0, 1, 2].map((i) => {
        const a = t * 1.5 + i * 2.1;
        return <path key={i} d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4Z" fill="#fff" transform={`translate(${540 + Math.cos(a) * 300} ${990 + Math.sin(a) * 120}) scale(${1 + 0.4 * Math.sin(a * 2)})`} opacity={0.8} />;
      })}
      <Flujo t={t} at={at} pts={[[140, 880], [340, 850], [540, 840], [740, 850], [940, 880]]} color={color} n={10} vel={0.4} r={8} seed={81} />
      <Flujo t={t} at={at + 0.2} pts={[[940, 1110], [740, 1140], [540, 1150], [340, 1140], [140, 1110]]} color={color} n={10} vel={0.4} r={8} seed={82} />
    </Lienzo>
  );
};

export const _linea = linea;
