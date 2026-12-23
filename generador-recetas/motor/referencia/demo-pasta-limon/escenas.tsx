// REFERENCIA DE CALIDAD · «Pasta cremosa de limón». Solo las escenas de la receta (el final lo pone el motor).
import React from "react";
import {
  Mundo, Cam, camara, golpeZoom, deriva, Mano, Fogon, Olla, Sarten, Salsa, Espagueti, Trocitos, Tabla, Cuchillo, Rallador, Planta, Trapo,
  Cuchara, Pinzas, Tenedor, Ing, Plato, Vapor, Chorro, Cae, Destello, Etiqueta, C, GUION, V, esc, en, k, io, outC, lerp, pop, anima, remolino, vaiven,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- la cocina: todo vive en el mismo sitio y la cámara se mueve por ella ----------
const OLLA = { x: 340, y: 1000 }, SART = { x: 785, y: 1000 };
const T_BUT = en("s03a", 0.12), T_AJO = en("s03a", 0.78);
const T_RALLA = V("s04a").s, T_EXP = en("s04a", 0.62);
const T_AGUA = en("s05a", 0.35);
const T_PASTA = V("s06a").s + 0.2, T_QUESO = en("s06a", 0.6);
const T_REM = V("s06b").s, T_PIM = V("s07a").s;

/** lo que hay en la sartén en cada momento (función pura de t) */
const EnSarten: React.FC<{ t: number }> = ({ t }) => {
  const derrite = k(t, T_BUT + 0.3, T_BUT + 1.6);
  const crema = k(t, T_REM, T_REM + 1.5);
  const giro = t > T_REM ? (t - T_REM) * 160 : 0;
  return (
    <g>
      <Salsa r={200} nivel={0.35 + 0.5 * derrite + 0.15 * k(t, T_AGUA, T_AGUA + 0.8)} color={crema > 0.5 ? "url(#gSalsa)" : C.mantequilla} t={t} brillo />
      {t > T_BUT && derrite < 1 && <g transform={`scale(${(1 - derrite) * (t < T_BUT + 0.25 ? lerp(1.4, 1, k(t, T_BUT, T_BUT + 0.25)) : 1)})`}><Ing tipo="mantequilla" x={0} y={0} s={0.6} rot={12} /></g>}
      {t > T_AJO && <Trocitos r={110} n={26} u={k(t, T_AJO, T_AJO + 0.5)} color="#F7EFD8" tam={9} seed={4} />}
      {t > T_RALLA && <Trocitos r={140} n={40} u={k(t, T_RALLA, T_EXP)} color={C.limon} tam={10} forma="tira" seed={6} />}
      {t > T_PASTA && <g transform={`scale(${outC(k(t, T_PASTA, T_PASTA + 0.7))})`}><Espagueti r={185} giro={giro} seed={11} /></g>}
      {t > T_QUESO && <g transform={`rotate(${giro})`}><Trocitos r={150} n={50} u={k(t, T_QUESO, T_QUESO + 0.9)} color="#FBF1CF" tam={11} forma="tira" seed={8} /></g>}
      {t > T_PIM && <Trocitos r={160} n={60} u={k(t, T_PIM + 0.2, T_PIM + 1.2)} color={C.pimienta} tam={6} seed={13} />}
    </g>
  );
};
/** la olla: agua que hierve y pasta que entra en abanico y luego se ablanda */
const EnOlla: React.FC<{ t: number }> = ({ t }) => {
  const echa = en("s02a", 0.45);
  if (t < echa || t > T_PASTA + 0.5) return null;
  const cocida = k(t, echa + 0.9, echa + 1.6);
  return <g opacity={1 - k(t, T_PASTA, T_PASTA + 0.5)}><Espagueti r={180} cocido={cocida > 0.5 ? 1 : 0} giro={t * 25} seed={3} /></g>;
};
const Cocina: React.FC<{ t: number; fuego?: number }> = ({ t, fuego = 1 }) => (
  <g>
    <Trapo x={150} y={560} rot={-8} />
    <Planta x={950} y={1560} t={t} />
    <Tabla x={240} y={1560} rot={4} />
    <Cuchillo x={260} y={1600} rot={-12} />
    <Ing tipo="limonMitad" x={200} y={1500} s={0.8} />
    <Fogon x={560} y={1000} w={930} h={620} fuegos={[[-220, 0, 190], [225, 0, 205]]} on={[fuego, fuego * k(t, T_BUT - 0.6, T_BUT)]} />
    <Olla x={OLLA.x} y={OLLA.y} t={t} r={185} hierve={1}><EnOlla t={t} /></Olla>
    <Sarten x={SART.x} y={SART.y} r={200} mango={60}><EnSarten t={t} /></Sarten>
    <Vapor t={t} x={OLLA.x} y={OLLA.y - 40} />
  </g>
);

// ---------- S01 · gancho: plato terminado + ingredientes ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const corte = V("s01b").s - 0.1;
  if (t < corte) {
    const limon = en("s01a", 0.55);
    const cam = deriva({ cx: 540, cy: 1080, z: 1.18 }, t, 0, corte, -0.08);
    const sube = vaiven(t, 3.5) * 22;
    return (
      <Mundo cam={cam}>
        <Trapo x={330} y={1120} w={640} h={520} rot={-6} />
        <Tenedor x={880} y={1080} rot={92} />
        <Planta x={960} y={1560} t={t} />
        <Plato x={500} y={1060} s={1.4} comida="pasta" giro={t * 3} />
        {t > limon && <Cae t={t} a={limon} b={corte + 0.5} x={520} y={1010} ancho={160} color={C.limon} forma="tira" tam={10} />}
        <Mano x={330} y={1240 + Math.sin(t * 2) * 6} rot={28} lado="izq" cierra={0.15} />
        {t > limon - 0.3 && (
          <g transform={`translate(0 ${lerp(-600, 0, outC(k(t, limon - 0.3, limon)))})`}>
            <Rallador x={640} y={880} rot={-35} />
            <Ing tipo="limon" x={590 + sube} y={890 - sube * 0.6} s={1.1} rot={-35} />
            <Mano x={720 + sube} y={1010 - sube * 0.6} rot={-40} cierra={0.55} />
          </g>
        )}
      </Mundo>
    );
  }
  // ingredientes sobre el mármol, con su etiqueta (salen de GUION.ingredientes)
  const ings = GUION.ingredientes ?? [];
  const POS = [[330, 760, -12], [790, 800, 8], [330, 1130, 0], [780, 1170, -6], [330, 1480, 10], [780, 1500, 0]];
  const cam = deriva({ cx: 540, cy: 1110, z: 1.06 }, t, corte, esc("s01").e, 0.06);
  return (
    <Mundo cam={cam}>
      {ings.slice(0, 6).map((g, i) => {
        const [x, y, r] = POS[i], at = corte + 0.1 + i * 0.18;
        const p = pop(t, at, 0.35);
        return <Ing key={i} tipo={g.tipo} color={g.color} x={x} y={y + (1 - p) * 30} s={(g.tipo === "pasta" || g.tipo === "pimienta" ? 1.15 : 1.75) * p} rot={r} />;
      })}
      {ings.slice(0, 6).map((g, i) => {
        const [x, y] = POS[i];
        return <Etiqueta key={`e${i}`} t={t} at={corte + 0.35 + i * 0.18} x={x + 50} y={y - 40} texto={g.nombre} dx={i % 2 ? -150 : 60} dy={-70} />;
      })}
    </Mundo>
  );
};

