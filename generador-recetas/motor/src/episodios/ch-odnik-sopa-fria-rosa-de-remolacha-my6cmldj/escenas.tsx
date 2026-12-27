// «Chłodnik: sopa fría rosa de remolacha y pepino» · estilo FRENTE (cocina vista de frente).
// Un solo bol de vidrio va acumulando todo: remolacha rallada (morado), cubitos de pepino, capa de yogur blanco,
// ajo, limón y eneldo; al remover, todo se vuelve rosa chicle de golpe. Cierre con reloj de pared (1 hora) y «listo».
// Gancho, beneficios y cierre los pone el motor.
import React from "react";
import {
  Frente, Chip, BolVidrio, Jarra, ChorroF, Cucharita, Listo, Apoyo, F, TOPE, mezcla,
  C, FONT_SANS, GUION, V, esc, en, palabras, k, io, outC, lerp, pop, vaiven, rnd, clamp,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- paleta ----------
const REM = "#8E1F52", REM_OSC = "#5E1236", REM_LUZ = "#B8336F";
const ROSA = GUION.colorPlato ?? "#E0528F";
const YOG = "#FBF8F2";
const PEP = "#B5DB78", PEP_OSC = "#3E7A35", PEP_MED = "#5E9A4A";
const AJO = "#F3EBD6", AJO_OSC = "#D8CBAE";
const ENE = "#5E9A35", ENE_OSC = "#3F7322";
const LIM = "#F5D33A", LIM_OSC = "#D9B21F", LIM_LUZ = "#FFF2A6";

// ---------- momentos (todo sale de la voz) ----------
const P = (id: string, i: number, u: number) => palabras(id)[i]?.[0] ?? en(id, u);
const T_ING0 = esc("s02").s - 0.3;
const T_SALE = P("s02a", 2, 0.4) - 0.15;                         // «es»: sale la primera tanda
const T_ENE_I = T_SALE + 0.2, T_LIM_I = T_SALE + 0.45;
const T_REM_I = P("s02a", 5, 0.85) - 0.1;                        // «uno»: entra la remolacha
const T_RALLA = V("s03a").s + 0.1, T_RALLA_FIN = V("s03a").e + 0.5;
const T_CHIP_REM = P("s03a", 2, 0.3);                            // «remolacha»
const T_TINE = P("s03b", 1, 0.15), T_NORMAL = P("s03b", 7, 0.9); // «tiñe», «normal»
const T_PEP = P("s04a", 2, 0.45);                                // «pepino»
const T_RARO = P("s04b", 3, 0.8);                                // «raro»
const T_YOG = P("s05a", 2, 0.25), T_AJO = P("s05a", 6, 0.8);      // «yogur», «ajo»
const T_LIM = P("s06a", 2, 0.3), T_ENE = P("s06a", 6, 0.85);      // «limón», «eneldo»
const T_REM0 = V("s07a").s, T_ROSA = P("s07a", 5, 0.7);          // «rosa»
const T_FRIO = V("s07b").s - 0.15;
const T_LISTO = palabras("s07b").length ? palabras("s07b")[palabras("s07b").length - 1][0] : en("s07b", 0.85);

// ---------- niveles del bol (acumulación: función pura de t) ----------
const hRem = (t: number) => 85 * outC(k(t, T_RALLA + 0.3, T_RALLA_FIN));
const hYog = (t: number) => 62 * k(t, T_YOG + 0.25, T_YOG + 1.1);
const mix = (t: number) => 0.25 * k(t, T_REM0 + 0.2, T_ROSA - 0.1) + 0.75 * io(k(t, T_ROSA - 0.1, T_ROSA + 0.3));
const remueve = (t: number) => k(t, T_REM0, T_REM0 + 0.25) * (1 - k(t, T_FRIO - 0.3, T_FRIO));
const sup = (t: number) => -(hRem(t) + hYog(t)); // superficie del contenido (base del bol en 0)

const BX = 540, BOL_W = 360;

// trozos que caen y se quedan (coordenadas del bol)
type Trozo = { dx: number; dy: number; rot: number; a: number; y0: number; tipo: "cubo" | "ajo" | "eneldo" };
const TROZOS: Trozo[] = (() => {
  const out: Trozo[] = [];
  const R = rnd(21);
  for (let i = 0; i < 16; i++) out.push({ dx: (R() - 0.5) * 250, dy: R() * 16, rot: R() * 40 - 20, a: T_PEP + (i / 16) * 0.6 + R() * 0.08, y0: -1100, tipo: "cubo" });
  for (let i = 0; i < 14; i++) out.push({ dx: (R() - 0.5) * 120 + 40, dy: R() * 8, rot: R() * 180, a: T_AJO + 0.25 + (i / 14) * 0.35, y0: -330, tipo: "ajo" });
  for (let i = 0; i < 20; i++) out.push({ dx: (R() - 0.5) * 270, dy: R() * 10, rot: R() * 180, a: T_ENE + (i / 20) * 0.45, y0: -1100, tipo: "eneldo" });
  return out;
})();
const posTrozo = (t: number, p: Trozo, i: number) => {
  const u = outC(k(t, p.a, p.a + 0.42));
  const s = sup(t);
  const fin = p.tipo === "cubo" ? s + hYog(t) * 0.55 - 12 - p.dy : s - 4 - p.dy;
  const mueve = remueve(t);
  const x = p.dx * (0.45 + 0.55 * u) + mueve * 10 * Math.sin(t * 7 + i);
  return { u, x, y: lerp(p.y0, fin, u) - mueve * 5 * Math.abs(Math.sin(t * 5 + i)) };
};
const DibTrozo: React.FC<{ p: Trozo; x: number; y: number; t: number }> = ({ p, x, y, t }) => {
  const r = p.rot + t * 0;
  if (p.tipo === "cubo") return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x={-15} y={-15} width={30} height={30} rx={6} fill={PEP} />
      <rect x={-15} y={-15} width={30} height={8} rx={4} fill={PEP_OSC} />
      <circle cx={3} cy={4} r={3} fill="#E9F5D2" />
    </g>
  );
  if (p.tipo === "ajo") return <ellipse cx={x} cy={y} rx={6} ry={4} fill={AJO} stroke={AJO_OSC} strokeWidth={1.5} transform={`rotate(${r} ${x} ${y})`} />;
  return <ellipse cx={x} cy={y} rx={11} ry={3.5} fill={ENE} transform={`rotate(${r} ${x} ${y})`} />;
};

