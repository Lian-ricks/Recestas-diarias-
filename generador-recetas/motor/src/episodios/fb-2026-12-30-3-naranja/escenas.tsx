// Jugo de naranja con zanahoria · FORMATO B. «En tu cuerpo» con los primeros planos de ojo (vitamina A) y piel (vitamina C).
import React from "react";
import { Chip, Licuadora, LIC_FONDO, VasoAlto, Jarra, ChorroF, TablaF, Colador, Listo, F, TOPE, mezcla, C, FONT_SANS, V, esc, k, io, outC, lerp, pop, rnd, clamp, vaiven } from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Ojo, Piel } from "../../formato/partes";
import type { Sfx } from "../../Video";

const NARANJA = "#F59A2E", NARANJA_OSC = "#DB7F18", NARANJA_PULPA = "#FFC05A", ZANAHORIA = "#F07A22", ZANAHORIA_OSC = "#C95A12", HOJA = "#3E8A3A";
const JUGO = "#FFB43A", JUGO_MIX = "#FF9A2E", AGUA = "#BFE3F7";
const CY = 190;

export const COLORES: Record<string, string> = { s01: "#E07A2E", s02: "#2FA05A", s03: "#6A3FC9", s04: "#2E7BD6", s05: "#1F8A9A", s06: "#123058", s07: "#C9457A" };
export const CORTE_SECO: string[] = [];

