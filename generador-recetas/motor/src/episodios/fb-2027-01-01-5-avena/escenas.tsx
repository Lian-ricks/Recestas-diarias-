// Agua de avena con canela · FORMATO B. Remedio para el INTESTINO: todo en la licuadora; «en tu cuerpo» con el intestino (fibra)
// y el corazón (fibra de avena → colesterol normal).
import React from "react";
import { Chip, Licuadora, LIC_FONDO, VasoAlto, Jarra, ChorroF, Cucharita, Colador, Listo, F, TOPE, mezcla, V, esc, k, io, outC, lerp, pop, rnd, clamp, vaiven } from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Anatomia, camara } from "../../formato/anatomia";
import { Cierre } from "../../formato/cierre";
import type { Sfx } from "../../Video";

const AVENA = "#E8D3A6", AVENA_OSC = "#C9AE78", AGUA = "#E4F4FF", BEBIDA = "#EFE2C6", CANELA = "#9A5A2A", CANELA_OSC = "#6E3C18", MIEL = "#E8A93A", VAINILLA = "#3A2418";
const CY = 190;

export const COLORES: Record<string, string> = { s01: "#E07A2E", s02: "#2FA05A", s03: "#2E7BD6", s04: "#C9457A", s05: "#6A3FC9", s06: "#123058", s07: "#E07A2E" };
export const CORTE_SECO: string[] = ["s03", "s04"];

// ---------- piezas de perfil ----------
const COPOS = (() => { const R = rnd(13); return Array.from({ length: 40 }, (_, i) => ({ x: (R() - 0.5) * 170, y: -R() * 70, rot: R() * 180, o: i / 40 })); })();
const Copo: React.FC<{ x: number; y: number; rot: number; s?: number }> = ({ x, y, rot, s = 1 }) => (
  <ellipse cx={x} cy={y} rx={11 * s} ry={7 * s} fill={AVENA} stroke={AVENA_OSC} strokeWidth={1.5} transform={`rotate(${rot} ${x} ${y})`} />
);
/** cuenco de avena en copos (base y=TOPE) */
const CuencoAvena: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={130} ry={12} fill="#000" opacity={0.3} />
    <path d="M-130 -100 Q-120 0 -40 0 L40 0 Q120 0 130 -100 Z" fill={F.ceramica} />
    <ellipse cx={0} cy={-100} rx={130} ry={22} fill={F.ceramicaOsc} />
    <ellipse cx={0} cy={-108} rx={118} ry={26} fill={AVENA} />
    {COPOS.slice(0, 22).map((c, i) => <Copo key={i} x={c.x * 0.6} y={-120 - (i % 4) * 6} rot={c.rot} s={0.9} />)}
  </g>
);
const Rama: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-90} y={-11} width={180} height={22} rx={11} fill={CANELA} />
    <path d="M-86 -2 L86 -2" stroke={CANELA_OSC} strokeWidth={4} />
    <ellipse cx={-90} cy={0} rx={7} ry={11} fill={CANELA_OSC} />
    <path d="M-84 -6 q-6 6 0 12" stroke="#C88A5A" strokeWidth={3} fill="none" />
  </g>
);
const Ramas: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={100} ry={10} fill="#000" opacity={0.3} />
    {[0, 1, 2].map((i) => <Rama key={i} x={0} y={-12 - i * 24} rot={i * 6 - 6} s={0.9} />)}
  </g>
);
const Vainilla: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={60} ry={9} fill="#000" opacity={0.3} />
    <path d="M-44 0 L-44 -150 Q-44 -170 -24 -180 L-24 -214 L24 -214 L24 -180 Q44 -170 44 -150 L44 0 Z" fill="#8A5A2A" opacity={0.9} />
    <rect x={-28} y={-236} width={56} height={26} rx={8} fill="#2E2E33" />
    <rect x={-44} y={-120} width={88} height={60} fill="#F3E9DA" />
    <path d="M-30 -92 q30 -18 60 0" stroke={VAINILLA} strokeWidth={8} fill="none" strokeLinecap="round" />
  </g>
);

