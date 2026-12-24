// «Té de cáscara de plátano, jamaica y clavo»: escenas de la receta (cocina fija, la cámara se mueve por ella).
// El gancho (s01), las escenas de BENEFICIO (s06–s08) y el cierre (s09) los pone el motor.
import React from "react";
import {
  Mundo, Cam, Sombra, camara, golpeZoom, deriva, Mano, Fogon, Olla, Salsa, Burbujas, Tabla, Cuchillo, Planta, Trapo,
  Cuchara, Bol, Ing, Vapor, Chorro, Cae, Destello, Etiqueta, C, GUION, V, esc, en, k, io, outC, lerp, pop, anima, rnd,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- paleta propia ----------
const AGUA = "#CFE3EC";
const TE = "#9E1F3F", TE_LUZ = "#C2405F";
const JAM = "#8E1B3A", JAM_LUZ = "#B83A5C", JAM_OSC = "#5E0F25";
const CLAVO = "#5A3420", CLAVO_OSC = "#3E2214";
const CASC = "#F2CF3F", CASC_OSC = "#C9A227", CASC_IN = "#F7EDC8";

/** mezcla dos colores hex (u de 0 a 1) */
const mezcla = (a: string, b: string, u: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b), uu = Math.min(1, Math.max(0, u));
  return "#" + A.map((x, i) => Math.round(lerp(x, B[i], uu)).toString(16).padStart(2, "0")).join("");
};

// ---------- posiciones fijas de la cocina ----------
const OLLA = { x: 400, y: 820 };
const TAZA = { x: 840, y: 1100 };
const JARRA = { x: 880, y: 500 };
const TABLA = { x: 320, y: 1440 };
const RELOJ = { x: 760, y: 760 };

// ---------- tiempos (todos salen de la voz) ----------
const T_FLOR = esc("s03").s + 0.3;                  // la mano suelta la jamaica y los clavos
const T_AGUA = V("s03a").s + 0.15, T_AGUA_FIN = V("s03a").e + 0.2;   // «con suficiente agua»
const T_FUEGO = en("s03b", 0.35);                   // «fuego»
const T_RELOJ = en("s03b", 0.62);                   // «15 minutos»
const T_SIRVE = V("s04a").s + 0.3;                  // «cuelas»: el cucharón llega al colador
const T_LLENA = en("s04b", 0.8);                    // la taza ya está llena
const T_LISTO = en("s05a", 0.4);

// ---------- dibujos propios (SVG simple, vistos desde arriba) ----------
/** tira de cáscara de plátano (amarilla con motitas y la cara interna clara) */
const TiraCascara: React.FC<{ x: number; y: number; rot?: number; s?: number; l?: number; dentro?: boolean }> = ({ x, y, rot = 0, s = 1, l = 120, dentro }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {!dentro && <Sombra x={0} y={0} rx={l * 0.5} ry={18} o={0.18} dx={5} dy={8} />}
    <path d={`M${-l / 2} 0 Q${-l / 2} -18 ${-l / 2 + 18} -18 L${l / 2 - 10} -14 Q${l / 2 + 6} 0 ${l / 2 - 10} 14 L${-l / 2 + 18} 18 Q${-l / 2} 18 ${-l / 2} 0Z`} fill={CASC} stroke={CASC_OSC} strokeWidth={3} />
    <path d={`M${-l / 2 + 14} 4 L${l / 2 - 14} 2`} stroke={CASC_IN} strokeWidth={9} strokeLinecap="round" opacity={0.85} />
    <rect x={-l / 2 - 6} y={-7} width={12} height={14} rx={4} fill="#6B4E2D" />
    {[[-0.2, -8, 4], [0.15, -9, 3], [0.3, 8, 3.5]].map(([fx, dy, r], i) => <ellipse key={i} cx={l * fx} cy={dy} rx={r} ry={r * 0.7} fill="#6B4E2D" opacity={0.7} />)}
  </g>
);

