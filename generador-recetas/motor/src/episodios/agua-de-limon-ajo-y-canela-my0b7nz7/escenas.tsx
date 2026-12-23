// «Agua de limón, ajo y canela»: escenas de la receta (cocina fija, la cámara se mueve por ella).
// El gancho (s01) y el cierre (s06) los pone el motor con DR. Salud a cámara; aquí solo hay un plano de reserva.
import React from "react";
import {
  Mundo, Cam, Sombra, camara, golpeZoom, deriva, Mano, Fogon, Olla, Trocitos, Tabla, Cuchillo, Planta, Trapo,
  Cuchara, Ing, Vapor, Chorro, Cae, Destello, Etiqueta, C, GUION, V, esc, en, k, outC, lerp, pop, anima, remolino, vaiven, rnd,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- paleta propia ----------
const AGUA = "#DCE8EE";
const AMBAR = "#C58A47";
const CANELA = "#9A5A2C", CANELA_OSC = "#7A4520";

/** mezcla dos colores hex (u de 0 a 1) */
const mezcla = (a: string, b: string, u: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b), uu = Math.min(1, Math.max(0, u));
  return "#" + A.map((x, i) => Math.round(lerp(x, B[i], uu)).toString(16).padStart(2, "0")).join("");
};

// ---------- posiciones fijas de la cocina ----------
const OLLA = { x: 400, y: 860 };
const TAZA = { x: 860, y: 1100 };
const FRASCO = { x: 890, y: 620 };
const TABLA = { x: 330, y: 1500 };

// ---------- tiempos (todos salen de la voz) ----------
const T_LIM = en("s03a", 0.14);             // «limón»
const T_AJO = en("s03a", 0.62);             // «dientes de ajo»
const T_CAN = en("s04a", 0.3);              // empieza a caer la canela
const T_CAN_FIN = en("s04a", 0.72);
const T_REM = en("s04a", 0.76);             // remueve
const T_SIRVE = en("s05a", 0.12);           // el cucharón llega a la taza
const T_LLENA = en("s05a", 0.62);
const T_LISTO = en("s05a", 0.8);

// ---------- dibujos propios (SVG simple, vistos desde arriba) ----------
/** rodaja de limón */
const RodajaLimon: React.FC<{ x: number; y: number; r?: number; rot?: number; s?: number }> = ({ x, y, r = 46, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <Sombra x={0} y={0} rx={r} o={0.15} dx={5} dy={8} />
    <circle r={r} fill={C.limonOscuro} />
    <circle r={r * 0.9} fill="#FFF6C4" />
    <circle r={r * 0.82} fill={C.limonLuz} />
    {Array.from({ length: 8 }, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos((i / 8) * 6.28) * r * 0.82} y2={Math.sin((i / 8) * 6.28) * r * 0.82} stroke="#FFF6C4" strokeWidth={r * 0.1} />)}
    <circle r={r * 0.12} fill="#FFF6C4" />
  </g>
);

/** la taza blanca, vista desde arriba (asa a la derecha). `nivel` 0..1 */
const Taza: React.FC<{ x: number; y: number; s?: number; nivel?: number; t: number }> = ({ x, y, s = 1, nivel = 0, t }) => {
  const r = 108, rr = r * 0.86 * (0.7 + 0.3 * nivel);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={10} y={0} rx={r + 30} ry={r + 6} o={0.25} />
      <rect x={r - 14} y={-26} width={74} height={52} rx={24} fill="#FFFFFF" stroke="#E2E5EA" strokeWidth={3} />
      <rect x={r + 6} y={-11} width={36} height={22} rx={11} fill={C.marmol} opacity={0.85} />
      <circle r={r} fill="#FFFFFF" />
      <circle r={r * 0.88} fill="#EEF0F3" />
      {nivel > 0 && (
        <g opacity={0.4 + 0.6 * Math.min(1, nivel * 2)}>
          <circle r={rr} fill={AMBAR} />
          <circle r={rr * 0.65} cx={-6} cy={-6} fill="#D49B58" opacity={0.7} />
          <circle r={rr - 4} fill="none" stroke="#E0B077" strokeWidth={5} opacity={0.6} />
          <ellipse cx={-rr * 0.35} cy={-rr * 0.35 + Math.sin(t * 2) * 2} rx={rr * 0.3} ry={rr * 0.1} fill="#fff" opacity={0.3} transform={`rotate(-35 ${-rr * 0.35} ${-rr * 0.35})`} />
        </g>
      )}
      <circle r={r - 2} fill="none" stroke="#E6E8EC" strokeWidth={4} />
    </g>
  );
};

