// «Poke bowl de mango, pepino y aguacate»: escenas de la receta (cocina fija, la cámara se mueve por ella).
// El gancho (s01), las de BENEFICIO (s08, s09) y el cierre (s10) los pone el motor.
import React from "react";
import {
  Mundo, Cam, Sombra, camara, golpeZoom, deriva, Mano, Trocitos, Tabla, Cuchillo, Cuchara, Planta, Trapo, Bol, Ing,
  Cae, Destello, Etiqueta, C, GUION, V, esc, en, k, io, outC, lerp, pop, anima, vaiven, rnd, backOut, clamp,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- paleta propia ----------
const MANGO = "#F7A823", MANGO_LUZ = "#FFC94A", MANGO_OSC = "#DE8A14";
const PEP = "#D6EBA8", PEP_LUZ = "#EEF7D2", PEP_OSC = "#A9C97A", PEP_PIEL = "#3E7A35", PEP_PIEL_LUZ = "#5E9A4A";
const AG = "#D5E59A", AG_LUZ = "#E9F1B8", AG_BORDE = "#A9C95A", AG_PIEL = "#3F5F2A", AG_PIEL_LUZ = "#56783A";
const ARROZ = "#F8F5EC", GRANO = "#E6DECB";
const SOJA_C = "#3B2419", SESAMO = "#F3E6C4", SESAMO_T = "#D9B77A";
const CERAMICA = "#3E6E8C";

// ---------- posiciones fijas de la cocina ----------
const BOWL = { x: 540, y: 700 }, R_BOWL = 270, RI = R_BOWL * 0.84;
const ARROCERA = { x: 905, y: 430 };
const TABLA = { x: 540, y: 1400 }, ROW = 1330;
const MANGO_P = { x: 680, y: ROW }, MRX = 112, MRY = 76;
const PEP_P = { x: 410, y: ROW }, PHW = 122, PHH = 40;
const PILA_M = { x: 700, y: 1262 }, PILA_P = { x: 400, y: 1262 };
const AVO = { x: 560, y: 1500 }, ABRE_D = 122;
const SOJA = { x: 915, y: 1050 }, SES = { x: 165, y: 1050 };
const REPOSO = { x: 790, y: 1662, rot: 0 };

// ---------- tiempos (todos salen de la voz) ----------
const T_A1 = en("s03a", 0.2), T_A2 = en("s03a", 0.6);                         // «arroz» / segunda cucharada
const T_FLAT = T_A2 + 0.15, T_FLAT_F = esc("s03").e - 0.05;                     // aplanar
const T_C0 = V("s04a").s + 0.05, T_C1 = V("s04a").e;                            // cortar mango y pepino
const T_GP0 = T_C1 + 0.1, T_GP1 = T_C1 + 0.5;                                   // juntar el pepino
const T_GM0 = T_C1 + 0.6, T_GM1 = T_C1 + 0.95;                                  // juntar el mango
const T_COLOR = en("s04b", 0.45);                                               // «color»
const T_AB = en("s05a", 0.18);                                                  // abrir el aguacate
const T_L0 = en("s05a", 0.65), T_L1 = V("s05a").e + 0.15;                       // láminas
const T_F0 = V("s05b").s + 0.25, T_F1 = T_F0 + 0.5;                             // abanico
const T_CREM = en("s05b", 0.45), T_PESC = en("s05b", 0.74);                     // «cremoso» / «pescado»
const T_M0 = en("s06a", 0), T_M1 = en("s06a", 0.2);                              // franja de mango
const T_P0 = en("s06a", 0.3), T_P1 = en("s06a", 0.5);                            // franja de pepino
const T_V0 = en("s06a", 0.6), T_V1 = en("s06a", 0.82);                           // franja de aguacate
const T_SOJA = en("s07a", 0.15), T_SOJA_F = en("s07a", 0.5);                     // «poca soja»
const T_SES = en("s07a", 0.52), T_SES_F = en("s07a", 0.78);                      // «sésamo»
const T_LISTO = en("s07a", 0.8);                                                 // «listo»
const T_PES2 = en("s02a", 0.78);                                                 // «pescado» en los ingredientes

// ---------- ayudas ----------
const rad = (g: number) => (g * Math.PI) / 180;
/** palma de una mano cuyos dedos tocan (px, py) con giro rot */
const agarra = (px: number, py: number, rot: number, d = 170) => ({ x: px - Math.sin(rad(rot)) * d, y: py + Math.cos(rad(rot)) * d, rot });
/** cámara que deja el punto p a ≈ 780 px de pantalla (mitad de arriba) */
const enP = (p: { x: number; y: number }, z: number, dx = 0, dy = 0): Cam => ({ cx: p.x + dx, cy: p.y + 180 / z + dy, z });
const respira = (t: number, f = 0) => Math.sin(t * 2 + f) * 6;

// ---------- piezas dibujadas ----------
const Cubo: React.FC<{ x: number; y: number; rot: number; s?: number; c: string; luz: string; osc: string; piel?: string }> = ({ x, y, rot, s = 1, c, luz, osc, piel }) => {
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-14} y={-12} width={34} height={34} rx={8} fill="#4a2e14" opacity={0.22} />
      <rect x={-17} y={-17} width={34} height={34} rx={8} fill={c} stroke={osc} strokeWidth={2.5} />
      {piel && <rect x={-17} y={-17} width={34} height={10} rx={5} fill={piel} />}
      <rect x={-11} y={piel ? -4 : -12} width={16} height={7} rx={3.5} fill={luz} opacity={0.9} />
    </g>
  );
};
const CuboMango: React.FC<{ x: number; y: number; rot: number; s?: number }> = (p) => <Cubo {...p} c={MANGO} luz={MANGO_LUZ} osc={MANGO_OSC} />;
const CuboPep: React.FC<{ x: number; y: number; rot: number; s?: number }> = (p) => <Cubo {...p} c={PEP} luz={PEP_LUZ} osc={PEP_OSC} piel={PEP_PIEL} />;

