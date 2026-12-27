// Shakshuka verde (huevos cuajados en salsa de espinaca), estilo «FRENTE»: cocina vista de frente, la sartén de pie en la
// hornilla, un plano por paso, acumulación (lo que cae se queda) y Chip de cantidad en su palabra.
// Gancho, beneficios y cierre los pone el motor.
import React from "react";
import {
  Frente, Chip, Cuenco, Hornilla, SartenF, CaeF, Cucharita, Listo, Apoyo, Vapor, F, TOPE, mezcla,
  C, V, esc, en, k, io, outC, lerp, pop, rnd, clamp, palabras,
} from "../../kit";
import type { Sfx } from "../../Video";

const CEBOLLA = "#E7CFE0", CEBOLLA_DORADA = "#D9A85A", AJO = "#F4EEE3", AJO_DORADO = "#E8C27A";
const ESP_CRUDA = "#6FBF45", ESP_COCIDA = "#2F6E25", SALSA = "#3D7A2C", SALSA_LUZ = "#5C9A3C";
const COMINO = "#9A6B32", CLARA_CRUDA = "#DCE4E6", CLARA = "#FFFFFF", YEMA = "#F2B33A", ACEITE = "#D9B23A";

// inicio de la palabra i de una línea (si no hay tiempos por palabra, la fracción u de la línea)
const P = (id: string, i: number, u: number) => palabras(id)[i]?.[0] ?? en(id, u);

// ---------- momentos (todo sale de la voz) ----------
const S2 = esc("s02").s;
const T_ING = [S2 - 0.3, S2 - 0.1, S2 + 0.1];
const T_SALE = P("s02a", 2, 0.35) - 0.1; // «pero»: sale la primera tanda
const T_ING2 = [T_SALE + 0.12, T_SALE + 0.32, T_SALE + 0.52];
const T_ULTIMA = P("s02a", 8, 0.85);

const T_CEB = P("s03a", 2, 0.3), T_AJO = P("s03a", 5, 0.75), T_CHIP_SOF = P("s03a", 6, 0.8);
const T_ESP = P("s04a", 2, 0.2) - 0.15, T_CHIP_ESP = P("s04a", 2, 0.2), T_ABLANDA = P("s04a", 6, 0.6);
const T_MIRA = V("s04b").s, T_ENCOGE = P("s04b", 2, 0.45);
const T_COMINO = P("s05a", 3, 0.6);
const T_HUECOS = P("s06a", 1, 0.2), T_CASCA = P("s06a", 3, 0.45), T_CHIP_H = P("s06a", 5, 0.85);
const T_HUEVOS = [T_CASCA, T_CASCA + 0.28, T_CASCA + 0.56, T_CASCA + 0.84];
const T_CUAJA = P("s06b", 2, 0.4), T_DENTRO = P("s06b", 4, 0.7);
const T_TAPA = esc("s07").s, T_MIN = P("s07a", 1, 0.1), T_DESTAPA = P("s07a", 3, 0.42) - 0.15;
const T_LIMON = P("s07a", 4, 0.55), T_LISTO = P("s07a", 8, 0.88);

