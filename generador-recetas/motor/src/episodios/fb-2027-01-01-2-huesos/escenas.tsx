// Batido de fresa con leche y ajonjolí · FORMATO B. Remedio para los HUESOS: todo en la licuadora; «en tu cuerpo» con hueso y dientes (calcio).
import React from "react";
import { Chip, Licuadora, LIC_FONDO, VasoAlto, Jarra, ChorroF, Cucharita, Listo, F, TOPE, mezcla, V, esc, k, io, outC, lerp, pop, rnd, clamp, vaiven } from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Hueso, Dientes } from "../../formato/partes";
import { Cierre } from "../../formato/cierre";
import type { Sfx } from "../../Video";

const FRESA = "#E2394A", FRESA_PULPA = "#F7828C", HOJA = "#3E8A3A", LECHE = "#F7F4EC", BATIDO = "#F6A8B4", SESAMO = "#F1DEB0";
const PLATANO = "#F4D03F", PLATANO_OSC = "#C9A21F";
const CY = 190;

export const COLORES: Record<string, string> = { s01: "#C9457A", s02: "#2FA05A", s03: "#2E7BD6", s04: "#E07A2E", s05: "#6A3FC9", s06: "#123058", s07: "#C9457A" };
export const CORTE_SECO: string[] = ["s03", "s04"];