// ---------- S02 · pon a cocer la pasta ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s02"), echa = en("s02a", 0.45);
  const cam: Cam = golpeZoom(camara(t, [{ t: e.s, cx: 380, cy: 980, z: 1.55 }, { t: e.e, cx: 420, cy: 1000, z: 1.4 }]), t, [e.s]);
  const m = anima(t, [{ t: e.s, x: 640, y: 1220, rot: -30 }, { t: echa, x: 470, y: 1080, rot: -38 }, { t: echa + 0.6, x: 760, y: 1500, rot: -25 }]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Mano {...m} cierra={t < echa ? 0.7 : 0.2} />
      {t < echa && <Ing tipo="pasta" x={m.x - 90} y={m.y - 190} s={0.75} rot={-62} />}
    </Mundo>
  );
};

// ---------- S03 · mantequilla y ajo en la sartén ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s03");
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: 600, cy: 1020, z: 1.12 }, { t: T_AJO - 0.4, cx: 680, cy: 1030, z: 1.22 }, { t: e.e, cx: 700, cy: 1040, z: 1.3 }]), t, [e.s]);
  const mb = anima(t, [{ t: e.s, x: 1100, y: 1100, rot: -40 }, { t: T_BUT - 0.15, x: 900, y: 1150, rot: -40 }, { t: T_BUT + 0.5, x: 1150, y: 1350, rot: -30 }]);
  const ma = anima(t, [{ t: T_AJO - 0.8, x: 300, y: 1750, rot: 30 }, { t: T_AJO, x: 640, y: 1240, rot: 38 }, { t: T_AJO + 0.7, x: 420, y: 1700, rot: 30 }]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {t > e.s && t < T_BUT + 0.6 && <Mano {...mb} cierra={0.5} />}
      {t > T_AJO - 0.8 && <>
        {t < T_AJO && <Ing tipo="dienteAjo" x={ma.x - 60} y={ma.y - 180} s={1.2} rot={30} />}
        <Cae t={t} a={T_AJO} b={T_AJO + 0.4} x={SART.x - 40} y={SART.y + 30} ancho={160} color="#F7EFD8" tam={9} />
        <Mano {...ma} lado="izq" cierra={t < T_AJO ? 0.7 : 0.3} />
      </>}
    </Mundo>
  );
};

