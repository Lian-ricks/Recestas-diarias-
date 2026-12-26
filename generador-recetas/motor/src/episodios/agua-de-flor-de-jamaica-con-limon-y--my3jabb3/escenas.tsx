// «Agua de flor de jamaica con limón y canela»: escenas de la receta (cocina fija, la cámara se mueve por ella).
// El gancho (s01), las de BENEFICIO (s06, s07) y el cierre (s08) los pone el motor.
import React from "react";
import {
  Mundo, Sombra, camara, golpeZoom, deriva, Mano, Fogon, Olla, Trocitos, Tabla, Cuchillo, Planta, Trapo,
  Cuchara, Bol, Vaso, Ing, Vapor, Chorro, Cae, Destello, Etiqueta, C, GUION, V, esc, en, k, outC, lerp, pop, anima, remolino, vaiven, rnd,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- paleta propia ----------
const AGUA = "#DCE8EE";
const JAM = "#8B1A3A", JAM_OSC = "#5E0F25", JAM_LUZ = "#B02A4C";
const BEBIDA = "#A3123A", BEBIDA_LIM = "#C0204A";
const CANELA = "#9A5A2C", CANELA_OSC = "#6E3B1A", CANELA_LUZ = "#B9783F";

/** mezcla dos colores hex (u de 0 a 1) */
const mezcla = (a: string, b: string, u: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b), uu = Math.min(1, Math.max(0, u));
  return "#" + A.map((x, i) => Math.round(lerp(x, B[i], uu)).toString(16).padStart(2, "0")).join("");
};

// ---------- posiciones fijas de la cocina ----------
const OLLA = { x: 320, y: 700 };
const JARRA = { x: 800, y: 680 };
const SIRVE = { x: 660, y: 900 };   // donde la mano lleva la jarra para servir
const VASO = { x: 840, y: 1080 };
const TABLA = { x: 330, y: 1480 };
const PICO = 50;                    // el pico de la jarra apunta abajo a la derecha (hacia el vaso)

// ---------- tiempos (todos salen de la voz) ----------
const T_FLOR = en("s03a", 0.12);            // el puñado de flores cae en la olla
const T_REM1 = en("s03a", 0.5);             // remueve la olla
const T_EXP = en("s04a", 0.1);              // empieza a exprimir el limón
const T_EXP_FIN = en("s04a", 0.5);
const T_REM2 = en("s04a", 0.6);             // remueve la jarra
const T_CAN = V("s05a").s + 0.15;           // «canela»: la rama cae en la jarra
const T_SIRVE = V("s05b").s - 0.1;          // sirve en el vaso
const T_LLENA = en("s05b", 0.6);
const T_LISTO = en("s05b", 0.78);

