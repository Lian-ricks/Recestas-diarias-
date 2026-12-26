// MOTOR (no lo dibuja Claude): plano frontal con profundidad donde DR. Salud habla a cámara.
// Lo usa el motor en la primera escena (gancho) y en la última (cierre). Capas con paralaje:
// pared y estantes desenfocados al fondo, el doctor en medio y la encimera de madera con el remedio delante.
import React from "react";
import { DR, DrSalud, PlastilinaFiltro, type Gesto } from "./doctor";
import { GUION } from "./tiempo";
import { CtaCierre } from "./cta";
import { io, k, lerp, outC } from "./util";

const MADERA = { tapa: "#B07C4F", tapaLuz: "#C89462", frente: "#7E5232", frenteSombra: "#5E3C24", veta: "#8E5F3A" };

/** el remedio visto de frente: vaso (bebida), taza humeante (sopa) o cuenco (lo demás) */
const RemedioFrente: React.FC<{ x: number; y: number; s?: number; t: number }> = ({ x, y, s = 1, t }) => {
  const color = GUION.colorPlato || "#E8394F";
  const tipo = GUION.plato || "bebida";
  if (tipo === "sopa") {
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        {(GUION as { caliente?: boolean }).caliente !== false && [0, 1, 2].map((i) => {
          const u = ((t * 0.5 + i / 3) % 1);
          return <path key={i} d={`M${-40 + i * 40} ${-200 - u * 160} q20 -30 0 -60 q-20 -30 0 -60`} fill="none" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.45 * Math.sin(u * Math.PI)} />;
        })}
        <path d="M110 -150 q80 0 80 60 q0 60 -80 60" fill="none" stroke="#E9E2D3" strokeWidth={26} />
        <path d="M-120 -190 L120 -190 L105 -10 Q100 10 80 10 L-80 10 Q-100 10 -105 -10 Z" fill="#F3EDE1" stroke="#D3C8B4" strokeWidth={5} />
        <ellipse cx={0} cy={-190} rx={120} ry={26} fill={color} stroke="#D3C8B4" strokeWidth={5} />
      </g>
    );
  }
  if (tipo !== "bebida") {
    return (
      <g transform={`translate(${x} ${y}) scale(${s})`}>
        <path d="M-170 -130 Q-160 10 0 10 Q160 10 170 -130 Z" fill="#F3EDE1" stroke="#D3C8B4" strokeWidth={5} />
        <ellipse cx={0} cy={-130} rx={170} ry={36} fill={color} stroke="#D3C8B4" strokeWidth={5} />
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* vaso alto con jugo, hielo, rodaja de lima y popote */}
      <path d="M60 -420 L110 -560" stroke="#7FC24A" strokeWidth={16} strokeLinecap="round" />
      <path d="M-110 -400 L110 -400 L95 -10 Q92 10 70 10 L-70 10 Q-92 10 -95 -10 Z" fill="#EAF4F7" opacity={0.55} stroke="#C9DDE3" strokeWidth={5} />
      <path d="M-104 -330 L104 -330 L95 -14 Q92 4 70 4 L-70 4 Q-92 4 -95 -14 Z" fill={color} />
      <ellipse cx={0} cy={-330} rx={104} ry={16} fill={color} />
      {[[-40, -300], [30, -280], [-10, -240]].map(([ix, iy], i) => <rect key={i} x={ix - 28} y={iy - 28} width={56} height={56} rx={12} fill="#FFFFFF" opacity={0.5} transform={`rotate(${i * 17} ${ix} ${iy})`} />)}
      <path d="M-80 -380 L-72 -40" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.45} />
      <ellipse cx={0} cy={-400} rx={110} ry={20} fill="none" stroke="#C9DDE3" strokeWidth={5} />
      <g transform="translate(-100 -400)">
        <circle r={58} fill="#8CCB45" stroke="#5E9A2A" strokeWidth={6} />
        <circle r={46} fill="#D9F09A" />
        {Array.from({ length: 8 }, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos((i / 8) * Math.PI * 2) * 44} y2={Math.sin((i / 8) * Math.PI * 2) * 44} stroke="#A9D35A" strokeWidth={5} />)}
      </g>
    </g>
  );
};

