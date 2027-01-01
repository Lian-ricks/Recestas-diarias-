// Infusión de cebolla morada, jengibre y limón · escenas de la receta (s02–s06) en estilo FRENTE.
// Gancho, beneficios y cierre los pone el motor.
import React from "react";
import {
  Frente, Chip, Hornilla, OllaF, Jarra, ChorroF, Colador, Listo, Apoyo, Vapor, F, TOPE, mezcla,
  C, FONT_SANS, V, esc, palabras, k, io, outC, lerp, pop, anima, vaiven, clamp,
} from "../../kit";
import type { Sfx } from "../../Video";

const AGUA = "#BFE3F2", ROSA_CLARO = "#E6AFC4", ROSA = "#C9688A", ROSA_VIVO = "#EA3F7C";

// ---------- momentos (todo sale de la voz) ----------
const w = (id: string, i: number) => palabras(id)[i][0];
const S2 = esc("s02").s;
const T_CEB = S2 - 0.3, T_JARRA = S2 - 0.2, T_LIMON = S2 - 0.12;
const T_TRES = w("s02a", 1), T_CAE = w("s02a", 5);
const T_JEN = w("s02b", 1), T_JEN_CAE = w("s02b", 4);
const T_HIERVE = w("s03a", 2), T_10 = w("s03a", 4);
const T_PAN = V("s04b").s - 0.3, T_ABRE = w("s04b", 5) - 0.2, T_RING = w("s04b", 7);
const T_VIERTE = w("s05a", 1), T_CUELA = w("s05a", 4) - 0.15;
const T_EXPRIME = w("s06a", 2), T_MEDIO = w("s06a", 5), T_LISTO = w("s06a", 6) - 0.05;

// ---------- piezas ----------
/** rodaja de cebolla morada con sus anillos; `plana` 1 = de cara, menos = inclinada */
const Rodaja: React.FC<{ x: number; y: number; r?: number; rot?: number; plana?: number }> = ({ x, y, r = 80, rot = 0, plana = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 80} ${(r / 80) * plana})`}>
    <circle r={80} fill="#7E2F5C" />
    <circle r={71} fill="#F4DCE7" />
    {[58, 43, 28].map((q) => <circle key={q} r={q} fill="#F9EAF1" stroke="#B5568A" strokeWidth={6} />)}
    <ellipse rx={13} ry={10} fill="#D79BBB" />
  </g>
);
const RodajaJen: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 34, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${r / 34})`}>
    <path d="M-34 4 C-36 -22 -10 -34 10 -30 C34 -26 40 0 30 18 C16 36 -30 34 -34 4Z" fill="#B98B4E" />
    <path d="M-26 3 C-28 -16 -8 -26 8 -23 C26 -20 31 0 23 14 C12 27 -23 26 -26 3Z" fill="#F0D68E" />
    <path d="M-12 2 q10 -12 24 -4" stroke="#D8B766" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);
