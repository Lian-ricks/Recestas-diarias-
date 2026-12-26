// «Fresas con vinagre balsámico y pimienta negra»: escenas de la receta (ingredientes y pasos), vistas desde arriba.
import React from "react";
import {
  Mundo, Cam, Sombra, camara, golpeZoom, deriva, Mano, Salsa, Trocitos, Tabla, Cuchillo, Planta, Trapo,
  Cuchara, Bol, Ing, Chorro, Cae, Destello, Etiqueta, C, GUION, V, esc, en, k, io, outC, lerp, pop, anima, remolino, vaiven, rnd,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- posiciones fijas de la cocina ----------
const TABLA = { x: 400, y: 760 };
const BOL = { x: 790, y: 1080, r: 190 };
const BAL_CASA = { x: 830, y: 560, rot: -10 };
const MIEL_CASA = { x: 300, y: 1210, rot: 6 };
const MOL_CASA = { x: 860, y: 1600, rot: -20 };
const BALSAMICO = "#3A1712";

// ---------- momentos clave (todo sale de la voz) ----------
const FRESAS_X = [175, 285, 395, 505, 615];
const T_CORTE = FRESAS_X.map((_, j) => V("s03a").s + 0.08 + j * 0.27);
const T_ECHA = V("s04a").s + 0.05;
const T_COGE = en("s04b", 0.55);
const T_BAL = esc("s05").s + 0.3, T_BAL_FIN = en("s05a", 0.45);
const T_MIEL = en("s05a", 0.72), T_MIEL_FIN = V("s05b").s + 0.25;
const T_BRILLO = V("s05b").s + 0.15;
const T_PIM = V("s06a").s + 0.15, T_PIM_FIN = V("s06b").s + 0.2;
const T_REM = V("s07a").s - 0.05, T_REM_FIN = en("s07a", 0.42);
const T_RELOJ = en("s07a", 0.3);
const T_LISTO = en("s07a", 0.86);

// ---------- media fresa (corte a lo largo, vista desde arriba) ----------
const FresaMitad: React.FC<{ x: number; y: number; s?: number; rot?: number; bano?: number; brillo?: number }> = ({ x, y, s = 1, rot = 0, bano = 0, brillo = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <Sombra x={0} y={4} rx={40} ry={48} o={0.2} dx={6} dy={10} />
    <path d="M0 58 C-52 22 -50 -36 0 -34 C50 -36 52 22 0 58Z" fill="#D8293C" />
    <path d="M0 48 C-40 18 -38 -26 0 -24 C38 -26 40 18 0 48Z" fill="#F27A86" />
    <path d="M0 36 C-14 14 -14 -10 0 -16 C14 -10 14 14 0 36Z" fill="#FFE1E1" />
    {[-22, 22].map((dx) => <path key={dx} d={`M${dx * 0.3} -12 Q${dx} 6 ${dx * 0.5} 30`} fill="none" stroke="#FFC4C9" strokeWidth={3} opacity={0.8} />)}
    <path d="M-20 -32 L-8 -44 L0 -34 L10 -46 L20 -32 Z" fill={C.hoja} />
    {bano > 0 && <path d="M0 58 C-52 22 -50 -36 0 -34 C50 -36 52 22 0 58Z" fill={BALSAMICO} opacity={0.26 * bano} />}
    {brillo > 0 && <g opacity={brillo}>
      <ellipse cx={-16} cy={-6} rx={9} ry={18} fill="#fff" opacity={0.75} transform="rotate(20 -16 -6)" />
      <circle cx={14} cy={18} r={5} fill="#fff" opacity={0.8} />
    </g>}
  </g>
);

/** dónde acaba cada media fresa dentro del bol (relativo al centro del bol) */
const EN_BOL = (() => {
  const R = rnd(17);
  return FRESAS_X.flatMap((_, j) => [0, 1].map((h) => {
    const i = j * 2 + h, a = (i / 10) * Math.PI * 2 + R() * 0.4, d = i % 3 === 0 ? 38 + R() * 20 : 92 + R() * 26;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, rot: R() * 360 };
  }));
})();
/** dónde está cada media fresa en la tabla (mundo) */
const EN_TABLA = (i: number) => {
  const j = Math.floor(i / 2), h = i % 2 ? 1 : -1;
  return { x: FRESAS_X[j] + h * 26, y: TABLA.y + (j % 2 ? 18 : -14), rot: h * 14 };
};
const VUELO = (i: number) => ({ a: T_ECHA + i * 0.07, b: T_ECHA + i * 0.07 + 0.5 });

const giroDe = (t: number) => (t > T_REM ? (Math.min(t, T_REM_FIN) - T_REM) * 170 : 0);

/** lo que hay en el bol en cada momento: fresas, balsámico, miel y pimienta (todo se queda) */
const EnBol: React.FC<{ t: number }> = ({ t }) => {
  const bal = k(t, T_BAL + 0.1, T_BAL_FIN + 0.4);
  const miel = k(t, T_MIEL + 0.1, T_MIEL_FIN);
  const giro = giroDe(t);
  const mezcla = k(t, T_REM, T_REM_FIN);
  const pulso = t > T_BRILLO ? 0.75 + 0.25 * Math.sin((t - T_BRILLO) * 9) : 1;
  const brillo = Math.max(miel * 0.55, k(t, T_BRILLO, T_BRILLO + 0.4)) * pulso;
  return (
    <g>
      {bal > 0 && <g transform={`rotate(${giro})`}><Salsa r={165} nivel={0.35 + 0.55 * bal + 0.1 * mezcla} color={BALSAMICO} t={t} seed={5} /></g>}
      <g transform={`rotate(${giro})`}>
        {EN_BOL.map((p, i) => (t >= VUELO(i).b ? <FresaMitad key={i} x={p.x} y={p.y} rot={p.rot} s={0.95} bano={bal * (0.6 + 0.4 * mezcla)} brillo={brillo} /> : null))}
        {miel > 0 && <path d="M-110 -40 Q-60 -90 -10 -40 T90 -30 Q120 20 60 50 T-60 60" fill="none" stroke="#F0B33A" strokeWidth={10} strokeLinecap="round"
          strokeDasharray={`${miel * 700} 900`} opacity={0.9 * (1 - mezcla * 0.85)} />}
        {t > T_PIM && <Trocitos r={145} n={80} u={k(t, T_PIM + 0.2, T_PIM_FIN)} color={C.pimienta} tam={7} seed={13} />}
      </g>
    </g>
  );
};

// ---------- frascos y molinillo: dónde están en cada momento ----------
const POUR_BAL = { x: BOL.x + 210, y: BOL.y + 175, rot: -135 };
const POUR_MIEL = { x: BOL.x - 210, y: BOL.y + 175, rot: -45 };
const posBal = (t: number) => anima(t, [
  { t: T_COGE, ...BAL_CASA }, { t: esc("s05").s, x: BAL_CASA.x + 30, y: BAL_CASA.y + 40, rot: -30 },
  { t: T_BAL, ...POUR_BAL }, { t: T_BAL_FIN + 0.05, ...POUR_BAL }, { t: T_BAL_FIN + 0.55, ...BAL_CASA },
]);
const posMiel = (t: number) => anima(t, [
  { t: T_MIEL - 0.75, ...MIEL_CASA }, { t: T_MIEL, ...POUR_MIEL }, { t: T_MIEL_FIN, ...POUR_MIEL }, { t: T_MIEL_FIN + 0.45, ...MIEL_CASA },
]);
const usaMolinillo = (t: number) => t > esc("s06").s - 0.05 && t < esc("s06").e;
/** boca del frasco (hacia +x del frasco, a 150 px del centro) */
const boca = (p: { x: number; y: number; rot: number }, d = 150): [number, number] => {
  const r = (p.rot * Math.PI) / 180;
  return [p.x + Math.cos(r) * d, p.y + Math.sin(r) * d];
};

/** temporizador de cocina (no está en el kit) */
const Reloj: React.FC<{ x: number; y: number; s: number; ang: number }> = ({ x, y, s, ang }) => {
  if (s <= 0) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={0} y={0} rx={70} o={0.25} />
      <circle r={70} fill="#E2483B" />
      <circle r={56} fill="#FFFFFF" />
      {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <line key={i} x1={Math.sin(a) * 44} y1={-Math.cos(a) * 44} x2={Math.sin(a) * 52} y2={-Math.cos(a) * 52} stroke={C.tinta} strokeWidth={i % 3 ? 2 : 4} />; })}
      <path d={`M0 0 L0 -42 A42 42 0 0 1 ${Math.sin(ang) * 42} ${-Math.cos(ang) * 42} Z`} fill="#F7B3AC" opacity={0.8} />
      <line x1={0} y1={0} x2={Math.sin(ang) * 40} y2={-Math.cos(ang) * 40} stroke={C.tinta} strokeWidth={6} strokeLinecap="round" />
      <circle r={9} fill={C.tinta} />
      <rect x={-14} y={-92} width={28} height={24} rx={8} fill="#B8352B" />
    </g>
  );
};

