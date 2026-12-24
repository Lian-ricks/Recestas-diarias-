// «Ful medames: habas guisadas con limón y comino» · escenas de la receta (ingredientes y pasos).
import React from "react";
import {
  Mundo, Cam, camara, golpeZoom, deriva, Mano, Fogon, Olla, Salsa, Trocitos, Tabla, Cuchillo, Planta, Trapo,
  Cuchara, Tenedor, Bol, Ing, Vapor, Chorro, Cae, Destello, Etiqueta, Burbujas, C, GUION, V, esc, en, k, io, outC, lerp, pop, anima, vaiven, rnd,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- colores de la receta ----------
const HABA = "#8A6A3B", HABA_LUZ = "#B48D55", HABA_OSC = "#5E4424";
const CALDO = "#A88456", PURE = "#C4A36C", COMINO = "#7A4E22", AJO = "#F7EFD8", ZUMO = "#FFF3A6", ACEITE = "#D9B532";

// ---------- la cocina fija ----------
const OLLA = { x: 340, y: 820, r: 190 };
const BOL = { x: 850, y: 870, r: 165 };

// ---------- momentos (todo sale de la voz) ----------
const E2 = esc("s02"), E3 = esc("s03"), E4 = esc("s04"), E5 = esc("s05"), E6 = esc("s06");
const T_FUEGO = E3.s;
const T_ECHA = en("s03a", 0.3), T_ECHA_F = T_ECHA + 0.9;
const T_APL = en("s04a", 0.1), T_APL_F = en("s04a", 0.62);
const T_AJO = en("s05a", 0.1), T_COM = en("s05a", 0.4), T_LIM = en("s05a", 0.78);
const T_SIRVE = E6.s, T_SIRVE_F = E6.s + 0.45;
const T_TOM = en("s06a", 0.14), T_ACE = en("s06a", 0.45), T_ACE_F = en("s06a", 0.78), T_LISTO = en("s06a", 0.86);

// ---------- habas (dibujo propio) ----------
const HABAS = (() => {
  const R = rnd(77);
  return Array.from({ length: 48 }, () => {
    const a = R() * Math.PI * 2, d = Math.sqrt(R()) * 0.88;
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, rot: R() * 180, s: 0.8 + R() * 0.45 };
  });
})();
/** habas guisadas: caldo, puré en la mitad izquierda (`pure` 0..1) y habas enteras */
const Habas: React.FC<{ r: number; u?: number; pure?: number; giro?: number; t?: number }> = ({ r, u = 1, pure = 0, giro = 0, t = 0 }) => {
  const vis = Math.round(HABAS.length * u), tam = 19 * (r / 170);
  return (
    <g transform={`rotate(${giro})`}>
      <Salsa r={r} nivel={0.25 + 0.75 * u} color={CALDO} t={t} seed={5} />
      {pure > 0 && (
        <g opacity={Math.min(1, pure * 1.4)}>
          <path d={`M0 ${-r} A${r} ${r} 0 0 0 0 ${r} Q${r * 0.18} ${r * 0.5} ${r * 0.05} 0 Q${-r * 0.1} ${-r * 0.5} 0 ${-r} Z`} fill={PURE} transform={`scale(${0.6 + 0.4 * pure})`} />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} d={`M${-r * 0.75 + i * r * 0.12} ${-r * 0.35 + (i % 2) * 30} l${r * 0.08} ${r * 0.3}`} stroke={HABA_OSC} strokeWidth={4} strokeLinecap="round" opacity={0.35 * pure} />
          ))}
          <ellipse cx={-r * 0.45} cy={-r * 0.3} rx={r * 0.2} ry={r * 0.07} fill="#fff" opacity={0.18} transform={`rotate(-30 ${-r * 0.45} ${-r * 0.3})`} />
        </g>
      )}
      {HABAS.slice(0, vis).map((h, i) => {
        const x = h.x * r, y = h.y * r, aplasta = x < -r * 0.05 ? pure : 0;
        if (aplasta >= 0.98) return null;
        const sz = tam * h.s * (1 - aplasta);
        return (
          <g key={i} transform={`translate(${x} ${y}) rotate(${h.rot})`}>
            <ellipse rx={sz} ry={sz * 0.7} fill={HABA} />
            <ellipse cx={-sz * 0.25} cy={-sz * 0.2} rx={sz * 0.45} ry={sz * 0.25} fill={HABA_LUZ} opacity={0.8} />
            <path d={`M${sz * 0.55} ${-sz * 0.3} q${sz * 0.2} ${sz * 0.3} 0 ${sz * 0.6}`} stroke={HABA_OSC} strokeWidth={3} fill="none" strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

/** espiral de aceite de oliva (progreso p 0..1) */
const Espiral: React.FC<{ p: number; r: number }> = ({ p, r }) => {
  if (p <= 0) return null;
  const n = Math.max(2, Math.round(90 * p));
  const pts = Array.from({ length: n }, (_, i) => {
    const f = (i / 89) , a = f * Math.PI * 2 * 2.6, d = lerp(r, r * 0.12, f);
    return `${(Math.cos(a) * d).toFixed(1)},${(Math.sin(a) * d).toFixed(1)}`;
  }).join(" ");
  return (
    <g>
      <polyline points={pts} fill="none" stroke="#B8931F" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" opacity={0.45} />
      <polyline points={pts} fill="none" stroke={ACEITE} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" opacity={0.95} />
      <polyline points={pts} fill="none" stroke="#FFF2A8" strokeWidth={3} strokeLinecap="round" opacity={0.7} transform="translate(-2 -2)" />
    </g>
  );
};
const puntoEspiral = (p: number, r: number): [number, number] => {
  const a = p * Math.PI * 2 * 2.6, d = lerp(r, r * 0.12, p);
  return [Math.cos(a) * d, Math.sin(a) * d];
};

/** lo que hay en la olla en cada momento */
const EnOlla: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_ECHA) return null;
  const u = outC(k(t, T_ECHA, T_ECHA_F));
  const pure = io(k(t, T_APL, T_APL_F));
  const quedan = 1 - 0.55 * k(t, T_SIRVE, T_SIRVE_F);
  return (
    <g>
      <g transform={`scale(${quedan})`}><Habas r={OLLA.r - 14} u={u} pure={pure} t={t} /></g>
      {t > T_AJO && <Trocitos r={110} n={26} u={k(t, T_AJO, T_AJO + 0.5)} color={AJO} tam={9} seed={4} />}
      {t > T_COM && <Trocitos r={130} n={70} u={k(t, T_COM, T_COM + 0.8)} color={COMINO} tam={5} seed={14} />}
      {t > T_LIM && <Trocitos r={70} n={14} u={k(t, T_LIM + 0.3, V("s05b").e)} color={ZUMO} tam={14} seed={23} />}
      {t > T_ECHA + 0.4 && <Burbujas t={t} r={OLLA.r - 30} fuerza={0.35 * k(t, T_ECHA + 0.4, T_ECHA + 1.4)} color="#E9D8B5" seed={8} />}
    </g>
  );
};
/** lo que hay en el bol de servir */
const EnBol: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_SIRVE + 0.3) return null;
  const s = outC(k(t, T_SIRVE + 0.3, T_SIRVE_F + 0.2));
  return (
    <g>
      <g transform={`scale(${s * 1.15})`}>
        <Habas r={BOL.r * 0.84} pure={1} giro={40} t={t} />
        <Trocitos r={90} n={20} color={AJO} tam={8} seed={6} />
        <Trocitos r={110} n={50} color={COMINO} tam={5} seed={16} />
      </g>
      {t > T_TOM && <Trocitos r={95} n={34} u={k(t, T_TOM, T_TOM + 0.5)} color={C.tomate} tam={13} forma="tira" seed={31} />}
      <Espiral p={k(t, T_ACE, T_ACE_F)} r={110} />
    </g>
  );
};

