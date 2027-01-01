// Piña asada con canela · FORMATO B. Tabla, sartén y plato; «en tu cuerpo» con la piel (vitamina C → colágeno) y el intestino (fibra).
import React from "react";
import { Chip, TablaF, Hornilla, SartenF, PlatoF, Listo, F, TOPE, mezcla, V, esc, k, io, outC, lerp, pop, rnd, clamp } from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Piel } from "../../formato/partes";
import { Anatomia, camara } from "../../formato/anatomia";
import { Cierre } from "../../formato/cierre";
import type { Sfx } from "../../Video";

const PINA = "#E9B43A", PINA_OSC = "#B9832A", PINA_PULPA = "#FFE27A", PINA_CENTRO = "#F2C94C", HOJA = "#3E8A3A", HOJA_LUZ = "#5FB04E";
const DORADO = "#D98A2A", QUEMADO = "#7A3E14", MIEL = "#E8A93A", CANELA = "#9A5A2A", CANELA_OSC = "#6E3C18", COCO = "#7A4E2A", COCO_BLANCO = "#FBF7EE";
const CY = 190;

export const COLORES: Record<string, string> = { s01: "#E07A2E", s02: "#2FA05A", s03: "#2E7BD6", s04: "#C9457A", s05: "#6A3FC9", s06: "#123058", s07: "#E07A2E" };
export const CORTE_SECO: string[] = ["s04"];