// ---------- dibujos propios (SVG simple, vistos desde arriba) ----------
/** flor de jamaica seca: cáliz de 5 sépalos color vino */
const FlorSeca: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {[0, 1, 2, 3, 4].map((i) => (
      <path key={i} d="M0 0 C -16 -18 -10 -42 0 -54 C 10 -42 16 -18 0 0Z" fill={i % 2 ? JAM : JAM_LUZ} stroke={JAM_OSC} strokeWidth={3} transform={`rotate(${i * 72})`} />
    ))}
    <circle r={11} fill={JAM_OSC} />
  </g>
);
/** montón de flores secas en un círculo de radio r */
const Monton: React.FC<{ n: number; r: number; seed: number; s?: number; giro?: number }> = ({ n, r, seed, s = 0.5, giro = 0 }) => {
  const R = rnd(seed);
  return (
    <g transform={`rotate(${giro})`}>
      {Array.from({ length: n }, (_, i) => { const a = R() * 6.28, d = Math.sqrt(R()) * r; return <FlorSeca key={i} x={Math.cos(a) * d} y={Math.sin(a) * d} rot={R() * 72} s={s * (0.8 + R() * 0.4)} />; })}
    </g>
  );
};
/** rama de canela enrollada */
const RamaCanela: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <Sombra x={0} y={0} rx={115} ry={20} o={0.2} dx={6} dy={10} />
    <rect x={-110} y={-18} width={220} height={36} rx={14} fill={CANELA} />
    <rect x={-104} y={-12} width={208} height={9} rx={4} fill={CANELA_LUZ} opacity={0.8} />
    <rect x={-104} y={6} width={208} height={6} rx={3} fill={CANELA_OSC} opacity={0.6} />
    <ellipse cx={110} cy={0} rx={8} ry={18} fill={CANELA_OSC} />
    <path d="M110 -10 q-6 10 0 20" fill="none" stroke={CANELA_LUZ} strokeWidth={3} />
  </g>
);
/** rodaja de limón */
const RodajaLimon: React.FC<{ x: number; y: number; r?: number; rot?: number; s?: number }> = ({ x, y, r = 40, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle r={r} fill={C.limonOscuro} />
    <circle r={r * 0.9} fill="#FFF6C4" />
    <circle r={r * 0.82} fill={C.limonLuz} />
    {Array.from({ length: 8 }, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos((i / 8) * 6.28) * r * 0.82} y2={Math.sin((i / 8) * 6.28) * r * 0.82} stroke="#FFF6C4" strokeWidth={r * 0.1} />)}
  </g>
);
/** jarra de cristal vista desde arriba: pico hacia `pico` (grados), asa al lado contrario. children = contenido (recortado) */
const Jarra: React.FC<{ x: number; y: number; r?: number; nivel?: number; color?: string; t: number; children?: React.ReactNode }> = ({ x, y, r = 140, nivel = 0, color = BEBIDA, t, children }) => {
  const id = `jarra${Math.round(x)}${Math.round(y)}`;
  const rl = r * 0.9 * (0.75 + 0.25 * nivel);
  return (
    <g transform={`translate(${x} ${y}) rotate(${PICO})`}>
      <Sombra x={0} y={0} rx={r + 20} o={0.24} />
      {/* asa */}
      <path d={`M${-r + 10} -46 C ${-r - 80} -50 ${-r - 80} 50 ${-r + 10} 46`} fill="none" stroke="#E9F2F5" strokeWidth={26} strokeLinecap="round" />
      <path d={`M${-r + 10} -46 C ${-r - 80} -50 ${-r - 80} 50 ${-r + 10} 46`} fill="none" stroke="#C9D9DF" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
      {/* pico */}
      <path d={`M${r - 40} -50 Q ${r + 100} 0 ${r - 40} 50 Z`} fill="#EEF5F8" stroke="#D3E1E6" strokeWidth={4} />
      <circle r={r} fill="#EEF5F8" opacity={0.95} />
      <clipPath id={id}><circle r={r * 0.9} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <circle r={r * 0.9} fill="#E3EEF2" />
        {nivel > 0 && <g>
          <circle r={rl} fill={color} opacity={0.95} />
          <circle r={rl * 0.62} cx={-10} cy={-8} fill="#fff" opacity={0.08} />
        </g>}
        {children}
        <ellipse cx={-r * 0.3 + Math.sin(t * 2) * 3} cy={-r * 0.4} rx={r * 0.4} ry={r * 0.12} fill="#fff" opacity={0.3} transform={`rotate(-30 ${-r * 0.3} ${-r * 0.4})`} />
      </g>
      <circle r={r} fill="none" stroke="#FFFFFF" strokeWidth={8} opacity={0.9} />
    </g>
  );
};

// ---------- lo que hay dentro (funciones puras de t) ----------
const FLORES_OLLA = 16;
const EnOlla: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_FLOR) return null;
  const giro = t > T_REM1 ? (t - T_REM1) * 140 : 0;
  const R = rnd(21);
  return (
    <g transform={`rotate(${giro + t * 6})`}>
      {Array.from({ length: FLORES_OLLA }, (_, i) => {
        const a = R() * 6.28, d = Math.sqrt(R()) * 140, rr = R() * 72, ss = 0.5 + R() * 0.2;
        const at = T_FLOR + i * 0.03;
        if (t < at) return null;
        const u = outC(k(t, at, at + 0.3)), f = Math.sin(t * 2 + i) * 4;
        return <FlorSeca key={i} x={Math.cos(a) * d + f} y={Math.sin(a) * d - f} rot={rr} s={ss * lerp(1.5, 1, u)} />;
      })}
    </g>
  );
};
const colorOlla = (t: number) => (t < T_FLOR ? undefined : mezcla(AGUA, BEBIDA, k(t, T_FLOR + 0.1, T_FLOR + 1.5)));