const Cocina: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Trapo x={130} y={1250} rot={-8} w={260} h={200} />
    <Planta x={990} y={1640} t={t} />
    <Tabla x={330} y={1470} rot={3} w={440} h={270} />
    <Cuchillo x={360} y={1570} rot={-8} />
    <g transform="translate(400 1440)"><Trocitos r={70} n={30} u={1 - k(t, T_TOM - 0.6, T_TOM - 0.3) * 0.7} color={C.tomate} tam={14} forma="tira" seed={41} /></g>
    <g transform="translate(230 1450)"><Trocitos r={42} n={22} u={t < T_AJO - 0.6 ? 1 : 0.2} color={AJO} tam={9} seed={42} /></g>
    {(t < T_COM - 0.6 || t > T_COM + 1.4) && <Ing tipo="frasco" color={HABA_LUZ} x={760} y={1200} s={0.6} rot={-20} />}
    {(t < T_LIM - 0.6) && <Ing tipo="limonMitad" x={620} y={1250} s={0.8} />}
    {t > T_LIM + 0.9 && <Ing tipo="limonMitad" x={620} y={1250} s={0.7} rot={40} />}
    {(t < T_ACE - 0.6) && <Ing tipo="aceite" x={790} y={1420} s={0.8} rot={-70} />}
    <Fogon x={OLLA.x} y={OLLA.y} w={600} h={560} fuegos={[[0, 0, 215]]} on={[k(t, T_FUEGO, T_FUEGO + 0.5)]} />
    <Olla x={OLLA.x} y={OLLA.y} t={t} r={OLLA.r} agua={false}><EnOlla t={t} /></Olla>
    <Bol x={BOL.x} y={BOL.y} r={BOL.r} color="#B8663E"><EnBol t={t} /></Bol>
    <Vapor t={t} x={OLLA.x} y={OLLA.y - 40} fuerza={k(t, T_ECHA + 0.3, T_ECHA + 1.5)} />
    <Vapor t={t} x={BOL.x} y={BOL.y - 30} ancho={160} fuerza={0.7 * k(t, T_SIRVE_F, T_SIRVE_F + 0.6)} seed={4} />
  </g>
);