// ---------- piezas de perfil ----------
const Pina: React.FC<{ x: number; s?: number; id: string; limite?: number }> = ({ x, s = 1, id, limite = 999 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={92} ry={12} fill="#000" opacity={0.3} />
    <defs>
      <clipPath id={id}><ellipse cx={0} cy={-118} rx={96} ry={122} /></clipPath>
      <clipPath id={`${id}l`}><rect x={-200} y={-Math.min(limite, 600)} width={400} height={Math.min(limite, 600) + 20} /></clipPath>
    </defs>
    <g clipPath={`url(#${id}l)`}>
      {limite > 200 && [-40, -20, 0, 20, 40].map((a, i) => <path key={i} transform={`rotate(${a} 0 -225)`} d={`M-16 -225 Q-14 ${-300 - (2 - Math.abs(i - 2)) * 25} 0 ${-330 - (2 - Math.abs(i - 2)) * 35} Q14 ${-300 - (2 - Math.abs(i - 2)) * 25} 16 -225Z`} fill={i % 2 ? HOJA_LUZ : HOJA} />)}
      <ellipse cx={0} cy={-118} rx={96} ry={122} fill={PINA} />
      <g opacity={0.55} stroke={PINA_OSC} strokeWidth={5} fill="none" clipPath={`url(#${id})`}>
        {[-3, -2, -1, 0, 1, 2, 3].map((i) => <path key={"a" + i} d={`M${-96 + i * 40} -10 L${30 + i * 40} -226`} />)}
        {[-3, -2, -1, 0, 1, 2, 3].map((i) => <path key={"b" + i} d={`M${96 + i * 40} -10 L${-30 + i * 40} -226`} />)}
      </g>
      <ellipse cx={-36} cy={-170} rx={22} ry={40} fill="#fff" opacity={0.2} />
    </g>
    {limite < 240 && <ellipse cx={0} cy={-limite} rx={Math.sqrt(Math.max(0, 1 - Math.pow((limite - 118) / 122, 2))) * 96} ry={16} fill={PINA_PULPA} />}
  </g>
);
/** rodaja de piña de frente (anillo con corazón), para la tabla */
const RodajaFrente: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <circle r={80} fill={PINA_OSC} />
    <circle r={70} fill={PINA_PULPA} />
    {Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return <path key={i} d={`M${Math.cos(a) * 24} ${Math.sin(a) * 24} L${Math.cos(a) * 64} ${Math.sin(a) * 64}`} stroke="#F2CF5A" strokeWidth={4} />; })}
    <circle r={20} fill={PINA_CENTRO} />
  </g>
);
/** rodaja tumbada de perfil (base y=0), `dorado` 0..1 y marcas de la sartén */
const Anillo: React.FC<{ s?: number; dorado?: number; marcas?: number }> = ({ s = 1, dorado = 0, marcas = 0 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={-14} rx={120} ry={26} fill={mezcla(PINA_OSC, QUEMADO, dorado * 0.6)} />
    <ellipse cx={0} cy={-26} rx={114} ry={24} fill={mezcla(PINA_PULPA, DORADO, dorado)} />
    <ellipse cx={0} cy={-26} rx={28} ry={7} fill={mezcla(PINA_CENTRO, "#A8641E", dorado)} />
    {marcas > 0 && [-60, -20, 20, 60].map((d) => <path key={d} d={`M${d - 16} -40 L${d + 16} -12`} stroke={QUEMADO} strokeWidth={7} opacity={0.7 * marcas} strokeLinecap="round" />)}
  </g>
);
/** la pila servida: 3 rodajas doradas con miel y canela (base y=0) */
const PUNTOS = (() => { const R = rnd(5); return Array.from({ length: 22 }, () => ({ x: (R() - 0.5) * 180, y: -R() * 14, r: 3 + R() * 2.5 })); })();
const Pila: React.FC<{ s?: number; miel?: number; canela?: number }> = ({ s = 1, miel = 1, canela = 1 }) => (
  <g transform={`scale(${s})`}>
    {[0, 1, 2].map((i) => <g key={i} transform={`translate(${(i % 2 ? 14 : -8)} ${-i * 34})`}><Anillo dorado={1} marcas={1} s={0.9} /></g>)}
    {miel > 0 && <path d={`M-80 -104 q30 ${10 * miel} 60 ${-4} t60 6 t40 -4`} stroke={MIEL} strokeWidth={10 * miel} fill="none" strokeLinecap="round" opacity={0.95} />}
    {miel > 0.6 && <path d="M70 -100 q6 30 2 60" stroke={MIEL} strokeWidth={8} fill="none" strokeLinecap="round" opacity={(miel - 0.6) * 2.5} />}
    {PUNTOS.map((p, i) => i / PUNTOS.length < canela && <circle key={i} cx={p.x} cy={-110 + p.y} r={p.r} fill={CANELA} />)}
  </g>
);
const Rama: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-90} y={-11} width={180} height={22} rx={11} fill={CANELA} />
    <path d="M-86 -2 L86 -2" stroke={CANELA_OSC} strokeWidth={4} />
    <ellipse cx={-90} cy={0} rx={7} ry={11} fill={CANELA_OSC} />
  </g>
);
const Tarro: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={80} ry={10} fill="#000" opacity={0.3} />
    <path d="M-70 0 L-76 -150 Q-76 -176 -50 -180 L50 -180 Q76 -176 76 -150 L70 0 Z" fill={MIEL} opacity={0.92} />
    <rect x={-56} y={-210} width={112} height={34} rx={10} fill="#8A5A2A" />
    <ellipse cx={-34} cy={-110} rx={14} ry={40} fill="#fff" opacity={0.25} />
  </g>
);
const MedioCoco: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={110} ry={12} fill="#000" opacity={0.3} />
    <path d="M-110 -110 A110 110 0 0 0 110 -110 Z" fill={COCO} />
    <ellipse cx={0} cy={-110} rx={110} ry={26} fill={COCO} />
    <ellipse cx={0} cy={-110} rx={96} ry={20} fill={COCO_BLANCO} />
  </g>
);
const Cuchillo: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 90 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M0 0 L-8 -150 L58 -150 L58 -40 Q40 -8 0 0 Z" fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={3} />
    <rect x={-12} y={-250} width={70} height={104} rx={14} fill="#3B2A20" />
  </g>
);

