// Pegatinas PNG transparentes para el panel, dibujadas con el mismo kit (node motor/stickers.mjs).
import React from "react";
import { AbsoluteFill } from "remotion";
import { Ing } from "./kit/ingredientes";
import { Mano } from "./kit/mano";
import { Plato } from "./kit/platos";
import { Olla, Sarten, Salsa, Espagueti, Planta, Rallador } from "./kit/cocina";

const Lienzo: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={700} height={700} viewBox="0 0 700 700">
    <defs>
      <filter id="sb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14" /></filter>
      <filter id="sbs" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" /></filter>
      <radialGradient id="gAgua" cx="0.45" cy="0.4" r="0.7"><stop offset="0" stopColor="#F2F7FA" /><stop offset="1" stopColor="#C9D9E1" /></radialGradient>
      <radialGradient id="gSarten" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor="#3C3C42" /><stop offset="1" stopColor="#1F1F23" /></radialGradient>
      <radialGradient id="gAcero" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#F4F6F8" /><stop offset="0.6" stopColor="#C9CED5" /><stop offset="1" stopColor="#9AA1AA" /></radialGradient>
      <radialGradient id="gSalsa" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor="#E9BE5A" /><stop offset="1" stopColor="#C8902C" /></radialGradient>
      <radialGradient id="gPlato" cx="0.45" cy="0.4" r="0.7"><stop offset="0.7" stopColor="#FFFFFF" /><stop offset="1" stopColor="#E6E8EC" /></radialGradient>
    </defs>
    {children}
  </svg>
);

const ING = ["limon", "limonMitad", "ajo", "mantequilla", "queso", "tomate", "huevo", "aguacate", "fresa", "albahaca", "pimienta", "chocolate", "pasta", "champinon",
  "guindilla", "nori", "tofu", "gamba", "salmon", "mango", "pina", "coco", "kimchi", "maiz", "jengibre", "soja", "tortilla", "matcha", "fideos", "cilantro"];
const GRANDE: Record<string, number> = { pasta: 1.6, pimienta: 1.6, guindilla: 2.4, salmon: 2.2, maiz: 1.9, pina: 2.4, fideos: 2.4, carne: 2.2, jengibre: 2.6, nori: 2.4, tofu: 2.6, tortilla: 2.4, mango: 2.8, pepino: 1.8 };

export const Sticker: React.FC<{ cual: string }> = ({ cual }) => {
  let d: React.ReactNode = null;
  if (ING.includes(cual)) d = <Ing tipo={cual} x={350} y={350} s={GRANDE[cual] ?? 3} rot={cual === "pasta" ? -30 : 0} />;
  else if (cual === "plato") d = <Plato x={350} y={350} s={1.3} comida="pasta" />;
  else if (cual.startsWith("plato-")) d = <Plato x={350} y={350} s={1.3} comida={cual.slice(6)} />;
  else if (cual === "olla") d = <Olla x={350} y={350} t={0.6} r={230} hierve={1} />;
  else if (cual === "sarten") d = <g transform="translate(-60 -40)"><Sarten x={350} y={380} r={190} mango={-35}><Salsa r={180} /><Espagueti r={170} /></Sarten></g>;
  else if (cual === "planta") d = <Planta x={350} y={350} s={2.2} />;
  else if (cual === "rallador") d = <Rallador x={350} y={350} rot={-35} s={1.4} />;
  else if (cual === "mano") d = <Mano x={360} y={330} rot={-20} s={1.2} manga={false} />;
  else if (cual === "mano-senala") d = <Mano x={360} y={360} rot={-15} s={1.2} cierra={0.9} indice={0} manga={false} />;
  return <AbsoluteFill style={{ background: "transparent" }}><Lienzo>{d}</Lienzo></AbsoluteFill>;
};
