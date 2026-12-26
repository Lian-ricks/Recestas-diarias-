// «Mercimek çorbası: crema turca de lentejas rojas con limón» · escenas de la receta (ingredientes y pasos).
import React from "react";
import {
  Mundo, Cam, Sombra, camara, golpeZoom, deriva, Mano, Fogon, Olla, Salsa, Trocitos, Tabla, Cuchillo, Planta, Trapo,
  Cuchara, Bol, Ing, Vapor, Chorro, Cae, Destello, Etiqueta, Burbujas, C, GUION, V, esc, en, k, io, outC, lerp, pop, anima, remolino, vaiven, rnd,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- colores de la receta ----------
const LENTEJA = "#D9734A", LENTEJA_OSC = "#B9552F", DORADO = "#E9A23B", DORADO_LUZ = "#F6C766";
const CEBOLLA = "#F3E7C9", ZANAHORIA = "#F08A2C", COMINO = "#8A5A2A", ZUMO = "#FFF3A6", ACEITE = "#E8C44A";
const AZULEJO = "#2F6F8F", AZULEJO_LUZ = "#4C8FAE";

/** mezcla dos colores #RRGGBB (u 0..1) */
const mezcla = (a: string, b: string, u: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return "#" + pa.map((v, i) => Math.round(lerp(v, pb[i], Math.min(1, Math.max(0, u)))).toString(16).padStart(2, "0")).join("");
};

// ---------- la cocina fija ----------
const OLLA = { x: 480, y: 780, r: 215 };
const CUENCO = { x: 800, y: 1280, r: 175 };

// ---------- momentos (todo sale de la voz) ----------
const E2 = esc("s02"), E3 = esc("s03"), E4 = esc("s04"), E5 = esc("s05"), E6 = esc("s06"), E7 = esc("s07");
const T_SOF = E3.s - 0.2, T_SOF_F = en("s03a", 0.3);                    // cae el picado al aceite
const T_REM = en("s03a", 0.32);                                         // remueve
const T_LEN = en("s04a", 0.12), T_LEN_F = en("s04a", 0.5);              // lentejas
const T_AGUA = en("s04a", 0.55), T_AGUA_F = E4.e + 0.15;                // agua
const T_HIERVE = E5.s;
const T_COM = en("s05a", 0.5), T_COM_F = en("s05a", 0.75);              // comino
const T_SAL = en("s05a", 0.8), T_SAL_F = V("s05a").e + 0.2;             // sal
const T_ROJO = V("s05b").s - 0.2, T_ROJO_F = V("s05b").e;              // el rojo se va
const T_TRIT = V("s06a").s - 0.05, T_TRIT_F = V("s06a").e;             // tritura
const T_LIM = en("s07a", 0.05), T_LISTO = en("s07a", 0.78);

// ---------- dibujos propios ----------
/** batidora de mano vista desde arriba: campana dentro de la olla y cuerpo que sale hacia abajo a la derecha */
const Batidora: React.FC<{ x: number; y: number; rot?: number; t: number; on?: boolean }> = ({ x, y, rot = 35, t, on }) => {
  const vib = on ? Math.sin(t * 90) * 2 : 0;
  return (
    <g transform={`translate(${x + vib} ${y}) rotate(${rot})`}>
      <Sombra x={0} y={200} rx={70} ry={230} o={0.22} />
      <rect x={-20} y={30} width={40} height={170} rx={14} fill={C.acero} />
      <rect x={-14} y={36} width={10} height={160} rx={5} fill={C.aceroLuz} opacity={0.8} />
      <circle r={62} fill={C.aceroOscuro} />
      <circle r={52} fill={C.acero} />
      {on && <g transform={`rotate(${t * 900})`}><rect x={-38} y={-6} width={76} height={12} rx={6} fill="#fff" opacity={0.5} /></g>}
      <rect x={-46} y={190} width={92} height={260} rx={44} fill="#F4F2EE" />
      <rect x={-34} y={200} width={20} height={230} rx={10} fill="#fff" opacity={0.8} />
      <rect x={-46} y={190} width={92} height={40} rx={20} fill={C.una} />
      <circle cx={0} cy={300} r={16} fill={on ? C.una : C.gris} />
    </g>
  );
};
/** jarra de agua de cristal, vista desde arriba (pico hacia la izquierda con rot = 0) */
const Jarra: React.FC<{ x: number; y: number; rot?: number; nivel?: number }> = ({ x, y, rot = 0, nivel = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <Sombra x={0} y={0} rx={100} o={0.2} />
    <path d="M-92 -26 L-140 0 L-92 26 Z" fill="#E6F0F4" />
    <rect x={80} y={-24} width={70} height={48} rx={22} fill="none" stroke="#DCE8EE" strokeWidth={16} />
    <circle r={100} fill="#EAF3F7" opacity={0.95} />
    <circle r={86 * nivel} fill="#BFD9E6" opacity={0.85} />
    <ellipse cx={-30} cy={-40} rx={40} ry={14} fill="#fff" opacity={0.7} transform="rotate(-30 -30 -40)" />
    <circle r={100} fill="none" stroke="#fff" strokeWidth={6} />
  </g>
);

/** lentejas rojas (granitos) que se van volviendo doradas y se deshacen al triturar */
const LENTEJAS = (() => {
  const R = rnd(53);
  return Array.from({ length: 150 }, () => { const a = R() * Math.PI * 2, d = Math.sqrt(R()) * 0.92; return { x: Math.cos(a) * d, y: Math.sin(a) * d, rot: R() * 180, s: 0.75 + R() * 0.5 }; });
})();
const Lentejas: React.FC<{ r: number; u?: number; cuece?: number; deshace?: number; giro?: number }> = ({ r, u = 1, cuece = 0, deshace = 0, giro = 0 }) => {
  const vis = Math.round(LENTEJAS.length * u), col = mezcla(LENTEJA, DORADO, cuece), osc = mezcla(LENTEJA_OSC, "#C98424", cuece);
  if (deshace >= 1) return null;
  return (
    <g transform={`rotate(${giro})`} opacity={1 - deshace}>
      {LENTEJAS.slice(0, vis).map((l, i) => {
        const sz = 11 * l.s * (r / 200) * (1 + 0.25 * cuece);
        return <g key={i} transform={`translate(${l.x * r} ${l.y * r}) rotate(${l.rot})`}><ellipse rx={sz} ry={sz * 0.8} fill={osc} /><ellipse cx={-1.5} cy={-1.5} rx={sz * 0.8} ry={sz * 0.6} fill={col} /></g>;
      })}
    </g>
  );
};
/** crema lisa con remolinos brillantes que giran */
const Crema: React.FC<{ r: number; giro: number; t: number; brillo?: number }> = ({ r, giro, t, brillo = 1 }) => (
  <g>
    <Salsa r={r} nivel={1} color={DORADO} t={t} seed={7} />
    <g transform={`rotate(${giro})`} opacity={0.55 * brillo}>
      {[0.3, 0.52, 0.74].map((f, i) => (
        <path key={i} d={`M${r * f} 0 A${r * f} ${r * f} 0 0 1 ${-r * f * 0.5} ${r * f * 0.86}`} fill="none" stroke={DORADO_LUZ} strokeWidth={10 - i * 2} strokeLinecap="round" transform={`rotate(${i * 120})`} />
      ))}
    </g>
  </g>
);

/** lo que hay en la olla en cada momento (función pura de t) */
const EnOlla: React.FC<{ t: number }> = ({ t }) => {
  const r = OLLA.r - 14;
  const agua = io(k(t, T_AGUA, T_AGUA_F));
  const cuece = io(k(t, T_ROJO, T_ROJO_F)) * 0.85 + 0.15 * k(t, T_HIERVE, T_ROJO);
  const tritura = io(k(t, T_TRIT, T_TRIT_F));
  const giroRem = t > T_REM && t < E4.s ? (t - T_REM) * 150 : t >= E4.s ? (E4.s - T_REM) * 150 : 0;
  const giroCrema = t > T_TRIT ? (t - T_TRIT) * 70 : 0;
  const caldo = mezcla(mezcla("#D9E7EE", "#DE7F55", k(t, T_AGUA_F - 0.2, T_HIERVE + 1)), DORADO, cuece);
  return (
    <g>
      {/* aceite caliente al fondo */}
      <circle r={r} fill="#B9C0C8" />
      <Salsa r={r} nivel={0.55} color={ACEITE} t={t} seed={3} brillo={false} />
      {/* sofrito: cebolla y zanahoria picadas */}
      {t > T_SOF && tritura < 1 && (
        <g transform={`rotate(${giroRem})`} opacity={1 - tritura}>
          <Trocitos r={150} n={70} u={k(t, T_SOF, T_SOF_F)} color={CEBOLLA} tam={16} forma="tira" seed={4} />
          <Trocitos r={150} n={50} u={k(t, T_SOF + 0.1, T_SOF_F + 0.1)} color={ZANAHORIA} tam={15} seed={9} />
        </g>
      )}
      {/* agua que cubre y se vuelve caldo */}
      {agua > 0 && <g opacity={0.35 + 0.6 * agua}><Salsa r={r} nivel={0.3 + 0.7 * agua} color={caldo} t={t} seed={5} /></g>}
      {/* lentejas */}
      {t > T_LEN && <Lentejas r={r * 0.9} u={outC(k(t, T_LEN, T_LEN_F))} cuece={cuece} deshace={tritura} giro={t * 6} />}
      {/* especias */}
      {t > T_COM && tritura < 1 && <g opacity={1 - tritura}><Trocitos r={140} n={60} u={k(t, T_COM, T_COM_F)} color={COMINO} tam={5} seed={14} /></g>}
      {t > T_SAL && tritura < 1 && <g opacity={1 - tritura}><Trocitos r={140} n={40} u={k(t, T_SAL, T_SAL_F)} color="#FFFFFF" tam={5} seed={21} /></g>}
      {/* crema */}
      {tritura > 0 && <g opacity={tritura}><Crema r={r} giro={giroCrema} t={t} brillo={tritura} /></g>}
      {t > T_HIERVE - 0.3 && tritura < 1 && <Burbujas t={t} r={r - 20} fuerza={0.8 * k(t, T_HIERVE - 0.3, T_HIERVE + 0.5) * (1 - tritura)} color="#FFE6C9" seed={8} />}
    </g>
  );
};
/** el cuenco de servir: ya servido tras el corte a s07, y el limón que cae */
const EnCuenco: React.FC<{ t: number }> = ({ t }) => {
  if (t < E7.s - 0.05) return null;
  const r = CUENCO.r * 0.84;
  return (
    <g>
      <Crema r={r} giro={30 + (t - E7.s) * 8} t={t} />
      <Trocitos r={70} n={24} color={COMINO} tam={5} seed={33} />
      {t > T_LIM && <Trocitos r={60} n={16} u={k(t, T_LIM + 0.3, T_LISTO)} color={ZUMO} tam={13} seed={23} />}
      <g transform="translate(40 -30)"><Trocitos r={30} n={6} color={C.hojaLuz} tam={9} forma="hoja" seed={2} /></g>
    </g>
  );
};

const Cocina: React.FC<{ t: number }> = ({ t }) => {
  const tritura = k(t, T_TRIT, T_TRIT_F);
  return (
    <g>
      <Trapo x={150} y={1290} rot={-8} w={260} h={200} />
      <Planta x={990} y={1680} t={t} />
      <Tabla x={330} y={1520} rot={3} w={440} h={270} />
      <Cuchillo x={360} y={1610} rot={-8} />
      <g transform="translate(380 1500)"><Trocitos r={60} n={14} u={t < T_SOF ? 1 : 0.25} color={ZANAHORIA} tam={11} seed={41} /></g>
      <g transform="translate(260 1490)"><Trocitos r={50} n={14} u={t < T_SOF ? 1 : 0.25} color={CEBOLLA} tam={12} forma="tira" seed={42} /></g>
      {t < T_LIM - 0.5 && <Ing tipo="limon" x={990} y={1060} s={0.75} rot={-70} />}
      {t > T_LISTO + 0.4 && <Ing tipo="limonMitad" x={1000} y={1080} s={0.75} />}
      <Fogon x={OLLA.x} y={OLLA.y} w={640} h={600} fuegos={[[0, 0, 235]]} on={[k(t, E3.s - 0.6, E3.s)]} />
      <Olla x={OLLA.x} y={OLLA.y} t={t} r={OLLA.r} agua={false}><EnOlla t={t} /></Olla>
      <Bol x={CUENCO.x} y={CUENCO.y} r={CUENCO.r} color={AZULEJO}><EnCuenco t={t} /></Bol>
      <circle cx={CUENCO.x} cy={CUENCO.y} r={CUENCO.r - 8} fill="none" stroke={AZULEJO_LUZ} strokeWidth={5} strokeDasharray="14 10" opacity={0.8} />
      <Vapor t={t} x={OLLA.x} y={OLLA.y - 40} fuerza={0.4 * k(t, E3.s, E3.s + 0.6) + 0.6 * k(t, T_HIERVE - 0.4, T_HIERVE + 0.6) - 0.3 * tritura} />
      <Vapor t={t} x={CUENCO.x} y={CUENCO.y - 30} ancho={160} fuerza={0.75 * k(t, E7.s - 0.05, E7.s + 0.5)} seed={4} />
    </g>
  );
};

const resp = (t: number, f = 0) => Math.sin(t * 2 + f) * 6;

// ---------- S02 · ingredientes ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const ings = GUION.ingredientes ?? [];
  const POS: [number, number, number][] = [[300, 500, -10], [790, 520, 8], [310, 730, -4], [790, 750, -6], [300, 960, 10], [790, 980, 0]];
  const ESC_S: Record<string, number> = { bol: 1.25, zanahoria: 0.95, sal: 1.2, limon: 1.3, cebolla: 1.3 };
  const cam = golpeZoom(deriva(camara(t, [{ t: E2.s - 0.3, cx: 540, cy: 760, z: 1.1 }, { t: E2.e, cx: 540, cy: 820, z: 1.0 }]), t, E2.s, E2.e, 0.03), t, [E2.s]);
  return (
    <Mundo cam={cam}>
      <Trapo x={540} y={1440} w={900} h={260} rot={-2} />
      {ings.slice(0, 6).map((g, i) => {
        const [x, y, r] = POS[i], at = E2.s - 0.6 + i * 0.22;
        const p = pop(t, at, 0.35);
        if (p <= 0) return null;
        return <Ing key={i} tipo={g.tipo} color={g.color} x={x} y={y + (1 - p) * 30} s={(ESC_S[g.tipo] ?? 1.2) * p} rot={r} />;
      })}
      {ings.slice(0, 6).map((g, i) => {
        const [x, y] = POS[i];
        return <Etiqueta key={`e${i}`} t={t} at={E2.s - 0.45 + i * 0.22} x={x + (i % 2 ? 20 : -20)} y={y - 70} texto={g.nombre} dx={i % 2 ? -30 : -130} dy={-40} />;
      })}
    </Mundo>
  );
};

// ---------- S03 · sofreír cebolla y zanahoria ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const cam: Cam = golpeZoom(deriva(camara(t, [{ t: E3.s, cx: OLLA.x + 20, cy: 860, z: 1.6 }, { t: E3.e, cx: OLLA.x, cy: 850, z: 1.7 }]), t, E3.s, E3.e, 0.03), t, [E3.s]);
  // mano izquierda vuelca un bol con el picado
  const b = anima(t, [{ t: E3.s - 0.3, x: OLLA.x - 120, y: OLLA.y + 60, inc: 1 }, { t: T_SOF_F, x: OLLA.x - 130, y: OLLA.y + 70, inc: 1 }, { t: T_SOF_F + 0.5, x: OLLA.x - 420, y: OLLA.y + 560, inc: 0 }]);
  const [dx, dy] = remolino(t, 55, 1.3);
  const rem = k(t, T_REM - 0.35, T_REM);
  const cu = { x: lerp(OLLA.x + 260, OLLA.x - 20 + dx, rem), y: lerp(OLLA.y + 420, OLLA.y + 10 + dy, rem) };
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_SOF} b={T_SOF_F - 0.1} x={OLLA.x - 40} y={OLLA.y + 10} ancho={180} color={CEBOLLA} tam={12} n={24} forma="tira" seed={12} />
      <Cae t={t} a={T_SOF + 0.05} b={T_SOF_F} x={OLLA.x - 20} y={OLLA.y + 20} ancho={170} color={ZANAHORIA} tam={12} n={20} seed={13} />
      {t < T_SOF_F + 0.5 && <>
        <Mano x={b.x - 150} y={b.y + 200 + resp(t)} rot={35} lado="izq" s={0.9} cierra={0.75} />
        <g transform={`translate(${b.x} ${b.y}) rotate(${25 * b.inc}) scale(${1 - 0.2 * b.inc} 1)`}>
          <Bol x={0} y={0} r={90} color="#E8E2D4"><g opacity={1 - 0.8 * k(t, T_SOF, T_SOF_F)}><Trocitos r={60} n={18} color={CEBOLLA} tam={11} forma="tira" seed={3} /><Trocitos r={60} n={14} color={ZANAHORIA} tam={11} seed={5} /></g></Bol>
        </g>
      </>}
      <Cuchara x={cu.x + 60} y={cu.y + 90} rot={55} />
      <Mano x={cu.x + 60 + 0.574 * 250} y={cu.y + 90 + 0.819 * 250 + resp(t, 1)} rot={-35} s={0.9} cierra={0.7} />
    </Mundo>
  );
};

