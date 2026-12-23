// «Mango con chile, limón y sal»: escenas de la receta (cocina fija, la cámara se mueve por ella).
// El gancho (s01) y el cierre (s08) los pone el motor con DR. Salud a cámara; aquí solo hay un plano de reserva.
import React from "react";
import {
  Mundo, Cam, Salsa, camara, golpeZoom, deriva, Mano, Trocitos, Tabla, Cuchillo, Planta, Trapo,
  Cuchara, Bol, Ing, Cae, Destello, Etiqueta, C, GUION, V, esc, en, k, io, outC, lerp, pop, anima, remolino, vaiven, rnd, puntaIndice,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- paleta propia ----------
const MANGO = "#F7A823", MANGO_LUZ = "#FFC94A", MANGO_OSC = "#DE8A14";
const ENCHILADO = "#E5622C";
const CHILE = "#C8321F", CHILE_OSC = "#93210F";
const GOTA = "#FFE45C";

// ---------- posiciones fijas de la cocina ----------
const BOL = { x: 540, y: 700 }, R_BOL = 250, RI = R_BOL * 0.84;
const TABLA = { x: 540, y: 1310 };
const MANGO_C = { x: TABLA.x - 10, y: TABLA.y - 10 }; // centro del mango pelado sobre la tabla
const LIM = { x: 165, y: 1030 }, LIMH = { x: 250, y: 1140 };
const CHILE_P = { x: 905, y: 1060 };
const SAL_P = { x: 150, y: 430 };
const PLANTA = { x: 950, y: 390 };

// ---------- tiempos (todos salen de la voz) ----------
const T_CORTE = V("s03a").s + 0.1, T_CORTE_FIN = en("s03b", 0.5);
const T_EMP0 = V("s04a").s - 0.15, T_EMP1 = V("s04a").s + 0.6;
const T_LIM = V("s05a").s + 0.15, T_LIM_FIN = V("s05a").e + 0.2;
const T_SENALA = en("s05b", 0.45);                                  // «pegamento»
const T_CHILE = en("s06a", 0.27), T_CHILE_FIN = en("s06a", 0.65);    // «chile»
const T_SAL = en("s06a", 0.86), T_SAL_FIN = V("s06a").e + 0.3;       // «sal»
const T_CHILE2 = en("s06b", 0.12), T_CHILE2_FIN = en("s06b", 0.85);  // «…picar demasiado»
const T_MEZ = V("s07a").s - 0.05, T_LISTO = en("s07a", 0.63);        // «listo»

// ---------- ayudas ----------
const rad = (g: number) => (g * Math.PI) / 180;
/** palma de una mano cuyos dedos agarran el punto (px, py) con giro rot */
const agarra = (px: number, py: number, rot: number, d = 165) => ({ x: px - Math.sin(rad(rot)) * d, y: py + Math.cos(rad(rot)) * d, rot });
/** cámara que deja el punto p en la mitad de arriba (≈ 780 en pantalla) */
const enP = (p: { x: number; y: number }, z: number, dx = 0, dy = 0, r = 0): Cam => ({ cx: p.x + dx, cy: p.y + 180 / z + dy, z, r });
const enBol = (z: number, dx = 0, dy = 0, r = 0) => enP(BOL, z, dx, dy, r);
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mezcla = (a: string, b: string, u: number) => {
  const A = hex(a), B = hex(b);
  return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], u))).join(",")})`;
};

// ---------- los cubos de mango (posición y aspecto: función pura de t) ----------
const RX = 178, RY = 112;
type Dato = { tx: number; ty: number; bx: number; by: number; rot: number; f: number; manchas: [number, number][] };
const CUBOS: Dato[] = (() => {
  const R = rnd(17), out: Dato[] = [];
  for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) {
    const x = -160 + i * 40, y = -80 + j * 40;
    if ((x / RX) ** 2 + (y / RY) ** 2 > 0.9) continue;
    out.push({ tx: MANGO_C.x + x, ty: MANGO_C.y + y, bx: 0, by: 0, rot: (R() - 0.5) * 14, f: 0.6 + R() * 0.5, manchas: Array.from({ length: 9 }, () => [(R() - 0.5) * 30, (R() - 0.5) * 30] as [number, number]) });
  }
  // sitio de cada cubo en el bol: un montón que llena el fondo
  const n = out.length;
  out.forEach((c, i) => {
    const a = i * 2.399 + R() * 0.3, d = Math.sqrt((i + 0.5) / n) * RI * 0.64;
    c.bx = Math.cos(a) * d; c.by = Math.sin(a) * d;
  });
  return out;
})();
const cutX = (t: number) => lerp(MANGO_C.x + RX, MANGO_C.x - RX, k(t, T_CORTE, T_CORTE_FIN));
const puntaEmpuje = (t: number) => lerp(TABLA.y + 150, TABLA.y - 230, k(t, T_EMP0, T_EMP1));
const salida = (c: Dato) => T_EMP0 + ((TABLA.y + 150 - (c.ty + 30)) / 380) * (T_EMP1 - T_EMP0);
const giroDe = (t: number) => (t < T_MEZ ? 0 : (Math.min(t, T_LISTO) - T_MEZ) * 430 + Math.max(0, t - T_LISTO) * 8);

/** un cubito de mango visto desde arriba */
const Cubo: React.FC<{ x: number; y: number; rot: number; s?: number; brillo: number; chile: number; manchas: [number, number][] }> = ({ x, y, rot, s = 1, brillo, chile, manchas }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-15} y={-13} width={38} height={38} rx={9} fill="#5a3a1a" opacity={0.25} />
    <rect x={-19} y={-19} width={38} height={38} rx={9} fill={mezcla(MANGO, ENCHILADO, chile * 0.8)} stroke={mezcla(MANGO_OSC, CHILE_OSC, chile * 0.6)} strokeWidth={3} />
    <rect x={-13} y={-14} width={20} height={9} rx={4.5} fill={mezcla(MANGO_LUZ, "#F58A4E", chile * 0.7)} opacity={0.9} />
    {chile > 0 && manchas.map(([mx, my], i) => <circle key={i} cx={mx} cy={my} r={1.8 + (i % 3) * 0.7} fill={i % 3 ? CHILE : CHILE_OSC} opacity={chile * 0.9} />)}
    {brillo > 0 && <ellipse cx={-6} cy={-8} rx={8} ry={4} fill="#fff" opacity={0.75 * brillo * (1 - 0.6 * chile)} transform="rotate(-30 -6 -8)" />}
    {brillo > 0 && <circle cx={9} cy={7} r={3} fill="#fff" opacity={0.8 * brillo} />}
  </g>
);

const LosCubos: React.FC<{ t: number }> = ({ t }) => {
  const g = rad(giroDe(t)), brillo = k(t, T_LIM, T_LIM_FIN), chile = io(k(t, T_MEZ, T_LISTO));
  const vis = CUBOS.map((c, i) => {
    if (t < T_CORTE || cutX(t) > c.tx - 20) return null;
    const u = io(k(t, salida(c), salida(c) + 0.38));
    const a = g * c.f, cs = Math.cos(a), sn = Math.sin(a);
    const bx = BOL.x + c.bx * cs - c.by * sn, by = BOL.y + c.bx * sn + c.by * cs;
    return { i, c, x: lerp(c.tx, bx, u), y: lerp(c.ty, by, u) - Math.sin(u * Math.PI) * 40, s: 1 + u * 0.3 + Math.sin(u * Math.PI) * 0.3, rot: c.rot + u * 40 + (a * 180) / Math.PI };
  }).filter(Boolean) as { i: number; c: Dato; x: number; y: number; s: number; rot: number }[];
  vis.sort((p, q) => p.s - q.s || p.y - q.y);
  return <g>{vis.map((v) => <Cubo key={v.i} x={v.x} y={v.y} rot={v.rot} s={v.s} brillo={brillo} chile={chile} manchas={v.c.manchas} />)}</g>;
};

/** montón de chile (y la sal) encima de los cubos antes de mezclar */
/** jugo de limón (y luego chile) que moja el fondo del bol */
const Fondo: React.FC<{ t: number }> = ({ t }) => {
  const m = io(k(t, T_MEZ, T_LISTO)), b = k(t, T_LIM, T_LIM_FIN);
  if (b <= 0) return null;
  return (
    <g transform={`translate(${BOL.x} ${BOL.y}) rotate(${giroDe(t) * 0.5})`} opacity={0.35 + 0.35 * b + 0.3 * m}>
      <Salsa r={RI} nivel={0.5 + 0.28 * b} color={mezcla("#FFF0A0", "#E0603A", m)} t={t} seed={4} brillo={false} />
      {m > 0 && <Trocitos r={RI * 0.72} n={120} u={m} color={CHILE} tam={6} seed={44} />}
    </g>
  );
};
const Monton: React.FC<{ t: number }> = ({ t }) => {
  const u = 0.55 * k(t, T_CHILE, T_CHILE_FIN + 0.3) + 0.45 * k(t, T_CHILE2, T_CHILE2_FIN + 0.3);
  const sal = k(t, T_SAL, T_SAL_FIN + 0.2), m = io(k(t, T_MEZ, T_LISTO));
  if (u <= 0 || m >= 1) return null;
  return (
    <g transform={`translate(${BOL.x} ${BOL.y}) rotate(${giroDe(t) * 0.8})`} opacity={1 - m}>
      <Trocitos r={70} n={260} u={u} color={CHILE} tam={14} seed={5} />
      <Trocitos r={115} n={180} u={u} color={CHILE} tam={10} seed={6} />
      <Trocitos r={130} n={90} u={u} color={CHILE_OSC} tam={9} seed={8} />
      <g transform="translate(-30 30)"><Trocitos r={70} n={40} u={sal} color="#FFFFFF" tam={8} seed={13} /></g>
    </g>
  );
};

// ---------- dibujos propios (SVG simple, vistos desde arriba) ----------
/** mango pelado sobre la tabla; se recorta a la izquierda del corte */
const MangoPelado: React.FC<{ t: number }> = ({ t }) => {
  if (t > T_CORTE_FIN + 0.05) return null;
  const xc = t < T_CORTE ? MANGO_C.x + RX + 40 : cutX(t);
  return (
    <g>
      <clipPath id="cortado"><rect x={MANGO_C.x - RX - 40} y={MANGO_C.y - RY - 40} width={Math.max(0, xc - (MANGO_C.x - RX - 40))} height={RY * 2 + 80} /></clipPath>
      <g clipPath="url(#cortado)">
        <ellipse cx={MANGO_C.x + 8} cy={MANGO_C.y + 10} rx={RX} ry={RY} fill="#5a3a1a" opacity={0.22} />
        <ellipse cx={MANGO_C.x} cy={MANGO_C.y} rx={RX} ry={RY} fill={MANGO} stroke={MANGO_OSC} strokeWidth={4} />
        <ellipse cx={MANGO_C.x - 10} cy={MANGO_C.y - 6} rx={RX * 0.78} ry={RY * 0.7} fill={MANGO_LUZ} opacity={0.55} />
        {[-0.5, -0.15, 0.2, 0.5].map((f, i) => <path key={i} d={`M${MANGO_C.x - RX * 0.8} ${MANGO_C.y + RY * f} q${RX * 0.8} ${-14} ${RX * 1.6} 0`} fill="none" stroke={MANGO_OSC} strokeWidth={2.5} opacity={0.35} />)}
        <ellipse cx={MANGO_C.x - 60} cy={MANGO_C.y - 50} rx={44} ry={14} fill="#fff" opacity={0.35} transform={`rotate(-12 ${MANGO_C.x - 60} ${MANGO_C.y - 50})`} />
      </g>
    </g>
  );
};
/** tiras de cáscara de mango en una esquina de la tabla */
const Cascara: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M-60 -10 C-30 -40 30 -40 60 -18 C30 -22 -20 -16 -60 -10Z" fill="#7FA83A" stroke="#5E8A2A" strokeWidth={3} />
    <path d="M-50 20 C-20 0 40 0 66 16 C30 16 -10 22 -50 20Z" fill="#E8402E" stroke="#B9301F" strokeWidth={3} opacity={0.9} />
    <path d="M-40 -2 C-10 -14 30 -12 52 0" fill="none" stroke={MANGO} strokeWidth={6} strokeLinecap="round" />
  </g>
);
/** medio limón visto por la cáscara (como cuando se exprime boca abajo) */
const LimonDorso: React.FC<{ x: number; y: number; s?: number; aprieta?: number }> = ({ x, y, s = 1, aprieta = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + aprieta * 0.06)} ${s * (1 - aprieta * 0.08)})`}>
    <circle r={60} fill={C.limonOscuro} />
    <circle r={52} fill={C.limon} />
    <circle cx={6} cy={4} r={9} fill={C.limonOscuro} opacity={0.7} />
    <ellipse cx={-20} cy={-20} rx={22} ry={10} fill="#fff" opacity={0.4} transform="rotate(-35 -20 -20)" />
  </g>
);
/** cuenco de chile en polvo (con una guindilla al lado) */
const CuencoChile: React.FC<{ x: number; y: number; s?: number; u?: number }> = ({ x, y, s = 1, u = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Ing tipo="bol" x={0} y={0} s={1} color={CHILE} />
    {u > 0 && <circle cx={20} cy={-10} r={18 * u} fill={CHILE_OSC} opacity={0.4} />}
  </g>
);

/** dibujo de un ingrediente para la escena de ingredientes */
const IngDibujo: React.FC<{ nombre: string; tipo: string; color?: string; rot: number }> = ({ nombre, tipo, color, rot }) => {
  if (tipo === "mango") return <g><Ing tipo="mango" x={0} y={0} s={1.65} rot={rot} /><path d="M70 -90 q24 -20 50 -12" stroke="#5E8A2A" strokeWidth={10} fill="none" strokeLinecap="round" /></g>;
  if (tipo === "limon") return <g><Ing tipo="limon" x={-30} y={-10} s={1.25} rot={rot} /><Ing tipo="limonMitad" x={75} y={55} s={0.85} /></g>;
  if (tipo === "guindilla" || nombre.includes("chile")) return <g><CuencoChile x={-20} y={0} s={1.35} /><Ing tipo="guindilla" x={60} y={100} s={0.75} rot={-20} /></g>;
  return <Ing tipo={tipo} color={color} x={0} y={0} s={1.4} rot={rot} />;
};

// ---------- el cuchillo y la mitad de limón: funciones puras de t ----------
const posCuchillo = (t: number) => {
  if (t < T_CORTE_FIN) {
    const ch = t > T_CORTE ? Math.max(0, Math.sin((t - T_CORTE) * 3 * Math.PI * 2)) : 0;
    return { x: Math.min(cutX(t), MANGO_C.x + RX + 10) + 6, y: TABLA.y + 70 - ch * 14, rot: 90, s: 1 + ch * 0.04 };
  }
  const u = io(k(t, T_CORTE_FIN, T_CORTE_FIN + 0.6));
  return { x: lerp(MANGO_C.x - RX + 6, TABLA.x + 245, u), y: lerp(TABLA.y + 70, TABLA.y + 30, u), rot: lerp(90, 84, u), s: 1 };
};
const posLimon = (t: number) => anima(t, [
  { t: esc("s05").s, x: LIMH.x, y: LIMH.y }, { t: T_LIM - 0.05, x: BOL.x - 40, y: BOL.y - 40 },
  { t: T_LIM_FIN, x: BOL.x - 40, y: BOL.y - 40 }, { t: T_LIM_FIN + 0.55, x: LIMH.x, y: LIMH.y },
]);

/** la cocina fija. `tc` = momento del contenido (para el plano de reserva con el mango ya hecho) */
const Cocina: React.FC<{ t: number; tc?: number }> = ({ t, tc }) => {
  const c = tc ?? t, cu = posCuchillo(c);
  const enMano = c > esc("s05").s && c < T_LIM_FIN + 0.55;
  return (
    <g>
      <Trapo x={150} y={1690} rot={-6} w={280} h={220} color="#D9472E" />
      <Planta x={PLANTA.x} y={PLANTA.y} t={t} />
      <Ing tipo="sal" x={SAL_P.x} y={SAL_P.y} s={1.05} />
      <CuencoChile x={CHILE_P.x} y={CHILE_P.y} s={1.05} />
      <Ing tipo="guindilla" x={CHILE_P.x - 10} y={CHILE_P.y + 140} s={0.7} rot={-15} />
      <Ing tipo="limon" x={LIM.x} y={LIM.y} s={1} rot={20} />
      {!enMano && (c > T_LIM_FIN ? <LimonDorso x={LIMH.x} y={LIMH.y} s={0.95} aprieta={0.6} /> : <Ing tipo="limonMitad" x={LIMH.x} y={LIMH.y} s={0.95} />)}
      <Tabla x={TABLA.x} y={TABLA.y} w={560} h={350} />
      <Cascara x={TABLA.x + 130} y={TABLA.y + 125} />
      <MangoPelado t={c} />
      <Bol x={BOL.x} y={BOL.y} r={R_BOL} color="#E9783E" />
      <Fondo t={c} />
      <LosCubos t={c} />
      <Monton t={c} />
      {/* el cuchillo vuelve a la tabla cuando acaba de cortar (durante el corte lo dibuja S03, después de la mano) */}
      {c >= T_CORTE_FIN && <Cuchillo x={cu.x} y={cu.y} rot={cu.rot} />}
    </g>
  );
};

// ---------- S02 · ingredientes ----------
const ATS = [-0.3, -0.2, 0.2, 0.45];
const S02: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s02");
  const ings = (GUION.ingredientes ?? []).slice(0, 4);
  const POS: [number, number, number][] = [[290, 470, -12], [790, 480, -8], [290, 800, 0], [790, 810, 6]];
  const cam = golpeZoom(deriva({ cx: 540, cy: 760, z: 1.0 }, t, e.s - 0.3, e.e, 0.07), t, [e.s]);
  return (
    <Mundo cam={cam}>
      <Planta x={1010} y={1330} t={t} />
      <Trapo x={90} y={1290} rot={-10} color="#D9472E" />
      {ings.map((g, i) => {
        const [x, y, r] = POS[i], p = pop(t, e.s + ATS[i], 0.35);
        if (p <= 0) return null;
        return <g key={i} transform={`translate(${x} ${y + (1 - p) * 30}) scale(${p})`}><IngDibujo nombre={g.nombre} tipo={g.tipo} color={g.color} rot={r} /></g>;
      })}
      {ings.map((g, i) => {
        const [x, y] = POS[i];
        const w = g.nombre.length * 21 + 44;
        const ini = i % 2 ? 1020 - w : 60;
        return <Etiqueta key={`e${i}`} t={t} at={e.s + ATS[i] + 0.15} x={x} y={y - 115} texto={g.nombre} dx={ini + 6 - x} dy={-40} />;
      })}
    </Mundo>
  );
};

