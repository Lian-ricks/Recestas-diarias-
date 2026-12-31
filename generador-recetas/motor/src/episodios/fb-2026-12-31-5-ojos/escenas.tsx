// Jugo de zanahoria con mango · FORMATO B. Remedio para los OJOS: «en tu cuerpo» con el primer plano del ojo (vitamina A → visión normal)
// y luego el cuerpo entero encendido para las defensas.
import React from "react";
import { Chip, Licuadora, LIC_FONDO, VasoAlto, Jarra, ChorroF, TablaF, BolVidrio, Colador, Listo, F, TOPE, mezcla, V, esc, k, io, outC, lerp, pop, rnd, clamp, vaiven } from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Ojo } from "../../formato/partes";
import { Anatomia, camara } from "../../formato/anatomia";
import { Cierre } from "../../formato/cierre";
import type { Sfx } from "../../Video";

const ZANAHORIA = "#F07A22", ZANAHORIA_OSC = "#C95A12", HOJA = "#3E8A3A";
const MANGO = "#F2A23A", MANGO_ROJO = "#E0563A", MANGO_PULPA = "#FFC23A", MANGO_LUZ = "#FFD970";
const AGUA = "#BFE3F7", JUGO = "#FF9F33", JUGO_CLARO = "#FFB04A";
const CY = 190;

export const COLORES: Record<string, string> = { s01: "#E07A2E", s02: "#2FA05A", s03: "#C9457A", s04: "#2E7BD6", s05: "#6A3FC9", s06: "#123058", s07: "#1F8A9A" };
export const CORTE_SECO: string[] = [];

// ---------- piezas ----------
const LZ = 420;
const Zanahoria: React.FC<{ pelada?: number; limite?: number; id: string }> = ({ pelada = 0, limite = 999, id }) => {
  const forma = `M${-LZ / 2} -50 Q${-LZ / 2} -96 ${-LZ / 2 + 40} -96 L${LZ / 2 - 20} -56 Q${LZ / 2} -48 ${LZ / 2 - 20} -40 L${-LZ / 2 + 40} 0 Q${-LZ / 2} 0 ${-LZ / 2} -50Z`;
  const corte = lerp(LZ / 2 + 10, -LZ / 2 + 30, pelada);
  return (
    <g>
      <defs>
        <clipPath id={`${id}r`}><rect x={-400} y={-200} width={400 + limite} height={260} /></clipPath>
        <clipPath id={`${id}p`}><rect x={corte} y={-200} width={600} height={260} /></clipPath>
        <clipPath id={`${id}c`}><rect x={-400} y={-200} width={400 + corte} height={260} /></clipPath>
      </defs>
      {[-20, 0, 20].map((a) => <path key={a} d={`M${-LZ / 2 + 10} -50 q-60 ${a - 30} -110 ${a * 2 - 40}`} stroke={HOJA} strokeWidth={10} fill="none" strokeLinecap="round" />)}
      <g clipPath={`url(#${id}r)`}>
        <g clipPath={`url(#${id}p)`}><path d={forma} fill="#FFA24A" /></g>
        <g clipPath={`url(#${id}c)`}>
          <path d={forma} fill={ZANAHORIA} />
          {[-120, -50, 20, 90].map((x) => <path key={x} d={`M${x} ${-80 + (x + 200) * 0.06} q8 12 0 26`} stroke={ZANAHORIA_OSC} strokeWidth={4} fill="none" />)}
        </g>
        <path d={`M${-LZ / 2 + 40} -82 L${LZ / 2 - 40} -54`} stroke="#fff" strokeWidth={8} opacity={0.25} strokeLinecap="round" />
      </g>
    </g>
  );
};
const Trocito: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse rx={22} ry={18} fill="#FFA24A" />
    <ellipse rx={10} ry={8} fill="#FFC27A" />
  </g>
);
const CuboMango: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-19} y={-19} width={38} height={38} rx={8} fill={MANGO_PULPA} />
    <rect x={-19} y={-19} width={38} height={11} rx={6} fill={MANGO_LUZ} />
  </g>
);
/** mango de perfil apoyado (base y=0) */
const Mango: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={6} rx={110} ry={12} fill="#000" opacity={0.3} />
    <defs><linearGradient id="mangoG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={MANGO_ROJO} /><stop offset="0.55" stopColor={MANGO} /><stop offset="1" stopColor="#E8C23A" /></linearGradient></defs>
    <path d="M-20 -236 C70 -250 140 -170 130 -90 C120 -20 70 2 0 2 C-80 2 -132 -30 -128 -100 C-124 -170 -90 -226 -20 -236Z" fill="url(#mangoG)" />
    <ellipse cx={-50} cy={-170} rx={30} ry={18} fill="#fff" opacity={0.25} transform="rotate(-30 -50 -170)" />
    <path d="M-20 -236 q-6 -20 4 -34" stroke="#5A3A1A" strokeWidth={8} strokeLinecap="round" fill="none" />
    <path d="M-16 -262 q40 -30 90 -14 q-40 24 -90 14Z" fill={HOJA} />
  </g>
);
/** media mejilla de mango cortada en cuadrícula (base y=0) */
const MediaMango: React.FC<{ quedan?: number }> = ({ quedan = 1 }) => (
  <g>
    <path d="M-120 0 Q-120 -150 0 -160 Q120 -150 120 0 Z" fill={MANGO} />
    <path d="M-104 -8 Q-104 -136 0 -144 Q104 -136 104 -8 Z" fill={MANGO_PULPA} opacity={0.35 + 0.65 * quedan} />
    {quedan > 0.05 && <g opacity={quedan} stroke="#E8A020" strokeWidth={4}>{[-60, -20, 20, 60].map((x) => <line key={x} x1={x} y1={-8} x2={x} y2={-138 + Math.abs(x) * 0.5} />)}{[-40, -80, -120].map((y) => <line key={y} x1={-100 + (y + 120) * -0.1} y1={y} x2={100 - (y + 120) * -0.1} y2={y} />)}</g>}
  </g>
);
const Cuchillo: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 14 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M0 0 L-8 -150 L58 -150 L58 -40 Q40 -8 0 0 Z" fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={3} />
    <rect x={-12} y={-250} width={70} height={104} rx={14} fill="#3B2A20" />
  </g>
);