/** frasco de canela en polvo, tumbado y abierto (polvo asomando) */
const FrascoCanela: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <Ing tipo="frasco" x={0} y={0} color={CANELA} />
    <circle cx={-40} cy={2} r={20} fill={CANELA_OSC} opacity={0.4} />
  </g>
);

/** dientes de ajo flotando en la olla (3), con un giro común al remover */
const AJOS: [number, number, number][] = [[-70, 80, 20], [40, 95, -30], [100, 10, 70]];
const LIMONES: [number, number, number][] = [[-55, -45, 10], [55, -70, -25]];

/** lo que hay dentro de la olla en cada momento (función pura de t) */
const EnOlla: React.FC<{ t: number }> = ({ t }) => {
  const giro = t > T_REM ? (t - T_REM) * 150 : 0;
  const tinte = k(t, T_CAN + 0.2, T_REM + 0.8);
  return (
    <g transform={`rotate(${giro})`}>
      {LIMONES.map(([x, y, r], i) => {
        const at = T_LIM + 0.08 + i * 0.12;
        if (t < at) return null;
        const u = outC(k(t, at, at + 0.3)), f = Math.sin(t * 1.8 + i) * 4;
        return <RodajaLimon key={i} x={x + f} y={y - f} r={48} rot={r + t * 6} s={lerp(1.35, 1, u)} />;
      })}
      {AJOS.map(([x, y, r], i) => {
        const at = T_AJO + i * 0.12;
        if (t < at) return null;
        const u = outC(k(t, at, at + 0.3)), f = Math.sin(t * 2.1 + i * 2) * 4;
        return <Ing key={i} tipo="dienteAjo" x={x - f} y={y + f} s={lerp(1.5, 1.15, u)} rot={r - t * 8} />;
      })}
      {t > T_CAN && <g opacity={1 - 0.6 * k(t, T_REM, T_REM + 1)}><Trocitos r={140} n={70} u={k(t, T_CAN, T_CAN_FIN)} color={CANELA} tam={7} seed={19} /></g>}
      {tinte > 0 && <Trocitos r={170} n={24} u={tinte} color="#B57A3E" tam={14} seed={27} forma="hoja" />}
    </g>
  );
};
const colorAgua = (t: number) => (t < T_CAN ? undefined : mezcla(AGUA, AMBAR, k(t, T_CAN + 0.2, T_REM + 0.8)));

const Cocina: React.FC<{ t: number; nivelTaza?: number }> = ({ t, nivelTaza = 0 }) => (
  <g>
    <Trapo x={900} y={330} rot={6} w={280} h={200} />
    <Tabla x={TABLA.x} y={TABLA.y} rot={-4} w={420} h={260} />
    <Cuchillo x={TABLA.x + 40} y={TABLA.y + 70} rot={-8} />
    <Ing tipo="limonMitad" x={TABLA.x - 110} y={TABLA.y - 40} s={0.9} />
    <RodajaLimon x={TABLA.x + 20} y={TABLA.y - 50} r={40} />
    <Ing tipo="ajo" x={TABLA.x + 130} y={TABLA.y - 30} s={0.75} />
    <Planta x={960} y={1620} t={t} />
    <Fogon x={OLLA.x} y={OLLA.y} w={660} h={600} fuegos={[[0, 0, 235]]} on={[1]} />
    <Olla x={OLLA.x} y={OLLA.y} t={t} r={210} hierve={1} colorAgua={colorAgua(t)}><EnOlla t={t} /></Olla>
    <Vapor t={t} x={OLLA.x} y={OLLA.y - 40} ancho={260} />
    <FrascoCanela x={FRASCO.x} y={FRASCO.y} rot={100} s={0.9} />
    <Taza x={TAZA.x} y={TAZA.y} t={t} nivel={nivelTaza} />
    {nivelTaza > 0.3 && <Vapor t={t} x={TAZA.x} y={TAZA.y - 30} ancho={120} fuerza={k(nivelTaza, 0.3, 1)} seed={5} />}
  </g>
);