// ---------- S03 · cortar el mango en cubos ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s03"), peq = V("s03b").s;
  const cam = golpeZoom(camara(t, [
    { t: e.s, ...enP(TABLA, 1.45) }, { t: peq - 0.1, ...enP(TABLA, 1.55, 20) },
    { t: peq + 0.3, ...enP(TABLA, 1.9, 70, -20) }, { t: e.e, ...enP(TABLA, 1.98, 60, -20) },
  ]), t, [e.s, peq]);
  const resp = Math.sin(t * 2) * 6;
  const entra = outC(k(t, e.s - 0.25, e.s + 0.3)), off = (1 - entra) * 380;
  const cu = posCuchillo(t);
  // mano derecha en el mango del cuchillo (el mango del cuchillo queda debajo de la hoja)
  const sale = io(k(t, T_CORTE_FIN, T_CORTE_FIN + 0.6));
  const md = agarra(cu.x + 8, cu.y + 120, -12, 120);
  // mano izquierda sujeta la parte del mango que falta por cortar y se retira al final
  const ret = io(k(t, lerp(T_CORTE, T_CORTE_FIN, 0.62), lerp(T_CORTE, T_CORTE_FIN, 0.9)));
  const mi = agarra(MANGO_C.x - 95, MANGO_C.y - 20, 34, 150);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <g transform={`translate(${-ret * 420} ${ret * 520 + off})`}>
        <Mano {...mi} lado="izq" y={mi.y + resp} cierra={0.45} abre={0.2} />
      </g>
      {t < T_CORTE_FIN && (
        <g transform={`translate(${off * 0.4} ${off})`}>
          <Mano {...md} y={md.y + resp * 0.5} cierra={0.75} />
          <Cuchillo x={cu.x} y={cu.y} rot={cu.rot} s={cu.s} />
        </g>
      )}
      {t >= T_CORTE_FIN && sale < 1 && <Mano x={md.x + sale * 300} y={md.y + sale * 600 + resp} rot={-25} cierra={0.6} />}
      <Destello t={t} at={T_CORTE_FIN + 0.1} x={MANGO_C.x + 60} y={MANGO_C.y - 60} s={0.9} />
    </Mundo>
  );
};