// ---------- la cocina: todo vive en su sitio y la cámara se mueve por ella ----------
const Cocina: React.FC<{ t: number }> = ({ t }) => {
  const reloj = pop(t, T_RELOJ, 0.35);
  return (
    <g>
      <Trapo x={150} y={1520} rot={-8} color="#C8283C" />
      <Planta x={1000} y={1720} t={t} />
      {t < esc("s07").s && <Cuchara x={500} y={1620} rot={8} />}
      <Tabla x={TABLA.x} y={TABLA.y} w={640} h={340} rot={2} />
      {/* fresas en la tabla: enteras, cortadas y luego volando al bol */}
      {FRESAS_X.map((fx, j) => (t < T_CORTE[j] ? <Ing key={j} tipo="fresa" x={fx} y={TABLA.y + (j % 2 ? 18 : -14)} s={0.82} rot={j % 2 ? 6 : -6} /> : null))}
      {EN_BOL.map((_, i) => {
        const j = Math.floor(i / 2);
        if (t < T_CORTE[j] || t >= VUELO(i).a) return null;
        const p = EN_TABLA(i), abre = outC(k(t, T_CORTE[j], T_CORTE[j] + 0.15));
        return <FresaMitad key={i} x={lerp(FRESAS_X[j], p.x, abre)} y={p.y} rot={p.rot * abre} s={0.82} />;
      })}
      {!(t > T_CORTE[0] - 0.5 && t < T_ECHA) && <Cuchillo x={260} y={1010} rot={-6} />}
      {!usaMolinillo(t) && <Ing tipo="pimienta" x={MOL_CASA.x} y={MOL_CASA.y} rot={MOL_CASA.rot} s={1} />}
      <Bol x={BOL.x} y={BOL.y} r={BOL.r}><EnBol t={t} /></Bol>
      <Ing tipo="frasco" color={BALSAMICO} x={posBal(t).x} y={posBal(t).y} rot={posBal(t).rot} s={0.9} />
      <Ing tipo="miel" x={posMiel(t).x} y={posMiel(t).y} rot={posMiel(t).rot} s={0.9} />
      {/* mitades en el aire, de la tabla al bol */}
      {EN_BOL.map((q, i) => {
        const { a, b } = VUELO(i);
        if (t < a || t >= b) return null;
        const u = io(k(t, a, b)), p = EN_TABLA(i);
        return <FresaMitad key={i} x={lerp(p.x, BOL.x + q.x, u)} y={lerp(p.y, BOL.y + q.y, u)} rot={lerp(p.rot, q.rot, u)} s={0.82 + 0.3 * Math.sin(u * Math.PI)} />;
      })}
      <Reloj x={1000} y={830} s={reloj} ang={lerp(0, Math.PI * 1.6, io(k(t, T_RELOJ, T_RELOJ + 0.8)))} />
    </g>
  );
};

