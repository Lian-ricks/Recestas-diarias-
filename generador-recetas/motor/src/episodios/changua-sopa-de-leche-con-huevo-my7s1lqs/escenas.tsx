// Changua: sopa de leche con huevo. Cocina de frente, un plano por paso; la olla conserva todo lo que se le echa.
import React from "react";
import {
  Frente, Chip, BolVidrio, Hornilla, OllaF, Jarra, Cucharita, CaeF, Listo, Apoyo, Vapor, F, TOPE, mezcla,
  C, V, esc, en, palabras, k, io, outC, lerp, pop, rnd, vaiven, clamp,
} from "../../kit";
import type { Sfx } from "../../Video";

const LECHE = "#F3E8CC", AGUA = "#BFE0F2", CLARA = "#FFFFFF", YEMA = "#F5A81C", YEMA_LUZ = "#FFD063";

// ---------- momentos (todo sale de la voz) ----------
/** inicio de la palabra i de una línea; si no hay tiempos por palabra, usa la fracción u */
const pal = (id: string, i: number, u: number) => palabras(id)[i]?.[0] ?? en(id, u);
const T_ING = [esc("s02").s - 0.3, pal("s02a", 1, 0.12), pal("s02a", 2, 0.28), pal("s02a", 3, 0.42)];
const T_PAN = pal("s02a", 6, 0.64), T_SAL_ING = T_PAN + 0.35, T_SECRETO = pal("s02a", 10, 0.86);
const T_LECHE = pal("s03a", 2, 0.25), T_AGUA = pal("s03a", 6, 0.75);
const T_SUBE = pal("s03b", 3, 0.35), T_DERRAMA = pal("s03b", 6, 0.8);
const T_CEB = pal("s04a", 0, 0) + 0.12, T_CHIP_CEB = pal("s04a", 1, 0.15), T_SAL = pal("s04a", 5, 0.72);
const T_H1 = V("s05a").s + 0.25, T_H2 = T_H1 + 0.5, T_CHIP_H = pal("s05a", 1, 0.25);
const T_ROMPE = pal("s05b", 1, 0.1), T_YEMA = pal("s05b", 3, 0.32), T_PIERDE = pal("s05b", 4, 0.62);
const T_CUATRO = pal("s06a", 1, 0.22), T_SUAVE = pal("s06a", 4, 0.72);
const T_SIRVE = V("s07a").s, T_CIL = pal("s07a", 4, 0.42) + 0.1, T_CHIP_CIL = pal("s07a", 6, 0.6), T_LISTO = pal("s07a", 8, 0.86);