// ---------- S04 · los cubos al bol ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s04");
  const cam = golpeZoom(deriva({ cx: 540, cy: 1024, z: 1.05 }, t, e.s, e.e, 0.07), t, [e.s]);
  const tip = puntaEmpuje(t), resp = Math.sin(t * 2) * 6;
  const fuera = io(k(t, T_EMP1 + 0.05, e.e + 0.3));
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Mano x={TABLA.x + 30 + fuera * 260} y={tip + 205 + fuera * 520 + resp} rot={-12} cierra={0.12} abre={0.15} />
    </Mundo>
  );
};

// ---------- S05 · exprimir el limón (el pegamento del chile) ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s05"), ojo = V("s05b").s;
  const cam = golpeZoom(camara(t, [
    { t: e.s, ...enBol(1.35, -40) }, { t: T_LIM, ...enBol(1.5, -30) }, { t: ojo - 0.05, ...enBol(1.55) },
    { t: ojo + 0.35, ...enBol(1.9, 30, -10) }, { t: e.e, ...enBol(1.98, 30, -10) },
  ]), t, [e.s, ojo]);
  const resp = Math.sin(t * 2) * 6;
  const L = posLimon(t);
  const apr = t > T_LIM && t < T_LIM_FIN ? 0.5 + 0.5 * vaiven(t, 2.2) : 0;
  const mi = agarra(L.x, L.y, 32, 140);
  const lleva = t < T_LIM_FIN + 0.55;
  // al decir «pegamento», el índice toca un cubo brillante
  const dian = CUBOS[Math.floor(CUBOS.length * 0.3)];
  const blanco = { x: BOL.x + dian.bx, y: BOL.y + dian.by };
  const pr = -30, [px, py] = puntaIndice({ x: 0, y: 0, rot: pr });
  const ent = outC(k(t, T_SENALA - 0.45, T_SENALA)), toca = Math.max(0, Math.sin(k(t, T_SENALA, T_SENALA + 0.5) * Math.PI)) * 10;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_LIM} b={T_LIM_FIN} x={BOL.x - 30} y={BOL.y + 10} ancho={190} color={GOTA} tam={15} n={55} seed={4} />
      {lleva && <>
        <Mano {...mi} lado="izq" y={mi.y + resp * 0.6} cierra={0.5 + apr * 0.3} pulgar={apr * 0.5} />
        <LimonDorso x={L.x} y={L.y} aprieta={apr} />
      </>}
      {t > T_SENALA - 0.45 && <Mano x={blanco.x - px + (1 - ent) * 300} y={blanco.y - py + (1 - ent) * 520 + toca + resp * 0.4} rot={pr} cierra={0.9} indice={0} />}
      <Destello t={t} at={T_SENALA} x={blanco.x + 20} y={blanco.y - 20} s={0.8} />
    </Mundo>
  );
};

