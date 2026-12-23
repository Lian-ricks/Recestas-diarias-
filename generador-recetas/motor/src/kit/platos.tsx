// Plato terminado visto desde arriba (para el gancho y el final). <Plato comida="pasta" x y s />
import React from "react";
import { Espagueti, Salsa, Trocitos } from "./cocina";
import { Sombra } from "./mundo";
import { C, rnd } from "./util";

export const COMIDAS = ["pasta", "sopa", "ensalada", "tarta", "tortitas", "tostada", "huevos", "arroz", "bowl", "bebida", "galletas", "ramen", "sushi", "gyozas", "tacos", "curry", "brochetas", "generico"] as const;

const Comida: React.FC<{ comida: string; r: number; color?: string; giro?: number }> = ({ comida, r, color, giro = 0 }) => {
  const R = rnd(17);
  switch (comida) {
    case "pasta":
      return (<g><Salsa r={r * 0.62} color={color ?? "url(#gSalsa)"} seed={4} /><Espagueti r={r * 0.6} giro={giro} n={80} /><Trocitos r={r * 0.5} n={40} color={C.pimienta} tam={5} seed={3} /><Trocitos r={r * 0.4} n={18} color="#FFF4C2" tam={9} seed={8} forma="tira" /><g transform={`translate(${r * 0.08} ${-r * 0.12})`}><ellipse cx={18} rx={30} ry={15} fill={C.hoja} transform="rotate(-30)" /><ellipse cx={-14} cy={6} rx={26} ry={13} fill={C.hojaLuz} transform="rotate(40)" /></g></g>);
    case "sopa":
      return (<g><circle r={r * 0.66} fill={color ?? "#E2903A"} /><circle r={r * 0.2} cx={-r * 0.2} cy={-r * 0.15} fill="#fff" opacity={0.35} /><Trocitos r={r * 0.5} n={20} color={C.hojaLuz} tam={8} forma="hoja" /></g>);
    case "ensalada":
      return (<g>{Array.from({ length: 22 }, (_, i) => { const a = R() * 6.28, d = R() * r * 0.5; return <ellipse key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} rx={42} ry={24} fill={i % 3 ? C.hojaLuz : C.hoja} transform={`rotate(${R() * 180} ${Math.cos(a) * d} ${Math.sin(a) * d})`} />; })}
        {Array.from({ length: 7 }, (_, i) => { const a = R() * 6.28, d = R() * r * 0.45; return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={16} fill={C.tomate} />; })}</g>);
    case "tarta":
      return (<g><path d={`M0 0 L${r * 0.6} ${-r * 0.2} A${r * 0.63} ${r * 0.63} 0 0 1 ${r * 0.25} ${r * 0.58} Z`} fill="#F3D9A8" /><path d={`M${r * 0.6} ${-r * 0.2} A${r * 0.63} ${r * 0.63} 0 0 1 ${r * 0.25} ${r * 0.58}`} stroke="#C98B4A" strokeWidth={14} fill="none" /><circle cx={r * 0.3} cy={r * 0.12} r={16} fill={color ?? "#E2394A"} /></g>);
    case "tortitas":
      return (<g>{[0, 1, 2].map((i) => <circle key={i} cx={i * 6} cy={i * -6} r={r * 0.55} fill={i === 2 ? "#E8B66A" : "#C88A44"} />)}<path d={`M${-r * 0.3} ${-r * 0.2} C0 ${-r * 0.4} ${r * 0.3} 0 ${r * 0.2} ${r * 0.3} C0 ${r * 0.1} ${-r * 0.2} ${r * 0.2} ${-r * 0.3} ${-r * 0.2}Z`} fill={color ?? "#B5651D"} opacity={0.8} /><rect x={-20} y={-30} width={40} height={30} rx={4} fill={C.mantequilla} /></g>);
    case "tostada":
      return (<g><path d={`M${-r * 0.5} ${r * 0.45} L${-r * 0.5} ${-r * 0.1} C${-r * 0.6} ${-r * 0.6} ${r * 0.6} ${-r * 0.6} ${r * 0.5} ${-r * 0.1} L${r * 0.5} ${r * 0.45}Z`} fill="#C88B4A" /><path d={`M${-r * 0.42} ${r * 0.38} L${-r * 0.42} ${-r * 0.08} C${-r * 0.5} ${-r * 0.5} ${r * 0.5} ${-r * 0.5} ${r * 0.42} ${-r * 0.08} L${r * 0.42} ${r * 0.38}Z`} fill={color ?? "#B7CF6A"} /><Trocitos r={r * 0.3} n={14} color="#E2483B" tam={6} /></g>);
    case "huevos":
      return (<g><circle r={r * 0.5} fill="#FFFFFF" /><circle cx={-r * 0.1} cy={-r * 0.05} r={r * 0.2} fill="#F6B92B" /><circle cx={-r * 0.16} cy={-r * 0.12} r={r * 0.06} fill="#fff" opacity={0.5} /><Trocitos r={r * 0.4} n={20} color={C.pimienta} tam={5} /></g>);
    case "arroz": case "bowl":
      return (<g><circle r={r * 0.62} fill="#F8F5EC" /><Trocitos r={r * 0.55} n={120} color="#E9E2CF" tam={6} forma="tira" /><g transform={`translate(${r * 0.15} ${r * 0.05})`}><circle r={r * 0.22} fill={color ?? "#E9A23B"} /></g><Trocitos r={r * 0.5} n={16} color={C.hojaLuz} tam={8} forma="hoja" /></g>);
    case "galletas":
      return (<g>{[[-0.25, -0.2], [0.25, -0.15], [0, 0.25]].map(([x, y], i) => <g key={i} transform={`translate(${x * r} ${y * r})`}><circle r={r * 0.28} fill="#D9A55E" /><Trocitos r={r * 0.22} n={8} color="#5A3322" tam={12} seed={i + 2} /></g>)}</g>);
    case "ramen":
      return (<g><circle r={r * 0.68} fill={color ?? "#E3A55A"} /><Espagueti r={r * 0.5} giro={giro} n={60} /><g transform={`translate(${r * 0.22} ${-r * 0.2})`}><circle r={r * 0.15} fill="#FFFFFF" /><circle r={r * 0.08} fill="#F29A1E" /></g><rect x={-r * 0.55} y={-r * 0.35} width={r * 0.28} height={r * 0.36} rx={4} fill="#1F2A22" transform="rotate(-12)" /><g transform={`translate(${-r * 0.1} ${r * 0.28})`}><circle r={r * 0.13} fill="#F2E6DA" /><circle r={r * 0.09} fill="#E8B8A8" /></g><Trocitos r={r * 0.5} n={26} color={C.hojaLuz} tam={7} seed={5} /></g>);
    case "sushi":
      return (<g>{Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * 6.28, d = i ? r * 0.38 : 0; return <g key={i} transform={`translate(${Math.cos(a) * d} ${Math.sin(a) * d})`}><circle r={r * 0.16} fill="#1F2A22" /><circle r={r * 0.13} fill="#FBFAF5" /><circle r={r * 0.06} fill={i % 2 ? (color ?? "#F4845F") : "#5FB54F"} /></g>; })}</g>);
    case "gyozas":
      return (<g>{Array.from({ length: 6 }, (_, i) => { const a = (i / 6) * 6.28 + 0.3; const w = r * 0.2; return <g key={i} transform={`translate(${Math.cos(a) * r * 0.45} ${Math.sin(a) * r * 0.45}) rotate(${(a * 180) / Math.PI + 90})`}>
        <path d={`M${-w} ${w * 0.25} C${-w} ${-w * 0.75} ${w} ${-w * 0.75} ${w} ${w * 0.25} C${w * 0.4} ${w * 0.45} ${-w * 0.4} ${w * 0.45} ${-w} ${w * 0.25}Z`} fill="#F3E6CC" stroke="#E2CFA8" strokeWidth={3} />
        <path d={`M${-w * 0.9} ${w * 0.22} C${-w * 0.3} ${w * 0.42} ${w * 0.3} ${w * 0.42} ${w * 0.9} ${w * 0.22}`} stroke={color ?? "#C98B4A"} strokeWidth={9} fill="none" strokeLinecap="round" />
        {[-0.5, -0.17, 0.17, 0.5].map((k) => <path key={k} d={`M${k * w} ${-w * 0.5} q${w * 0.06} ${w * 0.2} 0 ${w * 0.4}`} stroke="#E2CFA8" strokeWidth={3} fill="none" />)}</g>; })}
        <circle r={r * 0.12} fill="#3B2419" /><circle r={r * 0.06} fill="#C9372C" /></g>);
    case "tacos":
      return (<g>{[-1, 0, 1].map((i) => <g key={i} transform={`translate(${i * r * 0.32} ${Math.abs(i) * r * 0.05}) rotate(${i * 10})`}>
        <ellipse rx={r * 0.17} ry={r * 0.48} fill="#EFD49A" /><ellipse rx={r * 0.13} ry={r * 0.42} fill="#F6E3B4" />
        <ellipse cx={-r * 0.02} rx={r * 0.075} ry={r * 0.36} fill={color ?? "#B5403A"} />
        <Trocitos r={r * 0.07} n={12} color={C.hojaLuz} tam={7} seed={i + 4} /><Trocitos r={r * 0.06} n={7} color="#FFFFFF" tam={6} seed={i + 9} /><Trocitos r={r * 0.06} n={5} color="#C9372C" tam={5} seed={i + 13} /></g>)}
        <g transform={`translate(${r * 0.5} ${-r * 0.45})`}><circle r={r * 0.09} fill="#9CCB3B" /><circle r={r * 0.07} fill="#D9EBA0" /></g></g>);
    case "curry":
      return (<g><circle r={r * 0.36} cx={-r * 0.2} fill="#F8F5EC" /><Trocitos r={r * 0.3} n={60} color="#E9E2CF" tam={6} forma="tira" /><circle r={r * 0.34} cx={r * 0.22} cy={r * 0.06} fill={color ?? "#E09B2D"} /><Trocitos r={r * 0.25} n={14} color={C.hojaLuz} tam={7} forma="hoja" seed={11} /></g>);
    case "brochetas":
      return (<g>{[-1, 0, 1].map((i) => <g key={i} transform={`translate(0 ${i * r * 0.22}) rotate(-8)`}><rect x={-r * 0.6} y={-3} width={r * 1.2} height={6} fill="#C08A55" />{[-2, -1, 0, 1, 2].map((k) => <rect key={k} x={k * r * 0.18 - r * 0.07} y={-r * 0.07} width={r * 0.14} height={r * 0.14} rx={8} fill={k % 2 ? (color ?? "#B5403A") : "#E2483B"} />)}</g>)}</g>);
    default:
      return (<g><circle r={r * 0.55} fill={color ?? C.salsa} /><Trocitos r={r * 0.45} n={20} color={C.hojaLuz} tam={8} forma="hoja" /></g>);
  }
};

/** Plato blanco con la comida terminada. `comida`: pasta, sopa, ensalada, tarta, tortitas, tostada, huevos, arroz, bowl, galletas, ramen, sushi, gyozas, tacos, curry, brochetas, generico */
export const Plato: React.FC<{ x: number; y: number; s?: number; rot?: number; comida?: string; color?: string; r?: number; giro?: number; hondo?: boolean }> = ({ x, y, s = 1, rot = 0, comida = "pasta", color, r = 230, giro = 0, hondo }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <Sombra x={0} y={0} rx={r + 10} o={0.25} />
    <circle r={r} fill="url(#gPlato)" />
    <circle r={r * (hondo ? 0.72 : 0.78)} fill="#F6F7F9" stroke="#E9EBEF" strokeWidth={3} />
    {comida === "bebida" ? null : <Comida comida={comida} r={r} color={color} giro={giro} />}
  </g>
);