/** contenido de la jarra: gotas de limón y la rama de canela, todo gira al remover */
const EnJarra: React.FC<{ t: number }> = ({ t }) => {
  const giro = t > T_REM2 ? (t - T_REM2) * 120 : 0;
  return (
    <g transform={`rotate(${giro})`}>
      {t > T_EXP && <g opacity={0.8}><Trocitos r={90} n={22} u={k(t, T_EXP + 0.2, T_EXP_FIN)} color="#FFE58A" tam={7} seed={14} /></g>}
      {t > T_CAN + 0.3 && <RamaCanela x={10} y={20} rot={-20 + Math.sin(t * 1.5) * 4} s={0.85 * lerp(1.3, 1, outC(k(t, T_CAN + 0.3, T_CAN + 0.6)))} />}
    </g>
  );
};
const colorJarra = (t: number) => mezcla(BEBIDA, BEBIDA_LIM, k(t, T_EXP + 0.2, T_REM2 + 0.6));
const nivelJarra = (t: number) => 1 - 0.35 * k(t, T_SIRVE + 0.3, T_LLENA + 0.2);

/** dónde está la jarra (la mano la lleva a servir) */
const posJarra = (t: number) => anima(t, [
  { t: T_SIRVE - 0.4, x: JARRA.x, y: JARRA.y },
  { t: T_SIRVE + 0.25, x: SIRVE.x, y: SIRVE.y },
  { t: T_LLENA + 0.2, x: SIRVE.x, y: SIRVE.y },
  { t: T_LLENA + 0.8, x: JARRA.x - 60, y: JARRA.y + 40 },
]);

const Cocina: React.FC<{ t: number }> = ({ t }) => {
  const j = posJarra(t);
  const nivelVaso = outC(k(t, T_SIRVE + 0.3, T_LLENA));
  const conJarra = t > esc("s04").s - 0.05;
  return (
    <g>
      <Trapo x={960} y={330} rot={6} w={280} h={200} color="#C2566E" />
      <Tabla x={TABLA.x} y={TABLA.y} rot={-4} w={420} h={260} />
      <Cuchillo x={TABLA.x + 40} y={TABLA.y + 80} rot={-8} />
      <Ing tipo="limonMitad" x={TABLA.x - 110} y={TABLA.y - 40} s={0.85} />
      <RamaCanela x={TABLA.x + 90} y={TABLA.y - 50} rot={12} s={0.7} />
      <RamaCanela x={TABLA.x + 80} y={TABLA.y - 10} rot={4} s={0.65} />
      <Bol x={170} y={1170} r={95}><Monton n={12} r={70} seed={5} s={0.42} /></Bol>
      <Planta x={980} y={1620} t={t} />
      <Fogon x={OLLA.x} y={OLLA.y} w={540} h={520} fuegos={[[0, 0, 215]]} on={[1]} />
      <Olla x={OLLA.x} y={OLLA.y} t={t} r={190} hierve={1} colorAgua={colorOlla(t)}><EnOlla t={t} /></Olla>
      <Vapor t={t} x={OLLA.x} y={OLLA.y - 40} ancho={240} />
      <Vaso x={VASO.x} y={VASO.y} r={110} color={BEBIDA} nivel={nivelVaso} hielo={3} />
      {t > T_LLENA && <RodajaLimon x={VASO.x + 38} y={VASO.y - 34} r={34} rot={20} s={pop(t, T_LLENA + 0.05, 0.35)} />}
      <Jarra x={j.x} y={j.y} t={t} nivel={conJarra ? nivelJarra(t) : 0} color={colorJarra(t)}><EnJarra t={t} /></Jarra>
    </g>
  );
};

// ---------- S02 · ingredientes ----------
const ATS = [-0.3, -0.12, 0.4, 0.85];
const POS: [number, number, number][] = [[290, 470, -8], [790, 490, 10], [290, 800, 0], [790, 810, -14]];
const S02: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s02");
  const ings = (GUION.ingredientes ?? []).slice(0, 4);
  const cam = golpeZoom(deriva({ cx: 540, cy: 700, z: 1.04 }, t, e.s, e.e, 0.06), t, [e.s]);
  return (
    <Mundo cam={cam}>
      <Planta x={1010} y={1500} t={t} />
      <Trapo x={120} y={1420} rot={-10} color="#C2566E" />
      {ings.map((g, i) => {
        const [x, y, r] = POS[i], p = pop(t, e.s + ATS[i], 0.35);
        if (p <= 0) return null;
        const tr = `translate(${x} ${y + (1 - p) * 30}) scale(${p})`;
        if (i === 0) return <g key={i} transform={tr}><Bol x={0} y={0} r={130}><Monton n={22} r={95} seed={3} s={0.55} /></Bol></g>;
        if (i === 1) return <g key={i} transform={tr}><Jarra x={0} y={0} r={120} t={t} nivel={1} color={AGUA} /></g>;
        if (i === 3) return <g key={i} transform={tr}><RamaCanela x={0} y={-30} rot={r - 10} s={1.1} /><RamaCanela x={10} y={30} rot={r + 6} s={1.05} /></g>;
        return <Ing key={i} tipo={g.tipo} color={g.color} x={x} y={y + (1 - p) * 30} s={1.6 * p} rot={r} />;
      })}
      {ings.map((g, i) => {
        const [x, y] = POS[i];
        const w = g.nombre.length * 21 + 44;
        const ini = i % 2 ? 1000 - w : 80;
        return <Etiqueta key={`e${i}`} t={t} at={e.s + ATS[i] + 0.2} x={x} y={y - 110} texto={g.nombre} dx={ini + 6 - x} dy={-60} />;
      })}
    </Mundo>
  );
};

