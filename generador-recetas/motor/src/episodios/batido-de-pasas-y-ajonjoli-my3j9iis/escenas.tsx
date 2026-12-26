// «Batido de pasas y ajonjolí»: escenas de la receta (cocina fija, la cámara se mueve por ella).
import React from "react";
import {
  Mundo, Cam, Sombra, camara, golpeZoom, deriva, Mano, Fogon, Olla, Sarten, Salsa, Espagueti, Trocitos, Tabla, Cuchillo, Rallador, Planta, Trapo,
  Cuchara, Pinzas, Tenedor, Bol, Vaso, Ing, Plato, Vapor, Chorro, Cae, Destello, Etiqueta, C, GUION, V, esc, en, k, io, outC, lerp, pop, anima, remolino, vaiven, rnd, puntaIndice,
} from "../../kit";
import type { Sfx } from "../../Video";

void [Fogon, Olla, Sarten, Espagueti, Tabla, Cuchillo, Rallador, Pinzas, Tenedor, Vaso, Plato, Vapor, remolino, Ing];
type CamT = Cam;

// ---------- paleta propia ----------
const BEIGE = GUION.colorPlato ?? "#B8916B";
const BEIGE_LUZ = "#D6B994";
const PASA = "#5A2A3C", PASA_OSC = "#3E1B29", PASA_LUZ = "#7C4258";
const AGUA = "#CFE8F5";
const SESAMO = "#F3E6C4", SESAMO_OSC = "#D9C391";

/** mezcla dos colores hex (u de 0 a 1) */
const mezcla = (a: string, b: string, u: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b), uu = Math.min(1, Math.max(0, u));
  return "#" + A.map((x, i) => Math.round(lerp(x, B[i], uu)).toString(16).padStart(2, "0")).join("");
};

// ---------- posiciones fijas de la cocina ----------
const LIC = { x: 600, y: 500 }; // licuadora
const VASO = { x: 210, y: 470 }; // vaso donde se sirve
const PASAS = { x: 280, y: 1050 }; // bol de pasas en remojo
const SES = { x: 820, y: 930 }; // bol de ajonjolí
const AGUA_P = { x: 830, y: 1250 }; // jarrita de agua

// ---------- tiempos (todos salen de la voz) ----------
const T_REMOJO = en("s02a", 0.42), T_REMOJO_FIN = en("s02a", 0.72);
const T_ALZA_BOL = esc("s03").s - 0.05, T_VUELCA = en("s03a", 0.4), T_VUELCA_FIN = V("s03a").e + 0.05;
const T_CUCH = V("s04a").s, T_SES = en("s04a", 0.5), T_SES_FIN = en("s04a", 0.95);
const T_AGUA = V("s05a").s - 0.05, T_AGUA_FIN = en("s05a", 0.55);
const T_LIC = en("s05a", 0.66), T_LIC_FIN = esc("s06").s + 0.15;
const T_ALZA = esc("s06").s - 0.05, T_VIERTE = V("s06a").s + 0.15, T_VIERTE_FIN = V("s06a").e;
const T_LLEVA = esc("s07").s + 0.05, T_LISTO = en("s07a", 0.55);

const resp = (t: number, f = 0) => Math.sin(t * 2 + f) * 6;