/** flor de jamaica seca (cáliz rojo de 5 puntas) */
const Jamaica: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {[0, 1, 2, 3, 4].map((i) => (
      <g key={i} transform={`rotate(${i * 72})`}>
        <path d="M0 0 C-11 -8 -8 -22 0 -30 C8 -22 11 -8 0 0Z" fill={JAM} />
        <path d="M0 -4 C-4 -10 -3 -18 0 -23" fill="none" stroke={JAM_LUZ} strokeWidth={3} strokeLinecap="round" />
      </g>
    ))}
    <circle r={8} fill={JAM_OSC} />
  </g>
);

/** clavo de olor (palito con cabecita) */
const Clavo: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 2 L0 34" stroke={CLAVO} strokeWidth={7} strokeLinecap="round" />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={Math.cos(i * 1.57) * 6} cy={-4 + Math.sin(i * 1.57) * 6} r={5} fill={CLAVO} />)}
    <circle cx={0} cy={-4} r={5} fill={CLAVO_OSC} />
  </g>
);

/** jarra de cristal con agua; el pico apunta hacia la izquierda con rot = 0 y el asa queda a la derecha */
const Jarra: React.FC<{ x: number; y: number; rot?: number; s?: number; nivel?: number }> = ({ x, y, rot = 0, s = 1, nivel = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <Sombra x={0} y={0} rx={100} o={0.2} />
    <rect x={78} y={-20} width={62} height={40} rx={18} fill="#EEF4F7" stroke="#C9D6DE" strokeWidth={3} />
    <path d="M-80 -26 L-132 0 L-80 26 Z" fill="#EEF4F7" stroke="#C9D6DE" strokeWidth={3} />
    <circle r={92} fill="#F4F8FA" opacity={0.95} />
    <circle r={80 * (0.45 + 0.55 * nivel)} fill="#BFE0EE" opacity={0.9} />
    <ellipse cx={-30} cy={-36} rx={26} ry={10} fill="#fff" opacity={0.7} transform="rotate(-35 -30 -36)" />
    <circle r={92} fill="none" stroke="#fff" strokeWidth={6} />
  </g>
);
/** pico y asa de la jarra en coordenadas del mundo */
const puntoJarra = (j: { x: number; y: number; rot: number }, d: number): [number, number] => {
  const a = (j.rot * Math.PI) / 180;
  return [j.x + d * Math.cos(a), j.y + d * Math.sin(a)];
};

/** taza blanca vista desde arriba (asa a la derecha). `nivel` 0..1 */
const Taza: React.FC<{ x: number; y: number; s?: number; nivel?: number; t: number }> = ({ x, y, s = 1, nivel = 0, t }) => {
  const r = 108, rr = r * 0.86 * (0.7 + 0.3 * nivel);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={10} y={0} rx={r + 30} ry={r + 6} o={0.25} />
      <rect x={r - 14} y={-26} width={74} height={52} rx={24} fill="#FFFFFF" stroke="#E2E5EA" strokeWidth={3} />
      <rect x={r + 6} y={-11} width={36} height={22} rx={11} fill={C.marmol} opacity={0.85} />
      <circle r={r} fill="#FFFFFF" />
      <circle r={r * 0.88} fill="#EEF0F3" />
      {nivel > 0 && (
        <g opacity={0.4 + 0.6 * Math.min(1, nivel * 2)}>
          <circle r={rr} fill={TE} />
          <circle r={rr * 0.62} cx={-8} cy={-8} fill={TE_LUZ} opacity={0.45} />
          <circle r={rr - 4} fill="none" stroke="#C85A74" strokeWidth={5} opacity={0.5} />
          <ellipse cx={-rr * 0.35} cy={-rr * 0.35 + Math.sin(t * 2) * 2} rx={rr * 0.3} ry={rr * 0.1} fill="#fff" opacity={0.3} transform={`rotate(-35 ${-rr * 0.35} ${-rr * 0.35})`} />
        </g>
      )}
      <circle r={r - 2} fill="none" stroke="#E6E8EC" strokeWidth={4} />
    </g>
  );
};

