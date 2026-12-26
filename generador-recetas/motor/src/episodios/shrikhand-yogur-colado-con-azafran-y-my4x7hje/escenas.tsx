// Shrikhand (yogur colado con azafrán, miel y cardamomo), estilo «FRENTE»: cocina vista de frente, recipientes de pie
// en la encimera, un plano por paso, acumulación y Chip de cantidad en su palabra. Gancho, beneficios y cierre los pone el motor.
import React from "react";
import {
  Frente, Chip, BolVidrio, Cuenco, Jarra, ChorroF, CaeF, Cucharita, Colador, Listo, Apoyo, Vapor, F, TOPE, mezcla,
  FONT_SANS, V, esc, en, k, io, outC, lerp, pop, rnd, clamp, palabras,
} from "../../kit";
import type { Sfx } from "../../Video";

const YOGUR = "#FBFAF5", ESPESO = "#F4EEDD", SUERO = "#E9E2A8", ORO = "#F2C14E", AZAF = "#C8321E", LECHE = "#F5EEDC";
const LECHE_AZ = "#F09A2E", MIEL = "#E9A62B", CARDA = "#7FA34A", PIST = "#8DBB4E";

// inicio de la palabra i de una línea (si no hay tiempos por palabra, la fracción u de la línea)
const P = (id: string, i: number, u: number) => palabras(id)[i]?.[0] ?? en(id, u);

// ---------- momentos (todo sale de la voz) ----------
const T_ING = [esc("s02").s - 0.3, esc("s02").s - 0.05, esc("s02").s + 0.2];
const T_SALE = P("s02a", 2, 0.4) - 0.1; // «pero»: sale la primera tanda
const T_ING2 = [T_SALE + 0.15, T_SALE + 0.45];
const T_TRUCO = P("s02a", 4, 0.6);
const T_VIERTE = P("s03a", 2, 0.2) - 0.2, T_NOCHE = P("s03a", 6, 0.75), T_AMANECE = P("s03b", 4, 0.45), T_PARECE = P("s03b", 7, 0.8);
const T_HEBRAS = P("s04a", 2, 0.25), T_CDA = P("s04a", 5, 0.5), T_TIBIA = P("s04a", 8, 0.85);
const T_LAZ = P("s05a", 6, 0.55) - 0.2, T_MIEL = P("s05a", 9, 0.85) - 0.25, T_MEZCLA = V("s05b").s, T_ORO = P("s05b", 5, 0.9);
const T_CARDA = P("s06a", 2, 0.4);
const T_PIST = P("s07a", 3, 0.4), T_LISTO = P("s07a", 6, 0.85);