const respira = (t: number, f = 0) => Math.sin(t * 2 + f) * 6;

// ---------- S02 · ingredientes ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s02");
  const ings = GUION.ingredientes ?? [];
  const POS = [[300, 520, -10], [770, 560, 8], [300, 860, 0], [770, 880, -4]];
  const AT = [e.s - 0.45, e.s - 0.3, e.s + 0.35, en("s02a", 0.55)];
  // etiquetas: las de la izquierda por encima, las de la derecha por debajo (no se pisan)
  const LAB = [[40, -60, 60, -80], [-10, 50, -250, 70], [40, -60, 40, -80], [-10, 50, -230, 70]];
  const cam = golpeZoom(deriva({ cx: 540, cy: 840, z: 1.12 }, t, e.s, e.e, 0.07), t, [AT[3]], 0.04);
  const raro = k(t, AT[3] + 0.3, AT[3] + 1.1);
  return (
    <Mundo cam={cam}>
      <Trapo x={540} y={1600} w={700} h={220} rot={-3} color="#C8283C" />
      {ings.slice(0, 4).map((g, i) => {
        const [x, y, r] = POS[i], p = pop(t, AT[i], 0.35);
        if (p <= 0) return null;
        if (g.tipo === "fresa") {
          return <g key={i} transform={`translate(${x} ${y + (1 - p) * 30}) scale(${p})`}>
            <Ing tipo="fresa" x={-60} y={10} s={1.3} rot={-18} /><Ing tipo="fresa" x={60} y={20} s={1.3} rot={14} /><Ing tipo="fresa" x={0} y={-50} s={1.4} rot={-2} />
          </g>;
        }
        // la pimienta es «la que no debería estar aquí»: tiembla un poco
        const tiembla = g.tipo === "pimienta" ? Math.sin(t * 40) * 6 * Math.sin(raro * Math.PI) : 0;
        return <Ing key={i} tipo={g.tipo} color={g.tipo === "frasco" ? BALSAMICO : g.color} x={x} y={y + (1 - p) * 30} s={1.45 * p} rot={r + tiembla} />;
      })}
      {ings.slice(0, 4).map((g, i) => {
        const [x, y] = POS[i], [ox, oy, dx, dy] = LAB[i];
        return <Etiqueta key={`e${i}`} t={t} at={AT[i] + 0.12} x={x + ox} y={y + oy} texto={g.nombre} dx={dx} dy={dy} />;
      })}
    </Mundo>
  );
};