const MangoEntero: React.FC = () => (
  <g transform={`translate(${MANGO_P.x} ${MANGO_P.y})`}>
    <Sombra x={0} y={0} rx={MRX} ry={MRY} o={0.22} />
    <ellipse rx={MRX} ry={MRY} fill={MANGO} stroke={MANGO_OSC} strokeWidth={4} />
    <ellipse rx={MRX * 0.7} ry={MRY * 0.55} fill={MANGO_LUZ} opacity={0.45} />
    <ellipse cx={-36} cy={-30} rx={34} ry={12} fill="#fff" opacity={0.35} transform="rotate(-12 -36 -30)" />
  </g>
);
const PepinoEntero: React.FC = () => (
  <g transform={`translate(${PEP_P.x} ${PEP_P.y})`}>
    <Sombra x={0} y={0} rx={PHW} ry={PHH} o={0.22} />
    <rect x={-PHW} y={-PHH} width={PHW * 2} height={PHH * 2} rx={PHH} fill={PEP_PIEL} />
    <rect x={-PHW + 14} y={-PHH + 12} width={PHW * 2 - 40} height={10} rx={5} fill={PEP_PIEL_LUZ} />
    {[-80, -30, 20, 70].map((x) => <circle key={x} cx={x} cy={14} r={3} fill="#2E5E28" />)}
    <ellipse cx={PHW - 10} rx={12} ry={PHH - 6} fill={PEP} stroke={PEP_OSC} strokeWidth={2} />
  </g>
);

/** media aguacate vista desde arriba, con el corte hacia arriba */
const MitadAg: React.FC<{ hueso?: boolean }> = ({ hueso }) => (
  <g>
    <ellipse rx={100} ry={70} fill={AG_PIEL} />
    <ellipse rx={91} ry={61} fill={AG_BORDE} />
    <ellipse rx={82} ry={54} fill={AG} />
    <ellipse rx={60} ry={38} fill={AG_LUZ} />
    {hueso
      ? <g><circle cx={-12} r={32} fill="#8A5530" /><ellipse cx={-22} cy={-10} rx={11} ry={7} fill="#B07A50" /></g>
      : <ellipse cx={-12} rx={30} ry={28} fill="#F2F4C8" stroke={AG_BORDE} strokeWidth={2} />}
  </g>
);
const AgEntero: React.FC<{ corte: number }> = ({ corte }) => (
  <g>
    <ellipse rx={100} ry={70} fill={AG_PIEL} />
    {[[-40, -20], [10, 30], [50, -24], [-60, 26], [30, 0]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill="#34501F" />)}
    <ellipse cx={-30} cy={-28} rx={36} ry={11} fill={AG_PIEL_LUZ} opacity={0.8} transform="rotate(-10 -30 -28)" />
    <circle cx={98} r={9} fill="#6B4E2D" />
    {corte > 0 && <line x1={-96} y1={0} x2={-96 + 192 * corte} y2={0} stroke={AG} strokeWidth={6} strokeLinecap="round" />}
  </g>
);
/** la media sin hueso cortada en láminas (cortadas `corte` 0..1 desde la derecha) y abiertas en abanico `fan` 0..1 */
const N_LAM = 7, LAM_W = 200 / N_LAM;
const Laminas: React.FC<{ corte: number; fan: number }> = ({ corte, fan }) => (
  <g>
    <defs>
      {Array.from({ length: N_LAM }, (_, i) => <clipPath key={i} id={`pkLam${i}`}><rect x={-100 + i * LAM_W} y={-80} width={LAM_W + 0.5} height={160} /></clipPath>)}
    </defs>
    <Sombra x={0} y={0} rx={100 + fan * 20} ry={70 + fan * 10} o={0.22} />
    {Array.from({ length: N_LAM }, (_, i) => {
      const x0 = -100 + i * LAM_W, xk = 92 - 184 * corte, cortada = corte > 0 && xk <= x0 + LAM_W * 0.5 ? 1 : 0;
      const c = i - (N_LAM - 1) / 2;
      const dx = c * (3 * cortada + 4 * fan), a = c * 7 * fan;
      return (
        <g key={i} transform={`rotate(${a} 0 120) translate(${dx} 0)`}>
          <g clipPath={`url(#pkLam${i})`}><MitadAg /></g>
          {cortada > 0 && <line x1={x0} y1={-56} x2={x0} y2={56} stroke={AG_BORDE} strokeWidth={2} opacity={0.8} />}
        </g>
      );
    })}
  </g>
);

const Palillos: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <Sombra x={0} y={0} rx={34} ry={160} o={0.18} />
    <ellipse cx={0} cy={110} rx={30} ry={14} fill="#E6E1D6" />
    {[-10, 10].map((dx, i) => (
      <g key={i} transform={`rotate(${i ? 2 : -2})`}>
        <rect x={dx - 6} y={-170} width={12} height={320} rx={6} fill="#C9925A" />
        <rect x={dx - 6} y={60} width={12} height={90} rx={6} fill="#8A5A33" />
      </g>
    ))}
  </g>
);