// ---------- S02 · ingredientes ----------
const ATS = [-0.3, -0.12, 0.35, 0.75];
const S02: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s02");
  const ings = (GUION.ingredientes ?? []).slice(0, 4);
  const POS: [number, number, number][] = [[290, 520, -8], [790, 540, 10], [290, 870, 0], [790, 880, -14]];
  const cam = golpeZoom(deriva({ cx: 540, cy: 720, z: 1.04 }, t, e.s, e.e, 0.06), t, [e.s]);
  const tam = (tp: string) => (tp === "frasco" ? 1.0 : tp === "dienteAjo" ? 1.75 : 1.5);
  return (
    <Mundo cam={cam}>
      <Planta x={1010} y={1500} t={t} />
      <Trapo x={120} y={1420} rot={-10} />
      {ings.map((g, i) => {
        const [x, y, r] = POS[i], p = pop(t, e.s + ATS[i], 0.35);
        if (p <= 0) return null;
        if (g.tipo === "dienteAjo") {
          return <g key={i} transform={`translate(${x} ${y + (1 - p) * 30}) scale(${p})`}>
            {[[-45, -20, 20], [40, -30, -15], [0, 30, 60]].map(([dx, dy, rr], j) => <Ing key={j} tipo="dienteAjo" x={dx} y={dy} s={tam(g.tipo)} rot={rr + r} />)}
          </g>;
        }
        if (g.tipo === "frasco") return <g key={i} transform={`translate(${x} ${y + (1 - p) * 30}) scale(${p})`}><FrascoCanela x={0} y={0} rot={r} s={tam(g.tipo)} /></g>;
        return <Ing key={i} tipo={g.tipo} color={g.color} x={x} y={y + (1 - p) * 30} s={tam(g.tipo) * p} rot={r} />;
      })}
      {ings.map((g, i) => {
        const [x, y] = POS[i];
        const w = g.nombre.length * 21 + 44;
        const ini = i % 2 ? 1000 - w : 80;
        return <Etiqueta key={`e${i}`} t={t} at={e.s + ATS[i] + 0.2} x={x} y={y - 85} texto={g.nombre} dx={ini + 6 - x} dy={-75} />;
      })}
    </Mundo>
  );
};

