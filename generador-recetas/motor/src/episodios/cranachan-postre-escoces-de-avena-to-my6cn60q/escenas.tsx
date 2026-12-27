// Cranachan (Escocia): avena tostada en la sartén, frambuesas aplastadas, yogur con miel y capas en un vaso.
// Estilo FRENTE: cocina vista de frente, un recipiente por plano, Chip en la palabra de la cantidad.
import React from "react";
import {
  Frente, Chip, BolVidrio, Cuenco, SartenF, Hornilla, Cucharita, ChorroF, Listo, Apoyo, Vapor, F, TOPE, mezcla,
  V, esc, en, k, io, outC, lerp, pop, rnd, clamp, vaiven, palabras,
} from "../../kit";
import type { Sfx } from "../../Video";

const AVENA = "#E6D3A8", TOSTADA = "#C98F3E", FRAM = "#D94A6A", FRAM_OSC = "#A8304D", PURE = "#B8284A";
const YOGUR = "#F7F3EA", MIEL = "#E9A62B";

// tiempo de la palabra i de una línea (si no hay tiempos por palabra, reparte la línea)
const pw = (id: string, i: number, u: number) => { const p = palabras(id)[i]; return p ? p[0] : en(id, u); };

// ---------- momentos (todo sale de la voz) ----------
const S2 = esc("s02").s;
const T_ING = [S2 - 0.3, S2 + 0.15, S2 + 0.6, S2 + 1.05];
const T_AVENA = esc("s03").s - 0.3, T_DORE = pw("s03a", 8, 0.9), T_HUELE = V("s03b").s;
const T_MITAD = pw("s04a", 3, 0.5), T_CHAF = pw("s04a", 0, 0.05);
const T_CUCH = pw("s05a", 5, 0.65), T_MEZCLA = T_CUCH + 0.6;
const T_CAPAS = pw("s06a", 1, 0.1);
const T_Y1 = pw("s06a", 3, 0.3), T_F1 = pw("s06a", 4, 0.5), T_A1 = pw("s06a", 6, 0.7);
const T_Y2 = pw("s06b", 0, 0.05), T_F2 = pw("s06b", 1, 0.2), T_A2 = pw("s06b", 3, 0.4);
const T_CORONA = pw("s07a", 2, 0.25), T_LISTO = pw("s07a", 5, 0.85);