// ---------- los cubitos (posición: función pura de t) ----------
type Cubito = { gx: number; gy: number; px: number; py: number; rot: number; prot: number; jx: number; jy: number };
const hacerCubos = (xs: number[], ys: number[], dentro: (x: number, y: number) => boolean, seed: number, giro: (y: number) => number): Cubito[] => {
  const R = rnd(seed), out: Cubito[] = [];
  for (const y of ys) for (const x of xs) if (dentro(x, y)) out.push({ gx: x, gy: y, px: 0, py: 0, rot: giro(y) + (R() - 0.5) * 10, prot: R() * 90, jx: (R() - 0.5) * 6, jy: (R() - 0.5) * 6 });
  out.forEach((c, i) => { const a = i * 2.399 + R() * 0.4, d = Math.sqrt((i + 0.5) / out.length) * 78; c.px = Math.cos(a) * d; c.py = Math.sin(a) * d * 0.85; });
  return out;
};
const PASOS = [-102, -68, -34, 0, 34, 68, 102];
const CUB_M = hacerCubos(PASOS, [-51, -17, 17, 51], (x, y) => (x / MRX) ** 2 + (y / MRY) ** 2 <= 0.92, 17, () => 0);
const CUB_P = hacerCubos(PASOS, [-19, 19], () => true, 23, (y) => (y < 0 ? 0 : 180));

const cutX = (t: number) => lerp(800, 266, k(t, T_C0, T_C1));
const tCorte = (wx: number) => T_C0 + ((800 - (wx + 17)) / (800 - 266)) * (T_C1 - T_C0);
const cuboEnTabla = (t: number, c: Cubito, P: { x: number; y: number }, pila: { x: number; y: number }, g0: number, g1: number) => {
  const wx = P.x + c.gx;
  if (t < tCorte(wx)) return null;
  const sep = outC(k(t, tCorte(wx), tCorte(wx) + 0.2));
  const x0 = P.x + c.gx * (1 + 0.1 * sep) + c.jx * sep, y0 = P.y + c.gy * (1 + 0.16 * sep) + c.jy * sep;
  const g = io(k(t, g0 + (c.gx + 110) / 220 * 0.12, g1));
  return { x: lerp(x0, pila.x + c.px, g), y: lerp(y0, pila.y + c.py, g), rot: lerp(c.rot, c.prot, g) };
};
const PilaM: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>{CUB_M.map((c, i) => <CuboMango key={i} x={c.px} y={c.py} rot={c.prot} />)}</g>
);
const PilaP: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>{CUB_P.map((c, i) => <CuboPep key={i} x={c.px} y={c.py} rot={c.prot} />)}</g>
);

// ---------- el cuchillo (pose: función pura de t) ----------
type Pose = { x: number; y: number; rot: number };
const poseCuchillo = (t: number): { p: Pose; mano: boolean } => {
  const corteS = { x: 800, y: ROW - 40, rot: 75 }, laminaS = { x: AVO.x + ABRE_D + 92, y: AVO.y - 34, rot: 75 };
  const bob = Math.abs(vaiven(t, 3.2)) * 16;
  if (t >= T_C0 - 0.35 && t <= T_C1 + 0.3) {
    if (t < T_C0) return { p: anima(t, [{ t: T_C0 - 0.35, ...REPOSO }, { t: T_C0, ...corteS }]), mano: true };
    if (t < T_C1) return { p: { x: cutX(t), y: ROW - 40 - bob, rot: 75 }, mano: true };
    return { p: anima(t, [{ t: T_C1, x: 266, y: ROW - 40, rot: 75 }, { t: T_C1 + 0.3, ...REPOSO }]), mano: true };
  }
  if (t >= T_L0 - 0.35 && t <= T_L1 + 0.35) {
    if (t < T_L0) return { p: anima(t, [{ t: T_L0 - 0.35, ...REPOSO }, { t: T_L0, ...laminaS }]), mano: true };
    if (t < T_L1) return { p: { x: lerp(laminaS.x, AVO.x + ABRE_D - 92, k(t, T_L0, T_L1)), y: laminaS.y - bob * 0.7, rot: 75 }, mano: true };
    return { p: anima(t, [{ t: T_L1, x: AVO.x + ABRE_D - 92, y: laminaS.y, rot: 75 }, { t: T_L1 + 0.35, ...REPOSO }]), mano: true };
  }
  return { p: REPOSO, mano: false };
};
/** la mano derecha que lleva el cuchillo */
const ManoCuchillo: React.FC<{ t: number }> = ({ t }) => {
  const { p, mano } = poseCuchillo(t);
  if (!mano) return null;
  const gx = p.x + Math.cos(rad(p.rot)) * 150, gy = p.y + Math.sin(rad(p.rot)) * 150;
  const m = agarra(gx, gy, p.rot - 90, 165);
  return <Mano x={m.x} y={m.y + respira(t) * 0.5} rot={m.rot} cierra={0.75} />;
};

