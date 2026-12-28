// Kongguksu: fideos en leche de soya helada. Estilo FRENTE: un plano por paso, todo sale de los tiempos de la voz.
import React from "react";
import {
  Frente, Chip, BolVidrio, Cuenco, Licuadora, LIC_FONDO, Jarra, ChorroF, CaeF, Cucharita, Hornilla, OllaF, Colador, PlatoF, Vapor, Listo, Apoyo,
  F, TOPE, mezcla, C, V, esc, en, palabras, k, io, outC, lerp, pop, rnd,
} from "../../kit";
import type { Sfx } from "../../Video";

const SOYA = "#E3C98A", SOYA_OSC = "#C4A25C", SOYA_CRUDA = "#CDB878", FIDEO = "#F4E6C1", FIDEO_OSC = "#D9BF84";
const SESAMO = "#E9D5A1", MEZCLA = "#DCCB9E", CREMA = "#F8F2E3", PEPINO = "#3E7A35", PEPINO_LUZ = "#DDEBB8";

/** inicio de la palabra i de una línea; si no hay tiempos por palabra, la fracción f */
const pal = (id: string, i: number, f: number) => palabras(id)[i]?.[0] ?? en(id, f);

// ---------- momentos ----------
const S2 = esc("s02").s;
const T_ING1 = S2 - 0.3, T_ING2 = S2 - 0.12, T_ING3 = S2 + 0.3, T_TANDA = pal("s02a", 2, 0.42) - 0.05, T_ING4 = T_TANDA + 0.12, T_ING5 = T_TANDA + 0.5;
const T_SOYA = V("s03a").s, T_CHIP_SOYA = pal("s03a", 1, 0.1), T_AGUA = pal("s03a", 5, 0.5) - 0.05, T_CHIP_AGUA = pal("s03a", 6, 0.62), T_LICUA1 = pal("s03a", 9, 0.82) + 0.1;
const T_CRUDA0 = V("s03b").s - 0.1, T_CRUDA = pal("s03b", 1, 0.1), T_COCIDA0 = pal("s03b", 3, 0.5) - 0.15, T_COCIDA = pal("s03b", 4, 0.6);
const T_SES = pal("s04a", 2, 0.15), T_LICUA2 = pal("s04a", 6, 0.75) - 0.05;
const T_FID = esc("s05").s - 0.2, T_CHIP_FID = pal("s05a", 2, 0.15), T_BANO0 = pal("s05a", 3, 0.4), T_BANO = pal("s05a", 4, 0.5), T_CHIP_BANO = pal("s05a", 6, 0.7);
const T_SIRVE = esc("s06").s - 0.15, T_VIERTE = pal("s06a", 2, 0.22), T_CREMA = pal("s06a", 4, 0.5);
const T_PEP = pal("s07a", 2, 0.17) - 0.15, T_HIELO = pal("s07a", 3, 0.38), T_SAL = pal("s07a", 5, 0.56), T_LISTO = pal("s07a", 9, 0.87);

// ---------- piezas ----------
const Grano: React.FC<{ x: number; y: number; r?: number; rot?: number; color?: string }> = ({ x, y, r = 17, rot = 0, color = SOYA }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse rx={r} ry={r * 0.82} fill={color} stroke={SOYA_OSC} strokeWidth={2.5} />
    <ellipse cx={r * 0.35} cy={r * 0.3} rx={r * 0.26} ry={r * 0.12} fill={SOYA_OSC} />
    <ellipse cx={-r * 0.3} cy={-r * 0.36} rx={r * 0.32} ry={r * 0.17} fill="#fff" opacity={0.55} />
  </g>
);

const GRANOS = (() => {
  const R = rnd(8);
  return Array.from({ length: 52 }, (_, i) => ({ dx: (R() - 0.5) * 165, dy: -(i / 52) * 125 - R() * 12, rot: R() * 180, orden: i / 52 }));
})();