// ---------- piezas de perfil (base en y=0, arriba negativo) ----------
const Huevo: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 52, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M0 ${-r * 1.32} C${r * 0.95} ${-r * 1.32} ${r} ${r * 0.2} 0 ${r * 0.2} C${-r} ${r * 0.2} ${-r * 0.95} ${-r * 1.32} 0 ${-r * 1.32}Z`} fill="#F1DFC4" stroke="#DCC3A0" strokeWidth={3} />
    <ellipse cx={-r * 0.3} cy={-r * 0.75} rx={r * 0.2} ry={r * 0.32} fill="#fff" opacity={0.5} />
  </g>
);
const Huevos: React.FC = () => (
  <g>
    <Apoyo x={0} y={0} ancho={220} />
    <Huevo x={0} y={-56} r={56} />
    <Huevo x={-62} y={-26} r={54} rot={-8} />
    <Huevo x={64} y={-24} r={54} rot={7} />
    <path d="M-110 -22 Q0 0 110 -22 L84 0 L-84 0Z" fill={F.ceramica} />
    <rect x={-114} y={-28} width={228} height={12} rx={6} fill="#fff" />
  </g>
);
const Hoja: React.FC<{ x: number; y: number; s?: number; rot?: number; color: string }> = ({ x, y, s = 1, rot = 0, color }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-46 0 C-30 -30 20 -30 46 0 C20 26 -30 26 -46 0Z" fill={color} />
    <path d="M-40 0 L40 0" stroke="#000" strokeOpacity={0.18} strokeWidth={4} />
  </g>
);
const HOJAS_BOL = (() => { const R = rnd(21); return Array.from({ length: 14 }, () => ({ x: (R() - 0.5) * 220, y: -130 - R() * 90, rot: (R() - 0.5) * 120, s: 0.9 + R() * 0.5, c: R() > 0.5 ? ESP_CRUDA : "#58A838" })); })();
const Espinaca: React.FC = () => (
  <Cuenco x={0} y={0} ancho={300} color={F.ceramica} colorOsc={F.ceramicaOsc}>
    {HOJAS_BOL.map((h, i) => <Hoja key={i} x={h.x} y={h.y} rot={h.rot} s={h.s} color={h.c} />)}
  </Cuenco>
);
const CabezaAjo: React.FC = () => (
  <g>
    <Apoyo x={0} y={0} ancho={130} />
    <path d="M-70 -50 C-80 -110 -20 -130 0 -150 C20 -130 80 -110 70 -50 C64 -10 30 0 0 0 C-30 0 -64 -10 -70 -50Z" fill={AJO} stroke="#D6CAB4" strokeWidth={4} />
    {[-36, 0, 36].map((d) => <path key={d} d={`M${d * 0.4} -146 Q${d} -80 ${d * 0.8} -6`} stroke="#DCD0BC" strokeWidth={4} fill="none" />)}
    <path d="M-6 -150 L0 -178 L6 -150Z" fill="#CDBF9F" />
  </g>
);
const Cebolla: React.FC = () => (
  <g>
    <Apoyo x={0} y={0} ancho={150} />
    <path d="M0 -190 C10 -150 90 -140 86 -70 C82 -16 40 0 0 0 C-40 0 -82 -16 -86 -70 C-90 -140 -10 -150 0 -190Z" fill="#B5567A" />
    {[-40, 0, 40].map((d) => <path key={d} d={`M${d * 0.15} -186 Q${d * 1.4} -90 ${d * 0.5} -4`} stroke="#8F3E60" strokeWidth={4} fill="none" opacity={0.7} />)}
    <path d="M-4 -186 L2 -214 L8 -186Z" fill="#C9A76A" />
    <path d="M-50 -110 Q-46 -60 -30 -30" stroke="#fff" strokeWidth={9} opacity={0.3} fill="none" strokeLinecap="round" />
  </g>
);
const FrascoComino: React.FC<{ brillo?: number }> = ({ brillo = 0 }) => (
  <g>
    {brillo > 0 && <circle cx={0} cy={-110} r={130} fill={COMINO} opacity={0.25 * brillo} />}
    <Apoyo x={0} y={0} ancho={150} />
    <rect x={-70} y={-180} width={140} height={180} rx={18} fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={4} />
    <rect x={-62} y={-140} width={124} height={132} rx={12} fill={COMINO} />
    {Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx={-48 + (i % 4) * 32} cy={-120 + Math.floor(i / 4) * 30} rx={6} ry={3} fill="#6E4A1F" transform={`rotate(${i * 37} ${-48 + (i % 4) * 32} ${-120 + Math.floor(i / 4) * 30})`} />)}
    <rect x={-76} y={-214} width={152} height={40} rx={10} fill="#5A3A1A" />
    <rect x={-76} y={-214} width={152} height={10} rx={5} fill="#7A5228" />
    <path d="M-50 -120 L-50 -30" stroke="#fff" strokeWidth={8} opacity={0.3} strokeLinecap="round" />
  </g>
);
const Limon: React.FC<{ brillo?: number }> = ({ brillo = 0 }) => (
  <g>
    {brillo > 0 && <circle cx={0} cy={-70} r={150 + 20 * brillo} fill={C.limon} opacity={0.3 * brillo} />}
    <Apoyo x={0} y={0} ancho={170} />
    <ellipse cx={0} cy={-70} rx={100} ry={70} fill={C.limon} />
    <ellipse cx={-104} cy={-70} rx={14} ry={11} fill={C.limonOscuro} />
    <ellipse cx={104} cy={-70} rx={12} ry={9} fill={C.limonOscuro} />
    <ellipse cx={-28} cy={-100} rx={40} ry={16} fill="#fff" opacity={0.35} />
  </g>
);
/** medio limón visto de lado con la cara cortada hacia abajo; `aprieta` 0..1 lo achata */
const MedioLimon: React.FC<{ x: number; y: number; aprieta?: number }> = ({ x, y, aprieta = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${1 + 0.08 * aprieta} ${1 - 0.18 * aprieta})`}>
    <path d="M-80 0 A80 70 0 0 1 80 0 Z" fill={C.limon} />
    <ellipse cx={0} cy={0} rx={80} ry={14} fill="#FFF6C4" />
    <ellipse cx={0} cy={0} rx={68} ry={9} fill={C.limonLuz} />
    <ellipse cx={-26} cy={-40} rx={22} ry={10} fill="#fff" opacity={0.35} />
  </g>
);
/** cuchara de servir; (x, y) = centro del cazo */
const Cuchara: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={30} y={-9} width={320} height={18} rx={9} fill="#C9CED5" />
    <ellipse cx={0} cy={0} rx={50} ry={22} fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={3} />
  </g>
);