// ---------- momentos ----------
const G1 = { zan: W("s01a", "zanahoria"), man: W("s01a", "mango"), com: W("s01a", "común:"), vit: W("s01a", "vitamina"), ojo: W("s01b", "ojos"), nec: W("s01b", "necesitan.") };
const G2 = { s: esc("s02").s, pel: W("s02a", "pela"), dos: W("s02a", "dos"), zan: W("s02a", "zanahorias"), cor: W("s02a", "córtalas"), tro: W("s02a", "trozos."), fin: V("s02a").e, e: esc("s02").e };
const G3 = { s: esc("s03").s, sac: W("s03a", "saca"), pul: W("s03a", "pulpa"), man: W("s03a", "mango"), mad: W("s03a", "maduro."), fin: V("s03a").e, e: esc("s03").e };
const G4 = { s: esc("s04").s, lic: W("s04a", "licúalo"), vas: W("s04a", "vaso"), agu: W("s04a", "agua"), sua: W("s04a", "suave."), fin: V("s04a").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, cue: W("s05a", "cuélalo"), lig: W("s05a", "ligero"), sir: W("s05a", "sírvelo."), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, vit: W("s06a", "vitamina"), vis: W("s06a", "visión"), ojo: W("s06a", "ojos."), b: V("s06b").s, def: W("s06b", "defensas"), nor: W("s06b", "normalidad."), e: esc("s06").e };
const G7 = { s: esc("s07").s, com: W("s07a", "compártelo"), zan: W("s07a", "zanahoria."), preg: V("s07b").s, col: W("s07b", "colado"), esp: W("s07b", "espeso?"), e: esc("s07").e };