// ---------- piezas propias (de perfil, base en y = 0) ----------
const Frambuesa: React.FC<{ x: number; y: number; r?: number; rot?: number; s?: number }> = ({ x, y, r = 20, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse rx={r} ry={r * 1.05} fill={FRAM} />
    {[[-0.45, -0.4], [0.1, -0.55], [0.5, -0.15], [-0.5, 0.2], [0, 0.05], [0.4, 0.5], [-0.15, 0.6]].map(([a, b], i) => (
      <circle key={i} cx={a * r} cy={b * r} r={r * 0.34} fill={i % 2 ? FRAM : "#E25D7B"} stroke={FRAM_OSC} strokeWidth={1.5} />
    ))}
    <ellipse cx={-r * 0.35} cy={-r * 0.45} rx={r * 0.22} ry={r * 0.12} fill="#fff" opacity={0.45} />
  </g>
);

const Copo: React.FC<{ x: number; y: number; rot: number; color: string; s?: number }> = ({ x, y, rot, color, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse rx={13} ry={8} fill={color} />
    <ellipse cx={-3} cy={-2} rx={6} ry={2.5} fill="#fff" opacity={0.3} />
  </g>
);

/** vaso de yogur natural (sin marca) */
const PoteYogur: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${TOPE})`}>
    <Apoyo x={0} y={0} ancho={190} />
    <path d="M-95 -250 L95 -250 L78 0 L-78 0 Z" fill="#FBFBF8" />
    <rect x={-92} y={-180} width={184} height={70} fill="#7FB3D9" transform="skewX(0)" />
    <path d="M-30 -145 q30 -30 60 0" stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" />
    <rect x={-104} y={-268} width={208} height={26} rx={10} fill="#E4E8EC" />
    <ellipse cx={0} cy={-270} rx={90} ry={14} fill={YOGUR} />
    <path d="M-80 -240 L-66 -16" stroke="#fff" strokeWidth={10} opacity={0.6} strokeLinecap="round" />
  </g>
);

/** tarro de miel de vidrio con cucharón de madera */
const TarroMiel: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <Apoyo x={0} y={0} ancho={200} />
    <g transform="rotate(14 0 -230)">
      <rect x={-10} y={-380} width={20} height={200} rx={10} fill="#9C6B3A" />
      {[0, 1, 2].map((i) => <rect key={i} x={-28} y={-410 + i * 24} width={56} height={16} rx={8} fill="#B07A44" />)}
    </g>
    <path d="M-100 -200 Q-110 -110 -96 -20 Q-90 0 -60 0 L60 0 Q90 0 96 -20 Q110 -110 100 -200 Z" fill={MIEL} opacity={0.95} />
    <path d="M-100 -200 Q-110 -110 -96 -20 Q-90 0 -60 0 L60 0 Q90 0 96 -20 Q110 -110 100 -200 Z" fill="none" stroke={F.vidrioBorde} strokeWidth={5} />
    <rect x={-80} y={-232} width={160} height={36} rx={8} fill="#8A5A2B" />
    <path d="M-70 -180 Q-80 -110 -68 -40" stroke="#fff" strokeWidth={10} opacity={0.45} fill="none" strokeLinecap="round" />
    <ellipse cx={20} cy={-110} rx={40} ry={20} fill="#F6C55A" opacity={0.6} />
  </g>
);

// copos de avena (posiciones fijas)
const COPOS = (() => {
  const R = rnd(21);
  return Array.from({ length: 46 }, (_, i) => ({ dx: (R() - 0.5) * 340, dy: R() * 26, rot: R() * 180, orden: i / 46 + R() * 0.08 }));
})();
// frambuesas en el bol: la mitad (pares) se aplasta
const BAYAS = (() => {
  const R = rnd(8);
  return Array.from({ length: 14 }, (_, i) => ({ dx: -120 + (i % 7) * 40 + (R() - 0.5) * 12, dy: -30 - Math.floor(i / 7) * 34 - R() * 8, rot: R() * 60 - 30 }));
})();

// ---------- s02 · ingredientes: avena, frambuesas, yogur y miel de pie sobre la encimera ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const sube = (i: number, x: number, el: React.ReactNode) => {
    const p = pop(t, T_ING[i], 0.4);
    if (p <= 0) return null;
    return <g key={i} transform={`translate(${x} ${TOPE}) scale(${p}) translate(${-x} ${-TOPE})`}>{el}</g>;
  };
  const R = rnd(3);
  const montonAvena = Array.from({ length: 22 }, () => ({ x: (R() - 0.5) * 190, y: -110 - R() * 50, r: R() * 180 }));
  const montonFram = [[-70, -112], [-25, -118], [20, -116], [65, -110], [-48, -146], [0, -150], [45, -144], [-20, -176], [25, -174]];
  return (
    <Frente t={t} id="s02" base={1} z={0.05} encima={<Chip t={t} at={T_ING[3] + 0.15} texto="MIEL" />}>
      {sube(0, 150, (
        <g transform={`translate(150 ${TOPE}) scale(1.25) translate(-150 ${-TOPE})`}>
          <Cuenco x={150} ancho={230} color={F.ceramica} colorOsc={F.ceramicaOsc} lleno={AVENA} alto={44}>
            {montonAvena.map((c, i) => <Copo key={i} x={c.x * 0.95} y={c.y + 10} rot={c.r} color={i % 3 ? "#D9C28E" : "#F2E4C2"} />)}
          </Cuenco>
        </g>
      ))}
      {sube(1, 405, (
        <g transform={`translate(405 ${TOPE}) scale(1.2) translate(-405 ${-TOPE})`}>
          <Cuenco x={405} ancho={230} color={F.azulBol} colorOsc={F.azulBolOsc}>
            {montonFram.map(([dx, dy], i) => <Frambuesa key={i} x={dx} y={dy + 4} r={22} rot={i * 23} />)}
          </Cuenco>
        </g>
      ))}
      {sube(2, 665, <PoteYogur x={665} />)}
      {sube(3, 915, <TarroMiel x={915} s={0.95} />)}
    </Frente>
  );
};

// ---------- s03 · paso 1: la avena cae en la sartén y se tuesta (beige → dorado), huele a galleta ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const tost = io(k(t, T_AVENA + 0.6, T_DORE + 0.6));
  const col = mezcla(AVENA, TOSTADA, tost);
  const caida = k(t, T_AVENA, T_AVENA + 0.9);
  const remueve = k(t, T_AVENA + 0.9, T_AVENA + 1.2) * (1 - k(t, esc("s03").e - 0.3, esc("s03").e));
  const pala = vaiven(t, 1.3) * 120 * remueve;
  return (
    <Frente t={t} id="s03" cx={580} base={1.6} z={0.07} luz={{ x: 540, y: 900 }}
      encima={<Chip t={t} at={T_DORE - 0.2} texto="3 MIN" y={230} barra={k(t, T_DORE - 0.2, esc("s03").e)} />}>
      <Hornilla t={t} x={540} on={1} ancho={360} />
      <SartenF t={t} x={540} capa={outC(caida) * 0.9} color={col} chisporrotea={0.4 * k(t, T_AVENA + 0.3, T_AVENA + 0.6)}>
        {caida > 0 && <ellipse cx={0} cy={-68} rx={170} ry={30 * outC(caida)} fill={col} />}
        {COPOS.map((c, i) => {
          const a = T_AVENA + c.orden * 0.7, u = outC(k(t, a, a + 0.4));
          if (u <= 0) return null;
          const mov = u >= 1 ? pala * 0.25 * Math.sin(i) : 0;
          return <Copo key={i} x={c.dx * 0.55 + mov} y={lerp(-900, -76 - c.dy, u)} rot={c.rot + u * 90} color={mezcla(i % 3 ? "#D9C28E" : "#F2E4C2", i % 3 ? TOSTADA : "#E0A85A", tost)} s={1.2} />;
        })}
      </SartenF>
      {/* pala de madera que remueve */}
      {remueve > 0 && (
        <g transform={`translate(${540 + pala} ${TOPE - 100}) rotate(${-25 + pala * 0.06})`} opacity={remueve}>
          <rect x={-9} y={-320} width={18} height={300} rx={9} fill="#B07A44" />
          <ellipse cx={0} cy={-10} rx={30} ry={46} fill="#C68C52" />
        </g>
      )}
      {/* aroma a galleta */}
      <Vapor t={t} x={540} y={TOPE - 140} ancho={300} fuerza={k(t, T_HUELE - 0.3, T_HUELE + 0.3)} seed={5} />
      {k(t, T_HUELE, T_HUELE + 0.3) > 0 && [0, 1, 2].map((i) => {
        const u = ((t - T_HUELE) * 0.6 + i / 3) % 1;
        return <path key={i} d={`M${440 + i * 100} ${TOPE - 160 - u * 300} q-24 -36 0 -72 t0 -72`} stroke="#F6D79A" strokeWidth={10} fill="none" strokeLinecap="round" opacity={Math.sin(u * Math.PI) * 0.8 * k(t, T_HUELE, T_HUELE + 0.3)} />;
      })}
    </Frente>
  );
};

// ---------- s04 · paso 2: en el bol, el pisador aplasta la mitad de las frambuesas ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const ap = k(t, T_MITAD - 0.2, esc("s04").e - 0.1);
  const ent = io(k(t, T_CHAF, T_CHAF + 0.4)) * (1 - io(k(t, esc("s04").e - 0.25, esc("s04").e + 0.1)));
  const golpe = ap > 0 && ap < 1 ? Math.abs(vaiven(t, 2.5)) : 0;
  const pisY = lerp(-560, -60 - golpe * 70, ent);
  return (
    <Frente t={t} id="s04" base={1.55} z={0.06} encima={<Chip t={t} at={T_MITAD} texto="½ DE LAS FRAMBUESAS" />}>
      <BolVidrio x={540} ancho={340} nivel={0.28 * outC(ap)} color={PURE} id="bfr">
        {BAYAS.map((b, i) => {
          const aplasta = i % 2 === 0 ? outC(clamp(ap * 1.4 - (i / 14) * 0.3)) : 0;
          if (aplasta >= 1) return null;
          return <Frambuesa key={i} x={b.dx} y={b.dy + aplasta * 20} r={20} rot={b.rot} s={1 - aplasta * 0.8} />;
        })}
        {ap > 0 && [0, 1, 2, 3, 4].map((i) => <circle key={`s${i}`} cx={-110 + i * 55} cy={-190 * 0.28 * outC(ap) + 4} r={9} fill={FRAM_OSC} opacity={0.6} />)}
      </BolVidrio>
      {ent > 0 && (
        <g transform={`translate(${560} ${TOPE + pisY})`}>
          <rect x={-10} y={-330} width={20} height={320} rx={10} fill={F.acero} />
          <rect x={-22} y={-380} width={44} height={70} rx={14} fill="#3B2A20" />
          <path d="M-80 0 L-50 -16 L-25 0 L0 -16 L25 0 L50 -16 L80 0" stroke={F.aceroLuz} strokeWidth={10} fill="none" strokeLinejoin="round" />
          <rect x={-84} y={-4} width={168} height={10} rx={5} fill={F.aceroOsc} />
        </g>
      )}
    </Frente>
  );
};

// ---------- s05 · paso 3: yogur en el bol, una cucharada de miel cae y se mezcla ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const H = 340 * 0.56, sup = -H * 0.62;
  const hilo = k(t, T_CUCH + 0.15, T_CUCH + 0.9);
  const mezc = io(k(t, T_MEZCLA, esc("s05").e + 0.2));
  const giro = (t - T_MEZCLA) * 360 * 1.4;
  return (
    <Frente t={t} id="s05" cx={600} base={1.45} z={0.06} encima={<Chip t={t} at={T_CUCH} texto="1 CUCHARADA DE MIEL" />}>
      <BolVidrio x={540} ancho={340} id="byo">
        <rect x={-200} y={sup} width={400} height={-sup + 10} fill={mezcla(YOGUR, "#F3DDA2", mezc * 0.8)} />
        <ellipse cx={0} cy={sup} rx={160} ry={14} fill={mezcla("#FFFFFF", "#F8E6B4", mezc * 0.8)} />
        {/* espiral de miel sobre el yogur, que se va deshaciendo al mezclar */}
        {hilo > 0 && (
          <g transform={`translate(0 ${sup + 8}) scale(1 0.3) rotate(${t > T_MEZCLA ? giro : 0})`} opacity={1 - mezc}>
            <path d="M0 0 m-20 0 a20 20 0 1 1 40 0 a40 40 0 1 1 -80 0 a60 60 0 1 1 120 0 a80 80 0 1 1 -160 0" stroke={MIEL} strokeWidth={16} fill="none"
              strokeDasharray={900} strokeDashoffset={900 * (1 - hilo)} strokeLinecap="round" />
          </g>
        )}
      </BolVidrio>
      <TarroMiel x={830} s={0.8} />
      <Cucharita t={t} at={T_CUCH} x={560} y={TOPE - 330} color={MIEL} desde="der" />
      <ChorroF x1={545} y1={TOPE - 335} x2={540} y2={TOPE + sup + 10} u={k(t, T_CUCH + 0.1, T_CUCH + 0.95)} color={MIEL} ancho={12} />
    </Frente>
  );
};

// ---------- vaso de cranachan: capas que caen y se apilan (se ven a través del vidrio) ----------
const VW = 270, VB = 220, VA = 430, FONDO = 22;
const CAPAS = [
  { c: YOGUR, a: T_Y1, h: 74, tipo: "cremoso" },
  { c: PURE, a: T_F1, h: 50, tipo: "cremoso" },
  { c: TOSTADA, a: T_A1, h: 46, tipo: "avena" },
  { c: YOGUR, a: T_Y2, h: 70, tipo: "cremoso" },
  { c: PURE, a: T_F2, h: 46, tipo: "cremoso" },
  { c: TOSTADA, a: T_A2, h: 40, tipo: "avena" },
] as const;
const CORONA = [[-80, 0], [-30, -6], [25, -4], [78, 2], [-55, -36], [2, -42], [55, -34], [-20, -72], [30, -70]];

const Copa: React.FC<{ t: number; x: number; corona?: boolean }> = ({ t, x, corona = false }) => {
  const forma = `M${-VW / 2} ${-VA} L${VW / 2} ${-VA} L${VB / 2} 0 L${-VB / 2} 0 Z`;
  let y = -FONDO;
  const capas: React.ReactNode[] = [];
  const cae: React.ReactNode[] = [];
  CAPAS.forEach((c, i) => {
    const u = outC(k(t, c.a + 0.25, c.a + 0.7));
    // lo que cae desde fuera de la pantalla
    const f = k(t, c.a - 0.15, c.a + 0.35);
    if (f > 0 && f < 1) {
      if (c.tipo === "cremoso") cae.push(<ellipse key={`c${i}`} cx={0} cy={lerp(-1100, y - 20, io(f))} rx={70} ry={50} fill={c.c} />);
      else for (let j = 0; j < 14; j++) {
        const R = rnd(i * 31 + j), dx = (R() - 0.5) * 180, d = R() * 0.3, ff = clamp((f - d) / 0.7);
        if (ff > 0 && ff < 1) cae.push(<Copo key={`a${i}-${j}`} x={dx} y={lerp(-1100, y - 10, io(ff))} rot={R() * 180} color={j % 3 ? TOSTADA : "#E0A85A"} s={1.3} />);
      }
    }
    if (u > 0) {
      const h = c.h * u;
      capas.push(
        <g key={i}>
          <path d={`M${-VW} ${y + 16} L${VW} ${y + 16} L${VW} ${y - h} Q${VW / 2} ${y - h - 10} 0 ${y - h + 4} Q${-VW / 2} ${y - h + 12} ${-VW} ${y - h} Z`} fill={c.c} />
          {c.tipo === "avena" && Array.from({ length: 16 }, (_, j) => {
            const R = rnd(i * 7 + j);
            return <ellipse key={j} cx={(R() - 0.5) * VW} cy={y - R() * h} rx={10} ry={5} fill={j % 2 ? "#E8B868" : "#A9722C"} transform={`rotate(${R() * 180} ${(R() - 0.5) * VW} ${y - h / 2})`} />;
          })}
          {c.tipo === "cremoso" && c.c === PURE && [0, 1, 2, 3].map((j) => <circle key={j} cx={-90 + j * 60} cy={y - h / 2} r={8} fill={FRAM_OSC} opacity={0.7} />)}
        </g>,
      );
      y -= h;
    }
  });
  const top = y;
  const cid = `copa-${Math.round(x)}`;
  return (
    <g transform={`translate(${x} ${TOPE})`}>
      <Apoyo x={0} y={0} ancho={VB + 60} />
      <defs><clipPath id={cid}><path d={forma} /></clipPath></defs>
      <g clipPath={`url(#${cid})`}>
        <rect x={-VW} y={-FONDO} width={VW * 2} height={FONDO} fill="#DDEBF5" opacity={0.5} />
        {capas}
      </g>
      {cae}
      {corona && CORONA.map(([dx, dy], i) => {
        const a = T_CORONA + i * 0.08, u = outC(k(t, a, a + 0.4));
        if (u <= 0) return null;
        return <Frambuesa key={`co${i}`} x={dx} y={lerp(-1100, top - 18 + dy, u)} r={24} rot={i * 37} />;
      })}
      <path d={forma} fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={6} />
      <line x1={-VB / 2 + 4} x2={VB / 2 - 4} y1={-FONDO} y2={-FONDO} stroke={F.vidrioBorde} strokeWidth={3} opacity={0.6} />
      <path d={`M${-VW * 0.38} ${-VA + 30} L${-VB * 0.36} -40`} stroke="#fff" strokeWidth={12} opacity={0.35} strokeLinecap="round" />
    </g>
  );
};