// ---------- momentos ----------
const G1 = { cua: W("s01a", "cuarenta"), ave: W("s01a", "avena"), cua2: W("s01a", "cuatro"), fib: W("s01a", "fibra."), min: W("s01b", "minuto.") };
const G2 = { s: esc("s02").s, med: W("s02a", "media"), ave: W("s02a", "avena"), lic: W("s02a", "licuadora."), fin: V("s02a").e, e: esc("s02").e };
const G3 = { s: esc("s03").s, dos: W("s03a", "dos"), agu: W("s03a", "agua"), fri: W("s03a", "fría."), fin: V("s03a").e, e: esc("s03").e };
const G4 = { s: esc("s04").s, piz: W("s04a", "pizca"), can: W("s04a", "canela"), cdt: W("s04a", "cucharadita"), mie: W("s04a", "miel."), fin: V("s04a").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, lic: W("s05a", "licúa,"), cue: W("s05a", "cueles,"), sir: W("s05a", "sírvela"), hie: W("s05a", "hielo."), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, fib: W("s06a", "fibra"), int: W("s06a", "intestino."), b: V("s06b").s, dia: W("s06b", "diario,"), col: W("s06b", "colesterol"), e: esc("s06").e };
const G7 = { s: esc("s07").s, com: W("s07a", "compártela"), des: W("s07a", "desayuna"), preg: V("s07b").s, can: W("s07b", "canela"), vai: W("s07b", "vainilla?"), e: esc("s07").e };

// ---------- s01 · gancho: el vaso de agua de avena; la avena y la canela a los lados ----------
const S01: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Cam cx={540} s={1.35 * (1 + 0.02 * Math.sin(t * 0.9))}>
      <Halo x={540} y={TOPE - 240} r={420} id="h1" color="#FFE6C8" />
      <Apoyado x={540} m={salto(t, G1.min)}><VasoAlto x={540} alto={460} nivel={0.84} color={BEBIDA} pajita hielo id="v1" /></Apoyado>
      <Apoyado x={300} m={salto(t, G1.ave)} s={pop(t, G1.ave - 0.2, 0.35)}><CuencoAvena x={300} s={0.85} /></Apoyado>
      <Apoyado x={790} m={salto(t, G1.fib)} s={pop(t, G1.cua2 - 0.2, 0.35)}><Ramas x={790} s={0.8} /></Apoyado>
      <Destellos t={t} at={G1.fib} x={300} y={TOPE - 160} r={170} n={7} color="#FFE7A0" seed={3} />
    </Cam>
    <Chip t={t} at={G1.cua} texto="40 G DE AVENA" y={CY} hasta={G1.cua2 - 0.05} />
    <Chip t={t} at={G1.cua2} texto="4 G DE FIBRA" y={CY} hasta={G1.min - 0.05} />
    <Chip t={t} at={G1.min} texto="EN 1 MINUTO" y={CY} />
  </g>
);

// ---------- la licuadora (s02–s05) ----------
const NIVEL = (t: number) => 0.62 * outC(k(t, G3.agu - 0.1, G3.fri + 0.8));
const MIX = (t: number) => io(k(t, G5.lic - 0.1, G5.cue));
const Licua: React.FC<{ t: number }> = ({ t }) => {
  const mix = MIX(t);
  const licua = k(t, G5.lic - 0.2, G5.lic - 0.1) * (1 - k(t, G5.cue - 0.1, G5.cue + 0.1));
  const sube = NIVEL(t) * 330;
  return (
    <Licuadora t={t} x={540} nivel={NIVEL(t)} color={mezcla(AGUA, BEBIDA, Math.max(0.2 * k(t, G3.agu, G3.fin), mix))} licua={licua} tapa={io(k(t, G5.lic - 0.4, G5.lic - 0.2))} id="l">
      {mix < 1 && <g opacity={1 - mix}>
        {COPOS.map((c, i) => {
          const a = G2.ave - 0.05 + c.o * 0.6, u = outC(k(t, a, a + 0.35));
          if (u <= 0) return null;
          const flota = k(t, G3.agu, G3.fri + 0.5);
          return <Copo key={i} x={c.x * 0.85} y={lerp(-1000, LIC_FONDO - 14 + c.y * 0.9, u) - flota * (sube * 0.6 + 14 * Math.sin(t * 2 + i))} rot={c.rot + t * 20 * flota} s={1.1} />;
        })}
        {k(t, G4.can, G4.can + 0.6) > 0 && Array.from({ length: 12 }, (_, i) => {
          const u = outC(k(t, G4.can + i * 0.03, G4.can + 0.4 + i * 0.03));
          return u > 0 ? <circle key={i} cx={-40 + (i % 6) * 16} cy={lerp(-700, LIC_FONDO - sube - 6, u)} r={4} fill={CANELA} /> : null;
        })}
      </g>}
    </Licuadora>
  );
};