// ---------- momentos ----------
const G1 = { pin: W("s01a", "piña"), cal: W("s01a", "caliente"), car: W("s01a", "caramelo."), vit: W("s01b", "vitamina"), c: V("s01b").e };
const G2 = { s: esc("s02").s, cor: W("s02a", "corta"), rod: W("s02a", "rodajas"), gru: W("s02a", "gruesas."), fin: V("s02a").e, e: esc("s02").e };
const G3 = { s: esc("s03").s, pon: W("s03a", "ponlas"), sar: W("s03a", "sartén"), cal: W("s03a", "caliente,"), ace: W("s03a", "aceite."), fin: V("s03a").e, e: esc("s03").e };
const G4 = { s: esc("s04").s, dor: W("s04a", "dóralas"), tre: W("s04a", "tres"), min: W("s04a", "minutos"), lad: W("s04a", "lado."), fin: V("s04a").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, sir: W("s05a", "sírvelas"), hil: W("s05a", "hilo"), mie: W("s05a", "miel"), can: W("s05a", "canela"), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, vit: W("s06a", "vitamina"), col: W("s06a", "colágeno"), pie: W("s06a", "piel."), b: V("s06b").s, fib: W("s06b", "fibra"), int: W("s06b", "intestino."), e: esc("s06").e };
const G7 = { s: esc("s07").s, gua: W("s07a", "guárdala"), pos: W("s07a", "postre."), preg: V("s07b").s, can: W("s07b", "canela"), coc: W("s07b", "coco?"), e: esc("s07").e };

// ---------- s01 · gancho: la pila dorada; la piña entera y la miel a los lados ----------
const S01: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Cam cx={540} s={1.45 * (1 + 0.02 * Math.sin(t * 0.9))}>
      <Halo x={540} y={TOPE - 180} r={400} id="h1" color="#FFE6C8" />
      <Apoyado x={540} m={salto(t, G1.car)}><PlatoF x={540} ancho={400}><g transform="translate(0 -26)"><Pila s={1.05} /></g></PlatoF></Apoyado>
      <Apoyado x={300} m={salto(t, G1.pin)} s={pop(t, G1.pin - 0.2, 0.35)}><Pina x={300} s={0.66} id="p1" /></Apoyado>
      <Apoyado x={790} m={salto(t, G1.vit)} s={pop(t, G1.cal - 0.2, 0.35)}><Tarro x={790} s={0.7} /></Apoyado>
      {/* el brillo del caramelo */}
      <Destellos t={t} at={G1.car} x={540} y={TOPE - 200} r={220} n={8} color="#FFE7A0" seed={3} />
    </Cam>
    <Chip t={t} at={G1.car} texto="SABE A CARAMELO" y={CY} hasta={G1.vit - 0.05} />
    <Chip t={t} at={G1.vit} texto="VITAMINA C" y={CY} />
  </g>
);

// ---------- s02 · la piña en la tabla: rodajas gruesas ----------
const CORTES = 4;
const tCorte = (j: number) => lerp(G2.cor + 0.15, G2.gru + 0.1, j / (CORTES - 1));
const S02: React.FC<{ t: number }> = ({ t }) => {
  const hechos = Array.from({ length: CORTES }, (_, j) => t >= tCorte(j)).filter(Boolean).length;
  const DT = (tCorte(1) - tCorte(0));
  const tc = tCorte(Math.min(hechos, CORTES - 1));
  const baja = hechos >= CORTES ? 0 : Math.max(0, 1 - Math.abs(t - tc) / (DT * 0.45));
  const sale = io(k(t, tCorte(CORTES - 1) + 0.15, tCorte(CORTES - 1) + 0.5));
  const limite = 240 - hechos * 46;
  return (
    <g>
      <Cam cx={560} s={1.4 * (1 + 0.04 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 200} r={430} id="h2" color="#D8FFD0" />
        <TablaF x={540} ancho={600}>
          <g transform={`translate(-100 ${-40 - TOPE})`}><Pina x={0} s={1.1} id="p2" limite={limite} /></g>
          {Array.from({ length: hechos }, (_, j) => {
            const u = outC(k(t, tCorte(j), tCorte(j) + 0.4));
            return <RodajaFrente key={j} x={lerp(-100, 110 + j * 46, u)} y={lerp(-300 + j * 40, -120, u) - 160 * Math.sin(Math.PI * u)} rot={j * 8 - 10} s={0.95} />;
          })}
          {sale < 1 && <Cuchillo x={30 + sale * 500} y={-40 - (hechos >= CORTES ? limite : limite - 46) * 1.1 - 60 * (1 - baja) - sale * 300} rot={-90} />}
        </TablaF>
      </Cam>
      <Chip t={t} at={G2.rod} texto="RODAJAS GRUESAS" y={CY} />
    </g>
  );
};

// ---------- sartén (s03–s04) ----------
const XS = [-120, 0, 120];
const dorado = (t: number, i: number) => io(k(t, G4.dor + i * 0.1, G4.min + 0.2)) * 0.6 + 0.4 * io(k(t, G4.lad - 0.2, G4.fin + 0.6));
const Sarten: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Hornilla t={t} x={540} on={1} ancho={420} />
    <SartenF t={t} x={540} ancho={500} chisporrotea={t > G3.pon + 0.4 ? 0.7 : 0}>
      {XS.map((x, i) => {
        const a = G3.pon - 0.1 + i * 0.22, u = outC(k(t, a, a + 0.4));
        if (u <= 0) return null;
        const v = k(t, G4.lad - 0.3 + i * 0.12, G4.lad + 0.2 + i * 0.12);
        return <g key={i} transform={`translate(${x} ${lerp(-1000, -56, u) - 180 * Math.sin(Math.PI * v)}) rotate(${180 * v} 0 -20)`}><Anillo s={0.5} dorado={dorado(t, i)} marcas={v > 0.5 ? 1 : k(t, G4.min, G4.lad) * 0.5} /></g>;
      })}
    </SartenF>
  </g>
);