// ---------- s06 · paso 4: capas de yogur, frambuesa y avena en el vaso ----------
const S06: React.FC<{ t: number }> = ({ t }) => (
  <Frente t={t} id="s06" base={1.4} z={0.08} encima={<Chip t={t} at={T_CAPAS} texto="3 CAPAS" />}>
    <Copa t={t} x={540} />
    <g opacity={0.9}>
      <Cuenco x={210} ancho={200} color={F.ceramica} colorOsc={F.ceramicaOsc} lleno={TOSTADA} alto={36} />
      <BolVidrio x={880} ancho={210} nivel={0.4 * (1 - 0.5 * k(t, T_F1, T_F2 + 0.4))} color={PURE} id="bp2" />
    </g>
  </Frente>
);

// ---------- s07 · paso 5: corona de frambuesas enteras y listo ----------
const S07: React.FC<{ t: number }> = ({ t }) => {
  return (
    <Frente t={t} id="s07" cx={540} base={1.6} z={0.07}>
      <Copa t={t} x={540} corona />
      <Listo t={t} at={T_LISTO} x={540} y={TOPE - 360} />
    </Frente>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...T_ING.map((a) => ({ s: "pop" as Sfx, t: a + 0.05, v: 0.6 })),
  { s: "chisporroteo", t: T_AVENA + 0.3, v: 0.7 }, { s: "remover", t: T_AVENA + 1.0, v: 0.5 }, { s: "tic", t: T_DORE - 0.2, v: 0.5 },
  { s: "pop", t: T_MITAD, v: 0.6 }, { s: "remover", t: T_MITAD - 0.1, v: 0.6 },
  { s: "pop", t: T_CUCH, v: 0.5 }, { s: "chorrito", t: T_CUCH + 0.15, v: 0.6 }, { s: "remover", t: T_MEZCLA, v: 0.6 },
  { s: "pop", t: T_CAPAS, v: 0.6 },
  ...[T_Y1, T_F1, T_A1, T_Y2, T_F2, T_A2].map((a) => ({ s: "plato" as Sfx, t: a + 0.3, v: 0.5 })),
  { s: "pop", t: T_CORONA + 0.3, v: 0.5 }, { s: "pop", t: T_CORONA + 0.6, v: 0.5 },
  { s: "ding", t: T_LISTO, v: 0.6 },
];