// ---------- S04 · lentejas y agua ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const cam = golpeZoom(camara(t, [{ t: E4.s, cx: OLLA.x + 60, cy: 900, z: 1.25 }, { t: T_AGUA, cx: OLLA.x, cy: 880, z: 1.3 }, { t: E4.e, cx: OLLA.x - 30, cy: 880, z: 1.38 }]), t, [E4.s, T_AGUA], 0.04);
  const b = anima(t, [{ t: E4.s, x: OLLA.x + 430, y: OLLA.y + 520, inc: 0 }, { t: T_LEN - 0.05, x: OLLA.x + 210, y: OLLA.y + 40, inc: 0.2 }, { t: T_LEN + 0.15, x: OLLA.x + 200, y: OLLA.y + 30, inc: 1 }, { t: T_LEN_F, x: OLLA.x + 190, y: OLLA.y + 30, inc: 1 }, { t: T_LEN_F + 0.45, x: OLLA.x + 520, y: OLLA.y + 700, inc: 0.2 }]);
  const quedan = 1 - 0.9 * k(t, T_LEN, T_LEN_F);
  const j = anima(t, [{ t: T_AGUA - 0.6, x: OLLA.x - 560, y: OLLA.y + 500, inc: 0 }, { t: T_AGUA, x: OLLA.x - 300, y: OLLA.y + 60, inc: 1 }, { t: E4.e + 0.3, x: OLLA.x - 300, y: OLLA.y + 60, inc: 1 }]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_LEN} b={T_LEN_F - 0.1} x={OLLA.x + 40} y={OLLA.y + 10} ancho={220} color={LENTEJA} tam={14} n={60} seed={17} />
      {t < T_LEN_F + 0.45 && <>
        <Mano x={b.x + 150} y={b.y + 190 + resp(t)} rot={-35} s={0.9} cierra={0.75} />
        <g transform={`translate(${b.x} ${b.y}) rotate(${-25 * b.inc}) scale(${1 - 0.2 * b.inc} 1)`}>
          <Bol x={0} y={0} r={105} color="#E8E2D4"><g transform={`scale(${quedan})`}><Lentejas r={90} /></g></Bol>
        </g>
      </>}
      {t > T_AGUA - 0.6 && <>
        <Chorro x1={j.x + 120} y1={j.y} x2={OLLA.x - 40} y2={OLLA.y + 10} u={k(t, T_AGUA + 0.05, T_AGUA_F + 0.4)} color="#CFE3EC" ancho={22} />
        <Mano x={j.x - 175} y={j.y + 140 + resp(t, 2)} rot={40} lado="izq" s={0.9} cierra={0.75} />
        <g transform={`translate(${j.x} ${j.y}) rotate(${180 - 20 * j.inc}) scale(${1 - 0.15 * j.inc} 1) translate(${-j.x} ${-j.y})`}>
          <Jarra x={j.x} y={j.y} nivel={1 - 0.5 * k(t, T_AGUA, T_AGUA_F)} />
        </g>
      </>}
    </Mundo>
  );
};