const Naranja: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={84} ry={12} fill="#000" opacity={0.3} />
    <circle cx={0} cy={-88} r={90} fill={NARANJA} />
    {Array.from({ length: 14 }, (_, i) => <circle key={i} cx={-50 + (i % 5) * 25} cy={-130 + Math.floor(i / 5) * 34} r={2.5} fill={NARANJA_OSC} opacity={0.6} />)}
    <ellipse cx={-34} cy={-130} rx={26} ry={14} fill="#fff" opacity={0.3} />
    <path d="M0 -176 q10 -22 34 -20 q-12 16 -34 20Z" fill={HOJA} />
  </g>
);
const MediaNaranja: React.FC<{ r?: number }> = ({ r = 70 }) => (
  <g>
    <path d={`M${-r} 0 A${r} ${r} 0 0 0 ${r} 0 Z`} fill={NARANJA} />
    <ellipse cx={0} cy={0} rx={r} ry={r * 0.3} fill={NARANJA_OSC} />
    <ellipse cx={0} cy={0} rx={r * 0.9} ry={r * 0.25} fill={NARANJA_PULPA} />
    {Array.from({ length: 8 }, (_, i) => { const a = (i / 8) * Math.PI * 2; return <line key={i} x1={0} y1={0} x2={Math.cos(a) * r * 0.85} y2={Math.sin(a) * r * 0.22} stroke="#FFE0A0" strokeWidth={3} />; })}
  </g>
);
/** zanahoria tumbada (base en y=0); `pelada` 0..1 de derecha a izquierda; `limite` corta la parte ya troceada */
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
      {/* hojas */}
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
const Cuchillo: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(14)`}>
    <path d="M0 0 L-8 -150 L58 -150 L58 -40 Q40 -8 0 0 Z" fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={3} />
    <rect x={-12} y={-250} width={70} height={104} rx={14} fill="#3B2A20" />
  </g>
);

// ---------- momentos ----------
const G1 = { nar: W("s01a", "naranja"), vit: W("s01a", "vitamina"), dia: W("s01a", "día."), zan: W("s01b", "zanahoria"), ver: W("s01b", "verás.") };
const G2 = { s: esc("s02").s, exp: W("s02a", "exprime"), nar: W("s02a", "naranjas"), sem: W("s02a", "semillas."), e: esc("s02").e };
const G3 = { s: esc("s03").s, pel: W("s03a", "pela"), zan: W("s03a", "zanahoria"), cor: W("s03a", "córtala"), tro: W("s03a", "trocitos."), fin: V("s03a").e, e: esc("s03").e };
const G4 = { s: esc("s04").s, lic: W("s04a", "licúa"), jug: W("s04a", "jugo"), agu: W("s04a", "agua."), fin: V("s04a").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, sir: W("s05a", "sírvelo"), hie: W("s05a", "hielo."), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, a: W("s06a", "A"), vis: W("s06a", "visión"), ojo: W("s06a", "ojos."), b: V("s06b").s, c: W("s06b", "C"), col: W("s06b", "colágeno"), pie: W("s06b", "piel."), e: esc("s06").e };
const G7 = { s: esc("s07").s, man: W("s07a", "mándaselo"), zan: W("s07a", "zanahoria."), preg: V("s07b").s, col: W("s07b", "colado"), pul: W("s07b", "pulpa?") };

// ---------- s01 · gancho: una naranja llena casi toda la barra de vitamina C; entra la zanahoria ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const barra = 0.95 * outC(k(t, G1.vit, G1.dia + 0.2));
  const z = io(k(t, V("s01b").s - 0.2, V("s01b").s + 0.4));
  return (
    <g>
      <Cam cx={lerp(540, 600, z)} s={lerp(1.9, 1.5, z) * (1 + 0.015 * Math.sin(t * 0.9))}>
        <Halo x={540} y={TOPE - 160} r={380} id="h1" color="#FFE6C8" />
        <Apoyado x={540} m={salto(t, G1.nar)}><Naranja x={540} s={1.15} /></Apoyado>
        <Apoyado x={820} m={salto(t, G1.zan)} s={pop(t, G1.zan - 0.15, 0.35)}><g transform={`translate(820 ${TOPE}) scale(0.62)`}><ellipse cx={0} cy={6} rx={200} ry={14} fill="#000" opacity={0.3} /><Zanahoria id="z1" /></g></Apoyado>
        <Destellos t={t} at={G1.dia} x={540} y={TOPE - 110} r={200} n={8} color="#FFE7A0" seed={3} />
      </Cam>
      <Chip t={t} at={G1.vit} texto="VITAMINA C DEL DÍA" y={CY} barra={barra} hasta={V("s01b").s - 0.05} />
    </g>
  );
};

// ---------- s02 · se exprimen dos naranjas en el exprimidor; el colador se queda con las semillas ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const jar = cae(t, G2.s - 0.2, 900);
  const n1 = k(t, G2.exp, G2.nar + 0.3), n2 = k(t, G2.nar + 0.3, G2.sem);
  const actual = n2 > 0 ? n2 : n1;
  const baja = Math.min(1, actual * 4) * (1 - clamp((actual - 0.85) * 7));
  const gira = actual * 720;
  const nivel = 0.32 * outC(n1) + 0.32 * outC(n2);
  const sem = k(t, G2.sem - 0.2, G2.sem + 0.3);
  return (
    <g>
      <Cam cx={540} s={1.5 * (1 + 0.04 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 200} r={420} id="h2" color="#D8FFD0" />
        {jar.vis && (
          <Apoyado x={540} m={jar}>
            <g transform={`translate(540 ${TOPE})`}>
              <defs><clipPath id="j2"><path d="M-110 -330 L110 -330 L96 0 L-96 0 Z" /></clipPath></defs>
              <ellipse cx={0} cy={6} rx={120} ry={13} fill="#000" opacity={0.3} />
              <g clipPath="url(#j2)"><rect x={-140} y={-330 * nivel} width={280} height={340} fill={JUGO} /></g>
              <path d="M-110 -330 L110 -330 L96 0 L-96 0 Z" fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={6} />
              <path d="M110 -290 q60 0 56 90 q-4 80 -64 90" stroke={F.vidrioBorde} strokeWidth={16} fill="none" opacity={0.7} />
              {/* exprimidor encima */}
              <ellipse cx={0} cy={-336} rx={140} ry={20} fill="#EEF2F6" stroke="#B8C2CC" strokeWidth={4} />
              <path d="M-50 -340 Q0 -460 50 -340 Z" fill="#F4F7FA" stroke="#B8C2CC" strokeWidth={4} />
              {[-30, -10, 10, 30].map((x) => <path key={x} d={`M${x} -345 L${x * 0.2} -440`} stroke="#C9D2DC" strokeWidth={3} />)}
              {sem > 0 && [-40, 50, 70].map((x, i) => <ellipse key={i} cx={x} cy={-344} rx={8} ry={5} fill="#F2E6C0" opacity={sem} />)}
              {/* media naranja que baja y gira sobre el cono */}
              {actual > 0 && actual < 1 && (
                <g transform={`translate(0 ${-460 - 260 * (1 - baja)}) rotate(${Math.sin(gira * Math.PI / 180) * 12}) scale(1 -1)`}><MediaNaranja r={80} /></g>
              )}
            </g>
          </Apoyado>
        )}
        {/* mitades ya exprimidas al lado */}
        {[n1 >= 1, n2 >= 1].map((v, i) => v && <g key={i} transform={`translate(${780 + i * 120} ${TOPE - 10}) scale(0.6)`}><MediaNaranja r={80} /></g>)}
        {actual > 0.2 && actual < 0.9 && Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={540 + (i - 2.5) * 16} cy={TOPE - 330 + ((t * 600 + i * 40) % 120)} rx={5} ry={9} fill={JUGO} />)}
      </Cam>
      <Chip t={t} at={G2.nar} texto="2 NARANJAS" y={CY} hasta={G2.sem - 0.05} />
      <Chip t={t} at={G2.sem} texto="SIN SEMILLAS" y={CY} />
    </g>
  );
};

// ---------- s03 · la zanahoria se pela y se corta en trocitos ----------
const CORTES = 6;
const xCorte = (j: number) => 150 - j * 52;
const S03: React.FC<{ t: number }> = ({ t }) => {
  const pel = k(t, G3.pel, G3.cor - 0.1);
  const DT = (G3.fin - 0.05 - (G3.cor + 0.1)) / (CORTES - 1), tC = (j: number) => G3.cor + 0.1 + j * DT;
  const hechos = Array.from({ length: CORTES }, (_, j) => t >= tC(j)).filter(Boolean).length;
  const sig = Math.min(hechos, CORTES - 1), tc = tC(sig);
  const baja = hechos >= CORTES ? 0 : Math.max(0, 1 - Math.abs(t - tc) / (DT * 0.45));
  const ent = io(k(t, G3.cor - 0.4, G3.cor)), sale = io(k(t, tC(CORTES - 1) + 0.15, tC(CORTES - 1) + 0.5));
  const px = lerp(LZ / 2, -LZ / 2 + 30, pel);
  const R = rnd(71);
  return (
    <g>
      <Cam cx={540} s={1.8 * (1 + 0.04 * io(k(t, G3.s, G3.e)))}>
        <Halo x={540} y={TOPE - 120} r={420} id="h3" color="#E6D6FF" />
        <TablaF x={540} ancho={540}>
          <g transform="translate(20 -40) scale(1.1)">
            <Zanahoria pelada={pel} limite={hechos > 0 ? xCorte(hechos - 1) : 999} id="z3" />
            {pel > 0 && pel < 1 && <g transform={`translate(${px} -110)`}><rect x={-8} y={-90} width={16} height={70} rx={6} fill="#E0E4EA" stroke={F.aceroOsc} strokeWidth={2} /><rect x={-26} y={-24} width={52} height={22} rx={6} fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={2} /></g>}
            {Array.from({ length: 7 }, (_, i) => {
              const a = G3.pel + (i / 7) * (G3.cor - 0.1 - G3.pel), u = k(t, a, a + 0.6);
              if (u <= 0 || u >= 1) return null;
              return <path key={i} d="M0 0 q20 -10 34 6 q10 14 -4 22" stroke={ZANAHORIA} strokeWidth={9} fill="none" strokeLinecap="round" transform={`translate(${lerp(LZ / 2, -LZ / 2, i / 7) + 30 * u} ${-90 + 140 * u * u}) rotate(${R() * 60 + u * 200})`} opacity={1 - u * 0.5} />;
            })}
            {Array.from({ length: CORTES }, (_, j) => {
              const u = outC(k(t, tC(j), tC(j) + 0.3));
              if (u <= 0) return null;
              return <Trocito key={j} x={(xCorte(j) + (j ? xCorte(j - 1) : LZ / 2)) / 2 + 14 * u} y={lerp(-40, 8, u)} rot={(1 - u) * 80} s={1.2 - j * 0.05} />;
            })}
            {ent > 0 && sale < 1 && <Cuchillo x={(hechos >= CORTES ? xCorte(CORTES - 1) : xCorte(sig)) + sale * 300} y={lerp(-230, -50 + (sig * 4), baja) - (1 - ent) * 600 - sale * 300} />}
          </g>
        </TablaF>
      </Cam>
      <Chip t={t} at={G3.zan} texto="1 ZANAHORIA" y={CY} hasta={G3.tro - 0.05} />
      <Chip t={t} at={G3.tro} texto="EN TROCITOS" y={CY} />
    </g>
  );
};

// ---------- s04 · licuadora: zanahoria, el jugo y medio vaso de agua ----------
const NIVEL = (t: number) => 0.38 * outC(k(t, G4.jug, G4.jug + 0.9)) + 0.16 * outC(k(t, G4.agu, G4.agu + 0.7));
const MIX = (t: number) => io(k(t, G4.agu + 0.4, G4.agu + 1.0));
const S04: React.FC<{ t: number }> = ({ t }) => {
  const lic = cae(t, G4.s - 0.25, 1100);
  const jarra = io(k(t, G4.jug - 0.35, G4.jug)) * (1 - io(k(t, G4.agu - 0.3, G4.agu)));
  const vaso = io(k(t, G4.agu - 0.3, G4.agu)) * (1 - io(k(t, G4.agu + 0.7, G4.agu + 0.95)));
  const tapa = io(k(t, G4.agu + 0.5, G4.agu + 0.75));
  const licua = k(t, G4.agu + 0.75, G4.agu + 0.85) * (1 - k(t, G4.e - 0.2, G4.e));
  const mix = MIX(t), nivel = NIVEL(t);
  return (
    <g>
      <Cam cx={600} s={1.18 + 0.015 * licua * vaiven(t, 9)}>
        <Halo x={580} y={TOPE - 330} r={430} id="h4" color="#D6E4FF" />
        {lic.vis && (
          <Apoyado x={580} m={lic}>
            <Licuadora t={t} x={580} nivel={nivel} color={mezcla(JUGO, JUGO_MIX, mix)} licua={licua} tapa={tapa} id="l4">
              {mix < 1 && <g opacity={1 - mix}>{Array.from({ length: 6 }, (_, i) => {
                const a = G4.s - 0.05 + i * 0.06, u = io(k(t, a, a + 0.35));
                return u > 0 ? <Trocito key={i} x={-60 + i * 24} y={lerp(-1100, LIC_FONDO - 30 - (i % 2) * 34, u) - nivel * 8 * Math.sin(t * 3 + i)} rot={i * 50} s={1.4} /> : null;
              })}</g>}
            </Licuadora>
          </Apoyado>
        )}
        {jarra > 0 && <Jarra x={lerp(1300, 860, jarra)} y={400} giro={105 * jarra} nivel={1 - k(t, G4.jug, G4.jug + 0.9)} color={JUGO} ancho={150} alto={200} asa />}
        {jarra > 0.85 && <ChorroF x1={690} y1={450} x2={600} y2={TOPE - 200} u={k(t, G4.jug, G4.jug + 0.9)} color={JUGO} ancho={26} />}
        {vaso > 0 && <Jarra x={lerp(1300, 860, vaso)} y={420} giro={105 * vaso} nivel={1 - k(t, G4.agu, G4.agu + 0.7)} color={AGUA} ancho={110} alto={150} />}
        {vaso > 0.85 && <ChorroF x1={690} y1={460} x2={600} y2={TOPE - 220} u={k(t, G4.agu, G4.agu + 0.7)} color={AGUA} ancho={20} />}
        <Destellos t={t} at={G4.e - 0.3} x={580} y={TOPE - 380} r={200} n={8} seed={14} />
      </Cam>
      <Chip t={t} at={G4.jug} texto="EL JUGO" y={CY} hasta={G4.agu - 0.05} />
      <Chip t={t} at={G4.agu} texto="½ VASO DE AGUA" y={CY} />
    </g>
  );
};

// ---------- s05 · se sirve con hielo ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const vaso = cae(t, G5.s - 0.2, 900);
  const nivel = 0.84 * outC(k(t, G5.s + 0.15, G5.hie + 0.1));
  const A = 460, w = A * 0.53, top = -A * 0.95 * nivel;
  return (
    <g>
      <Cam cx={540} s={1.45 * (1 + 0.04 * io(k(t, G5.s, G5.e)))}>
        <Halo x={540} y={TOPE - 250} r={400} id="h5" color="#D6F4FF" />
        {vaso.vis && (
          <Apoyado x={540} m={vaso}>
            <VasoAlto x={540} alto={A} nivel={nivel} color={JUGO_MIX} id="v5" />
            <defs><clipPath id="d5"><path transform={`translate(540 ${TOPE})`} d={`M${-w / 2} ${-A} L${w / 2} ${-A} L${w * 0.43} 0 L${-w * 0.43} 0 Z`} /></clipPath></defs>
            <g clipPath="url(#d5)">
              {[0, 1, 2].map((i) => {
                const u = outC(k(t, G5.hie + i * 0.12, G5.hie + i * 0.12 + 0.4));
                if (u <= 0) return null;
                const y = lerp(TOPE - A - 500, TOPE + top + [16, 34, 60][i], u) + (u >= 1 ? 4 * Math.sin(t * 2 + i) : 0);
                return <rect key={i} x={540 + [-40, 34, -4][i] - 34} y={y - 30} width={68} height={62} rx={12} fill="#fff" opacity={0.6} transform={`rotate(${i * 17} ${540 + [-40, 34, -4][i]} ${y})`} />;
              })}
            </g>
          </Apoyado>
        )}
        <ChorroF x1={720} y1={TOPE - 1000} x2={540} y2={TOPE - 60} u={k(t, G5.s + 0.05, G5.hie + 0.15)} color={JUGO_MIX} ancho={30} />
        <Listo t={t} at={G5.fin - 0.05} x={540} y={TOPE - 260} />
      </Cam>
      <Chip t={t} at={G5.sir} texto="ENSEGUIDA" y={CY} hasta={G5.hie - 0.05} />
      <Chip t={t} at={G5.hie} texto="CON HIELO" y={CY} />
    </g>
  );
};

// ---------- s06 · en tu cuerpo: ojos (vitamina A) y piel (vitamina C) ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const aPiel = io(k(t, G6.b - 0.2, G6.b + 0.2));
  return (
    <g>
      <g transform={`translate(0 ${-DY})`}>
        {aPiel < 1 && <Ojo t={t} u={io(k(t, G6.vis - 0.2, G6.ojo))} at={G6.a} color={ZANAHORIA} z={1 + 0.18 * k(t, G6.s, G6.b)} iris="#6A4A2A" />}
        {aPiel > 0 && <Piel t={t} u={io(k(t, G6.col - 0.2, G6.pie + 0.3))} at={G6.c} color={NARANJA_PULPA} z={1 + 0.15 * k(t, G6.b, G6.e)} o={aPiel} />}
      </g>
      <Chip t={t} at={G6.a} texto="VITAMINA A" y={CY} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.vis} texto="VISIÓN NORMAL" y={CY + 105} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.c} texto="VITAMINA C" y={CY} />
      <Chip t={t} at={G6.col} texto="COLÁGENO" y={CY + 105} hasta={G6.pie - 0.05} />
      <Chip t={t} at={G6.pie} texto="PIEL" y={CY + 105} />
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
  const boton = pop(t, G7.man, 0.35) * (1 - k(t, G7.preg - 0.2, G7.preg));
  const vuela = k(t, G7.man + 0.2, G7.man + 1.2);
  return (
    <g>
      <Cam cx={540} s={1.12 * (1 + 0.03 * k(t, G7.s, esc("s07").e))}>
        <path d={`M440 0 L640 0 L${540 + 260} ${TOPE - 20} L${540 - 260} ${TOPE - 20} Z`} fill="#FFFFFF" opacity={0.12} />
        <Halo x={540} y={TOPE - 260} r={420} id="h7" color="#FFE0EE" />
        <g transform={`translate(0 ${(1 - sube) * 60})`} opacity={sube}>
          <ellipse cx={540} cy={TOPE + 4} rx={230} ry={26} fill="#000" opacity={0.3} />
          <rect x={330} y={TOPE - 56} width={420} height={56} rx={14} fill={F.madTop} />
          <rect x={330} y={TOPE - 56} width={420} height={12} rx={6} fill={F.madLuz} />
          <rect x={330} y={TOPE - 14} width={420} height={10} fill={C.verde} opacity={0.9} />
          <VasoAlto x={540} y={TOPE - 56} alto={440} nivel={0.84} color={JUGO_MIX} pajita hielo id="v7" />
        </g>
        <Apoyado x={210} m={salto(t, G7.zan)} s={pop(t, G7.zan - 0.1, 0.35)}><g transform={`translate(210 ${TOPE}) scale(0.5)`}><Zanahoria id="z7" /></g></Apoyado>
        <Apoyado x={880} m={salto(t, G7.pul)} s={pop(t, G7.pul, 0.35)}><Naranja x={880} s={0.75} /></Apoyado>
      </Cam>
      {boton > 0.01 && (
        <g transform={`translate(540 ${CY - 20}) scale(${boton})`} opacity={clamp(boton)}>
          <circle r={88} fill="rgba(20,20,22,.82)" stroke={C.verde} strokeWidth={6} />
          <g transform={`translate(${vuela > 0 && vuela < 1 ? 260 * vuela : 0} ${vuela > 0 && vuela < 1 ? -120 * Math.sin(Math.PI * vuela) : 0}) scale(1.4)`}><path d="M-34 6 L36 -26 L10 34 L2 12 Z M2 12 L36 -26" fill="#fff" stroke="#fff" strokeWidth={4} strokeLinejoin="round" /></g>
          <text y={135} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={44} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" letterSpacing={1}>COMPÁRTELO</text>
        </g>
      )}
      <Pildora t={t} at={G7.col} x={290} y={CY + 10} texto="COLADO" fondo="#FFE2B0" />
      <Pildora t={t} at={G7.pul} x={790} y={CY + 10} texto="CON PULPA" fondo="#FFC27A" />
      {t >= G7.col && <text x={540} y={CY + 32} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={60} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" opacity={pop(t, G7.col + 0.15, 0.3)}>o</text>}
    </g>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.nar, v: 0.6 }, { s: "pop", t: G1.vit, v: 0.5 }, { s: "logro", t: G1.dia, v: 0.4 }, { s: "pop", t: G1.zan, v: 0.6 },
  { s: "plato", t: G2.s + 0.22, v: 0.5 }, { s: "remover", t: G2.exp, v: 0.5 }, { s: "chorrito", t: G2.exp + 0.2, v: 0.5 }, { s: "remover", t: G2.nar + 0.4, v: 0.5 }, { s: "pop", t: G2.nar, v: 0.6 }, { s: "pop", t: G2.sem, v: 0.5 },
  { s: "rallar", t: G3.pel, v: 0.5 }, { s: "rallar", t: G3.pel + 0.4, v: 0.4 }, { s: "pop", t: G3.zan, v: 0.6 }, ...Array.from({ length: CORTES }, (_, j) => ({ s: "corte" as Sfx, t: G3.cor + 0.1 + j * ((G3.fin - 0.05 - (G3.cor + 0.1)) / (CORTES - 1)), v: 0.6 })), { s: "pop", t: G3.tro, v: 0.5 },
  { s: "plato", t: G4.s + 0.2, v: 0.5 }, { s: "chorrito", t: G4.jug, v: 0.8 }, { s: "pop", t: G4.jug, v: 0.5 }, { s: "chorrito", t: G4.agu, v: 0.6 }, { s: "click", t: G4.agu + 0.7, v: 0.7 }, { s: "molinillo", t: G4.agu + 0.8, v: 0.9 },
  { s: "plato", t: G5.s + 0.2, v: 0.5 }, { s: "chorrito", t: G5.s + 0.1, v: 0.8 }, { s: "toque", t: G5.hie + 0.3, v: 0.7 }, { s: "ding", t: G5.fin - 0.05, v: 0.6 },
  { s: "pop", t: G6.a, v: 0.6 }, { s: "pop", t: G6.vis, v: 0.5 }, { s: "whoosh", t: G6.b - 0.2, v: 0.4 }, { s: "pop", t: G6.c, v: 0.6 }, { s: "pop", t: G6.col, v: 0.5 }, { s: "toque", t: G6.pie, v: 0.6 },
  { s: "pop", t: G7.man, v: 0.5 }, { s: "whoosh", t: G7.man + 0.2, v: 0.4 }, { s: "pop", t: G7.col, v: 0.6 }, { s: "pop", t: G7.pul, v: 0.6 },
];