// ---------- s01 · gancho: mango y zanahoria; la barra de vitamina A; los ojos ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const ojo = io(k(t, G1.ojo - 0.25, G1.ojo + 0.2));
  return (
    <g>
      <Cam cx={540} s={1.45 * (1 + 0.02 * Math.sin(t * 0.9))}>
        <Halo x={540} y={TOPE - 200} r={400} id="h1" color="#FFE6C8" />
        <Apoyado x={380} m={salto(t, G1.zan)} s={pop(t, G1.zan - 0.2, 0.35)}><g transform={`translate(420 ${TOPE}) scale(0.58) rotate(-4)`}><ellipse cx={0} cy={6} rx={200} ry={14} fill="#000" opacity={0.3} /><Zanahoria id="z1" /></g></Apoyado>
        <Apoyado x={720} m={salto(t, G1.man)} s={pop(t, G1.man - 0.2, 0.35)}><g transform={`translate(720 ${TOPE})`}><Mango s={0.95} /></g></Apoyado>
        <Destellos t={t} at={G1.vit} x={560} y={TOPE - 160} r={260} n={10} color="#FFE7A0" seed={3} />
      </Cam>
      {ojo > 0 && (
        <g transform={`translate(540 ${CY + 260}) scale(${ojo})`} opacity={clamp(ojo)}>
          <ellipse rx={150} ry={80} fill="#fff" stroke={"#1A1F2B"} strokeWidth={8} />
          <circle r={58} fill="#6A4A2A" /><circle r={26} fill="#111" /><circle cx={-18} cy={-20} r={12} fill="#fff" />
        </g>
      )}
      <Chip t={t} at={G1.vit} texto="VITAMINA A" y={CY} hasta={V("s01b").s + 0.2} />
      <Chip t={t} at={G1.ojo} texto="OJOS" y={CY} />
    </g>
  );
};