// ---------- S05 · hervir con comino y sal; el rojo se va ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const cam = golpeZoom(deriva(camara(t, [{ t: E5.s, cx: OLLA.x - 40, cy: 870, z: 1.15 }, { t: T_COM - 0.2, cx: OLLA.x, cy: 860, z: 1.4 }, { t: T_ROJO, cx: OLLA.x, cy: 860, z: 1.62 }, { t: E5.e, cx: OLLA.x, cy: 855, z: 1.75 }]), t, E5.s, E5.e, 0.03), t, [E5.s, T_ROJO], 0.05);
  // pellizco de comino y luego de sal (la mano entra por la derecha)
  const m = anima(t, [{ t: T_COM - 0.6, x: OLLA.x + 420, y: OLLA.y + 620, rot: -30 }, { t: T_COM - 0.1, x: OLLA.x + 120, y: OLLA.y + 160, rot: -30 }, { t: T_SAL - 0.1, x: OLLA.x + 150, y: OLLA.y + 190, rot: -32 }, { t: T_SAL_F, x: OLLA.x + 140, y: OLLA.y + 180, rot: -30 }, { t: T_SAL_F + 0.5, x: OLLA.x + 460, y: OLLA.y + 700, rot: -25 }]);
  const frota = vaiven(t, 5) * 0.08;
  const punta = { x: m.x + Math.sin((m.rot * Math.PI) / 180) * 170, y: m.y - Math.cos((m.rot * Math.PI) / 180) * 170 };
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_COM} b={T_COM_F} x={punta.x} y={punta.y + 30} ancho={90} color={COMINO} tam={6} n={40} seed={19} />
      <Cae t={t} a={T_SAL} b={T_SAL_F} x={punta.x} y={punta.y + 30} ancho={80} color="#FFFFFF" tam={6} n={35} seed={27} />
      {t > T_COM - 0.6 && t < T_SAL_F + 0.5 && <Mano x={m.x} y={m.y + resp(t)} rot={m.rot} s={0.9} cierra={0.8 + frota} pulgar={0.8} />}
      <Destello t={t} at={T_ROJO_F - 0.4} x={OLLA.x - 70} y={OLLA.y - 60} s={1.1} />
    </Mundo>
  );
};