// ---------- piezas de perfil ----------
const Fresa: React.FC<{ x: number; y: number; s?: number; hojas?: number; rot?: number }> = ({ x, y, s = 1, hojas = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 60 C-60 20 -54 -40 0 -36 C54 -40 60 20 0 60Z" fill={FRESA} />
    {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={-24 + (i % 4) * 16} cy={-14 + Math.floor(i / 4) * 20} rx={2.5} ry={3.5} fill="#FFE07A" />)}
    <ellipse cx={-18} cy={-16} rx={10} ry={6} fill="#fff" opacity={0.3} />
    {hojas > 0 && <path d="M0 -34 L14 -52 L6 -30 L30 -40 L4 -26 L-26 -40 L-6 -30 L-14 -52Z" fill={HOJA} transform={`translate(0 ${-(1 - hojas) * 80}) rotate(${(1 - hojas) * 120})`} opacity={hojas} />}
  </g>
);
const Botella: React.FC<{ x: number; y: number; giro?: number; s?: number }> = ({ x, y, giro = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro}) scale(${s})`}>
    <path d="M-60 0 L-60 -230 Q-60 -260 -36 -280 L-36 -320 L36 -320 L36 -280 Q60 -260 60 -230 L60 0 Z" fill="#FFFFFF" stroke="#D8DEE6" strokeWidth={5} />
    <rect x={-40} y={-346} width={80} height={30} rx={8} fill="#3D8BFF" />
    <rect x={-60} y={-180} width={120} height={80} fill="#3D8BFF" opacity={0.85} />
    <rect x={-40} y={-158} width={80} height={14} rx={7} fill="#fff" />
    <rect x={-40} y={-134} width={56} height={10} rx={5} fill="#fff" opacity={0.7} />
  </g>
);
const Tarro: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={80} ry={10} fill="#000" opacity={0.3} />
    <rect x={-70} y={-170} width={140} height={170} rx={24} fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={5} />
    <rect x={-62} y={-130} width={124} height={124} rx={18} fill={SESAMO} />
    {Array.from({ length: 22 }, (_, i) => <ellipse key={i} cx={-50 + (i % 6) * 20} cy={-120 + Math.floor(i / 6) * 30} rx={5} ry={3} fill="#D9BE84" transform={`rotate(${i * 37} ${-50 + (i % 6) * 20} ${-120 + Math.floor(i / 6) * 30})`} />)}
    <rect x={-76} y={-196} width={152} height={34} rx={10} fill="#C9457A" />
  </g>
);
const Platano: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={130} ry={12} fill="#000" opacity={0.3} />
    <path d="M-150 -80 Q-120 0 0 0 Q120 0 150 -90 Q110 -40 0 -40 Q-110 -40 -150 -80Z" fill={PLATANO} />
    <path d="M-120 -40 Q0 -14 120 -50" stroke={PLATANO_OSC} strokeWidth={5} fill="none" opacity={0.7} />
    <path d="M150 -90 l14 -12" stroke="#5A4A2A" strokeWidth={10} strokeLinecap="round" />
  </g>
);

// ---------- momentos ----------
const G1 = { hue: W("s01a", "huesos"), cal: W("s01a", "calcio"), dia: W("s01a", "días."), ros: W("s01b", "rosado"), par: W("s01b", "parte.") };
const G2 = { s: esc("s02").s, lic: W("s02a", "licuadora"), tz: W("s02a", "taza"), fre: W("s02a", "fresas"), hoj: W("s02a", "hojas."), fin: V("s02a").e, e: esc("s02").e };
const G3 = { s: esc("s03").s, vas: W("s03a", "vaso"), lec: W("s03a", "leche"), fri: W("s03a", "fría."), fin: V("s03a").e, e: esc("s03").e };
const G4 = { s: esc("s04").s, cuc: W("s04a", "cucharada"), ajo: W("s04a", "ajonjolí,"), cal: W("s04a", "calcio."), fin: V("s04a").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, lic: W("s05a", "licúa"), min: W("s05a", "minuto"), sir: W("s05a", "sírvelo"), alt: W("s05a", "alto."), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, cal: W("s06a", "calcio"), hue: W("s06a", "huesos"), b: V("s06b").s, die: W("s06b", "dientes."), e: esc("s06").e };
const G7 = { s: esc("s07").s, com: W("s07a", "compártelo"), lec: W("s07a", "leche"), preg: V("s07b").s, fre: W("s07b", "fresa"), pla: W("s07b", "plátano?"), e: esc("s07").e };

// ---------- s01 · gancho: el batido rosado; la leche y las fresas a los lados ----------
const S01: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Cam cx={540} s={1.35 * (1 + 0.02 * Math.sin(t * 0.9))}>
      <Halo x={540} y={TOPE - 240} r={400} id="h1" color="#FFE0EE" />
      <Apoyado x={540} m={salto(t, G1.ros)}><VasoAlto x={540} alto={460} nivel={0.84} color={BATIDO} pajita id="v1" /></Apoyado>
      <Apoyado x={280} m={salto(t, G1.cal)} s={pop(t, G1.hue - 0.3, 0.35)}><Botella x={280} y={TOPE} s={0.85} /><ellipse cx={280} cy={TOPE + 6} rx={60} ry={9} fill="#000" opacity={0.25} /></Apoyado>
      <Apoyado x={800} m={salto(t, G1.ros)} s={pop(t, G1.ros - 0.2, 0.35)}>
        <ellipse cx={800} cy={TOPE + 4} rx={120} ry={12} fill="#000" opacity={0.3} />
        <Fresa x={745} y={TOPE - 60} s={1.0} rot={-10} /><Fresa x={850} y={TOPE - 60} s={1.0} rot={12} /><Fresa x={800} y={TOPE - 130} s={0.95} />
      </Apoyado>
      <Destellos t={t} at={G1.cal} x={540} y={TOPE - 280} r={230} n={8} seed={3} />
    </Cam>
    <Chip t={t} at={G1.hue} texto="HUESOS" y={CY} hasta={G1.cal - 0.05} />
    <Chip t={t} at={G1.cal} texto="CALCIO CADA DÍA" y={CY} />
  </g>
);

// ---------- la licuadora (común a s02–s05) ----------
const FRESAS = (() => { const R = rnd(8); return Array.from({ length: 7 }, (_, i) => ({ x: -80 + (i % 4) * 52 + (R() - 0.5) * 10, y: LIC_FONDO - 40 - Math.floor(i / 4) * 66, rot: R() * 60 - 30, o: i / 7 })); })();
const NIVEL = (t: number) => 0.6 * outC(k(t, G3.lec - 0.1, G3.fri + 0.7));
const MIX = (t: number) => io(k(t, G5.lic + 0.1, G5.min + 0.4));
const Licua: React.FC<{ t: number }> = ({ t }) => {
  const mix = MIX(t);
  const tapa = io(k(t, G5.lic - 0.3, G5.lic));
  const licua = k(t, G5.lic, G5.lic + 0.1) * (1 - k(t, G5.sir - 0.2, G5.sir));
  const fondo = t < G3.lec ? "#FFFFFF" : LECHE;
  return (
    <Licuadora t={t} x={540} nivel={NIVEL(t)} color={mezcla(fondo, BATIDO, mix)} licua={licua} tapa={tapa} id="l">
      {mix < 1 && <g opacity={1 - mix}>
        {FRESAS.map((f, i) => {
          const a = G2.fre - 0.1 + f.o * 0.8, u = outC(k(t, a, a + 0.4));
          if (u <= 0) return null;
          return <Fresa key={i} x={f.x} y={lerp(-1200, f.y, u) - 8 * Math.sin(t * 3 + i) * k(t, G3.lec, G3.lec + 0.5)} s={0.85} hojas={0} rot={f.rot + (1 - u) * 90} />;
        })}
        {k(t, G4.ajo - 0.1, G4.ajo + 0.5) > 0 && Array.from({ length: 18 }, (_, i) => {
          const u = outC(k(t, G4.ajo - 0.05 + i * 0.02, G4.ajo + 0.35 + i * 0.02));
          const yy = LIC_FONDO - 60 - NIVEL(t) * 330 + (i % 3) * 10;
          return u > 0 ? <ellipse key={i} cx={-60 + (i % 6) * 24} cy={lerp(-700, yy, u)} rx={6} ry={3.5} fill={SESAMO} stroke="#C9AE74" strokeWidth={1} /> : null;
        })}
      </g>}
    </Licuadora>
  );
};

// ---------- s02 · las fresas pierden las hojas y caen a la licuadora ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const lic = cae(t, G2.s - 0.25, 1100);
  return (
    <g>
      <Cam cx={540} s={1.2 * (1 + 0.04 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 330} r={430} id="h2" color="#D8FFD0" />
        {lic.vis && <Apoyado x={540} m={lic}><Licua t={t} /></Apoyado>}
        {/* las hojas que se quitan y salen volando */}
        {Array.from({ length: 5 }, (_, i) => {
          const a = G2.hoj - 0.2 + i * 0.08, u = k(t, a, a + 0.6);
          if (u <= 0 || u >= 1) return null;
          return <path key={i} d="M0 -14 L14 -32 L6 -10 L30 -20 L4 -6 L-26 -20 L-6 -10 L-14 -32Z" fill={HOJA} transform={`translate(${540 + (i - 2) * 60 + (i % 2 ? 1 : -1) * 300 * u} ${TOPE - 700 - 200 * Math.sin(Math.PI * u)}) rotate(${u * 300}) scale(1.4)`} opacity={1 - u} />;
        })}
      </Cam>
      <Chip t={t} at={G2.tz} texto="1 TAZA DE FRESAS" y={CY} hasta={G2.hoj - 0.05} />
      <Chip t={t} at={G2.hoj} texto="SIN HOJAS" y={CY} />
    </g>
  );
};

// ---------- s03 · un vaso de leche fría (corte seco: la cámara sube a la boca) ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const bot = io(k(t, G3.vas - 0.35, G3.vas)) * (1 - io(k(t, G3.fri + 0.6, G3.fri + 0.9)));
  const vierte = k(t, G3.lec - 0.1, G3.fri + 0.7);
  return (
    <g>
      <Cam cx={560} s={lerp(1.2, 1.3, io(k(t, G3.s, G3.e)))}>
        <Halo x={540} y={TOPE - 330} r={430} id="h3" color="#D6E4FF" />
        <Licua t={t} />
        {bot > 0 && <Botella x={lerp(1250, 800, bot)} y={440} giro={-120 * io(k(t, G3.vas, G3.lec))} s={0.8} />}
        {bot > 0.85 && vierte > 0 && vierte < 1 && <ChorroF x1={650} y1={380} x2={560} y2={TOPE - 280} u={vierte} color={LECHE} ancho={28} />}
        {/* gotas frías */}
        {k(t, G3.fri, G3.fri + 0.8) > 0 && [0, 1, 2].map((i) => <circle key={i} cx={420 + i * 110} cy={TOPE - 380 + (i % 2) * 60} r={7} fill="#E8F6FF" opacity={0.8 * k(t, G3.fri + i * 0.1, G3.fri + 0.3 + i * 0.1)} />)}
      </Cam>
      <Chip t={t} at={G3.vas} texto="1 VASO DE LECHE" y={CY} hasta={G3.fri - 0.05} />
      <Chip t={t} at={G3.fri} texto="FRÍA" y={CY} />
    </g>
  );
};

// ---------- s04 · una cucharada de ajonjolí ----------
const S04: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Cam cx={600} s={lerp(1.3, 1.36, io(k(t, G4.s, G4.e)))}>
      <Halo x={560} y={TOPE - 330} r={430} id="h4" color="#FFE6C8" />
      <Licua t={t} />
      <Apoyado x={880} m={salto(t, G4.cal)} s={pop(t, G4.cuc - 0.3, 0.35)}><Tarro x={880} s={0.9} /></Apoyado>
      <Cucharita t={t} at={G4.ajo} x={560} y={TOPE - 620} color={SESAMO} />
      <Destellos t={t} at={G4.cal} x={880} y={TOPE - 160} r={150} n={6} seed={6} />
    </Cam>
    <Chip t={t} at={G4.cuc} texto="1 CDA DE AJONJOLÍ" y={CY} hasta={G4.cal - 0.05} />
    <Chip t={t} at={G4.cal} texto="TAMBIÉN CALCIO" y={CY} />
  </g>
);

// ---------- s05 · licúa un minuto y se sirve en un vaso alto ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const sale = io(k(t, G5.sir - 0.3, G5.sir + 0.1));
  const vaso = cae(t, G5.sir - 0.2, 900);
  const jarra = io(k(t, G5.sir, G5.sir + 0.3)) * (1 - io(k(t, G5.fin + 0.3, G5.fin + 0.6)));
  const lleno = k(t, G5.sir + 0.3, G5.fin + 0.3);
  return (
    <g>
      <Cam cx={540} s={lerp(1.2, 1.35, sale) + 0.015 * (1 - sale) * vaiven(t, 9) * k(t, G5.lic, G5.lic + 0.1)}>
        <Halo x={540} y={TOPE - 330} r={430} id="h5" color="#EBDDFF" />
        {sale < 1 && <g transform={`translate(${-700 * sale} 0)`}><Licua t={t} /></g>}
        {vaso.vis && <Apoyado x={540} m={vaso}><VasoAlto x={540} alto={460} nivel={0.84 * outC(lleno)} color={BATIDO} pajita={t > G5.fin + 0.2} id="v5" /></Apoyado>}
        {jarra > 0 && <Jarra x={lerp(1250, 770, jarra)} y={TOPE - 640} giro={100 * jarra} nivel={1 - lleno} color={BATIDO} ancho={150} alto={220} asa />}
        {jarra > 0.85 && lleno > 0 && lleno < 1 && <ChorroF x1={650} y1={TOPE - 600} x2={560} y2={TOPE - 200} u={lleno} color={BATIDO} ancho={28} />}
        <Listo t={t} at={G5.fin + 0.3} x={540} y={TOPE - 300} />
      </Cam>
      <Chip t={t} at={G5.lic} texto="LICÚA 1 MIN" y={CY} barra={k(t, G5.lic, G5.sir - 0.1)} hasta={G5.sir - 0.05} />
      <Chip t={t} at={G5.sir} texto="EN UN VASO ALTO" y={CY} />
    </g>
  );
};

// ---------- s06 · en tu cuerpo: huesos y dientes ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const aDie = io(k(t, G6.b - 0.1, G6.die));
  return (
    <g>
      <g transform={`translate(0 ${-DY})`}>
        {aDie < 1 && <Hueso t={t} u={io(k(t, G6.cal, G6.hue + 0.3))} at={G6.cal - 0.1} color="#FFFFFF" z={1 + 0.15 * k(t, G6.s, G6.b)} />}
        {aDie > 0 && <Dientes t={t} u={io(k(t, G6.die, G6.die + 0.7))} at={G6.b} color="#FFFFFF" z={1.05 + 0.1 * k(t, G6.b, G6.e)} o={aDie} />}
      </g>
      <Chip t={t} at={G6.cal} texto="CALCIO DE LA LECHE" y={CY} />
      <Chip t={t} at={G6.hue} texto="HUESOS" y={CY + 105} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.die} texto="DIENTES" y={CY + 105} />
    </g>
  );
};

// ---------- s07 · cierre ----------
const S07: React.FC<{ t: number }> = ({ t }) => (
  <Cierre t={t} s={G7.s} e={G7.e} cta={{ at: G7.com, tipo: "compartir" }} preg={G7.preg}
    op1={{ at: G7.fre, texto: "FRESA", fondo: "#FFC9D0" }} op2={{ at: G7.pla, texto: "PLÁTANO", fondo: "#FFF0A8" }}
    plato={<VasoAlto x={540} y={TOPE - 56} alto={440} nivel={0.84} color={BATIDO} pajita id="v7" />}
    lados={<>
      {t > G7.fre - 0.2 && <Apoyado x={210} m={salto(t, G7.fre)} s={pop(t, G7.fre, 0.35)}><ellipse cx={210} cy={TOPE + 4} rx={90} ry={10} fill="#000" opacity={0.3} /><Fresa x={180} y={TOPE - 60} rot={-10} /><Fresa x={250} y={TOPE - 56} rot={14} s={0.9} /></Apoyado>}
      {t > G7.pla - 0.2 && <Apoyado x={860} m={salto(t, G7.pla)} s={pop(t, G7.pla, 0.35)}><Platano x={860} s={0.8} /></Apoyado>}
    </>} />
);

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.hue, v: 0.6 }, { s: "pop", t: G1.cal, v: 0.6 }, { s: "dings", t: G1.cal + 0.1, v: 0.4 }, { s: "pop", t: G1.ros, v: 0.6 },
  { s: "plato", t: G2.s + 0.2, v: 0.5 }, { s: "pop", t: G2.tz, v: 0.6 }, ...[0, 1, 2, 3].map((i) => ({ s: "tic" as Sfx, t: G2.fre + 0.3 + i * 0.2, v: 0.5 })), { s: "whoosh", t: G2.hoj - 0.1, v: 0.4 }, { s: "pop", t: G2.hoj, v: 0.5 },
  { s: "pop", t: G3.vas, v: 0.6 }, { s: "chorrito", t: G3.lec, v: 0.9 }, { s: "pop", t: G3.fri, v: 0.5 },
  { s: "pop", t: G4.cuc, v: 0.6 }, { s: "rallar", t: G4.ajo, v: 0.3 }, { s: "pop", t: G4.cal, v: 0.5 },
  { s: "click", t: G5.lic - 0.1, v: 0.6 }, { s: "molinillo", t: G5.lic + 0.05, v: 0.9 }, { s: "whoosh", t: G5.sir - 0.2, v: 0.4 }, { s: "plato", t: G5.sir + 0.2, v: 0.5 }, { s: "chorrito", t: G5.sir + 0.3, v: 0.8 }, { s: "ding", t: G5.fin + 0.3, v: 0.6 },
  { s: "pop", t: G6.cal, v: 0.6 }, { s: "pop", t: G6.hue, v: 0.5 }, { s: "whoosh", t: G6.b - 0.1, v: 0.4 }, { s: "toque", t: G6.die, v: 0.6 },
  { s: "ding", t: G7.s + 0.15, v: 0.5 }, { s: "pop", t: G7.com, v: 0.5 }, { s: "whoosh", t: G7.com + 0.2, v: 0.4 }, { s: "pop", t: G7.fre, v: 0.6 }, { s: "pop", t: G7.pla, v: 0.6 },
];