// ---------- s02 · media taza de avena cae a la licuadora ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const lic = cae(t, G2.s - 0.25, 1100);
  const taza = io(k(t, G2.med - 0.35, G2.ave - 0.1)) * (1 - io(k(t, G2.lic + 0.3, G2.lic + 0.6)));
  const inc = k(t, G2.ave - 0.2, G2.ave + 0.1);
  return (
    <g>
      <Cam cx={560} s={1.2 * (1 + 0.04 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 330} r={430} id="h2" color="#D8FFD0" />
        {lic.vis && <Apoyado x={540} m={lic}><Licua t={t} /></Apoyado>}
        {taza > 0 && (
          <g transform={`translate(${lerp(1250, 700, taza)} ${500}) rotate(${-110 * inc})`}>
            <path d="M-80 -60 L80 -60 L64 60 L-64 60 Z" fill={F.ceramica} stroke={F.ceramicaOsc} strokeWidth={4} />
            <path d="M80 -40 q40 10 30 50 q-10 20 -40 14" stroke={F.ceramicaOsc} strokeWidth={10} fill="none" />
            {inc < 0.8 && <ellipse cx={0} cy={-60} rx={74} ry={16} fill={AVENA} />}
          </g>
        )}
      </Cam>
      <Chip t={t} at={G2.med} texto="½ TAZA DE AVENA" y={CY} />
    </g>
  );
};

// ---------- s03 · dos vasos de agua fría (corte seco) ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const vaso = io(k(t, G3.dos - 0.35, G3.agu - 0.05)) * (1 - io(k(t, G3.fri + 0.8, G3.fri + 1.05)));
  return (
    <g>
      <Cam cx={560} s={lerp(1.2, 1.28, io(k(t, G3.s, G3.e)))}>
        <Halo x={540} y={TOPE - 330} r={430} id="h3" color="#D6E4FF" />
        <Licua t={t} />
        {vaso > 0 && <Jarra x={lerp(1300, 820, vaso)} y={480} giro={105 * vaso} nivel={1 - k(t, G3.agu, G3.fri + 0.8)} color={AGUA} ancho={150} alto={220} asa />}
        {vaso > 0.85 && <ChorroF x1={650} y1={520} x2={560} y2={TOPE - 240} u={k(t, G3.agu - 0.05, G3.fri + 0.8)} color={AGUA} ancho={26} />}
        {k(t, G3.fri, G3.fri + 0.8) > 0 && [0, 1, 2].map((i) => <circle key={i} cx={420 + i * 110} cy={TOPE - 380 + (i % 2) * 60} r={7} fill="#E8F6FF" opacity={0.8 * k(t, G3.fri + i * 0.1, G3.fri + 0.3 + i * 0.1)} />)}
      </Cam>
      <Chip t={t} at={G3.dos} texto="2 VASOS DE AGUA" y={CY} />
    </g>
  );
};

// ---------- s04 · una pizca de canela y una cucharadita de miel (corte seco) ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const frasco = io(k(t, G4.piz - 0.35, G4.can - 0.05)) * (1 - io(k(t, G4.can + 0.5, G4.can + 0.8)));
  return (
    <g>
      <Cam cx={560} s={lerp(1.28, 1.36, io(k(t, G4.s, G4.e)))}>
        <Halo x={540} y={TOPE - 330} r={430} id="h4" color="#FFE0EE" />
        <Licua t={t} />
        {frasco > 0 && (
          <g transform={`translate(${lerp(1200, 600, frasco)} ${TOPE - 610}) rotate(${150 + 12 * Math.sin(t * 22) * frasco})`}>
            <rect x={-40} y={-70} width={80} height={140} rx={14} fill="#F3E9DA" stroke="#C9BFAE" strokeWidth={4} />
            <rect x={-40} y={-20} width={80} height={60} fill={CANELA} opacity={0.8} />
            <rect x={-44} y={-90} width={88} height={26} rx={8} fill="#7A4A2A" />
          </g>
        )}
        <Cucharita t={t} at={G4.mie} x={560} y={TOPE - 640} color={MIEL} />
      </Cam>
      <Chip t={t} at={G4.piz} texto="1 PIZCA DE CANELA" y={CY} hasta={G4.cdt - 0.05} />
      <Chip t={t} at={G4.cdt} texto="1 CDTA DE MIEL" y={CY} />
    </g>
  );
};