/** colador de malla con mango (el mango sale hacia `mango` grados); children = lo que queda dentro */
const Colador: React.FC<{ x: number; y: number; mango?: number; children?: React.ReactNode }> = ({ x, y, mango = 40, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <Sombra x={0} y={0} rx={110} o={0.15} />
    <g transform={`rotate(${mango})`}>
      <rect x={96} y={-12} width={230} height={24} rx={12} fill={C.acero} />
      <rect x={104} y={-6} width={210} height={6} rx={3} fill={C.aceroLuz} opacity={0.8} />
      <rect x={300} y={-16} width={70} height={32} rx={16} fill="#2E2E33" />
    </g>
    <circle r={100} fill="#D9DEE3" opacity={0.35} />
    <clipPath id="malla"><circle r={96} /></clipPath>
    <g clipPath="url(#malla)" opacity={0.55}>
      {Array.from({ length: 17 }, (_, i) => <line key={`a${i}`} x1={-100 + i * 12.5} y1={-100} x2={-100 + i * 12.5} y2={100} stroke={C.aceroOscuro} strokeWidth={2} />)}
      {Array.from({ length: 17 }, (_, i) => <line key={`b${i}`} x1={-100} y1={-100 + i * 12.5} x2={100} y2={-100 + i * 12.5} stroke={C.aceroOscuro} strokeWidth={2} />)}
    </g>
    <g clipPath="url(#malla)">{children}</g>
    <circle r={100} fill="none" stroke={C.acero} strokeWidth={12} />
    <circle r={104} fill="none" stroke={C.aceroLuz} strokeWidth={3} opacity={0.8} />
  </g>
);

/** reloj de cocina: el sector rojo de 15 minutos se va consumiendo */
const Reloj: React.FC<{ x: number; y: number; t: number; at: number; fin: number }> = ({ x, y, t, at, fin }) => {
  const p = pop(t, at, 0.35);
  if (p <= 0) return null;
  const u = k(t, at + 0.25, fin), ang = 90 * (1 - u), r = 58;
  const a1 = ((-90 + ang) * Math.PI) / 180;
  const sector = ang > 0.5 ? `M0 0 L0 ${-r} A${r} ${r} 0 0 1 ${(Math.cos(a1) * r).toFixed(1)} ${(Math.sin(a1) * r).toFixed(1)} Z` : "";
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <Sombra x={0} y={0} rx={82} o={0.25} />
      <circle r={80} fill={C.una} />
      <circle r={68} fill="#FBFAF5" />
      {sector && <path d={sector} fill={C.rojo} opacity={0.85} />}
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <line key={i} x1={Math.cos(a) * 60} y1={Math.sin(a) * 60} x2={Math.cos(a) * (i % 3 ? 54 : 48)} y2={Math.sin(a) * (i % 3 ? 54 : 48)} stroke={C.tinta} strokeWidth={i % 3 ? 2 : 4} strokeLinecap="round" />;
      })}
      <line x1={0} y1={0} x2={Math.cos(a1) * 50} y2={Math.sin(a1) * 50} stroke={C.tinta} strokeWidth={6} strokeLinecap="round" />
      <circle r={9} fill={C.tinta} />
      <rect x={-16} y={-96} width={32} height={20} rx={8} fill={C.unaOscura} />
    </g>
  );
};

// ---------- contenido de la olla (función pura de t) ----------
const R1 = rnd(41);
const FLORES = Array.from({ length: 20 }, (_, i) => { const a = R1() * 6.28, d = Math.sqrt(R1()) * 140; return { x: Math.cos(a) * d - 30, y: Math.sin(a) * d + 10, rot: R1() * 72, s: 0.9 + R1() * 0.35, at: T_FLOR + (i / 20) * 0.3 }; });
const CLAVOS = Array.from({ length: 9 }, (_, i) => { const a = R1() * 6.28, d = Math.sqrt(R1()) * 130; return { x: Math.cos(a) * d - 20, y: Math.sin(a) * d + 20, rot: R1() * 360, at: T_FLOR + 0.05 + (i / 9) * 0.3 }; });
const CASCARAS: [number, number, number][] = [[-70, -60, 20], [60, -80, -35], [90, 40, 70], [-40, 70, -10], [-110, 20, 95], [20, 120, 40]];