// ---------- S03 · limón y ajo a la olla ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s03");
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: 430, cy: 900, z: 1.3 }, { t: T_AJO, cx: 410, cy: 910, z: 1.38 }, { t: e.e, cx: 400, cy: 900, z: 1.45 }]), t, [e.s]);
  const resp = Math.sin(t * 2) * 6;
  // mano derecha con dos rodajas de limón (las yemas quedan a (-103, -147) de la palma con rot -35)
  const md = anima(t, [{ t: e.s, x: 900, y: 1250, rot: -30 }, { t: T_LIM, x: 485, y: 980, rot: -35 }, { t: T_LIM + 0.6, x: 950, y: 1400, rot: -25 }]);
  // mano izquierda con tres dientes de ajo
  const mi = anima(t, [{ t: T_AJO - 0.65, x: -80, y: 1400, rot: 30 }, { t: T_AJO, x: 300, y: 1080, rot: 35 }, { t: T_AJO + 0.7, x: -60, y: 1450, rot: 30 }]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {t < T_LIM + 0.6 && <>
        <Mano x={md.x} y={md.y + resp} rot={md.rot} cierra={t < T_LIM ? 0.55 : 0.15} />
        {t < T_LIM + 0.08 && <g>
          <RodajaLimon x={md.x - 120} y={md.y - 150 + resp} r={44} />
          <RodajaLimon x={md.x - 70} y={md.y - 175 + resp} r={44} rot={30} />
        </g>}
      </>}
      {t > T_AJO - 0.65 && t < T_AJO + 0.7 && <>
        <Mano x={mi.x} y={mi.y + resp} rot={mi.rot} lado="izq" cierra={t < T_AJO ? 0.6 : 0.15} />
        {AJOS.map(([, , r], i) => t < T_AJO + i * 0.12 && (
          <Ing key={i} tipo="dienteAjo" x={mi.x + 85 + i * 28} y={mi.y - 150 - (i % 2) * 22 + resp} s={1.15} rot={r} />
        ))}
      </>}
      <Cae t={t} a={T_LIM + 0.05} b={T_LIM + 0.25} x={OLLA.x} y={OLLA.y - 50} ancho={140} color="#FFFFFF" tam={9} n={10} seed={3} />
      <Cae t={t} a={T_AJO} b={T_AJO + 0.35} x={OLLA.x + 20} y={OLLA.y + 60} ancho={160} color="#FFFFFF" tam={9} n={12} seed={8} />
    </Mundo>
  );
};

// ---------- S04 · la cucharada de canela y remover ----------
/** cuchara de madera con un montoncito de canela en la cabeza; rot 40 = cabeza arriba a la izquierda */
const CucharaCanela: React.FC<{ x: number; y: number; rot: number; carga: number }> = ({ x, y, rot, carga }) => {
  const a = (rot * Math.PI) / 180, hx = x - 120 * Math.cos(a), hy = y - 120 * Math.sin(a);
  return (
    <g>
      <Cuchara x={x} y={y} rot={rot} />
      {carga > 0 && <g transform={`translate(${hx} ${hy}) rotate(${rot}) scale(${0.3 + 0.7 * carga})`}>
        <ellipse rx={44} ry={32} fill={CANELA} />
        <ellipse cx={-8} cy={-6} rx={22} ry={14} fill="#B5743E" />
      </g>}
    </g>
  );
};
const S04: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s04");
  const cam = golpeZoom(deriva(camara(t, [{ t: e.s, cx: 430, cy: 930, z: 1.62 }, { t: e.e, cx: 410, cy: 920, z: 1.72 }]), t, e.s, e.e, 0.04), t, [e.s, T_REM]);
  const resp = Math.sin(t * 2) * 6;
  const ROT = 40, a = (ROT * Math.PI) / 180;
  // la cabeza de la cuchara (120 px a la izquierda del centro) queda sobre la olla
  const entra = outC(k(t, e.s - 0.2, T_CAN - 0.05));
  const sacude = t > T_CAN && t < T_CAN_FIN ? vaiven(t, 5) * 10 : 0;
  const [rx, ry] = t > T_REM ? remolino(t, 55, 1.4) : [0, 0];
  const hx = OLLA.x - 10 + rx, hy = OLLA.y - 20 + ry;
  const cx = hx + 120 * Math.cos(a) + lerp(260, 0, entra) + sacude, cy = hy + 120 * Math.sin(a) + lerp(260, 0, entra) + sacude * 0.5;
  const carga = 1 - k(t, T_CAN, T_CAN_FIN);
  // la mano agarra el extremo del mango (unos 250 px por detrás de la cabeza)
  const mx = cx + 230 * Math.cos(a), my = cy + 230 * Math.sin(a);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_CAN} b={T_CAN_FIN} x={hx - 10} y={hy + 30} ancho={170} color={CANELA} tam={8} n={60} seed={12} />
      <Mano x={mx + 40} y={my + 90 + resp * 0.5} rot={-40} cierra={0.7} />
      <CucharaCanela x={cx} y={cy} rot={ROT} carga={carga} />
      {/* la otra mano sujeta el asa de la olla */}
      <Mano x={OLLA.x - 300} y={OLLA.y + 150 + resp} rot={45} lado="izq" cierra={0.6} />
    </Mundo>
  );
};

