// Jugo de fresas con avena y aceite de oliva · estilo FRENTE (cocina vista de frente, recipientes de pie en la encimera).
// Gancho, beneficios y cierre los pone el motor. Todo es función pura de t y los momentos salen de la voz.
import React from "react";
import {
  Frente, Chip, BolVidrio, Cuenco, Licuadora, LIC_FONDO, VasoAlto, Jarra, ChorroF, CaeF, Cucharita, Listo, Ing, F, TOPE, mezcla,
  C, FONT_SANS, V, esc, en, k, io, outC, lerp, pop, rnd, clamp, palabras,
} from "../../kit";
import type { Sfx } from "../../Video";

const ROSA = "#E8607A", ACEITE = "#C9A93A", AVENA = "#D9C49A", MIEL = "#E9A62B";

// inicio de la palabra i de una línea (si no hay tiempos por palabra, reparte la línea)
const P = (id: string, i: number, n: number) => palabras(id)[i]?.[0] ?? en(id, i / n);

// ---------- momentos ----------
const S2 = esc("s02").s;
const T_ING = [S2 - 0.3, S2 - 0.05, S2 + 0.2];           // fresas, aceite, avena
const T_TANDA = P("s02a", 2, 10) + 0.1;                    // «licuadora»: salen y entran miel y agua
const T_ING2 = [T_TANDA + 0.1, T_TANDA + 0.3];
const T_LIC = P("s02a", 4, 10) + 0.1;                      // «una»: entra la licuadora empujando
const T_FRESAS = P("s02a", 7, 10);                         // «fresas»: caen dentro
const T_CDA = P("s03a", 1, 6), T_OLIVA = P("s03a", 3, 6);  // «cucharada», «aceite»
const T_DOS = P("s04a", 0, 4), T_AV1 = P("s04a", 1, 4), T_AV2 = P("s04a", 3, 4);
const T_MIEL = P("s05a", 1, 7), T_VASO = P("s05a", 4, 7);
const T_AGUA = T_VASO + 0.05;
const T_TAPA = esc("s06").s - 0.05, T_LICUA = P("s06a", 0, 2), T_SIRVE = P("s06a", 1, 2), T_LISTO = V("s06a").e - 0.05;

// ---------- fresas dentro de la licuadora (posiciones fijas: lo que cae se queda) ----------
const FRESAS = (() => {
  const R = rnd(21);
  return Array.from({ length: 13 }, (_, i) => {
    const fila = Math.floor(i / 4), col = i % 4;
    return { dx: -72 + col * 48 + (R() - 0.5) * 18 + (fila % 2) * 20, dy: -fila * 46 - R() * 10, rot: (R() - 0.5) * 70, orden: i / 13 + R() * 0.08 };
  });
})();
const Fresa: React.FC<{ x: number; y: number; s?: number; rot?: number; o?: number }> = ({ x, y, s = 0.62, rot = 0, o = 1 }) => (
  <Ing tipo="fresa" x={x} y={y} s={s} rot={rot} o={o} />
);
/** las fresas cayendo (a = inicio) hasta su sitio en la licuadora; coordenadas de la licuadora */
const FresasLic: React.FC<{ t: number; a: number; o?: number; mueve?: number }> = ({ t, a, o = 1, mueve = 0 }) => (
  <g>
    {FRESAS.map((f, i) => {
      const a0 = a + f.orden * 0.45, u = io(k(t, a0, a0 + 0.4));
      if (u <= 0) return null;
      return <Fresa key={i} x={f.dx} y={lerp(-900, LIC_FONDO - 34 + f.dy, u) - mueve * 8 * Math.sin(t * 3 + i)} rot={f.rot + (1 - u) * 90} o={o} />;
    })}
  </g>
);
const TOPE_FRESAS = LIC_FONDO - 34 - 2 * 46 - 30; // ≈ arriba del montón

// aceite: una capa dorada brillante sobre las fresas (crece desde a)
const CapaAceite: React.FC<{ t: number; a: number; o?: number }> = ({ t, a, o = 1 }) => {
  const u = outC(k(t, a, a + 0.5));
  if (u <= 0) return null;
  return (
    <g opacity={o}>
      <ellipse cx={0} cy={TOPE_FRESAS + 10} rx={20 + 70 * u} ry={8 + 6 * u} fill={ACEITE} opacity={0.85} />
      <ellipse cx={-20} cy={TOPE_FRESAS + 6} rx={18 * u} ry={4} fill="#fff" opacity={0.5} />
      {[-40, 10, 45].map((x, i) => <ellipse key={i} cx={x} cy={TOPE_FRESAS + 20 + 18 * u + i * 6} rx={9} ry={12 * u} fill={ACEITE} opacity={0.7} />)}
    </g>
  );
};
// avena: dos tandas de granos que se quedan encima
const Avena: React.FC<{ t: number; o?: number }> = ({ t, o = 1 }) => (
  <g opacity={o}>
    <CaeF t={t} a={T_AV1} x={-10} y0={-1300} y1={TOPE_FRESAS + 6} n={45} ancho={170} dur={0.35} color={AVENA} tam={30} forma="grano" seed={7} />
    <CaeF t={t} a={T_AV2} x={10} y0={-1300} y1={TOPE_FRESAS - 2} n={45} ancho={170} dur={0.35} color="#CDB683" tam={30} forma="grano" seed={9} />
  </g>
);