// ---------- s02 · se pela y se trocea la zanahoria ----------
const CORTES = 6;
const xCorte = (j: number) => 150 - j * 52;
const tCorte = (j: number) => G2.cor + 0.1 + j * ((G2.fin - 0.05 - (G2.cor + 0.1)) / (CORTES - 1));
const S02: React.FC<{ t: number }> = ({ t }) => {
  const pel = k(t, G2.pel, G2.cor - 0.1);
  const DT = (G2.fin - 0.05 - (G2.cor + 0.1)) / (CORTES - 1);
  const hechos = Array.from({ length: CORTES }, (_, j) => t >= tCorte(j)).filter(Boolean).length;
  const sig = Math.min(hechos, CORTES - 1), tc = tCorte(sig);
  const baja = hechos >= CORTES ? 0 : Math.max(0, 1 - Math.abs(t - tc) / (DT * 0.45));
  const ent = io(k(t, G2.cor - 0.4, G2.cor)), sale = io(k(t, tCorte(CORTES - 1) + 0.15, tCorte(CORTES - 1) + 0.5));
  const px = lerp(LZ / 2, -LZ / 2 + 30, pel);
  const R = rnd(71);
  return (
    <g>
      <Cam cx={540} s={1.5 * (1 + 0.04 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 120} r={420} id="h2" color="#D8FFD0" />
        <TablaF x={540} ancho={540}>
          <g transform="translate(50 -40) scale(0.95)">
            <Zanahoria pelada={pel} limite={hechos > 0 ? xCorte(hechos - 1) : 999} id="z2" />
            {pel > 0 && pel < 1 && <g transform={`translate(${px} -110)`}><rect x={-8} y={-90} width={16} height={70} rx={6} fill="#E0E4EA" stroke={F.aceroOsc} strokeWidth={2} /><rect x={-26} y={-24} width={52} height={22} rx={6} fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={2} /></g>}
            {Array.from({ length: 7 }, (_, i) => {
              const a = G2.pel + (i / 7) * (G2.cor - 0.1 - G2.pel), u = k(t, a, a + 0.6);
              if (u <= 0 || u >= 1) return null;
              return <path key={i} d="M0 0 q20 -10 34 6 q10 14 -4 22" stroke={ZANAHORIA} strokeWidth={9} fill="none" strokeLinecap="round" transform={`translate(${lerp(LZ / 2, -LZ / 2, i / 7) + 30 * u} ${-90 + 140 * u * u}) rotate(${R() * 60 + u * 200})`} opacity={1 - u * 0.5} />;
            })}
            {Array.from({ length: CORTES }, (_, j) => {
              const u = outC(k(t, tCorte(j), tCorte(j) + 0.3));
              if (u <= 0) return null;
              return <Trocito key={j} x={(xCorte(j) + (j ? xCorte(j - 1) : LZ / 2)) / 2 + 14 * u} y={lerp(-40, 8, u)} rot={(1 - u) * 80} s={1.2 - j * 0.05} />;
            })}
            {ent > 0 && sale < 1 && <Cuchillo x={(hechos >= CORTES ? xCorte(CORTES - 1) : xCorte(sig)) + sale * 300} y={lerp(-230, -50 + sig * 4, baja) - (1 - ent) * 600 - sale * 300} />}
          </g>
        </TablaF>
      </Cam>
      <Chip t={t} at={G2.dos} texto="2 ZANAHORIAS" y={CY} hasta={G2.tro - 0.05} />
      <Chip t={t} at={G2.tro} texto="EN TROZOS" y={CY} />
    </g>
  );
};

// ---------- s03 · el mango se abre y su pulpa en cubitos salta al bol ----------
const CUBOS = (() => { const R = rnd(23); return Array.from({ length: 14 }, (_, i) => ({ x: -110 + (i % 7) * 36 + (R() - 0.5) * 8, y: -26 - Math.floor(i / 7) * 34, rot: R() * 40, o: i / 14 })); })();
const S03: React.FC<{ t: number }> = ({ t }) => {
  const corta = io(k(t, G3.sac - 0.35, G3.sac + 0.1));
  const abre = io(k(t, G3.sac + 0.15, G3.pul));
  const saca = k(t, G3.pul, G3.fin + 0.2);
  return (
    <g>
      <Cam cx={600} s={1.25 * (1 + 0.04 * io(k(t, G3.s, G3.e)))}>
        <Halo x={560} y={TOPE - 160} r={430} id="h3" color="#FFE0EE" />
        <TablaF x={400} ancho={440}>
          {abre < 1 && <g opacity={1 - abre} transform="translate(0 -40)"><Mango s={0.95} /></g>}
          {abre > 0 && [-1, 1].map((d) => <g key={d} transform={`translate(${d * 90 * abre} -40) scale(${0.8 * abre + 0.2} 1)`} opacity={abre}><MediaMango quedan={1 - saca} /></g>)}
          {corta > 0 && abre < 1 && <Cuchillo x={10} y={lerp(-480, -60, corta)} rot={0} />}
        </TablaF>
        <BolVidrio x={800} ancho={300} id="b3">
          {CUBOS.map((c, i) => {
            const a = G3.pul + c.o * (G3.fin - G3.pul), u = k(t, a, a + 0.45);
            if (u <= 0) return null;
            const x0 = -400 + (i % 2 ? 90 : -90), xx = lerp(x0, c.x * 0.8, u), yy = lerp(-120, c.y, u) - 260 * Math.sin(Math.PI * clamp(u));
            return <CuboMango key={i} x={xx} y={yy} rot={c.rot + (1 - u) * 180} s={1.2} />;
          })}
        </BolVidrio>
      </Cam>
      <Chip t={t} at={G3.pul} texto="LA PULPA" y={CY} hasta={G3.mad - 0.05} />
      <Chip t={t} at={G3.mad} texto="1 MANGO MADURO" y={CY} />
    </g>
  );
};

// ---------- s04 · licuadora: zanahoria, mango y un vaso de agua, hasta que quede suave ----------
const NIVEL = (t: number) => 0.58 * outC(k(t, G4.agu - 0.1, G4.agu + 0.8));
const MIX = (t: number) => io(k(t, G4.agu + 0.6, G4.sua + 0.2));
const S04: React.FC<{ t: number }> = ({ t }) => {
  const lic = cae(t, G4.s - 0.25, 1100);
  const vaso = io(k(t, G4.vas - 0.35, G4.agu - 0.05)) * (1 - io(k(t, G4.agu + 0.8, G4.agu + 1.05)));
  const tapa = io(k(t, G4.agu + 0.6, G4.agu + 0.85));
  const licua = k(t, G4.agu + 0.85, G4.agu + 0.95) * (1 - k(t, G4.fin + 0.2, G4.fin + 0.4));
  const mix = MIX(t);
  return (
    <g>
      <Cam cx={600} s={1.18 + 0.015 * licua * vaiven(t, 9)}>
        <Halo x={580} y={TOPE - 330} r={430} id="h4" color="#D6E4FF" />
        {lic.vis && (
          <Apoyado x={580} m={lic}>
            <Licuadora t={t} x={580} nivel={NIVEL(t)} color={mezcla(AGUA, JUGO, mix)} licua={licua} tapa={tapa} id="l4">
              {mix < 1 && <g opacity={1 - mix}>{Array.from({ length: 12 }, (_, i) => {
                const a = G4.s - 0.05 + i * 0.05, u = io(k(t, a, a + 0.35));
                if (u <= 0) return null;
                const x = -70 + (i % 6) * 28, y = lerp(-1100, LIC_FONDO - 26 - Math.floor(i / 6) * 40, u) - 6 * Math.sin(t * 3 + i) * k(t, G4.agu, G4.agu + 0.5);
                return i % 2 ? <Trocito key={i} x={x} y={y} rot={i * 40} s={1.3} /> : <CuboMango key={i} x={x} y={y} rot={i * 33} s={1.2} />;
              })}</g>}
            </Licuadora>
          </Apoyado>
        )}
        {vaso > 0 && <Jarra x={lerp(1300, 860, vaso)} y={420} giro={105 * vaso} nivel={1 - k(t, G4.agu, G4.agu + 0.8)} color={AGUA} ancho={130} alto={180} />}
        {vaso > 0.85 && <ChorroF x1={690} y1={460} x2={600} y2={TOPE - 220} u={k(t, G4.agu - 0.05, G4.agu + 0.8)} color={AGUA} ancho={24} />}
        <Destellos t={t} at={G4.sua} x={580} y={TOPE - 380} r={200} n={8} seed={14} />
      </Cam>
      <Chip t={t} at={G4.vas} texto="1 VASO DE AGUA" y={CY} hasta={G4.agu + 0.85} />
      <Chip t={t} at={G4.agu + 0.9} texto="HASTA QUE ESTÉ SUAVE" y={CY} barra={k(t, G4.agu + 0.9, G4.sua + 0.2)} />
    </g>
  );
};

// ---------- s05 · se cuela al vaso (opcional) y se sirve ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const vaso = cae(t, G5.s - 0.2, 900);
  const vierte = io(k(t, G5.cue - 0.3, G5.cue + 0.1)) * (1 - io(k(t, G5.sir, G5.sir + 0.3)));
  const lleno = k(t, G5.cue, G5.sir + 0.1);
  const col = io(k(t, G5.cue - 0.4, G5.cue)) * (1 - io(k(t, G5.sir + 0.1, G5.sir + 0.45)));
  return (
    <g>
      <Cam cx={540} s={1.4 * (1 + 0.04 * io(k(t, G5.s, G5.e)))}>
        <Halo x={540} y={TOPE - 250} r={400} id="h5" color="#EBDDFF" />
        {vaso.vis && <Apoyado x={540} m={vaso}><VasoAlto x={540} alto={460} nivel={0.84 * outC(lleno)} color={JUGO_CLARO} pajita={t > G5.sir + 0.3} id="v5" /></Apoyado>}
        {col > 0 && <g transform={`translate(${lerp(-200, 540, col)} ${TOPE - 470})`}><Colador x={0} y={0} ancho={260} />{lleno > 0.3 && <ellipse cx={0} cy={6} rx={100} ry={14} fill={ZANAHORIA} opacity={0.8 * clamp(lleno * 2)} />}</g>}
        {vierte > 0 && <Jarra x={lerp(1250, 760, vierte)} y={TOPE - 720} giro={105 * vierte} nivel={1 - lleno} color={JUGO} ancho={150} alto={210} asa />}
        {vierte > 0.85 && lleno < 1 && <ChorroF x1={620} y1={TOPE - 680} x2={540} y2={TOPE - 470} u={lleno} color={JUGO} ancho={26} />}
        {lleno > 0 && lleno < 1 && Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={540 + (i % 3 - 1) * 30} cy={TOPE - 430 + ((t * 500 + i * 40) % 140)} rx={5} ry={9} fill={JUGO_CLARO} />)}
        <Listo t={t} at={G5.sir + 0.1} x={540} y={TOPE - 260} />
      </Cam>
      <Chip t={t} at={G5.cue} texto="COLADO (SI QUIERES)" y={CY} hasta={G5.sir - 0.05} />
      <Chip t={t} at={G5.sir} texto="¡LISTO!" y={CY} />
    </g>
  );
};

