// Yogur con fresas y ajonjolí tostado · FORMATO B. «En tu cuerpo» con los primeros planos de hueso y dientes (calcio).
import React from "react";
import { Chip, Hornilla, SartenF, TablaF, Listo, F, TOPE, mezcla, C, FONT_SANS, V, esc, k, io, outC, lerp, pop, rnd, clamp } from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Hueso, Dientes } from "../../formato/partes";
import type { Sfx } from "../../Video";

const YOGUR = "#FBF7EE", YOGUR_SOMBRA = "#E8E0CE", FRESA = "#E2394A", FRESA_OSC = "#B82234", FRESA_PULPA = "#F7A0A8", HOJA = "#3E8A3A";
const SESAMO = "#F1E2B8", SESAMO_DORADO = "#D9A24A", MIEL = "#E9A62B";
const CY = 190;

export const COLORES: Record<string, string> = { s01: "#C9457A", s02: "#E07A2E", s03: "#2FA05A", s04: "#6A3FC9", s05: "#1F8A7A", s06: "#123058", s07: "#D2456B" };
export const CORTE_SECO: string[] = [];

const Fresa: React.FC<{ x: number; y: number; s?: number; hojas?: number; rot?: number }> = ({ x, y, s = 1, hojas = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 60 C-60 20 -54 -40 0 -36 C54 -40 60 20 0 60Z" fill={FRESA} />
    {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={-24 + (i % 4) * 16} cy={-14 + Math.floor(i / 4) * 20} rx={2.5} ry={3.5} fill="#FFE07A" />)}
    <ellipse cx={-18} cy={-16} rx={10} ry={6} fill="#fff" opacity={0.3} />
    {hojas > 0 && <path d="M0 -34 L14 -52 L6 -30 L30 -40 L4 -26 L-26 -40 L-6 -30 L-14 -52Z" fill={HOJA} transform={`translate(0 ${-(1 - hojas) * 80}) rotate(${(1 - hojas) * 120})`} opacity={hojas} />}
  </g>
);
/** media fresa (corte hacia la cámara) */
const MediaFresa: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 60 C-60 20 -54 -40 0 -36 C54 -40 60 20 0 60Z" fill={FRESA} />
    <path d="M0 52 C-46 18 -42 -30 0 -28 C42 -30 46 18 0 52Z" fill={FRESA_PULPA} />
    <path d="M0 40 C-16 14 -14 -14 0 -18 C14 -14 16 14 0 40Z" fill="#FFE4E6" />
  </g>
);
const Grano: React.FC<{ x: number; y: number; rot?: number; c?: string }> = ({ x, y, rot = 0, c = SESAMO }) => <ellipse cx={x} cy={y} rx={5} ry={3} fill={c} transform={`rotate(${rot} ${x} ${y})`} />;
const Cuchillo: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(14)`}>
    <path d="M0 0 L-8 -150 L58 -150 L58 -40 Q40 -8 0 0 Z" fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={3} />
    <rect x={-12} y={-250} width={70} height={104} rx={14} fill="#3B2A20" />
  </g>
);
const Sello: React.FC<{ x: number; y: number; u: number; children: React.ReactNode }> = ({ x, y, u, children }) => (u <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${1.4 - 0.4 * outC(u)})`} opacity={clamp(u * 2)}>
    {children}
    <circle r={78} fill="none" stroke="#E2394A" strokeWidth={14} />
    <line x1={-55} y1={55} x2={55} y2={-55} stroke="#E2394A" strokeWidth={14} strokeLinecap="round" />
  </g>
));

// ---------- momentos ----------
const G1 = { pos: W("s01a", "postre"), hor: W("s01a", "horno"), azu: W("s01a", "azúcar"), hue: W("s01a", "huesos."), yog: W("s01b", "yogur,"), fre: W("s01b", "fresas"), ajo: W("s01b", "ajonjolí.") };
const G2 = { s: esc("s02").s, tue: W("s02a", "tuesta"), dos: W("s02a", "dos"), ace: W("s02a", "aceite,"), dor: W("s02a", "dore."), fin: V("s02a").e, e: esc("s02").e };
const G3 = { s: esc("s03").s, lav: W("s03a", "lava"), hoj: W("s03a", "hojas"), mit: W("s03a", "mitad."), fin: V("s03a").e, e: esc("s03").e };
const G4 = { s: esc("s04").s, yog: W("s04a", "yogur,"), fre: W("s04a", "fresas,"), rep: W("s04a", "repite."), fin: V("s04a").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, tos: W("s05a", "tostado"), mie: W("s05a", "miel."), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, cal: W("s06a", "calcio"), hue: W("s06a", "huesos"), b: V("s06b").s, die: W("s06b", "dientes."), e: esc("s06").e };
const G7 = { s: esc("s07").s, gua: W("s07a", "guárdalo"), ant: W("s07a", "antojo."), preg: V("s07b").s, fre: W("s07b", "fresas"), man: W("s07b", "mango?") };