/** cebolla morada entera, de pie (base en 0,0; ~270 de alto) */
const Cebolla: React.FC = () => (
  <g>
    <Apoyo x={0} y={0} ancho={190} />
    <path d="M-10 -200 Q-26 -250 -14 -276 M4 -200 Q8 -250 22 -268" stroke="#B98A5A" strokeWidth={13} strokeLinecap="round" fill="none" />
    <path d="M0 -226 C22 -200 124 -186 124 -98 C124 -30 66 -4 0 -4 C-66 -4 -124 -30 -124 -98 C-124 -186 -22 -200 0 -226Z" fill="#8E3468" />
    <path d="M0 -226 C-80 -160 -84 -50 -14 -6 M0 -226 C80 -160 84 -50 14 -6 M0 -226 C-26 -150 -24 -60 0 -4" stroke="#6E2450" strokeWidth={5} fill="none" opacity={0.8} />
    <path d="M-92 -120 Q-86 -160 -50 -178" stroke="#fff" strokeWidth={14} strokeLinecap="round" fill="none" opacity={0.35} />
    <path d="M-22 -6 L-26 4 M-8 -4 L-8 6 M8 -4 L8 6 M22 -6 L26 4" stroke="#D9BE94" strokeWidth={5} strokeLinecap="round" />
  </g>
);
/** raíz de jengibre de pie */
const Jengibre: React.FC = () => (
  <g>
    <Apoyo x={0} y={0} ancho={150} />
    <path d="M-52 -2 C-86 -30 -66 -80 -58 -104 C-108 -112 -116 -168 -84 -178 C-58 -186 -44 -164 -30 -158 C-44 -214 -20 -262 14 -256 C48 -250 44 -206 36 -168 C62 -196 104 -186 100 -150 C96 -118 66 -112 56 -92 C72 -56 74 -18 48 -2 Z" fill="#D9B27A" stroke="#B58A4E" strokeWidth={5} strokeLinejoin="round" />
    <path d="M-50 -46 Q0 -32 54 -48 M-46 -92 Q0 -78 48 -94 M-22 -196 Q8 -186 34 -198 M-92 -142 Q-80 -132 -66 -138 M72 -154 Q82 -144 92 -148" stroke="#B58A4E" strokeWidth={5} fill="none" strokeLinecap="round" />
    <ellipse cx={14} cy={-246} rx={20} ry={8} fill="#F0D68E" />
  </g>
);
const Limon: React.FC = () => (
  <g>
    <Apoyo x={0} y={0} ancho={150} />
    <path d="M0 -240 C14 -240 18 -224 34 -214 C84 -190 100 -150 98 -112 C96 -44 54 -2 0 -2 C-54 -2 -96 -44 -98 -112 C-100 -150 -84 -190 -34 -214 C-18 -224 -14 -240 0 -240Z" fill={C.limon} />
    <path d="M98 -112 C96 -44 54 -2 0 -2 C-30 -2 -56 -14 -74 -38 C10 -20 70 -60 98 -112Z" fill={C.limonOscuro} opacity={0.75} />
    <ellipse cx={-42} cy={-150} rx={16} ry={36} transform="rotate(24 -42 -150)" fill="#fff" opacity={0.45} />
    <path d="M2 -234 Q40 -286 92 -262 Q60 -222 2 -234Z" fill={C.hoja} />
  </g>
);
/** taza de cerámica con ventana (como la olla) para ver cómo se llena; ancho 270, alto 240 */
const TAZA_H = 240;
const Taza: React.FC<{ x: number; nivel: number; color: string; children?: React.ReactNode }> = ({ x, nivel, color, children }) => {
  const vent = "M-104 -210 L104 -210 L92 -34 Q90 -24 78 -24 L-78 -24 Q-90 -24 -92 -34 Z", top = -24 - 172 * clamp(nivel);
  return (
    <g transform={`translate(${x} ${TOPE})`}>
      <Apoyo x={0} y={0} ancho={260} />
      <path d="M124 -190 q88 -6 82 70 q-6 76 -96 72" stroke={F.ceramica} strokeWidth={24} fill="none" />
      <path d={`M-135 ${-TAZA_H} L135 ${-TAZA_H} L118 -14 Q114 0 88 0 L-88 0 Q-114 0 -118 -14 Z`} fill={F.ceramica} />
      <path d={vent} fill="#22304A" />
      <defs><clipPath id="tazaV"><path d={vent} /></clipPath></defs>
      <g clipPath="url(#tazaV)">
        {nivel > 0 && <><rect x={-130} y={top} width={260} height={220} fill={color} /><rect x={-130} y={top} width={260} height={9} fill="#fff" opacity={0.4} /></>}
        {children}
      </g>
      <path d={vent} fill="none" stroke={F.ceramicaOsc} strokeWidth={5} />
      <path d="M-86 -186 L-78 -60" stroke="#fff" strokeWidth={9} opacity={0.35} strokeLinecap="round" />
      <rect x={-141} y={-TAZA_H - 8} width={282} height={18} rx={9} fill="#fff" />
    </g>
  );
};
/** lo que hierve dentro de la olla: las tres rodajas y el jengibre, meciéndose */
const EnOlla: React.FC<{ t: number; h: number }> = ({ t, h }) => (
  <g>
    {[[-60, -58, 20], [62, -56, -30]].map(([x, y, r], i) => (
      <RodajaJen key={i} x={x + 8 * h * Math.sin(t * 3 + i * 2)} y={y - 10 * h * (1 + Math.sin(t * 4 + i * 3))} r={26} rot={r + 14 * h * Math.sin(t * 2.4 + i)} />
    ))}
    {[[-112, -112, -14], [0, -124, 8], [112, -108, 18]].map(([x, y, r], i) => (
      <Rodaja key={i} x={x + 7 * h * Math.sin(t * 2.6 + i * 1.9)} y={y - 9 * Math.sin(t * 3.5 + i * 2.1) * (0.4 + h)} r={49} rot={r + 10 * h * Math.sin(t * 2 + i)} plana={0.94} />
    ))}
  </g>
);

