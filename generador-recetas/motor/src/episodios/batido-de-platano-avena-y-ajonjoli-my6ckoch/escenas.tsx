// Batido de plátano, avena y ajonjolí · estilo FRENTE (cocina vista de frente, recipientes de pie en la encimera).
// Gancho, beneficios y cierre los pone el motor. Todo es función pura de t y los momentos salen de la voz.
import React from "react";
import {
  Frente, Chip, BolVidrio, Cuenco, Licuadora, LIC_FONDO, LIC_BOCA, VasoAlto, Jarra, ChorroF, CaeF, Cucharita, Listo, F, TOPE, mezcla,
  C, FONT_SANS, V, esc, en, k, io, outC, lerp, pop, rnd, clamp, palabras,
} from "../../kit";
import type { Sfx } from "../../Video";

const SESAMO = "#E8D8A6", SESAMO_OSC = "#C9B57A", AVENA = "#D8C095", LECHE = "#F2EADB", BATIDO = "#E6D3A8";
const PLATANO = "#F4D03F", PLATANO_OSC = "#D9AE22", PULPA = "#F6EBC4";

// inicio de la palabra i de una línea (si no hay tiempos por palabra, reparte la línea)
const P = (id: string, i: number, n: number) => palabras(id)[i]?.[0] ?? en(id, i / n);

// ---------- momentos ----------
const S2 = esc("s02").s;
const T_ING = [S2 - 0.3, S2 - 0.12, S2 + 0.06, S2 + 0.24];      // ajonjolí, plátano, avena, leche
const T_CHIP_LECHE = T_ING[3] + 0.15;
const T_BOL = P("s02a", 3, 5) - 0.15;                             // «de»: salen los ingredientes y entra el bol con agua
const T_CDAS = P("s02a", 4, 5);                                   // «ajonjolí»
const T_CDA1 = T_BOL + 0.85, T_CDA2 = P("s02b", 2, 4) + 0.1;      // las dos cucharadas
const T_HORA = P("s03a", 2, 3);                                   // «hora»
const T_LIC = esc("s04").s;
const T_PLAT = P("s04a", 5, 6);                                   // «plátano»
const T_SES = P("s04b", 0, 3) + 0.05;                             // «semillas»
const T_DOS = P("s05a", 0, 4), T_AV1 = P("s05a", 1, 4) + 0.1, T_AV2 = P("s05a", 3, 4);
const T_VASO = P("s05b", 2, 6), T_LECHE = P("s05b", 2, 6) + 0.1;
const T_TAPA = esc("s06").s - 0.05, T_LICUA = P("s06a", 0, 4), T_SIRVE = P("s06a", 3, 4) - 0.05, T_LISTO = V("s06a").e - 0.05;

// ---------- piezas dibujadas aquí (de perfil, apoyadas en TOPE) ----------
/** frasco de vidrio con ajonjolí */
const FrascoSesamo: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => {
  const R = rnd(31);
  return (
    <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={110} ry={13} fill="#000" opacity={0.3} />
      <rect x={-95} y={-250} width={190} height={250} rx={34} fill={F.vidrio} />
      <rect x={-86} y={-200} width={172} height={194} rx={28} fill={SESAMO} />
      {Array.from({ length: 46 }, (_, i) => {
        const cx = -70 + R() * 140, cy = -190 + R() * 176;
        return <ellipse key={i} cx={cx} cy={cy} rx={7} ry={4} fill={SESAMO_OSC} transform={`rotate(${R() * 180} ${cx} ${cy})`} opacity={0.8} />;
      })}
      <rect x={-95} y={-250} width={190} height={250} rx={34} fill="none" stroke={F.vidrioBorde} strokeWidth={5} />
      <rect x={-80} y={-292} width={160} height={50} rx={10} fill="#8A5A34" />
      <rect x={-80} y={-292} width={160} height={12} rx={6} fill="#A06B3F" />
      <path d="M-68 -220 L-68 -40" stroke="#fff" strokeWidth={10} opacity={0.35} strokeLinecap="round" />
    </g>
  );
};