// ---------- la copa con capas (base en y=0): yogur, fresas, yogur, fresas, ajonjolí y miel ----------
const A = 440, ANCHO = 250;
const CAPAS = [
  { tipo: "yogur", at: () => G4.yog, h: 0.24 },
  { tipo: "fresa", at: () => G4.fre, h: 0.2 },
  { tipo: "yogur", at: () => G4.rep - 0.1, h: 0.24 },
  { tipo: "fresa", at: () => G4.rep + 0.35, h: 0.2 },
];
const Copa: React.FC<{ t: number; id: string; llena?: boolean }> = ({ t, id, llena = false }) => {
  const forma = `M${-ANCHO / 2} ${-A} L${ANCHO / 2} ${-A} L${ANCHO * 0.42} 0 L${-ANCHO * 0.42} 0 Z`;
  let base = 0;
  const R = rnd(31);
  const ses = llena ? 1 : outC(k(t, G5.tos - 0.1, G5.tos + 0.5)), miel = llena ? 1 : k(t, G5.mie, G5.fin + 0.3);
  return (
    <g>
      <ellipse cx={0} cy={6} rx={ANCHO * 0.48} ry={13} fill="#000" opacity={0.3} />
      <defs><clipPath id={id}><path d={forma} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        {CAPAS.map((c, i) => {
          const u = llena ? 1 : outC(k(t, c.at(), c.at() + 0.5));
          const h = A * c.h, y0 = -base;
          base += h * (u > 0 ? 1 : 0) * u;
          if (u <= 0) return null;
          if (c.tipo === "yogur") return <g key={i}><rect x={-ANCHO} y={y0 - h * u} width={ANCHO * 2} height={h * u + 2} fill={YOGUR} /><path d={`M${-ANCHO} ${y0 - h * u} q${ANCHO / 2} 10 ${ANCHO} 0 t${ANCHO} 0`} fill={YOGUR_SOMBRA} opacity={0.5} /></g>;
          return (
            <g key={i}>
              <rect x={-ANCHO} y={y0 - h * u} width={ANCHO * 2} height={h * u + 2} fill="#F6D6D8" />
              {[-80, -20, 40, 95].map((x, j) => <MediaFresa key={j} x={x + (i % 2) * 14} y={y0 - h * 0.5 * u} s={0.68} rot={R() * 30 - 15} />)}
            </g>
          );
        })}
      </g>
      {/* ajonjolí y miel encima */}
      {ses > 0 && Array.from({ length: 26 }, (_, i) => <Grano key={i} x={-100 + (i % 13) * 16} y={-base - 4 - Math.floor(i / 13) * 6 + (1 - ses) * -300} rot={i * 37} c={SESAMO_DORADO} />)}
      {miel > 0 && <path d={`M-90 ${-base - 6} q30 ${-14 * miel} 60 0 t60 0 t60 0`} stroke={MIEL} strokeWidth={9} fill="none" strokeLinecap="round" pathLength={1} strokeDasharray={`${miel} 1`} />}
      <path d={forma} fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={6} />
      <path d={`M${-ANCHO / 2 + 26} ${-A + 30} L${-ANCHO * 0.36} -30`} stroke="#fff" strokeWidth={10} opacity={0.35} strokeLinecap="round" />
    </g>
  );
};