// ---------- piezas ----------
const Botella: React.FC = () => (
  <g>
    <Apoyo x={0} y={0} ancho={210} />
    <path d="M-45 -440 L45 -440 L45 -350 Q95 -310 95 -240 L95 -20 Q95 0 75 0 L-75 0 Q-95 0 -95 -20 L-95 -240 Q-95 -310 -45 -350 Z" fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={6} />
    <path d="M-39 -380 L39 -380 L39 -346 Q87 -304 87 -238 L87 -22 Q87 -8 73 -8 L-73 -8 Q-87 -8 -87 -22 L-87 -238 Q-87 -304 -39 -346 Z" fill="#FFFDF6" />
    <rect x={-54} y={-466} width={108} height={38} rx={12} fill="#3D6FB6" />
    <path d="M-62 -240 L-62 -60" stroke="#DCE6EE" strokeWidth={14} strokeLinecap="round" />
  </g>
);
const HuevoPie: React.FC<{ x: number; y?: number; s?: number; color?: string }> = ({ x, y = 0, s = 1, color = "#EBC29A" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -150 C44 -150 62 -86 62 -56 C62 -18 34 0 0 0 C-34 0 -62 -18 -62 -56 C-62 -86 -44 -150 0 -150 Z" fill={color} />
    <ellipse cx={-22} cy={-92} rx={11} ry={24} fill="#fff" opacity={0.45} transform="rotate(14 -22 -92)" />
  </g>
);
const Huevos: React.FC = () => (
  <g>
    <Apoyo x={0} y={0} ancho={250} />
    <HuevoPie x={-60} s={1.3} color="#E3B588" />
    <HuevoPie x={66} s={1.4} />
  </g>
);
const CebollaLarga: React.FC = () => (
  <g>
    <Apoyo x={0} y={0} ancho={190} />
    {[-1, 1, 0].map((d) => (
      <g key={d} transform={`translate(${d * 46} 0) rotate(${d * 5})`}>
        {[-1, 1, 0].map((h) => <path key={h} d={`M-14 -230 Q${h * 30 - 14} -350 ${h * 52} ${-450 + Math.abs(h) * 40} Q${h * 34 + 16} -340 14 -230 Z`} fill={h ? C.hoja : C.hojaLuz} />)}
        <path d="M-17 -240 L17 -240 L20 -60 Q36 -30 20 -12 Q0 4 -20 -12 Q-36 -30 -20 -60 Z" fill="#F4F3E2" />
        <path d="M-17 -240 L17 -240 L18 -170 L-18 -170 Z" fill="#B9D98A" />
        <path d="M-8 -150 L-10 -50" stroke="#D8DBBE" strokeWidth={5} strokeLinecap="round" />
        <path d="M-12 -6 l-8 12 M0 -4 l0 12 M12 -6 l8 12" stroke="#D9D3B4" strokeWidth={4} strokeLinecap="round" />
      </g>
    ))}
    <rect x={-74} y={-152} width={148} height={24} rx={10} fill="#C9483B" />
  </g>
);
const HojaCil: React.FC<{ s?: number; color?: string }> = ({ s = 1, color = C.hojaLuz }) => (
  <g transform={`scale(${s})`}>
    <path d="M0 24 L0 0" stroke={C.hojaOscura} strokeWidth={5} strokeLinecap="round" />
    <circle cx={-17} cy={-2} r={14} fill={color} /><circle cx={17} cy={-2} r={14} fill={color} /><circle cx={0} cy={-19} r={16} fill={color} />
    <path d="M0 2 L0 -20 M0 0 L-16 -5 M0 0 L16 -5" stroke={C.hojaOscura} strokeWidth={2.5} opacity={0.6} />
  </g>
);
const Cilantro: React.FC = () => {
  const ramas = [[-92, -300], [92, -304], [-50, -372], [52, -376], [0, -420], [-112, -238], [112, -240], [0, -318], [-42, -272], [46, -270]];
  return (
    <g>
      <Apoyo x={0} y={0} ancho={170} />
      {ramas.map(([x, y], i) => <path key={i} d={`M${x * 0.15} -20 Q${x * 0.3} ${y * 0.6} ${x} ${y}`} stroke={C.hojaOscura} strokeWidth={7} fill="none" />)}
      {ramas.map(([x, y], i) => <g key={`h${i}`} transform={`translate(${x} ${y}) rotate(${x * 0.25})`}><HojaCil s={1.9} color={i % 2 ? C.hoja : C.hojaLuz} /></g>)}
      <path d="M-68 -160 L68 -160 L58 0 L-58 0 Z" fill="#9FCBEA" opacity={0.35} />
      <path d="M-70 -190 L70 -190 L58 0 L-58 0 Z" fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={6} />
    </g>
  );
};
/** rebanada de pan tostado de pie (base en 0,0; 200 de ancho) */
const Tostada: React.FC = () => (
  <g>
    <path d="M-92 0 L-92 -110 C-128 -140 -110 -205 -54 -205 L54 -205 C110 -205 128 -140 92 -110 L92 0 Q92 6 84 6 L-84 6 Q-92 6 -92 0 Z" fill="#9A5F2C" />
    <path d="M-76 -10 L-76 -116 C-106 -140 -92 -188 -50 -188 L50 -188 C92 -188 106 -140 76 -116 L76 -10 Z" fill="#E3AF66" />
    <path d="M-54 -28 L-54 -112 C-70 -132 -62 -166 -34 -166 L34 -166 C62 -166 70 -132 54 -112 L54 -28 Z" fill="#CF9147" opacity={0.7} />
    {[[-28, -130], [22, -146], [30, -88], [-20, -70], [8, -108], [-38, -100], [34, -48]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={7} ry={5} fill="#A8692F" opacity={0.75} />)}
  </g>
);
const Salero: React.FC = () => (
  <g>
    <Apoyo x={0} y={0} ancho={230} />
    <path d="M-104 -112 Q-60 -196 0 -196 Q60 -196 104 -112 Z" fill="#FFFFFF" />
    {[[-40, -140], [10, -166], [44, -136], [-10, -132]].map(([x, y], i) => <rect key={i} x={x} y={y} width={9} height={9} rx={2} fill="#CFD6DE" />)}
    <path d="M-124 -116 L124 -116 Q112 0 58 0 L-58 0 Q-112 0 -124 -116 Z" fill={F.azulBol} />
    <rect x={-130} y={-126} width={260} height={20} rx={10} fill={F.azulBolOsc} />
  </g>
);

/** huevo en la leche: cuaja 0 (clara transparente) .. 1 (clara blanca) */
const HuevoAgua: React.FC<{ cuaja?: number; t?: number; s?: number }> = ({ cuaja = 0, t = 0, s = 1 }) => (
  <g transform={`scale(${s * (1 + 0.02 * Math.sin(t * 3))} ${s})`}>
    <path d="M-84 6 C-94 -30 -52 -44 -26 -50 C6 -64 46 -50 62 -34 C98 -20 88 24 60 34 C34 56 -10 46 -34 44 C-62 44 -78 30 -84 6 Z"
      fill={mezcla("#FFF3C4", CLARA, cuaja)} opacity={0.5 + 0.5 * cuaja} stroke={mezcla("#D9C48A", "#D8CDB4", cuaja)} strokeWidth={4} />
    <circle cy={-4} r={34} fill={YEMA} />
    <ellipse cx={-11} cy={-16} rx={11} ry={8} fill={YEMA_LUZ} />
  </g>
);

// ---------- la olla del vídeo ----------
const OL = 520, OL_Y = TOPE - 58, OL_A = OL * 0.62; // ancho, base y alto de la olla
const NIVEL = 0.64;
const sup = (nivel: number) => -30 - (OL_A - 56) * nivel; // altura de la superficie, dentro de la olla
const HUEVOS = [{ x: -92, y: -98 }, { x: 92, y: -104 }];

const RUEDAS = (() => {
  const R = rnd(9);
  return Array.from({ length: 18 }, (_, i) => ({
    x: -186 + (i * 372) / 17 + (R() - 0.5) * 14, prof: i % 3 === 0 ? 24 + R() * 14 : R() * 8, rot: R() * 180, orden: ((i * 7) % 18) / 18, verde: i % 2 === 0,
  }));
})();
const Rueda: React.FC<{ r?: number; verde?: boolean }> = ({ r = 17, verde }) => (
  <g>
    <circle r={r} fill={verde ? C.hojaLuz : "#B9D98A"} stroke={C.hojaOscura} strokeWidth={2.5} />
    <circle r={r * 0.62} fill="#F1F5D8" /><circle r={r * 0.28} fill={verde ? C.hojaLuz : "#CFE3A4"} />
  </g>
);
const caeRueda = (t: number, orden: number) => { const a = T_CEB + orden * 0.6; return io(k(t, a, a + 0.42)); };
const CebollaDentro: React.FC<{ t: number }> = ({ t }) => (
  <g>{RUEDAS.map((p, i) => {
    const u = caeRueda(t, p.orden);
    return u > 0 && <g key={i} transform={`translate(${p.x} ${lerp(-900, sup(NIVEL) + p.prof, u) + (u >= 1 ? 4 * Math.sin(t * 2.4 + i) : 0)}) rotate(${p.rot + u * 120})`}><Rueda verde={p.verde} /></g>;
  })}</g>
);

const Olla: React.FC<{ t: number; nivel?: number; color?: string; hierve?: number; fuego?: number; vapor?: number; children?: React.ReactNode }> = ({ t, nivel = NIVEL, color = LECHE, hierve = 0.3, fuego = 0.6, vapor = 0.6, children }) => (
  <g>
    <Vapor t={t} x={540} y={OL_Y - OL_A - 10} ancho={340} fuerza={vapor} />
    <Apoyo x={540} ancho={430} />
    <Hornilla t={t} x={540} on={fuego} ancho={390} />
    {[-150, 0, 150].map((d) => <rect key={d} x={540 + d - 9} y={OL_Y - 14} width={18} height={44} rx={5} fill={F.hierroLuz} />)}
    <OllaF t={t} x={540} y={OL_Y} ancho={OL} nivel={nivel} color={color} hierve={hierve}>{children}</OllaF>
  </g>
);

// s02 · ingredientes en dos tandas: cuatro que llenan la encimera y luego el pan (el secreto) con la sal
const S02: React.FC<{ t: number }> = ({ t }) => {
  const sale = io(k(t, T_PAN - 0.3, T_PAN + 0.1));
  const items = [<Botella key="l" />, <Huevos key="h" />, <CebollaLarga key="c" />, <Cilantro key="i" />];
  const nombres = ["LECHE", "HUEVOS", "CEBOLLA LARGA", "CILANTRO"];
  const xs = [128, 374, 632, 898];
  const abre = io(k(t, esc("s02").s, T_ING[2])); // empieza cerca de la leche y se abre
  const n = T_ING.filter((a) => t >= a).length - 1;
  const chip = t >= T_SAL_ING ? ["PAN TOSTADO Y SAL", T_SAL_ING] as const : t >= T_PAN ? ["PAN TOSTADO", T_PAN] as const : [nombres[Math.max(0, n)], T_ING[Math.max(0, n)]] as const;
  const brillo = k(t, T_SECRETO - 0.1, T_SECRETO + 0.6);
  return (
    <Frente t={t} id="s02" cx={lerp(200, 540, abre)} base={lerp(1.75, 1, abre)} z={0.03} encima={<Chip t={t} at={chip[1]} texto={chip[0]} />}>
      {sale < 1 && items.map((it, i) => {
        const p = pop(t, T_ING[i], 0.35);
        return p > 0 && <g key={i} transform={`translate(${xs[i] - 1200 * sale} ${TOPE}) scale(${p * 1.02})`}>{it}</g>;
      })}
      {t >= T_PAN && (
        <g transform={`translate(${lerp(1300, 370, outC(k(t, T_PAN - 0.15, T_PAN + 0.25)))} ${TOPE})`}>
          <Apoyo x={0} y={0} ancho={500} />
          <defs><radialGradient id="haloPan"><stop offset="0.45" stopColor="#FFD98A" stopOpacity="0.75" /><stop offset="1" stopColor="#FFD98A" stopOpacity="0" /></radialGradient></defs>
          <circle cy={-250} r={440} fill="url(#haloPan)" opacity={Math.sin(brillo * Math.PI)} />
          <g transform="translate(96 -4) rotate(7) scale(1.95)" opacity={1}><Tostada /></g>
          <g transform={`translate(-40 -8) rotate(${-4 + 2 * vaiven(t, 1.5) * brillo * (1 - brillo) * 4}) scale(2.25)`}><Tostada /></g>
        </g>
      )}
      {t >= T_SAL_ING && <g transform={`translate(850 ${TOPE}) scale(${1.4 * pop(t, T_SAL_ING, 0.35)})`}><Salero /></g>}
    </Frente>
  );
};

/** jarra que entra por la derecha, vierte en la olla desde a y se va; dur = lo que dura el chorro */
const GIRO = 78, J_ANCHO = 150, J_ALTO = 200;
const Vierte: React.FC<{ t: number; a: number; dur: number; color: string }> = ({ t, a, dur, color }) => {
  const ent = io(k(t, a - 0.4, a)) * (1 - io(k(t, a + dur, a + dur + 0.3)));
  if (ent <= 0) return null;
  const g = (GIRO * Math.PI) / 180, bx = -Math.cos(g) * J_ANCHO / 2 - Math.sin(g) * J_ALTO, by = Math.sin(g) * J_ANCHO / 2 - Math.cos(g) * J_ALTO;
  const X = 560 - bx, Y = OL_Y - OL_A - 210;
  return (
    <g>
      {t > a && t < a + dur && <path d={`M${X + bx + 4} ${Y + by} Q540 ${Y + by + 10} 540 ${Y + by + 70} L540 ${lerp(Y + by + 70, OL_Y - OL_A, k(t, a, a + 0.12))}`} stroke={color} strokeWidth={26} fill="none" strokeLinecap="round" />}
      <Jarra x={lerp(1150, X, ent)} y={Y} giro={GIRO * ent} nivel={0.9 * (1 - 0.85 * k(t, a, a + dur))} color={color} ancho={J_ANCHO} alto={J_ALTO} asa />
    </g>
  );
};

// s03 · leche y agua en la olla; con el fuego fuerte sube la espuma y se derrama
const S03: React.FC<{ t: number }> = ({ t }) => {
  const D1 = 0.75, D2 = 0.55, a2 = Math.max(T_AGUA, T_LECHE + D1 + 0.3);
  const lleno = 0.38 * k(t, T_LECHE + 0.1, T_LECHE + D1) + 0.26 * k(t, a2 + 0.1, a2 + D2);
  const sube = io(k(t, T_SUBE - 0.2, T_DERRAMA)), cae = k(t, T_DERRAMA - 0.1, esc("s03").e);
  const nivel = lleno + 0.36 * sube;
  const cayendo = (t > T_LECHE + 0.1 && t < T_LECHE + D1) ? "#FFFDF6" : (t > a2 + 0.1 && t < a2 + D2) ? AGUA : null;
  const chip = t >= T_SUBE ? ["SIN HERVIR FUERTE", T_SUBE] as const : t >= a2 ? ["1 TAZA DE AGUA", a2] as const : ["1 TAZA DE LECHE", T_LECHE + 0.15] as const;
  return (
    <Frente t={t} id="s03" base={1.4} encima={<Chip t={t} at={chip[1]} texto={chip[0]} />}>
      <Vierte t={t} a={T_LECHE} dur={D1} color="#FFFDF6" />
      <Vierte t={t} a={a2} dur={D2} color={AGUA} />
      <Olla t={t} nivel={nivel} hierve={0.2 * k(t, a2, a2 + 0.5) + 0.8 * sube} fuego={k(t, esc("s03").s - 0.1, V("s03a").s + 0.2) * (0.6 + 0.7 * sube)} vapor={0.4 * k(t, a2, a2 + 0.6) + 0.6 * sube}>
        {cayendo && <rect x={-13} y={-OL_A} width={26} height={OL_A + sup(nivel) + 14} fill={cayendo} />}
        {nivel > 0.02 && <rect x={-OL} y={sup(nivel)} width={OL * 2} height={8 + 34 * sube} fill="#FFFDF6" opacity={0.9} />}
      </Olla>
      {cae > 0 && (
        <g transform={`translate(540 ${OL_Y - OL_A - 8})`} fill="#FFFDF6">
          {[-190, -105, -20, 70, 150, 205].map((x, i) => <ellipse key={i} cx={x} cy={-4 - 5 * Math.sin(t * 9 + i)} rx={64} ry={(i % 2 ? 40 : 50) * outC(cae)} />)}
          <rect x={-262} y={-12} width={524} height={28} rx={14} opacity={outC(cae)} />
          {[[-236, 190], [-196, 90], [-60, 60], [110, 80], [200, 120], [240, 220]].map(([x, l], i) => <rect key={i} x={x - 17} y={-8} width={34} height={20 + l * cae * cae} rx={17} />)}
        </g>
      )}
    </Frente>
  );
};

// s04 · la cebolla cae y se queda flotando; una cucharita echa la sal
const S04: React.FC<{ t: number }> = ({ t }) => (
  <Frente t={t} id="s04" base={1.5} z={0.06} encima={
    <Chip t={t} at={t >= T_SAL - 0.15 ? T_SAL - 0.15 : T_CHIP_CEB} texto={t >= T_SAL - 0.15 ? "1 PIZCA DE SAL" : "CEBOLLA PICADA"} />}>
    {RUEDAS.map((p, i) => {
      const u = caeRueda(t, p.orden);
      return u > 0 && u < 1 && <g key={i} transform={`translate(${540 + p.x} ${OL_Y + lerp(-900, sup(NIVEL) + p.prof, u)}) rotate(${p.rot + u * 120})`}><Rueda verde={p.verde} /></g>;
    })}
    <CaeF t={t} a={T_SAL} x={540} y0={OL_Y - OL_A - 130} y1={OL_Y - OL_A + 30} n={34} ancho={90} dur={0.5} color="#FFFFFF" tam={16} forma="grano" quedan={false} />
    <Olla t={t}><CebollaDentro t={t} /></Olla>
    <Cucharita t={t} at={T_SAL} x={560} y={OL_Y - OL_A - 130} color="#FFFFFF" />
  </Frente>
);

/** cáscara que entra entera, se parte en `a` y se retira; el huevo cae aparte */
const Cascara: React.FC<{ t: number; a: number; x: number }> = ({ t, a, x }) => {
  const ent = io(k(t, a - 0.4, a - 0.1)), ab = outC(k(t, a, a + 0.2)), va = io(k(t, a + 0.35, a + 0.7));
  if (ent <= 0 || va >= 1) return null;
  const toque = k(t, a - 0.12, a) * (1 - ab);
  return (
    <g transform={`translate(${x} ${lerp(-60, OL_Y - OL_A - 130, ent) - 500 * va})`}>
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${d * 52 * ab} ${-12 * ab}) rotate(${90 + d * 38 * ab + 6 * toque * vaiven(t, 9)})`}>
          <path d={d < 0 ? "M-54 0 L-34 12 L-14 -8 L8 12 L30 -8 L54 0 C54 40 34 60 0 60 C-34 60 -54 40 -54 0 Z" : "M-54 0 L-34 12 L-14 -8 L8 12 L30 -8 L54 0 C52 -50 30 -88 0 -88 C-30 -88 -52 -50 -54 0 Z"} fill="#EBC29A" stroke="#C99A6C" strokeWidth={3} />
        </g>
      ))}
    </g>
  );
};
const caeHuevo = (t: number, i: number) => { const a = i ? T_H2 : T_H1; return k(t, a + 0.08, a + 0.42); };

// s05 · dos huevos enteros a la leche; un tenedor amenaza la yema y se le dice que no
const S05: React.FC<{ t: number }> = ({ t }) => {
  const acerca = io(k(t, T_ROMPE - 0.3, T_YEMA));
  const baja = io(k(t, T_ROMPE - 0.15, T_YEMA)) * (1 - io(k(t, T_PIERDE + 0.05, T_PIERDE + 0.45)));
  const no = pop(t, T_YEMA, 0.3) * (1 - k(t, T_PIERDE + 0.2, T_PIERDE + 0.4));
  const halo = k(t, T_YEMA, T_YEMA + 0.3);
  const y = (i: number) => { const u = caeHuevo(t, i); return lerp(-OL_A - 130, HUEVOS[i].y, u * u); };
  return (
    <Frente t={t} id="s05" base={lerp(1.4, 1.55, acerca)} encima={
      <Chip t={t} at={t >= T_YEMA ? T_YEMA : T_CHIP_H} texto={t >= T_YEMA ? "YEMA ENTERA" : "2 HUEVOS"} />}>
      {[0, 1].map((i) => caeHuevo(t, i) > 0 && caeHuevo(t, i) < 1 && <g key={i} transform={`translate(${540 + HUEVOS[i].x} ${OL_Y + y(i)})`}><HuevoAgua s={0.75} /></g>)}
      <Cascara t={t} a={T_H1} x={540 + HUEVOS[0].x} />
      <Cascara t={t} a={T_H2} x={540 + HUEVOS[1].x} />
      {baja > 0 && (
        <g transform={`translate(${540 + 92} ${lerp(-260, OL_Y - OL_A - 40, baja) + 5 * vaiven(t, 5) * halo})`}>
          <rect x={-11} y={-420} width={22} height={310} rx={11} fill={F.aceroLuz} />
          <path d="M-42 -124 Q0 -92 42 -124 L42 -60 L-42 -60 Z" fill={F.aceroLuz} />
          {[-42, -19, 5, 28].map((x) => <rect key={x} x={x} y={-76} width={14} height={76} rx={7} fill={F.aceroLuz} />)}
        </g>
      )}
      <Olla t={t}>
        <CebollaDentro t={t} />
        {HUEVOS.map((h, i) => caeHuevo(t, i) > 0 && (
          <g key={i} transform={`translate(${h.x} ${y(i) + (caeHuevo(t, i) >= 1 ? 3 * Math.sin(t * 2 + i) : 0)})`}>
            <HuevoAgua t={t} s={lerp(0.75, 1, caeHuevo(t, i))} />
            {halo > 0 && <circle cy={-4} r={44 + 5 * Math.sin(t * 7)} fill="none" stroke={F.verdeBase} strokeWidth={7} opacity={halo} />}
          </g>
        ))}
      </Olla>
      {no > 0 && (
        <g transform={`translate(752 ${OL_Y - OL_A - 110}) scale(${no})`}>
          <circle r={52} fill={C.rojo} stroke="#fff" strokeWidth={6} />
          <path d="M-20 -20 L20 20 M20 -20 L-20 20" stroke="#fff" strokeWidth={13} strokeLinecap="round" />
        </g>
      )}
    </Frente>
  );
};

// s06 · primer plano a fuego suave: la clara se vuelve blanca alrededor de la yema
const S06: React.FC<{ t: number }> = ({ t }) => {
  const cuaja = io(k(t, T_CUATRO - 0.2, V("s06a").e));
  return (
    <Frente t={t} id="s06" base={1.66} z={0.05} encima={<>
      <Chip t={t} at={T_CUATRO} texto="4 MIN" y={230} barra={k(t, T_CUATRO, V("s06a").e)} />
      <Chip t={t} at={T_SUAVE} texto="FUEGO SUAVE" />
    </>}>
      <Olla t={t} fuego={0.45} hierve={0.45} vapor={0.8}>
        <CebollaDentro t={t} />
        {HUEVOS.map((h, i) => <g key={i} transform={`translate(${h.x} ${h.y + 3 * Math.sin(t * 2 + i)})`}><HuevoAgua t={t} cuaja={cuaja} s={1 + 0.06 * cuaja} /></g>)}
      </Olla>
    </Frente>
  );
};

// s07 · al cuenco: pan en el fondo, cae la sopa con los huevos, cilantro encima y listo
const BOL = 460, BOL_H = BOL * 0.56;
const CILS = (() => {
  const R = rnd(21);
  return Array.from({ length: 11 }, (_, i) => ({ x: -160 + i * 32 + (R() - 0.5) * 12, y: R() * 16, rot: (R() - 0.5) * 70, orden: ((i * 5) % 11) / 11, s: 0.85 + R() * 0.3 }));
})();
const S07: React.FC<{ t: number }> = ({ t }) => {
  const a = T_SIRVE + 0.05, echa = k(t, a, a + 0.75), nivel = 0.8 * io(echa);
  const superf = -BOL_H * nivel;
  const cuch = io(k(t, esc("s07").s - 0.25, a)) * (1 - io(k(t, a + 0.8, a + 1.1)));
  const vuelca = io(k(t, a - 0.1, a + 0.2));
  const huevo = (i: number) => k(t, a + 0.25 + i * 0.22, a + 0.6 + i * 0.22);
  const hx = [-104, 62], hy = [46, 84];
  const cil = (o: number) => outC(k(t, T_CIL + o * 0.45, T_CIL + o * 0.45 + 0.4));
  const cilY = (c: (typeof CILS)[number]) => lerp(-900, superf - 6 + c.y, cil(c.orden));
  return (
    <Frente t={t} id="s07" base={1.62} z={0.06} encima={<Chip t={t} at={T_CHIP_CIL} texto="CILANTRO FRESCO" />}>
      <Vapor t={t} x={540} y={TOPE - BOL_H - 10} ancho={300} fuerza={0.8 * k(t, a + 0.4, a + 1)} />
      {echa > 0 && echa < 1 && <rect x={522} y={TOPE - BOL_H - 150} width={36} height={BOL_H + 150 + superf * 0.9} rx={16} fill={LECHE} />}
      {[0, 1].map((i) => huevo(i) > 0 && huevo(i) < 1 && <g key={i} transform={`translate(${540 + hx[i] * huevo(i)} ${TOPE + lerp(-BOL_H - 170, superf + hy[i], huevo(i))})`}><HuevoAgua cuaja={1} s={0.85} /></g>)}
      <BolVidrio x={540} ancho={BOL} id="changua">
        {nivel > 0 && <rect x={-BOL} y={superf} width={BOL * 2} height={BOL} fill={LECHE} />}
        <g transform="translate(84 -4) rotate(80) scale(0.72)"><g transform="translate(0 100)"><Tostada /></g></g>
        <g transform="translate(-84 -4) rotate(-86) scale(0.72)"><g transform="translate(0 100)"><Tostada /></g></g>
        {nivel > 0 && <rect x={-BOL} y={superf} width={BOL * 2} height={BOL} fill={LECHE} opacity={0.35} />}
        {echa > 0.5 && RUEDAS.map((p, i) => <g key={i} transform={`translate(${p.x * 1.05} ${superf + 10 + p.prof * 0.8 + 3 * Math.sin(t * 2 + i)})`} opacity={k(echa, 0.5, 0.8)}><Rueda r={14} verde={p.verde} /></g>)}
        {[0, 1].map((i) => huevo(i) > 0 && <g key={i} transform={`translate(${hx[i] * huevo(i)} ${lerp(-BOL_H - 170, superf + hy[i], huevo(i))})`}><HuevoAgua t={t} cuaja={1} s={0.85} /></g>)}
        {CILS.map((c, i) => cil(c.orden) > 0 && <g key={i} transform={`translate(${c.x} ${cilY(c)}) rotate(${c.rot})`}><HojaCil s={c.s} color={i % 2 ? C.hoja : C.hojaLuz} /></g>)}
      </BolVidrio>
      {/* hojas: en el aire y las que asoman por encima de la sopa */}
      {CILS.map((c, i) => cil(c.orden) > 0 && <g key={i} transform={`translate(${540 + c.x} ${TOPE + cilY(c)}) rotate(${c.rot + 140 * (1 - cil(c.orden))})`}><HojaCil s={c.s} color={i % 2 ? C.hoja : C.hojaLuz} /></g>)}
      {cuch > 0 && (
        <g transform={`translate(${lerp(1100, 610, cuch)} ${TOPE - BOL_H - 175}) rotate(${-48 * vuelca})`}>
          <path d="M84 -8 Q150 -30 190 -330" stroke={F.aceroOsc} strokeWidth={20} fill="none" strokeLinecap="round" />
          {echa < 0.8 && <ellipse cy={-6} rx={84} ry={26 * (1 - clamp(echa))} fill={LECHE} />}
          {huevo(1) <= 0 && <circle cx={22} cy={-14} r={22} fill={YEMA} />}
          {huevo(0) <= 0 && <circle cx={-28} cy={-14} r={22} fill={YEMA} />}
          <path d="M-92 -8 L92 -8 A92 82 0 0 1 -92 -8 Z" fill={F.acero} />
          <rect x={-98} y={-16} width={196} height={15} rx={7} fill={F.aceroLuz} />
        </g>
      )}
      <Listo t={t} at={T_LISTO - 0.05} x={540} y={TOPE - 150} />
    </Frente>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...T_ING.map((t) => ({ s: "pop" as Sfx, t: Math.max(t, esc("s02").s), v: 0.6 })),
  { s: "whoosh", t: T_PAN - 0.25, v: 0.5 }, { s: "plato", t: T_PAN + 0.15, v: 0.6 }, { s: "pop", t: T_SAL_ING, v: 0.6 },
  { s: "chorrito", t: T_LECHE, v: 0.9 }, { s: "chorrito", t: Math.max(T_AGUA, T_LECHE + 1.05), v: 0.8 },
  { s: "hervor", t: T_SUBE, v: 1 }, { s: "chisporroteo", t: T_DERRAMA + 0.1, v: 0.7 },
  { s: "corte", t: T_CEB, v: 0.5 }, { s: "pop", t: T_CHIP_CEB, v: 0.5 }, { s: "rallar", t: T_SAL, v: 0.35 },
  { s: "click", t: T_H1, v: 0.9 }, { s: "click", t: T_H2, v: 0.9 }, { s: "pop", t: T_H1 + 0.4, v: 0.5 }, { s: "pop", t: T_H2 + 0.4, v: 0.5 },
  { s: "whoosh", t: T_ROMPE - 0.1, v: 0.4 }, { s: "toque", t: T_YEMA, v: 0.8 },
  { s: "hervor", t: esc("s06").s + 0.1, v: 0.6 }, { s: "tic", t: T_CUATRO, v: 0.6 },
  { s: "chorrito", t: T_SIRVE + 0.05, v: 0.9 }, { s: "pop", t: T_CHIP_CIL, v: 0.5 }, { s: "ding", t: T_LISTO, v: 0.6 },
];
