// Çılbır (huevos escalfados sobre yogur con ajo y aceite rojo), estilo «FRENTE»: cocina vista de frente, recipientes de
// pie en la encimera, un plano por paso, acumulación y Chip de cantidad en su palabra. Gancho, beneficios y cierre los pone el motor.
import React from "react";
import {
  Frente, Chip, BolVidrio, Hornilla, OllaF, SartenF, PlatoF, ChorroF, CaeF, Cucharita, Listo, Apoyo, Vapor, F, TOPE, mezcla,
  V, esc, en, k, io, outC, lerp, pop, vaiven, clamp, palabras,
} from "../../kit";
import type { Sfx } from "../../Video";

const YOGUR = "#F7F4EC", YOGUR_AJO = "#EFE9D8", AJO = "#F4EEE3", ACEITE = "#D9B23A", ROJO = "#C8321E", PIMENTON = "#B8321F";
const CLARA_CRUDA = "#DCE4E6", CLARA = "#FFFFFF", YEMA = "#F2B33A";

// inicio de la palabra i de una línea (si no hay tiempos por palabra, la fracción u de la línea)
const P = (id: string, i: number, u: number) => palabras(id)[i]?.[0] ?? en(id, u);

// ---------- momentos (todo sale de la voz) ----------
const T_ING = [esc("s02").s - 0.3, esc("s02").s - 0.08, esc("s02").s + 0.14];
const T_SALE = P("s02a", 3, 0.4) - 0.15;
const T_ING2 = [T_SALE + 0.15, T_SALE + 0.4, T_SALE + 0.65];
const T_CHIP_ING = T_ING2[2] + 0.1, T_ROJO = P("s02a", 8, 0.9);
const T_YOG = esc("s03").s - 0.25, T_AJO = P("s03a", 4, 0.45), T_SAL = P("s03a", 7, 0.85), T_REMUEVE = T_SAL + 0.12;
const T_VIERTE = esc("s04").s - 0.1, T_EXTIENDE = P("s04a", 3, 0.35) - 0.1, T_FRIO = P("s04a", 5, 0.7);
const T_PANEO = V("s04b").s - 0.1, T_ERROR = P("s04b", 6, 0.85);
const T_HUEVO1 = P("s05a", 1, 0.2), T_HUEVO2 = P("s05a", 2, 0.35), T_HIRV = P("s05a", 5, 0.75);
const T_TRES = P("s05b", 1, 0.1), T_YEMA = P("s05b", 4, 0.6);
const T_PON1 = esc("s06").s - 0.2, T_PON2 = P("s06a", 2, 0.4), T_CHIP_H = P("s06a", 1, 0.2);
const T_ACEITE = P("s07a", 1, 0.3), T_PIM = P("s07a", 3, 0.75), T_CORTE = V("s07b").s - 0.15;
const T_RIEGA = P("s07b", 0, 0.05) + 0.1, T_LISTO = P("s07b", 4, 0.85);