// ---------- s01 · gancho: sin horno, sin azúcar, y un hueso que brilla ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const z = io(k(t, V("s01b").s - 0.2, V("s01b").s + 0.4));
  const hue = pop(t, G1.hue, 0.4) * (1 - z);
  return (
    <g>
      <Cam cx={540} s={lerp(1.55, 1.3, z) * (1 + 0.015 * Math.sin(t * 0.9))}>
        <Halo x={540} y={TOPE - 220} r={380} id="h1" color="#FFE0EE" />
        <Apoyado x={540} m={salto(t, G1.pos)}><g transform={`translate(540 ${TOPE})`}><Copa t={t} id="c1" llena /></g></Apoyado>
        {z > 0 && <Apoyado x={230} m={salto(t, G1.yog)} s={pop(t, G1.yog - 0.1, 0.35)}><g transform={`translate(230 ${TOPE})`}><path d="M-90 -150 L90 -150 L78 0 L-78 0 Z" fill="#FFFFFF" stroke="#D8DEE6" strokeWidth={5} /><rect x={-96} y={-170} width={192} height={26} rx={10} fill="#E6EEF6" /></g></Apoyado>}
        {z > 0 && <Apoyado x={850} m={salto(t, G1.fre)} s={pop(t, G1.fre - 0.1, 0.35)}><g transform={`translate(850 ${TOPE})`}>{[-50, 0, 50].map((x, i) => <Fresa key={x} x={x} y={-60 - (i % 2) * 40} s={1} />)}</g></Apoyado>}
      </Cam>
      <Sello x={230} y={CY + 250} u={k(t, G1.hor, G1.hor + 0.3) * (1 - z)}>
        <rect x={-50} y={-40} width={100} height={80} rx={10} fill="#3A3F48" /><rect x={-36} y={-24} width={72} height={40} rx={6} fill="#FFB43A" opacity={0.8} />
      </Sello>
      <Sello x={850} y={CY + 250} u={k(t, G1.azu, G1.azu + 0.3) * (1 - z)}>
        <path d="M-44 -10 L44 -10 L36 40 L-36 40 Z" fill="#fff" /><rect x={-30} y={-40} width={22} height={22} rx={4} fill="#fff" /><rect x={4} y={-36} width={22} height={22} rx={4} fill="#fff" />
      </Sello>
      {hue > 0.01 && (
        <g transform={`translate(540 ${CY + 200}) scale(${hue}) rotate(-30)`}>
          <circle r={110} fill="#FFFFFF" opacity={0.15} />
          <path d="M-70 -16 C-96 -44 -60 -72 -44 -44 L44 -44 C60 -72 96 -44 70 -16 C96 12 60 40 44 14 L-44 14 C-60 40 -96 12 -70 -16Z" fill="#F4F8FC" stroke="#9FB6CC" strokeWidth={5} />
        </g>
      )}
      <Chip t={t} at={G1.ajo} texto="AJONJOLÍ" y={CY} />
    </g>
  );
};

// ---------- s02 · el ajonjolí se tuesta en la sartén sin aceite hasta dorarse ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const dora = k(t, G2.tue + 0.4, G2.dor + 0.3);
  const cae_ = k(t, G2.dos, G2.dos + 0.5);
  const R = rnd(12);
  const color = mezcla(SESAMO, SESAMO_DORADO, dora);
  return (
    <g>
      <Cam cx={540} s={1.6 * (1 + 0.04 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 140} r={420} id="h2" color="#FFE6C8" />
        <Hornilla t={t} x={540} on={1} ancho={320} />
        <SartenF t={t} x={540} ancho={460} chisporrotea={0.3 * dora} />
        <g transform={`translate(540 ${TOPE - 30})`}>
          {Array.from({ length: 60 }, (_, i) => {
            const x = -150 + R() * 300, y = -74 - R() * 16 * (1 - Math.abs(x) / 170), sal = Math.max(0, Math.sin(t * 8 + i)) * 10 * dora;
            const u = clamp(cae_ * 3 - (i / 60) * 2);
            return u > 0 ? <Grano key={i} x={x} y={lerp(-500, y - sal, outC(u))} rot={i * 37 + t * 40 * dora} c={color} /> : null;
          })}
        </g>
        {dora > 0.3 && [0, 1, 2].map((i) => {
          const f = ((t * 0.5 + i / 3) % 1);
          return <path key={i} d={`M${480 + i * 50} ${TOPE - 100 - f * 260} q14 -20 0 -40 q-14 -20 0 -40`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.3 * Math.sin(Math.PI * f) * dora} strokeLinecap="round" />;
        })}
        <Destellos t={t} at={G2.dor} x={540} y={TOPE - 80} r={180} n={7} color="#FFE7A0" seed={5} />
      </Cam>
      <Chip t={t} at={G2.dos} texto="2 CDAS DE AJONJOLÍ" y={CY} hasta={G2.ace - 0.05} />
      <Chip t={t} at={G2.ace} texto="SIN ACEITE" y={CY} hasta={G2.dor - 0.05} />
      <Chip t={t} at={G2.dor} texto="HASTA DORAR" y={CY} />
    </g>
  );
};