// ---------- contenido de la sartén (una sola función del tiempo: lo que cae se queda) ----------
const W_SART = 480;
const CUBOS = (() => { const R = rnd(7); return Array.from({ length: 22 }, (_, i) => ({ dx: (R() - 0.5) * 340, dy: R() * 26, rot: R() * 90, s: 14 + R() * 8, o: i / 22 })); })();
const PICADO_AJO = (() => { const R = rnd(9); return Array.from({ length: 12 }, (_, i) => ({ dx: (R() - 0.5) * 300, dy: R() * 24, rot: R() * 90, s: 9 + R() * 5, o: i / 12 })); })();
// hojas de espinaca dentro de un montículo: (u en -1..1, h en 0..1 bajo el perfil)
const HOJAS = (() => { const R = rnd(13); return Array.from({ length: 70 }, (_, i) => ({ u: (R() * 2 - 1) * 0.95, h: Math.sqrt(R()), rot: (R() - 0.5) * 160, s: 0.9 + R() * 0.5, o: i / 70, luz: R() })); })();
const HX = [-150, -52, 52, 150], HY = [-90, -80, -82, -90]; // huecos de los huevos sobre la superficie de la salsa
const COMINO_G = (() => { const R = rnd(17); return Array.from({ length: 30 }, () => ({ x: (R() - 0.5) * 240 + 40, y: -96 - R() * 18, rot: R() * 180 })); })();

const ySup = -86; // centro de la superficie de la salsa (dentro de la sartén)