// ---------- S06 · triturar hasta que quede cremosa ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const corte = V("s06b").s - 0.1;
  const cam = golpeZoom(deriva(camara(t, [{ t: E6.s, cx: OLLA.x + 60, cy: 920, z: 1.3 }, { t: corte, cx: OLLA.x + 40, cy: 900, z: 1.4 }, { t: corte + 0.01, cx: OLLA.x, cy: 860, z: 1.7 }, { t: E6.e, cx: OLLA.x, cy: 860, z: 1.8 }]), t, E6.s, E6.e, 0.02), t, [E6.s, corte]);
  if (t < corte) {
    const [dx, dy] = remolino(t, 50, 0.9);
    const entra = outC(k(t, E6.s - 0.2, T_TRIT + 0.15));
    const bx = lerp(OLLA.x + 380, OLLA.x + 10 + dx, entra), by = lerp(OLLA.y + 500, OLLA.y - 10 + dy, entra);
    const rot = -35, d = (rot * Math.PI) / 180;
    return (
      <Mundo cam={cam}>
        <Cocina t={t} />
        <Mano x={OLLA.x - OLLA.r - 30} y={OLLA.y + 150 + resp(t, 1)} rot={30} s={0.85} lado="izq" cierra={0.7} />
        <Batidora x={bx} y={by} rot={rot} t={t} on={t > T_TRIT} />
        <Mano x={bx - Math.sin(d) * 450} y={by + Math.cos(d) * 450 + resp(t)} rot={rot} s={0.95} cierra={0.85} />
      </Mundo>
    );
  }
  // en Turquía: cucharón que levanta la crema y la deja caer en cinta
  const [dx, dy] = remolino(t, 40, 0.6);
  const sube = 0.5 + 0.5 * Math.sin((t - corte) * 3.2);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Chorro x1={OLLA.x + 40 + dx - 60} y1={OLLA.y + dy - 118} x2={OLLA.x - 40} y2={OLLA.y + 40} u={0.2 + 0.6 * ((t - corte) * 0.5 % 1)} color={DORADO} ancho={16} />
      <g transform={`translate(0 ${-sube * 14})`}>
        <Cuchara x={OLLA.x + 40 + dx} y={OLLA.y + dy} rot={60} acero />
        <Mano x={OLLA.x + 40 + dx + 0.5 * 320} y={OLLA.y + dy + 0.866 * 320 + resp(t)} rot={-30} s={0.95} cierra={0.8} />
      </g>
    </Mundo>
  );
};