// ---------- S04 · rallar el limón y exprimirlo ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s04");
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: SART.x - 20, cy: 990, z: 1.65 }, { t: e.e, cx: SART.x - 40, cy: 1000, z: 1.75 }]), t, [e.s, T_EXP]);
  const v = vaiven(t, 3) * 40;
  if (t < T_EXP) {
    return (
      <Mundo cam={cam}>
        <Cocina t={t} />
        <Rallador x={SART.x - 20} y={SART.y - 60} rot={-30} />
        <Cae t={t} a={T_RALLA} b={T_EXP} x={SART.x - 30} y={SART.y} ancho={170} color={C.limon} forma="tira" tam={11} n={50} />
        <Mano x={SART.x - 300} y={SART.y + 160} rot={50} lado="izq" cierra={0.6} />
        <Ing tipo="limon" x={SART.x - 20 + v} y={SART.y - 60 - v * 0.55} s={1.1} rot={-30} />
        <Mano x={SART.x + 110 + v} y={SART.y + 120 - v * 0.55} rot={-35} cierra={0.6} />
      </Mundo>
    );
  }
  const apr = k(t, T_EXP + 0.2, T_EXP + 0.9);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Ing tipo="limonMitad" x={SART.x - 10} y={SART.y - 40} s={1.3 - 0.15 * apr} rot={20} />
      <Cae t={t} a={T_EXP + 0.25} b={T_EXP + 1.3} x={SART.x - 10} y={SART.y - 20} ancho={90} color="#FFF3A6" tam={14} n={18} />
      <Mano x={SART.x + 30} y={SART.y + 120} rot={-15} cierra={0.45 + 0.35 * apr} />
      <Mano x={SART.x - 120} y={SART.y + 160} rot={25} lado="izq" cierra={0.45 + 0.35 * apr} />
    </Mundo>
  );
};

// ---------- S05 · un chorrito del agua de la pasta ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s05");
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: 560, cy: 1000, z: 1.2 }, { t: e.e, cx: 600, cy: 1000, z: 1.28 }]), t, [e.s]);
  const c = anima(t, [{ t: e.s, x: OLLA.x + 40, y: OLLA.y, rot: -10 }, { t: T_AGUA - 0.2, x: OLLA.x + 40, y: OLLA.y, rot: -10 }, { t: T_AGUA + 0.3, x: SART.x - 20, y: SART.y - 40, rot: 10 }]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Chorro x1={SART.x - 120} y1={SART.y - 40} x2={SART.x - 60} y2={SART.y + 10} u={k(t, T_AGUA + 0.3, T_AGUA + 1.2)} color="#E8F0F3" ancho={16} />
      <Cuchara x={c.x + 120} y={c.y} rot={c.rot} acero />
      <Mano x={c.x + 320} y={c.y + 140} rot={-60 + c.rot} cierra={0.7} />
    </Mundo>
  );
};