const Relleno: React.FC<{ t: number }> = ({ t }) => {
  const salsa = t >= esc("s05").s; // tras ablandarse del todo, ya es una salsa verde lisa
  const dora = io(k(t, T_CEB + 0.3, esc("s03").e + 0.5));
  const esp = (o: number) => outC(k(t, T_ESP + o * 0.7, T_ESP + o * 0.7 + 0.4));
  const ablanda = io(k(t, T_ABLANDA - 0.4, T_ENCOGE + 0.5));
  const H = lerp(300, 150, ablanda);
  const colEsp = mezcla(ESP_CRUDA, ESP_COCIDA, ablanda);
  const cuaja = io(k(t, T_CUAJA - 0.2, esc("s07").e - 0.5));
  return (
    <g>
      {/* aceite */}
      <ellipse cx={0} cy={-60} rx={W_SART / 2 - 30} ry={12} fill={ACEITE} opacity={0.9} />
      {!salsa && CUBOS.map((c, i) => {
        const a = T_CEB + c.o * 0.5, u = outC(k(t, a, a + 0.35));
        if (u <= 0) return null;
        return <rect key={`c${i}`} x={-c.s / 2} y={-c.s / 2} width={c.s} height={c.s} rx={4} fill={mezcla(CEBOLLA, CEBOLLA_DORADA, dora)}
          transform={`translate(${c.dx} ${lerp(-1100, -66 - c.dy, u)}) rotate(${c.rot + 90 * u})`} />;
      })}
      {!salsa && PICADO_AJO.map((c, i) => {
        const a = T_AJO + c.o * 0.35, u = outC(k(t, a, a + 0.35));
        if (u <= 0) return null;
        return <rect key={`a${i}`} x={-c.s / 2} y={-c.s / 2} width={c.s} height={c.s * 0.8} rx={3} fill={mezcla(AJO, AJO_DORADO, dora * 0.7)}
          transform={`translate(${c.dx} ${lerp(-1100, -70 - c.dy, u)}) rotate(${c.rot + 90 * u})`} />;
      })}
      {/* montaña de espinaca que cae y se encoge a la mitad */}
      {!salsa && HOJAS.map((h, i) => {
        const u = esp(h.o);
        if (u <= 0) return null;
        const perfil = Math.sqrt(1 - h.u * h.u);
        const xf = h.u * (W_SART / 2 - 40), yf = -64 - h.h * H * perfil;
        return <Hoja key={`h${i}`} x={xf} y={lerp(-1200, yf, u)} rot={h.rot + (1 - u) * 120} s={h.s * (1 - 0.25 * ablanda)}
          color={mezcla(colEsp, "#ffffff", h.luz * 0.18)} />;
      })}
      {/* salsa verde lisa con huecos y huevos */}
      {salsa && (
        <g>
          <path d={`M${-W_SART / 2 + 30} -62 Q${-W_SART / 2 + 40} ${ySup - 30} -60 ${ySup - 38} Q0 ${ySup - 44} 60 ${ySup - 38} Q${W_SART / 2 - 40} ${ySup - 30} ${W_SART / 2 - 30} -62 Z`} fill={SALSA} />
          <ellipse cx={0} cy={ySup} rx={W_SART / 2 - 34} ry={30} fill={SALSA_LUZ} />
          {HOJAS.slice(0, 18).map((h, i) => <Hoja key={`s${i}`} x={h.u * 180} y={ySup - 8 + h.h * 20} rot={h.rot * 0.3} s={0.55} color={ESP_COCIDA} />)}
          {COMINO_G.map((g, i) => {
            const a = T_COMINO + 0.1 + (i / 30) * 0.5, u = outC(k(t, a, a + 0.3));
            if (u <= 0) return null;
            return <ellipse key={`g${i}`} cx={g.x} cy={lerp(-900, g.y, u)} rx={4} ry={2.2} fill="#6E4A1F" transform={`rotate(${g.rot} ${g.x} ${lerp(-900, g.y, u)})`} />;
          })}
          {HX.map((x, i) => {
            const hueco = outC(k(t, T_HUECOS - 0.2 + i * 0.12, T_HUECOS + i * 0.12 + 0.15));
            const cae = outC(k(t, T_HUEVOS[i] + 0.15, T_HUEVOS[i] + 0.4));
            return (
              <g key={`e${i}`}>
                {hueco > 0 && <ellipse cx={x} cy={HY[i]} rx={42 * hueco} ry={14 * hueco} fill={ESP_COCIDA} opacity={0.9} />}
                {cae > 0 && (
                  <g transform={`translate(${x} ${lerp(-500, HY[i], cae)}) scale(${lerp(0.5, 0.82, cae)})`}>
                    <path d="M-52 2 C-62 -12 -44 -24 -24 -26 C-14 -36 22 -36 30 -26 C52 -24 62 -10 52 2 Q0 12 -52 2Z" fill={mezcla(CLARA_CRUDA, CLARA, cuaja)} opacity={0.8 + 0.2 * cuaja} />
                    <ellipse cx={2} cy={-14} rx={20} ry={15} fill={YEMA} />
                    <ellipse cx={-6} cy={-20} rx={8} ry={4} fill="#fff" opacity={0.6} />
                    <path d="M-60 2 Q0 20 60 2 L60 12 Q0 28 -60 12Z" fill={SALSA_LUZ} opacity={cae} />
                  </g>
                )}
              </g>
            );
          })}
        </g>
      )}
    </g>
  );
};