// ---------- s05 · licúa, sin colar, y se sirve con hielo ----------
const HIELOS = [[-40, -120], [30, -180], [-10, -250]];
const S05: React.FC<{ t: number }> = ({ t }) => {
  const sale = io(k(t, G5.sir - 0.3, G5.sir + 0.1));
  const vaso = cae(t, G5.sir - 0.2, 900);
  const col = io(k(t, G5.cue - 0.4, G5.cue - 0.1)) * (1 - io(k(t, G5.sir - 0.1, G5.sir + 0.2)));
  const tacha = k(t, G5.cue, G5.cue + 0.3);
  const jarra = io(k(t, G5.sir, G5.sir + 0.25)) * (1 - io(k(t, G5.hie + 0.3, G5.hie + 0.6)));
  const lleno = k(t, G5.sir + 0.25, G5.hie + 0.3);
  return (
    <g>
      <Cam cx={540} s={lerp(1.2, 1.4, sale) + 0.015 * (1 - sale) * vaiven(t, 9) * k(t, G5.lic - 0.2, G5.lic - 0.1)}>
        <Halo x={540} y={TOPE - 300} r={430} id="h5" color="#EBDDFF" />
        {sale < 1 && <g transform={`translate(${-700 * sale} 0)`}><Licua t={t} /></g>}
        {col > 0 && (
          <g transform={`translate(${lerp(1250, 820, col)} ${TOPE - 620})`}>
            <Colador x={0} y={0} ancho={240} />
            {tacha > 0 && <g opacity={clamp(tacha * 2)}><circle cx={0} cy={10} r={120} fill="none" stroke="#E2394A" strokeWidth={16} /><line x1={-85} y1={95} x2={85} y2={-75} stroke="#E2394A" strokeWidth={16} strokeLinecap="round" /></g>}
          </g>
        )}
        {vaso.vis && (
          <Apoyado x={540} m={vaso}>
            <VasoAlto x={540} alto={460} nivel={0.84 * outC(lleno)} color={BEBIDA} pajita={t > G5.hie + 0.3} id="v5" />
            {HIELOS.map(([dx, dy], i) => {
              const u = outC(k(t, G5.hie - 0.1 + i * 0.12, G5.hie + 0.25 + i * 0.12));
              return u > 0 ? <rect key={i} x={540 + dx - 34} y={lerp(TOPE - 1100, TOPE + dy - 60, u)} width={68} height={62} rx={12} fill="#F2FBFF" stroke="#BFE3F7" strokeWidth={4} opacity={0.85} transform={`rotate(${i * 14 - 10} ${540 + dx} ${TOPE + dy - 30})`} /> : null;
            })}
          </Apoyado>
        )}
        {jarra > 0 && <Jarra x={lerp(1250, 770, jarra)} y={TOPE - 590} giro={100 * jarra} nivel={1 - lleno} color={BEBIDA} ancho={150} alto={220} asa />}
        {jarra > 0.85 && lleno > 0 && lleno < 1 && <ChorroF x1={650} y1={TOPE - 550} x2={560} y2={TOPE - 200} u={lleno} color={BEBIDA} ancho={28} />}
        <Listo t={t} at={G5.hie + 0.35} x={540} y={TOPE - 300} />
      </Cam>
      <Chip t={t} at={G5.lic} texto="LICÚA" y={CY} hasta={G5.cue - 0.05} />
      <Chip t={t} at={G5.cue} texto="SIN COLAR: CON FIBRA" y={CY} hasta={G5.hie - 0.05} />
      <Chip t={t} at={G5.hie} texto="CON HIELO" y={CY} />
    </g>
  );
};