/** montículo de granos, de atrás hacia delante; base en (x, y) */
const Monton: React.FC<{ x: number; y: number; ancho: number; alto: number; r?: number; color?: string }> = ({ x, y, ancho, alto, r = 19, color }) => {
  const filas = 5;
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: filas }, (_, f) => {
        const u = 1 - f / filas, w = ancho * Math.sqrt(1 - u * u * 0.85), n = Math.max(3, Math.round(w / (r * 1.5)));
        return Array.from({ length: n }, (_, i) => (
          <Grano key={`${f}-${i}`} x={-w / 2 + (w * (i + 0.5)) / n + (f % 2 ? 5 : -5)} y={-alto * u + 8 * Math.sin(i * 2.3 + f)} r={r} rot={(i * 67 + f * 41) % 180} color={color} />
        ));
      })}
    </g>
  );
};

/** nido de fideos: hebras curvas dentro de una elipse; centro en (0, 0) */
const Nido: React.FC<{ rx: number; ry: number; n?: number; seed?: number; grosor?: number }> = ({ rx, ry, n = 26, seed = 5, grosor = 11 }) => {
  const R = rnd(seed);
  return (
    <g>
      <ellipse rx={rx * 0.97} ry={ry * 0.95} fill={FIDEO_OSC} />
      {Array.from({ length: n }, (_, i) => {
        const e = 0.3 + 0.68 * R(), a = R() * 360, ox = (R() - 0.5) * rx * 0.5 * (1 - e), oy = (R() - 0.5) * ry * (1 - e);
        const p = (g: number) => `${ox + Math.cos((g * Math.PI) / 180) * rx * e} ${oy + Math.sin((g * Math.PI) / 180) * ry * e}`;
        const d = `M${p(a)} A${rx * e} ${ry * e} 0 1 1 ${p(a + 230 + R() * 60)}`;
        return (
          <g key={i} fill="none" strokeLinecap="round">
            <path d={d} stroke={FIDEO_OSC} strokeWidth={grosor + 4} />
            <path d={d} stroke={i % 3 ? FIDEO : "#FBF1D6"} strokeWidth={grosor} />
          </g>
        );
      })}
    </g>
  );
};

const Hielo: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 80 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.18} fill="#CFE8F8" opacity={0.92} stroke="#fff" strokeWidth={4} />
    <rect x={-s * 0.3} y={-s * 0.3} width={s * 0.6} height={s * 0.6} rx={s * 0.12} fill="#EAF6FD" opacity={0.8} />
    <path d={`M${-s * 0.32} ${s * 0.1} L${-s * 0.32} ${-s * 0.32} L${s * 0.05} ${-s * 0.32}`} stroke="#fff" strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

const Rodaja: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 46 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={PEPINO} /><circle r={r * 0.86} fill={PEPINO_LUZ} /><circle r={r * 0.52} fill="#EDF5D2" />
    {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx={r * 0.36} rx={r * 0.13} ry={r * 0.06} fill="#B9CF86" transform={`rotate(${a})`} />)}
  </g>
);

/** dónde queda el pico de la Jarra (esquina de la boca) para que el chorro salga de ahí */
const pico = (x: number, y: number, giro: number, w: number, h: number) => {
  const a = (giro * Math.PI) / 180;
  return { x: x - (w / 2) * Math.cos(a) - h * Math.sin(a), y: y + (w / 2) * Math.sin(a) - h * Math.cos(a) };
};