// ---------- lo que hay en la tabla ----------
const EnTabla: React.FC<{ t: number }> = ({ t }) => {
  const cx = cutX(t);
  const uAb = io(k(t, T_AB - 0.2, T_AB + 0.2));
  const corteAg = k(t, T_L0, T_L1), fan = io(k(t, T_F0, T_F1));
  const twist = t < T_AB ? Math.sin(k(t, esc("s05").s, T_AB) * Math.PI) * 6 : 0;
  return (
    <g>
      <clipPath id="pkCorte"><rect x={-600} y={0} width={cx + 600} height={2600} /></clipPath>
      <g clipPath="url(#pkCorte)"><MangoEntero /><PepinoEntero /></g>
      {t < T_P0 && CUB_P.map((c, i) => { const q = cuboEnTabla(t, c, PEP_P, PILA_P, T_GP0, T_GP1); return q && <CuboPep key={i} {...q} />; })}
      {t < T_M0 && CUB_M.map((c, i) => { const q = cuboEnTabla(t, c, MANGO_P, PILA_M, T_GM0, T_GM1); return q && <CuboMango key={i} {...q} />; })}
      {t < T_AB
        ? <g transform={`translate(${AVO.x} ${AVO.y}) rotate(${twist})`}><Sombra x={0} y={0} rx={100} ry={70} o={0.22} /><AgEntero corte={k(t, esc("s05").s, T_AB - 0.1)} /></g>
        : <g>
          <g transform={`translate(${AVO.x - ABRE_D * uAb} ${AVO.y}) rotate(${-8 * uAb})`}><Sombra x={0} y={0} rx={100} ry={70} o={0.22} /><MitadAg hueso /></g>
          {t < T_V0 && <g transform={`translate(${AVO.x + ABRE_D * uAb} ${AVO.y}) rotate(${6 * uAb})`}>{corteAg <= 0 && fan <= 0 ? <g><Sombra x={0} y={0} rx={100} ry={70} o={0.22} /><MitadAg /></g> : <Laminas corte={corteAg} fan={fan} />}</g>}
        </g>}
    </g>
  );
};

// ---------- lo que hay en el bol (se acumula hasta el final) ----------
const BAND_ROT = -14, BAND_OX = [-130, 0, 130];
const halfH = (ox: number) => Math.sqrt(Math.max(0, (RI - 14) ** 2 - ox ** 2));
type Pieza = { x: number; y: number; rot: number };
const banda = (ox: number, paso: number, cols: number[], seed: number, orden: "centro" | "arriba"): Pieza[] => {
  const R = rnd(seed), h = halfH(ox), out: Pieza[] = [];
  for (let y = -h + 20; y <= h - 20; y += paso) for (const co of cols) {
    const x = ox + co + (R() - 0.5) * 8, yy = y + (R() - 0.5) * 8;
    if (x * x + yy * yy > (RI - 22) ** 2) continue;
    out.push({ x, y: yy, rot: (R() - 0.5) * 30 });
  }
  return orden === "centro" ? out.sort((a, b) => Math.abs(a.y) - Math.abs(b.y)) : out;
};
const BANDA_M = banda(BAND_OX[0], 31, [-36, 0, 36], 3, "centro");
const BANDA_P = banda(BAND_OX[1], 31, [-36, 0, 36], 5, "centro");
const BANDA_A = banda(BAND_OX[2], 23, [0], 7, "arriba").map((p) => ({ ...p, rot: p.rot * 0.3 }));
const aparece = (u: number, n: number, i: number) => backOut(clamp((u * (n + 6) - i) / 6));
const bandaXY = (i: number) => ({ x: BOWL.x + BAND_OX[i] * Math.cos(rad(BAND_ROT)), y: BOWL.y + BAND_OX[i] * Math.sin(rad(BAND_ROT)) });

const ZIG: [number, number][] = [[-160, -110], [150, -135], [-170, 5], [160, -10], [-110, 130], [100, 150]];
const LZ = ZIG.slice(1).map((p, i) => Math.hypot(p[0] - ZIG[i][0], p[1] - ZIG[i][1]));
const LZT = LZ.reduce((a, b) => a + b, 0);
const parcial = (u: number) => {
  let L = LZT * clamp(u);
  const pts: [number, number][] = [ZIG[0]];
  for (let i = 0; i < LZ.length && L > 0; i++) {
    const f = Math.min(1, L / LZ[i]);
    pts.push([lerp(ZIG[i][0], ZIG[i + 1][0], f), lerp(ZIG[i][1], ZIG[i + 1][1], f)]);
    L -= LZ[i];
  }
  return { d: pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" "), fin: pts[pts.length - 1] };
};