const tinte = (t: number) => 0.3 * k(t, T_AGUA + 0.2, T_FUEGO) + 0.7 * k(t, T_FUEGO, T_RELOJ + 0.9);
const hervor = (t: number) => k(t, T_FUEGO + 0.4, T_FUEGO + 1.2);

const EnOlla: React.FC<{ t: number }> = ({ t }) => {
  const agua = k(t, T_AGUA, T_AGUA_FIN);
  const giro = t > T_FUEGO ? (t - T_FUEGO) * 14 : 0;
  const flota = (i: number) => (agua > 0 ? Math.sin(t * 1.8 + i) * 4 * agua : 0);
  return (
    <g>
      {agua > 0 && <Salsa r={190} nivel={0.35 + 0.65 * outC(agua)} color={mezcla(AGUA, TE, tinte(t))} t={t} seed={5} />}
      <g transform={`rotate(${giro})`}>
        {CASCARAS.map(([x, y, r], i) => <TiraCascara key={`c${i}`} x={x + flota(i)} y={y - flota(i)} rot={r} l={110} dentro />)}
        {FLORES.map((f, i) => t > f.at && <Jamaica key={`f${i}`} x={f.x + flota(i + 3)} y={f.y + flota(i)} rot={f.rot + t * 5} s={f.s * lerp(1.5, 1, outC(k(t, f.at, f.at + 0.25)))} />)}
        {CLAVOS.map((c, i) => t > c.at && <Clavo key={`k${i}`} x={c.x - flota(i)} y={c.y + flota(i + 1)} rot={c.rot} s={lerp(1.5, 1, outC(k(t, c.at, c.at + 0.25)))} />)}
      </g>
      {hervor(t) > 0 && <Burbujas t={t} r={185} fuerza={hervor(t)} color="#F6C9D5" />}
    </g>
  );
};

// ---------- objetos que se mueven (funciones puras de t) ----------
const jarraPos = (t: number) => anima(t, [
  { t: esc("s03").s - 0.2, x: JARRA.x, y: JARRA.y, rot: 0 },
  { t: T_AGUA - 0.05, x: OLLA.x + 300, y: OLLA.y - 70, rot: -12 },
  { t: T_AGUA_FIN, x: OLLA.x + 300, y: OLLA.y - 70, rot: -18 },
  { t: T_AGUA_FIN + 0.6, x: JARRA.x, y: JARRA.y, rot: 0 },
]);
const nivelJarra = (t: number) => 1 - 0.7 * k(t, T_AGUA, T_AGUA_FIN);
const nivelTaza = (t: number) => outC(k(t, T_SIRVE + 0.15, T_LLENA));
const tazaPos = (t: number) => {
  const u = io(k(t, esc("s05").s, T_LISTO));
  return { x: TAZA.x - 70 * u, y: TAZA.y - 40 * u };
};

const Cocina: React.FC<{ t: number }> = ({ t }) => {
  const j = jarraPos(t), tz = tazaPos(t), nv = nivelTaza(t);
  const fuego = k(t, T_FUEGO - 0.2, T_FUEGO + 0.2);
  return (
    <g>
      <Trapo x={130} y={330} rot={-8} w={280} h={200} />
      <Tabla x={TABLA.x} y={TABLA.y} rot={-4} w={420} h={260} />
      <Cuchillo x={TABLA.x + 50} y={TABLA.y + 70} rot={-8} />
      <TiraCascara x={TABLA.x - 90} y={TABLA.y - 40} rot={-15} l={130} />
      <TiraCascara x={TABLA.x + 60} y={TABLA.y - 55} rot={10} l={120} />
      <Planta x={980} y={1620} t={t} />
      <Fogon x={OLLA.x} y={OLLA.y} w={640} h={600} fuegos={[[0, 0, 230]]} on={[fuego]} />
      <Olla x={OLLA.x} y={OLLA.y} t={t} r={205} agua={false}><EnOlla t={t} /></Olla>
      <Vapor t={t} x={OLLA.x} y={OLLA.y - 40} ancho={260} fuerza={hervor(t)} />
      <Reloj x={RELOJ.x} y={RELOJ.y} t={t} at={T_RELOJ} fin={esc("s03").e} />
      <Taza x={tz.x} y={tz.y} t={t} nivel={nv} />
      {nv > 0.3 && <Vapor t={t} x={tz.x} y={tz.y - 30} ancho={120} fuerza={k(nv, 0.3, 1) * 0.9} seed={5} />}
      <Jarra x={j.x} y={j.y} rot={j.rot} nivel={nivelJarra(t)} />
    </g>
  );
};