// ---------- dibujos propios (SVG simple, vistos desde arriba) ----------
/** una uva pasa arrugada; `h` hinchada 0..1 */
const Pasa: React.FC<{ x: number; y: number; rot?: number; s?: number; h?: number }> = ({ x, y, rot = 0, s = 1, h = 0 }) => {
  const e = s * (1 + 0.28 * h);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${e})`}>
      <ellipse rx={17} ry={12} fill={PASA_OSC} />
      <ellipse rx={15} ry={10} cy={-1} fill={mezcla(PASA, PASA_LUZ, h)} />
      <path d="M-9 -3 Q-2 2 8 -4" fill="none" stroke={PASA_OSC} strokeWidth={2.2} strokeLinecap="round" opacity={1 - 0.6 * h} />
      <path d="M-6 4 Q1 7 9 3" fill="none" stroke={PASA_OSC} strokeWidth={2} strokeLinecap="round" opacity={1 - 0.6 * h} />
      <ellipse cx={-6} cy={-5} rx={5} ry={2.5} fill="#fff" opacity={0.25 + 0.2 * h} />
    </g>
  );
};

const PASAS_POS = (() => {
  const R = rnd(91);
  return Array.from({ length: 18 }, () => ({ a: R() * 6.28, d: Math.sqrt(R()) * 72, rot: R() * 180 }));
})();

/** estado del bol de pasas: dónde está y cuántas quedan */
const bolPasasEn = (t: number) => anima(t, [
  { t: T_ALZA_BOL, x: PASAS.x, y: PASAS.y, rot: 0, s: 1 },
  { t: T_VUELCA - 0.1, x: LIC.x - 230, y: LIC.y + 170, rot: 25, s: 1.08 },
  { t: T_VUELCA_FIN, x: LIC.x - 205, y: LIC.y + 150, rot: 40, s: 1.08 },
  { t: T_VUELCA_FIN + 0.35, x: PASAS.x, y: PASAS.y, rot: 0, s: 1 },
]);

/** bol de pasas: agua del remojo, pasas que se hinchan y se van cuando se vuelcan */
const BolPasas: React.FC<{ t: number }> = ({ t }) => {
  const b = bolPasasEn(t);
  const agua = k(t, T_REMOJO + 0.1, T_REMOJO_FIN);
  const hincha = k(t, T_REMOJO_FIN - 0.2, esc("s02").e + 0.3);
  const queda = 1 - k(t, T_VUELCA, T_VUELCA_FIN - 0.1);
  const n = Math.round(PASAS_POS.length * queda);
  const desliza = k(t, T_ALZA_BOL, T_VUELCA) * 30; // al inclinar, las pasas resbalan hacia el borde
  return (
    <Bol x={b.x} y={b.y} r={125} s={b.s} rot={b.rot} color="#FFFFFF">
      <circle r={125} fill="#EDEFF2" />
      {agua > 0 && <circle r={105 * (0.5 + 0.5 * agua) * (0.4 + 0.6 * queda)} cx={desliza} cy={-desliza} fill={AGUA} opacity={0.85} />}
      {PASAS_POS.slice(0, n).map((p, i) => (
        <Pasa key={i} x={Math.cos(p.a) * p.d + desliza} y={Math.sin(p.a) * p.d - desliza} rot={p.rot + Math.sin(t * 1.5 + i) * 4 * agua} s={1.15} h={hincha} />
      ))}
      {agua > 0 && queda > 0 && <circle r={105 * (0.5 + 0.5 * agua)} fill="none" stroke="#fff" strokeWidth={4} opacity={0.35} />}
    </Bol>
  );
};

/** cuchara del ajonjolí: posición (cabeza a la izquierda con rot = 0) */
const cucharaEn = (t: number) => anima(t, [
  { t: T_CUCH - 0.2, x: SES.x + 150, y: SES.y + 140, rot: 40 },
  { t: T_CUCH + 0.35, x: SES.x + 140, y: SES.y + 120, rot: 42 },
  { t: T_SES - 0.15, x: LIC.x + 160, y: LIC.y + 150, rot: 42 },
  { t: T_SES_FIN, x: LIC.x + 150, y: LIC.y + 135, rot: 42 },
  { t: T_SES_FIN + 0.4, x: SES.x + 150, y: SES.y + 140, rot: 40 },
]);
const cabeza = (c: { x: number; y: number; rot: number }): [number, number] => {
  const a = (c.rot * Math.PI) / 180;
  return [c.x - 120 * Math.cos(a), c.y - 120 * Math.sin(a)];
};

/** bol de ajonjolí con su cuchara (la cuchara se dibuja aparte cuando se usa) */
const BolSesamo: React.FC<{ t: number }> = ({ t }) => {
  const R = rnd(13);
  const quita = k(t, T_CUCH + 0.1, T_CUCH + 0.35);
  return (
    <Bol x={SES.x} y={SES.y} r={100} color="#FFFFFF">
      <circle r={100} fill={SESAMO_OSC} />
      {Array.from({ length: 90 }, (_, i) => {
        const a = R() * 6.28, d = Math.sqrt(R()) * 84, rot = R() * 180;
        if (quita > 0 && i % 4 === 0 && Math.cos(a) > 0.2) return null;
        const x = Math.cos(a) * d, y = Math.sin(a) * d;
        return <ellipse key={i} cx={x} cy={y} rx={5} ry={3} fill={i % 3 ? SESAMO : "#FFF6DE"} transform={`rotate(${rot} ${x} ${y})`} />;
      })}
    </Bol>
  );
};

/** cuchara de madera con ajonjolí en la cabeza; `lleva` 0..1 */
const CucharaSes: React.FC<{ x: number; y: number; rot: number; lleva: number }> = ({ x, y, rot, lleva }) => {
  const R = rnd(17);
  return (
    <g>
      <Cuchara x={x} y={y} rot={rot} />
      {lleva > 0 && (
        <g transform={`translate(${x} ${y}) rotate(${rot}) translate(-122 -2)`}>
          {Array.from({ length: 18 }, (_, i) => {
            if (i >= Math.round(18 * lleva)) return null;
            const a = R() * 6.28, d = Math.sqrt(R()) * 36, xx = Math.cos(a) * d * 1.2, yy = Math.sin(a) * d * 0.8;
            return <ellipse key={i} cx={xx} cy={yy} rx={5} ry={3} fill={SESAMO} transform={`rotate(${R() * 180} ${xx} ${yy})`} />;
          })}
        </g>
      )}
    </g>
  );
};

/** jarrita de agua: pico a la izquierda, asa a la derecha. `nivel` 0..1 */
const Jarrita: React.FC<{ x: number; y: number; rot?: number; s?: number; nivel: number; alta?: boolean }> = ({ x, y, rot = 0, s = 1, nivel, alta }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <Sombra x={alta ? 30 : 0} y={alta ? 40 : 0} rx={120} o={alta ? 0.16 : 0.22} />
    <path d="M95 -45 Q160 -45 160 0 Q160 45 95 45" fill="none" stroke="#DCEBF2" strokeWidth={22} strokeLinecap="round" />
    <path d="M-100 -26 L-150 0 L-100 26 Z" fill="#E6F1F6" />
    <circle r={110} fill="#EEF6FA" opacity={0.9} />
    <circle r={98} fill="#DDEBF1" />
    {nivel > 0 && <circle r={92 * (0.45 + 0.55 * nivel)} fill={AGUA} />}
    {nivel > 0 && <ellipse cx={-30} cy={-34} rx={36} ry={10} fill="#fff" opacity={0.45} transform="rotate(-35 -30 -34)" />}
    <circle r={106} fill="none" stroke="#fff" strokeWidth={7} opacity={0.9} />
  </g>
);

const jarritaEn = (t: number) => anima(t, [
  { t: T_REMOJO - 0.45, x: AGUA_P.x, y: AGUA_P.y, rot: 0, s: 1 },
  { t: T_REMOJO, x: PASAS.x + 310, y: PASAS.y - 60, rot: -18, s: 1.06 },
  { t: T_REMOJO_FIN, x: PASAS.x + 305, y: PASAS.y - 55, rot: -26, s: 1.06 },
  { t: T_REMOJO_FIN + 0.45, x: AGUA_P.x, y: AGUA_P.y, rot: 0, s: 1 },
  { t: T_AGUA - 0.35, x: AGUA_P.x, y: AGUA_P.y, rot: 0, s: 1 },
  { t: T_AGUA, x: LIC.x + 340, y: LIC.y - 30, rot: -18, s: 1.06 },
  { t: T_AGUA_FIN, x: LIC.x + 335, y: LIC.y - 25, rot: -30, s: 1.06 },
  { t: T_AGUA_FIN + 0.4, x: AGUA_P.x, y: AGUA_P.y, rot: 0, s: 1 },
]);
const nivelJarrita = (t: number) => 1 - 0.3 * k(t, T_REMOJO, T_REMOJO_FIN) - 0.6 * k(t, T_AGUA, T_AGUA_FIN);
const picoJarrita = (j: { x: number; y: number; rot: number; s: number }): [number, number] => {
  const a = (j.rot * Math.PI) / 180, lx = -150 * j.s;
  return [j.x + lx * Math.cos(a), j.y + lx * Math.sin(a)];
};
const asaJarrita = (j: { x: number; y: number; rot: number; s: number }): [number, number] => {
  const a = (j.rot * Math.PI) / 180, lx = 160 * j.s;
  return [j.x + lx * Math.cos(a), j.y + lx * Math.sin(a)];
};

/** base de la licuadora */
const Base: React.FC<{ x: number; y: number; on?: number }> = ({ x, y, on = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-176} y={-166} width={360} height={360} rx={50} fill="#2b2f3a" opacity={0.25} filter="url(#sb)" />
    <rect x={-180} y={-180} width={360} height={360} rx={50} fill="#F2EEE6" />
    <rect x={-172} y={-172} width={344} height={344} rx={44} fill="none" stroke="#DCD5C8" strokeWidth={4} />
    <circle r={128} fill="#3A3D44" />
    <circle r={40} fill="#55585F" />
    <circle cx={128} cy={140} r={24} fill={C.una} />
    <circle cx={128} cy={140} r={16} fill={on > 0 ? C.unaOscura : C.unaLuz} />
    <circle cx={-128} cy={145} r={10} fill={on > 0 ? C.una : "#B9B3A8"} />
  </g>
);

/** lo que hay dentro de la jarra de la licuadora (función pura de t) */
const EnJarra: React.FC<{ t: number }> = ({ t }) => {
  const agua = k(t, T_AGUA + 0.15, T_AGUA_FIN + 0.1);
  const B = k(t, T_LIC + 0.05, T_LIC + 0.75);
  const vacia = k(t, T_VIERTE + 0.1, T_VIERTE_FIN);
  const giro = t < T_LIC ? 0 : (Math.min(t, T_LIC_FIN) - T_LIC) * 1000 + (t > T_LIC_FIN ? (1 - Math.exp(-(t - T_LIC_FIN) * 3)) * 120 : 0);
  const nivel = Math.max(agua * 0.85, B * 0.92) * (1 - 0.6 * vacia);
  const R = rnd(51);
  const pasas = Array.from({ length: 16 }, (_, i) => ({ a: R() * 6.28, d: 30 + Math.sqrt(R()) * 85, rot: R() * 180, i }));
  const ses = k(t, T_SES, T_SES_FIN + 0.2);
  return (
    <g>
      {nivel > 0 && <g opacity={0.6 + 0.4 * B}><Salsa r={146} nivel={nivel} color={mezcla(AGUA, BEIGE, B)} t={t} seed={5} /></g>}
      {B < 1 && (
        <g transform={`rotate(${giro})`} opacity={1 - B}>
          {pasas.map((p) => {
            const u = outC(k(t, T_VUELCA + p.i * 0.04, T_VUELCA + 0.3 + p.i * 0.04));
            if (u <= 0) return null;
            const flota = agua * Math.sin(t * 2 + p.i) * 4;
            return <Pasa key={p.i} x={Math.cos(p.a) * p.d + flota} y={Math.sin(p.a) * p.d} rot={p.rot} s={lerp(1.6, 1.2, u) * (1 - B * 0.5)} h={1} />;
          })}
          {ses > 0 && <Trocitos r={120} n={70} u={ses} color={SESAMO} tam={8} seed={33} forma="hoja" />}
        </g>
      )}
      {B > 0 && (
        <g transform={`rotate(${giro * 0.6})`} opacity={1 - vacia * 0.4}>
          <circle r={140 * nivel * 0.95} fill="none" stroke={BEIGE_LUZ} strokeWidth={14} opacity={0.7} />
          <Trocitos r={125 * nivel} n={40} u={B} color={BEIGE_LUZ} tam={13} seed={34} />
          <Trocitos r={110 * nivel} n={22} u={B} color={SESAMO} tam={6} seed={35} forma="hoja" />
        </g>
      )}
    </g>
  );
};

/** dónde está la jarra de la licuadora (posada o levantada para servir) */
const jarraEn = (t: number) => anima(t, [
  { t: T_ALZA, x: LIC.x, y: LIC.y, rot: 0, s: 1 },
  { t: T_VIERTE, x: VASO.x + 300, y: VASO.y - 60, rot: -24, s: 1.08 },
  { t: T_VIERTE_FIN, x: VASO.x + 295, y: VASO.y - 55, rot: -30, s: 1.08 },
  { t: T_VIERTE_FIN + 0.45, x: LIC.x, y: LIC.y, rot: 0, s: 1 },
]);
const enJarra = (j: { x: number; y: number; rot: number; s: number }, lx: number, ly: number): [number, number] => {
  const a = (j.rot * Math.PI) / 180;
  return [j.x + (lx * Math.cos(a) - ly * Math.sin(a)) * j.s, j.y + (lx * Math.sin(a) + ly * Math.cos(a)) * j.s];
};

/** jarra de la licuadora vista desde arriba: pico a la izquierda, asa a la derecha */
const Jarra: React.FC<{ x: number; y: number; rot?: number; s?: number; t: number }> = ({ x, y, rot = 0, s = 1, t }) => {
  const alto = s > 1.01;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {alto && <Sombra x={40} y={60} rx={170} o={0.2} />}
      <path d="M150 -60 L215 -60 Q240 -60 240 -35 L240 35 Q240 60 215 60 L150 60" fill="none" stroke="#D3E0E7" strokeWidth={26} strokeLinejoin="round" opacity={0.95} />
      <path d="M-150 10 L-182 40 L-150 70 Z" fill="#E3ECF0" />
      <circle r={160} fill="#EAF1F4" opacity={0.7} />
      <clipPath id="jarraClip"><circle r={148} /></clipPath>
      <g clipPath="url(#jarraClip)">
        <circle r={148} fill="#DCE6EB" />
        <g opacity={0.8}>
          {[0, 90, 45, 135].map((a) => <rect key={a} x={-70} y={-9} width={140} height={18} rx={9} fill={C.aceroOscuro} transform={`rotate(${a})`} />)}
          <circle r={22} fill={C.acero} />
        </g>
        <EnJarra t={t} />
        <ellipse cx={-55} cy={-70} rx={70} ry={22} fill="#fff" opacity={0.3} transform="rotate(-35 -55 -70)" />
      </g>
      <circle r={154} fill="none" stroke="#fff" strokeWidth={10} opacity={0.85} />
      <circle r={162} fill="none" stroke="#C9D7DE" strokeWidth={3} />
    </g>
  );
};

/** el vaso de batido: `nivel` 0..1, `semillas` 0..1 de ajonjolí por encima */
const Batido: React.FC<{ x: number; y: number; s?: number; t: number; nivel?: number; semillas?: number; sombra?: number }> = ({ x, y, s = 1, t, nivel = 1, semillas = 0, sombra = 0.25 }) => {
  const r = 115, rr = r * 0.9 * (0.55 + 0.45 * nivel);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={0} y={0} rx={r + 8} o={sombra} />
      <circle r={r} fill="#F4F8FA" opacity={0.95} />
      <circle r={r * 0.92} fill="#E1EBEF" />
      {nivel > 0 && (
        <g opacity={0.5 + 0.5 * Math.min(1, nivel * 1.5)}>
          <circle r={rr} fill={BEIGE} />
          <circle r={rr * 0.7} cx={-8} cy={-8} fill={BEIGE_LUZ} opacity={0.55} />
          <circle r={rr - 6} fill="none" stroke="#E8D6BC" strokeWidth={11} opacity={0.85} />
          <g transform={`rotate(${Math.sin(t * 0.8) * 6})`}><Trocitos r={rr * 0.9} n={20} color="#E8D6BC" tam={9} seed={17} u={nivel} /></g>
        </g>
      )}
      {semillas > 0 && <Trocitos r={rr * 0.55} n={30} u={semillas} color={SESAMO} tam={6} seed={23} forma="hoja" />}
      <circle r={r} fill="none" stroke="#fff" strokeWidth={7} opacity={0.95} />
      <path d={`M${-r * 0.75} ${-r * 0.35} A${r * 0.82} ${r * 0.82} 0 0 1 ${-r * 0.3} ${-r * 0.76}`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};

/** colador de malla con mango hacia abajo a la izquierda; `restos` 0..1 de pulpa que se queda */
const Colador: React.FC<{ x: number; y: number; restos: number }> = ({ x, y, restos }) => (
  <g transform={`translate(${x} ${y})`}>
    <Sombra x={10} y={20} rx={140} o={0.18} />
    <g transform="rotate(135)">
      <rect x={120} y={-12} width={230} height={24} rx={12} fill={C.aceroOscuro} />
      <rect x={300} y={-16} width={90} height={32} rx={16} fill="#2E2E33" />
    </g>
    <circle r={128} fill={C.acero} />
    <circle r={116} fill="#AEB5BD" opacity={0.75} />
    <clipPath id="coladorClip"><circle r={116} /></clipPath>
    <g clipPath="url(#coladorClip)" opacity={0.5}>
      {Array.from({ length: 16 }, (_, i) => <line key={`a${i}`} x1={-120 + i * 16} y1={-120} x2={-120 + i * 16} y2={120} stroke={C.aceroLuz} strokeWidth={2} />)}
      {Array.from({ length: 16 }, (_, i) => <line key={`b${i}`} x1={-120} y1={-120 + i * 16} x2={120} y2={-120 + i * 16} stroke={C.aceroLuz} strokeWidth={2} />)}
    </g>
    {restos > 0 && <g opacity={0.95}><Trocitos r={70} n={30} u={restos} color={PASA_LUZ} tam={14} seed={44} /><Trocitos r={60} n={16} u={restos} color={SESAMO_OSC} tam={8} seed={45} forma="hoja" /></g>}
    <circle r={124} fill="none" stroke={C.aceroLuz} strokeWidth={6} />
  </g>
);

/** colador: llega desde abajo a la izquierda, se queda sobre el vaso y se va */
const coladorEn = (t: number) => anima(t, [
  { t: T_ALZA - 0.25, x: VASO.x - 380, y: VASO.y + 520 },
  { t: T_ALZA + 0.2, x: VASO.x, y: VASO.y },
  { t: T_VIERTE_FIN + 0.1, x: VASO.x, y: VASO.y },
  { t: T_VIERTE_FIN + 0.5, x: VASO.x - 380, y: VASO.y + 520 },
]);

/** estado del vaso en el tiempo t */
const nivelVaso = (t: number) => k(t, T_VIERTE + 0.2, T_VIERTE_FIN + 0.1);

/** pasas y semillas sueltas en la encimera, para dar vida */
const Sueltas: React.FC = () => (
  <g>
    <Pasa x={470} y={1140} rot={30} s={1.1} />
    <Pasa x={120} y={1220} rot={-20} s={1.1} />
    {[[690, 1060, 20], [960, 1060, 70], [710, 800, 110], [980, 820, 160]].map(([x, y, r], i) => <ellipse key={i} cx={x} cy={y} rx={6} ry={3.5} fill={SESAMO} transform={`rotate(${r} ${x} ${y})`} />)}
  </g>
);

const Cocina: React.FC<{ t: number; on?: number; sinVaso?: boolean; sinJarrita?: boolean; sinBolPasas?: boolean; sinJarra?: boolean; sinSes?: boolean }> = ({ t, on = 0, sinVaso, sinJarrita, sinBolPasas, sinJarra, sinSes }) => {
  const j = jarraEn(t);
  const jt = jarritaEn(t);
  return (
    <g>
      <Trapo x={140} y={1640} rot={-8} w={300} h={230} color="#7FA36B" />
      <Planta x={960} y={1620} t={t} />
      <Sueltas />
      {!sinSes && <BolSesamo t={t} />}
      {(t < T_CUCH - 0.2 || t > T_SES_FIN + 0.4) && <Cuchara x={SES.x + 150} y={SES.y + 140} rot={40} />}
      {!sinVaso && <Batido x={VASO.x} y={VASO.y} t={t} nivel={nivelVaso(t)} />}
      <Base x={LIC.x} y={LIC.y} on={on} />
      {!sinBolPasas && <BolPasas t={t} />}
      {!sinJarrita && <Jarrita x={jt.x} y={jt.y} rot={jt.rot} s={jt.s} nivel={nivelJarrita(t)} alta={jt.s > 1.01} />}
      {!sinJarra && <Jarra x={j.x} y={j.y} rot={j.rot} s={j.s} t={t} />}
    </g>
  );
};

// ---------- S02 · ingredientes y las pasas en remojo ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s02");
  const ings = GUION.ingredientes ?? [];
  const cam = golpeZoom(deriva(camara(t, [
    { t: e.s, cx: 560, cy: 1000, z: 1.2 },
    { t: T_REMOJO - 0.3, cx: 560, cy: 1010, z: 1.08 },
    { t: T_REMOJO + 0.2, cx: 450, cy: 1040, z: 1.22 },
    { t: e.e, cx: 430, cy: 1040, z: 1.26 },
  ]), t, e.s, e.e, 0.04), t, [e.s]);
  // posiciones de cada ingrediente (2 columnas) y su etiqueta
  const POS: { x: number; y: number; dx: number }[] = [
    { x: PASAS.x + 40, y: PASAS.y - 120, dx: 40 },
    { x: SES.x - 40, y: SES.y - 105, dx: -360 },
    { x: AGUA_P.x + 60, y: AGUA_P.y - 95, dx: 30 },
  ];
  const ap = (i: number) => e.s - 0.45 + i * 0.22;
  const escala = (i: number) => Math.max(0.01, pop(t, ap(i), 0.35));
  const jt = jarritaEn(t);
  const [px, py] = picoJarrita(jt);
  const [ax, ay] = asaJarrita(jt);
  const vierte = k(t, T_REMOJO, T_REMOJO_FIN + 0.1);
  const usaMano = t > T_REMOJO - 0.6 && t < T_REMOJO_FIN + 0.6;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} sinJarrita sinBolPasas sinSes />
      <g transform={`translate(${PASAS.x} ${PASAS.y}) scale(${escala(0)}) translate(${-PASAS.x} ${-PASAS.y})`}><BolPasas t={t} /></g>
      <Chorro x1={px} y1={py} x2={PASAS.x + 10} y2={PASAS.y} u={vierte} color={AGUA} ancho={22} />
      <g transform={`translate(${AGUA_P.x} ${AGUA_P.y}) scale(${escala(2)}) translate(${-AGUA_P.x} ${-AGUA_P.y})`}>
        <Jarrita x={jt.x} y={jt.y} rot={jt.rot} s={jt.s} nivel={nivelJarrita(t)} alta={jt.s > 1.01} />
      </g>
      {usaMano && <Mano x={ax + 70} y={ay + 200 + resp(t)} rot={-18 + jt.rot * 0.5} cierra={0.7} />}
      <g transform={`translate(${SES.x} ${SES.y}) scale(${escala(1)}) translate(${-SES.x} ${-SES.y})`}><BolSesamo t={t} /></g>
      {ings.slice(0, 3).map((g, i) => {
        // la etiqueta del agua viaja con la jarrita
        const ox = i === 2 ? jt.x - AGUA_P.x : 0, oy = i === 2 ? jt.y - AGUA_P.y : 0;
        return <Etiqueta key={i} t={t} at={ap(i) + 0.12} x={POS[i].x + ox} y={POS[i].y + oy} texto={g.nombre} dx={POS[i].dx} dy={-70} />;
      })}
    </Mundo>
  );
};

// ---------- S03 · las pasas a la licuadora ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s03");
  const cam = golpeZoom(camara(t, [
    { t: e.s, cx: 420, cy: 830, z: 1.2 },
    { t: T_VUELCA, cx: 470, cy: 660, z: 1.3 },
    { t: e.e, cx: 490, cy: 640, z: 1.4 },
  ]), t, [e.s]);
  const b = bolPasasEn(t);
  const a = (b.rot * Math.PI) / 180;
  const lado = (lx: number, ly: number): [number, number] => [b.x + (lx * Math.cos(a) - ly * Math.sin(a)) * b.s, b.y + (lx * Math.sin(a) + ly * Math.cos(a)) * b.s];
  const [lx, ly] = lado(-125, 150), [rx, ry] = lado(125, 150);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_VUELCA} b={T_VUELCA_FIN - 0.1} x={LIC.x - 40} y={LIC.y + 30} ancho={150} color={PASA} tam={22} n={12} seed={8} />
      <Mano x={lx - 40} y={ly + 70 + resp(t)} rot={35} lado="izq" cierra={0.6} />
      <Mano x={rx + 40} y={ry + 70 + resp(t, 1)} rot={-35} cierra={0.6} />
    </Mundo>
  );
};

// ---------- S04 · el ajonjolí ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s04");
  const cam = golpeZoom(camara(t, [
    { t: e.s, cx: 690, cy: 760, z: 1.3 },
    { t: T_SES - 0.2, cx: 640, cy: 590, z: 1.55 },
    { t: e.e, cx: 620, cy: 570, z: 1.7 },
  ]), t, [e.s]);
  const c = cucharaEn(t);
  const sacude = t > T_SES && t < T_SES_FIN ? vaiven(t, 4) * 10 : 0;
  const cc = { ...c, x: c.x + sacude, y: c.y + sacude * 0.4 };
  const lleva = k(t, T_CUCH + 0.1, T_CUCH + 0.35) * (1 - k(t, T_SES, T_SES_FIN));
  const [hx, hy] = cabeza(cc);
  const ar = (cc.rot * Math.PI) / 180;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_SES} b={T_SES_FIN} x={hx - 10} y={hy + 20} ancho={110} color={SESAMO} tam={9} n={36} seed={12} />
      <Mano x={cc.x + 330 * Math.cos(ar)} y={cc.y + 330 * Math.sin(ar) + resp(t) * 0.4} rot={-48} cierra={0.75} pulgar={0.6} />
      <CucharaSes x={cc.x} y={cc.y} rot={cc.rot} lleva={lleva} />
      <Mano x={LIC.x - 330} y={LIC.y + 250 + resp(t, 2)} rot={42} lado="izq" cierra={0.35} />
    </Mundo>
  );
};

// ---------- S05 · el agua y licuar ----------
const PI = (() => { const [x, y] = puntaIndice({ x: 0, y: 0, rot: -12 }); return { x, y }; })();
const S05: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s05");
  const on = k(t, T_LIC - 0.1, T_LIC + 0.05);
  const vib = on * Math.sin(t * 70) * 3;
  const cam = golpeZoom(camara(t, [
    { t: e.s, cx: LIC.x + 120, cy: LIC.y + 60, z: 1.4 },
    { t: T_LIC - 0.2, cx: LIC.x + 60, cy: LIC.y + 60, z: 1.55 },
    { t: e.e, cx: LIC.x + 40 + vib, cy: LIC.y + 50, z: 1.75 },
  ]), t, [e.s, T_LIC - 0.1]);
  const jt = jarritaEn(t);
  const [px, py] = picoJarrita(jt);
  const [ax, ay] = asaJarrita(jt);
  // la mano derecha sujeta la jarrita y luego pulsa el botón
  const boton = { x: LIC.x + 128 - PI.x, y: LIC.y + 140 - PI.y };
  const conJarrita = t < T_AGUA_FIN + 0.15;
  const m = conJarrita
    ? { x: ax + 70, y: ay + 200, rot: -18 + jt.rot * 0.5 }
    : anima(t, [
      { t: T_AGUA_FIN + 0.15, x: ax + 70, y: ay + 200, rot: -18 + jt.rot * 0.5 },
      { t: T_LIC - 0.1, x: boton.x, y: boton.y - 6, rot: -12 },
    ]);
  const pulsa = t > T_LIC - 0.12 ? Math.abs(resp(t)) * 0.4 : resp(t);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} on={on} sinJarrita />
      <Chorro x1={px} y1={py} x2={LIC.x + 30} y2={LIC.y + 10} u={k(t, T_AGUA + 0.05, T_AGUA_FIN + 0.1)} color={AGUA} ancho={24} />
      <Jarrita x={jt.x} y={jt.y} rot={jt.rot} s={jt.s} nivel={nivelJarrita(t)} alta={jt.s > 1.01} />
      <Mano x={m.x} y={m.y + pulsa} rot={m.rot} cierra={conJarrita ? 0.7 : 0.85} indice={conJarrita ? 0.7 : 0} />
      <Mano x={LIC.x - 330} y={LIC.y + 200 + resp(t, 1)} rot={48} lado="izq" cierra={0.4} />
    </Mundo>
  );
};

// ---------- S06 · colar y servir ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s06");
  const cam = golpeZoom(camara(t, [
    { t: e.s, cx: 420, cy: 640, z: 1.15 },
    { t: T_VIERTE, cx: 380, cy: 610, z: 1.25 },
    { t: e.e, cx: 360, cy: 600, z: 1.35 },
  ]), t, [e.s]);
  const j = jarraEn(t);
  const [px, py] = enJarra(j, -165, 40);
  const [ax, ay] = enJarra(j, 240, 0);
  const col = coladorEn(t);
  const restos = k(t, T_VIERTE + 0.2, T_VIERTE_FIN);
  // mano izquierda en el mango del colador (abajo a la izquierda)
  const mx = col.x - 0.707 * 420, my = col.y + 0.707 * 420;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} sinJarra />
      <Colador x={col.x} y={col.y} restos={restos} />
      <Mano x={mx + resp(t) * 0.5} y={my + resp(t)} rot={45} lado="izq" cierra={0.75} />
      <Chorro x1={px} y1={py} x2={VASO.x + 10} y2={VASO.y} u={k(t, T_VIERTE, T_VIERTE_FIN + 0.1)} color={BEIGE} ancho={28} />
      <Jarra x={j.x} y={j.y} rot={j.rot} s={j.s} t={t} />
      <Mano x={ax + 80} y={ay + 210 + resp(t, 1)} rot={-22 + j.rot * 0.5} cierra={0.7} />
    </Mundo>
  );
};

// ---------- S07 · el vaso listo ----------
const S07: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s07");
  const u = io(k(t, T_LLEVA, T_LISTO - 0.15));
  const gx = lerp(VASO.x, 480, u), gy = lerp(VASO.y, 860, u), gs = lerp(1, 1.5, u);
  const cam: CamT = golpeZoom(deriva(camara(t, [
    { t: e.s, cx: 300, cy: 600, z: 1.3 },
    { t: T_LISTO - 0.1, cx: 500, cy: 900, z: 1.32 },
  ]), t, e.s, e.e, 0.1), t, [e.s, T_LISTO]);
  const r = 115 * gs;
  const suelta = k(t, T_LISTO + 0.2, T_LISTO + 0.7);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} sinVaso />
      <Batido x={gx} y={gy} s={gs} t={t} nivel={1} semillas={k(t, T_LISTO - 0.3, T_LISTO)} sombra={lerp(0.25, 0.18, u)} />
      <Mano x={gx + r * 0.72 + 95 + suelta * 140 + resp(t) * 0.5} y={gy + r * 0.72 + 115 + suelta * 220 + resp(t)} rot={-40} cierra={0.55 - 0.3 * suelta} />
      <Destello t={t} at={T_LISTO} x={gx - r * 0.45} y={gy - r * 0.4} s={1.4} />
      <Destello t={t} at={T_LISTO + 0.18} x={gx + r * 0.45} y={gy + r * 0.2} s={1} />
      <Destello t={t} at={T_LISTO + 0.7} x={gx - r * 0.1} y={gy - r * 0.75} s={1.1} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...[0, 1, 2].map((i) => ({ s: "pop" as Sfx, t: Math.max(0, esc("s02").s - 0.45 + i * 0.22), v: 0.7 })),
  { s: "chorrito", t: T_REMOJO, v: 0.9 },
  { s: "whoosh", t: T_ALZA_BOL + 0.05, v: 0.5 },
  { s: "pop", t: T_VUELCA + 0.1, v: 0.6 },
  { s: "tic", t: T_VUELCA + 0.3, v: 0.5 },
  { s: "rallar", t: T_SES, v: 0.4 },
  { s: "chorrito", t: T_AGUA, v: 1 },
  { s: "click", t: T_LIC - 0.1, v: 0.9 },
  { s: "molinillo", t: T_LIC, v: 1 },
  { s: "whoosh", t: T_ALZA, v: 0.5 },
  { s: "chorrito", t: T_VIERTE, v: 1 },
  { s: "whoosh", t: T_LLEVA, v: 0.4 },
  { s: "ding", t: T_LISTO, v: 0.9 },
];