// ---------- s03 · fresas: se lavan, pierden las hojas y se parten a la mitad ----------
const XS = [-150, 0, 150];
const S03: React.FC<{ t: number }> = ({ t }) => {
  const agua = k(t, G3.lav, G3.lav + 0.9);
  const tCorte = (i: number) => G3.mit - 0.15 + i * 0.22;
  return (
    <g>
      <Cam cx={540} s={1.75 * (1 + 0.04 * io(k(t, G3.s, G3.e)))}>
        <Halo x={540} y={TOPE - 140} r={420} id="h3" color="#D8FFD0" />
        <TablaF x={540} ancho={560}>
          <g transform="translate(0 -40)">
            {XS.map((x, i) => {
              const hojas = 1 - io(k(t, G3.hoj + i * 0.12, G3.hoj + i * 0.12 + 0.35));
              const c = outC(k(t, tCorte(i), tCorte(i) + 0.3));
              if (c <= 0) return <Fresa key={i} x={x} y={-62} s={1.25} hojas={hojas} />;
              return <g key={i}><MediaFresa x={x - 34 * c} y={-62} s={1.25} rot={-20 * c} /><MediaFresa x={x + 34 * c} y={-62} s={1.25} rot={20 * c} /></g>;
            })}
            {agua > 0 && agua < 1 && Array.from({ length: 18 }, (_, i) => {
              const f = (agua * 3 + i / 18) % 1;
              return <ellipse key={i} cx={-200 + (i * 53) % 400} cy={-300 + f * 280} rx={5} ry={9} fill="#BFE3F7" opacity={0.8} />;
            })}
            {[0, 1, 2].map((i) => { const a = tCorte(i), u = k(t, a - 0.12, a + 0.1); return u > 0 && u < 1 ? <Cuchillo key={i} x={XS[i] - 6} y={lerp(-280, -10, Math.sin(Math.PI * u))} /> : null; })}
          </g>
        </TablaF>
        <Destellos t={t} at={G3.lav + 0.6} x={540} y={TOPE - 120} r={200} n={6} color="#DFF4FF" seed={6} />
      </Cam>
      <Chip t={t} at={G3.lav} texto="FRESAS LAVADAS" y={CY} hasta={G3.mit - 0.05} />
      <Chip t={t} at={G3.mit} texto="A LA MITAD" y={CY} />
    </g>
  );
};

// ---------- s04 · capas en el vaso: yogur, fresas y repite ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const copa = cae(t, G4.s - 0.2, 1000);
  const cuch = (at: number) => io(k(t, at - 0.35, at)) * (1 - io(k(t, at + 0.45, at + 0.7)));
  const c1 = Math.max(cuch(G4.yog), cuch(G4.rep - 0.1));
  return (
    <g>
      <Cam cx={540} s={1.45 * (1 + 0.04 * io(k(t, G4.s, G4.e)))}>
        <Halo x={540} y={TOPE - 240} r={420} id="h4" color="#E6D6FF" />
        {copa.vis && <Apoyado x={540} m={copa}><g transform={`translate(540 ${TOPE})`}><Copa t={t} id="c4" /></g></Apoyado>}
        {c1 > 0 && (
          <g transform={`translate(${lerp(1100, 560, c1)} ${TOPE - 520}) rotate(${-30 - 40 * c1})`}>
            <rect x={0} y={-12} width={300} height={24} rx={12} fill="#C9CED5" />
            <ellipse cx={-30} cy={0} rx={70} ry={40} fill={F.aceroLuz} />
            <ellipse cx={-30} cy={-8} rx={54} ry={24} fill={YOGUR} opacity={1 - c1 * 0.7} />
          </g>
        )}
      </Cam>
      <Chip t={t} at={G4.yog} texto="YOGUR NATURAL" y={CY} hasta={G4.fre - 0.05} />
      <Chip t={t} at={G4.fre} texto="FRESAS" y={CY} hasta={G4.rep - 0.05} />
      <Chip t={t} at={G4.rep} texto="Y REPITE" y={CY} />
    </g>
  );
};