// ---------- piezas de perfil (base en y=0, arriba negativo) ----------
/** tarro de yogur abierto; `giro` lo inclina para verter hacia la izquierda */
const Tarro: React.FC<{ x: number; y?: number; s?: number; giro?: number; nivel?: number }> = ({ x, y = TOPE, s = 1, giro = 0, nivel = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${-giro}) scale(${s})`}>
    {giro === 0 && <Apoyo x={0} y={0} ancho={170} />}
    <path d="M-90 -240 L90 -240 L72 0 L-72 0Z" fill="#FFFFFF" stroke="#DED8CB" strokeWidth={4} />
    <rect x={-84} y={-170} width={168} height={70} fill="#8FB8DE" />
    <rect x={-84} y={-170} width={168} height={10} fill="#6E9CC8" />
    <ellipse cx={0} cy={-240} rx={90} ry={16} fill={nivel > 0.1 ? YOGUR : "#E6E1D6"} stroke="#DED8CB" strokeWidth={4} />
    <path d="M-62 -60 L-58 -210" stroke="#fff" strokeWidth={10} opacity={0.6} strokeLinecap="round" />
  </g>
);
/** frasquito de vidrio con hebras de azafrán */
const FrascoAzafran: React.FC<{ x: number; s?: number; brillo?: number }> = ({ x, s = 1, brillo = 0 }) => {
  const R = rnd(31);
  const hebras = Array.from({ length: 22 }, () => ({ x: (R() - 0.5) * 100, y: -20 - R() * 110, r: R() * 180 }));
  return (
    <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
      {brillo > 0 && <circle cx={0} cy={-120} r={140 + 20 * brillo} fill={ORO} opacity={0.3 * brillo} />}
      <Apoyo x={0} y={0} ancho={150} />
      <rect x={-68} y={-190} width={136} height={190} rx={20} fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={4} />
      {hebras.map((h, i) => <path key={i} d="M-16 0 Q0 -8 16 0" stroke={AZAF} strokeWidth={5} fill="none" strokeLinecap="round" transform={`translate(${h.x} ${h.y}) rotate(${h.r})`} />)}
      <rect x={-56} y={-236} width={112} height={50} rx={10} fill="#B5302A" />
      <rect x={-56} y={-236} width={112} height={12} rx={6} fill="#D9584C" />
      <path d="M-48 -170 L-46 -30" stroke="#fff" strokeWidth={9} opacity={0.45} strokeLinecap="round" />
    </g>
  );
};
/** vaina de cardamomo (verde, alargada) */
const Vaina: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse rx={30} ry={15} fill={CARDA} stroke="#5E8034" strokeWidth={3} />
    <path d="M-24 0 Q0 -6 24 0" stroke="#5E8034" strokeWidth={3} fill="none" />
    <path d="M30 0 l10 -3 l0 6Z" fill="#5E8034" />
  </g>
);
/** pistacho pelado (verde con piel morada) */
const Pistacho: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse rx={26} ry={17} fill="#C9B48A" stroke="#A48D62" strokeWidth={3} />
    <ellipse cx={4} rx={17} ry={11} fill={PIST} />
    <ellipse cx={-10} cy={-2} rx={7} ry={9} fill="#8A4B6B" opacity={0.7} />
  </g>
);
/** bol bajo de cerámica con un montón de cosas encima (children = piezas, base del bol en y=0) */
const BolBajo: React.FC<{ x: number; s?: number; color?: string; children?: React.ReactNode }> = ({ x, s = 1, color = "#E7DCC8", children }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <Apoyo x={0} y={0} ancho={220} />
    {children}
    <path d="M-130 -96 Q-120 0 -60 0 L60 0 Q120 0 130 -96Z" fill={color} />
    <rect x={-136} y={-104} width={272} height={16} rx={8} fill="#CDBFA6" />
  </g>
);
const VAINAS = (() => { const R = rnd(7); return Array.from({ length: 11 }, (_, i) => ({ x: -90 + (i % 6) * 36 + (R() - 0.5) * 10, y: -110 - Math.floor(i / 6) * 26 - R() * 10, r: (R() - 0.5) * 70 })); })();
const PISTS = (() => { const R = rnd(9); return Array.from({ length: 11 }, (_, i) => ({ x: -92 + (i % 6) * 37 + (R() - 0.5) * 10, y: -108 - Math.floor(i / 6) * 26 - R() * 8, r: R() * 180 })); })();
/** tarro de miel con cazo de madera */
const TarroMiel: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <Apoyo x={0} y={0} ancho={190} />
    <rect x={20} y={-300} width={16} height={200} rx={8} fill="#B07A45" transform="rotate(14 28 -100)" />
    <path d="M-92 -190 Q-110 -90 -80 0 L80 0 Q110 -90 92 -190Z" fill={MIEL} opacity={0.95} />
    <rect x={-80} y={-220} width={160} height={36} rx={12} fill="#F3C76A" />
    <path d="M-80 -186 Q-60 -160 -40 -186 Q-20 -150 0 -186 Q20 -166 40 -186 Q60 -156 80 -186" fill="#F3C76A" />
    <path d="M-62 -150 Q-74 -80 -56 -30" stroke="#fff" strokeWidth={10} opacity={0.4} fill="none" strokeLinecap="round" />
  </g>
);

// entrada con salto (desde abajo) y salida por la izquierda
const Entra: React.FC<{ t: number; x: number; at: number; sale?: number; children: React.ReactNode }> = ({ t, x, at, sale, children }) => {
  const p = pop(t, at, 0.35);
  if (p <= 0) return null;
  const fuera = sale !== undefined ? io(k(t, sale, sale + 0.35)) : 0;
  if (fuera >= 1) return null;
  return <g transform={`translate(${x - 1100 * fuera} ${TOPE}) scale(${p}) translate(${-x} ${-TOPE})`}>{children}</g>;
};

// s02 · ingredientes en dos tandas: yogur, azafrán y cardamomo; luego miel y pistachos (el azafrán brilla en «truco»)
const S02: React.FC<{ t: number }> = ({ t }) => {
  const brillo = Math.sin(clamp(k(t, T_TRUCO - 0.2, T_TRUCO + 0.8)) * Math.PI);
  return (
    <Frente t={t} id="s02" base={1.25} z={0.04} encima={<Chip t={t} at={T_ING2[1] + 0.1} texto="PISTACHOS" />}>
      <Entra t={t} x={200} at={T_ING[0]} sale={T_SALE}><g transform={`translate(200 ${TOPE}) scale(0.95) translate(-200 ${-TOPE})`}><Tarro x={200} /></g></Entra>
      <Entra t={t} x={540} at={T_ING[1]} sale={T_SALE + 0.08}><FrascoAzafran x={540} s={1.05} brillo={0} /></Entra>
      <Entra t={t} x={880} at={T_ING[2]} sale={T_SALE + 0.16}>
        <BolBajo x={880} s={0.95}>{VAINAS.map((v, i) => <Vaina key={i} x={v.x} y={v.y} rot={v.r} />)}</BolBajo>
      </Entra>
      <Entra t={t} x={330} at={T_ING2[0]}><TarroMiel x={330} s={1.05} /></Entra>
      <Entra t={t} x={760} at={T_ING2[1]}>
        <BolBajo x={760} s={1.05}>{PISTS.map((v, i) => <Pistacho key={i} x={v.x} y={v.y} rot={v.r} />)}</BolBajo>
      </Entra>
      {/* en «truco» asoma el trapo doblado entre los dos: ese es el truco */}
      {brillo > 0 && t > T_SALE + 0.5 && (
        <g transform={`translate(545 ${TOPE}) scale(${0.8 + 0.2 * brillo})`}>
          <circle cx={0} cy={-60} r={110} fill={ORO} opacity={0.25 * brillo} />
          <Apoyo x={0} y={0} ancho={170} />
          <rect x={-80} y={-40} width={160} height={40} rx={8} fill="#F1EBDD" />
          <rect x={-80} y={-80} width={160} height={40} rx={8} fill="#E8E0CE" />
          <rect x={-80} y={-120} width={160} height={40} rx={8} fill="#F1EBDD" />
          {[-40, 0, 40].map((d) => <line key={d} x1={d} x2={d} y1={-120} y2={0} stroke="#D9CFB8" strokeWidth={3} />)}
        </g>
      )}
    </Frente>
  );
};

// s03 · colar: el tarro vierte el yogur en el trapo, gotea suero toda la noche y amanece (ventana); el yogur se vuelve espeso
const BOL_W = 400, BOL_H = BOL_W * 0.56, COL_Y = TOPE - BOL_H + 6;
const S03: React.FC<{ t: number }> = ({ t }) => {
  const tarro = io(k(t, T_VIERTE - 0.5, T_VIERTE)) * (1 - io(k(t, T_VIERTE + 1.1, T_VIERTE + 1.5)));
  const lleno = outC(k(t, T_VIERTE + 0.1, T_VIERTE + 1.0));
  const noche = k(t, T_NOCHE, esc("s03").e - 0.1);
  const sol = io(k(t, T_AMANECE - 0.5, T_AMANECE + 0.6));
  const espeso = io(k(t, T_PARECE - 0.6, T_PARECE + 0.3));
  const monte = lleno * (70 - 22 * noche);
  const suero = 0.05 + 0.35 * noche;
  const gotea = lleno > 0.6 ? 1 : 0;
  return (
    <Frente t={t} id="s03" base={1.4} z={0.06} luz={{ x: 540, y: 500 }} encima={<>
      <Chip t={t} at={T_NOCHE} texto="TODA LA NOCHE" barra={noche} />
      {/* ventana (sin zoom): luna → sol */}
      <g transform={`translate(540 230) scale(${0.9 + 0.1 * pop(t, esc("s03").s, 0.35)})`}>
        <defs><clipPath id="vent3"><rect x={-170} y={-120} width={340} height={200} rx={12} /></clipPath></defs>
        <rect x={-170} y={-120} width={340} height={200} rx={12} fill={`rgb(${lerp(20, 250, sol)},${lerp(30, 180, sol)},${lerp(70, 120, sol)})`} />
        <g clipPath="url(#vent3)">
          <circle cx={90} cy={lerp(-50, -180, sol)} r={30} fill="#F2F0E6" opacity={1 - sol} />
          <circle cx={-50} cy={lerp(130, -10, sol)} r={46} fill="#FFD35C" opacity={sol} />
          <rect x={-170} y={40} width={340} height={40} fill="#2E4A33" />
        </g>
        <rect x={-170} y={-120} width={340} height={200} rx={12} fill="none" stroke={F.chipBorde} strokeWidth={10} />
        <line x1={0} x2={0} y1={-120} y2={80} stroke={F.chipBorde} strokeWidth={7} />
      </g>
    </>}>
      <BolVidrio x={540} ancho={BOL_W} nivel={suero} color={SUERO} id="bol3">
        {/* gotas de suero que caen del trapo al fondo */}
        {gotea > 0 && [0, 1, 2].map((i) => {
          const u = ((t * 1.6 + i / 3) % 1 + 1) % 1;
          const y0 = -BOL_H + 120, y1 = -BOL_H * suero;
          return <ellipse key={i} cx={-20 + i * 20} cy={lerp(y0, y1, u)} rx={6} ry={9} fill={SUERO} opacity={u < 0.95 ? 0.95 : 0} />;
        })}
      </BolVidrio>
      <Colador x={540} y={COL_Y} ancho={320} />
      {/* trapo de algodón dentro del colador, con las puntas colgando fuera */}
      <path d={`M380 ${COL_Y - 6} Q540 ${COL_Y + 150} 700 ${COL_Y - 6} L716 ${COL_Y + 60} L690 ${COL_Y + 10} Q540 ${COL_Y + 120} 390 ${COL_Y + 10} L364 ${COL_Y + 60}Z`} fill="#F1EBDD" opacity={0.95} />
      {monte > 0 && <ellipse cx={540} cy={COL_Y + 4} rx={140} ry={monte} fill={mezcla(YOGUR, ESPESO, espeso)} />}
      {espeso > 0 && <path d={`M470 ${COL_Y - monte * 0.5} q30 -14 60 0 t60 0`} stroke="#E4DAC2" strokeWidth={6} fill="none" opacity={espeso} />}
      <ellipse cx={540} cy={COL_Y} rx={168} ry={18} fill="none" stroke="#EDE6D6" strokeWidth={12} />
      {/* el tarro que vierte */}
      {tarro > 0 && <Tarro x={lerp(1120, 790, tarro)} y={lerp(700, 560, tarro)} s={0.8} giro={105 * tarro} nivel={1 - lleno} />}
      <ChorroF x1={640} y1={590} x2={560} y2={COL_Y - 20} u={k(t, T_VIERTE, T_VIERTE + 1.1)} color={YOGUR} ancho={38} />
    </Frente>
  );
};

// s04 · azafrán: caen las hebras en un vasito, una cucharada de leche tibia y se tiñe de naranja
const HEBRAS = (() => { const R = rnd(12); return Array.from({ length: 16 }, () => ({ dx: (R() - 0.5) * 140, dy: -R() * 20, rot: R() * 180, d: R() * 0.4 })); })();
const S04: React.FC<{ t: number }> = ({ t }) => {
  const leche = outC(k(t, T_CDA + 0.1, T_CDA + 0.7));
  const tine = io(k(t, T_CDA + 0.4, esc("s04").e));
  const frasco = io(k(t, T_HEBRAS - 0.5, T_HEBRAS - 0.1)) * (1 - io(k(t, T_HEBRAS + 0.7, T_HEBRAS + 1.0)));
  const W = 300, H = W * 0.56;
  return (
    <Frente t={t} id="s04" base={1.6} z={0.07} encima={<Chip t={t} at={T_CDA} texto="1 CDA DE LECHE TIBIA" />}>
      <BolVidrio x={540} ancho={W} nivel={0.42 * leche} color={mezcla(LECHE, LECHE_AZ, tine)} id="vas4">
        {HEBRAS.map((h, i) => {
          const a = T_HEBRAS + h.d, u = outC(k(t, a, a + 0.4));
          if (u <= 0) return null;
          const flota = leche > 0.3 ? -H * 0.42 * leche + 8 + 4 * Math.sin(t * 2 + i) : -10 + h.dy * 0.4;
          return <path key={i} d="M-14 0 Q0 -7 14 0" stroke={AZAF} strokeWidth={5} fill="none" strokeLinecap="round" transform={`translate(${h.dx * 0.8} ${lerp(-700, flota + h.dy * 0.3, u)}) rotate(${h.rot + 60 * u})`} />;
        })}
        {/* el color sale de las hebras en hilos */}
        {tine > 0 && tine < 1 && [-40, 0, 40].map((d) => <path key={d} d={`M${d} ${-H * 0.38} q12 18 0 36`} stroke={LECHE_AZ} strokeWidth={10} opacity={0.6 * Math.sin(tine * Math.PI)} fill="none" strokeLinecap="round" />)}
      </BolVidrio>
      {frasco > 0 && (
        <g transform={`translate(${lerp(820, 640, frasco)} ${lerp(500, 700, frasco)}) rotate(${-120 * frasco}) scale(0.5) translate(0 ${-TOPE + 100})`}>
          <FrascoAzafran x={0} />
        </g>
      )}
      <Cucharita t={t} at={T_CDA + 0.1} x={590} y={TOPE - H - 40} color={LECHE} />
      <Vapor t={t} x={540} y={TOPE - H - 20} ancho={160} fuerza={0.6 * k(t, T_TIBIA - 0.2, T_TIBIA + 0.3)} seed={4} />
    </Frente>
  );
};

// s05 · mezclar: yogur espeso en el cuenco, la leche de azafrán, la miel y la cuchara que lo vuelve oro
const CU_W = 440, CU_H = CU_W * 0.45;
const Crema: React.FC<{ t: number; remueve?: number; brillo?: number }> = ({ t, remueve = 0, brillo = 0 }) => (
  <g>
    {remueve > 0 && [0, 1].map((i) => (
      <path key={i} d={`M${-120 + i * 60} ${-CU_H - 30 - i * 14} q60 -26 120 0 t120 0`} stroke="#fff" strokeWidth={6} opacity={0.35 * remueve} fill="none"
        transform={`translate(${((t * 160 + i * 50) % 80) - 40} 0)`} strokeLinecap="round" />
    ))}
    {brillo > 0 && <ellipse cx={-50} cy={-CU_H - 38} rx={60} ry={12} fill="#fff" opacity={0.45 * brillo} />}
  </g>
);
const S05: React.FC<{ t: number }> = ({ t }) => {
  const vaso = io(k(t, T_LAZ - 0.4, T_LAZ)) * (1 - io(k(t, T_LAZ + 0.7, T_LAZ + 1.0)));
  const miel = io(k(t, T_MIEL - 0.4, T_MIEL)) * (1 - io(k(t, T_MIEL + 0.8, T_MIEL + 1.05)));
  const mezc = io(k(t, T_MEZCLA, T_ORO));
  const cuchara = io(k(t, T_MEZCLA, T_MEZCLA + 0.3)) * (1 - io(k(t, T_ORO + 0.2, T_ORO + 0.5)));
  const color = mezcla(ESPESO, ORO, mezc);
  const laz = k(t, T_LAZ + 0.05, T_LAZ + 0.6), mi = k(t, T_MIEL + 0.05, T_MIEL + 0.8);
  const ang = t * 7;
  return (
    <Frente t={t} id="s05" base={1.5} z={0.06} encima={<>
      <Chip t={t} at={T_MIEL + 0.2} texto="1 CHORRITO DE MIEL" hasta={T_ORO - 0.1} />
      <Chip t={t} at={T_ORO} texto="DE BLANCO A ORO" />
    </>}>
      <Cuenco x={540} ancho={CU_W} lleno={color} alto={60}>
        {/* manchas que aún no se han mezclado */}
        {laz > 0 && mezc < 1 && <ellipse cx={-50} cy={-CU_H - 40} rx={70 * laz} ry={16 * laz} fill={LECHE_AZ} opacity={1 - mezc} />}
        {mi > 0 && mezc < 1 && <ellipse cx={30} cy={-CU_H - 46} rx={60 * mi} ry={13 * mi} fill={MIEL} opacity={1 - mezc} />}
        <Crema t={t} remueve={cuchara} brillo={k(t, T_ORO - 0.2, T_ORO + 0.3)} />
      </Cuenco>
      {cuchara > 0 && (
        <g transform={`translate(${540 + 70 * Math.cos(ang)} ${TOPE - CU_H - 50 + 10 * Math.sin(ang) - 400 * (1 - cuchara)}) rotate(${20 * Math.cos(ang)})`}>
          <rect x={-12} y={-360} width={24} height={330} rx={12} fill="#C9CED5" />
          <ellipse cx={0} cy={-20} rx={34} ry={22} fill={F.aceroLuz} />
        </g>
      )}
      {vaso > 0 && <Jarra x={lerp(1120, 760, vaso)} y={640} giro={100 * vaso} nivel={1 - laz} color={LECHE_AZ} ancho={90} alto={110} />}
      <ChorroF x1={652} y1={656} x2={500} y2={TOPE - CU_H - 50} u={k(t, T_LAZ, T_LAZ + 0.7)} color={LECHE_AZ} ancho={16} />
      {miel > 0 && (
        <g transform={`translate(${lerp(-150, 300, miel)} ${lerp(720, 600, miel)}) rotate(${110 * miel}) scale(-0.6 0.6) translate(0 ${-TOPE})`}>
          <TarroMiel x={0} />
        </g>
      )}
      <ChorroF x1={424} y1={645} x2={560} y2={TOPE - CU_H - 56} u={k(t, T_MIEL, T_MIEL + 0.85)} color={MIEL} ancho={12} />
    </Frente>
  );
};

// s06 · cardamomo molido: la cucharita lo echa sobre la crema dorada y se queda
const CardaCae: React.FC<{ t: number }> = ({ t }) => (
  <CaeF t={t} a={T_CARDA} x={540} y0={TOPE - 800} y1={TOPE - CU_H - 34} n={46} ancho={250} dur={0.7} color={CARDA} tam={18} forma="grano" seed={21} />
);
const S06: React.FC<{ t: number }> = ({ t }) => (
  <Frente t={t} id="s06" cx={540} base={1.85} z={0.08} encima={<Chip t={t} at={T_CARDA} texto="½ CDTA DE CARDAMOMO" />}>
    <Cuenco x={540} ancho={CU_W} lleno={ORO} alto={60}>
      <ellipse cx={-50} cy={-CU_H - 38} rx={60} ry={12} fill="#fff" opacity={0.3} />
    </Cuenco>
    <CardaCae t={t} />
    <Cucharita t={t} at={T_CARDA} x={600} y={TOPE - CU_H - 160} color={CARDA} />
  </Frente>
);

// s07 · servir frío con pistachos picados y listo (plano más abierto, con escarcha de frío)
const S07: React.FC<{ t: number }> = ({ t }) => {
  const frio = pop(t, P("s07a", 1, 0.15), 0.4);
  return (
    <Frente t={t} id="s07" cx={540} base={1.4} z={0.07} encima={<Chip t={t} at={T_PIST + 0.1} texto="PISTACHOS PICADOS" />}>
      <Cuenco x={540} ancho={CU_W} lleno={ORO} alto={60}>
        <ellipse cx={-50} cy={-CU_H - 38} rx={60} ry={12} fill="#fff" opacity={0.3} />
      </Cuenco>
      <CardaCae t={t} />
      <CaeF t={t} a={T_PIST} x={540} y0={TOPE - 900} y1={TOPE - CU_H - 40} n={26} ancho={260} dur={0.6} color={PIST} tam={20} forma="cubo" seed={33} />
      <CaeF t={t} a={T_PIST + 0.1} x={540} y0={TOPE - 900} y1={TOPE - CU_H - 44} n={10} ancho={220} dur={0.5} color="#8A4B6B" tam={12} forma="cubo" seed={34} />
      {/* frío: copos de escarcha alrededor del cuenco */}
      {frio > 0 && [[-280, -300], [270, -330], [-230, -120], [300, -150]].map(([dx, dy], i) => (
        <g key={i} transform={`translate(${540 + dx} ${TOPE + dy + 6 * Math.sin(t * 2 + i)}) scale(${frio}) rotate(${t * 20})`} opacity={0.85}>
          {[0, 60, 120].map((a) => <line key={a} x1={-24} x2={24} y1={0} y2={0} stroke="#CFE8FF" strokeWidth={6} strokeLinecap="round" transform={`rotate(${a})`} />)}
        </g>
      ))}
      <Listo t={t} at={T_LISTO} x={540} y={TOPE - CU_H - 40} />
    </Frente>
  );
};
void FONT_SANS;

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: T_ING[0] + 0.1, v: 0.6 }, { s: "pop", t: T_ING[1] + 0.1, v: 0.6 }, { s: "pop", t: T_ING[2] + 0.1, v: 0.6 },
  { s: "whoosh", t: T_SALE, v: 0.5 }, { s: "pop", t: T_ING2[0] + 0.1, v: 0.6 }, { s: "pop", t: T_ING2[1] + 0.1, v: 0.6 },
  { s: "ding", t: T_TRUCO, v: 0.4 },
  { s: "chorrito", t: T_VIERTE, v: 0.8 }, { s: "tic", t: T_NOCHE, v: 0.6 }, { s: "campana", t: T_AMANECE, v: 0.4 },
  { s: "pop", t: T_HEBRAS + 0.2, v: 0.4 }, { s: "chorrito", t: T_CDA + 0.1, v: 0.6 }, { s: "pop", t: T_CDA, v: 0.5 },
  { s: "chorrito", t: T_LAZ, v: 0.7 }, { s: "chorrito", t: T_MIEL, v: 0.7 }, { s: "pop", t: T_MIEL + 0.2, v: 0.5 },
  { s: "remover", t: T_MEZCLA, v: 0.8 }, { s: "ding", t: T_ORO, v: 0.5 },
  { s: "rallar", t: T_CARDA, v: 0.4 }, { s: "pop", t: T_CARDA, v: 0.5 },
  { s: "pop", t: T_PIST + 0.1, v: 0.6 }, { s: "ding", t: T_LISTO, v: 0.6 },
];
