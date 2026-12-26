// Infusión de cáscara de plátano con clavo y canela. Estilo FRENTE: una olla de barro sobre la hornilla.
// s02 ingredientes (la olla y las especias al lado; caen las cáscaras), s03 laurel + clavos + canela + agua, s04 hierve 10 min.
import React from "react";
import {
  Frente, Chip, BolVidrio, Jarra, ChorroF, Hornilla, OllaF, Listo, Apoyo, Vapor, F, TOPE, mezcla,
  V, esc, en, k, io, outC, lerp, pop, rnd, clamp, palabras,
} from "../../kit";
import type { Sfx } from "../../Video";

const PIEL = "#F2CF4A", PIEL_OSC = "#C9A22E", PUNTA = "#5B4026";
const LAUREL = "#5E7F3A", LAUREL_OSC = "#435E28", CLAVO = "#5A3420", CLAVO_LUZ = "#7A4A2E";
const CANELA = "#A8642F", CANELA_OSC = "#7E4520", INFUSION = "#A0622D";

// ---------- momentos (todo sale de la voz; si hay tiempos por palabra, se usan) ----------
const pal = (id: string, i: number, u: number) => palabras(id)[i]?.[0] ?? en(id, u);
const T_OLLA = pal("s02a", 2, 0.08), T_CASC = pal("s02a", 5, 0.4), T_PLAT = pal("s02a", 8, 0.65);
const T_HOJAS = pal("s03a", 1, 0.07), T_LAUREL = pal("s03a", 3, 0.22);
const T_PUN = pal("s03a", 5, 0.5), T_CLAVOS = pal("s03a", 7, 0.72);
const T_CAN = pal("s03b", 1, 0.08), T_CANELA = pal("s03b", 3, 0.28);
const T_SUF = pal("s03b", 5, 0.56), T_AGUA = pal("s03b", 6, 0.75);
const T_FUEGO = V("s04a").s, T_HERVIR = pal("s04a", 1, 0.15), T_DIEZ = pal("s04a", 3, 0.58);
const T_LISTO = Math.min(V("s04a").e, esc("s04").e - 0.75);

// ---------- olla: geometría (coordenadas de la olla: base en 0, arriba negativo) ----------
const OX = 540, OY = TOPE - 30, OW = 440, OA = OW * 0.62; // boca de la olla en y = -OA
const FONDO = -42, TECHO = -OA + 30;
const nivelAgua = (t: number) => 0.74 * io(k(t, T_SUF + 0.2, T_AGUA + 0.7));
const sup = (n: number) => -30 - (OA - 56) * n; // altura de la superficie del agua
const colorAgua = (t: number) => mezcla(F.agua, INFUSION, io(k(t, T_HERVIR + 0.2, esc("s04").e)));