const EnBowl: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_A1 - 0.05) return null;
  const u1 = outC(k(t, T_A1 - 0.05, T_A1 + 0.2)), u2 = outC(k(t, T_A2 - 0.05, T_A2 + 0.2)), fl = io(k(t, T_FLAT, T_FLAT_F));
  const r = lerp(RI * (0.42 * u1 + 0.24 * u2), RI + 4, fl);
  const uM = k(t, T_M1 - 0.08, T_M1 + 0.35), uP = k(t, T_P1 - 0.08, T_P1 + 0.35), uA = k(t, T_V1 - 0.08, T_V1 + 0.4);
  const uS = k(t, T_SOJA, T_SOJA_F), uSe = k(t, T_SES, T_SES_F + 0.3);
  return (
    <g>
      <g transform={`translate(${lerp(18, 0, fl)} ${lerp(-8, 0, fl)})`}>
        <circle r={r} fill={ARROZ} />
        <Trocitos r={r * 0.95} n={150} color={GRANO} tam={6} forma="tira" seed={5} />
        <circle cx={-r * 0.15} cy={-r * 0.15} r={r * 0.45} fill="#fff" opacity={0.12 + 0.3 * (1 - fl)} />
      </g>
      <g transform={`rotate(${BAND_ROT})`}>
        {uM > 0 && BANDA_M.map((p, i) => <CuboMango key={i} x={p.x} y={p.y} rot={p.rot} s={aparece(uM, BANDA_M.length, i)} />)}
        {uP > 0 && BANDA_P.map((p, i) => <CuboPep key={i} x={p.x} y={p.y} rot={p.rot + (i % 2) * 180} s={aparece(uP, BANDA_P.length, i)} />)}
        {uA > 0 && BANDA_A.map((p, i) => {
          const s = aparece(uA, BANDA_A.length, i);
          if (s <= 0) return null;
          return (
            <g key={i} transform={`translate(${p.x} ${p.y}) rotate(${p.rot}) scale(${s})`}>
              <ellipse cy={6} rx={58} ry={20} fill="#2b3a1a" opacity={0.25} />
              <ellipse cy={5} rx={58} ry={19} fill={AG_PIEL} />
              <ellipse rx={54} ry={16} fill="#8FB446" />
              <ellipse cy={-3} rx={40} ry={9} fill="#C4DB7E" />
              <ellipse cx={-18} cy={-5} rx={12} ry={3} fill="#fff" opacity={0.35} />
            </g>
          );
        })}
      </g>
      {uS > 0 && (() => { const z = parcial(uS); return <g><path d={z.d} fill="none" stroke={SOJA_C} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} /><path d={z.d} fill="none" stroke="#7A4A30" strokeWidth={2} strokeLinecap="round" opacity={0.5} transform="translate(-1 -2)" /></g>; })()}
      {uSe > 0 && <g><Trocitos r={RI - 24} n={110} u={uSe} color={SESAMO} tam={8} seed={21} /><Trocitos r={RI - 30} n={40} u={uSe} color={SESAMO_T} tam={7} seed={27} /></g>}
    </g>
  );
};
const EnArrocera: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <circle r={104} fill={ARROZ} />
    <Trocitos r={96} n={70} color={GRANO} tam={6} forma="tira" seed={8} />
    <ellipse cx={-34} cy={22} rx={34} ry={26} fill={GRANO} opacity={0.8} />
    {t > T_A1 + 0.28 && <ellipse cx={20} cy={-28} rx={32} ry={24} fill={GRANO} opacity={0.8} />}
  </g>
);

/** bol de cerámica azul (el brillo va en el borde, no encima de la comida) */
const BolPoke: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <g transform={`translate(${BOWL.x} ${BOWL.y})`}>
    <Sombra x={0} y={0} rx={R_BOWL + 10} o={0.26} />
    <circle r={R_BOWL} fill={CERAMICA} />
    <path d={`M${-R_BOWL * 0.86} ${-R_BOWL * 0.3} A${R_BOWL * 0.92} ${R_BOWL * 0.92} 0 0 1 ${-R_BOWL * 0.3} ${-R_BOWL * 0.86}`} fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.35} />
    <circle r={RI + 4} fill="#2F5A73" />
    <circle r={RI} fill="#EDEFF2" />
    <clipPath id="pkBol"><circle r={RI} /></clipPath>
    <g clipPath="url(#pkBol)">{children}</g>
  </g>
);

const enMano = (t: number, a: number, b: number) => t >= a && t <= b;
const SOJA_IN = T_SOJA - 0.45, SOJA_OUT = T_SOJA_F + 0.45;

const Cocina: React.FC<{ t: number }> = ({ t }) => {
  const kp = poseCuchillo(t).p;
  return (
    <g>
      <Trapo x={150} y={1770} rot={-6} w={320} h={230} />
      <Planta x={995} y={1830} t={t} />
      <Palillos x={935} y={790} rot={6} />
      <Bol x={ARROCERA.x} y={ARROCERA.y} r={125} color="#F2EDE4"><EnArrocera t={t} /></Bol>
      {!enMano(t, SOJA_IN, SOJA_OUT) && <Ing tipo="soja" x={SOJA.x} y={SOJA.y} s={1.15} />}
      <Ing tipo="sesamo" x={SES.x} y={SES.y} s={1.05} />
      <Tabla x={TABLA.x} y={TABLA.y} w={680} h={420} />
      <EnTabla t={t} />
      <Cuchillo x={kp.x} y={kp.y} rot={kp.rot} />
      <BolPoke><EnBowl t={t} /></BolPoke>
    </g>
  );
};

// ---------- S02 · ingredientes ----------
const POS2: [number, number, number][] = [[300, 440, -10], [780, 450, 12], [300, 720, -6], [780, 730, -18], [300, 1000, 0], [780, 1010, 0]];
const TAM2: Record<string, number> = { arroz: 1.4, mango: 1.35, pepino: 1.0, aguacate: 1.2, soja: 1.7, sesamo: 1.5 };
const AT2 = [-0.4, -0.32, 0.05, 0.28, 0.5, 0.72].map((d) => esc("s02").s + d);
const S02: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s02");
  const cam = golpeZoom(deriva({ cx: 540, cy: 830, z: 1.12 }, t, e.s, e.e, -0.05), t, [e.s]);
  const ings = (GUION.ingredientes ?? []).slice(0, 6);
  return (
    <Mundo cam={cam}>
      <Trapo x={540} y={1420} rot={-4} w={620} h={300} />
      <Planta x={990} y={1500} t={t} />
      <Palillos x={545} y={720} rot={8} />
      {ings.map((g, i) => {
        const [x, y, r] = POS2[i], p = pop(t, AT2[i], 0.35);
        if (p <= 0) return null;
        const bump = g.tipo === "aguacate" ? 1 + 0.14 * Math.sin(k(t, T_PES2, T_PES2 + 0.4) * Math.PI) : 1;
        return <Ing key={i} tipo={g.tipo} color={g.color} x={x} y={y + (1 - p) * 30} s={(TAM2[g.tipo] ?? 1.4) * p * bump} rot={r + Math.sin(t * 1.5 + i) * 2} />;
      })}
      {ings.map((g, i) => {
        const [x, y] = POS2[i];
        return <Etiqueta key={`e${i}`} t={t} at={AT2[i] + 0.2} x={x + 40} y={y - 50} texto={g.nombre} dx={i % 2 ? -120 : 30} dy={-70} />;
      })}
      {ings.map((g, i) => g.tipo === "aguacate" && <Destello key={`d${i}`} t={t} at={T_PES2} x={POS2[i][0] + 60} y={POS2[i][1] - 60} s={1.2} />)}
    </Mundo>
  );
};