// ---------- S02 · ingredientes ----------
const ATS = [-0.3, -0.18, 0.4, 0.85];
const Dibujo: React.FC<{ tipo: string; nombre: string; color?: string; rot: number }> = ({ tipo, nombre, color, rot }) => {
  const n = nombre.toLowerCase();
  if (tipo === "platano" || n.includes("cáscara") || n.includes("cascara")) {
    return <g>{[[-50, -40, -20], [30, -10, 15], [-20, 50, -5]].map(([x, y, r], i) => <TiraCascara key={i} x={x * 1.25} y={y * 1.25} rot={r + rot} l={200} s={1.15} />)}</g>;
  }
  if (n.includes("jamaica")) {
    const R = rnd(7);
    return <Bol x={0} y={0} r={130} rot={rot}>{Array.from({ length: 26 }, (_, i) => { const a = R() * 6.28, d = Math.sqrt(R()) * 95; return <Jamaica key={i} x={Math.cos(a) * d} y={Math.sin(a) * d} rot={R() * 72} s={1.05} />; })}</Bol>;
  }
  if (n.includes("clavo")) {
    const R = rnd(9);
    return <Bol x={0} y={0} r={105} rot={rot}>{Array.from({ length: 26 }, (_, i) => { const a = R() * 6.28, d = Math.sqrt(R()) * 72; return <Clavo key={i} x={Math.cos(a) * d} y={Math.sin(a) * d} rot={R() * 360} s={1.1} />; })}</Bol>;
  }
  if (n.includes("agua")) return <Jarra x={0} y={0} rot={rot - 20} s={1.2} />;
  return <Ing tipo={tipo} color={color} x={0} y={0} s={1.5} rot={rot} />;
};
const S02: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s02");
  const ings = (GUION.ingredientes ?? []).slice(0, 4);
  const POS: [number, number, number][] = [[300, 540, -6], [790, 560, 10], [300, 880, 0], [790, 900, -10]];
  const cam = golpeZoom(deriva({ cx: 540, cy: 840, z: 1.06 }, t, e.s, e.e, 0.06), t, [e.s]);
  return (
    <Mundo cam={cam}>
      <Planta x={1010} y={1450} t={t} />
      <Trapo x={110} y={1380} rot={-10} />
      {ings.map((g, i) => {
        const [x, y, r] = POS[i], p = pop(t, e.s + ATS[i], 0.35);
        if (p <= 0) return null;
        return <g key={i} transform={`translate(${x} ${y + (1 - p) * 30}) scale(${p})`}><Dibujo tipo={g.tipo} nombre={g.nombre} color={g.color} rot={r} /></g>;
      })}
      {ings.map((g, i) => {
        const [x, y] = POS[i];
        const w = g.nombre.length * 21 + 44;
        const ini = i % 2 ? 1000 - w : 80;
        return <Etiqueta key={`e${i}`} t={t} at={e.s + ATS[i] + 0.2} x={x} y={y - (i < 2 ? 110 : 100)} texto={g.nombre} dx={ini + 6 - x} dy={i < 2 ? -70 : -35} />;
      })}
    </Mundo>
  );
};