/** lo que hay dentro del bol (base del bol en 0,0) */
const Contenido: React.FC<{ t: number }> = ({ t }) => {
  const m = mix(t), hr = hRem(t), hy = hYog(t), s = sup(t);
  const cRem = mezcla("#5C0F35", ROSA, m), cYog = mezcla(YOG, ROSA, m);
  const R = rnd(8);
  const hebras = Array.from({ length: 22 }, () => ({ x: (R() - 0.5) * 260, y: R(), r: R() * 60 - 30 }));
  const ajoVisible = 1 - k(t, T_REM0, T_ROSA);
  return (
    <g>
      {hr > 1 && (
        <g>
          <rect x={-200} y={-hr} width={400} height={hr + 5} fill={cRem} />
          {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={-195 + i * 30} cy={-hr} r={16} fill={cRem} />)}
          {hebras.map((h, i) => (
            <path key={i} d={`M${h.x - 12} ${-hr * h.y} q12 -8 24 0`} stroke={REM_LUZ} strokeWidth={4} fill="none" strokeLinecap="round" opacity={(1 - m) * 0.8} transform={`rotate(${h.r} ${h.x} ${-hr * h.y})`} />
          ))}
        </g>
      )}
      {hy > 1 && (
        <g>
          <rect x={-200} y={s} width={400} height={hy + 2} fill={cYog} />
          <ellipse cx={0} cy={s} rx={170} ry={12} fill={mezcla("#FFFFFF", "#F07DAE", m)} />
          {/* vetas rosas mientras se remueve */}
          {remueve(t) > 0 && m < 0.95 && [0, 1, 2].map((i) => (
            <path key={i} d={`M${-150 + i * 40} ${s + 12 + i * 14} q60 -18 120 0 t120 0`} stroke={ROSA} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.85 * (1 - m)}
              transform={`translate(${((t * 260 + i * 70) % 140) - 70} 0)`} />
          ))}
        </g>
      )}
      {TROZOS.map((p, i) => {
        if (p.tipo === "ajo" && ajoVisible <= 0) return null;
        const q = posTrozo(t, p, i);
        if (q.u <= 0) return null;
        return <g key={i} opacity={p.tipo === "ajo" ? ajoVisible : 1}><DibTrozo p={p} x={q.x} y={q.y} t={t} /></g>;
      })}
    </g>
  );
};
/** el bol con todo dentro y los trozos que aún van por el aire (por encima del borde) */
const Bol: React.FC<{ t: number; x?: number; frio?: number }> = ({ t, x = BX, frio = 0 }) => (
  <g>
    <BolVidrio x={x} ancho={BOL_W} id="bolch"><Contenido t={t} /></BolVidrio>
    {frio > 0 && (
      <g transform={`translate(${x} ${TOPE})`} opacity={frio}>
        {[-120, -40, 60, 130].map((dx, i) => <circle key={i} cx={dx} cy={-60 - (i % 2) * 70} r={7} fill="#EAF6FF" opacity={0.7} />)}
        <path d={`M-150 -170 Q-140 -40 -100 -14`} stroke="#DFF1FF" strokeWidth={14} opacity={0.5} fill="none" strokeLinecap="round" />
      </g>
    )}
    <g transform={`translate(${x} ${TOPE})`}>
      {TROZOS.map((p, i) => {
        const q = posTrozo(t, p, i);
        if (q.u <= 0 || q.u >= 0.85) return null;
        return <DibTrozo key={i} p={p} x={q.x} y={q.y} t={t} />;
      })}
    </g>
  </g>
);