// ---------- s03 · las rodajas caen a la sartén caliente, sin aceite ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const sar = cae(t, G3.s - 0.25, 900);
  const bot = io(k(t, G3.ace - 0.4, G3.ace - 0.05)) * (1 - io(k(t, G3.fin + 0.3, G3.fin + 0.6)));
  const tacha = k(t, G3.ace, G3.ace + 0.3);
  return (
    <g>
      <Cam cx={560} s={1.55 * (1 + 0.04 * io(k(t, G3.s, G3.e)))}>
        <Halo x={540} y={TOPE - 140} r={420} id="h3" color="#D6E4FF" />
        {sar.vis && <Apoyado x={540} m={sar}><Sarten t={t} /></Apoyado>}
        {bot > 0 && (
          <g transform={`translate(${lerp(1200, 790, bot)} ${TOPE - 420})`}>
            <path d="M-36 80 L-36 -40 Q-36 -60 -16 -76 L-16 -110 L16 -110 L16 -76 Q36 -60 36 -40 L36 80 Z" fill="#E8C23A" opacity={0.9} stroke="#B9932A" strokeWidth={4} />
            <rect x={-18} y={-128} width={36} height={22} rx={6} fill="#3E8A3A" />
            {tacha > 0 && <g opacity={clamp(tacha * 2)}><circle r={86} fill="none" stroke="#E2394A" strokeWidth={14} /><line x1={-60} y1={60} x2={60} y2={-60} stroke="#E2394A" strokeWidth={14} strokeLinecap="round" /></g>}
          </g>
        )}
      </Cam>
      <Chip t={t} at={G3.sar} texto="SARTÉN CALIENTE" y={CY} hasta={G3.ace - 0.05} />
      <Chip t={t} at={G3.ace} texto="SIN ACEITE" y={CY} />
    </g>
  );
};

// ---------- s04 · se doran 3 minutos por lado y se les da la vuelta (corte seco: se acerca la cámara) ----------
const S04: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Cam cx={540} s={lerp(1.55, 1.9, io(k(t, G4.s, G4.e)))}>
      <Halo x={540} y={TOPE - 140} r={420} id="h4" color="#FFE0EE" />
      <Sarten t={t} />
      <Destellos t={t} at={G4.fin} x={540} y={TOPE - 140} r={180} n={6} color="#FFE7A0" seed={9} />
    </Cam>
    <Chip t={t} at={G4.tre} texto="3 MIN POR LADO" y={CY} barra={k(t, G4.tre, G4.fin + 0.4)} />
  </g>
);