// ---------- piezas de perfil ----------
const Cascara: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-46 -6 Q0 -26 46 -6 Q50 4 42 8 Q0 -8 -42 8 Q-50 4 -46 -6Z" fill={PIEL} stroke={PIEL_OSC} strokeWidth={3} />
    <path d="M-30 -6 Q0 -16 30 -6" stroke="#FFF1A8" strokeWidth={4} fill="none" opacity={0.7} strokeLinecap="round" />
    <ellipse cx={-45} cy={0} rx={6} ry={7} fill={PUNTA} />
    <circle cx={10} cy={-8} r={3} fill={PUNTA} opacity={0.6} />
  </g>
);
const Hoja: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-44 0 Q0 -26 44 0 Q0 26 -44 0Z" fill={LAUREL} />
    <path d="M-42 0 L40 0" stroke={LAUREL_OSC} strokeWidth={3} />
    {[-22, 0, 22].map((x) => <path key={x} d={`M${x} 0 l10 -9 M${x} 0 l10 9`} stroke={LAUREL_OSC} strokeWidth={2} />)}
  </g>
);
const Clavo: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-2 0 L2 0 L1.5 22 L-1.5 22Z" fill={CLAVO} stroke={CLAVO} strokeWidth={3} strokeLinejoin="round" />
    {[0, 90, 180, 270].map((a) => <circle key={a} cx={Math.cos((a * Math.PI) / 180) * 5} cy={-4 + Math.sin((a * Math.PI) / 180) * 4} r={4.5} fill={CLAVO_LUZ} />)}
    <circle cx={0} cy={-4} r={4} fill={CLAVO} />
  </g>
);
const Rama: React.FC<{ largo?: number }> = ({ largo = 150 }) => (
  <g>
    <rect x={-largo / 2} y={-13} width={largo} height={26} rx={12} fill={CANELA} />
    <path d={`M${-largo / 2 + 8} -4 L${largo / 2 - 8} -4`} stroke={CANELA_OSC} strokeWidth={3} />
    <path d={`M${-largo / 2 + 14} 6 L${largo / 2 - 20} 6`} stroke="#C98450" strokeWidth={3} opacity={0.7} />
    <ellipse cx={largo / 2 - 4} cy={0} rx={6} ry={12} fill={CANELA_OSC} />
    <path d={`M${largo / 2 - 4} -6 q4 6 0 10`} stroke="#E3A671" strokeWidth={2} fill="none" />
  </g>
);

// ---------- lo que va dentro (acumulación: posición fija de reposo, cae en su momento) ----------
type Pieza = { tipo: "cascara" | "hoja" | "clavo" | "canela"; a: number; dx: number; ry: number; rot: number; flota: number };
const PIEZAS: Pieza[] = (() => {
  const R = rnd(21), out: Pieza[] = [];
  for (let i = 0; i < 8; i++) out.push({ tipo: "cascara", a: T_CASC + i * 0.09, dx: -140 + i * 40 + (R() - 0.5) * 20, ry: FONDO - R() * 34, rot: (R() - 0.5) * 50, flota: 0.25 });
  for (let i = 0; i < 4; i++) out.push({ tipo: "hoja", a: T_HOJAS + 0.05 + i * 0.13, dx: -120 + i * 80 + (R() - 0.5) * 20, ry: FONDO - 50 - R() * 20, rot: (R() - 0.5) * 60, flota: 0.7 });
  for (let i = 0; i < 18; i++) out.push({ tipo: "clavo", a: T_PUN + R() * 0.45, dx: (R() - 0.5) * 260, ry: FONDO - 20 - R() * 50, rot: (R() - 0.5) * 140, flota: 0.4 });
  out.push({ tipo: "canela", a: T_CAN + 0.05, dx: 10, ry: FONDO - 40, rot: -12, flota: 0.5 });
  return out;
})();
const Dibujo: React.FC<{ p: Pieza }> = ({ p }) =>
  p.tipo === "cascara" ? <Cascara s={1.15} /> : p.tipo === "hoja" ? <Hoja /> : p.tipo === "clavo" ? <Clavo s={1.1} /> : <Rama largo={170} />;

/** posición de una pieza en t (null si aún no cayó); y0 = altura de salida (fuera de pantalla) */
const pos = (p: Pieza, t: number, y0: number) => {
  const u = k(t, p.a, p.a + 0.5);
  if (u <= 0) return null;
  const n = nivelAgua(t);
  // con agua, lo ligero sube un poco hacia la superficie y se mece
  const reposo = Math.min(p.ry, lerp(p.ry, sup(n) + 30, p.flota * clamp(n / 0.6))) + (n > 0.1 ? 5 * Math.sin(t * 2.4 + p.dx) : 0);
  return { x: p.dx * (0.6 + 0.4 * u), y: lerp(y0, reposo, u * u), rot: p.rot + (1 - u) * 160 };
};