// ---------- ingredientes de perfil (base en y = 0) ----------
const Remolacha: React.FC = () => (
  <g>
    <Apoyo x={0} y={-6} ancho={190} />
    {[-28, 0, 26].map((a, i) => (
      <g key={i} transform={`rotate(${a} 0 -190)`}>
        <path d="M0 -190 L0 -300" stroke="#B2275F" strokeWidth={9} strokeLinecap="round" />
        <path d="M0 -270 C-46 -300 -40 -360 0 -390 C40 -360 46 -300 0 -270Z" fill="#3F8A3A" />
        <path d="M0 -272 L0 -380" stroke="#B2275F" strokeWidth={4} />
      </g>
    ))}
    <path d="M60 -30 Q120 -10 150 -40" stroke={REM_OSC} strokeWidth={8} fill="none" strokeLinecap="round" />
    <circle cx={0} cy={-105} r={105} fill={REM} />
    <path d="M-60 -170 Q0 -215 60 -170" fill={REM_OSC} opacity={0.6} />
    <ellipse cx={-40} cy={-140} rx={30} ry={18} fill="#fff" opacity={0.22} />
    <path d="M-70 -70 q20 10 40 0 M20 -50 q20 10 40 0" stroke={REM_OSC} strokeWidth={4} fill="none" opacity={0.6} />
  </g>
);
const Pepino: React.FC = () => (
  <g transform="rotate(-8 0 0)">
    <Apoyo x={0} y={-6} ancho={130} />
    <rect x={-48} y={-330} width={96} height={330} rx={48} fill={PEP_OSC} />
    {[-24, 0, 24].map((d) => <rect key={d} x={d - 5} y={-305} width={10} height={280} rx={5} fill={PEP_MED} opacity={0.7} />)}
    {[[-30, -250], [20, -190], [-10, -120], [28, -70]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={4} fill="#CFE5A8" />)}
    <rect x={-8} y={-350} width={16} height={26} rx={6} fill="#6B5A2E" />
  </g>
);
const TarroYogur: React.FC = () => (
  <g>
    <Apoyo x={0} y={-6} ancho={200} />
    <path d="M-100 -230 L100 -230 L82 0 L-82 0 Z" fill="#FFFFFF" />
    <rect x={-96} y={-160} width={192} height={60} fill="#4C82C9" />
    <path d="M-60 -130 q30 -22 60 0 t60 0" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
    <path d="M-80 -230 Q-40 -290 0 -262 Q40 -300 80 -230 Z" fill={YOG} />
    <rect x={-108} y={-240} width={216} height={18} rx={9} fill="#E6E1D6" />
  </g>
);
const AjoPerfil: React.FC = () => (
  <g>
    <Apoyo x={0} y={-6} ancho={180} />
    {[-20, 10, 40].map((d, i) => <path key={i} d={`M${d - 10} -2 l-8 14 M${d} -2 l0 16 M${d + 10} -2 l8 14`} stroke="#C8B994" strokeWidth={3} />)}
    <path d="M0 -250 C10 -200 110 -170 105 -80 C100 -10 50 0 0 0 C-50 0 -100 -10 -105 -80 C-110 -170 -10 -200 0 -250Z" fill={AJO} stroke={AJO_OSC} strokeWidth={4} />
    <path d="M0 -230 C-30 -170 -45 -90 -30 -6 M0 -230 C30 -170 45 -90 30 -6 M0 -230 L0 -2" stroke={AJO_OSC} strokeWidth={4} fill="none" />
    <ellipse cx={-55} cy={-110} rx={18} ry={40} fill="#fff" opacity={0.5} />
  </g>
);
const Eneldo: React.FC = () => {
  const R = rnd(5);
  return (
    <g>
      <Apoyo x={0} y={-6} ancho={150} />
      {[-40, -15, 10, 34].map((dx, j) => (
        <g key={j}>
          <path d={`M${dx * 0.4} -40 Q${dx * 0.8} -200 ${dx * 1.6} -${300 + (j % 2) * 30}`} stroke={ENE_OSC} strokeWidth={6} fill="none" strokeLinecap="round" />
          {Array.from({ length: 8 }, (_, i) => {
            const u = 0.35 + i * 0.08, x = lerp(dx * 0.4, dx * 1.6, u * u), y = -40 - (260 + (j % 2) * 30) * u, l = 30 + R() * 18;
            return <path key={i} d={`M${x} ${y} q${l * 0.5} -6 ${l} -${l * 0.6} M${x} ${y} q-${l * 0.5} -6 -${l} -${l * 0.6}`} stroke={i % 2 ? ENE : "#86B34E"} strokeWidth={4} fill="none" strokeLinecap="round" />;
          })}
        </g>
      ))}
      {/* vasito con agua */}
      <path d="M-62 -160 L62 -160 L52 0 L-52 0 Z" fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={5} />
      <path d="M-58 -110 L58 -110 L52 -4 L-52 -4 Z" fill={F.agua} opacity={0.5} />
    </g>
  );
};
const LimonPerfil: React.FC = () => (
  <g>
    <Apoyo x={0} y={-6} ancho={220} />
    <ellipse cx={-118} cy={-95} rx={14} ry={11} fill={LIM_OSC} />
    <ellipse cx={118} cy={-95} rx={12} ry={10} fill={LIM_OSC} />
    <ellipse cx={0} cy={-95} rx={120} ry={95} fill={LIM} />
    <ellipse cx={-40} cy={-140} rx={42} ry={18} fill="#fff" opacity={0.35} />
  </g>
);
/** medio limón con el corte hacia abajo (para exprimir) */
const MedioLimon: React.FC<{ x: number; y: number; aprieta?: number }> = ({ x, y, aprieta = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${1 + 0.08 * aprieta} ${1 - 0.18 * aprieta})`}>
    <path d="M-100 0 A100 90 0 0 1 100 0 Z" fill={LIM} />
    <ellipse cx={0} cy={-90} rx={12} ry={9} fill={LIM_OSC} />
    <rect x={-100} y={-6} width={200} height={16} rx={8} fill={LIM_LUZ} />
    <ellipse cx={-35} cy={-50} rx={30} ry={14} fill="#fff" opacity={0.35} />
  </g>
);

// ---------- s02 · ingredientes: dos tandas; la remolacha, «menos uno», entra la última en el centro ----------
const TANDA1 = [
  { C: Pepino, x: 230, a: T_ING0, nombre: "PEPINO" },
  { C: TarroYogur, x: 540, a: T_ING0 + 0.25, nombre: "YOGUR NATURAL" },
  { C: AjoPerfil, x: 850, a: T_ING0 + 0.5, nombre: "AJO" },
];
const TANDA2 = [
  { C: Eneldo, x: 220, a: T_ENE_I, nombre: "ENELDO" },
  { C: LimonPerfil, x: 860, a: T_LIM_I, nombre: "LIMÓN" },
  { C: Remolacha, x: 540, a: T_REM_I, nombre: "REMOLACHA COCIDA" },
];
const S02: React.FC<{ t: number }> = ({ t }) => {
  const sale = io(k(t, T_SALE, T_SALE + 0.35));
  const todos = [...TANDA1, ...TANDA2].filter((g) => t >= g.a).sort((a, b) => a.a - b.a);
  const ultimo = todos.length ? todos[todos.length - 1].nombre : TANDA1[0].nombre;
  const brillo = pop(t, T_REM_I, 0.4);
  return (
    <Frente t={t} id="s02" base={1} z={0.04} encima={<Chip t={t} at={T_ING0 + 0.1} texto={ultimo} />}>
      {sale < 1 && TANDA1.map((g, i) => {
        const p = pop(t, g.a, 0.35);
        if (p <= 0) return null;
        return <g key={i} transform={`translate(${g.x - 1150 * sale} ${TOPE}) scale(${p})`}><g transform="scale(1.05)"><g.C /></g></g>;
      })}
      {brillo > 0 && <ellipse cx={540} cy={TOPE - 140} rx={230 * brillo} ry={200 * brillo} fill={ROSA} opacity={0.25} />}
      {TANDA2.map((g, i) => {
        const p = pop(t, g.a, 0.35);
        if (p <= 0) return null;
        const entra = io(k(t, g.a - 0.05, g.a + 0.25));
        return <g key={i} transform={`translate(${g.x + 500 * (1 - entra) * (g.x < 540 ? -1 : 1) * (g.x === 540 ? 0 : 1)} ${TOPE}) scale(${p * (g.x === 540 ? 1.1 : 1)})`}><g.C /></g>;
      })}
    </Frente>
  );
};

// ---------- s03 · rallar la remolacha en el bol; «tiñe» mancha el paño blanco ----------
const Rallador: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(-10)`}>
    <rect x={-80} y={-280} width={160} height={280} rx={12} fill={F.acero} stroke={F.aceroOsc} strokeWidth={5} />
    {Array.from({ length: 24 }, (_, i) => <ellipse key={i} cx={-48 + (i % 4) * 32} cy={-245 + Math.floor(i / 4) * 40} rx={9} ry={5} fill={F.aceroOsc} />)}
    <rect x={-50} y={-330} width={100} height={30} rx={14} fill="#2E2E33" />
    <rect x={-10} y={-305} width={20} height={30} fill={F.aceroOsc} />
  </g>
);
const S03: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s03");
  const RX = 520, RY = TOPE - 215;
  const ralla = k(t, T_RALLA, T_RALLA_FIN - 0.3);
  const rallador = 1 - io(k(t, T_RALLA_FIN - 0.2, T_RALLA_FIN + 0.3));
  const baja = io(k(t, e.s - 0.4, e.s + 0.15));
  const ry = lerp(-700, 0, baja) - 700 * (1 - rallador);
  const roza = ralla > 0 && ralla < 1 ? Math.abs(vaiven(t, 2.2)) : 0;
  const mancha = outC(k(t, T_TINE, T_TINE + 0.6));
  const R = rnd(13);
  const hebras = Array.from({ length: 40 }, (_, i) => ({ a: T_RALLA + (i / 40) * (T_RALLA_FIN - T_RALLA - 0.3), dx: (R() - 0.5) * 120, rot: R() * 180 }));
  return (
    <Frente t={t} id="s03" cx={600} base={1.3} z={0.07} encima={<>
      <Chip t={t} at={T_CHIP_REM} texto="2 REMOLACHAS" hasta={T_NORMAL - 0.2} />
      <Chip t={t} at={T_NORMAL} texto="ES NORMAL" />
    </>}>
      {/* paño blanco doblado */}
      <g transform={`translate(830 ${TOPE})`}>
        <Apoyo x={0} ancho={190} />
        <rect x={-95} y={-60} width={190} height={60} rx={10} fill="#F4F1EA" />
        <rect x={-95} y={-34} width={190} height={8} fill="#C9D6E6" />
        <rect x={-95} y={-20} width={190} height={5} fill="#C9D6E6" />
        {mancha > 0 && <path d={`M-30 -60 q20 ${-8 * mancha} 40 0 q14 ${30 * mancha} -6 ${46 * mancha} q-30 ${8 * mancha} -36 -20 z`} fill={REM} opacity={0.85} />}
        {mancha > 0 && <ellipse cx={-6} cy={-52} rx={42 * mancha} ry={10 * mancha} fill={REM} opacity={0.7} />}
      </g>
      <Bol t={t} x={RX} />
      {/* hebras que caen del rallador */}
      {hebras.map((h, i) => {
        const u = k(t, h.a, h.a + 0.35);
        if (u <= 0 || u >= 1) return null;
        return <path key={i} d="M-10 0 q10 -6 20 0" transform={`translate(${RX + 20 + h.dx * u} ${lerp(RY + 10, TOPE - 70, u)}) rotate(${h.rot})`} stroke={REM_LUZ} strokeWidth={6} fill="none" strokeLinecap="round" />;
      })}
      {rallador > 0 && (
        <g transform={`translate(0 ${ry})`}>
          <Rallador x={RX + 20} y={RY} />
          {ralla < 1 && (
            <g transform={`translate(${RX + 20 - 0.17 * (90 + 130 * roza)} ${RY - 10 - (90 + 130 * roza)})`}>
              <circle r={70 - 26 * ralla} fill={REM} />
              <ellipse cx={-20} cy={-26} rx={18} ry={10} fill="#fff" opacity={0.2} />
            </g>
          )}
        </g>
      )}
    </Frente>
  );
};