// ---------- S06 · chile y una pizca de sal ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s06"), mucho = V("s06b").s;
  const cam = golpeZoom(camara(t, [
    { t: e.s, ...enBol(1.4) }, { t: T_SAL - 0.2, ...enBol(1.5, 20) }, { t: mucho - 0.05, ...enBol(1.52, -10) },
    { t: mucho + 0.35, ...enBol(1.88, 0, -10, 3) }, { t: e.e, ...enBol(1.98, 0, -10, 4) },
  ]), t, [e.s, mucho]);
  const resp = Math.sin(t * 2) * 6;
  // mano derecha con una pizca de chile: espolvorea, se aparta un poco y vuelve a echar más
  const echa = (t > T_CHILE && t < T_CHILE_FIN) || (t > T_CHILE2 && t < T_CHILE2_FIN);
  const fr = echa ? vaiven(t, 5) * 10 : 0;
  const tipC = anima(t, [
    { t: e.s - 0.1, x: BOL.x + 330, y: BOL.y + 560 }, { t: T_CHILE - 0.05, x: BOL.x + 40, y: BOL.y - 50 },
    { t: T_CHILE_FIN, x: BOL.x + 30, y: BOL.y - 30 }, { t: T_CHILE_FIN + 0.4, x: BOL.x + 250, y: BOL.y + 150 },
    { t: T_CHILE2 - 0.1, x: BOL.x + 40, y: BOL.y - 60 }, { t: T_CHILE2_FIN, x: BOL.x + 20, y: BOL.y - 30 },
    { t: e.e + 0.2, x: BOL.x + 330, y: BOL.y + 560 },
  ]);
  const mc = agarra(tipC.x + fr, tipC.y, -35, 175);
  // mano izquierda con la sal
  const tipS = anima(t, [
    { t: T_SAL - 0.45, x: BOL.x - 380, y: BOL.y + 600 }, { t: T_SAL - 0.05, x: BOL.x - 50, y: BOL.y + 20 },
    { t: T_SAL_FIN, x: BOL.x - 40, y: BOL.y + 30 }, { t: T_SAL_FIN + 0.45, x: BOL.x - 380, y: BOL.y + 600 },
  ]);
  const ms = agarra(tipS.x + (t > T_SAL && t < T_SAL_FIN ? vaiven(t, 5) * 8 : 0), tipS.y, 35, 175);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_CHILE} b={T_CHILE_FIN} x={BOL.x} y={BOL.y} ancho={180} color={CHILE} tam={9} n={50} seed={21} />
      <Cae t={t} a={T_CHILE2} b={T_CHILE2_FIN} x={BOL.x + 10} y={BOL.y + 10} ancho={220} color={CHILE} tam={9} n={60} seed={23} />
      <Cae t={t} a={T_SAL} b={T_SAL_FIN} x={BOL.x - 30} y={BOL.y + 30} ancho={130} color="#FFFFFF" tam={8} n={26} seed={27} />
      {t > T_SAL - 0.45 && t < T_SAL_FIN + 0.45 && <Mano {...ms} lado="izq" y={ms.y + resp} cierra={0.85} pulgar={0.9} />}
      <Mano {...mc} y={mc.y + resp} cierra={0.85} pulgar={0.9} />
    </Mundo>
  );
};