// ---------- S05 · servir en la taza y listo ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s05");
  const cam = golpeZoom(deriva(camara(t, [{ t: e.s, cx: 600, cy: 960, z: 1.12 }, { t: T_LISTO, cx: 700, cy: 1010, z: 1.22 }, { t: e.e + 0.2, cx: 740, cy: 1030, z: 1.3 }]), t, e.s, e.e, 0.04), t, [e.s, T_LISTO]);
  const resp = Math.sin(t * 2) * 6;
  // cucharón con la mano izquierda: rot 140 → cabeza arriba a la derecha, mango abajo a la izquierda
  const ROT = 140, a = (ROT * Math.PI) / 180;
  const h = anima(t, [{ t: e.s, x: OLLA.x + 40, y: OLLA.y + 10 }, { t: T_SIRVE, x: TAZA.x - 40, y: TAZA.y - 60 }, { t: T_LLENA, x: TAZA.x - 50, y: TAZA.y - 70 }, { t: e.e + 0.3, x: TAZA.x - 380, y: TAZA.y + 200 }]);
  const cx = h.x + 120 * Math.cos(a), cy = h.y + 120 * Math.sin(a);
  const mx = cx + 230 * Math.cos(a), my = cy + 230 * Math.sin(a);
  const vierte = k(t, T_SIRVE, T_LLENA);
  const nivel = outC(vierte);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} nivelTaza={nivel} />
      <Chorro x1={h.x} y1={h.y} x2={TAZA.x - 10} y2={TAZA.y - 10} u={k(t, T_SIRVE - 0.05, T_LLENA + 0.1)} color={AMBAR} ancho={22} />
      <Mano x={mx - 30} y={my + 80 + resp} rot={40} lado="izq" cierra={0.7} />
      <Cuchara x={cx} y={cy} rot={ROT} acero />
      {vierte < 0.9 && <circle cx={h.x} cy={h.y} r={36 * (1 - vierte)} fill={AMBAR} opacity={0.9} />}
      <Destello t={t} at={T_LISTO} x={TAZA.x - 50} y={TAZA.y - 60} s={1.4} />
      <Destello t={t} at={T_LISTO + 0.15} x={TAZA.x + 60} y={TAZA.y + 40} s={1} />
    </Mundo>
  );
};

// ---------- s01 / s06 · reserva (el motor pone a DR. Salud a cámara) ----------
const Terminado: React.FC<{ t: number }> = ({ t }) => {
  const cam: Cam = deriva({ cx: TAZA.x - 120, cy: TAZA.y - 120, z: 1.4 }, t, 0, 15, 0.05);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} nivelTaza={1} />
    </Mundo>
  );
};
void rnd;

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: Terminado, s02: S02, s03: S03, s04: S04, s05: S05, s06: Terminado };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...ATS.map((d) => ({ s: "pop" as Sfx, t: esc("s02").s + d, v: 0.7 })),
  { s: "hervor", t: esc("s03").s, v: 0.8 },
  { s: "whoosh", t: esc("s03").s, v: 0.5 },
  { s: "pop", t: T_LIM + 0.08, v: 0.7 },
  { s: "pop", t: T_AJO, v: 0.6 },
  { s: "pop", t: T_AJO + 0.24, v: 0.6 },
  { s: "rallar", t: T_CAN, v: 0.6 },
  { s: "remover", t: T_REM, v: 0.9 },
  { s: "chorrito", t: T_SIRVE, v: 1 },
  { s: "ding", t: T_LISTO, v: 0.9 },
];