// ---------- S07 · limón exprimido en el cuenco y listo ----------
const S07: React.FC<{ t: number }> = ({ t }) => {
  const cam = golpeZoom(camara(t, [{ t: E7.s, cx: CUENCO.x - 40, cy: 1360, z: 1.35 }, { t: T_LISTO, cx: CUENCO.x - 30, cy: 1350, z: 1.45 }, { t: E7.e, cx: CUENCO.x - 20, cy: 1345, z: 1.55 }]), t, [E7.s, T_LISTO]);
  const apr = k(t, T_LIM, T_LISTO - 0.1);
  const sale = io(k(t, T_LISTO, T_LISTO + 0.45));
  const g = Math.sin(t * 9) * 3 * (1 - sale);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_LIM + 0.15} b={T_LISTO} x={CUENCO.x - 10} y={CUENCO.y - 10} ancho={80} color={ZUMO} tam={14} n={16} seed={29} />
      <g transform={`translate(${sale * 400} ${sale * 500})`}>
          <Ing tipo="limonMitad" x={CUENCO.x + 20 + g} y={CUENCO.y - 40} s={1.0 - 0.12 * apr} rot={20 + g} />
        <Mano x={CUENCO.x + 150} y={CUENCO.y + 100 + resp(t)} rot={-40} s={0.8} cierra={0.45 + 0.45 * apr} />
      </g>
      <g transform={`translate(${-sale * 300} ${sale * 400})`}>
        <Mano x={CUENCO.x - 250} y={CUENCO.y + 170 + resp(t, 1)} rot={40} s={0.8} lado="izq" cierra={0.3} />
      </g>
      <Destello t={t} at={T_LISTO} x={CUENCO.x - 50} y={CUENCO.y - 50} s={1.4} />
      <Destello t={t} at={T_LISTO + 0.15} x={CUENCO.x + 60} y={CUENCO.y + 30} s={1} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...(GUION.ingredientes ?? []).slice(0, 6).map((_, i) => ({ s: "pop" as Sfx, t: Math.max(E2.s, E2.s - 0.6 + i * 0.22), v: 0.7 })),
  { s: "chisporroteo", t: T_SOF + 0.1, v: 1 },
  { s: "remover", t: T_REM, v: 0.9 },
  { s: "whoosh", t: T_LEN - 0.1, v: 0.6 },
  { s: "chorrito", t: T_AGUA + 0.05, v: 1 },
  { s: "hervor", t: T_HIERVE, v: 1 },
  { s: "molinillo", t: T_COM, v: 0.6 },
  { s: "tic", t: T_SAL, v: 0.6 },
  { s: "whoosh", t: T_ROJO, v: 0.5 },
  { s: "remover", t: T_TRIT, v: 1.1 },
  { s: "remover", t: V("s06b").s, v: 0.7 },
  { s: "chorrito", t: T_LIM + 0.15, v: 0.8 },
  { s: "ding", t: T_LISTO, v: 0.9 },
];