// ---------- S03 · el arroz al fondo del bol ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s03");
  const cam = golpeZoom(camara(t, [{ t: e.s, ...enP(BOWL, 1.5, 70, -10) }, { t: T_A2, ...enP(BOWL, 1.55, 40, 0) }, { t: e.e, ...enP(BOWL, 1.65, 10, 0) }]), t, [e.s]);
  const h = anima(t, [
    { t: e.s, x: 740, y: 600, rot: 32 }, { t: T_A1, x: 575, y: 680, rot: 38 }, { t: T_A1 + 0.3, x: 875, y: 445, rot: 28 },
    { t: T_A2, x: 510, y: 715, rot: 40 }, { t: T_FLAT, x: 540, y: 700, rot: 34 },
  ]);
  const amp = io(k(t, T_FLAT, T_FLAT + 0.25)), v = vaiven(t, 2.4);
  const hx = h.x + v * 120 * amp, hy = h.y + Math.cos(t * 2.4 * Math.PI * 2) * 50 * amp, hr = h.rot + v * 6 * amp;
  const cargada = t < T_A1 - 0.02 || (t > T_A1 + 0.3 && t < T_A2 - 0.02);
  const dx = Math.cos(rad(hr)), dy = Math.sin(rad(hr));
  const izq = agarra(BOWL.x - 232, BOWL.y + 120, 40);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Mano x={izq.x} y={izq.y + respira(t, 1)} rot={40} lado="izq" cierra={0.55} />
      <Cuchara x={hx + 120 * dx} y={hy + 120 * dy} rot={hr} />
      {cargada && <g transform={`translate(${hx} ${hy})`}><ellipse rx={52} ry={38} fill={ARROZ} /><Trocitos r={40} n={16} color={GRANO} tam={6} forma="tira" seed={3} /></g>}
      <Mano x={hx + 450 * dx} y={hy + 450 * dy + respira(t) * 0.5} rot={hr - 90} cierra={0.75} />
    </Mundo>
  );
};

// ---------- S04 · cubitos de mango y pepino ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s04"), b = V("s04b").s;
  const cam = golpeZoom(camara(t, [
    { t: e.s, ...enP({ x: 610, y: ROW }, 1.5) }, { t: T_C1, ...enP({ x: 470, y: ROW }, 1.55) },
    { t: b, ...enP({ x: 640, y: 1290 }, 1.75) }, { t: e.e, ...enP({ x: 670, y: 1290 }, 1.88) },
  ]), t, [e.s, b]);
  // mano izquierda: sujeta lo que falta por cortar y luego junta el pepino
  const ti = t < T_C1
    ? { x: clamp(cutX(t) - 130, 300, 660), y: ROW + 6 }
    : anima(t, [{ t: T_C1, x: 300, y: ROW + 6 }, { t: T_GP0, x: 250, y: ROW + 10 }, { t: T_GP1, x: PILA_P.x - 60, y: PILA_P.y + 30 }, { t: T_GP1 + 0.6, x: 200, y: 1480 }]);
  const mi = agarra(ti.x, ti.y, 32);
  // mano derecha (tras dejar el cuchillo): junta el mango y lo señala en «color»
  const td = anima(t, [
    { t: T_C1 + 0.3, x: 940, y: 1662 }, { t: T_GM0, x: 830, y: ROW + 10 }, { t: T_GM1, x: PILA_M.x + 62, y: PILA_M.y + 18 },
    { t: T_COLOR - 0.25, x: PILA_M.x + 40, y: PILA_M.y + 60 }, { t: T_COLOR, x: PILA_M.x + 18, y: PILA_M.y + 20 }, { t: T_COLOR + 0.35, x: PILA_M.x + 60, y: PILA_M.y + 110 },
  ]);
  const señala = k(t, T_COLOR - 0.3, T_COLOR - 0.1) * (1 - k(t, T_COLOR + 0.5, T_COLOR + 0.8));
  const md = agarra(td.x, td.y, -35);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Mano x={mi.x} y={mi.y + respira(t, 1)} rot={32} lado="izq" cierra={t < T_C1 ? 0.35 : 0.5} />
      <ManoCuchillo t={t} />
      {t > T_C1 + 0.3 && <Mano x={md.x} y={md.y + respira(t)} rot={-35} cierra={lerp(0.4, 0.9, señala)} indice={señala > 0.5 ? 0 : undefined} />}
      <Destello t={t} at={T_COLOR} x={PILA_M.x - 40} y={PILA_M.y - 40} s={1.2} />
      <Destello t={t} at={T_COLOR + 0.15} x={PILA_M.x + 45} y={PILA_M.y + 10} s={0.8} />
    </Mundo>
  );
};