// ---------- s05 · servidas con miel y canela ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const pl = cae(t, G5.s - 0.2, 900);
  const miel = io(k(t, G5.hil, G5.mie + 0.5));
  const can = k(t, G5.can - 0.05, G5.fin);
  const tarro = io(k(t, G5.hil - 0.35, G5.hil)) * (1 - io(k(t, G5.mie + 0.5, G5.mie + 0.8)));
  const frasco = io(k(t, G5.can - 0.4, G5.can)) * (1 - io(k(t, G5.fin + 0.1, G5.fin + 0.4)));
  return (
    <g>
      <Cam cx={540} s={1.7 * (1 + 0.04 * io(k(t, G5.s, G5.e)))}>
        <Halo x={540} y={TOPE - 180} r={400} id="h5" color="#EBDDFF" />
        {pl.vis && <Apoyado x={540} m={pl}><PlatoF x={540} ancho={400}><g transform="translate(0 -26)"><Pila s={1.05} miel={miel} canela={can} /></g></PlatoF></Apoyado>}
        {tarro > 0 && (
          <g transform={`translate(${lerp(1200, 680, tarro)} ${TOPE - 480}) rotate(${-120 * tarro})`}>
            <path d="M-50 60 L-54 -60 Q-54 -80 -34 -84 L34 -84 Q54 -80 54 -60 L50 60 Z" fill={MIEL} opacity={0.92} />
          </g>
        )}
        {tarro > 0.85 && miel < 1 && <path d={`M${620} ${TOPE - 470} Q${600} ${TOPE - 330} ${lerp(470, 620, miel)} ${TOPE - 180}`} stroke={MIEL} strokeWidth={8} fill="none" strokeLinecap="round" />}
        {frasco > 0 && (
          <g transform={`translate(${lerp(1200, 600, frasco)} ${TOPE - 520}) rotate(${150 + 12 * Math.sin(t * 22) * frasco})`}>
            <rect x={-40} y={-70} width={80} height={140} rx={14} fill="#F3E9DA" stroke="#C9BFAE" strokeWidth={4} />
            <rect x={-40} y={-20} width={80} height={60} fill={CANELA} opacity={0.8} />
            <rect x={-44} y={-90} width={88} height={26} rx={8} fill="#7A4A2A" />
          </g>
        )}
        {can > 0 && can < 1 && Array.from({ length: 14 }, (_, i) => {
          const f = ((t * 1.6 + i / 14) % 1 + 1) % 1;
          return <circle key={i} cx={560 + (i % 5 - 2) * 14} cy={lerp(TOPE - 470, TOPE - 240, f)} r={4} fill={CANELA} opacity={0.9} />;
        })}
        <Listo t={t} at={G5.fin} x={540} y={TOPE - 200} />
      </Cam>
      <Chip t={t} at={G5.hil} texto="UN HILO DE MIEL" y={CY} hasta={G5.can - 0.05} />
      <Chip t={t} at={G5.can} texto="CANELA ENCIMA" y={CY} />
    </g>
  );
};

// ---------- s06 · en tu cuerpo: la piel (vitamina C) y el intestino (fibra) ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const aInt = io(k(t, G6.b - 0.15, G6.b + 0.35));
  const foco = camara(t, [[G6.b - 0.2, { z: 1.0, fx: 540, fy: 950 }], [G6.fib, { z: 1.1, fx: 540, fy: 950 }], [G6.int + 0.1, { z: 2.3, fx: 545, fy: 1000 }], [G6.e + 0.3, { z: 2.45, fx: 545, fy: 1005 }]]);
  return (
    <g>
      <g transform={`translate(0 ${-DY})`}>
        {aInt < 1 && <g opacity={1 - aInt}><Piel t={t} u={io(k(t, G6.col - 0.2, G6.pie + 0.3))} at={G6.vit} color={PINA_PULPA} z={1 + 0.1 * k(t, G6.s, G6.b)} /></g>}
        {aInt > 0 && <g opacity={aInt}><Anatomia t={t} foco={foco} activo={{ digestivo: io(k(t, G6.fib - 0.1, G6.int + 0.1)) }} dig={{ at: G6.fib, color: PINA_PULPA }} /></g>}
      </g>
      <Chip t={t} at={G6.vit} texto="VITAMINA C" y={CY} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.col} texto="COLÁGENO PARA LA PIEL" y={CY + 105} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.fib} texto="FIBRA" y={CY} />
      <Chip t={t} at={G6.int} texto="INTESTINO" y={CY + 105} />
    </g>
  );
};