// ---------- s04 · cubitos de pepino caen sobre lo morado; en «raro» asoma el yogur ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const asoma = io(k(t, T_RARO - 0.35, T_RARO + 0.1));
  return (
    <Frente t={t} id="s04" cx={560} base={1.55} z={0.08} encima={<Chip t={t} at={T_PEP} texto="1 PEPINO" />}>
      <Bol t={t} />
      {/* pepino entero a un lado, ya cortado por la punta */}
      <g transform={`translate(260 ${TOPE})`}>
        <Apoyo x={0} ancho={170} />
        <rect x={-90} y={-58} width={170} height={58} rx={29} fill={PEP_OSC} />
        <rect x={-80} y={-46} width={150} height={8} rx={4} fill={PEP_MED} />
        <ellipse cx={80} cy={-29} rx={12} ry={29} fill={PEP} stroke={PEP_OSC} strokeWidth={4} />
      </g>
      {asoma > 0 && <g transform={`translate(${lerp(1180, 860, asoma)} ${TOPE}) scale(0.8)`}><TarroYogur /></g>}
    </Frente>
  );
};

// ---------- s05 · yogur blanco en capa sobre lo morado y el ajo picado ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const jar = io(k(t, T_YOG - 0.45, T_YOG - 0.05)) * (1 - io(k(t, T_YOG + 1.15, T_YOG + 1.45)));
  const giro = 105 * io(k(t, T_YOG - 0.25, T_YOG + 0.1));
  const jx = lerp(1250, 830, jar), jy = 600;
  return (
    <Frente t={t} id="s05" cx={560} base={1.45} z={0.06} encima={
      <Chip t={t} at={T_YOG} texto={t < T_AJO ? "2 TAZAS DE YOGUR" : "1 DIENTE DE AJO"} />}>
      <Bol t={t} />
      {jar > 0 && <Jarra x={jx} y={jy} giro={giro} nivel={1 - k(t, T_YOG + 0.1, T_YOG + 1.1)} color={YOG} ancho={150} alto={190} asa />}
      {giro > 90 && <ChorroF x1={jx - 185} y1={jy + 40} x2={BX + 10} y2={TOPE - 110} u={k(t, T_YOG + 0.05, T_YOG + 1.15)} color={YOG} ancho={30} />}
      <Cucharita t={t} at={T_AJO} x={600} y={730} color={AJO} />
    </Frente>
  );
};

