// Té de semilla de aguacate, canela y jamaica · estilo FRENTE (cocina vista de frente).
// Un solo recipiente protagonista: la olla de barro en la hornilla. Lo que cae se queda dentro (semilla, canela,
// jamaica) y el agua cambia de color con `mezcla`: transparente → ámbar (hervir) → rojo (jamaica) → rojo intenso (reposo).
import React from "react";
import {
  Frente, Chip, Cuenco, Jarra, Hornilla, OllaF, TazaF, Listo, Apoyo, Vapor, F, TOPE, mezcla,
  FONT_SANS, V, esc, en, palabras, k, io, outC, lerp, pop, rnd,
} from "../../kit";
import type { Sfx } from "../../Video";

const CANELA = "#9A5A2C", CANELA_OSC = "#6E3B1A", CANELA_LUZ = "#B9783F";
const JAMAICA = "#8E1B3A", JAMAICA_OSC = "#5E0F26";
const SEMILLA = "#8A5530", SEMILLA_IN = "#E8D3A8";
const AMBAR = "#C98A3A", ROJO = "#B02642", ROJO_INT = "#7E1230";

// tiempo de la palabra i de una línea (si no hay tiempos por palabra, una fracción de la línea)
const w = (id: string, i: number, f: number) => palabras(id)[i]?.[0] ?? en(id, f);

// ---------- momentos (todo sale de la voz) ----------
const S2 = esc("s02").s;
const T_ING = [S2 - 0.3, S2 + 0.05, S2 + 0.4, S2 + 0.75];
const T_CHIP_ING = T_ING[3] + 0.15;
const T_CORTADA = w("s02a", 5, 0.5);
const T_RAMA = w("s03a", 1, 0.2), T_CAE_CAN = T_RAMA - 0.04, T_CAE_CAN_FIN = T_CAE_CAN + 0.4;
const T_10 = w("s04a", 4, 0.62);
const T_APAGA = w("s05a", 1, 0.25);
const T_POCO = w("s05b", 2, 0.4), T_CAE_JAM = T_POCO + 0.05;
const T_5 = w("s06a", 5, 0.7);
const T_TAZA = T_5 + 0.25, T_LISTO = Math.min(T_TAZA + 0.3, esc("s06").e - 0.45);

// ---------- estado de la olla (función pura de t) ----------
const OLLA_A = 440 * 0.62; // alto de la olla
const colorTe = (t: number) => {
  const c1 = mezcla(F.agua, AMBAR, io(k(t, V("s04a").s, V("s04a").e)));
  const c2 = mezcla(c1, ROJO, io(k(t, T_CAE_JAM + 0.5, T_CAE_JAM + 1.6)));
  return mezcla(c2, ROJO_INT, io(k(t, V("s06a").s, V("s06a").e)));
};
const fuego = (t: number) => 1 - io(k(t, T_APAGA, T_APAGA + 0.35));
const hervor = (t: number) => (t < esc("s04").s ? 0.6 : lerp(0.6, 1, k(t, esc("s04").s, esc("s04").s + 0.6))) * (1 - k(t, T_APAGA, T_APAGA + 0.9));

// trozos de semilla dentro (ya están desde el primer plano de la olla)
const TROZOS = (() => {
  const R = rnd(7);
  return Array.from({ length: 7 }, (_, i) => ({ dx: -150 + i * 50 + (R() - 0.5) * 20, dy: -50 - R() * 30, rot: R() * 180, s: 0.8 + R() * 0.4 }));
})();
// pétalos de jamaica: caen escalonados y se quedan
const PETALOS = (() => {
  const R = rnd(23);
  return Array.from({ length: 22 }, () => ({ dx: (R() - 0.5) * 300, dy: -45 - R() * 110, rot: R() * 180, orden: R(), r: 15 + R() * 8 }));
})();