// ---------- s05 · arriba: ajonjolí tostado y un hilo de miel ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const miel = io(k(t, G5.mie - 0.4, G5.mie)) * (1 - io(k(t, G5.fin + 0.3, G5.e)));
  return (
    <g>
      <Cam cx={540} s={1.7 * (1 + 0.04 * io(k(t, G5.s, G5.e)))}>
        <Halo x={540} y={TOPE - 280} r={420} id="h5" color="#D6FFF0" />
        <g transform={`translate(540 ${TOPE})`}><Copa t={t} id="c5" /></g>
        {miel > 0 && (
          <g transform={`translate(${lerp(1000, 640, miel)} ${TOPE - 640}) rotate(${-60 * miel})`}>
            <rect x={-12} y={-150} width={24} height={150} rx={10} fill="#B98A50" />
            {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={0} cy={i * 18} rx={34 - Math.abs(i - 1.5) * 6} ry={8} fill="#C89A5A" />)}
          </g>
        )}
        {miel > 0.85 && <path d={`M${640 - 10} ${TOPE - 600} Q600 ${TOPE - 560} 560 ${TOPE - 460}`} stroke={MIEL} strokeWidth={8} fill="none" pathLength={1} strokeDasharray={`${k(t, G5.mie, G5.mie + 0.4)} 1`} />}
        <Listo t={t} at={G5.fin} x={540} y={TOPE - 280} />
      </Cam>
      <Chip t={t} at={G5.tos} texto="AJONJOLÍ TOSTADO" y={CY} hasta={G5.mie - 0.05} />
      <Chip t={t} at={G5.mie} texto="UN HILO DE MIEL" y={CY} />
    </g>
  );
};

// ---------- s06 · en tu cuerpo: huesos y dientes ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const aDie = io(k(t, G6.die - 0.35, G6.die));
  return (
    <g>
      <g transform={`translate(0 ${-DY})`}>
        {aDie < 1 && <Hueso t={t} u={io(k(t, G6.cal, G6.b))} at={G6.cal - 0.1} color="#FFFFFF" z={1 + 0.15 * k(t, G6.s, G6.b)} />}
        {aDie > 0 && <Dientes t={t} u={io(k(t, G6.die, G6.die + 0.7))} at={G6.die - 0.3} color="#FFFFFF" z={1.05 + 0.1 * k(t, G6.die, G6.e)} o={aDie} />}
      </g>
      <Chip t={t} at={G6.cal} texto="CALCIO" y={CY} />
      <Chip t={t} at={G6.hue} texto="HUESOS" y={CY + 105} hasta={G6.die - 0.05} />
      <Chip t={t} at={G6.die} texto="DIENTES" y={CY + 105} />
    </g>
  );
};