// ---------- s06 · medio limón exprime unas gotas y cae el eneldo picado ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const lx = 560, ly = 640;
  const ent = io(k(t, esc("s06").s - 0.3, T_LIM - 0.05)), salir = io(k(t, T_ENE - 0.35, T_ENE));
  const aprieta = t > T_LIM && t < T_LIM + 0.9 ? Math.abs(vaiven(t, 2.5)) : 0;
  return (
    <Frente t={t} id="s06" cx={540} base={1.6} z={0.07} encima={
      <Chip t={t} at={T_LIM} texto={t < T_ENE ? "MEDIO LIMÓN" : "1 PUÑADO DE ENELDO"} />}>
      <Bol t={t} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = T_LIM + i * 0.11, u = k(t, a, a + 0.35);
        if (u <= 0 || u >= 1) return null;
        return <ellipse key={i} cx={lx + (i % 3 - 1) * 14} cy={lerp(ly + 12, TOPE + sup(t) - 4, u * u)} rx={7} ry={11} fill={LIM_LUZ} opacity={0.9} />;
      })}
      {salir < 1 && <MedioLimon x={lx} y={lerp(-200, ly, ent) - 800 * salir} aprieta={aprieta} />}
    </Frente>
  );
};

// ---------- s07 · remover: de blanco a rosa chicle de golpe; luego 1 hora en la nevera y listo ----------
const Reloj: React.FC<{ x: number; y: number; u: number }> = ({ x, y, u }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={150} fill={F.crema} stroke={F.chipBorde} strokeWidth={14} />
    <circle r={150} fill="none" stroke="#2B2420" strokeWidth={4} />
    {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-4} y={-136} width={8} height={i % 3 ? 14 : 24} fill="#5A4A3E" transform={`rotate(${i * 30})`} />)}
    <path d={`M0 0 L0 -112 A112 112 0 ${u > 0.5 ? 1 : 0} 1 ${112 * Math.sin(u * 2 * Math.PI)} ${-112 * Math.cos(u * 2 * Math.PI)} Z`} fill={C.verde} opacity={u > 0 && u < 1 ? 0.35 : u >= 1 ? 0.35 : 0} />
    <rect x={-6} y={-70} width={12} height={74} rx={6} fill="#2B2420" transform={`rotate(${30 * u})`} />
    <rect x={-4} y={-118} width={8} height={122} rx={4} fill="#C9483B" transform={`rotate(${360 * u})`} />
    <circle r={12} fill="#2B2420" />
  </g>
);
const Copo: React.FC<{ x: number; y: number; s: number }> = ({ x, y, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[0, 60, 120].map((a) => <rect key={a} x={-3} y={-24} width={6} height={48} rx={3} fill="#EAF6FF" transform={`rotate(${a})`} />)}
  </g>
);
const S07: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_FRIO) {
    const r = remueve(t), sx = BX + 90 * Math.sin(t * 6) * r, top = TOPE + sup(t);
    return (
      <Frente t={t} id="s07" cx={540} base={1.6} z={0.08}>
        <Bol t={t} />
        {r > 0 && (
          <g>
            <rect x={sx - 12} y={lerp(-300, 380, k(t, T_REM0 - 0.1, T_REM0 + 0.2))} width={24} height={top + 10 - lerp(-300, 380, k(t, T_REM0 - 0.1, T_REM0 + 0.2))} rx={12} fill="#C99A63" />
            <ellipse cx={sx} cy={top + 2} rx={40} ry={8} fill="#fff" opacity={0.35} />
          </g>
        )}
        {k(t, T_ROSA - 0.1, T_ROSA + 0.6) > 0 && k(t, T_ROSA - 0.1, T_ROSA + 0.6) < 1 && (
          <circle cx={BX} cy={top + 20} r={90 + 90 * k(t, T_ROSA - 0.1, T_ROSA + 0.6)} fill="none" stroke={ROSA} strokeWidth={14 * (1 - k(t, T_ROSA - 0.1, T_ROSA + 0.6))} />
        )}
      </Frente>
    );
  }
  const u = k(t, T_FRIO + 0.1, T_LISTO);
  const frio = k(t, T_FRIO, T_FRIO + 0.6);
  return (
    <Frente t={t} id="s07" cx={540} base={1.05} z={0.05} luz={{ x: 540, y: 600 }} encima={
      <Chip t={t} at={T_FRIO + 0.15} texto="1 HORA EN LA NEVERA" barra={u} />}>
      <g transform={`translate(540 430) scale(${0.9 + 0.1 * pop(t, T_FRIO, 0.35)}) translate(-540 -430)`}>
        <Reloj x={540} y={430} u={u} />
      </g>
      <g transform={`translate(${BX} ${TOPE}) scale(1.25) translate(${-BX} ${-TOPE})`}>
        <Bol t={t} frio={frio} />
      </g>
      {[[300, 760, 0], [800, 700, 1], [250, 920, 2], [850, 900, 3]].map(([x, y, i]) => (
        <Copo key={i} x={x} y={y + 8 * Math.sin(t * 2 + i)} s={pop(t, T_FRIO + 0.15 + i * 0.12, 0.3)} />
      ))}
      <Listo t={t} at={T_LISTO} x={BX} y={TOPE - 140} />
    </Frente>
  );
};
void FONT_SANS; void clamp;

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...[...TANDA1, ...TANDA2].map((g) => ({ s: "pop" as Sfx, t: g.a + 0.05, v: 0.6 })),
  { s: "whoosh", t: T_SALE, v: 0.4 },
  { s: "rallar", t: T_RALLA, v: 0.7 }, { s: "pop", t: T_CHIP_REM, v: 0.5 }, { s: "pop", t: T_NORMAL, v: 0.5 },
  { s: "plato", t: T_PEP + 0.35, v: 0.5 }, { s: "pop", t: T_PEP, v: 0.5 }, { s: "whoosh", t: T_RARO - 0.3, v: 0.4 },
  { s: "chorrito", t: T_YOG + 0.05, v: 0.9 }, { s: "pop", t: T_AJO, v: 0.5 },
  { s: "chorrito", t: T_LIM, v: 0.5 }, { s: "pop", t: T_ENE, v: 0.5 },
  { s: "remover", t: T_REM0, v: 0.9 }, { s: "whoosh", t: T_ROSA - 0.15, v: 0.5 },
  { s: "tic", t: T_FRIO + 0.2, v: 0.6 }, { s: "ding", t: T_LISTO, v: 0.6 },
];