/** sartén con su contenido sobre la hornilla, en x = 540 */
const Sarten: React.FC<{ t: number; chis?: number }> = ({ t, chis = 0 }) => (
  <g>
    <Hornilla t={t} x={540} on={1} ancho={380} />
    <SartenF t={t} x={540} ancho={W_SART} chisporrotea={chis}><Relleno t={t} /></SartenF>
  </g>
);

// cáscaras que se abren encima de cada hueco al cascar
const Casca: React.FC<{ t: number; i: number }> = ({ t, i }) => {
  const a = T_HUEVOS[i], ent = outC(k(t, a - 0.35, a)), abre = io(k(t, a, a + 0.3)), sale = k(t, a + 0.3, a + 0.55);
  if (ent <= 0 || sale >= 1) return null;
  const x = 540 + HX[i], y = TOPE - 30 + lerp(-900, -250, ent);
  return (
    <g transform={`translate(${x} ${y})`} opacity={1 - sale}>
      <g transform={`translate(${-34 * abre} ${-10 * abre}) rotate(${-40 * abre})`}>
        <path d="M-40 0 C-40 -60 40 -60 40 0 L26 -8 L12 4 L0 -8 L-12 4 L-26 -8Z" fill="#F1DFC4" stroke="#DCC3A0" strokeWidth={3} />
      </g>
      <g transform={`translate(${34 * abre} ${-10 * abre}) rotate(${40 * abre})`}>
        <path d="M-40 0 C-40 50 40 50 40 0 L26 -8 L12 4 L0 -8 L-12 4 L-26 -8Z" fill="#F1DFC4" stroke="#DCC3A0" strokeWidth={3} transform="scale(1 -1)" />
      </g>
    </g>
  );
};

// ---------- escenas ----------
// s02 · ingredientes en dos tandas; el limón («la última») brilla
const ING1: { el: React.ReactNode; x: number; s: number }[] = [
  { el: <Espinaca />, x: 300, s: 1.05 }, { el: <Huevos />, x: 560, s: 1.15 }, { el: <CabezaAjo />, x: 800, s: 1.25 },
];
const S02: React.FC<{ t: number }> = ({ t }) => {
  const sale = io(k(t, T_SALE, T_SALE + 0.35));
  const brillo = io(k(t, T_ULTIMA - 0.1, T_ULTIMA + 0.3));
  const ING2: { el: React.ReactNode; x: number; s: number }[] = [
    { el: <Cebolla />, x: 290, s: 1.25 }, { el: <FrascoComino brillo={0} />, x: 545, s: 1.2 }, { el: <Limon brillo={brillo} />, x: 800, s: 1.15 },
  ];
  const pieza = (p: { el: React.ReactNode; x: number; s: number }, a: number, dx: number, key: string) => {
    const u = pop(t, a, 0.35);
    if (u <= 0) return null;
    return <g key={key} transform={`translate(${p.x + dx} ${TOPE}) scale(${p.s * u}) translate(0 ${-30 * (1 - clamp(u))})`}>{p.el}</g>;
  };
  return (
    <Frente t={t} id="s02" base={1.25} z={0.04} encima={<Chip t={t} at={T_ING2[2] + 0.1} texto="LIMÓN" />}>
      {sale < 1 && ING1.map((p, i) => pieza(p, T_ING[i], -1000 * sale, `a${i}`))}
      {ING2.map((p, i) => {
        const ent = io(k(t, T_ING2[i] - 0.05, T_ING2[i] + 0.3));
        return ent > 0 ? pieza(p, T_ING2[i], 900 * (1 - ent), `b${i}`) : null;
      })}
      {brillo > 0 && (
        <g transform={`translate(800 ${TOPE - 95})`} opacity={brillo * (0.6 + 0.4 * Math.sin(t * 8))}>
          {[0, 45, 90, 135].map((a) => <rect key={a} x={-4} y={-170} width={8} height={40} rx={4} fill="#fff" transform={`rotate(${a}) `} />)}
          {[0, 45, 90, 135].map((a) => <rect key={`b${a}`} x={-4} y={130} width={8} height={40} rx={4} fill="#fff" transform={`rotate(${a})`} />)}
        </g>
      )}
    </Frente>
  );
};