const resp = (t: number, f = 0) => Math.sin(t * 2 + f) * 6;

// ---------- S02 · ingredientes ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const ings = GUION.ingredientes ?? [];
  const POS: [number, number, number][] = [[300, 560, -10], [780, 580, 8], [300, 810, 0], [780, 830, -6], [300, 1060, 10], [780, 1080, 0]];
  const ESC_S: Record<string, number> = { aceite: 1.05, frasco: 0.95, bol: 1.4 };
  const cam = golpeZoom(deriva(camara(t, [{ t: E2.s - 0.3, cx: 540, cy: 720, z: 1.12 }, { t: E2.e, cx: 540, cy: 840, z: 0.98 }]), t, E2.s, E2.e, 0.03), t, [E2.s]);
  return (
    <Mundo cam={cam}>
      <Trapo x={540} y={1420} w={900} h={260} rot={-2} />
      {ings.slice(0, 6).map((g, i) => {
        const [x, y, r] = POS[i], at = E2.s - 0.55 + i * 0.22;
        const p = pop(t, at, 0.35);
        if (p <= 0) return null;
        return <Ing key={i} tipo={g.tipo} color={g.color} x={x} y={y + (1 - p) * 30} s={(ESC_S[g.tipo] ?? 1.35) * p} rot={r} />;
      })}
      {ings.slice(0, 6).map((g, i) => {
        const [x, y] = POS[i];
        return <Etiqueta key={`e${i}`} t={t} at={E2.s - 0.4 + i * 0.22} x={x + (i % 2 ? 30 : -30)} y={y - 70} texto={g.nombre} dx={i % 2 ? -40 : -150} dy={-45} />;
      })}
    </Mundo>
  );
};