/** la olla con su contenido: dentro (por la ventana) y lo que aún cae por encima de la boca */
const OllaLlena: React.FC<{ t: number; id: string; y0: number; hierve?: number }> = ({ t, id, y0, hierve = 0 }) => {
  const piezas = PIEZAS.map((p, i) => ({ p, i, q: pos(p, t, y0) }));
  return (
    <g>
      <OllaF t={t} x={OX} y={OY} ancho={OW} nivel={nivelAgua(t)} color={colorAgua(t)} hierve={hierve} id={`olla-${id}`}>
        {piezas.map(({ p, i, q }) => q && q.y > -OA && (
          <g key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.rot})`}><Dibujo p={p} /></g>
        ))}
      </OllaF>
      <defs><clipPath id={`aire-${id}`}><rect x={-1200} y={-3000} width={2400} height={3000 - OA - 14} /></clipPath></defs>
      <g transform={`translate(${OX} ${OY})`} clipPath={`url(#aire-${id})`}>
        {piezas.map(({ p, i, q }) => q && q.y < -OA && (
          <g key={i} transform={`translate(${q.x} ${q.y}) rotate(${q.rot})`}><Dibujo p={p} /></g>
        ))}
      </g>
    </g>
  );
};

// ---------- s02 · ingredientes: la olla en la hornilla apagada; a los lados, clavos y un tarro con canela y laurel ----------
const TarroEspecias: React.FC<{ x: number; s: number }> = ({ x, s }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s}) translate(${-x} ${-TOPE})`}>
    <Apoyo x={x} ancho={180} />
    <g transform={`translate(${x} ${TOPE})`}>
      {[-34, -6, 26].map((dx, i) => <g key={i} transform={`translate(${dx} -230) rotate(${84 + i * 6})`}><Rama largo={190} /></g>)}
      {[-50, 52, -20, 30].map((dx, i) => <g key={`h${i}`} transform={`translate(${dx} ${-300 + i * 18}) rotate(${-70 + i * 45})`}><Hoja s={1.3} /></g>)}
      <path d="M-78 -200 L78 -200 L70 0 L-70 0Z" fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={5} />
      <path d="M-56 -180 L-52 -30" stroke="#fff" strokeWidth={9} opacity={0.35} strokeLinecap="round" />
    </g>
  </g>
);
const BolClavos: React.FC<{ x: number; s: number }> = ({ x, s }) => {
  const R = rnd(8);
  const cl = Array.from({ length: 22 }, () => ({ dx: (R() - 0.5) * 170, dy: -14 - R() * 70, rot: (R() - 0.5) * 160 }));
  return (
    <g transform={`translate(${x} ${TOPE}) scale(${s}) translate(${-x} ${-TOPE})`}>
      <BolVidrio x={x} ancho={250} id="bolclavos">
        {cl.map((c, i) => <g key={i} transform={`translate(${c.dx} ${c.dy}) rotate(${c.rot})`}><Clavo s={1.5} /></g>)}
      </BolVidrio>
    </g>
  );
};
const S02: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s02");
  return (
    <Frente t={t} id="s02" base={1.05} z={0.06} encima={<Chip t={t} at={T_PLAT} texto="1 PLÁTANO EN TROZOS" />}>
      <Hornilla t={t} x={OX} on={0} ancho={320} />
      <g transform={`translate(${OX} ${TOPE}) scale(${0.85 + 0.15 * pop(t, T_OLLA - 0.25, 0.3)}) translate(${-OX} ${-TOPE})`}>
        <OllaLlena t={t} id="s02" y0={-1200} />
      </g>
      <BolClavos x={178} s={pop(t, e.s - 0.3, 0.35)} />
      <TarroEspecias x={900} s={pop(t, e.s - 0.1, 0.35)} />
    </Frente>
  );
};

// ---------- s03 · primer plano de la olla: laurel, clavos, canela y el agua ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const jarra = io(k(t, T_SUF - 0.25, T_SUF + 0.15)) * (1 - io(k(t, esc("s03").e - 0.1, esc("s03").e + 0.3)));
  const vierte = k(t, T_SUF + 0.1, T_AGUA + 0.7);
  return (
    <Frente t={t} id="s03" cx={560} base={1.35} z={0.07} encima={<>
      <Chip t={t} at={T_LAUREL} texto="4 HOJAS DE LAUREL" hasta={T_CLAVOS - 0.15} />
      <Chip t={t} at={T_CLAVOS} texto="1 PUÑADO DE CLAVOS" hasta={T_CANELA - 0.15} />
      <Chip t={t} at={T_CANELA} texto="UN POCO DE CANELA" hasta={T_AGUA - 0.15} />
      <Chip t={t} at={T_AGUA} texto="AGUA SUFICIENTE" />
    </>}>
      <Hornilla t={t} x={OX} on={0} ancho={320} />
      <OllaLlena t={t} id="s03" y0={-1000} />
      {jarra > 0 && <Jarra x={lerp(1100, 800, jarra)} y={600} giro={100 * jarra} nivel={1 - vierte} ancho={130} alto={180} asa />}
      {jarra > 0.9 && <ChorroF x1={690} y1={680} x2={590} y2={OY - OA + 10} u={vierte} ancho={26} />}
    </Frente>
  );
};

// ---------- s04 · se enciende el fuego, hierve y el agua se vuelve ámbar; 10 MIN ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const on = io(k(t, T_FUEGO - 0.1, T_FUEGO + 0.3)), hierve = k(t, T_HERVIR, T_HERVIR + 0.6);
  return (
    <Frente t={t} id="s04" cx={540} base={1.18} z={0.08} luz={{ x: 540, y: 820 }} encima={
      <Chip t={t} at={T_DIEZ} texto="10 MIN" y={230} barra={k(t, T_DIEZ, esc("s04").e)} />
    }>
      <Hornilla t={t} x={OX} on={on} ancho={320} />
      <OllaLlena t={t} id="s04" y0={-1000} hierve={hierve} />
      {on > 0 && [-1, 1].map((d) => [0, 1, 2].map((i) => {
        const xx = OX + d * (OW / 2 - 30 + i * 14), h = (26 + 10 * Math.sin(t * 18 + i * 2 + d)) * on;
        return <path key={`${d}${i}`} d={`M${xx - 10} ${TOPE - 30} Q${xx + d * 8} ${TOPE - 30 - h * 2} ${xx + 10} ${TOPE - 30} Z`} fill={i % 2 ? F.llama : F.llamaLuz} />;
      }))}
      <Vapor t={t} x={OX} y={OY - OA - 30} ancho={300} fuerza={hierve} seed={4} />
      <Listo t={t} at={T_LISTO} x={OX} y={OY - OA * 0.5} />
    </Frente>
  );
};

void outC;

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: esc("s02").s - 0.3, v: 0.5 }, { s: "pop", t: esc("s02").s - 0.1, v: 0.5 }, { s: "plato", t: T_OLLA, v: 0.5 },
  { s: "whoosh", t: T_CASC, v: 0.4 }, { s: "pop", t: T_CASC + 0.45, v: 0.5 }, { s: "pop", t: T_PLAT, v: 0.6 },
  { s: "whoosh", t: T_HOJAS, v: 0.4 }, { s: "pop", t: T_LAUREL, v: 0.6 },
  { s: "rallar", t: T_PUN + 0.2, v: 0.4 }, { s: "pop", t: T_CLAVOS, v: 0.6 },
  { s: "pop", t: T_CANELA, v: 0.6 },
  { s: "chorrito", t: T_SUF + 0.15, v: 0.9 }, { s: "pop", t: T_AGUA, v: 0.5 },
  { s: "click", t: T_FUEGO - 0.1, v: 0.8 }, { s: "hervor", t: T_HERVIR, v: 0.8 }, { s: "tic", t: T_DIEZ, v: 0.6 },
  { s: "ding", t: T_LISTO, v: 0.6 },
];