/** un plátano entero tumbado de perfil (base en y=0) */
const Platano1: React.FC<{ dy?: number; rot?: number; tono?: string }> = ({ dy = 0, rot = 0, tono = PLATANO }) => (
  <g transform={`translate(0 ${dy}) rotate(${rot})`}>
    <path d="M-190 -110 Q-165 -30 -40 -26 Q95 -26 172 -128 L186 -124 Q120 4 -40 0 Q-182 -4 -206 -98 Z" fill={tono} />
    <path d="M-170 -70 Q-120 -14 -40 -12 Q80 -12 150 -95" stroke={PLATANO_OSC} strokeWidth={6} fill="none" opacity={0.7} />
    <path d="M168 -126 L196 -160 L206 -152 L184 -120 Z" fill="#7A8A3A" />
    <ellipse cx={-200} cy={-104} rx={9} ry={7} fill="#4A3A22" />
  </g>
);
const RacimoPlatano: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={180} ry={13} fill="#000" opacity={0.3} />
    <Platano1 dy={-46} rot={-6} tono="#EBC536" />
    <Platano1 />
  </g>
);

/** cartón de leche vegetal (sin texto ni marca) */
const Carton: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={100} ry={12} fill="#000" opacity={0.3} />
    <rect x={-85} y={-300} width={170} height={300} rx={8} fill="#F7F3EA" />
    <path d="M-85 -300 L-60 -360 L60 -360 L85 -300 Z" fill="#E9E1D0" />
    <rect x={-60} y={-376} width={120} height={18} rx={4} fill="#E9E1D0" />
    <rect x={30} y={-392} width={34} height={30} rx={6} fill="#3E8E5E" />
    <rect x={-85} y={-120} width={170} height={70} fill="#5FA86E" />
    {/* espiga de avena y gota de leche dibujadas */}
    <path d="M-20 -150 L-20 -250" stroke="#B48A4A" strokeWidth={5} />
    {[0, 1, 2, 3].map((i) => (
      <g key={i}>
        <ellipse cx={-34} cy={-170 - i * 22} rx={12} ry={6} fill={AVENA} transform={`rotate(-35 -34 ${-170 - i * 22})`} />
        <ellipse cx={-6} cy={-180 - i * 22} rx={12} ry={6} fill={AVENA} transform={`rotate(35 -6 ${-180 - i * 22})`} />
      </g>
    ))}
    <path d="M40 -240 Q20 -205 40 -190 Q60 -205 40 -240 Z" fill="#fff" stroke="#C9D8E0" strokeWidth={3} />
    <rect x={-85} y={-300} width={14} height={300} fill="#000" opacity={0.06} />
  </g>
);

/** rodaja de plátano vista de canto un poco inclinada */
const Rodaja: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 30, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse rx={r} ry={r * 0.82} fill={PLATANO_OSC} />
    <ellipse rx={r * 0.88} ry={r * 0.72} fill={PULPA} />
    {[0, 1, 2].map((i) => <circle key={i} cx={Math.cos(i * 2.1) * r * 0.2} cy={Math.sin(i * 2.1) * r * 0.18} r={2.6} fill="#9A7A3A" />)}
  </g>
);

const Pop: React.FC<{ x: number; p: number; dx?: number; children: React.ReactNode }> = ({ x, p, dx = 0, children }) =>
  p <= 0 ? null : <g transform={`translate(${x + dx} ${TOPE}) scale(${p}) translate(${-x} ${-TOPE})`}>{children}</g>;

// ---------- el ajonjolí en el bol de agua ----------
const BOL_ANCHO = 560, BOL_H = BOL_ANCHO * 0.56;
const SesamoBol: React.FC<{ t: number; hincha?: number }> = ({ t, hincha = 1 }) => (
  <g>
    <CaeF t={t} a={T_CDA1} x={-20} y0={-460} y1={-18} n={55} ancho={300} dur={0.45} color={SESAMO} tam={26 * hincha} forma="grano" seed={5} />
    <CaeF t={t} a={T_CDA2} x={20} y0={-460} y1={-34} n={55} ancho={300} dur={0.45} color={SESAMO} tam={26 * hincha} forma="grano" seed={8} />
  </g>
);