// ---------- S03 · calentar las habas con su agua ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const cam = golpeZoom(deriva(camara(t, [{ t: E3.s, cx: 480, cy: 930, z: 1.35 }, { t: E3.e, cx: 400, cy: 920, z: 1.5 }]), t, E3.s, E3.e, 0.04), t, [E3.s]);
  const b = anima(t, [{ t: E3.s, x: 760, y: 1200, inc: 0 }, { t: T_ECHA - 0.1, x: 520, y: 880, inc: 0 }, { t: T_ECHA + 0.2, x: 510, y: 870, inc: 1 }, { t: T_ECHA_F, x: 510, y: 870, inc: 1 }, { t: T_ECHA_F + 0.5, x: 820, y: 1350, inc: 0.3 }]);
  const quedan = 1 - 0.85 * k(t, T_ECHA, T_ECHA_F);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_ECHA} b={T_ECHA_F - 0.2} x={OLLA.x + 40} y={OLLA.y + 10} ancho={200} color={HABA} tam={26} n={30} seed={12} />
      <Chorro x1={b.x - 70} y1={b.y - 20} x2={OLLA.x + 40} y2={OLLA.y} u={k(t, T_ECHA + 0.05, T_ECHA_F + 0.1)} color={CALDO} ancho={18} />
      <Mano x={b.x + 120} y={b.y + 170 + resp(t)} rot={-35} s={0.9} cierra={0.75} />
      <g transform={`translate(${b.x} ${b.y}) rotate(${-25 * b.inc}) scale(${1 - 0.18 * b.inc} 1)`}>
        <Bol x={0} y={0} r={105} color="#E8E2D4"><g transform={`scale(${quedan})`}><Habas r={88} t={t} /></g></Bol>
      </g>
    </Mundo>
  );
};

// ---------- S04 · aplastar la mitad con el tenedor ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const entera = en("s04a", 0.8);
  const cam = golpeZoom(camara(t, [{ t: E4.s, cx: OLLA.x - 20, cy: 910, z: 1.75 }, { t: T_APL_F, cx: OLLA.x - 10, cy: 905, z: 1.82 }, { t: E4.e, cx: OLLA.x + 40, cy: 910, z: 1.7 }]), t, [E4.s, entera], 0.04);
  const aplastando = t < T_APL_F + 0.15;
  const prensa = aplastando ? (0.5 + 0.5 * vaiven(t, 3.2)) : 0;
  const P = aplastando
    ? { x: OLLA.x - 100 + Math.sin(t * 2.6) * 40, y: OLLA.y - 10 + Math.cos(t * 2.1) * 55 }
    : { x: lerp(OLLA.x - 70, OLLA.x + 220, io(k(t, T_APL_F + 0.15, T_APL_F + 0.6))), y: lerp(OLLA.y, OLLA.y + 260, io(k(t, T_APL_F + 0.15, T_APL_F + 0.6))) };
  const fr = 40, d: [number, number] = [Math.cos((fr * Math.PI) / 180), Math.sin((fr * Math.PI) / 180)];
  const o = { x: P.x + d[0] * 115, y: P.y + d[1] * 115 + prensa * 6 };
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Mano x={OLLA.x - OLLA.r - 40} y={OLLA.y + 150 + resp(t, 1)} rot={25} s={0.85} lado="izq" cierra={0.7} />
      <Mano x={o.x + d[0] * 250} y={o.y + d[1] * 250 + resp(t)} rot={fr - 90} s={0.85} cierra={0.6 + 0.2 * prensa} />
      <g transform={`translate(${o.x} ${o.y}) scale(${1 - 0.04 * prensa}) translate(${-o.x} ${-o.y})`}>
        <Tenedor x={o.x} y={o.y} rot={fr} />
      </g>
    </Mundo>
  );
};