// ---------- s02 · ingredientes, en dos tandas ----------
const NOMBRES: [number, string][] = [[T_ING1, "SOYA COCIDA"], [T_ING2, "FIDEOS DE TRIGO"], [T_ING3, "PEPINO"], [T_ING4, "AJONJOLÍ"], [T_ING5, "SAL"]];
const Entra: React.FC<{ t: number; a: number; x: number; children: React.ReactNode }> = ({ t, a, x, children }) => {
  const p = pop(t, a, 0.32);
  return p > 0 ? <g transform={`translate(${x} ${TOPE}) scale(${p})`}>{children}</g> : null;
};
const S02: React.FC<{ t: number }> = ({ t }) => {
  const sale = io(k(t, T_TANDA - 0.12, T_TANDA + 0.2));
  const R = rnd(21);
  const semillas = Array.from({ length: 150 }, () => ({ x: (R() - 0.5) * 224, y: -12 - R() * 218, r: R() * 180 }));
  return (
    <Frente t={t} id="s02" base={1} z={0.05} encima={NOMBRES.map(([a, n], i) => {
      const fin = NOMBRES[i + 1]?.[0] ?? 1e9;
      return t >= a && t < fin ? <Chip key={n} t={t} at={a} texto={n} /> : null;
    })}>
      {sale < 1 && (
        <g transform={`translate(${-1150 * sale} 0)`}>
          <Entra t={t} a={T_ING1} x={205}>
            <Monton x={0} y={-130} ancho={290} alto={125} r={23} />
            <Cuenco x={0} y={0} ancho={330} />
          </Entra>
          <Entra t={t} a={T_ING2} x={550}>
            <PlatoF x={0} y={0} ancho={330}><g transform="translate(0 -132)"><Nido rx={138} ry={118} n={30} /></g></PlatoF>
          </Entra>
          <Entra t={t} a={T_ING3} x={875}>
            <Apoyo x={0} y={0} ancho={260} />
            <g transform="translate(30 0) rotate(7)">
              <rect x={-60} y={-370} width={120} height={370} rx={58} fill={PEPINO} />
              {[-34, 0, 34].map((x) => <rect key={x} x={x - 5} y={-335} width={10} height={300} rx={5} fill="#5E9A4A" opacity={0.75} />)}
              <rect x={-9} y={-388} width={18} height={26} rx={7} fill="#6E8F3C" />
            </g>
            <Rodaja x={-62} y={-60} r={60} /><Rodaja x={36} y={-50} r={50} />
          </Entra>
        </g>
      )}
      <Entra t={t} a={T_ING4} x={300}>
        <Apoyo x={0} y={0} ancho={290} />
        <rect x={-130} y={-330} width={260} height={330} rx={34} fill="rgba(220,236,248,0.16)" />
        <rect x={-119} y={-240} width={238} height={230} rx={26} fill={SESAMO} />
        {semillas.map((s, i) => <ellipse key={i} cx={s.x} cy={s.y} rx={9} ry={5.5} transform={`rotate(${s.r} ${s.x} ${s.y})`} fill={i % 3 ? "#F8EBC8" : "#C9A96E"} />)}
        <rect x={-130} y={-330} width={260} height={330} rx={34} fill="none" stroke={F.vidrioBorde} strokeWidth={6} />
        <rect x={-122} y={-388} width={244} height={62} rx={14} fill="#B98149" /><rect x={-122} y={-388} width={244} height={16} rx={8} fill="#D9A867" />
        <path d="M-100 -290 L-100 -50" stroke="#fff" strokeWidth={12} opacity={0.45} strokeLinecap="round" />
      </Entra>
      <Entra t={t} a={T_ING5} x={755}>
        <path d="M-165 -170 Q-70 -330 0 -335 Q70 -330 165 -170 Z" fill="#FFFFFF" />
        <path d="M20 -333 Q80 -320 165 -170 L60 -170 Q70 -260 20 -333 Z" fill="#DDE4EC" />
        <Cuenco x={0} y={0} ancho={400} color="#C9704A" colorOsc="#9E5232" />
      </Entra>
    </Frente>
  );
};