// s02 · ingredientes: tres rodajas saltan y caen al agua; luego el jengibre
const S02: React.FC<{ t: number }> = ({ t }) => {
  const xj = 455, corre = io(k(t, T_JEN - 0.25, T_JEN + 0.05));
  const pone = (at: number, x: number, hijo: React.ReactNode, s = 1) => {
    const p = pop(t, at, 0.3);
    return p > 0 && <g transform={`translate(${x} ${TOPE}) scale(${p * s})`}>{hijo}</g>;
  };
  // sitio final de cada rodaja dentro de la jarra
  const fin = [[-42, -72, -16], [48, -84, 14], [-6, -158, 4]];
  const pj = pop(t, T_JARRA, 0.2);
  return (
    <Frente t={t} id="s02" base={1} z={0.03} encima={<>
      <Chip t={t} at={T_TRES} texto="3 RODAJAS" hasta={T_JEN - 0.25} />
      <Chip t={t} at={T_JEN} texto="UN POCO DE JENGIBRE" />
    </>}>
      {pone(T_CEB, 160, <Cebolla />)}
      {pone(T_LIMON, lerp(800, 945, corre), <Limon />, lerp(1.1, 0.92, corre))}
      {pone(T_JEN, 737, <Jengibre />)}
      <g transform={`translate(${xj} ${TOPE}) scale(${pj}) translate(${-xj} ${-TOPE})`}>
        <Apoyo x={xj} ancho={260} />
        <Jarra x={xj} y={TOPE} ancho={300} alto={320} nivel={0.76} color={AGUA} />
      </g>
      {[0, 1, 2].map((i) => {
        const p = pop(t, T_TRES + i * 0.17, 0.28), a = T_CAE + i * 0.13, u = k(t, a, a + 0.34);
        if (p <= 0) return null;
        const x0 = 255 + i * 215, y0 = 560 + 10 * Math.sin(t * 3 + i), [fx, fy, fr] = fin[i];
        const asienta = u >= 1 ? 5 * Math.sin(t * 2.4 + i) : 0;
        // primero se junta sobre la boca y luego cae dentro
        const x = lerp(x0, xj + fx, outC(clamp(u * 1.7))), y = lerp(y0, TOPE + fy, u * u) + asienta;
        return <Rodaja key={i} x={x} y={y} r={lerp(100, 66, io(u)) * p} rot={lerp(-10 + i * 10, fr, u)} plana={lerp(1, 0.9, u)} />;
      })}
      {[0, 1, 2].map((i) => {
        const a = T_JEN_CAE - 0.12 + i * 0.1, u = k(t, a, a + 0.42);
        if (u <= 0) return null;
        return <RodajaJen key={i} x={lerp(735, xj - 62 + i * 62, u)} y={lerp(800, TOPE - 206 + (i % 2) * 14, u) - 330 * Math.sin(u * Math.PI) + 4 * Math.sin(t * 3 + i)} r={36} rot={u * 200 + i * 50} />;
      })}
      {/* salpicadura al caer */}
      {[0, 1, 2].map((i) => {
        const u = k(t, T_CAE + 0.25 + i * 0.13, T_CAE + 0.6 + i * 0.13);
        return u > 0 && u < 1 && [-1, 1].map((d) => <circle key={`${i}${d}`} cx={xj + d * (30 + 70 * u)} cy={TOPE - 245 - 110 * Math.sin(u * Math.PI)} r={9 * (1 - u * 0.5)} fill={AGUA} />);
      })}
    </Frente>
  );
};