// ---------- S05 · ajo, comino y un chorro de limón ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const b5 = V("s05b");
  const cam = golpeZoom(deriva(camara(t, [{ t: E5.s, cx: 420, cy: 930, z: 1.45 }, { t: T_LIM - 0.3, cx: 380, cy: 930, z: 1.5 }, { t: T_LIM, cx: OLLA.x, cy: 900, z: 1.75 }, { t: E5.e, cx: OLLA.x, cy: 890, z: 1.85 }]), t, T_LIM, E5.e, 0.05), t, [E5.s, T_LIM, b5.s]);
  if (t < T_LIM) {
    // ajo picado con la izquierda
    const ma = anima(t, [{ t: E5.s - 0.2, x: 120, y: 1350, rot: 30 }, { t: T_AJO, x: 250, y: 990, rot: 38 }, { t: T_AJO + 0.5, x: 260, y: 1000, rot: 38 }, { t: T_AJO + 0.9, x: 60, y: 1450, rot: 28 }]);
    // comino con la derecha
    const mc = anima(t, [{ t: T_COM - 0.6, x: 820, y: 1400, rot: -35 }, { t: T_COM, x: 560, y: 1010, rot: -40 }, { t: T_COM + 0.9, x: 560, y: 1010, rot: -40 }, { t: T_LIM, x: 880, y: 1450, rot: -30 }]);
    const sacude = t > T_COM && t < T_COM + 0.9 ? vaiven(t, 4) * 14 : 0;
    return (
      <Mundo cam={cam}>
        <Cocina t={t} />
        <Cae t={t} a={T_AJO} b={T_AJO + 0.45} x={OLLA.x - 20} y={OLLA.y + 10} ancho={170} color={AJO} tam={10} n={30} />
        <Cae t={t} a={T_COM} b={T_COM + 0.85} x={OLLA.x + 20} y={OLLA.y} ancho={200} color={COMINO} tam={6} n={60} seed={9} />
        {t < T_AJO + 1 && <>
          <Mano {...ma} y={ma.y + resp(t)} lado="izq" s={0.85} cierra={t < T_AJO ? 0.75 : 0.25} abre={t < T_AJO ? 0 : 0.6} />
          {t < T_AJO && <g transform={`translate(${ma.x + 95} ${ma.y - 120})`}><Trocitos r={28} n={14} color={AJO} tam={9} seed={2} /></g>}
        </>}
        {t > T_COM - 0.6 && <>
          <Mano x={mc.x + sacude} y={mc.y + resp(t) + sacude * 0.5} rot={mc.rot} s={0.85} cierra={0.7} />
          <Ing tipo="frasco" color={HABA_LUZ} x={mc.x - 110 + sacude} y={mc.y - 130 + sacude * 0.5} s={0.72} rot={-140} />
        </>}
      </Mundo>
    );
  }
  // exprimir medio limón
  const apr = k(t, T_LIM + 0.15, T_LIM + 0.8);
  const late = t > b5.s ? 1 + 0.04 * Math.sin((t - b5.s) * 6) : 1;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <g transform={`translate(${OLLA.x - 10} ${OLLA.y - 40}) scale(${late})`}>
        <Ing tipo="limonMitad" x={0} y={0} s={1.25 - 0.15 * apr} rot={20} />
      </g>
      <Cae t={t} a={T_LIM + 0.2} b={b5.s + 0.3} x={OLLA.x - 10} y={OLLA.y + 10} ancho={90} color={ZUMO} tam={14} n={20} seed={5} />
      <Mano x={OLLA.x + 90} y={OLLA.y + 250 + resp(t)} rot={-20} s={0.75} cierra={0.45 + 0.35 * apr} />
      <Mano x={OLLA.x - 120} y={OLLA.y + 260 + resp(t, 2)} rot={25} s={0.75} lado="izq" cierra={0.45 + 0.35 * apr} />
      <Destello t={t} at={en("s05b", 0.15)} x={OLLA.x - 70} y={OLLA.y - 100} s={1.2} />
      <Destello t={t} at={en("s05b", 0.3)} x={OLLA.x + 50} y={OLLA.y - 20} s={0.8} />
    </Mundo>
  );
};