// ---------- S06 · pasta + parmesano y remover ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s06");
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: 580, cy: 1000, z: 1.2 }, { t: T_QUESO - 0.1, cx: 700, cy: 1000, z: 1.4 }, { t: T_REM, cx: SART.x - 20, cy: 1000, z: 1.6 }, { t: e.e, cx: SART.x - 20, cy: 1000, z: 1.7 }]), t, [e.s, T_REM]);
  const pz = anima(t, [{ t: e.s, x: OLLA.x + 60, y: OLLA.y + 20, rot: 20 }, { t: T_PASTA, x: SART.x - 40, y: SART.y + 20, rot: 0 }]);
  if (t < T_QUESO) {
    return (
      <Mundo cam={cam}>
        <Cocina t={t} />
        <Pinzas x={pz.x + 160} y={pz.y + 40} rot={pz.rot - 30} abre={t < T_PASTA ? 0.1 : 0.6} />
        <Mano x={pz.x + 360} y={pz.y + 220} rot={-50 + pz.rot} cierra={0.7} />
      </Mundo>
    );
  }
  if (t < T_REM) {
    const v = vaiven(t, 3.2) * 34;
    return (
      <Mundo cam={cam}>
        <Cocina t={t} />
        <Rallador x={SART.x} y={SART.y - 70} rot={-25} />
        <Cae t={t} a={T_QUESO} b={T_REM} x={SART.x - 20} y={SART.y} ancho={200} color="#FBF1CF" forma="tira" tam={12} n={60} />
        <Ing tipo="queso" x={SART.x + v} y={SART.y - 70 - v * 0.45} s={0.8} rot={-25} />
        <Mano x={SART.x + 150 + v} y={SART.y + 110 - v * 0.45} rot={-40} cierra={0.65} />
        <Mano x={SART.x - 300} y={SART.y + 160} rot={50} lado="izq" cierra={0.6} />
      </Mundo>
    );
  }
  const [dx, dy] = remolino(t, 50, 1.2);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Pinzas x={SART.x + 120 + dx} y={SART.y + 40 + dy} rot={-25} abre={0.25} />
      <Mano x={SART.x + 330 + dx} y={SART.y + 160 + dy} rot={-55} cierra={0.7} />
    </Mundo>
  );
};

// ---------- S07 · pimienta negra y listo ----------
const S07: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s07"), listo = en("s07a", 0.75);
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: SART.x - 20, cy: 990, z: 1.55 }, { t: listo, cx: SART.x - 20, cy: 1000, z: 1.6 }, { t: e.e, cx: SART.x - 20, cy: 1000, z: 1.75 }]), t, [e.s, listo]);
  const g = Math.sin(t * 14) * 8;
  const sale = io(k(t, listo, listo + 0.4));
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_PIM + 0.2} b={listo} x={SART.x - 10} y={SART.y} ancho={220} color={C.pimienta} tam={6} n={60} />
      <g transform={`translate(${sale * 500} ${sale * 400})`}>
        <Ing tipo="pimienta" x={SART.x + 40} y={SART.y - 30} s={1.1} rot={-60 + g} />
        <Mano x={SART.x + 170} y={SART.y + 150} rot={-35 + g * 0.5} cierra={0.7} />
        <Mano x={SART.x + 30} y={SART.y + 240} rot={-10} lado="izq" cierra={0.7} />
      </g>
      <Destello t={t} at={listo} x={SART.x - 60} y={SART.y - 60} s={1.4} />
      <Destello t={t} at={listo + 0.15} x={SART.x + 70} y={SART.y + 40} s={1} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "plato", t: 0.05, v: 0.8 },
  { s: "rallar", t: en("s01a", 0.55), v: 0.8 },
  ...(GUION.ingredientes ?? []).slice(0, 6).map((_, i) => ({ s: "pop" as Sfx, t: V("s01b").s + i * 0.18, v: 0.7 })),
  { s: "hervor", t: esc("s02").s, v: 0.9 },
  { s: "whoosh", t: en("s02a", 0.4), v: 0.6 },
  { s: "chisporroteo", t: T_BUT + 0.1, v: 1 },
  { s: "corte", t: T_AJO - 0.4, v: 0.7 },
  { s: "rallar", t: T_RALLA, v: 1 },
  { s: "chorrito", t: T_EXP + 0.25, v: 0.8 },
  { s: "chorrito", t: T_AGUA + 0.3, v: 1 },
  { s: "chisporroteo", t: T_AGUA + 0.5, v: 0.8 },
  { s: "remover", t: T_PASTA, v: 0.9 },
  { s: "rallar", t: T_QUESO, v: 1 },
  { s: "remover", t: T_REM, v: 1 },
  { s: "molinillo", t: T_PIM + 0.15, v: 1 },
  { s: "ding", t: en("s07a", 0.75), v: 0.9 },
];