// ---------- lo que hay dentro de la licuadora (coordenadas de la licuadora; acumulación) ----------
const RODAJAS = (() => {
  const R = rnd(17), filas = [[-64, -21, 21, 64], [-43, 0, 43], [-52, -6, 40]];
  const out: { dx: number; dy: number; rot: number; orden: number }[] = [];
  filas.forEach((f, fi) => f.forEach((x) => out.push({ dx: x + (R() - 0.5) * 10, dy: -fi * 44, rot: (R() - 0.5) * 60, orden: out.length / 10 + R() * 0.06 })));
  return out;
})();
const ALTO_PILA = LIC_FONDO - 30 - 2 * 44 - 32; // ≈ arriba del montón de rodajas
const RodajasLic: React.FC<{ t: number; mueve?: number; fuera?: boolean }> = ({ t, mueve = 0, fuera = false }) => (
  <g>
    {RODAJAS.map((r, i) => {
      const a = T_PLAT + r.orden * 0.4, u = io(k(t, a, a + 0.4));
      if (u <= 0) return null;
      const y = lerp(-1100, LIC_FONDO - 30 + r.dy, u) - mueve * 8 * Math.sin(t * 3 + i);
      if (fuera && y > LIC_BOCA) return null;
      return <Rodaja key={i} x={r.dx * (0.5 + 0.5 * u)} y={y} rot={r.rot + (1 - u) * 120} />;
    })}
  </g>
);
const SesamoLic: React.FC<{ t: number }> = ({ t }) => (
  <CaeF t={t} a={T_SES} x={10} y0={-620} y1={ALTO_PILA + 8} n={60} ancho={150} dur={0.6} color={SESAMO} tam={20} forma="grano" seed={12} />
);
const AvenaLic: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <CaeF t={t} a={T_AV1} x={-10} y0={-1300} y1={ALTO_PILA} n={45} ancho={170} dur={0.35} color={AVENA} tam={30} forma="grano" seed={7} />
    <CaeF t={t} a={T_AV2} x={10} y0={-1300} y1={ALTO_PILA - 8} n={45} ancho={170} dur={0.35} color="#C9AE7C" tam={30} forma="grano" seed={9} />
  </g>
);
const Contenido: React.FC<{ t: number; mueve?: number }> = ({ t, mueve = 0 }) => (
  <g><RodajasLic t={t} mueve={mueve} /><SesamoLic t={t} /><AvenaLic t={t} /></g>
);

// s02 · ingredientes de pie y, en «ajonjolí», el bol con agua: caen dos cucharadas
const S02: React.FC<{ t: number }> = ({ t }) => {
  const p = (a: number) => pop(t, a, 0.35);
  const sale = io(k(t, T_BOL, T_BOL + 0.4)) * -1300;
  const bol = io(k(t, T_BOL + 0.05, T_BOL + 0.45));
  return (
    <Frente t={t} id="s02" base={1.05} z={0.05} encima={<>
      <Chip t={t} at={T_CHIP_LECHE} texto="LECHE VEGETAL" hasta={T_BOL} />
      <Chip t={t} at={T_CDAS} texto="2 CDAS DE AJONJOLÍ" />
    </>}>
      <Pop x={150} p={p(T_ING[0])} dx={sale}><FrascoSesamo x={150} s={1.05} /></Pop>
      <Pop x={420} p={p(T_ING[1])} dx={sale}><RacimoPlatano x={420} s={0.95} /></Pop>
      <Pop x={720} p={p(T_ING[2])} dx={sale}>
        <Cuenco x={720} ancho={300} lleno={AVENA} alto={56} color={F.ceramica} colorOsc={F.ceramicaOsc}>
          {Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={-100 + (i % 7) * 33} cy={-150 - 20 * Math.floor(i / 7) - (i % 3) * 6} rx={10} ry={5} fill="#BFA676" />)}
        </Cuenco>
      </Pop>
      <Pop x={950} p={p(T_ING[3])} dx={sale}><Carton x={950} s={1} /></Pop>
      {bol > 0 && (
        <g transform={`translate(${lerp(1300, 0, bol)} 0)`}>
          <defs><clipPath id="sobreBol2"><rect x={0} y={-2000} width={1080} height={2000 + TOPE - BOL_H} /></clipPath></defs>
          <BolVidrio x={540} ancho={BOL_ANCHO} nivel={0.72} id="bol2"><SesamoBol t={t} /></BolVidrio>
          <g clipPath="url(#sobreBol2)" transform={`translate(540 ${TOPE})`}><SesamoBol t={t} /></g>
        </g>
      )}
      <Cucharita t={t} at={T_CDA1} x={600} y={TOPE - 470} color={SESAMO} />
      <Cucharita t={t} at={T_CDA2} x={480} y={TOPE - 470} color={SESAMO} desde="izq" />
    </Frente>
  );
};