const Estante: React.FC<{ y: number; x0: number; x1: number }> = ({ y, x0, x1 }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={26} rx={6} fill={MADERA.tapa} stroke={MADERA.frenteSombra} strokeWidth={4} />
    <rect x={x0} y={y + 26} width={x1 - x0} height={14} fill="#000" opacity={0.12} />
  </g>
);
const Frasco: React.FC<{ x: number; y: number; w: number; h: number; c: string }> = ({ x, y, w, h, c }) => (
  <g>
    <rect x={x - w / 2} y={y - h} width={w} height={h} rx={w * 0.22} fill="#EAF2EE" opacity={0.75} stroke="#C7D3CC" strokeWidth={4} />
    <rect x={x - w / 2 + 8} y={y - h * 0.7} width={w - 16} height={h * 0.7 - 8} rx={w * 0.16} fill={c} />
    <rect x={x - w / 2 - 4} y={y - h - 22} width={w + 8} height={26} rx={8} fill={MADERA.veta} />
  </g>
);
const Maceta: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-60, -25, 10, 45].map((a, i) => <ellipse key={i} cx={Math.sin((a * Math.PI) / 180) * 60} cy={-130 - Math.cos((a * Math.PI) / 180) * 50} rx={26} ry={62} fill={i % 2 ? "#5FB54F" : "#3F8F3B"} transform={`rotate(${a} ${Math.sin((a * Math.PI) / 180) * 60} ${-130 - Math.cos((a * Math.PI) / 180) * 50})`} />)}
    <path d="M-70 -90 L70 -90 L55 0 L-55 0 Z" fill="#C0643F" stroke="#94432E" strokeWidth={5} />
    <rect x={-78} y={-104} width={156} height={24} rx={8} fill="#CF7450" />
  </g>
);

/** Fondo de cocina cálida: pared verde salvia, ventana con luz, estantes con frascos y plantas. */
const Fondo: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <defs>
      <linearGradient id="pared" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B9C49A" /><stop offset="1" stopColor="#97A27A" /></linearGradient>
      <radialGradient id="luzVentana" cx="0.25" cy="0.25" r="0.8"><stop offset="0" stopColor="#FFF3D0" stopOpacity="0.7" /><stop offset="1" stopColor="#FFF3D0" stopOpacity="0" /></radialGradient>
    </defs>
    <rect x={-300} y={-300} width={1680} height={2520} fill="url(#pared)" />
    {/* zócalo de madera */}
    <rect x={-300} y={1150} width={1680} height={600} fill="#8A5B37" />
    {Array.from({ length: 16 }, (_, i) => <line key={i} x1={-300 + i * 110} y1={1150} x2={-300 + i * 110} y2={1750} stroke="#6A4528" strokeWidth={5} />)}
    {/* ventana */}
    <g>
      <rect x={-60} y={180} width={420} height={560} rx={20} fill="#DDEFF3" stroke="#F4EBDD" strokeWidth={26} />
      <rect x={-60} y={180} width={420} height={560} rx={20} fill="#CFE8C0" opacity={0.6} />
      <line x1={150} y1={180} x2={150} y2={740} stroke="#F4EBDD" strokeWidth={18} />
      <line x1={-60} y1={460} x2={360} y2={460} stroke="#F4EBDD" strokeWidth={18} />
      <ellipse cx={40} cy={640} rx={140} ry={70} fill="#8DBF6A" opacity={0.7} />
    </g>
    <rect x={-300} y={-300} width={1680} height={2520} fill="url(#luzVentana)" />
    {/* hierbas colgando */}
    {[520, 600, 680].map((hx, i) => (
      <g key={i} transform={`rotate(${Math.sin(t * 1.4 + i) * 3} ${hx} 120)`}>
        <line x1={hx} y1={120} x2={hx} y2={260} stroke="#7A5134" strokeWidth={5} />
        {[0, 1, 2, 3].map((j) => <ellipse key={j} cx={hx + (j % 2 ? 16 : -16)} cy={270 + j * 30} rx={16} ry={34} fill={j % 2 ? "#6BA34E" : "#4F8A3C"} />)}
      </g>
    ))}
    {/* estantes */}
    <Estante y={520} x0={500} x1={1160} />
    <Frasco x={600} y={520} w={90} h={150} c="#E8A33D" />
    <Frasco x={720} y={520} w={80} h={120} c="#B4503A" />
    <Frasco x={840} y={520} w={100} h={170} c="#E9DFC8" />
    <Maceta x={1000} y={520} s={0.9} />
    <Estante y={860} x0={560} x1={1160} />
    <Frasco x={660} y={860} w={110} h={130} c="#8CCB45" />
    <Frasco x={800} y={860} w={80} h={160} c="#F2C14E" />
    <Frasco x={930} y={860} w={90} h={110} c="#7A4E2D" />
  </g>
);