// ---------- S05 · el aguacate en láminas ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s05"), b = V("s05b").s, B = { x: AVO.x + ABRE_D, y: AVO.y };
  const cam = golpeZoom(camara(t, [
    { t: e.s, ...enP(AVO, 1.6) }, { t: T_L0, ...enP({ x: AVO.x + 70, y: AVO.y }, 1.72) },
    { t: b, ...enP({ x: B.x - 10, y: AVO.y }, 1.68) }, { t: e.e, ...enP({ x: B.x - 10, y: AVO.y }, 1.85) },
  ]), t, [e.s, b]);
  const uAb = io(k(t, T_AB - 0.2, T_AB + 0.2));
  const fin = T_AB + 0.2;
  // izquierda: gira el aguacate, luego sujeta la media y al final la mitad con hueso
  const ti = anima(t, [
    { t: e.s, x: AVO.x - 70, y: AVO.y + 10 }, { t: T_AB - 0.2, x: AVO.x - 70, y: AVO.y + 10 }, { t: fin, x: AVO.x - 70 - ABRE_D, y: AVO.y + 10 },
    { t: T_L0 - 0.1, x: B.x - 30, y: B.y + 52 }, { t: T_L1 + 0.1, x: B.x - 30, y: B.y + 52 }, { t: T_F0, x: AVO.x - ABRE_D, y: AVO.y + 44 },
  ]);
  const mi = agarra(ti.x, ti.y, 34);
  // derecha: gira el aguacate; luego lleva el cuchillo (ManoCuchillo) y al final abre el abanico
  const conCuchillo = poseCuchillo(t).mano;
  let md: Pose | null = null;
  if (t < fin + 0.17 && !conCuchillo) {
    const td = anima(t, [{ t: e.s, x: AVO.x + 70, y: AVO.y + 10 }, { t: T_AB - 0.2, x: AVO.x + 70, y: AVO.y + 10 }, { t: fin, x: AVO.x + 70 + ABRE_D, y: AVO.y + 10 }, { t: fin + 0.17, x: REPOSO.x + 150, y: REPOSO.y }]);
    md = agarra(td.x, td.y, -40);
  } else if (!conCuchillo && t > T_L1) {
    const td = anima(t, [{ t: T_L1 + 0.35, x: REPOSO.x + 150, y: REPOSO.y }, { t: T_F0, x: B.x + 120, y: B.y + 30 }, { t: T_F1, x: B.x + 80, y: B.y + 20 }, { t: e.e, x: B.x + 110, y: B.y + 80 }]);
    md = agarra(td.x, td.y, -48);
  }
  const giro = t < T_AB ? Math.sin(k(t, e.s, T_AB) * Math.PI) * 10 : 0;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Mano x={mi.x} y={mi.y + respira(t, 1)} rot={34 + giro} lado="izq" cierra={0.55} />
      <ManoCuchillo t={t} />
      {md && <Mano x={md.x} y={md.y + respira(t)} rot={md.rot - giro} cierra={0.5} />}
      <Destello t={t} at={T_CREM} x={B.x - 30} y={B.y - 40} s={1.3} />
      <Destello t={t} at={T_PESC} x={B.x + 60} y={B.y + 20} s={1} />
    </Mundo>
  );
};

// ---------- S06 · franjas por colores ----------
type Viaje = { t0: number; t1: number; de: { x: number; y: number }; a: { x: number; y: number }; lado: "der" | "izq"; que: "m" | "p" | "a" };
const VIAJES: Viaje[] = [
  { t0: T_M0, t1: T_M1, de: PILA_M, a: bandaXY(0), lado: "der", que: "m" },
  { t0: T_P0, t1: T_P1, de: PILA_P, a: bandaXY(1), lado: "izq", que: "p" },
  { t0: T_V0, t1: T_V1, de: { x: AVO.x + ABRE_D, y: AVO.y }, a: bandaXY(2), lado: "der", que: "a" },
];
const S06: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s06");
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: 560, cy: 1080, z: 1.15 }, { t: T_P1, cx: 545, cy: 1000, z: 1.18 }, { t: e.e, cx: 540, cy: 880, z: 1.3 }]), t, [e.s]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {VIAJES.map((v, i) => {
        if (t < v.t0 - 0.35 || t > v.t1 + 0.4) return null;
        const sg = v.lado === "der" ? 1 : -1;
        const g = anima(t, [
          { t: v.t0 - 0.35, x: v.de.x + sg * 260, y: v.de.y + 720 }, { t: v.t0, x: v.de.x, y: v.de.y },
          { t: v.t1, x: v.a.x, y: v.a.y }, { t: v.t1 + 0.4, x: v.a.x + sg * 300, y: v.a.y + 900 },
        ]);
        const rot = sg * -32, m = agarra(g.x + sg * 30, g.y + 20, rot);
        const lleva = t >= v.t0 && t < v.t1;
        return (
          <g key={i}>
            <Mano x={m.x} y={m.y + respira(t, i)} rot={rot} lado={v.lado} cierra={lleva ? 0.6 : 0.3} />
            {lleva && (v.que === "m" ? <PilaM x={g.x} y={g.y} s={0.85} /> : v.que === "p" ? <PilaP x={g.x} y={g.y} s={0.85} />
              : <g transform={`translate(${g.x} ${g.y}) scale(0.8)`}><Laminas corte={1} fan={1} /></g>)}
          </g>
        );
      })}
    </Mundo>
  );
};