// ---------- s03 · soya + agua a la licuadora; después, «cruda nunca, siempre cocida» ----------
const NIVEL_1 = 0.56;
const S03: React.FC<{ t: number }> = ({ t }) => {
  if (t >= T_COCIDA0) return (
    <Frente t={t} id="s03" base={1.35} encima={<Chip t={t} at={T_COCIDA} texto="SIEMPRE BIEN COCIDA" />}>
      <Hornilla t={t} x={540} />
      <OllaF t={t} x={540} nivel={0.85} color="#D9C48E" hierve={1} id="ollaSoya">
        {GRANOS.map((p, i) => <Grano key={i} x={p.dx * 2} y={-48 + p.dy * 1.15 + 9 * Math.sin(t * 6 + i * 1.9)} rot={p.rot + t * 30} r={18} />)}
      </OllaF>
      <Vapor t={t} x={540} y={740} ancho={300} />
    </Frente>
  );
  if (t >= T_CRUDA0) {
    const x = pop(t, T_CRUDA + 0.08, 0.28);
    return (
      <Frente t={t} id="s03" base={1.45} encima={<Chip t={t} at={T_CRUDA} texto="CRUDA, NUNCA" />}>
        <Monton x={540} y={TOPE - 165} ancho={370} alto={120} r={20} color={SOYA_CRUDA} />
        <Cuenco x={540} ancho={420} color={F.ceramicaOsc} colorOsc="#B7AD9B" />
        {x > 0 && (
          <g transform={`translate(540 ${TOPE - 175}) scale(${x}) rotate(-6)`} strokeLinecap="round">
            <path d="M-95 -95 L95 95 M95 -95 L-95 95" stroke="#fff" strokeWidth={54} />
            <path d="M-95 -95 L95 95 M95 -95 L-95 95" stroke={C.rojo} strokeWidth={36} />
          </g>
        )}
      </Frente>
    );
  }
  const agua = k(t, T_AGUA + 0.08, T_AGUA + 0.65), licua = k(t, T_LICUA1, T_LICUA1 + 0.12), mez = k(t, T_LICUA1, T_LICUA1 + 0.35);
  const jarra = io(k(t, T_AGUA - 0.3, T_AGUA)) * (1 - io(k(t, T_AGUA + 0.65, T_AGUA + 0.9)));
  const jx = lerp(1250, 830, jarra), giro = 100 * jarra, b = pico(830, 390, 100, 150, 210);
  return (
    <Frente t={t} id="s03" cx={580} base={1.25} encima={t < T_CHIP_AGUA
      ? <Chip t={t} at={T_CHIP_SOYA} texto="1 TAZA DE SOYA COCIDA" /> : <Chip t={t} at={T_CHIP_AGUA} texto="2 TAZAS DE AGUA FRÍA" />}>
      <Licuadora t={t} x={580} nivel={NIVEL_1 * agua} color={mezcla(F.agua, MEZCLA, mez)} licua={licua} tapa={io(k(t, T_LICUA1 - 0.25, T_LICUA1 - 0.02))}>
        {mez < 1 && GRANOS.map((p, i) => {
          const a = T_SOYA - 0.35 + p.orden * 0.75, u = io(k(t, a, a + 0.35));
          return u > 0 ? <g key={i} opacity={1 - mez}><Grano x={p.dx} y={lerp(-900, LIC_FONDO - 18 + p.dy, u) - agua * (8 + 10 * Math.sin(i + t * 5))} rot={p.rot} /></g> : null;
        })}
      </Licuadora>
      {/* los que todavía van por el aire, por encima de la boca */}
      {GRANOS.map((p, i) => {
        const a = T_SOYA - 0.35 + p.orden * 0.75, u = io(k(t, a, a + 0.35)), y = lerp(-900, LIC_FONDO - 18 + p.dy, u);
        return u > 0 && y < -560 ? <Grano key={i} x={580 + p.dx} y={TOPE + y} rot={p.rot} /> : null;
      })}
      {jarra > 0 && <Jarra x={jx} y={390} giro={giro} nivel={1 - 0.85 * agua} ancho={150} alto={210} asa />}
      <ChorroF x1={b.x} y1={b.y} x2={580} y2={TOPE - 200 - 150 * agua} u={k(t, T_AGUA, T_AGUA + 0.75)} ancho={28} />
    </Frente>
  );
};