// s03 · plano de transición: el reloj avanza una hora mientras el ajonjolí se remoja
const S03: React.FC<{ t: number }> = ({ t }) => {
  const u = io(k(t, esc("s03").s + 0.1, esc("s03").e));
  const reloj = pop(t, esc("s03").s - 0.05, 0.35);
  return (
    <Frente t={t} id="s03" base={1} z={0.08} encima={<Chip t={t} at={V("s03a").s} texto="1 HORA" barra={k(t, V("s03a").s, esc("s03").e)} />}>
      <g transform={`translate(540 430) scale(${reloj})`}>
        <circle r={160} fill={F.crema} stroke={F.chipBorde} strokeWidth={14} />
        <circle r={160} fill="none" stroke="#000" strokeWidth={4} opacity={0.2} />
        {Array.from({ length: 12 }, (_, i) => (
          <line key={i} x1={0} x2={0} y1={-128} y2={i % 3 === 0 ? -100 : -114} stroke="#3A2E26" strokeWidth={i % 3 === 0 ? 9 : 5} transform={`rotate(${i * 30})`} strokeLinecap="round" />
        ))}
        <path d={`M0 0 L0 -120 A120 120 0 ${u > 0.5 ? 1 : 0} 1 ${120 * Math.sin(u * 2 * Math.PI)} ${-120 * Math.cos(u * 2 * Math.PI)} Z`} fill={C.verde} opacity={u > 0.001 ? 0.25 : 0} />
        <line x1={0} y1={0} x2={0} y2={-70} stroke="#3A2E26" strokeWidth={12} strokeLinecap="round" transform={`rotate(${240 + 30 * u})`} />
        <line x1={0} y1={0} x2={0} y2={-112} stroke="#3A2E26" strokeWidth={8} strokeLinecap="round" transform={`rotate(${360 * u})`} />
        <circle r={12} fill="#3A2E26" />
      </g>
      <BolVidrio x={540} ancho={BOL_ANCHO} nivel={0.72} id="bol3"><SesamoBol t={t} hincha={1 + 0.25 * u} /></BolVidrio>
      {[0, 1, 2, 3].map((i) => {
        const b = ((t * 0.9 + i * 0.27) % 1 + 1) % 1;
        return <circle key={i} cx={540 - 120 + i * 80} cy={TOPE - 30 - b * (BOL_H * 0.66)} r={6 + 4 * b} fill="none" stroke="#fff" strokeWidth={3} opacity={0.6 * (1 - b)} />;
      })}
    </Frente>
  );
};

// s04 · en la licuadora: caen las rodajas de plátano y después el ajonjolí remojado con la cucharita
const S04: React.FC<{ t: number }> = ({ t }) => {
  const lic = pop(t, T_LIC - 0.25, 0.4);
  return (
    <Frente t={t} id="s04" cx={560} base={1.25} z={0.08} encima={<>
      <Chip t={t} at={T_PLAT} texto="1 PLÁTANO" hasta={T_SES} />
      <Chip t={t} at={T_SES + 0.15} texto="AJONJOLÍ REMOJADO" />
    </>}>
      <g transform={`translate(580 ${TOPE}) scale(${lic}) translate(-580 ${-TOPE})`}>
        <Licuadora t={t} x={580} nivel={0} color={F.agua} id="lic4">
          <RodajasLic t={t} /><SesamoLic t={t} />
        </Licuadora>
        <g transform={`translate(580 ${TOPE})`}><RodajasLic t={t} fuera /></g>
      </g>
      <Cucharita t={t} at={T_SES} x={650} y={TOPE - 600} color={SESAMO} />
      <g transform={`translate(260 ${TOPE}) scale(0.55) translate(-260 ${-TOPE})`}>
        <BolVidrio x={260} ancho={BOL_ANCHO} nivel={0.6} id="bol4">
          <CaeF t={t} a={-10} x={0} y0={-460} y1={-26} n={60} ancho={300} dur={0.45} color={SESAMO} tam={30} forma="grano" seed={5} />
        </BolVidrio>
      </g>
    </Frente>
  );
};