// ---------- S07 · mezclar y listo ----------
const S07: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s07");
  const cam = golpeZoom(camara(t, [{ t: e.s, ...enBol(1.45, 0, 10) }, { t: T_LISTO, ...enBol(1.58) }, { t: e.e, ...enBol(1.7) }]), t, [e.s, T_LISTO]);
  const ent = outC(k(t, e.s - 0.2, e.s + 0.25)), sale = io(k(t, T_LISTO, T_LISTO + 0.45));
  const [rx, ry] = t > T_MEZ ? remolino(t, 80 * (1 - sale), 1.6) : [0, 0];
  const cab = { x: BOL.x + rx, y: BOL.y + ry };
  const cr = 35, ux = Math.cos(rad(cr)), uy = Math.sin(rad(cr));
  const o = { x: cab.x + ux * 120 + (1 - ent + sale) * 320, y: cab.y + uy * 120 + (1 - ent + sale) * 380 };
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Mano x={o.x + ux * 300} y={o.y + uy * 300 + Math.sin(t * 2) * 6} rot={-55} cierra={0.75} />
      <Cuchara x={o.x} y={o.y} rot={cr} />
      <Destello t={t} at={T_LISTO} x={BOL.x - 90} y={BOL.y - 80} s={1.4} />
      <Destello t={t} at={T_LISTO + 0.12} x={BOL.x + 100} y={BOL.y + 50} s={1.1} />
      <Destello t={t} at={T_LISTO + 0.24} x={BOL.x + 170} y={BOL.y - 150} s={1.2} />
      <Destello t={t} at={T_LISTO + 0.34} x={BOL.x - 160} y={BOL.y + 140} s={0.9} />
    </Mundo>
  );
};