// ---------- S03 · cortar las fresas por la mitad ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s03");
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: 330, cy: 870, z: 1.6 }, { t: e.e, cx: 470, cy: 880, z: 1.7 }]), t, [e.s]);
  // el cuchillo va de fresa en fresa y baja en cada corte
  const claves = T_CORTE.flatMap((tc, j) => [{ t: tc - 0.12, x: FRESAS_X[j] }, { t: tc + 0.05, x: FRESAS_X[j] }]);
  const cx = anima(t, [{ t: e.s - 0.2, x: FRESAS_X[0] - 60 }, ...claves, { t: e.e + 0.2, x: FRESAS_X[4] + 120 }]).x;
  const golpe = T_CORTE.reduce((m, tc) => Math.max(m, Math.sin(k(t, tc - 0.08, tc + 0.1) * Math.PI)), 0);
  const ky = TABLA.y + 120 - golpe * 22;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Mano x={cx - 170} y={TABLA.y + 260 + respira(t)} rot={30} lado="izq" cierra={0.4} s={0.8} />
      <Cuchillo x={cx} y={ky} rot={90} s={0.95} />
      <Mano x={cx + 10} y={ky + 235 + respira(t, 1)} rot={-6} cierra={0.85} s={0.85} />
    </Mundo>
  );
};