// ---------- s06 · en tu cuerpo: el ojo (vitamina A) y el cuerpo entero (defensas) ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const aCuerpo = io(k(t, G6.b - 0.15, G6.def));
  const foco = camara(t, [[G6.b - 0.2, { z: 1.25, fx: 540, fy: 640 }], [G6.def + 0.2, { z: 0.95, fx: 540, fy: 900 }], [G6.e + 0.3, { z: 1.0, fx: 540, fy: 880 }]]);
  const enc = io(k(t, G6.def - 0.1, G6.nor));
  return (
    <g>
      <g transform={`translate(0 ${-DY})`}>
        {aCuerpo < 1 && <Ojo t={t} u={io(k(t, G6.vis - 0.2, G6.ojo + 0.2))} at={G6.vit} color={ZANAHORIA} z={1 + 0.18 * k(t, G6.s, G6.b)} iris="#4E7A3A" o={1 - aCuerpo} />}
        {aCuerpo > 0 && <g opacity={aCuerpo}><Anatomia t={t} foco={foco} activo={{ digestivo: 0.5 * enc, corazon: 0.6 * enc, rinones: 0.5 * enc, higado: 0.5 * enc }} cor={{ at: G6.def, color: MANGO_PULPA }} dig={{ at: G6.def + 0.2, color: ZANAHORIA }} /></g>}
      </g>
      <Chip t={t} at={G6.vit} texto="VITAMINA A" y={CY} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.vis} texto="VISIÓN NORMAL" y={CY + 105} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.def} texto="DEFENSAS" y={CY} />
    </g>
  );
};