// ---------- s07 · cierre ----------
const S07: React.FC<{ t: number }> = ({ t }) => (
  <Cierre t={t} s={G7.s} e={G7.e} cta={{ at: G7.gua, tipo: "guardar" }} preg={G7.preg}
    op1={{ at: G7.can, texto: "CANELA", fondo: "#FFD9A8" }} op2={{ at: G7.coc, texto: "COCO", fondo: "#F4EEE2" }}
    plato={<PlatoF x={540} y={TOPE - 56} ancho={400}><g transform="translate(0 -26)"><Pila s={1} /></g></PlatoF>}
    lados={<>
      {t > G7.can - 0.2 && <Apoyado x={210} m={salto(t, G7.can)} s={pop(t, G7.can, 0.35)}><g transform={`translate(210 ${TOPE})`}><ellipse cx={0} cy={6} rx={90} ry={10} fill="#000" opacity={0.3} />{[0, 1, 2].map((i) => <Rama key={i} x={0} y={-12 - i * 24} rot={i * 6 - 6} s={0.75} />)}</g></Apoyado>}
      {t > G7.coc - 0.2 && <Apoyado x={870} m={salto(t, G7.coc)} s={pop(t, G7.coc, 0.35)}><MedioCoco x={870} s={0.8} /></Apoyado>}
    </>} />
);

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.pin, v: 0.6 }, { s: "pop", t: G1.cal, v: 0.5 }, { s: "dings", t: G1.car, v: 0.4 }, { s: "pop", t: G1.vit, v: 0.6 },
  ...Array.from({ length: CORTES }, (_, j) => ({ s: "corte" as Sfx, t: tCorte(j), v: 0.6 })), { s: "pop", t: G2.rod, v: 0.6 },
  { s: "plato", t: G3.s + 0.2, v: 0.5 }, ...[0, 1, 2].map((i) => ({ s: "chisporroteo" as Sfx, t: G3.pon + 0.3 + i * 0.22, v: 0.6 })), { s: "pop", t: G3.sar, v: 0.5 }, { s: "pop", t: G3.ace, v: 0.5 }, { s: "toque", t: G3.ace + 0.1, v: 0.5 },
  { s: "chisporroteo", t: G4.dor, v: 0.6 }, { s: "pop", t: G4.tre, v: 0.5 }, { s: "tic", t: G4.min, v: 0.5 }, { s: "whoosh", t: G4.lad - 0.2, v: 0.4 }, { s: "chisporroteo", t: G4.lad + 0.2, v: 0.7 },
  { s: "plato", t: G5.s + 0.2, v: 0.5 }, { s: "pop", t: G5.hil, v: 0.5 }, { s: "chorrito", t: G5.hil + 0.1, v: 0.4 }, { s: "pop", t: G5.can, v: 0.5 }, { s: "rallar", t: G5.can + 0.1, v: 0.3 }, { s: "ding", t: G5.fin, v: 0.6 },
  { s: "pop", t: G6.vit, v: 0.6 }, { s: "pop", t: G6.col, v: 0.5 }, { s: "whoosh", t: G6.b - 0.1, v: 0.4 }, { s: "pop", t: G6.fib, v: 0.6 }, { s: "pop", t: G6.int, v: 0.5 },
  { s: "ding", t: G7.s + 0.15, v: 0.5 }, { s: "pop", t: G7.gua, v: 0.5 }, { s: "click", t: G7.gua + 0.25, v: 0.6 }, { s: "pop", t: G7.can, v: 0.6 }, { s: "pop", t: G7.coc, v: 0.6 },
];