// ---------- s07 · cierre ----------
const Pildora: React.FC<{ t: number; at: number; x: number; y: number; texto: string; fondo: string }> = ({ t, at, x, y, texto, fondo }) => {
  const p = pop(t, at, 0.35);
  if (p <= 0) return null;
  const w = Math.max(240, 70 + texto.length * 36);
  return (
    <g transform={`translate(${x} ${y}) scale(${p * 1.1})`} opacity={clamp(p)}>
      <rect x={-w / 2} y={-54} width={w} height={108} rx={54} fill={fondo} stroke={C.tinta} strokeWidth={7} />
      <text y={18} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={52} fill={C.tinta}>{texto}</text>
    </g>
  );
};
const S07: React.FC<{ t: number }> = ({ t }) => {
  const sube = outC(k(t, G7.s - 0.1, G7.s + 0.4));
  const boton = pop(t, G7.gua, 0.35) * (1 - k(t, G7.preg - 0.2, G7.preg));
  const lleno = k(t, G7.gua + 0.25, G7.gua + 0.4);
  return (
    <g>
      <Cam cx={540} s={1.15 * (1 + 0.03 * k(t, G7.s, esc("s07").e))}>
        <path d={`M440 0 L640 0 L${540 + 260} ${TOPE - 20} L${540 - 260} ${TOPE - 20} Z`} fill="#FFFFFF" opacity={0.12} />
        <Halo x={540} y={TOPE - 260} r={420} id="h7" color="#FFE0EE" />
        <g transform={`translate(0 ${(1 - sube) * 60})`} opacity={sube}>
          <rect x={330} y={TOPE - 56} width={420} height={56} rx={14} fill={F.madTop} />
          <rect x={330} y={TOPE - 56} width={420} height={12} rx={6} fill={F.madLuz} />
          <rect x={330} y={TOPE - 14} width={420} height={10} fill={C.verde} opacity={0.9} />
          <g transform={`translate(540 ${TOPE - 56})`}><Copa t={t} id="c7" llena /></g>
        </g>
        <Apoyado x={210} m={salto(t, G7.fre)} s={pop(t, G7.fre, 0.35)}><g transform={`translate(210 ${TOPE})`}>{[-40, 30].map((x) => <Fresa key={x} x={x} y={-62} s={1} />)}</g></Apoyado>
        <Apoyado x={870} m={salto(t, G7.man)} s={pop(t, G7.man, 0.35)}>
          <g transform={`translate(870 ${TOPE})`}><ellipse cx={0} cy={6} rx={80} ry={11} fill="#000" opacity={0.3} /><path d="M-80 -60 C-84 -130 20 -150 70 -100 C100 -70 90 -10 40 0 L-50 0 C-76 0 -80 -30 -80 -60Z" fill="#F7B32B" /><path d="M-60 -60 C-58 -110 10 -126 50 -96" stroke="#E2394A" strokeWidth={14} fill="none" opacity={0.5} strokeLinecap="round" /></g>
        </Apoyado>
      </Cam>
      {boton > 0.01 && (
        <g transform={`translate(540 ${CY - 20}) scale(${boton})`} opacity={clamp(boton)}>
          <circle r={88} fill="rgba(20,20,22,.82)" stroke={C.verde} strokeWidth={6} />
          <path d="M-30 -42 L30 -42 L30 46 L0 24 L-30 46 Z" fill={lleno > 0.5 ? C.verde : "none"} stroke="#fff" strokeWidth={9} strokeLinejoin="round" />
          <text y={135} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={44} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" letterSpacing={1}>GUÁRDALO</text>
        </g>
      )}
      <Pildora t={t} at={G7.fre} x={290} y={CY + 10} texto="FRESAS" fondo="#FFC9CF" />
      <Pildora t={t} at={G7.man} x={790} y={CY + 10} texto="MANGO" fondo="#FFE08A" />
      {t >= G7.fre && <text x={540} y={CY + 32} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={60} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" opacity={pop(t, G7.fre + 0.15, 0.3)}>o</text>}
    </g>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.pos, v: 0.6 }, { s: "sello", t: G1.hor, v: 0.6 }, { s: "sello", t: G1.azu, v: 0.6 }, { s: "logro", t: G1.hue, v: 0.4 }, { s: "pop", t: G1.yog, v: 0.6 }, { s: "pop", t: G1.fre, v: 0.6 }, { s: "pop", t: G1.ajo, v: 0.6 },
  { s: "pop", t: G2.dos, v: 0.6 }, { s: "tic", t: G2.dos + 0.2, v: 0.5 }, { s: "chisporroteo", t: G2.tue + 0.4, v: 0.4 }, { s: "pop", t: G2.ace, v: 0.5 }, { s: "dings", t: G2.dor, v: 0.4 },
  { s: "chorrito", t: G3.lav, v: 0.6 }, { s: "pop", t: G3.hoj, v: 0.5 }, { s: "pop", t: G3.hoj + 0.24, v: 0.4 }, ...[0, 1, 2].map((i) => ({ s: "corte" as Sfx, t: G3.mit - 0.15 + i * 0.22, v: 0.6 })),
  { s: "plato", t: G4.s + 0.2, v: 0.5 }, { s: "pop", t: G4.yog, v: 0.6 }, { s: "remover", t: G4.yog + 0.1, v: 0.4 }, { s: "pop", t: G4.fre, v: 0.6 }, { s: "pop", t: G4.rep, v: 0.6 }, { s: "pop", t: G4.rep + 0.4, v: 0.5 },
  { s: "rallar", t: G5.tos, v: 0.4 }, { s: "pop", t: G5.tos, v: 0.5 }, { s: "chorrito", t: G5.mie, v: 0.4 }, { s: "ding", t: G5.fin, v: 0.6 },
  { s: "pop", t: G6.cal, v: 0.6 }, { s: "pop", t: G6.hue, v: 0.5 }, { s: "whoosh", t: G6.die - 0.35, v: 0.4 }, { s: "toque", t: G6.die, v: 0.6 },
  { s: "pop", t: G7.gua, v: 0.5 }, { s: "click", t: G7.gua + 0.25, v: 0.6 }, { s: "pop", t: G7.fre, v: 0.6 }, { s: "pop", t: G7.man, v: 0.6 },
];