// ---------- S07 · soja, sésamo y listo ----------
const S07: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s07");
  const cam = golpeZoom(camara(t, [{ t: e.s, ...enP(BOWL, 1.5) }, { t: T_LISTO, ...enP(BOWL, 1.62) }, { t: e.e, ...enP(BOWL, 1.72) }]), t, [e.s, T_LISTO]);
  const uS = k(t, T_SOJA, T_SOJA_F), fin = parcial(uS).fin;
  const W = { x: BOWL.x + fin[0], y: BOWL.y + fin[1] };
  const OFF = { x: 100, y: -90 };
  const ini = parcial(0).fin, cIni = { x: BOWL.x + ini[0] + OFF.x, y: BOWL.y + ini[1] + OFF.y };
  const cFin = { x: BOWL.x + ZIG[ZIG.length - 1][0] + OFF.x, y: BOWL.y + ZIG[ZIG.length - 1][1] + OFF.y };
  const cu = t < T_SOJA
    ? { x: lerp(SOJA.x, cIni.x, io(k(t, SOJA_IN, T_SOJA))), y: lerp(SOJA.y, cIni.y, io(k(t, SOJA_IN, T_SOJA))) }
    : t < T_SOJA_F ? { x: W.x + OFF.x, y: W.y + OFF.y }
      : { x: lerp(cFin.x, SOJA.x, io(k(t, T_SOJA_F, SOJA_OUT))), y: lerp(cFin.y, SOJA.y, io(k(t, T_SOJA_F, SOJA_OUT))) };
  const inclina = 28 * k(t, T_SOJA - 0.15, T_SOJA) * (1 - k(t, T_SOJA_F, T_SOJA_F + 0.2));
  const md = agarra(cu.x + 40, cu.y + 50, -35);
  // sésamo con la izquierda, en pellizco
  const ts = anima(t, [
    { t: T_SES - 0.4, x: BOWL.x - 320, y: BOWL.y + 560 }, { t: T_SES, x: BOWL.x - 70, y: BOWL.y - 30 },
    { t: T_SES_F, x: BOWL.x + 50, y: BOWL.y + 10 }, { t: T_SES_F + 0.4, x: BOWL.x - 320, y: BOWL.y + 580 },
  ]);
  const sacude = vaiven(t, 5) * 12 * k(t, T_SES - 0.1, T_SES) * (1 - k(t, T_SES_F, T_SES_F + 0.1));
  const mi = agarra(ts.x + sacude, ts.y, 30);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {uS > 0 && uS < 1 && <line x1={cu.x - 52} y1={cu.y + 34} x2={W.x} y2={W.y} stroke={SOJA_C} strokeWidth={6} strokeLinecap="round" opacity={0.9} />}
      {enMano(t, SOJA_IN, SOJA_OUT) && <g>
        <Mano x={md.x} y={md.y + respira(t)} rot={-35} cierra={0.65} />
        <g transform={`translate(${cu.x} ${cu.y}) rotate(${-inclina}) scale(${1 - 0.08 * k(t, T_SOJA - 0.15, T_SOJA)})`}><Ing tipo="soja" x={0} y={0} s={1.0} /></g>
      </g>}
      <Cae t={t} a={T_SES} b={T_SES_F} x={BOWL.x - 10} y={BOWL.y} ancho={300} color={SESAMO} tam={8} n={50} seed={11} />
      {enMano(t, T_SES - 0.4, T_SES_F + 0.4) && <g>
        <Mano x={mi.x} y={mi.y + respira(t, 2)} rot={30} lado="izq" cierra={0.6} pulgar={0.9} />
        <Trocitos r={10} n={8} color={SESAMO} tam={7} seed={4} u={1 - k(t, T_SES, T_SES_F)} />
      </g>}
      <Destello t={t} at={T_LISTO} x={BOWL.x - 90} y={BOWL.y - 80} s={1.5} />
      <Destello t={t} at={T_LISTO + 0.12} x={BOWL.x + 110} y={BOWL.y + 30} s={1.1} />
      <Destello t={t} at={T_LISTO + 0.24} x={BOWL.x - 40} y={BOWL.y + 130} s={0.9} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

const CORTES = Array.from({ length: 6 }, (_, i) => lerp(T_C0 + 0.1, T_C1 - 0.1, i / 5));
const LAMINAS = Array.from({ length: 3 }, (_, i) => lerp(T_L0 + 0.1, T_L1 - 0.1, i / 2));
export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...AT2.map((at) => ({ s: "pop" as Sfx, t: at, v: 0.7 })),
  { s: "toque", t: T_PES2, v: 0.6 },
  { s: "whoosh", t: esc("s03").s, v: 0.5 },
  { s: "plato", t: T_A1, v: 0.5 },
  { s: "plato", t: T_A2, v: 0.5 },
  { s: "remover", t: T_FLAT, v: 0.8 },
  ...CORTES.map((c) => ({ s: "corte" as Sfx, t: c, v: 0.75 })),
  { s: "click", t: T_C1 + 0.3, v: 0.6 },
  { s: "remover", t: T_GP0, v: 0.5 },
  { s: "remover", t: T_GM0, v: 0.5 },
  { s: "tic", t: T_COLOR, v: 0.7 },
  { s: "corte", t: T_AB - 0.15, v: 0.7 },
  ...LAMINAS.map((c) => ({ s: "corte" as Sfx, t: c, v: 0.7 })),
  { s: "whoosh", t: T_F0, v: 0.45 },
  { s: "tic", t: T_CREM, v: 0.6 },
  ...VIAJES.map((v) => ({ s: "whoosh" as Sfx, t: v.t0, v: 0.45 })),
  ...VIAJES.map((v) => ({ s: "pop" as Sfx, t: v.t1, v: 0.6 })),
  { s: "chorrito", t: T_SOJA, v: 0.9 },
  { s: "papel", t: T_SES, v: 0.5 },
  { s: "ding", t: T_LISTO, v: 0.9 },
];