// ---------- S03 · jamaica y clavos, el agua, el fuego y 15 minutos ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s03");
  const cam = golpeZoom(deriva(camara(t, [
    { t: e.s, cx: OLLA.x + 40, cy: OLLA.y + 130, z: 1.45 },
    { t: T_AGUA_FIN, cx: OLLA.x + 80, cy: OLLA.y + 120, z: 1.4 },
    { t: T_RELOJ, cx: OLLA.x + 150, cy: OLLA.y + 110, z: 1.28 },
  ]), t, e.s, e.e, 0.04), t, [e.s, T_FUEGO]);
  const resp = Math.sin(t * 2) * 6;
  // mano izquierda con un puñado de jamaica y clavos: con rot 35 las yemas quedan a (+103, -147) de la palma
  const mi = anima(t, [{ t: e.s - 0.3, x: 60, y: 1250, rot: 30 }, { t: T_FLOR, x: OLLA.x - 140, y: OLLA.y + 160, rot: 35 }, { t: T_FLOR + 0.6, x: -40, y: 1400, rot: 30 }]);
  // mano derecha en el asa de la jarra (con rot -30 las yemas quedan a (-85, -147) de la palma)
  const j = jarraPos(t), [ax, ay] = puntoJarra(j, 112), [px, py] = puntoJarra(j, -132);
  const enMano = t > e.s - 0.2 && t < T_AGUA_FIN + 0.6;
  // pulsar el mando del fogón (índice)
  const mf = anima(t, [{ t: T_FUEGO - 0.6, x: 1000, y: 1500, rot: -25 }, { t: T_FUEGO, x: OLLA.x + 200, y: OLLA.y + 400, rot: -25 }, { t: T_FUEGO + 0.6, x: 1000, y: 1550, rot: -25 }]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Chorro x1={px} y1={py} x2={OLLA.x + 60} y2={OLLA.y - 10} u={k(t, T_AGUA - 0.05, T_AGUA_FIN + 0.1)} color="#8FC8E2" ancho={26} />
      {enMano && <Mano x={ax + 85} y={ay + 147 + resp * 0.5} rot={-30} cierra={0.7} />}
      {t > e.s - 0.3 && t < T_FLOR + 0.6 && <>
        <Mano x={mi.x} y={mi.y + resp} rot={mi.rot} lado="izq" cierra={t < T_FLOR ? 0.65 : 0.1} />
        {t < T_FLOR && <g>
          {[[0, 0, 10], [34, -16, 40], [-20, -30, 60], [14, -44, 20]].map(([dx, dy, r], i) => <Jamaica key={i} x={mi.x + 100 + dx} y={mi.y - 150 + dy + resp} rot={r} s={1.1} />)}
          <Clavo x={mi.x + 130} y={mi.y - 130 + resp} rot={40} />
          <Clavo x={mi.x + 80} y={mi.y - 175 + resp} rot={-30} />
        </g>}
      </>}
      {t > T_FUEGO - 0.6 && t < T_FUEGO + 0.6 && <Mano x={mf.x} y={mf.y} rot={mf.rot} cierra={0.9} indice={0} />}
    </Mundo>
  );
};