// ---------- plano de reserva (gancho y cierre los pone el motor) ----------
const Terminado: React.FC<{ t: number }> = ({ t }) => (
  <Mundo cam={deriva(enBol(1.35), t, 0, 30, 0.05)}>
    <Cocina t={t} tc={T_LISTO + 2} />
  </Mundo>
);

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: Terminado, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: Terminado };

const CORTES = Array.from({ length: 12 }, (_, n) => T_CORTE + (0.25 + n) / 3).filter((x) => x < T_CORTE_FIN);
export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...ATS.slice(0, (GUION.ingredientes ?? []).length).map((a) => ({ s: "pop" as Sfx, t: esc("s02").s + a, v: 0.7 })),
  { s: "whoosh", t: esc("s03").s - 0.1, v: 0.5 },
  ...CORTES.map((x) => ({ s: "corte" as Sfx, t: x, v: 0.6 })),
  { s: "whoosh", t: T_EMP0 + 0.1, v: 0.5 },
  ...[0.3, 0.55, 0.8].map((f) => ({ s: "click" as Sfx, t: lerp(T_EMP0, T_EMP1 + 0.3, f), v: 0.6 })),
  { s: "chorrito", t: T_LIM, v: 0.7 },
  { s: "tic", t: T_SENALA, v: 0.6 },
  { s: "molinillo", t: T_CHILE, v: 0.5 },
  { s: "molinillo", t: T_SAL, v: 0.4 },
  { s: "molinillo", t: T_CHILE2, v: 0.5 },
  { s: "remover", t: T_MEZ, v: 1 },
  { s: "ding", t: T_LISTO, v: 0.9 },
];