// s05 · dos cucharadas de avena y un vaso de leche vegetal: el nivel sube
const S05: React.FC<{ t: number }> = ({ t }) => {
  const vaso = io(k(t, T_LECHE - 0.35, T_LECHE)) * (1 - io(k(t, T_LECHE + 1.1, T_LECHE + 1.4)));
  const nivel = 0.62 * outC(k(t, T_LECHE + 0.15, T_LECHE + 1.0));
  return (
    <Frente t={t} id="s05" cx={620} base={1.3} z={0.06} encima={<>
      <Chip t={t} at={T_DOS} texto="2 CDAS DE AVENA" hasta={T_VASO - 0.1} />
      <Chip t={t} at={T_VASO} texto="1 VASO DE LECHE" />
    </>}>
      <defs><clipPath id="sobreBoca5"><rect x={0} y={-3000} width={1200} height={3000 + TOPE + LIC_BOCA} /></clipPath></defs>
      <Licuadora t={t} x={580} nivel={nivel} color={LECHE} id="lic5"><Contenido t={t} mueve={nivel} /></Licuadora>
      <g clipPath="url(#sobreBoca5)" transform={`translate(580 ${TOPE})`}><AvenaLic t={t} /></g>
      {vaso > 0 && <Jarra x={lerp(1220, 840, vaso)} y={340} giro={105 * vaso} nivel={1 - k(t, T_LECHE + 0.15, T_LECHE + 1.0)} color={LECHE} ancho={130} alto={180} />}
      {vaso > 0.85 && <ChorroF x1={715} y1={310} x2={600} y2={TOPE - 200} u={k(t, T_LECHE + 0.1, T_LECHE + 1.1)} color={LECHE} ancho={26} />}
    </Frente>
  );
};

// s06 · se tapa, licúa (todo se vuelve crema de plátano) y se sirve en el vaso alto: listo
const S06: React.FC<{ t: number }> = ({ t }) => {
  const licua = k(t, T_LICUA, T_LICUA + 0.1) * (1 - k(t, T_SIRVE + 0.1, T_SIRVE + 0.25));
  const mix = io(k(t, T_LICUA, T_LICUA + 0.55));
  const sirve = outC(k(t, T_SIRVE - 0.05, T_SIRVE + 0.4));
  const vaso = pop(t, T_SIRVE - 0.3, 0.3);
  return (
    <Frente t={t} id="s06" cx={620} base={1.05} z={0.06} encima={
      <Chip t={t} at={T_LICUA} texto="LICÚA 1 MIN" y={230} barra={k(t, T_LICUA, T_SIRVE + 0.1)} />
    }>
      <Licuadora t={t} x={450} nivel={lerp(0.62, 0.66, mix) - 0.22 * sirve} color={mezcla(LECHE, BATIDO, mix)} licua={licua} tapa={io(k(t, T_TAPA, T_TAPA + 0.2))} id="lic6">
        {mix < 1 && <g opacity={1 - mix}><Contenido t={t} mueve={0.6 + 2 * licua} /></g>}
      </Licuadora>
      {vaso > 0 && (
        <g transform={`translate(840 ${TOPE}) scale(${vaso}) translate(-840 ${-TOPE})`}>
          <VasoAlto x={840} alto={400} nivel={0.9 * sirve} color={BATIDO} pajita={sirve > 0.6} id="va6" />
        </g>
      )}
      <ChorroF x1={840} y1={TOPE - 640} x2={840} y2={TOPE - 60} u={k(t, T_SIRVE - 0.1, T_SIRVE + 0.45)} color={BATIDO} ancho={24} />
      <Listo t={t} at={T_LISTO} x={840} y={TOPE - 220} />
    </Frente>
  );
};
void FONT_SANS; void clamp;

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...T_ING.map((a) => ({ s: "pop" as Sfx, t: a + 0.05, v: 0.6 })),
  { s: "whoosh", t: T_BOL, v: 0.5 }, { s: "plato", t: T_BOL + 0.4, v: 0.4 }, { s: "pop", t: T_CDAS, v: 0.6 },
  { s: "rallar", t: T_CDA1, v: 0.4 }, { s: "rallar", t: T_CDA2, v: 0.4 },
  { s: "tic", t: V("s03a").s, v: 0.6 }, { s: "tic", t: T_HORA, v: 0.5 },
  { s: "plato", t: T_LIC, v: 0.4 }, { s: "pop", t: T_PLAT, v: 0.6 }, { s: "pop", t: T_PLAT + 0.45, v: 0.4 },
  { s: "rallar", t: T_SES, v: 0.4 }, { s: "pop", t: T_SES + 0.15, v: 0.5 },
  { s: "pop", t: T_DOS, v: 0.6 }, { s: "rallar", t: T_AV1, v: 0.4 }, { s: "rallar", t: T_AV2, v: 0.4 },
  { s: "pop", t: T_VASO, v: 0.6 }, { s: "chorrito", t: T_LECHE + 0.15, v: 0.9 },
  { s: "click", t: T_TAPA + 0.15, v: 0.8 }, { s: "molinillo", t: T_LICUA, v: 1 },
  { s: "chorrito", t: T_SIRVE, v: 0.7 }, { s: "ding", t: T_LISTO, v: 0.6 },
];