// ---------- s04 · una cucharada de ajonjolí y se licúa hasta quedar crema ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const licua = k(t, T_LICUA2, T_LICUA2 + 0.12), mez = k(t, T_LICUA2, T_LICUA2 + 0.55);
  const sup = LIC_FONDO - 410 * NIVEL_1;
  const R = rnd(14);
  return (
    <Frente t={t} id="s04" cx={585} base={1.4} z={0.07} encima={<Chip t={t} at={T_SES} texto="1 CDA DE AJONJOLÍ" />}>
      <Licuadora t={t} x={580} nivel={NIVEL_1 + 0.06 * mez} color={mezcla(MEZCLA, CREMA, mez)} licua={licua} tapa={io(k(t, T_LICUA2 - 0.3, T_LICUA2 - 0.04))} id="lic4">
        {/* grumos de soya que aún quedan */}
        <g opacity={1 - mez}>
          {Array.from({ length: 34 }, (_, i) => <circle key={i} cx={(R() - 0.5) * 190} cy={LIC_FONDO - 14 - R() * 195 + 5 * Math.sin(t * 2 + i)} r={4 + R() * 6} fill={i % 2 ? SOYA_OSC : "#F1E4BD"} opacity={0.8} />)}
          <CaeF t={t} a={T_SES + 0.02} x={0} y0={-640} y1={sup + 14} n={80} ancho={180} dur={0.65} color="#FFF3D2" tam={24} forma="grano" />
        </g>
      </Licuadora>
      <CaeF t={t} a={T_SES + 0.02} x={580} y0={TOPE - 640} y1={TOPE + sup + 14} n={80} ancho={180} dur={0.65} color="#FFF3D2" tam={24} forma="grano" quedan={false} />
      <Cucharita t={t} at={T_SES} x={625} y={425} color={SESAMO} />
    </Frente>
  );
};

// ---------- s05 · los fideos hierven y luego, baño de agua fría en el colador ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_BANO0) {
    const cae = outC(k(t, T_FID, T_FID + 0.5));
    return (
      <Frente t={t} id="s05" base={1.35} encima={<Chip t={t} at={T_CHIP_FID} texto="FIDEOS DE TRIGO" />}>
        <Hornilla t={t} x={540} />
        <OllaF t={t} x={540} nivel={0.88} color="#A9CCDF" hierve={1} acero id="ollaFid">
          <g transform={`translate(0 ${lerp(-560, -125, cae) + 6 * Math.sin(t * 7)}) rotate(${3 * Math.sin(t * 5)})`}><Nido rx={168} ry={82} n={34} seed={9} /></g>
        </OllaF>
        {cae < 0.55 && <g transform={`translate(540 ${TOPE - 30 + lerp(-560, -125, cae)})`}><Nido rx={168} ry={82} n={34} seed={9} /></g>}
        <Vapor t={t} x={540} y={740} ancho={300} />
      </Frente>
    );
  }
  const jarra = io(k(t, T_BANO0 - 0.1, T_BANO)), b = pico(810, 560, 80, 160, 220), agua = k(t, T_BANO, T_BANO + 0.9);
  return (
    <Frente t={t} id="s05" cx={560} base={1.4} encima={<Chip t={t} at={T_CHIP_BANO} texto="AGUA FRÍA" />}>
      <g transform={`translate(540 ${TOPE - 268})`}><Nido rx={150} ry={74} n={32} seed={9} /></g>
      <ChorroF x1={b.x} y1={b.y} x2={540} y2={TOPE - 325} u={k(t, T_BANO - 0.05, T_BANO + 1.8)} ancho={34} />
      {/* salpicaduras sobre los fideos */}
      {agua > 0.1 && Array.from({ length: 10 }, (_, i) => {
        const u = ((t * 2.4 + i * 0.31) % 1 + 1) % 1, d = i % 2 ? 1 : -1;
        return <circle key={i} cx={540 + d * u * (50 + i * 11)} cy={TOPE - 330 - Math.sin(u * Math.PI) * (30 + i * 5)} r={7} fill="#CFE8F8" opacity={1 - u} />;
      })}
      {/* gotas que cuelan al bol */}
      <BolVidrio x={540} ancho={320} nivel={0.12 + 0.4 * agua} id="bolAgua" />
      {agua > 0.1 && [-80, -40, 0, 40, 80].map((dx, i) => {
        const u = ((t * 3 + i * 0.37) % 1 + 1) % 1;
        return <ellipse key={dx} cx={540 + dx} cy={lerp(TOPE - 165, TOPE - 70, u)} rx={5} ry={13} fill="#CFE8F8" opacity={0.9 * (1 - u * 0.5)} />;
      })}
      <Colador x={540} y={TOPE - 262} ancho={340} />
      {jarra > 0 && <Jarra x={lerp(1150, 810, jarra)} y={560} giro={80 * jarra} nivel={1 - 0.6 * agua} ancho={160} alto={220} asa />}
    </Frente>
  );
};