// ---------- s07 · cierre ----------
const S07: React.FC<{ t: number }> = ({ t }) => (
  <Cierre t={t} s={G7.s} e={G7.e} cta={{ at: G7.com, tipo: "compartir" }} preg={G7.preg}
    op1={{ at: G7.col, texto: "COLADO", fondo: "#FFE2B0" }} op2={{ at: G7.esp, texto: "ESPESO", fondo: "#FFC27A" }}
    plato={<VasoAlto x={540} y={TOPE - 56} alto={440} nivel={0.84} color={JUGO_CLARO} pajita hielo id="v7" />}
    lados={<>
      <Apoyado x={200} m={salto(t, G7.zan)} s={pop(t, G7.s + 0.2, 0.35)}><g transform={`translate(250 ${TOPE}) scale(0.36)`}><Zanahoria id="z7" /></g></Apoyado>
      <Apoyado x={880} m={salto(t, G7.esp)} s={pop(t, G7.s + 0.35, 0.35)}><g transform={`translate(880 ${TOPE})`}><Mango s={0.7} /></g></Apoyado>
    </>} />
);

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.zan, v: 0.6 }, { s: "pop", t: G1.man, v: 0.6 }, { s: "dings", t: G1.vit, v: 0.5 }, { s: "pop", t: G1.ojo, v: 0.6 },
  { s: "rallar", t: G2.pel, v: 0.5 }, { s: "rallar", t: G2.pel + 0.4, v: 0.4 }, { s: "pop", t: G2.dos, v: 0.6 }, ...Array.from({ length: CORTES }, (_, j) => ({ s: "corte" as Sfx, t: tCorte(j), v: 0.6 })), { s: "pop", t: G2.tro, v: 0.5 },
  { s: "corte", t: G3.sac + 0.05, v: 0.7 }, { s: "whoosh", t: G3.sac + 0.2, v: 0.4 }, { s: "pop", t: G3.pul, v: 0.6 }, ...[0, 1, 2, 3, 4].map((i) => ({ s: "tic" as Sfx, t: G3.pul + 0.4 + i * ((G3.fin - G3.pul) / 5), v: 0.5 })), { s: "pop", t: G3.mad, v: 0.5 },
  { s: "plato", t: G4.s + 0.2, v: 0.5 }, ...[0, 1, 2].map((i) => ({ s: "tic" as Sfx, t: G4.s + 0.3 + i * 0.15, v: 0.5 })), { s: "pop", t: G4.vas, v: 0.5 }, { s: "chorrito", t: G4.agu, v: 0.8 }, { s: "click", t: G4.agu + 0.8, v: 0.7 }, { s: "molinillo", t: G4.agu + 0.9, v: 0.9 },
  { s: "plato", t: G5.s + 0.2, v: 0.5 }, { s: "pop", t: G5.cue, v: 0.5 }, { s: "chorrito", t: G5.cue + 0.1, v: 0.8 }, { s: "ding", t: G5.sir + 0.1, v: 0.6 },
  { s: "pop", t: G6.vit, v: 0.6 }, { s: "pop", t: G6.vis, v: 0.5 }, { s: "toque", t: G6.ojo, v: 0.5 }, { s: "whoosh", t: G6.b - 0.1, v: 0.4 }, { s: "pop", t: G6.def, v: 0.6 },
  { s: "ding", t: G7.s + 0.15, v: 0.5 }, { s: "pop", t: G7.com, v: 0.5 }, { s: "whoosh", t: G7.com + 0.2, v: 0.4 }, { s: "pop", t: G7.col, v: 0.6 }, { s: "pop", t: G7.esp, v: 0.6 },
];