// ---------- s06 · en tu cuerpo: intestino (fibra) y corazón (colesterol normal) ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const foco = camara(t, [
    [G6.s - 0.1, { z: 0.92, fx: 540, fy: 960 }], [G6.fib - 0.2, { z: 1.0, fx: 540, fy: 950 }], [G6.int + 0.1, { z: 2.3, fx: 545, fy: 1000 }],
    [G6.b, { z: 2.4, fx: 545, fy: 1010 }], [G6.col + 0.1, { z: 2.9, fx: 568, fy: 680 }], [G6.e + 0.3, { z: 3.1, fx: 568, fy: 676 }],
  ]);
  const dig = io(k(t, G6.fib - 0.2, G6.int + 0.1)) * (1 - 0.6 * io(k(t, G6.b, G6.col)));
  const cor = io(k(t, G6.dia, G6.col));
  return (
    <g>
      <g transform={`translate(0 ${-DY})`}>
        <Anatomia t={t} foco={foco} activo={{ digestivo: dig, corazon: cor }} dig={{ at: G6.fib, color: AVENA }} cor={{ at: G6.dia, color: AVENA }} />
      </g>
      <Chip t={t} at={G6.fib} texto="FIBRA DE AVENA" y={CY} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.int} texto="INTESTINO" y={CY + 105} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.dia} texto="A DIARIO" y={CY} />
      <Chip t={t} at={G6.col} texto="COLESTEROL NORMAL" y={CY + 105} />
    </g>
  );
};

// ---------- s07 · cierre ----------
const S07: React.FC<{ t: number }> = ({ t }) => (
  <Cierre t={t} s={G7.s} e={G7.e} cta={{ at: G7.com, tipo: "compartir" }} preg={G7.preg}
    op1={{ at: G7.can, texto: "CANELA", fondo: "#FFD9A8" }} op2={{ at: G7.vai, texto: "VAINILLA", fondo: "#F4EEE2" }}
    plato={<VasoAlto x={540} y={TOPE - 56} alto={440} nivel={0.84} color={BEBIDA} pajita hielo id="v7" />}
    lados={<>
      {t > G7.can - 0.2 && <Apoyado x={210} m={salto(t, G7.can)} s={pop(t, G7.can, 0.35)}><Ramas x={210} s={0.8} /></Apoyado>}
      {t > G7.vai - 0.2 && <Apoyado x={870} m={salto(t, G7.vai)} s={pop(t, G7.vai, 0.35)}><Vainilla x={870} s={0.9} /></Apoyado>}
    </>} />
);

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.cua, v: 0.6 }, { s: "pop", t: G1.cua2, v: 0.6 }, { s: "dings", t: G1.fib, v: 0.4 }, { s: "pop", t: G1.min, v: 0.6 },
  { s: "plato", t: G2.s + 0.2, v: 0.5 }, { s: "pop", t: G2.med, v: 0.6 }, { s: "rallar", t: G2.ave, v: 0.4 }, ...[0, 1, 2].map((i) => ({ s: "tic" as Sfx, t: G2.ave + 0.2 + i * 0.15, v: 0.4 })),
  { s: "pop", t: G3.dos, v: 0.6 }, { s: "chorrito", t: G3.agu, v: 0.9 },
  { s: "pop", t: G4.piz, v: 0.6 }, { s: "rallar", t: G4.can, v: 0.3 }, { s: "pop", t: G4.cdt, v: 0.5 },
  { s: "click", t: G5.lic - 0.4, v: 0.6 }, { s: "molinillo", t: G5.lic - 0.2, v: 0.9 }, { s: "pop", t: G5.cue, v: 0.6 }, { s: "toque", t: G5.cue + 0.1, v: 0.5 }, { s: "plato", t: G5.sir, v: 0.5 }, { s: "chorrito", t: G5.sir + 0.25, v: 0.8 }, { s: "tic", t: G5.hie + 0.2, v: 0.6 }, { s: "tic", t: G5.hie + 0.35, v: 0.5 }, { s: "ding", t: G5.hie + 0.35, v: 0.6 },
  { s: "pop", t: G6.fib, v: 0.6 }, { s: "whoosh", t: G6.fib + 0.1, v: 0.4 }, { s: "pop", t: G6.int, v: 0.5 }, { s: "whoosh", t: G6.b - 0.1, v: 0.4 }, { s: "pop", t: G6.dia, v: 0.5 }, { s: "pop", t: G6.col, v: 0.6 },
  { s: "ding", t: G7.s + 0.15, v: 0.5 }, { s: "pop", t: G7.com, v: 0.5 }, { s: "whoosh", t: G7.com + 0.2, v: 0.4 }, { s: "pop", t: G7.can, v: 0.6 }, { s: "pop", t: G7.vai, v: 0.6 },
];