// ---------- S03 · las flores a la olla y se tiñe de rojo ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s03");
  const cam = golpeZoom(deriva(camara(t, [{ t: e.s, cx: 380, cy: 830, z: 1.42 }, { t: e.e, cx: 360, cy: 820, z: 1.5 }]), t, e.s, e.e, 0.04), t, [e.s]);
  const resp = Math.sin(t * 2) * 6;
  // mano derecha con el puñado (las yemas quedan a (-103, -147) de la palma con rot -35)
  const md = anima(t, [{ t: e.s - 0.1, x: 760, y: 1080, rot: -30 }, { t: T_FLOR, x: OLLA.x + 110, y: OLLA.y + 150, rot: -35 }, { t: T_FLOR + 0.7, x: 900, y: 1350, rot: -25 }]);
  // mano izquierda remueve con la cuchara de madera (rot 140: cabeza arriba a la derecha, mango abajo a la izquierda)
  const ROT = 140, a = (ROT * Math.PI) / 180;
  const entra = outC(k(t, T_REM1 - 0.45, T_REM1));
  const [rx, ry] = remolino(t, 50, 1.3);
  const hx = OLLA.x + 10 + rx * entra, hy = OLLA.y + ry * entra;
  const cx = hx + 120 * Math.cos(a) - lerp(300, 0, entra), cy = hy + 120 * Math.sin(a) + lerp(300, 0, entra);
  const mx = cx + 230 * Math.cos(a), my = cy + 230 * Math.sin(a);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {t < T_FLOR + 0.7 && <>
        <Mano x={md.x} y={md.y + resp} rot={md.rot} cierra={t < T_FLOR ? 0.6 : 0.1} />
        {t < T_FLOR + 0.05 && <g transform={`translate(${md.x - 100} ${md.y - 150 + resp})`}><Monton n={9} r={45} seed={8} s={0.45} /></g>}
      </>}
      <Cae t={t} a={T_FLOR} b={T_FLOR + 0.35} x={OLLA.x} y={OLLA.y} ancho={200} color={JAM} forma="tira" tam={12} n={24} seed={4} />
      {t > T_REM1 - 0.45 && <>
        <Cuchara x={cx} y={cy} rot={ROT} />
        <Mano x={mx - 40} y={my + 80 + resp} rot={40} lado="izq" cierra={0.7} />
      </>}
    </Mundo>
  );
};

// ---------- S04 · exprimir el limón en la jarra y remover ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s04");
  const cam = golpeZoom(deriva(camara(t, [{ t: e.s, cx: JARRA.x - 20, cy: 840, z: 1.45 }, { t: e.e, cx: JARRA.x - 30, cy: 830, z: 1.58 }]), t, e.s, e.e, 0.03), t, [e.s, T_REM2]);
  const resp = Math.sin(t * 2) * 6;
  if (t < T_REM2) {
    const apr = k(t, T_EXP, T_EXP_FIN);
    const sale = outC(k(t, T_EXP_FIN + 0.05, T_REM2));
    const dx = sale * 380, dy = sale * 520;
    return (
      <Mundo cam={cam}>
        <Cocina t={t} />
        <g transform={`translate(${dx} ${dy})`}>
          <Mano x={JARRA.x - 150} y={JARRA.y + 200 + resp} rot={28} s={0.85} lado="izq" cierra={0.45 + 0.35 * apr} />
          <Ing tipo="limonMitad" x={JARRA.x - 20} y={JARRA.y - 30} s={1.15 - 0.15 * apr} rot={20 + vaiven(t, 2) * 6 * apr} />
          <Mano x={JARRA.x + 70} y={JARRA.y + 185 + resp} rot={-20} s={0.85} cierra={0.45 + 0.35 * apr} />
        </g>
        <Cae t={t} a={T_EXP + 0.1} b={T_EXP_FIN} x={JARRA.x - 20} y={JARRA.y + 20} ancho={90} color="#FFE58A" tam={14} n={18} seed={6} />
      </Mundo>
    );
  }
  // remueve con la cuchara (rot 40: cabeza arriba a la izquierda, mango abajo a la derecha)
  const ROT = 40, a = (ROT * Math.PI) / 180;
  const entra = outC(k(t, T_REM2 - 0.1, T_REM2 + 0.35));
  const [rx, ry] = remolino(t, 40, 1.4);
  const hx = JARRA.x + rx, hy = JARRA.y + 10 + ry;
  const cx = hx + 120 * Math.cos(a) + lerp(280, 0, entra), cy = hy + 120 * Math.sin(a) + lerp(320, 0, entra);
  const mx = cx + 230 * Math.cos(a), my = cy + 230 * Math.sin(a);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cuchara x={cx} y={cy} rot={ROT} />
      <Mano x={mx + 40} y={my + 90 + resp * 0.5} rot={-40} cierra={0.7} />
    </Mundo>
  );
};