// ---------- piezas de perfil (base en y=0, arriba negativo) ----------
const Huevo: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 52, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M0 ${-r * 1.32} C${r * 0.95} ${-r * 1.32} ${r} ${r * 0.2} 0 ${r * 0.2} C${-r} ${r * 0.2} ${-r * 0.95} ${-r * 1.32} 0 ${-r * 1.32}Z`} fill="#F1DFC4" stroke="#DCC3A0" strokeWidth={3} />
    <ellipse cx={-r * 0.3} cy={-r * 0.75} rx={r * 0.2} ry={r * 0.32} fill="#fff" opacity={0.5} />
  </g>
);
const Huevos: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <Apoyo x={0} y={0} ancho={220} />
    <Huevo x={0} y={-56} r={56} />
    <Huevo x={-62} y={-26} r={54} rot={-8} />
    <Huevo x={64} y={-24} r={54} rot={7} />
    <path d="M-110 -22 Q0 0 110 -22 L84 0 L-84 0Z" fill={F.ceramica} />
    <rect x={-114} y={-28} width={228} height={12} rx={6} fill="#fff" />
  </g>
);
/** tarro de yogur abierto; `giro` lo inclina para verter hacia la izquierda */
const Tarro: React.FC<{ x: number; y?: number; s?: number; giro?: number }> = ({ x, y = TOPE, s = 1, giro = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${-giro}) scale(${s})`}>
    {giro === 0 && <Apoyo x={0} y={0} ancho={150} />}
    <path d="M-86 -230 L86 -230 L68 0 L-68 0Z" fill="#FBFAF6" stroke="#DED8CB" strokeWidth={3} />
    <rect x={-80} y={-160} width={160} height={66} fill="#8FB8DE" />
    <rect x={-80} y={-160} width={160} height={10} fill="#6E9CC8" />
    <ellipse cx={0} cy={-230} rx={86} ry={16} fill={YOGUR} stroke="#DED8CB" strokeWidth={3} />
    <path d="M-60 -60 L-56 -200" stroke="#fff" strokeWidth={10} opacity={0.6} strokeLinecap="round" />
  </g>
);
/** cabeza de ajo de pie */
const CabezaAjo: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <Apoyo x={0} y={0} ancho={130} />
    <path d="M-70 -50 C-80 -110 -20 -130 0 -150 C20 -130 80 -110 70 -50 C64 -10 30 0 0 0 C-30 0 -64 -10 -70 -50Z" fill={AJO} stroke="#D6CAB4" strokeWidth={4} />
    {[-36, 0, 36].map((d) => <path key={d} d={`M${d * 0.4} -146 Q${d} -80 ${d * 0.8} -6`} stroke="#DCD0BC" strokeWidth={4} fill="none" />)}
    <path d="M-6 -150 L0 -178 L6 -150Z" fill="#CDBF9F" />
  </g>
);
/** diente de ajo pelado */
const Diente: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-30 14 C-34 -10 -6 -34 0 -44 C6 -34 34 -10 30 14 Q0 22 -30 14Z" fill={AJO} stroke="#D6CAB4" strokeWidth={3} />
    <path d="M-8 12 Q-6 -16 0 -40" stroke="#E0D5C2" strokeWidth={3} fill="none" />
  </g>
);
/** frasco de pimentón (polvo rojo) */
const FrascoPim: React.FC<{ x: number; s?: number; brillo?: number }> = ({ x, s = 1, brillo = 0 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    {brillo > 0 && <circle cx={0} cy={-110} r={130 + 20 * brillo} fill={ROJO} opacity={0.28 * brillo} />}
    <Apoyo x={0} y={0} ancho={150} />
    <rect x={-70} y={-180} width={140} height={180} rx={18} fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={4} />
    <rect x={-62} y={-140} width={124} height={132} rx={12} fill={PIMENTON} />
    <path d="M-62 -140 Q-30 -152 0 -140 T62 -140" fill={PIMENTON} />
    <rect x={-76} y={-214} width={152} height={40} rx={10} fill="#7A2418" />
    <rect x={-76} y={-214} width={152} height={10} rx={5} fill="#9A3324" />
    <path d="M-50 -120 L-50 -30" stroke="#fff" strokeWidth={8} opacity={0.3} strokeLinecap="round" />
  </g>
);
/** salero de vidrio con tapa de metal */
const Salero: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <Apoyo x={0} y={0} ancho={130} />
    <path d="M-56 0 L56 0 L62 -180 L-62 -180Z" fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={4} />
    <path d="M-50 -6 L50 -6 L54 -120 L-54 -120Z" fill="#FFFFFF" opacity={0.92} />
    <path d="M-64 -178 Q-64 -236 0 -236 Q64 -236 64 -178Z" fill={F.acero} />
    <rect x={-68} y={-186} width={136} height={14} rx={7} fill={F.aceroOsc} />
    {[-24, 0, 24].map((d) => <circle key={d} cx={d} cy={-214} r={5} fill={F.aceroOsc} />)}
    <path d="M-40 -150 L-38 -30" stroke="#fff" strokeWidth={8} opacity={0.35} strokeLinecap="round" />
  </g>
);
/** botella de aceite de oliva; `giro` grados (vierte hacia la izquierda) */
const Botella: React.FC<{ x: number; y?: number; giro?: number; s?: number }> = ({ x, y = TOPE, giro = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${-giro}) scale(${s})`}>
    {giro === 0 && <Apoyo x={0} y={0} ancho={110} />}
    <path d="M-44 0 L44 0 L44 -150 Q44 -190 16 -210 L16 -250 L-16 -250 L-16 -210 Q-44 -190 -44 -150Z" fill="rgba(200,190,90,0.35)" stroke={F.vidrioBorde} strokeWidth={4} />
    <path d="M-38 -6 L38 -6 L38 -150 Q38 -180 14 -196 L-14 -196 Q-38 -180 -38 -150Z" fill={ACEITE} opacity={0.85} />
    <rect x={-30} y={-120} width={60} height={56} rx={8} fill={F.crema} />
    <ellipse cx={0} cy={-92} rx={14} ry={20} fill="#6E8B3D" />
    <rect x={-19} y={-270} width={38} height={24} rx={6} fill="#2E2E33" />
    <path d="M-30 -140 L-30 -30" stroke="#fff" strokeWidth={7} opacity={0.35} strokeLinecap="round" />
  </g>
);
/** huevo escalfado visto de lado; `cuaja` 0..1 (la clara pasa de translúcida a blanca) */
const Escalfado: React.FC<{ x: number; y: number; s?: number; cuaja?: number; rot?: number }> = ({ x, y, s = 1, cuaja = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-66 0 C-80 -22 -58 -40 -36 -44 C-28 -62 30 -64 40 -44 C66 -40 82 -18 64 0 Q0 12 -66 0Z" fill={mezcla(CLARA_CRUDA, CLARA, cuaja)} opacity={0.75 + 0.25 * cuaja} />
    <ellipse cx={4} cy={-30} rx={28} ry={20} fill={YEMA} opacity={0.85 - 0.3 * cuaja} />
    <ellipse cx={-22} cy={-36} rx={14} ry={6} fill="#fff" opacity={0.7} />
  </g>
);
/** cuchara de servir; (x, y) = centro del cazo */
const Cuchara: React.FC<{ x: number; y: number; rot?: number; color?: string }> = ({ x, y, rot = 0, color }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={30} y={-9} width={300} height={18} rx={9} fill="#C9CED5" />
    <ellipse cx={0} cy={0} rx={56} ry={26} fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={3} />
    {color && <ellipse cx={0} cy={-4} rx={42} ry={14} fill={color} />}
  </g>
);
/** espumadera (cazo con agujeros); (x, y) = centro del cazo */
const Espumadera: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={60} y={-12} width={320} height={18} rx={9} fill="#C9CED5" transform="rotate(-28 60 0)" />
    <path d="M-80 -6 Q0 30 80 -6 Z" fill={F.acero} />
    <ellipse cx={0} cy={-6} rx={80} ry={12} fill={F.aceroLuz} />
    {[-48, -16, 16, 48].map((d) => <circle key={d} cx={d} cy={6} r={4} fill={F.aceroOsc} />)}
  </g>
);
/** rallador plano */
const Rallador: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-50} y={-180} width={100} height={260} rx={14} fill={F.acero} stroke={F.aceroOsc} strokeWidth={4} />
    {Array.from({ length: 24 }, (_, i) => <rect key={i} x={-34 + (i % 4) * 20} y={-160 + Math.floor(i / 4) * 38} width={10} height={18} rx={4} fill={F.aceroOsc} />)}
    <rect x={-22} y={80} width={44} height={60} rx={12} fill="#3B2A20" />
  </g>
);
/** copo de nieve (frío) */
const Copo: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`} stroke="#CFE8FF" strokeWidth={12} strokeLinecap="round" fill="none">
    {[0, 60, 120].map((a) => <g key={a} transform={`rotate(${a})`}><line x1={0} y1={-70} x2={0} y2={70} /><path d="M-20 -54 L0 -36 L20 -54 M-20 54 L0 36 L20 54" /></g>)}
  </g>
);
/** llama (caliente) */
const Llama: React.FC<{ t: number; x: number; y: number; s: number }> = ({ t, x, y, s }) => s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.05 * vaiven(t, 4))})`}>
    <path d="M0 -90 C40 -50 60 -10 50 30 C40 70 -40 70 -50 30 C-60 -10 -30 -30 0 -90Z" fill="#F0672C" />
    <path d="M0 -30 C20 -10 30 10 24 34 C16 54 -16 54 -24 34 C-30 14 -14 0 0 -30Z" fill="#FFC14A" />
  </g>
);

// ---------- el plato (acumulación: yogur, huevos y aceite rojo) ----------
const EN_PLATO = [{ x: -86, rot: -4 }, { x: 84, rot: 5 }];
const Plato: React.FC<{ t: number; x?: number; ancho?: number; yogur: number; extiende: number; huevos: number[]; aceite: number; vapor?: number }> = ({ t, x = 540, ancho = 520, yogur, extiende, huevos, aceite, vapor = 0 }) => {
  const rx = lerp(lerp(20, 120, yogur), 196, extiende), ry = lerp(lerp(8, 42, yogur), 30, extiende);
  const sup = -28 - ry;
  return (
    <g>
      {vapor > 0 && <Vapor t={t} x={x} y={TOPE - 140} ancho={240} fuerza={vapor} seed={3} />}
      <PlatoF x={x} ancho={ancho}>
        {yogur > 0 && <ellipse cx={0} cy={-28} rx={rx} ry={ry} fill={YOGUR_AJO} />}
        {yogur > 0 && <path d={`M${-rx * 0.6} ${sup + 10} Q${-rx * 0.2} ${sup + 2} ${rx * 0.2} ${sup + 8}`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.8} strokeLinecap="round" />}
        {aceite > 0 && [
          `M-170 ${sup + 16} Q-120 ${sup + 4} -70 ${sup + 14}`, `M70 ${sup + 12} Q120 ${sup + 2} 172 ${sup + 16}`, `M-40 ${sup + 22} Q0 ${sup + 14} 40 ${sup + 22}`,
        ].map((d, i) => <path key={i} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - clamp(aceite * 1.6 - i * 0.25)} stroke={ROJO} strokeWidth={11} fill="none" strokeLinecap="round" opacity={0.9} />)}
        {EN_PLATO.map((h, i) => huevos[i] > 0 && (
          <g key={i}>
            <Escalfado x={h.x} y={sup + 18} s={1.05} rot={h.rot} />
            {aceite > 0 && (
              <g opacity={clamp(aceite * 2 - i * 0.4)}>
                <path d={`M${h.x - 40} ${sup - 28} Q${h.x} ${sup - 50} ${h.x + 44} ${sup - 26}`} stroke={ROJO} strokeWidth={12} fill="none" strokeLinecap="round" />
                <ellipse cx={h.x + 10} cy={sup - 44} rx={12} ry={6} fill={ROJO} />
              </g>
            )}
          </g>
        ))}
      </PlatoF>
    </g>
  );
};

// ---------- s02 · ingredientes de pie, en dos tandas ----------
const XS = [255, 540, 825];
const S02: React.FC<{ t: number }> = ({ t }) => {
  const pie = (key: string, x: number, a: number, dx: number, nodo: React.ReactNode) => {
    const s = pop(t, a, 0.3);
    return s > 0 ? <g key={key} transform={`translate(${dx} 0) translate(${x} ${TOPE}) scale(${s}) translate(${-x} ${-TOPE})`}>{nodo}</g> : null;
  };
  const sale = -1200 * io(k(t, T_SALE, T_SALE + 0.35));
  const entra = 0;
  return (
    <Frente t={t} id="s02" base={1.15} z={0.05} luz={{ x: 540, y: 820 }} encima={<Chip t={t} at={T_CHIP_ING} texto="PIMENTÓN" />}>
      {sale > -1150 && <g>
        {pie("h", XS[0], T_ING[0], sale, <Huevos x={XS[0]} s={1.2} />)}
        {pie("y", XS[1], T_ING[1], sale, <Tarro x={XS[1]} s={1.1} />)}
        {pie("a", XS[2], T_ING[2], sale, <CabezaAjo x={XS[2]} s={1.5} />)}
      </g>}
      {pie("s", XS[0], T_ING2[0], entra, <Salero x={XS[0]} s={1.15} />)}
      {pie("o", XS[1], T_ING2[1], entra, <Botella x={XS[1]} s={1.05} />)}
      {pie("p", XS[2], T_ING2[2], entra, <FrascoPim x={XS[2]} s={1.2} brillo={io(k(t, T_ROJO - 0.15, T_ROJO + 0.25))} />)}
    </Frente>
  );
};

// ---------- s03 · bol de vidrio: yogur, ajo rallado y sal; la cuchara remueve ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const nivel = 0.72 * outC(k(t, T_YOG, T_YOG + 0.9));
  const tarro = io(k(t, T_YOG - 0.4, T_YOG)) * (1 - io(k(t, T_YOG + 1.0, T_YOG + 1.3)));
  const ralla = io(k(t, T_AJO - 0.35, T_AJO)) * (1 - io(k(t, T_AJO + 0.75, T_AJO + 1.0)));
  const mezclado = io(k(t, T_REMUEVE, T_REMUEVE + 0.5));
  const cuchara = io(k(t, T_REMUEVE - 0.15, T_REMUEVE + 0.05));
  const sube = ralla > 0.9 ? 60 * Math.abs(vaiven(t, 3)) : 0;
  return (
    <Frente t={t} id="s03" base={1.45} z={0.06} encima={<Chip t={t} at={T_AJO + 0.05} texto="1 DIENTE DE AJO" />}>
      <BolVidrio x={540} nivel={0} id="bolyog">
        {nivel > 0 && <rect x={-200} y={-190 * nivel} width={400} height={200} fill={mezcla(YOGUR, YOGUR_AJO, mezclado)} />}
        {nivel > 0 && <ellipse cx={0} cy={-190 * nivel} rx={170} ry={14} fill="#fff" opacity={0.6} />}
      </BolVidrio>
      {/* lo que cae se queda en el yogur; al remover se funde */}
      <g opacity={1 - 0.7 * mezclado}>
        <CaeF t={t} a={T_AJO + 0.05} x={590} y0={TOPE - 300} y1={TOPE - 100} n={26} ancho={150} dur={0.7} color="#EADFC8" tam={20} forma="grano" seed={5} />
        <CaeF t={t} a={T_SAL} x={520} y0={TOPE - 700} y1={TOPE - 104} n={30} ancho={120} dur={0.35} color="#FFFFFF" tam={14} forma="grano" seed={8} />
      </g>
      {tarro > 0 && <Tarro x={lerp(980, 720, tarro)} y={lerp(640, 600, tarro)} s={0.75} giro={110 * tarro} />}
      <ChorroF x1={600} y1={650} x2={560} y2={TOPE - 110} u={k(t, T_YOG, T_YOG + 1.1)} color={YOGUR} ancho={40} />
      {ralla > 0 && (
        <g transform={`translate(${lerp(1000, 0, ralla)} 0)`}>
          <Rallador x={640} y={700} rot={18} />
          <Diente x={600} y={640 + sube} s={1.2} rot={-70} />
        </g>
      )}
      {cuchara > 0 && <Cuchara x={540 + 90 * vaiven(t, 1.6) * cuchara} y={lerp(560, TOPE - 120, cuchara)} rot={-60} />}
    </Frente>
  );
};

// ---------- s04 · el yogur se extiende en el plato (frío); luego la cámara descubre la olla hirviendo ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const yog = outC(k(t, T_VIERTE + 0.15, T_EXTIENDE));
  const ext = io(k(t, T_EXTIENDE, T_EXTIENDE + 0.7));
  const bol = io(k(t, T_VIERTE - 0.4, T_VIERTE)) * (1 - io(k(t, T_EXTIENDE - 0.1, T_EXTIENDE + 0.2)));
  const cuch = io(k(t, T_EXTIENDE - 0.15, T_EXTIENDE + 0.1)) * (1 - io(k(t, T_EXTIENDE + 0.75, T_EXTIENDE + 1.0)));
  const pan = io(k(t, T_PANEO, T_PANEO + 0.7));
  return (
    <Frente t={t} id="s04" cx={lerp(540, 800, pan)} base={lerp(1.7, 1.0, pan)} z={0.04} encima={<>
      <Chip t={t} at={T_FRIO} texto="YOGUR FRÍO" hasta={T_PANEO + 0.1} />
      <Chip t={t} at={T_ERROR} texto="¿FRÍO + CALIENTE?" />
    </>}>
      <Plato t={t} yogur={yog} extiende={ext} huevos={[0, 0]} aceite={0} />
      <Copo x={540} y={TOPE - 250} s={0.8 * pop(t, T_FRIO, 0.35)} />
      {bol > 0 && (
        <g transform={`translate(${lerp(140, 360, bol)} ${lerp(720, 760, bol)}) rotate(${100 * bol}) scale(0.5)`}>
          <BolVidrio x={0} y={0} nivel={0.7 * (1 - yog)} color={YOGUR_AJO} id="bolyog2" />
        </g>
      )}
      <ChorroF x1={440} y1={790} x2={530} y2={TOPE - 50} u={k(t, T_VIERTE, T_EXTIENDE - 0.05)} color={YOGUR_AJO} ancho={34} />
      {cuch > 0 && <Cuchara x={540 + 110 * Math.sin((t - T_EXTIENDE) * 9)} y={TOPE - 90} rot={-25} />}
      {/* a la derecha, fuera del primer plano: la olla ya hierve */}
      <Hornilla t={t} x={1110} ancho={320} />
      <OllaF t={t} x={1110} ancho={380} nivel={0.65} hierve={1} acero id="olla4" />
      <Vapor t={t} x={1110} y={TOPE - 290} ancho={200} fuerza={pan} seed={6} />
      <Llama t={t} x={1110} y={TOPE - 470} s={pop(t, T_ERROR, 0.35)} />
    </Frente>
  );
};

// ---------- s05 · olla con agua hirviendo: caen los dos huevos; tres minutos y la clara cuaja ----------
const OLLA_A = 440 * 0.62;
const CAIDA = [{ a: T_HUEVO1, x: -80, rot: -6 }, { a: T_HUEVO2, x: 80, rot: 6 }];
const S05: React.FC<{ t: number }> = ({ t }) => {
  const cuaja = io(k(t, T_TRES, T_YEMA));
  const y0 = TOPE - 30;
  return (
    <Frente t={t} id="s05" base={1.4} z={0.07} encima={<>
      <Chip t={t} at={T_HIRV} texto="AGUA HIRVIENDO" hasta={T_TRES - 0.1} />
      <Chip t={t} at={T_TRES} texto="3 MIN" y={230} barra={k(t, T_TRES, esc("s05").e)} />
    </>}>
      <Hornilla t={t} x={540} />
      <OllaF t={t} x={540} ancho={440} nivel={0.7} hierve={1} acero id="olla5">
        {CAIDA.map((h, i) => {
          const u = outC(k(t, h.a, h.a + 0.5));
          const yy = lerp(-900, -112, u) + (u >= 1 ? 6 * Math.sin(t * 3 + i) : 0);
          return u > 0 && yy > -OLLA_A + 26 ? <Escalfado key={i} x={h.x} y={yy} s={1} rot={h.rot + (1 - u) * 30} cuaja={cuaja} /> : null;
        })}
      </OllaF>
      {/* por el aire, antes de entrar */}
      {CAIDA.map((h, i) => {
        const u = outC(k(t, h.a, h.a + 0.5)), yy = lerp(-900, -112, u);
        return u > 0 && yy <= -OLLA_A + 26 ? <Escalfado key={`a${i}`} x={540 + h.x} y={y0 + yy} s={1} rot={h.rot + (1 - u) * 30} cuaja={0} /> : null;
      })}
      <Vapor t={t} x={540} y={y0 - OLLA_A - 10} ancho={260} fuerza={1} seed={2} />
      {t >= T_YEMA && t < T_YEMA + 0.7 && <circle cx={460} cy={y0 - 140} r={lerp(30, 90, k(t, T_YEMA, T_YEMA + 0.7))} fill="none" stroke={YEMA} strokeWidth={8 * (1 - k(t, T_YEMA, T_YEMA + 0.7))} />}
    </Frente>
  );
};

// ---------- s06 · la espumadera baja los huevos sobre el yogur frío ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const baja = [T_PON1, T_PON2];
  return (
    <Frente t={t} id="s06" base={1.7} z={0.05} encima={<Chip t={t} at={T_CHIP_H} texto="2 HUEVOS" />}>
      <Plato t={t} yogur={1} extiende={1} huevos={baja.map((a) => (k(t, a, a + 0.45) >= 1 ? 1 : 0))} aceite={0} vapor={k(t, T_PON1 + 0.4, T_PON1 + 0.9)} />
      {baja.map((a, i) => {
        const u = io(k(t, a, a + 0.45)), va = io(k(t, a + 0.45, a + 0.8));
        if (u <= 0 || va >= 1) return null;
        const x = 540 + EN_PLATO[i].x, yh = lerp(TOPE - 700, TOPE - 40, u);
        return (
          <g key={i} transform={`translate(${300 * va} ${-500 * va})`}>
            {u < 1 && <Escalfado x={x} y={yh - 4} s={1.05} rot={EN_PLATO[i].rot} />}
            <Espumadera x={x} y={yh + 4} />
          </g>
        );
      })}
    </Frente>
  );
};

// ---------- s07 · sartén: aceite y pimentón (se pone rojo); corte al plato: se riega por encima y listo ----------
const S07: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_CORTE) {
    const capa = outC(k(t, T_ACEITE + 0.1, T_ACEITE + 0.7));
    const bot = io(k(t, T_ACEITE - 0.4, T_ACEITE)) * (1 - io(k(t, T_ACEITE + 0.75, T_ACEITE + 1.05)));
    const rojo = io(k(t, T_PIM + 0.15, T_PIM + 0.8));
    return (
      <Frente t={t} id="s07" base={1.4} z={0.06} encima={<Chip t={t} at={T_PIM} texto="1 CDTA DE PIMENTÓN" />}>
        <Hornilla t={t} x={540} />
        <SartenF t={t} x={540} color={mezcla(ACEITE, ROJO, rojo)} capa={capa} chisporrotea={k(t, T_ACEITE + 0.4, T_ACEITE + 0.8)} />
        <CaeF t={t} a={T_PIM + 0.05} x={540} y0={640} y1={TOPE - 86} n={40} ancho={160} dur={0.45} color={PIMENTON} tam={14} forma="grano" seed={11} quedan={false} />
        {bot > 0 && <Botella x={lerp(1000, 740, bot)} y={lerp(560, 640, bot)} giro={110 * bot} s={0.8} />}
        <ChorroF x1={600} y1={640} x2={560} y2={TOPE - 90} u={k(t, T_ACEITE, T_ACEITE + 0.85)} color={ACEITE} ancho={16} />
        <Cucharita t={t} at={T_PIM} x={560} y={600} color={PIMENTON} />
      </Frente>
    );
  }
  const sar = io(k(t, T_CORTE, T_RIEGA)) * (1 - io(k(t, T_LISTO - 0.2, T_LISTO + 0.15)));
  const riega = k(t, T_RIEGA + 0.1, T_LISTO - 0.2);
  const giro = -38 * io(k(t, T_RIEGA - 0.1, T_RIEGA + 0.2));
  return (
    <Frente t={t} id="s07" base={1.7} z={0.05} encima={null}>
      <Plato t={t} yogur={1} extiende={1} huevos={[1, 1]} aceite={riega} vapor={1} />
      {sar > 0 && (
        <g transform={`translate(${lerp(1200, 720, sar)} ${lerp(600, 760, sar)}) rotate(${giro}) scale(0.75)`}>
          <ellipse cx={0} cy={-46} rx={118} ry={14} fill={ROJO} />
          <path d="M-130 -50 L130 -50 L100 0 L-100 0Z" fill={F.hierro} />
          <rect x={-136} y={-58} width={272} height={14} rx={7} fill={F.hierroLuz} />
          <rect x={130} y={-56} width={220} height={20} rx={10} fill="#1B1B1E" transform="rotate(-8 130 -50)" />
        </g>
      )}
      <ChorroF x1={619} y1={785} x2={540} y2={TOPE - 110} u={k(t, T_RIEGA, T_LISTO - 0.1)} color={ROJO} ancho={14} />
      <Listo t={t} at={T_LISTO} x={540} y={TOPE - 100} />
    </Frente>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...[...T_ING, ...T_ING2].map((a) => ({ s: "pop" as Sfx, t: Math.max(esc("s02").s, a + 0.05), v: 0.5 })).filter((x, i, arr) => i === arr.length - 1 || x.t !== arr[i + 1].t),
  { s: "whoosh", t: T_SALE, v: 0.4 }, { s: "pop", t: T_CHIP_ING, v: 0.5 },
  { s: "chorrito", t: T_YOG + 0.25, v: 0.7 }, { s: "rallar", t: T_AJO, v: 0.6 }, { s: "pop", t: T_AJO + 0.05, v: 0.5 },
  { s: "remover", t: T_REMUEVE, v: 0.7 },
  { s: "plato", t: esc("s04").s + 0.05, v: 0.5 }, { s: "chorrito", t: T_VIERTE + 0.1, v: 0.6 }, { s: "remover", t: T_EXTIENDE, v: 0.6 },
  { s: "pop", t: T_FRIO, v: 0.5 }, { s: "whoosh", t: T_PANEO, v: 0.4 }, { s: "hervor", t: T_PANEO + 0.2, v: 0.5 }, { s: "pop", t: T_ERROR, v: 0.6 },
  { s: "hervor", t: esc("s05").s, v: 0.7 }, { s: "chorrito", t: T_HUEVO1 + 0.4, v: 0.6 }, { s: "chorrito", t: T_HUEVO2 + 0.4, v: 0.6 },
  { s: "pop", t: T_HIRV, v: 0.5 }, { s: "tic", t: T_TRES, v: 0.6 },
  { s: "whoosh", t: T_PON1, v: 0.4 }, { s: "plato", t: T_PON1 + 0.45, v: 0.5 }, { s: "plato", t: T_PON2 + 0.45, v: 0.5 }, { s: "pop", t: T_CHIP_H, v: 0.5 },
  { s: "chorrito", t: T_ACEITE, v: 0.6 }, { s: "chisporroteo", t: T_ACEITE + 0.4, v: 0.8 }, { s: "pop", t: T_PIM, v: 0.5 },
  { s: "whoosh", t: T_CORTE, v: 0.4 }, { s: "chorrito", t: T_RIEGA, v: 0.7 }, { s: "ding", t: T_LISTO, v: 0.6 },
];
