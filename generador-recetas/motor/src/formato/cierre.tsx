// Cierre común del Formato B: el plato en su pedestal, el botón del CTA (GUÁRDALA / COMPÁRTELO) en su palabra
// y la pregunta de dos opciones como dos píldoras con una «o» en medio. Lo usan los episodios desde el 31-12-2026.
import React from "react";
import { F, TOPE } from "../kit/frente";
import { C, FONT_SANS, clamp, k, outC, pop } from "../kit/util";
import { Cam, Halo } from "./base";

const CY = 190;

export const Pildora: React.FC<{ t: number; at: number; x: number; y: number; texto: string; fondo: string }> = ({ t, at, x, y, texto, fondo }) => {
  const p = pop(t, at, 0.35);
  if (p <= 0) return null;
  const w = Math.max(240, 70 + texto.length * 36);
  return (
    <g transform={`translate(${x} ${y}) scale(${p * 1.1})`} opacity={clamp(p)}>
      <rect x={-w / 2} y={-54} width={w} height={108} rx={54} fill={fondo} stroke={C.tinta} strokeWidth={7} />
      <text y={18} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={52} fill={C.tinta}>{texto}</text>
    </g>
  );
};

type Op = { at: number; texto: string; fondo: string };
/** `plato`: lo que va sobre el pedestal, dibujado con la base en y = TOPE - 56. `lados`: cosas apoyadas en la encimera (ya animadas). */
export const Cierre: React.FC<{ t: number; s: number; e: number; cta: { at: number; tipo: "guardar" | "compartir" }; preg: number; op1: Op; op2: Op; plato: React.ReactNode; lados?: React.ReactNode; zoom?: number }> = ({ t, s, e, cta, preg, op1, op2, plato, lados, zoom = 1.12 }) => {
  const sube = outC(k(t, s - 0.1, s + 0.4));
  const boton = pop(t, cta.at, 0.35) * (1 - k(t, preg - 0.2, preg));
  const anim = k(t, cta.at + 0.2, cta.at + 1.2);
  return (
    <g>
      <Cam cx={540} s={zoom * (1 + 0.03 * k(t, s, e))}>
        <path d={`M440 0 L640 0 L${540 + 260} ${TOPE - 20} L${540 - 260} ${TOPE - 20} Z`} fill="#FFFFFF" opacity={0.12} />
        <Halo x={540} y={TOPE - 260} r={420} id="hCierre" color="#FFE0EE" />
        <g transform={`translate(0 ${(1 - sube) * 60})`} opacity={sube}>
          <ellipse cx={540} cy={TOPE + 4} rx={230} ry={26} fill="#000" opacity={0.3} />
          <rect x={330} y={TOPE - 56} width={420} height={56} rx={14} fill={F.madTop} />
          <rect x={330} y={TOPE - 56} width={420} height={12} rx={6} fill={F.madLuz} />
          <rect x={330} y={TOPE - 14} width={420} height={10} fill={C.verde} opacity={0.9} />
          {plato}
        </g>
        {lados}
      </Cam>
      {boton > 0.01 && (
        <g transform={`translate(540 ${CY - 20}) scale(${boton * (cta.tipo === "guardar" ? 1 + 0.14 * Math.sin(Math.PI * clamp(k(t, cta.at + 0.25, cta.at + 0.55))) : 1)})`} opacity={clamp(boton)}>
          <circle r={88} fill="rgba(20,20,22,.82)" stroke={C.verde} strokeWidth={6} />
          {cta.tipo === "guardar"
            ? <path d="M-30 -42 L30 -42 L30 46 L0 24 L-30 46 Z" fill={anim > 0.05 ? C.verde : "none"} stroke="#fff" strokeWidth={9} strokeLinejoin="round" />
            : <g transform={`translate(${anim > 0 && anim < 1 ? 260 * anim : 0} ${anim > 0 && anim < 1 ? -120 * Math.sin(Math.PI * anim) : 0}) scale(1.4)`}><path d="M-34 6 L36 -26 L10 34 L2 12 Z M2 12 L36 -26" fill="#fff" stroke="#fff" strokeWidth={4} strokeLinejoin="round" /></g>}
          <text y={135} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={44} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" letterSpacing={1}>{cta.tipo === "guardar" ? "GUÁRDALA" : "COMPÁRTELO"}</text>
        </g>
      )}
      <Pildora t={t} at={op1.at} x={290} y={CY + 10} texto={op1.texto} fondo={op1.fondo} />
      <Pildora t={t} at={op2.at} x={790} y={CY + 10} texto={op2.texto} fondo={op2.fondo} />
      {t >= op1.at && <text x={540} y={CY + 32} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={60} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" opacity={pop(t, op1.at + 0.15, 0.3)}>o</text>}
    </g>
  );
};