// s03 · sofrito: cebolla y ajo picados caen en la sartén caliente
const S03: React.FC<{ t: number }> = ({ t }) => (
  <Frente t={t} id="s03" cx={560} base={1.35} z={0.06} encima={<Chip t={t} at={T_CHIP_SOF} texto="1 CEBOLLA Y 2 AJOS" />}>
    <Sarten t={t} chis={k(t, T_CEB + 0.3, T_CEB + 0.5)} />
    <Vapor t={t} x={540} y={TOPE - 130} ancho={260} fuerza={0.5 * k(t, T_CEB + 0.4, T_CEB + 1.2)} seed={3} />
  </Frente>
);

// s04 · la montaña de espinaca cae y se encoge a la mitad
const S04: React.FC<{ t: number }> = ({ t }) => {
  const guia = k(t, T_MIRA - 0.1, T_MIRA + 0.2);
  const ablanda = io(k(t, T_ABLANDA - 0.4, T_ENCOGE + 0.5));
  const yTop = TOPE - 30 - 64 - 300, yAhora = TOPE - 30 - 64 - lerp(300, 150, ablanda);
  return (
    <Frente t={t} id="s04" cx={560} base={1.2} z={0.07} encima={<Chip t={t} at={T_CHIP_ESP} texto="2 PUÑADOS DE ESPINACA" />}>
      <Sarten t={t} chis={0.6} />
      <Vapor t={t} x={540} y={TOPE - 200} ancho={300} fuerza={0.6 * ablanda} seed={5} />
      {guia > 0 && (
        <g opacity={guia}>
          <line x1={300} x2={780} y1={yTop} y2={yTop} stroke={F.crema} strokeWidth={5} strokeDasharray="18 14" opacity={0.7} />
          <line x1={300} x2={780} y1={yAhora} y2={yAhora} stroke={C.verde} strokeWidth={6} />
          <g transform="translate(830 0)">
            <line x1={0} x2={0} y1={yTop} y2={yAhora} stroke={C.verde} strokeWidth={6} />
            <path d={`M-16 ${yAhora - 22} L0 ${yAhora} L16 ${yAhora - 22}`} stroke={C.verde} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      )}
    </Frente>
  );
};

// s05 · primer plano: una pizca de comino sobre la salsa verde
const S05: React.FC<{ t: number }> = ({ t }) => (
  <Frente t={t} id="s05" cx={580} base={1.7} z={0.06} encima={<Chip t={t} at={T_COMINO + 0.1} texto="1 PIZCA DE COMINO" />}>
    <Sarten t={t} chis={0.4} />
    <Vapor t={t} x={560} y={TOPE - 150} ancho={220} fuerza={0.5} seed={8} />
    <Cucharita t={t} at={T_COMINO} x={600} y={TOPE - 300} color={COMINO} />
  </Frente>
);

// s06 · huecos en la salsa y los huevos se cuajan dentro del verde
const S06: React.FC<{ t: number }> = ({ t }) => {
  // la cuchara marca los cuatro huecos uno tras otro
  const cu = k(t, T_HUECOS - 0.35, T_HUECOS + 0.55), on = io(k(t, T_HUECOS - 0.45, T_HUECOS - 0.2)) * (1 - io(k(t, T_HUECOS + 0.55, T_HUECOS + 0.8)));
  const idx = Math.min(3, Math.floor(cu * 4)), fr = (cu * 4) % 1;
  const cx = 540 + HX[idx] + 30, cy = TOPE - 30 + HY[idx] - 40 + 30 * Math.sin(fr * Math.PI);
  return (
    <Frente t={t} id="s06" cx={560} base={1.5} z={0.06} encima={<Chip t={t} at={T_CHIP_H} texto="4 HUEVOS" />}>
      <Sarten t={t} chis={0.3} />
      <Vapor t={t} x={540} y={TOPE - 160} ancho={300} fuerza={0.3 + 0.5 * k(t, T_CUAJA, T_DENTRO + 0.5)} seed={2} />
      {on > 0 && <Cuchara x={lerp(1200, cx, on)} y={lerp(cy - 200, cy, on)} rot={-25} />}
      {[0, 1, 2, 3].map((i) => <Casca key={i} t={t} i={i} />)}
    </Frente>
  );
};