// ---------- S06 · servir con tomate y aceite de oliva, y listo ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const cam = golpeZoom(camara(t, [{ t: E6.s, cx: 590, cy: 940, z: 1.05 }, { t: T_TOM - 0.1, cx: 780, cy: 960, z: 1.35 }, { t: T_ACE, cx: BOL.x, cy: 980, z: 1.6 }, { t: E6.e, cx: BOL.x, cy: 980, z: 1.72 }]), t, [E6.s, T_ACE, T_LISTO]);
  // cucharón: de la olla al bol
  const c = anima(t, [{ t: E6.s - 0.2, x: OLLA.x + 20, y: OLLA.y + 10, rot: 35 }, { t: T_SIRVE_F, x: BOL.x - 10, y: BOL.y, rot: 30 }, { t: T_SIRVE_F + 0.5, x: BOL.x + 300, y: BOL.y + 600, rot: 20 }]);
  const dc: [number, number] = [Math.cos((c.rot * Math.PI) / 180), Math.sin((c.rot * Math.PI) / 180)];
  const oc = { x: c.x + dc[0] * 120, y: c.y + dc[1] * 120 };
  const lleno = t < T_SIRVE_F;
  // tomate con la izquierda
  const mt = anima(t, [{ t: T_TOM - 0.5, x: 300, y: 1500, rot: 30 }, { t: T_TOM, x: 700, y: 1020, rot: 40 }, { t: T_TOM + 0.5, x: 710, y: 1030, rot: 40 }, { t: T_TOM + 0.9, x: 400, y: 1600, rot: 30 }]);
  // aceite con la derecha, siguiendo la espiral
  const pa = k(t, T_ACE, T_ACE_F);
  const [sx, sy] = puntoEspiral(pa, 110);
  const entra = io(k(t, T_ACE - 0.5, T_ACE)), sale = io(k(t, T_ACE_F, T_ACE_F + 0.5));
  const cap = { x: BOL.x + sx + 40 + (1 - entra) * 300 + sale * 300, y: BOL.y + sy - 50 + (1 - entra) * 400 + sale * 400 };
  const cuerpo = { x: cap.x + 97, y: cap.y + 97 };
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {t < T_SIRVE_F + 0.5 && <>
        <Mano x={oc.x + dc[0] * 300} y={oc.y + dc[1] * 300 + resp(t)} rot={c.rot - 90} s={0.85} cierra={0.7} />
        <Cuchara x={oc.x} y={oc.y} rot={c.rot} acero />
        {lleno && <g transform={`translate(${c.x} ${c.y})`}><circle r={44} fill={CALDO} />{[[-14, -8], [12, -12], [0, 12], [18, 10], [-18, 14]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y} rx={14} ry={10} fill={HABA} transform={`rotate(${i * 40} ${x} ${y})`} />)}</g>}
      </>}
      <Cae t={t} a={T_TOM} b={T_TOM + 0.45} x={BOL.x - 10} y={BOL.y} ancho={180} color={C.tomate} tam={13} n={34} forma="tira" seed={19} />
      {t > T_TOM - 0.5 && t < T_TOM + 0.9 && <>
        <Mano {...mt} y={mt.y + resp(t)} lado="izq" s={0.85} cierra={t < T_TOM ? 0.75 : 0.25} abre={t < T_TOM ? 0 : 0.6} />
        {t < T_TOM && <g transform={`translate(${mt.x + 95} ${mt.y - 120})`}><Trocitos r={30} n={14} color={C.tomate} tam={13} forma="tira" seed={3} /></g>}
      </>}
      {t > T_ACE - 0.5 && t < T_ACE_F + 0.5 && <>
        <Chorro x1={cap.x - 30} y1={cap.y - 30} x2={BOL.x + sx} y2={BOL.y + sy} u={t > T_ACE && t < T_ACE_F ? 0.5 : 0} color={ACEITE} ancho={10} />
        <Mano x={cuerpo.x + 90} y={cuerpo.y + 90 + resp(t)} rot={-45} s={0.85} cierra={0.7} />
        <Ing tipo="aceite" x={cuerpo.x} y={cuerpo.y} s={0.8} rot={-135} />
      </>}
      <Destello t={t} at={T_LISTO} x={BOL.x - 60} y={BOL.y - 60} s={1.4} />
      <Destello t={t} at={T_LISTO + 0.15} x={BOL.x + 70} y={BOL.y + 40} s={1} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...(GUION.ingredientes ?? []).slice(0, 6).map((_, i) => ({ s: "pop" as Sfx, t: Math.max(E2.s - 0.05, E2.s - 0.55 + i * 0.22), v: 0.7 })),
  { s: "click", t: T_FUEGO + 0.05, v: 0.6 },
  { s: "whoosh", t: E3.s + 0.1, v: 0.5 },
  { s: "chorrito", t: T_ECHA, v: 0.9 },
  { s: "hervor", t: T_ECHA + 0.5, v: 0.8 },
  { s: "remover", t: T_APL, v: 1 },
  { s: "pop", t: T_AJO, v: 0.6 },
  { s: "molinillo", t: T_COM, v: 0.8 },
  { s: "chorrito", t: T_LIM + 0.2, v: 0.9 },
  { s: "whoosh", t: T_SIRVE, v: 0.5 },
  { s: "plato", t: T_SIRVE_F, v: 0.7 },
  { s: "pop", t: T_TOM, v: 0.6 },
  { s: "chorrito", t: T_ACE, v: 0.9 },
  { s: "ding", t: T_LISTO, v: 0.9 },
];