// ---------- S04 · colar y pasar a la taza ----------
const ROT_CUCH = 140, A_CUCH = (ROT_CUCH * Math.PI) / 180;
const S04: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s04");
  const cam = golpeZoom(deriva(camara(t, [
    { t: e.s, cx: 640, cy: 1150, z: 1.15 },
    { t: T_SIRVE + 0.4, cx: 720, cy: 1180, z: 1.25 },
    { t: e.e, cx: TAZA.x - 40, cy: TAZA.y + 120, z: 1.4 },
  ]), t, e.s, e.e, 0.03), t, [e.s, T_SIRVE]);
  const resp = Math.sin(t * 2) * 6;
  // colador sobre la taza, sujeto por la mano derecha; al final se retira con lo colado
  const col = anima(t, [{ t: e.s, x: TAZA.x, y: TAZA.y }, { t: T_LLENA + 0.15, x: TAZA.x, y: TAZA.y }, { t: e.e + 0.2, x: TAZA.x + 380, y: TAZA.y + 420 }]);
  const MG = 40, am = (MG * Math.PI) / 180;
  const gx = col.x + 320 * Math.cos(am), gy = col.y + 320 * Math.sin(am);
  // cucharón (mano izquierda): la cabeza va de la olla al colador
  const h = anima(t, [{ t: e.s, x: OLLA.x + 60, y: OLLA.y + 20 }, { t: T_SIRVE, x: TAZA.x - 70, y: TAZA.y - 70 }, { t: T_LLENA, x: TAZA.x - 75, y: TAZA.y - 75 }, { t: e.e + 0.3, x: TAZA.x - 420, y: TAZA.y + 260 }]);
  const cx = h.x + 120 * Math.cos(A_CUCH), cy = h.y + 120 * Math.sin(A_CUCH);
  const mx = cx + 230 * Math.cos(A_CUCH), my = cy + 230 * Math.sin(A_CUCH);
  const vierte = k(t, T_SIRVE, T_LLENA);
  const solidos = k(t, T_SIRVE + 0.05, T_SIRVE + 0.7);
  const R = rnd(55);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Colador x={col.x} y={col.y} mango={MG}>
        {vierte > 0 && vierte < 1 && <circle r={90} fill={TE} opacity={0.35} />}
        {Array.from({ length: 12 }, (_, i) => {
          const a = R() * 6.28, d = Math.sqrt(R()) * 70, rot = R() * 360, at = i / 12;
          if (solidos <= at) return null;
          return i % 4 === 0 ? <TiraCascara key={i} x={Math.cos(a) * d} y={Math.sin(a) * d} rot={rot} l={80} dentro />
            : i % 4 === 1 ? <Clavo key={i} x={Math.cos(a) * d} y={Math.sin(a) * d} rot={rot} />
            : <Jamaica key={i} x={Math.cos(a) * d} y={Math.sin(a) * d} rot={rot} />;
        })}
      </Colador>
      <Mano x={gx + 85} y={gy + 147 + resp * 0.5} rot={-30} cierra={0.75} />
      <Chorro x1={h.x} y1={h.y} x2={TAZA.x - 20} y2={TAZA.y - 20} u={k(t, T_SIRVE - 0.05, T_LLENA + 0.1)} color={TE} ancho={24} />
      <Cae t={t} a={T_SIRVE} b={T_SIRVE + 0.5} x={TAZA.x - 20} y={TAZA.y - 10} ancho={120} color={JAM} tam={14} n={14} seed={4} />
      <Mano x={mx - 30} y={my + 80 + resp} rot={40} lado="izq" cierra={0.7} />
      <Cuchara x={cx} y={cy} rot={ROT_CUCH} acero />
      {vierte < 0.9 && <circle cx={h.x} cy={h.y} r={38 * (1 - vierte)} fill={TE} opacity={0.9} />}
    </Mundo>
  );
};

// ---------- S05 · la taza lista ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s05");
  const tz = tazaPos(t);
  const cam = golpeZoom(deriva({ cx: tz.x, cy: tz.y + 100, z: 1.65 }, t, e.s, e.e + 0.3, 0.07), t, [e.s, T_LISTO]);
  const resp = Math.sin(t * 2) * 6;
  const entra = outC(k(t, e.s - 0.2, e.s + 0.35));
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Mano x={tz.x - 250 - 200 * (1 - entra)} y={tz.y + 100 + 200 * (1 - entra) + resp} rot={70} lado="izq" cierra={0.45} />
      <Mano x={tz.x + 260 + 200 * (1 - entra)} y={tz.y + 100 + 200 * (1 - entra) - resp} rot={-70} cierra={0.45} />
      <Destello t={t} at={T_LISTO} x={tz.x - 40} y={tz.y - 40} s={1.4} />
      <Destello t={t} at={T_LISTO + 0.15} x={tz.x + 55} y={tz.y + 35} s={1} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...ATS.map((d) => ({ s: "pop" as Sfx, t: esc("s02").s + d, v: 0.7 })),
  { s: "whoosh", t: esc("s03").s, v: 0.5 },
  { s: "pop", t: T_FLOR, v: 0.6 },
  { s: "chorrito", t: T_AGUA, v: 1 },
  { s: "click", t: T_FUEGO, v: 0.8 },
  { s: "hervor", t: T_FUEGO + 0.4, v: 0.9 },
  { s: "tic", t: T_RELOJ, v: 0.8 },
  { s: "whoosh", t: esc("s04").s, v: 0.5 },
  { s: "chorrito", t: T_SIRVE, v: 1 },
  { s: "ding", t: T_LISTO, v: 0.9 },
];