// ---------- S04 · las mitades al bol, y «ahora viene lo raro» ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s04"), raro = V("s04b").s;
  const cam = golpeZoom(camara(t, [
    { t: e.s, cx: 560, cy: 1000, z: 1.15 }, { t: T_ECHA + 1.1, cx: 640, cy: 1050, z: 1.22 },
    { t: raro, cx: 700, cy: 820, z: 1.25 }, { t: e.e, cx: 760, cy: 780, z: 1.45 },
  ]), t, [e.s, raro]);
  const barre = anima(t, [{ t: e.s, x: 60, y: 960, rot: 60 }, { t: T_ECHA + 0.15, x: 120, y: 880, rot: 70 }, { t: T_ECHA + 0.9, x: 560, y: 860, rot: 72 }, { t: T_ECHA + 1.4, x: 200, y: 1400, rot: 40 }]);
  const der = anima(t, [{ t: e.s, x: 1060, y: 1330, rot: -40 }, { t: T_ECHA + 1.0, x: 1060, y: 1330, rot: -40 }, { t: raro, x: 1200, y: 1200, rot: -40 }, { t: T_COGE, x: BAL_CASA.x + 70, y: BAL_CASA.y + 110, rot: -40 }]);
  const coge = t >= T_COGE ? { x: posBal(t).x + 70, y: posBal(t).y + 110 } : der;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {t < T_ECHA + 1.4 && <Mano {...barre} y={barre.y + respira(t)} lado="izq" cierra={0.1} abre={0.2} />}
      <Mano x={coge.x} y={coge.y + respira(t, 2)} rot={der.rot} cierra={t >= T_COGE - 0.1 ? 0.7 : 0.3} />
    </Mundo>
  );
};

// ---------- S05 · chorrito de balsámico, hilo de miel, y brillan ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s05");
  const cam = golpeZoom(camara(t, [
    { t: e.s, cx: 820, cy: 1160, z: 1.35 }, { t: T_BAL_FIN, cx: 800, cy: 1170, z: 1.42 },
    { t: T_MIEL, cx: 760, cy: 1170, z: 1.45 }, { t: T_BRILLO, cx: 790, cy: 1180, z: 1.6 }, { t: e.e, cx: 790, cy: 1180, z: 1.72 },
  ]), t, [e.s, T_BRILLO]);
  const b = posBal(t), m = posMiel(t);
  const [bx, by] = boca(b), [mx, my] = boca(m);
  const sueltaBal = T_BAL_FIN + 0.55, sueltaMiel = T_MIEL_FIN + 0.45;
  const der = t < sueltaBal ? { x: b.x + 70, y: b.y + 110 } : { x: lerp(BAL_CASA.x + 70, 1250, io(k(t, sueltaBal, sueltaBal + 0.5))), y: lerp(BAL_CASA.y + 110, 1500, io(k(t, sueltaBal, sueltaBal + 0.5))) };
  const izqLlega = anima(t, [{ t: T_MIEL - 1.2, x: -150, y: 1600 }, { t: T_MIEL - 0.75, x: MIEL_CASA.x - 70, y: MIEL_CASA.y + 110 }]);
  const izq = t < T_MIEL - 0.75 ? izqLlega : t < sueltaMiel ? { x: m.x - 70, y: m.y + 110 } : { x: lerp(MIEL_CASA.x - 70, -150, io(k(t, sueltaMiel, sueltaMiel + 0.5))), y: lerp(MIEL_CASA.y + 110, 1650, io(k(t, sueltaMiel, sueltaMiel + 0.5))) };
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Chorro x1={bx} y1={by} x2={BOL.x - 20} y2={BOL.y - 30} u={k(t, T_BAL + 0.02, T_BAL_FIN + 0.1)} color={BALSAMICO} ancho={16} />
      <Chorro x1={mx} y1={my} x2={BOL.x + 10} y2={BOL.y - 20} u={k(t, T_MIEL + 0.02, T_MIEL_FIN)} color="#F0B33A" ancho={10} />
      {t < sueltaBal + 0.6 && <Mano x={der.x} y={der.y + respira(t)} rot={-40} cierra={t < sueltaBal ? 0.7 : 0.3} />}
      {t > T_MIEL - 1.2 && t < sueltaMiel + 0.6 && <Mano x={izq.x} y={izq.y + respira(t, 1)} rot={40} lado="izq" cierra={t > T_MIEL - 0.8 && t < sueltaMiel ? 0.7 : 0.3} />}
      <Destello t={t} at={T_BRILLO + 0.1} x={BOL.x - 70} y={BOL.y - 50} s={1.1} />
      <Destello t={t} at={T_BRILLO + 0.35} x={BOL.x + 80} y={BOL.y + 30} s={0.9} />
      <Destello t={t} at={T_BRILLO + 0.6} x={BOL.x - 10} y={BOL.y + 90} s={0.8} />
    </Mundo>
  );
};