const RamaCanela: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-110} y={-18} width={220} height={36} rx={14} fill={CANELA} />
    <rect x={-104} y={-12} width={208} height={9} rx={4} fill={CANELA_LUZ} opacity={0.8} />
    <rect x={-104} y={6} width={208} height={6} rx={3} fill={CANELA_OSC} opacity={0.6} />
    <ellipse cx={110} cy={0} rx={8} ry={18} fill={CANELA_OSC} />
    <path d="M110 -10 q-6 10 0 20" fill="none" stroke={CANELA_LUZ} strokeWidth={3} />
  </g>
);
const Trozo: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-28 10 Q-30 -22 0 -24 Q30 -22 28 10 Z" fill={SEMILLA} />
    <path d="M-22 8 Q-22 -14 0 -16 Q22 -14 22 8 Z" fill={SEMILLA_IN} />
  </g>
);
const Petalo: React.FC<{ x: number; y: number; r: number; rot: number }> = ({ x, y, r, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M${-r} 0 Q0 ${-r * 0.9} ${r} 0 Q0 ${r * 0.9} ${-r} 0 Z`} fill={JAMAICA} />
    <path d={`M${-r * 0.7} 0 L${r * 0.7} 0`} stroke={JAMAICA_OSC} strokeWidth={3} />
  </g>
);

// rama de canela: y local (base de la olla = 0) mientras cae; flota en la superficie
const ramaY = (t: number) => lerp(-1150, -150, outC(k(t, T_CAE_CAN, T_CAE_CAN_FIN)));
const ramaRot = (t: number) => lerp(-60, -8, outC(k(t, T_CAE_CAN, T_CAE_CAN_FIN))) + 3 * Math.sin(t * 2.2);
const petaloU = (t: number, p: { orden: number }) => { const a = T_CAE_JAM + p.orden * 0.7; return outC(k(t, a, a + 0.45)); };

/** la olla con todo lo que lleva dentro, en (x, TOPE) sobre la hornilla */
const OllaTe: React.FC<{ t: number; x: number; vapor?: number }> = ({ t, x, vapor }) => {
  const hv = hervor(t), bob = (i: number) => hv * 6 * Math.sin(t * 7 + i * 1.9);
  const yo = TOPE - 30; // base de la olla
  const vap = vapor ?? hv;
  return (
    <g>
      <Apoyo x={x} ancho={340} />
      <OllaF t={t} x={x} nivel={0.72} color={colorTe(t)} hierve={hv} id={`olla-${Math.round(x)}`}>
        {TROZOS.map((p, i) => <Trozo key={i} x={p.dx} y={p.dy + bob(i)} rot={p.rot + hv * 10 * Math.sin(t * 3 + i)} s={p.s} />)}
        {t >= T_CAE_CAN && <RamaCanela x={10} y={ramaY(t) + bob(9)} rot={ramaRot(t)} s={0.95} />}
        {PETALOS.map((p, i) => {
          const u = petaloU(t, p);
          return u > 0 ? <Petalo key={i} x={p.dx} y={lerp(-1100, p.dy, u) + bob(i) * 0.5} r={p.r} rot={p.rot + u * 90} /> : null;
        })}
      </OllaF>
      {/* la hornilla va delante: sus llamas lamen el fondo de la olla y se ve cuando se apaga */}
      <Hornilla t={t} x={x} on={fuego(t)} ancho={380} />
      {/* lo que aún va por el aire, por encima del borde */}
      {t >= T_CAE_CAN && ramaY(t) < -OLLA_A - 20 && <RamaCanela x={x + 10} y={yo + ramaY(t)} rot={ramaRot(t)} s={0.95} />}
      {PETALOS.map((p, i) => {
        const u = petaloU(t, p), ly = lerp(-1100, p.dy, u);
        return u > 0 && ly < -OLLA_A - 20 ? <Petalo key={`a${i}`} x={x + p.dx} y={yo + ly} r={p.r} rot={p.rot + u * 90} /> : null;
      })}
      <Vapor t={t} x={x} y={yo - OLLA_A - 30} ancho={260} fuerza={vap} seed={5} />
    </g>
  );
};

// ---------- ingredientes, dibujados de pie ----------
const AguacateMitad: React.FC<{ t: number }> = ({ t }) => {
  const parte = outC(k(t, T_CORTADA, T_CORTADA + 0.3));
  return (
    <g>
      <path d="M0 -290 C62 -290 84 -210 104 -126 C128 -34 84 0 0 0 C-84 0 -128 -34 -104 -126 C-84 -210 -62 -290 0 -290 Z" fill="#2F4A1E" />
      <path d="M0 -270 C52 -270 72 -200 90 -122 C110 -40 72 -14 0 -14 C-72 -14 -110 -40 -90 -122 C-72 -200 -52 -270 0 -270 Z" fill="#CFE08F" />
      <ellipse cx={0} cy={-92} rx={64} ry={66} fill="#E6EFB5" />
      {/* la semilla: en «cortada» se parte en dos */}
      <g transform={`translate(${-14 * parte} 0) rotate(${-8 * parte} 0 -92)`}>
        <path d="M0 -142 A48 50 0 0 0 0 -42 Z" fill={SEMILLA} />
        {parte > 0 && <path d="M0 -136 A40 44 0 0 0 0 -48 Z" fill={SEMILLA_IN} opacity={parte} />}
      </g>
      <g transform={`translate(${14 * parte} 0) rotate(${8 * parte} 0 -92)`}>
        <path d="M0 -142 A48 50 0 0 1 0 -42 Z" fill={SEMILLA} />
        {parte > 0 && <path d="M0 -136 A40 44 0 0 1 0 -48 Z" fill={SEMILLA_IN} opacity={parte} />}
      </g>
      <ellipse cx={-14} cy={-118} rx={12} ry={7} fill="#B07A50" opacity={1 - parte} />
    </g>
  );
};
const FrascoCanela: React.FC = () => (
  <g>
    {[[-44, -6], [-14, 4], [16, -4], [44, 7]].map(([dx, r], i) => (
      <g key={i} transform={`translate(${dx} -150) rotate(${90 + r})`}><RamaCanela x={0} y={0} s={1.25} /></g>
    ))}
    <rect x={-88} y={-240} width={176} height={240} rx={22} fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={5} />
    <rect x={-66} y={-210} width={14} height={170} rx={7} fill="#fff" opacity={0.3} />
    <rect x={-96} y={-252} width={192} height={22} rx={10} fill="none" stroke={F.vidrioBorde} strokeWidth={5} />
  </g>
);
const BolJamaica: React.FC = () => {
  const R = rnd(31);
  const flores = Array.from({ length: 16 }, () => ({ x: (R() - 0.5) * 240, y: -150 - R() * 60, r: 16 + R() * 8, rot: R() * 180 }));
  return (
    <Cuenco x={0} y={0} ancho={320} lleno={JAMAICA_OSC} alto={62}>
      {flores.map((f, i) => <Petalo key={i} x={f.x} y={f.y} r={f.r} rot={f.rot} />)}
    </Cuenco>
  );
};

// s02 · ingredientes: entran uno tras otro de pie sobre la encimera
const S02: React.FC<{ t: number }> = ({ t }) => {
  const items: { x: number; s: number; d: React.ReactNode }[] = [
    { x: 160, s: 1.0, d: <AguacateMitad t={t} /> },
    { x: 400, s: 1.0, d: <g><Jarra x={0} y={0} ancho={170} alto={250} nivel={0.8} asa /></g> },
    { x: 650, s: 1.05, d: <FrascoCanela /> },
    { x: 905, s: 0.95, d: <BolJamaica /> },
  ];
  return (
    <Frente t={t} id="s02" base={1} z={0.06} encima={<Chip t={t} at={T_CHIP_ING} texto="FLOR DE JAMAICA" />}>
      {items.map((it, i) => {
        const p = pop(t, T_ING[i], 0.4);
        if (p <= 0) return null;
        return (
          <g key={i} transform={`translate(${it.x} ${TOPE}) scale(${it.s * p})`}>
            <ellipse cx={0} cy={6} rx={110} ry={13} fill="#000" opacity={0.3} />
            {it.d}
          </g>
        );
      })}
    </Frente>
  );
};

// s03 · olla hirviendo con la semilla; cae una rama de canela
const S03: React.FC<{ t: number }> = ({ t }) => (
  <Frente t={t} id="s03" cx={540} base={1.25} z={0.06} encima={<Chip t={t} at={T_RAMA} texto="1 RAMA DE CANELA" />}>
    <OllaTe t={t} x={540} />
  </Frente>
);

// s04 · más cerca: hierve fuerte y el agua se vuelve ámbar; 10 MIN con barra
const S04: React.FC<{ t: number }> = ({ t }) => (
  <Frente t={t} id="s04" cx={560} base={1.5} z={0.08} encima={<Chip t={t} at={T_10} texto="10 MIN" y={230} barra={k(t, T_10, esc("s04").e - 0.1)} />}>
    <OllaTe t={t} x={540} />
  </Frente>
);

// s05 · se apaga el fuego y paran las burbujas; cae la flor de jamaica y tiñe de rojo
const S05: React.FC<{ t: number }> = ({ t }) => (
  <Frente t={t} id="s05" cx={520} base={1.3} z={0.06} encima={<Chip t={t} at={T_POCO} texto="UN POCO DE JAMAICA" />}>
    <OllaTe t={t} x={540} vapor={0.4 + 0.6 * hervor(t)} />
  </Frente>
);

// s06 · reposo: reloj de transición, el té se vuelve rojo intenso y se sirve en la taza
const Reloj: React.FC<{ t: number; x: number; y: number }> = ({ t, x, y }) => {
  const p = pop(t, esc("s06").s - 0.05, 0.35), gira = io(k(t, T_5, esc("s06").e)) * 300;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <circle r={118} fill={F.crema} stroke={F.chipBorde} strokeWidth={14} />
      <circle r={118} fill="none" stroke="#3A2E26" strokeWidth={4} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-4} y={-104} width={8} height={i % 3 ? 12 : 22} rx={3} fill="#7A6A58" transform={`rotate(${i * 30})`} />)}
      <path d={`M0 0 L0 -86 A86 86 0 ${gira > 180 ? 1 : 0} 1 ${86 * Math.sin((gira * Math.PI) / 180)} ${-86 * Math.cos((gira * Math.PI) / 180)} Z`} fill={ROJO} opacity={0.35} />
      <rect x={-5} y={-60} width={10} height={60} rx={5} fill="#3A2E26" transform={`rotate(${20 + gira / 12})`} />
      <rect x={-4} y={-90} width={8} height={90} rx={4} fill={ROJO_INT} transform={`rotate(${gira})`} />
      <circle r={10} fill="#3A2E26" />
      <text y={160} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={40} fill={F.crema} opacity={k(t, w("s06a", 3, 0.3), w("s06a", 3, 0.3) + 0.3)}>EN INFUSIÓN</text>
    </g>
  );
};
const S06: React.FC<{ t: number }> = ({ t }) => {
  const tz = pop(t, T_TAZA, 0.35);
  return (
    <Frente t={t} id="s06" cx={560} base={1.1} z={0.05} encima={<Chip t={t} at={T_5} texto="5 MIN" y={230} barra={k(t, T_5, esc("s06").e - 0.1)} />}>
      <OllaTe t={t} x={400} vapor={0.35} />
      <Reloj t={t} x={850} y={520} />
      {tz > 0 && (
        <g transform={`translate(860 ${TOPE}) scale(${tz}) translate(-860 ${-TOPE})`}>
          <TazaF x={860} ancho={210} liquido={colorTe(t)} vapor={1} t={t} />
        </g>
      )}
      <Listo t={t} at={T_LISTO} x={860} y={TOPE - 110} />
    </Frente>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...T_ING.map((a) => ({ s: "pop" as Sfx, t: Math.max(a, S2) + 0.05, v: 0.55 })),
  { s: "corte", t: T_CORTADA, v: 0.6 },
  { s: "hervor", t: esc("s03").s, v: 0.6 },
  { s: "whoosh", t: T_CAE_CAN, v: 0.45 }, { s: "pop", t: T_RAMA + 0.05, v: 0.55 },
  { s: "hervor", t: esc("s04").s + 0.1, v: 0.8 }, { s: "tic", t: T_10, v: 0.6 },
  { s: "click", t: T_APAGA, v: 0.8 },
  { s: "whoosh", t: T_CAE_JAM, v: 0.45 }, { s: "pop", t: T_POCO + 0.05, v: 0.55 },
  { s: "tic", t: T_5, v: 0.6 }, { s: "plato", t: T_TAZA, v: 0.6 }, { s: "ding", t: T_LISTO, v: 0.6 },
];