// ---------- s06 y s07 · el mismo bol: fideos, crema, y la corona ----------
const BOL = 520, SUP = -205; // ancho del bol y altura de la crema dentro de él
const BolKong: React.FC<{ t: number; crema: number; baja?: number; children?: React.ReactNode }> = ({ t, crema, baja = 1, children }) => {
  const y = lerp(-20, SUP, crema);
  const olas = Array.from({ length: 6 }, (_, i) => `q50 ${(i % 2 ? 1 : -1) * 9 * Math.sin(t * 3 + 1)} 100 0`).join(" ");
  const capa = `M-300 20 L-300 ${y} ${olas} L300 20 Z`; // una capa detrás de los fideos y otra delante
  return (
    <g>
      {baja < 1 && <g transform={`translate(540 ${TOPE + lerp(-620, -118, baja)})`}><Nido rx={186} ry={108} n={40} seed={12} /></g>}
      <BolVidrio x={540} ancho={BOL} id="kong">
        {crema > 0 && <path d={capa} fill={CREMA} />}
        <g transform={`translate(0 ${lerp(-620, -118, baja)})`}><Nido rx={186} ry={108} n={40} seed={12} /></g>
        {crema > 0 && <path d={capa} fill={CREMA} opacity={0.8} />}
      </BolVidrio>
      {children}
    </g>
  );
};

const S06: React.FC<{ t: number }> = ({ t }) => {
  const baja = outC(k(t, T_SIRVE, T_SIRVE + 0.4)), crema = k(t, T_VIERTE + 0.1, esc("s06").e - 0.15);
  const jarra = io(k(t, T_VIERTE - 0.35, T_VIERTE)), b = pico(800, 520, 75, 180, 240);
  return (
    <Frente t={t} id="s06" cx={550} base={1.35} encima={<Chip t={t} at={T_CREMA} texto="CREMA HELADA" />}>
      <ChorroF x1={b.x} y1={b.y} x2={540} y2={TOPE + lerp(-215, SUP, crema)} u={0.74 * k(t, T_VIERTE, T_VIERTE + 0.75)} color={CREMA} ancho={44} />
      <BolKong t={t} crema={crema} baja={baja} />
      {jarra > 0 && <Jarra x={lerp(1200, 800, jarra)} y={520} giro={75 * jarra} nivel={1 - 0.6 * crema} color={CREMA} ancho={180} alto={240} asa />}
    </Frente>
  );
};