/** avance de los 10 minutos, seguido entre s03 y s04 */
const minutos = (t: number) => (t < esc("s03").e ? 0.3 * k(t, T_10, esc("s03").e) : lerp(0.3, 1, k(t, esc("s04").s, T_RING)));

// s03 · a hervir: burbujas, vapor y el agua se tiñe
const S03: React.FC<{ t: number }> = ({ t }) => {
  const h = io(k(t, T_HIERVE - 0.2, T_HIERVE + 0.7));
  return (
    <Frente t={t} id="s03" base={1.5} z={0.07} encima={<Chip t={t} at={T_10} texto="10 MIN" y={230} barra={minutos(t)} />}>
      <Hornilla t={t} x={540} on={0.5 + 0.7 * h} ancho={340} />
      <OllaF t={t} x={540} nivel={0.8} color={mezcla(AGUA, ROSA_CLARO, io(k(t, T_HIERVE, esc("s03").e)))} hierve={h}><EnOlla t={t} h={h} /></OllaF>
      <Vapor t={t} x={540} y={TOPE - 330} ancho={300} fuerza={h} />
    </Frente>
  );
};

const Reloj: React.FC<{ t: number; x: number }> = ({ t, x }) => {
  const m = minutos(t), a = m * 60, rad = (a * Math.PI) / 180, suena = t > T_RING ? 1 - k(t, T_RING + 0.35, T_RING + 0.6) : 0;
  return (
    <g transform={`translate(${x + 5 * suena * vaiven(t, 12)} ${TOPE - 178})`}>
      <Apoyo x={0} y={178} ancho={260} />
      <path d="M-84 118 L-108 172 M84 118 L108 172" stroke={F.verdeBaseOsc} strokeWidth={22} strokeLinecap="round" />
      {[-1, 1].map((d) => <g key={d} transform={`rotate(${d * 34})`}><path d="M-48 -158 A48 44 0 0 1 48 -158 Z" fill={F.florB} /><rect x={-7} y={-164} width={14} height={24} fill={F.aceroOsc} /></g>)}
      <circle r={150} fill={F.verdeBase} /><circle r={126} fill={F.crema} />
      <path d={`M0 0 L0 -112 A112 112 0 0 1 ${112 * Math.sin(rad)} ${-112 * Math.cos(rad)} Z`} fill={ROSA} opacity={0.55} />
      {Array.from({ length: 12 }, (_, i) => <line key={i} y1={-116} y2={i % 3 ? -104 : -94} stroke="#5A4636" strokeWidth={i % 3 ? 5 : 9} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
      <text x={0} y={58} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={48} fill="#5A4636">{Math.floor(m * 10 + 0.001)}</text>
      <text x={0} y={79} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={19} fill="#5A4636">MIN</text>
      <line y2={-96} stroke="#2A2A2E" strokeWidth={11} strokeLinecap="round" transform={`rotate(${a})`} />
      <circle r={12} fill="#2A2A2E" />
    </g>
  );
};

// s04 · la espera: del reloj a la olla (el agua se vuelve rosa intenso) y plano abierto cuando suena
const S04: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s04");
  const cam = anima(t, [
    { t: e.s, cx: 330, b: 1.55 }, { t: T_PAN, cx: 350, b: 1.6 }, { t: T_PAN + 0.7, cx: 765, b: 1.5 },
    { t: T_ABRE, cx: 765, b: 1.55 }, { t: T_ABRE + 0.6, cx: 540, b: 1 },
  ]);
  return (
    <Frente t={t} id="s04" cx={cam.cx} base={cam.b} z={0.02} encima={<Chip t={t} at={e.s - 0.4} texto="10 MIN" y={230} barra={minutos(t)} />}>
      <Reloj t={t} x={250} />
      <Hornilla t={t} x={765} on={1.1} ancho={340} />
      <OllaF t={t} x={765} nivel={0.8} color={mezcla(ROSA_CLARO, ROSA, k(t, T_PAN, T_ABRE + 0.4))} hierve={1}><EnOlla t={t} h={1} /></OllaF>
      <Vapor t={t} x={765} y={TOPE - 330} ancho={300} />
    </Frente>
  );
};

// s05 · colar: la cebolla y el jengibre se quedan en el colador y la taza se llena
const S05: React.FC<{ t: number }> = ({ t }) => {
  const fin = esc("s05").e, u = k(t, T_VIERTE, fin + 0.15), gira = io(k(t, T_VIERTE - 0.45, T_VIERTE + 0.05));
  const yc = TOPE - TAZA_H - 170, jy = yc - 200;
  return (
    <Frente t={t} id="s05" base={1.32} encima={<Chip t={t} at={T_CUELA} texto="CUELA" />}>
      {/* lo que ya cayó asoma por encima del aro */}
      {[[-66, -14, -24], [56, -16, 20], [-6, -40, 4]].map(([dx, dy, r], i) => {
        const a = T_VIERTE + 0.12 + i * 0.2, c = k(t, a, a + 0.28);
        return c > 0 && <Rodaja key={i} x={lerp(585, 540 + dx, c)} y={lerp(jy + 20, yc + dy, c * c)} r={58} rot={r + 90 * (1 - c)} plana={0.8} />;
      })}
      {[-104, 24].map((dx, i) => {
        const a = T_VIERTE + 0.3 + i * 0.25, c = k(t, a, a + 0.28);
        return c > 0 && <RodajaJen key={i} x={lerp(585, 540 + dx, c)} y={lerp(jy + 20, yc - 12 - i * 14, c * c)} r={28} rot={40 * i + 120 * (1 - c)} />;
      })}
      <ChorroF x1={576} y1={jy + 22} x2={548} y2={yc + 6} u={clamp(u * 1.05)} color={ROSA} ancho={32} />
      <Colador x={540} y={yc} ancho={310} />
      {[-34, 0, 34].map((dx, i) => <ChorroF key={i} x1={540 + dx} y1={yc + 120 - Math.abs(dx) * 0.2} x2={540 + dx * 0.8} y2={TOPE - TAZA_H - 4} u={k(t, T_VIERTE + 0.2, fin + 0.4)} color={ROSA} ancho={12} />)}
      <Taza x={540} nivel={0.92 * k(t, T_VIERTE + 0.3, fin)} color={ROSA}>
        {t > T_VIERTE + 0.3 && <rect x={-30} y={-215} width={60} height={200 * k(t, T_VIERTE + 0.3, T_VIERTE + 0.45)} fill={ROSA} opacity={0.75} />}
      </Taza>
      <Jarra x={lerp(860, 800, gira)} y={jy} giro={78 * gira} nivel={0.85 - 0.72 * u} color={ROSA} ancho={150} alto={210} asa />
      {/* las rodajas que aún están en la jarra */}
      <g transform={`translate(${lerp(860, 800, gira)} ${jy}) rotate(${-78 * gira})`}>
        {[[-14, -138], [18, -92], [-12, -48]].map(([x, y], i) => t < T_VIERTE + 0.12 + i * 0.2 && <Rodaja key={i} x={x} y={y - 24 * gira} r={42} rot={i * 40} plana={0.9} />)}
      </g>
    </Frente>
  );
};

// s06 · medio limón exprimido y el color se aviva
const S06: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s06"), yl = TOPE - TAZA_H - 150;
  const entra = outC(k(t, e.s - 0.15, e.s + 0.3)), ap = k(t, T_EXPRIME - 0.1, T_EXPRIME + 0.15) * (0.75 + 0.25 * vaiven(t, 2.2));
  const viva = io(k(t, T_EXPRIME + 0.25, T_LISTO));
  return (
    <Frente t={t} id="s06" base={1.75} encima={<Chip t={t} at={T_MEDIO} texto="½ LIMÓN" />}>
      <Vapor t={t} x={540} y={TOPE - TAZA_H - 40} ancho={200} fuerza={0.8} seed={3} />
      <ChorroF x1={540} y1={yl + 26} x2={540} y2={TOPE - TAZA_H - 4} u={k(t, T_EXPRIME, e.e + 0.3)} color="#FBE774" ancho={13} />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = T_EXPRIME + 0.05 + i * 0.17, u = k(t, a, a + 0.28);
        return u > 0 && u < 1 && <ellipse key={i} cx={540 + (i % 2 ? 1 : -1) * (26 + i * 4)} cy={lerp(yl + 24, TOPE - TAZA_H - 6, u * u)} rx={7} ry={11} fill="#FBE774" />;
      })}
      <Taza x={540} nivel={0.92 + 0.05 * viva} color={mezcla(ROSA, ROSA_VIVO, viva)}>
        {/* el jugo se abre dentro */}
        {[0, 1, 2, 3].map((i) => {
          const u = k(t, T_EXPRIME + 0.2 + i * 0.22, T_EXPRIME + 0.9 + i * 0.22);
          return u > 0 && u < 1 && <circle key={i} cx={(i - 1.5) * 34} cy={lerp(-185, -70, u)} r={14 + 34 * u} fill="#FFD36A" opacity={0.5 * (1 - u)} />;
        })}
      </Taza>
      {/* medio limón con el corte hacia abajo */}
      <g transform={`translate(540 ${lerp(300, yl, entra)}) rotate(-6) scale(${1 - 0.14 * ap} ${1 + 0.07 * ap})`}>
        <path d="M-92 0 C-94 -66 -46 -104 -14 -110 Q0 -128 14 -110 C46 -104 94 -66 92 0 Z" fill={C.limon} />
        <path d="M92 0 C94 -66 46 -104 14 -110 C60 -70 60 -30 44 0Z" fill={C.limonOscuro} opacity={0.6} />
        <ellipse cx={-48} cy={-56} rx={10} ry={24} transform="rotate(30 -48 -56)" fill="#fff" opacity={0.45} />
        <ellipse rx={92} ry={25} fill="#FFF6C4" /><ellipse rx={80} ry={19} fill="#F8DC55" />
        {Array.from({ length: 8 }, (_, i) => <line key={i} x2={80 * Math.cos((i * Math.PI) / 4 + 0.2)} y2={19 * Math.sin((i * Math.PI) / 4 + 0.2)} stroke="#FFF6C4" strokeWidth={4} />)}
      </g>
      <Listo t={t} at={T_LISTO} x={540} y={TOPE - 120} />
    </Frente>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: S2, v: 0.6 }, { s: "pop", t: T_LIMON, v: 0.5 },
  { s: "pop", t: T_TRES, v: 0.7 }, { s: "pop", t: T_TRES + 0.17, v: 0.6 }, { s: "pop", t: T_TRES + 0.34, v: 0.6 },
  { s: "chorrito", t: T_CAE + 0.25, v: 0.7 }, { s: "pop", t: T_JEN, v: 0.7 }, { s: "whoosh", t: T_JEN_CAE - 0.1, v: 0.4 },
  { s: "hervor", t: T_HIERVE, v: 1 }, { s: "tic", t: T_10, v: 0.6 },
  { s: "tic", t: esc("s04").s + 0.3, v: 0.6 }, { s: "tic", t: esc("s04").s + 1.3, v: 0.6 },
  { s: "whoosh", t: T_PAN, v: 0.4 }, { s: "hervor", t: T_PAN + 0.4, v: 0.8 }, { s: "campana", t: T_RING, v: 0.5 },
  { s: "chorrito", t: T_VIERTE, v: 1 }, { s: "pop", t: T_CUELA, v: 0.6 },
  { s: "chorrito", t: T_EXPRIME, v: 0.7 }, { s: "pop", t: T_MEDIO, v: 0.6 }, { s: "ding", t: T_LISTO, v: 0.6 },
];