// s07 · tapa de vidrio 5 minutos, se destapa, chorrito de limón y listo
const S07: React.FC<{ t: number }> = ({ t }) => {
  const baja = outC(k(t, T_TAPA - 0.15, T_TAPA + 0.2)), sube = io(k(t, T_DESTAPA, T_DESTAPA + 0.35));
  const empana = k(t, T_MIN, T_DESTAPA);
  const lim = io(k(t, T_LIMON - 0.4, T_LIMON - 0.1)) * (1 - io(k(t, T_LIMON + 0.7, T_LIMON + 1.0)));
  const aprieta = Math.sin(clamp(k(t, T_LIMON - 0.05, T_LIMON + 0.6)) * Math.PI);
  const yTapa = TOPE - 30 - 62;
  return (
    <Frente t={t} id="s07" cx={560} base={1.4} z={0.06} encima={<Chip t={t} at={T_MIN} texto="5 MIN" y={230} barra={k(t, T_MIN, T_DESTAPA)} />}>
      <Sarten t={t} chis={0.3} />
      <Vapor t={t} x={540} y={TOPE - 170} ancho={300} fuerza={sube} seed={6} />
      {sube < 1 && (
        <g transform={`translate(${540 + 700 * sube} ${yTapa + lerp(-900, 0, baja) - 300 * sube}) rotate(${25 * sube})`}>
          <path d="M-232 0 Q-220 -170 0 -176 Q220 -170 232 0 Z" fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={6} />
          <path d="M-232 0 Q-220 -170 0 -176 Q220 -170 232 0 Z" fill="#fff" opacity={0.35 * empana} />
          <path d="M-160 -40 Q-150 -120 -60 -146" stroke="#fff" strokeWidth={10} opacity={0.4} fill="none" strokeLinecap="round" />
          <rect x={-240} y={-8} width={480} height={14} rx={7} fill={F.acero} />
          <rect x={-34} y={-206} width={68} height={34} rx={12} fill="#2E2E33" />
        </g>
      )}
      {lim > 0 && (
        <g>
          <MedioLimon x={lerp(1150, 620, lim)} y={lerp(380, 640, lim)} aprieta={aprieta} />
          <CaeF t={t} a={T_LIMON} x={600} y0={660} y1={TOPE - 120} n={14} ancho={60} dur={0.6} color="#F7E27A" tam={16} forma="grano" quedan={false} seed={4} />
        </g>
      )}
      <Listo t={t} at={T_LISTO} x={540} y={TOPE - 130} />
    </Frente>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...T_ING.map((a) => ({ s: "pop" as Sfx, t: Math.max(S2, a + 0.05), v: 0.5 })),
  { s: "whoosh", t: T_SALE, v: 0.5 },
  ...T_ING2.map((a) => ({ s: "pop" as Sfx, t: a + 0.05, v: 0.5 })),
  { s: "ding", t: T_ULTIMA, v: 0.5 },
  { s: "chisporroteo", t: T_CEB + 0.3, v: 0.8 }, { s: "chisporroteo", t: T_AJO + 0.3, v: 0.6 }, { s: "pop", t: T_CHIP_SOF, v: 0.5 },
  { s: "whoosh", t: T_ESP, v: 0.5 }, { s: "chisporroteo", t: T_ESP + 0.4, v: 0.7 }, { s: "pop", t: T_CHIP_ESP, v: 0.5 },
  { s: "rallar", t: T_COMINO, v: 0.4 }, { s: "pop", t: T_COMINO + 0.1, v: 0.5 },
  { s: "remover", t: T_HUECOS - 0.2, v: 0.5 },
  ...T_HUEVOS.map((a) => ({ s: "click" as Sfx, t: a, v: 0.6 })),
  { s: "chisporroteo", t: T_HUEVOS[0] + 0.4, v: 0.5 }, { s: "pop", t: T_CHIP_H, v: 0.5 },
  { s: "plato", t: T_TAPA + 0.15, v: 0.5 }, { s: "tic", t: T_MIN, v: 0.6 },
  { s: "whoosh", t: T_DESTAPA, v: 0.5 }, { s: "chorrito", t: T_LIMON, v: 0.7 }, { s: "ding", t: T_LISTO, v: 0.6 },
];