// ---------- piezas dibujadas aquí (de perfil, apoyadas en TOPE) ----------
/** botella de aceite de oliva de pie (sin etiqueta de marca) */
const Botella: React.FC<{ x: number; alto?: number }> = ({ x, alto = 420 }) => {
  const w = alto * 0.34, cuello = alto * 0.12;
  return (
    <g transform={`translate(${x} ${TOPE})`}>
      <ellipse cx={0} cy={6} rx={w * 0.6} ry={12} fill="#000" opacity={0.3} />
      <path d={`M${-w / 2} 0 L${-w / 2} ${-alto * 0.62} Q${-w / 2} ${-alto * 0.74} ${-cuello} ${-alto * 0.8} L${-cuello} ${-alto * 0.95} L${cuello} ${-alto * 0.95} L${cuello} ${-alto * 0.8} Q${w / 2} ${-alto * 0.74} ${w / 2} ${-alto * 0.62} L${w / 2} 0 Z`}
        fill="#4E5E1E" opacity={0.95} />
      <rect x={-w / 2 + 8} y={-alto * 0.58} width={w - 16} height={alto * 0.56} rx={10} fill={ACEITE} opacity={0.8} />
      <rect x={-cuello - 4} y={-alto} width={cuello * 2 + 8} height={alto * 0.07} rx={6} fill="#2E3A16" />
      {/* hoja de olivo dibujada (sin texto) */}
      <ellipse cx={0} cy={-alto * 0.32} rx={w * 0.3} ry={w * 0.12} fill="#7FA34A" transform={`rotate(-25 0 ${-alto * 0.32})`} />
      <circle cx={w * 0.12} cy={-alto * 0.24} r={w * 0.09} fill="#3D4A1A" />
      <path d={`M${-w / 2 + 16} ${-alto * 0.6} L${-w / 2 + 16} -24`} stroke="#fff" strokeWidth={10} opacity={0.3} strokeLinecap="round" />
    </g>
  );
};
/** frasco de miel; (x, y) = centro; `giro` en grados (negativo = se inclina a la izquierda) */
const FrascoMiel: React.FC<{ x: number; y: number; giro?: number; nivel?: number }> = ({ x, y, giro = 0, nivel = 0.8 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    <rect x={-70} y={-80} width={140} height={160} rx={30} fill="rgba(255,220,150,0.25)" stroke={F.vidrioBorde} strokeWidth={5} />
    <rect x={-62} y={80 - 150 * nivel} width={124} height={150 * nivel - 6} rx={24} fill={MIEL} opacity={0.95} />
    <rect x={-50} y={-110} width={100} height={34} rx={8} fill="#7A4E2D" />
    <path d="M-48 -50 L-48 40" stroke="#fff" strokeWidth={10} opacity={0.35} strokeLinecap="round" />
  </g>
);
const Pop: React.FC<{ x: number; p: number; dx?: number; children: React.ReactNode }> = ({ x, p, dx = 0, children }) =>
  p <= 0 ? null : <g transform={`translate(${x + dx} ${TOPE}) scale(${p}) translate(${-x} ${-TOPE})`}>{children}</g>;

// s02 · ingredientes en dos tandas y, en «fresas», a la licuadora
const S02: React.FC<{ t: number }> = ({ t }) => {
  const sale1 = io(k(t, T_TANDA, T_TANDA + 0.35)) * -1300;
  const sale2 = io(k(t, T_LIC, T_LIC + 0.4)) * -1300;
  const p = (a: number) => pop(t, a, 0.35);
  const lic = io(k(t, T_LIC, T_LIC + 0.4));
  return (
    <Frente t={t} id="s02" base={1} z={0.05} encima={<Chip t={t} at={T_FRESAS} texto="1 TAZA DE FRESAS" />}>
      {/* tanda 1: fresas, aceite, avena */}
      <Pop x={210} p={p(T_ING[0])} dx={sale1}>
        <Fresa x={140} y={TOPE - 95} s={1.6} rot={-12} />
        <Fresa x={280} y={TOPE - 95} s={1.6} rot={10} />
        <Fresa x={210} y={TOPE - 245} s={1.6} rot={-3} />
      </Pop>
      <Pop x={540} p={p(T_ING[1])} dx={sale1}><Botella x={540} alto={470} /></Pop>
      <Pop x={870} p={p(T_ING[2])} dx={sale1}>
        <Cuenco x={870} ancho={330} lleno={AVENA} alto={60} color={F.ceramica} colorOsc={F.ceramicaOsc}>
          {Array.from({ length: 16 }, (_, i) => <ellipse key={i} cx={-110 + (i % 8) * 31} cy={-150 - 22 * Math.floor(i / 8) - (i % 3) * 6} rx={9} ry={5} fill="#BFA676" />)}
        </Cuenco>
      </Pop>
      {/* tanda 2: miel y agua */}
      <Pop x={320} p={p(T_ING2[0])} dx={sale2}><FrascoMiel x={320} y={TOPE - 80} /></Pop>
      <Pop x={760} p={p(T_ING2[1])} dx={sale2}><BolVidrio x={760} ancho={380} nivel={0.75} id="agua2" /></Pop>
      {/* la licuadora entra desde la derecha y caen las fresas */}
      {lic > 0 && (
        <g transform={`translate(${lerp(1300, 0, lic)} 0)`}>
          <Licuadora t={t} x={540} nivel={0} color={F.agua} id="lic2"><FresasLic t={t} a={T_FRESAS - 0.1} /></Licuadora>
          {FRESAS.map((f, i) => {
            const a0 = T_FRESAS - 0.1 + f.orden * 0.45, u = io(k(t, a0, a0 + 0.4));
            const y = lerp(-900, LIC_FONDO - 34 + f.dy, u);
            return u > 0 && y < -560 ? <Fresa key={i} x={540 + f.dx} y={TOPE + y} rot={f.rot + (1 - u) * 90} /> : null;
          })}
        </g>
      )}
    </Frente>
  );
};

// s03 · una cucharada de aceite de oliva sobre las fresas
const S03: React.FC<{ t: number }> = ({ t }) => (
  <Frente t={t} id="s03" cx={570} base={1.3} z={0.07} encima={<Chip t={t} at={T_CDA + 0.1} texto="1 CDA DE ACEITE" />}>
    <Licuadora t={t} x={580} nivel={0} color={F.agua} id="lic3">
      <FresasLic t={t} a={-10} />
      <CapaAceite t={t} a={T_CDA + 0.55} />
    </Licuadora>
    <ChorroF x1={575} y1={455} x2={580} y2={TOPE + TOPE_FRESAS + 10} u={k(t, T_CDA + 0.2, T_CDA + 0.9)} color={ACEITE} ancho={14} />
    <Cucharita t={t} at={T_CDA + 0.1} x={600} y={440} color={ACEITE} />
    <Ing tipo="fresa" x={290} y={TOPE - 50} s={0.9} rot={-20} />
  </Frente>
);

// s04 · dos cucharadas de avena: dos tandas de granos que se quedan encima
const S04: React.FC<{ t: number }> = ({ t }) => (
  <Frente t={t} id="s04" cx={560} base={1.45} z={0.08} encima={<Chip t={t} at={T_DOS + 0.05} texto="2 CDAS DE AVENA" />}>
    <defs><clipPath id="sobreBoca4"><rect x={0} y={-3000} width={1200} height={3000 + TOPE - 560} /></clipPath></defs>
    <Licuadora t={t} x={580} nivel={0} color={F.agua} id="lic4">
      <FresasLic t={t} a={-10} />
      <CapaAceite t={t} a={-10} />
      <Avena t={t} />
    </Licuadora>
    {/* los granos que aún vienen por el aire, por encima de la boca */}
    <g clipPath="url(#sobreBoca4)" transform={`translate(580 ${TOPE})`}><Avena t={t} /></g>
  </Frente>
);

// s05 · un hilo de miel (opcional) y un vaso de agua: el nivel sube
const S05: React.FC<{ t: number }> = ({ t }) => {
  const miel = io(k(t, T_MIEL - 0.35, T_MIEL)) * (1 - io(k(t, T_VASO - 0.2, T_VASO + 0.1)));
  const vaso = io(k(t, T_AGUA - 0.3, T_AGUA)) * (1 - io(k(t, T_AGUA + 0.9, T_AGUA + 1.2)));
  const nivel = 0.6 * outC(k(t, T_AGUA + 0.15, T_AGUA + 0.8));
  return (
    <Frente t={t} id="s05" cx={620} base={1.15} z={0.06} encima={<>
      <Chip t={t} at={T_MIEL} texto="MIEL (OPCIONAL)" hasta={T_VASO - 0.1} />
      <Chip t={t} at={T_VASO + 0.05} texto="1 VASO DE AGUA" />
    </>}>
      <Licuadora t={t} x={580} nivel={nivel} color={F.agua} id="lic5">
        <FresasLic t={t} a={-10} mueve={nivel} />
        <CapaAceite t={t} a={-10} />
        <Avena t={t} />
        <ellipse cx={0} cy={TOPE_FRESAS - 4} rx={60 * outC(k(t, T_MIEL + 0.3, T_MIEL + 0.8))} ry={10} fill={MIEL} opacity={0.9} />
      </Licuadora>
      {miel > 0 && <FrascoMiel x={lerp(1150, 780, miel)} y={360} giro={-105 * miel} nivel={0.8 - 0.2 * k(t, T_MIEL, T_MIEL + 0.8)} />}
      {miel > 0.9 && <ChorroF x1={672} y1={380} x2={585} y2={TOPE + TOPE_FRESAS} u={k(t, T_MIEL, T_MIEL + 0.85)} color={MIEL} ancho={10} />}
      {vaso > 0 && <Jarra x={lerp(1200, 830, vaso)} y={330} giro={105 * vaso} nivel={1 - k(t, T_AGUA + 0.15, T_AGUA + 0.9)} ancho={130} alto={180} />}
      {vaso > 0.85 && <ChorroF x1={710} y1={300} x2={600} y2={TOPE - 200} u={k(t, T_AGUA + 0.1, T_AGUA + 1.0)} ancho={26} />}
    </Frente>
  );
};

// s06 · se tapa, licúa (rojo → rosa cremoso) y se sirve en el vaso alto: listo
const S06: React.FC<{ t: number }> = ({ t }) => {
  const licua = k(t, T_LICUA, T_LICUA + 0.1) * (1 - k(t, T_SIRVE + 0.2, T_SIRVE + 0.35));
  const mix = io(k(t, T_LICUA, T_LICUA + 0.5));
  const sirve = outC(k(t, T_SIRVE - 0.05, T_SIRVE + 0.45));
  const vaso = pop(t, T_SIRVE - 0.25, 0.3);
  return (
    <Frente t={t} id="s06" cx={610} base={1.05} z={0.06} encima={
      <Chip t={t} at={T_LICUA} texto="LICÚA 1 MIN" y={230} barra={k(t, T_LICUA, T_SIRVE + 0.2)} />
    }>
      <Licuadora t={t} x={450} nivel={lerp(0.6, 0.64, mix) - 0.2 * sirve} color={mezcla("#B5D3E8", ROSA, mix)} licua={licua} tapa={io(k(t, T_TAPA, T_TAPA + 0.2))} id="lic6">
        {mix < 1 && (
          <g opacity={1 - mix}>
            <FresasLic t={t} a={-10} mueve={0.55 + 2 * licua} />
            <CapaAceite t={t} a={-10} />
            <Avena t={t} />
          </g>
        )}
      </Licuadora>
      {vaso > 0 && (
        <g transform={`translate(840 ${TOPE}) scale(${vaso}) translate(-840 ${-TOPE})`}>
          <VasoAlto x={840} alto={400} nivel={0.9 * sirve} color={ROSA} pajita={sirve > 0.6} id="va6" />
        </g>
      )}
      <Listo t={t} at={T_LISTO} x={840} y={TOPE - 220} />
    </Frente>
  );
};
void C; void FONT_SANS; void clamp;

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...T_ING.map((a) => ({ s: "pop" as Sfx, t: a + 0.05, v: 0.6 })),
  { s: "whoosh", t: T_TANDA, v: 0.5 },
  ...T_ING2.map((a) => ({ s: "pop" as Sfx, t: a + 0.05, v: 0.6 })),
  { s: "whoosh", t: T_LIC, v: 0.5 }, { s: "plato", t: T_LIC + 0.3, v: 0.5 }, { s: "pop", t: T_FRESAS, v: 0.6 },
  { s: "pop", t: T_CDA + 0.1, v: 0.6 }, { s: "chorrito", t: T_CDA + 0.25, v: 0.5 },
  { s: "pop", t: T_DOS + 0.05, v: 0.6 }, { s: "rallar", t: T_AV1, v: 0.4 }, { s: "rallar", t: T_AV2, v: 0.4 },
  { s: "pop", t: T_MIEL, v: 0.5 }, { s: "chorrito", t: T_MIEL + 0.05, v: 0.5 },
  { s: "pop", t: T_VASO + 0.05, v: 0.6 }, { s: "chorrito", t: T_AGUA + 0.15, v: 0.9 },
  { s: "click", t: T_TAPA + 0.15, v: 0.8 }, { s: "molinillo", t: T_LICUA, v: 1 },
  { s: "chorrito", t: T_SIRVE, v: 0.7 }, { s: "ding", t: T_LISTO, v: 0.6 },
];