// ---------- S05 · la rama de canela, servir y listo ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s05");
  const cam = golpeZoom(camara(t, [
    { t: e.s, cx: JARRA.x - 40, cy: 780, z: 1.45 },
    { t: T_SIRVE - 0.3, cx: JARRA.x - 50, cy: 790, z: 1.52 },
    { t: T_SIRVE + 0.3, cx: 740, cy: 1040, z: 1.25 },
    { t: e.e + 0.2, cx: 780, cy: 1110, z: 1.36 },
  ]), t, [e.s, T_LISTO]);
  const resp = Math.sin(t * 2) * 6;
  // la mano derecha trae la rama y la suelta en la jarra
  const mc = anima(t, [{ t: e.s - 0.1, x: 1080, y: 1130, rot: -40 }, { t: T_CAN + 0.3, x: JARRA.x + 120, y: JARRA.y + 160, rot: -38 }, { t: T_CAN + 1.1, x: 1150, y: 1300, rot: -30 }]);
  // la mano izquierda agarra el asa (arriba a la izquierda de la jarra) para servir
  const j = posJarra(t);
  const asa = { x: j.x - 175 * Math.cos((PICO * Math.PI) / 180), y: j.y - 175 * Math.sin((PICO * Math.PI) / 180) };
  const llega = outC(k(t, T_SIRVE - 0.8, T_SIRVE - 0.4)) * (1 - outC(k(t, T_LLENA + 0.8, T_LLENA + 1.3)));
  const pico = { x: SIRVE.x + 165 * Math.cos((PICO * Math.PI) / 180), y: SIRVE.y + 165 * Math.sin((PICO * Math.PI) / 180) };
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Chorro x1={pico.x} y1={pico.y} x2={VASO.x - 5} y2={VASO.y + 5} u={k(t, T_SIRVE + 0.25, T_LLENA + 0.1)} color={BEBIDA_LIM} ancho={18} />
      {t < T_CAN + 1.1 && <>
        <Mano x={mc.x} y={mc.y + resp} rot={mc.rot} cierra={t < T_CAN + 0.3 ? 0.6 : 0.15} />
        {t < T_CAN + 0.3 && <RamaCanela x={mc.x - 110} y={mc.y - 150 + resp} rot={-60} s={0.85} />}
      </>}
      {llega > 0 && <Mano x={lerp(asa.x - 260, asa.x - 95, llega)} y={lerp(asa.y + 420, asa.y + 115, llega) + resp * 0.5} rot={40} lado="izq" cierra={0.75} />}
      <Destello t={t} at={T_LISTO} x={VASO.x - 40} y={VASO.y - 50} s={1.4} />
      <Destello t={t} at={T_LISTO + 0.15} x={VASO.x + 60} y={VASO.y + 30} s={1} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...ATS.map((d) => ({ s: "pop" as Sfx, t: esc("s02").s + d, v: 0.7 })),
  { s: "hervor", t: esc("s03").s, v: 0.8 },
  { s: "whoosh", t: esc("s03").s, v: 0.5 },
  { s: "pop", t: T_FLOR, v: 0.6 },
  { s: "remover", t: T_REM1, v: 0.8 },
  { s: "chorrito", t: T_EXP + 0.1, v: 0.7 },
  { s: "remover", t: T_REM2, v: 0.9 },
  { s: "pop", t: T_CAN + 0.3, v: 0.7 },
  { s: "whoosh", t: T_SIRVE, v: 0.5 },
  { s: "chorrito", t: T_SIRVE + 0.25, v: 1 },
  { s: "ding", t: T_LISTO, v: 0.9 },
];