const TIRAS = (() => {
  const R = rnd(33);
  return Array.from({ length: 16 }, (_, i) => ({ x: -72 + (i % 8) * 20 + R() * 10, y: -R() * 26 - (i > 7 ? 24 : 0), rot: -38 + R() * 76, a: R() * 0.3 }));
})();
const HIELOS = [{ x: -158, y: -8, rot: -14, a: 0 }, { x: 152, y: -10, rot: 12, a: 0.12 }, { x: 92, y: 24, rot: -8, a: 0.24 }, { x: -92, y: 26, rot: 9, a: 0.32 }];
const S07: React.FC<{ t: number }> = ({ t }) => {
  const sal = io(k(t, T_SAL - 0.3, T_SAL)) * (1 - io(k(t, T_SAL + 0.6, T_SAL + 0.85)));
  const flota = 3 * Math.sin(t * 3);
  return (
    <Frente t={t} id="s07" base={1.45} z={0.09} encima={<Chip t={t} at={T_SAL} texto="1 PIZCA DE SAL" />}>
      <BolKong t={t} crema={1}>
        {HIELOS.map((h, i) => {
          const u = outC(k(t, T_HIELO - 0.12 + h.a, T_HIELO + 0.2 + h.a));
          return u > 0 ? <Hielo key={i} x={540 + h.x} y={TOPE + lerp(-1100, SUP + h.y, u) + (u >= 1 ? flota * (i % 2 ? 1 : -1) : 0)} rot={h.rot + 90 * (1 - u)} s={78} /> : null;
        })}
        {TIRAS.map((p, i) => {
          const u = outC(k(t, T_PEP + p.a, T_PEP + p.a + 0.35));
          return u > 0 ? (
            <g key={i} transform={`translate(${540 + p.x} ${TOPE + lerp(-1100, SUP - 22 + p.y, u)}) rotate(${p.rot + 120 * (1 - u)})`}>
              <rect x={-58} y={-8} width={116} height={16} rx={7} fill={PEPINO_LUZ} /><rect x={-58} y={-8} width={116} height={6} rx={3} fill={i % 2 ? PEPINO : "#5E9A4A"} />
            </g>
          ) : null;
        })}
      </BolKong>
      <CaeF t={t} a={T_SAL} x={540} y0={610} y1={TOPE + SUP - 40} n={24} ancho={130} dur={0.5} color="#FFFFFF" tam={18} forma="grano" seed={6} />
      {sal > 0 && (
        <g transform={`translate(${lerp(1150, 652, sal)} ${555 + 12 * Math.sin(t * 40) * sal}) rotate(${-125 * sal})`}>
          <path d="M-42 0 L42 0 L34 -120 L-34 -120 Z" fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={5} />
          <path d="M-39 -6 L39 -6 L36 -70 L-36 -70 Z" fill="#fff" />
          <path d="M-38 -118 Q-36 -160 0 -160 Q36 -160 38 -118 Z" fill={F.acero} />
          {[-16, 0, 16].map((x) => <circle key={x} cx={x} cy={-146} r={4} fill="#4A4F57" />)}
        </g>
      )}
      <Listo t={t} at={T_LISTO} x={540} y={TOPE - 230} />
    </Frente>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...[S2 + 0.02, T_ING2, T_ING3, T_ING4, T_ING5].map((x) => ({ s: "pop" as Sfx, t: x, v: 0.6 })), { s: "whoosh", t: T_TANDA - 0.1, v: 0.5 },
  { s: "rallar", t: T_SOYA, v: 0.5 }, { s: "pop", t: T_CHIP_SOYA, v: 0.5 }, { s: "chorrito", t: T_AGUA, v: 0.9 }, { s: "molinillo", t: T_LICUA1, v: 0.8 },
  { s: "toque", t: T_CRUDA + 0.08, v: 0.9 }, { s: "hervor", t: T_COCIDA0, v: 0.9 }, { s: "pop", t: T_COCIDA, v: 0.5 },
  { s: "rallar", t: T_SES, v: 0.5 }, { s: "click", t: T_LICUA2 - 0.06, v: 0.8 }, { s: "molinillo", t: T_LICUA2, v: 1 },
  { s: "hervor", t: esc("s05").s, v: 0.9 }, { s: "chorrito", t: T_BANO, v: 1 }, { s: "pop", t: T_CHIP_BANO, v: 0.5 },
  { s: "plato", t: T_SIRVE + 0.3, v: 0.6 }, { s: "chorrito", t: T_VIERTE, v: 1 }, { s: "pop", t: T_CREMA, v: 0.5 },
  { s: "corte", t: T_PEP + 0.2, v: 0.4 }, { s: "click", t: T_HIELO + 0.1, v: 0.8 }, { s: "click", t: T_HIELO + 0.32, v: 0.7 }, { s: "rallar", t: T_SAL, v: 0.35 },
  { s: "ding", t: T_LISTO, v: 0.7 },
];