/** escena del doctor. modo «gancho»: al final hace zoom al vaso para entrar en la preparación; «cierre»: termina con el pulgar */
export const EscenaDoctor: React.FC<{ t: number; s: number; e: number; modo: "gancho" | "cierre" }> = ({ t, s, e, modo }) => {
  const u = k(t, s, e);
  const empuje = io(u) * 0.06; // la cámara se acerca despacio
  const sal = modo === "gancho" ? outC(k(t, e - 0.35, e)) : 0; // zoom rápido al vaso antes del corte
  const z = 1 + empuje + sal * 0.9;
  const fx = 870, fy = 1420; // foco del zoom final (el vaso)
  const balanceo = Math.sin(t * 0.9) * 6;
  const cam = (f: number) => `translate(540 960) scale(${1 + (z - 1) * f}) translate(${-lerp(540, fx, sal) + balanceo * f} ${-lerp(960, fy, sal)})`;
  const dur = e - s;
  const gesto: Gesto = modo === "cierre" ? (t > e - 1.6 ? "pulgar" : "explica") : (u < 0.45 ? "explica" : "senala");
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <PlastilinaFiltro id="plastilinaDr" />
        <PlastilinaFiltro id="plastilinaFondo" fuerza={0.5} />
        <filter id="desenfoque" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={5} /></filter>
      </defs>
      {/* fondo: se mueve menos (paralaje) y está desenfocado */}
      <g transform={cam(0.45)} filter="url(#desenfoque)"><Fondo t={t} /></g>
      {/* doctor */}
      <g transform={cam(0.8)}>
        <DrSalud t={t} x={470} y={1590} s={1.32} gesto={gesto} />
      </g>
      {/* encimera de madera en perspectiva con el remedio */}
      <g transform={cam(1)} filter="url(#plastilinaFondo)">
        <path d="M-200 1470 L1280 1470 L1480 1650 L-400 1650 Z" fill={MADERA.tapa} />
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={-200 + i * 185} y1={1470} x2={-400 + i * 235} y2={1650} stroke={MADERA.veta} strokeWidth={4} opacity={0.6} />)}
        <path d="M-200 1470 L1280 1470 L1290 1484 L-210 1484 Z" fill={MADERA.tapaLuz} />
        <rect x={-400} y={1650} width={1880} height={400} fill={MADERA.frente} />
        <rect x={-400} y={1650} width={1880} height={22} fill={MADERA.frenteSombra} />
        <ellipse cx={890} cy={1572} rx={150} ry={22} fill="#000" opacity={0.18} />
        <RemedioFrente x={870} y={1565} s={0.95} t={t} />
        {/* media lima y hoja sobre la encimera */}
        <ellipse cx={250} cy={1590} rx={70} ry={18} fill="#000" opacity={0.15} />
        <path d="M180 1585 A70 70 0 0 1 320 1585 Z" fill="#8CCB45" stroke="#5E9A2A" strokeWidth={5} />
        <path d="M195 1585 A55 55 0 0 1 305 1585 Z" fill="#D9F09A" />
        <ellipse cx={380} cy={1600} rx={50} ry={16} fill="#4F8A3C" transform="rotate(-12 380 1600)" />
      </g>
      {/* viñeta suave para dar profundidad */}
      <rect x={0} y={0} width={1080} height={1920} fill="url(#vineta)" />
      <defs><radialGradient id="vineta" cx="0.5" cy="0.45" r="0.75"><stop offset="0.6" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#2A1A0E" stopOpacity="0.35" /></radialGradient></defs>
      {modo === "cierre" && <CtaCierre t={t} />}
      {void dur}{void DR}
    </svg>
  );
};