// ---------- S06 · pimienta negra encima ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s06"), verdad = V("s06b").s;
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: 800, cy: 1150, z: 1.3 }, { t: verdad, cx: 790, cy: 1140, z: 1.55 }, { t: e.e, cx: 790, cy: 1150, z: 1.75 }]), t, [e.s, verdad]);
  const g = t > T_PIM && t < T_PIM_FIN ? Math.sin(t * 14) * 8 : 0;
  const arriba = { x: BOL.x + 40, y: BOL.y - 10, rot: -60 };
  const mol = anima(t, [{ t: e.s - 0.05, ...MOL_CASA }, { t: T_PIM, ...arriba }, { t: T_PIM_FIN, ...arriba }, { t: e.e, x: MOL_CASA.x, y: MOL_CASA.y, rot: MOL_CASA.rot }]);
  const [hx, hy] = boca(mol, 120);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_PIM + 0.1} b={T_PIM_FIN} x={lerp(hx, BOL.x, 0.5)} y={lerp(hy, BOL.y, 0.5) + 20} ancho={200} color={C.pimienta} tam={7} n={60} seed={4} />
      <Ing tipo="pimienta" x={mol.x} y={mol.y} s={1.05} rot={mol.rot + g} />
      <Mano x={mol.x + 125} y={mol.y + 175 + respira(t)} rot={-38 + g * 0.5} cierra={0.75} s={0.85} />
    </Mundo>
  );
};

// ---------- S07 · mezcla, reposa diez minutos y listo ----------
const S07: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s07");
  const cam = golpeZoom(camara(t, [
    { t: e.s, cx: 790, cy: 1170, z: 1.62 }, { t: T_REM_FIN, cx: 800, cy: 1130, z: 1.5 },
    { t: T_LISTO, cx: 830, cy: 1190, z: 1.3 }, { t: e.e, cx: 820, cy: 1200, z: 1.38 },
  ]), t, [e.s, T_LISTO]);
  const [dx, dy] = remolino(t, 55, 1.3);
  const sale = io(k(t, T_REM_FIN, T_REM_FIN + 0.5));
  const cab = { x: BOL.x + dx * (1 - sale), y: BOL.y + dy * (1 - sale) };
  const ox = sale * 500, oy = sale * 600;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {sale < 1 && <g transform={`translate(${ox} ${oy})`}>
        <Cuchara x={cab.x + 92} y={cab.y + 77} rot={40} />
        <Mano x={cab.x + 250} y={cab.y + 210 + respira(t)} rot={-50} cierra={0.75} />
      </g>}
      <Destello t={t} at={T_LISTO} x={BOL.x - 60} y={BOL.y - 70} s={1.4} />
      <Destello t={t} at={T_LISTO + 0.15} x={BOL.x + 80} y={BOL.y + 40} s={1} />
      <Destello t={t} at={T_LISTO + 0.3} x={BOL.x - 20} y={BOL.y + 100} s={0.8} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

const AT_ING = [esc("s02").s - 0.45, esc("s02").s - 0.3, esc("s02").s + 0.35, en("s02a", 0.55)];
export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...AT_ING.map((a, i) => ({ s: "pop" as Sfx, t: Math.max(a, esc("s02").s) + i * 0.02, v: 0.7 })),
  ...T_CORTE.map((tc) => ({ s: "corte" as Sfx, t: tc - 0.05, v: 0.7 })),
  { s: "whoosh", t: T_ECHA, v: 0.6 },
  { s: "plato", t: VUELO(0).b, v: 0.5 },
  { s: "click", t: T_COGE, v: 0.7 },
  { s: "chorrito", t: T_BAL, v: 0.9 },
  { s: "chorrito", t: T_MIEL, v: 0.6 },
  { s: "tic", t: T_BRILLO + 0.1, v: 0.6 },
  { s: "molinillo", t: T_PIM, v: 1 },
  { s: "remover", t: T_REM, v: 0.9 },
  { s: "tic", t: T_RELOJ, v: 0.7 },
  { s: "ding", t: T_LISTO, v: 0.9 },
];
