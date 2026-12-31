// Jugo de piña con pepino · FORMATO B. Remedio para la PIEL: «en tu cuerpo» con el primer plano de piel (vitamina C → colágeno; agua → hidratada).
import React from "react";
import { Chip, Licuadora, LIC_FONDO, VasoAlto, Jarra, ChorroF, TablaF, Listo, F, TOPE, mezcla, V, esc, k, io, outC, lerp, pop, rnd, clamp, vaiven } from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Piel } from "../../formato/partes";
import { Cierre } from "../../formato/cierre";
import type { Sfx } from "../../Video";

const PINA = "#E9B43A", PINA_OSC = "#B9832A", PINA_PULPA = "#FFE27A", HOJA = "#3E8A3A", HOJA_LUZ = "#5FB04E";
const PEPINO = "#2F6B2A", PEPINO_LUZ = "#4E8E3A", PEPINO_PULPA = "#D8EFA6", PEPINO_SEM = "#B9D98A";
const AGUA = "#BFE3F7", JUGO = "#E8E27A", JUGO_MIX = "#D6E06A", LIMON = "#9CCB3B", LIMON_PULPA = "#E6F2A0";
const CY = 190;

export const COLORES: Record<string, string> = { s01: "#E07A2E", s02: "#C9457A", s03: "#2FA05A", s04: "#2E7BD6", s05: "#1F8A9A", s06: "#123058", s07: "#6A3FC9" };
export const CORTE_SECO: string[] = [];

// ---------- piezas de perfil ----------
const Pina: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={92} ry={12} fill="#000" opacity={0.3} />
    {[-40, -20, 0, 20, 40].map((a, i) => <path key={i} transform={`rotate(${a} 0 -225)`} d={`M-16 -225 Q-14 ${-300 - (2 - Math.abs(i - 2)) * 25} 0 ${-330 - (2 - Math.abs(i - 2)) * 35} Q14 ${-300 - (2 - Math.abs(i - 2)) * 25} 16 -225Z`} fill={i % 2 ? HOJA_LUZ : HOJA} />)}
    <defs><clipPath id={`pina${x}`}><ellipse cx={0} cy={-118} rx={96} ry={122} /></clipPath></defs>
    <ellipse cx={0} cy={-118} rx={96} ry={122} fill={PINA} />
    <g opacity={0.55} stroke={PINA_OSC} strokeWidth={5} fill="none" clipPath={`url(#pina${x})`}>
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => <path key={"a" + i} d={`M${-96 + i * 40} -10 L${30 + i * 40} -226`} />)}
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => <path key={"b" + i} d={`M${96 + i * 40} -10 L${-30 + i * 40} -226`} />)}
    </g>
    <ellipse cx={-36} cy={-170} rx={22} ry={40} fill="#fff" opacity={0.2} />
  </g>
);
/** fruta alargada tumbada sobre la tabla (base y=0): `pelada` 0..1 de derecha a izquierda, `limite` = x hasta donde ya está troceada */
const Tumbada: React.FC<{ L: number; alto: number; piel: string; pielLuz: string; pulpa: string; pelada?: number; limite?: number; id: string; corona?: boolean }> = ({ L, alto, piel, pielLuz, pulpa, pelada = 0, limite = 999, id, corona }) => {
  const forma = `M${-L / 2} ${-alto / 2} Q${-L / 2} ${-alto} ${-L / 2 + alto / 2} ${-alto} L${L / 2 - alto / 2} ${-alto} Q${L / 2} ${-alto} ${L / 2} ${-alto / 2} Q${L / 2} 0 ${L / 2 - alto / 2} 0 L${-L / 2 + alto / 2} 0 Q${-L / 2} 0 ${-L / 2} ${-alto / 2}Z`;
  const corte = lerp(L / 2 + 10, -L / 2 - 10, pelada);
  return (
    <g>
      <defs>
        <clipPath id={`${id}r`}><rect x={-600} y={-300} width={600 + limite} height={360} /></clipPath>
        <clipPath id={`${id}p`}><rect x={corte} y={-300} width={800} height={360} /></clipPath>
        <clipPath id={`${id}c`}><rect x={-600} y={-300} width={600 + corte} height={360} /></clipPath>
      </defs>
      {corona && [-24, 0, 24].map((a) => <path key={a} d={`M${-L / 2 + 10} ${-alto / 2} q-70 ${a - 20} -130 ${a * 2.2 - 30}`} stroke={HOJA} strokeWidth={16} fill="none" strokeLinecap="round" />)}
      <g clipPath={`url(#${id}r)`}>
        <g clipPath={`url(#${id}p)`}><path d={forma} fill={pulpa} /></g>
        <g clipPath={`url(#${id}c)`}>
          <path d={forma} fill={piel} />
          {Array.from({ length: Math.round(L / 40) }, (_, i) => <path key={i} d={`M${-L / 2 + 30 + i * 40} ${-alto + 8} l20 ${alto - 16}`} stroke={pielLuz} strokeWidth={5} opacity={0.6} />)}
        </g>
        <path d={`M${-L / 2 + alto / 2} ${-alto + 14} L${L / 2 - alto / 2} ${-alto + 14}`} stroke="#fff" strokeWidth={8} opacity={0.22} strokeLinecap="round" />
      </g>
    </g>
  );
};
const Cubo: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-20} y={-20} width={40} height={40} rx={7} fill={PINA_PULPA} />
    <rect x={-20} y={-20} width={40} height={12} rx={6} fill="#FFF0A8" />
  </g>
);
const Rodaja: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse rx={26} ry={26} fill={PEPINO_LUZ} />
    <ellipse rx={22} ry={22} fill={PEPINO_PULPA} />
    {[0, 1, 2, 3, 4, 5].map((i) => { const a = (i / 6) * Math.PI * 2; return <ellipse key={i} cx={Math.cos(a) * 9} cy={Math.sin(a) * 9} rx={3} ry={2} fill={PEPINO_SEM} />; })}
  </g>
);
const Cuchillo: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(14)`}>
    <path d="M0 0 L-8 -150 L58 -150 L58 -40 Q40 -8 0 0 Z" fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={3} />
    <rect x={-12} y={-250} width={70} height={104} rx={14} fill="#3B2A20" />
  </g>
);
const MedioLimon: React.FC<{ r?: number }> = ({ r = 60 }) => (
  <g>
    <path d={`M${-r} 0 A${r} ${r} 0 0 0 ${r} 0 Z`} fill={LIMON} />
    <ellipse cx={0} cy={0} rx={r} ry={r * 0.3} fill="#7FAE2A" />
    <ellipse cx={0} cy={0} rx={r * 0.88} ry={r * 0.24} fill={LIMON_PULPA} />
  </g>
);

// ---------- momentos ----------
const G1 = { pie: W("s01a", "piel"), col: W("s01a", "colágeno,"), vit: W("s01a", "vitamina"), pin: W("s01b", "piña"), pep: W("s01b", "pepino"), da: W("s01b", "da.") };
const G2 = { s: esc("s02").s, cor: W("s02a", "corta"), dos: W("s02a", "dos"), pin: W("s02a", "piña"), tro: W("s02a", "trozos."), fin: V("s02a").e, e: esc("s02").e };
const G3 = { s: esc("s03").s, pel: W("s03a", "pela"), pep: W("s03a", "pepino"), cor: W("s03a", "córtalo"), rod: W("s03a", "rodajas."), fin: V("s03a").e, e: esc("s03").e };
const G4 = { s: esc("s04").s, lic: W("s04a", "licúalo"), vas: W("s04a", "vaso"), agu: W("s04a", "agua"), fin: V("s04a").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, exp: W("s05a", "exprime"), lim: W("s05a", "limón"), sir: W("s05a", "sírvelo"), hie: W("s05a", "hielo."), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, vit: W("s06a", "vitamina"), col: W("s06a", "colágeno"), pie: W("s06a", "piel."), b: V("s06b").s, pep: W("s06b", "pepino"), agu: W("s06b", "agua,"), hid: W("s06b", "hidratada."), e: esc("s06").e };
const G7 = { s: esc("s07").s, com: W("s07a", "compártelo"), agu: W("s07a", "agua."), preg: V("s07b").s, con: W("s07b", "hielo"), sin: W("s07b", "hielo?", 1), e: esc("s07").e };

// ---------- s01 · gancho: la piña en el centro; entra el pepino ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const z = io(k(t, V("s01b").s - 0.2, V("s01b").s + 0.4));
  return (
    <g>
      <Cam cx={lerp(540, 600, z)} s={lerp(1.55, 1.3, z) * (1 + 0.015 * Math.sin(t * 0.9))}>
        <Halo x={540} y={TOPE - 200} r={400} id="h1" color="#FFE6C8" />
        <Apoyado x={540} m={salto(t, G1.pin)}><Pina x={540} s={1.1} /></Apoyado>
        <Apoyado x={850} m={salto(t, G1.pep)} s={pop(t, G1.pep - 0.15, 0.35)}>
          <g transform={`translate(850 ${TOPE}) scale(0.75)`}><ellipse cx={0} cy={6} rx={170} ry={12} fill="#000" opacity={0.3} /><Tumbada L={340} alto={90} piel={PEPINO} pielLuz={PEPINO_LUZ} pulpa={PEPINO_PULPA} id="p1" /></g>
        </Apoyado>
        <Destellos t={t} at={G1.da} x={600} y={TOPE - 200} r={240} n={8} color="#FFE7A0" seed={3} />
      </Cam>
      <Chip t={t} at={G1.col} texto="COLÁGENO" y={CY} hasta={G1.vit - 0.05} />
      <Chip t={t} at={G1.vit} texto="VITAMINA C" y={CY} hasta={V("s01b").s - 0.05} />
      <Chip t={t} at={G1.pin} texto="PIÑA" x={330} y={CY} />
      <Chip t={t} at={G1.pep} texto="PEPINO" x={750} y={CY} />
    </g>
  );
};

// ---------- corte genérico sobre la tabla ----------
const CORTES = 6;
function corte(t: number, ini: number, fin: number, L: number) {
  const DT = (fin - ini) / (CORTES - 1), tC = (j: number) => ini + j * DT;
  const hechos = Array.from({ length: CORTES }, (_, j) => t >= tC(j)).filter(Boolean).length;
  const sig = Math.min(hechos, CORTES - 1), tc = tC(sig);
  const baja = hechos >= CORTES ? 0 : Math.max(0, 1 - Math.abs(t - tc) / (DT * 0.45));
  const ent = io(k(t, ini - 0.4, ini)), sale = io(k(t, tC(CORTES - 1) + 0.15, tC(CORTES - 1) + 0.5));
  const xC = (j: number) => L / 2 - 50 - j * ((L - 80) / CORTES);
  return { tC, hechos, sig, baja, ent, sale, xC };
}

// ---------- s02 · la piña (ya pelada) se corta en trozos ----------
const LP = 460;
const S02: React.FC<{ t: number }> = ({ t }) => {
  const c = corte(t, G2.cor + 0.15, G2.fin - 0.05, LP);
  const tab = cae(t, G2.s - 0.25, 900);
  return (
    <g>
      <Cam cx={540} s={1.7 * (1 + 0.04 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 140} r={420} id="h2" color="#FFE0EE" />
        {tab.vis && (
          <Apoyado x={540} m={tab}>
            <TablaF x={540} ancho={580}>
              <g transform="translate(30 -40)">
                <Tumbada L={LP} alto={170} piel={PINA_PULPA} pielLuz="#F4D25A" pulpa={PINA_PULPA} limite={c.hechos > 0 ? c.xC(c.hechos - 1) : 999} id="t2" />
                {Array.from({ length: CORTES }, (_, j) => {
                  const u = outC(k(t, c.tC(j), c.tC(j) + 0.3));
                  if (u <= 0) return null;
                  const x0 = (c.xC(j) + (j ? c.xC(j - 1) : LP / 2)) / 2;
                  return <g key={j}>{[0, 1, 2].map((q) => <Cubo key={q} x={x0 + 18 * u + (q - 1) * 6} y={lerp(-60, -22 - q * 44, u)} rot={(1 - u) * 60 + q * 12} s={1.15} />)}</g>;
                })}
                {c.ent > 0 && c.sale < 1 && <Cuchillo x={(c.hechos >= CORTES ? c.xC(CORTES - 1) : c.xC(c.sig)) + c.sale * 300} y={lerp(-270, -80, c.baja) - (1 - c.ent) * 600 - c.sale * 300} />}
              </g>
            </TablaF>
          </Apoyado>
        )}
      </Cam>
      <Chip t={t} at={G2.dos} texto="2 TAZAS DE PIÑA" y={CY} hasta={G2.tro - 0.05} />
      <Chip t={t} at={G2.tro} texto="EN TROZOS" y={CY} />
    </g>
  );
};

// ---------- s03 · el pepino se pela y se corta en rodajas ----------
const LQ = 420;
const S03: React.FC<{ t: number }> = ({ t }) => {
  const pel = k(t, G3.pel, G3.cor - 0.1);
  const c = corte(t, G3.cor + 0.1, G3.fin - 0.05, LQ);
  const px = lerp(LQ / 2, -LQ / 2 + 30, pel);
  const R = rnd(71);
  return (
    <g>
      <Cam cx={540} s={1.8 * (1 + 0.04 * io(k(t, G3.s, G3.e)))}>
        <Halo x={540} y={TOPE - 120} r={420} id="h3" color="#D8FFD0" />
        <TablaF x={540} ancho={560}>
          <g transform="translate(20 -40)">
            <Tumbada L={LQ} alto={100} piel={PEPINO} pielLuz={PEPINO_LUZ} pulpa={PEPINO_PULPA} pelada={pel} limite={c.hechos > 0 ? c.xC(c.hechos - 1) : 999} id="t3" />
            {pel > 0 && pel < 1 && <g transform={`translate(${px} -110)`}><rect x={-8} y={-90} width={16} height={70} rx={6} fill="#E0E4EA" stroke={F.aceroOsc} strokeWidth={2} /><rect x={-26} y={-24} width={52} height={22} rx={6} fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={2} /></g>}
            {Array.from({ length: 7 }, (_, i) => {
              const a = G3.pel + (i / 7) * (G3.cor - 0.1 - G3.pel), u = k(t, a, a + 0.6);
              if (u <= 0 || u >= 1) return null;
              return <path key={i} d="M0 0 q20 -10 34 6 q10 14 -4 22" stroke={PEPINO} strokeWidth={9} fill="none" strokeLinecap="round" transform={`translate(${lerp(LQ / 2, -LQ / 2, i / 7) + 30 * u} ${-100 + 150 * u * u}) rotate(${R() * 60 + u * 200})`} opacity={1 - u * 0.5} />;
            })}
            {Array.from({ length: CORTES }, (_, j) => {
              const u = outC(k(t, c.tC(j), c.tC(j) + 0.3));
              if (u <= 0) return null;
              return <Rodaja key={j} x={(c.xC(j) + (j ? c.xC(j - 1) : LQ / 2)) / 2 + 20 * u} y={lerp(-50, -26, u)} rot={(1 - u) * 80} s={1.4} />;
            })}
            {c.ent > 0 && c.sale < 1 && <Cuchillo x={(c.hechos >= CORTES ? c.xC(CORTES - 1) : c.xC(c.sig)) + c.sale * 300} y={lerp(-240, -70, c.baja) - (1 - c.ent) * 600 - c.sale * 300} />}
          </g>
        </TablaF>
      </Cam>
      <Chip t={t} at={G3.pel} texto="½ PEPINO PELADO" y={CY} hasta={G3.rod - 0.05} />
      <Chip t={t} at={G3.rod} texto="EN RODAJAS" y={CY} />
    </g>
  );
};

// ---------- s04 · todo a la licuadora con un vaso de agua fría ----------
const NIVEL = (t: number) => 0.56 * outC(k(t, G4.agu - 0.1, G4.agu + 0.8));
const MIX = (t: number) => io(k(t, G4.agu + 0.6, G4.fin + 0.3));
const S04: React.FC<{ t: number }> = ({ t }) => {
  const lic = cae(t, G4.s - 0.25, 1100);
  const vaso = io(k(t, G4.vas - 0.35, G4.agu - 0.05)) * (1 - io(k(t, G4.agu + 0.8, G4.agu + 1.05)));
  const tapa = io(k(t, G4.agu + 0.6, G4.agu + 0.85));
  const licua = k(t, G4.agu + 0.85, G4.agu + 0.95) * (1 - k(t, G4.e - 0.2, G4.e));
  const mix = MIX(t);
  return (
    <g>
      <Cam cx={600} s={1.18 + 0.015 * licua * vaiven(t, 9)}>
        <Halo x={580} y={TOPE - 330} r={430} id="h4" color="#D6E4FF" />
        {lic.vis && (
          <Apoyado x={580} m={lic}>
            <Licuadora t={t} x={580} nivel={NIVEL(t)} color={mezcla(AGUA, JUGO_MIX, mix)} licua={licua} tapa={tapa} id="l4">
              {mix < 1 && <g opacity={1 - mix}>{Array.from({ length: 12 }, (_, i) => {
                const a = G4.s - 0.05 + i * 0.05, u = io(k(t, a, a + 0.35));
                if (u <= 0) return null;
                const x = -70 + (i % 6) * 28, y = lerp(-1100, LIC_FONDO - 26 - Math.floor(i / 6) * 40, u) - 6 * Math.sin(t * 3 + i) * k(t, G4.agu, G4.agu + 0.5);
                return i % 3 === 2 ? <Rodaja key={i} x={x} y={y} rot={i * 40} s={1.2} /> : <Cubo key={i} x={x} y={y} rot={i * 33} s={1.2} />;
              })}</g>}
            </Licuadora>
          </Apoyado>
        )}
        {vaso > 0 && <Jarra x={lerp(1300, 860, vaso)} y={420} giro={105 * vaso} nivel={1 - k(t, G4.agu, G4.agu + 0.8)} color={AGUA} ancho={130} alto={180} />}
        {vaso > 0.85 && <ChorroF x1={690} y1={460} x2={600} y2={TOPE - 220} u={k(t, G4.agu - 0.05, G4.agu + 0.8)} color={AGUA} ancho={24} />}
        <Destellos t={t} at={G4.e - 0.3} x={580} y={TOPE - 380} r={200} n={8} seed={14} />
      </Cam>
      <Chip t={t} at={G4.vas} texto="1 VASO DE AGUA FRÍA" y={CY} hasta={G4.agu + 0.85} />
      <Chip t={t} at={G4.agu + 0.9} texto="LICÚA" y={CY} barra={k(t, G4.agu + 0.9, G4.e - 0.2)} />
    </g>
  );
};

// ---------- s05 · se sirve, medio limón exprimido y hielo ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const vaso = cae(t, G5.s - 0.2, 900);
  const nivel = 0.8 * outC(k(t, G5.s + 0.1, G5.lim)) + 0.04 * outC(k(t, G5.lim, G5.sir));
  const lim = io(k(t, G5.exp - 0.3, G5.lim)) * (1 - io(k(t, G5.sir, G5.sir + 0.35)));
  const apr = k(t, G5.lim - 0.1, G5.sir);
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
        <ChorroF x1={720} y1={TOPE - 1000} x2={540} y2={TOPE - 60} u={k(t, G5.s + 0.05, G5.lim - 0.1)} color={JUGO_MIX} ancho={30} />
        {lim > 0 && <g transform={`translate(${lerp(1150, 560, lim)} ${TOPE - 600}) scale(${1 - 0.25 * Math.sin(Math.PI * clamp(apr * 2) ) * (apr < 1 ? 1 : 0)} 1) rotate(180)`}><MedioLimon r={66} /></g>}
        {apr > 0 && apr < 1 && Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={540 + (i % 3 - 1) * 14} cy={TOPE - 560 + ((t * 700 + i * 60) % 200)} rx={5} ry={9} fill={LIMON_PULPA} />)}
        <Listo t={t} at={G5.fin - 0.05} x={540} y={TOPE - 260} />
      </Cam>
      <Chip t={t} at={G5.lim} texto="½ LIMÓN" y={CY} hasta={G5.hie - 0.05} />
      <Chip t={t} at={G5.hie} texto="CON HIELO" y={CY} />
    </g>
  );
};

// ---------- s06 · en tu cuerpo: piel (vitamina C → colágeno) y piel hidratada (agua del pepino) ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const dos = t >= G6.b;
  const u = dos ? 0.55 + 0.45 * io(k(t, G6.agu - 0.2, G6.hid + 0.3)) : io(k(t, G6.col - 0.2, G6.pie + 0.3));
  return (
    <g>
      <g transform={`translate(0 ${-DY})`}>
        <Piel t={t} u={u} at={dos ? G6.pep : G6.vit} color={dos ? AGUA : PINA_PULPA} z={dos ? 1.08 + 0.12 * k(t, G6.b, G6.e) : 1 + 0.08 * k(t, G6.s, G6.b)} />
      </g>
      <Chip t={t} at={G6.vit} texto="VITAMINA C" y={CY} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.col} texto="COLÁGENO" y={CY + 105} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.agu} texto="AGUA DEL PEPINO" y={CY} />
      <Chip t={t} at={G6.hid} texto="PIEL HIDRATADA" y={CY + 105} />
    </g>
  );
};

// ---------- s07 · cierre ----------
const S07: React.FC<{ t: number }> = ({ t }) => (
  <Cierre t={t} s={G7.s} e={G7.e} cta={{ at: G7.com, tipo: "compartir" }} preg={G7.preg}
    op1={{ at: G7.con, texto: "CON HIELO", fondo: "#CFEFFF" }} op2={{ at: G7.sin, texto: "SIN HIELO", fondo: "#FFF0A8" }}
    plato={<VasoAlto x={540} y={TOPE - 56} alto={440} nivel={0.84} color={JUGO_MIX} pajita hielo id="v7" />}
    lados={<>
      <Apoyado x={200} m={salto(t, G7.con)} s={pop(t, G7.s + 0.2, 0.35)}><Pina x={200} s={0.62} /></Apoyado>
      <Apoyado x={880} m={salto(t, G7.sin)} s={pop(t, G7.s + 0.35, 0.35)}><g transform={`translate(880 ${TOPE}) scale(0.5)`}><ellipse cx={0} cy={6} rx={170} ry={12} fill="#000" opacity={0.3} /><Tumbada L={340} alto={90} piel={PEPINO} pielLuz={PEPINO_LUZ} pulpa={PEPINO_PULPA} id="p7" /></g></Apoyado>
    </>} />
);

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

const tCortes = (ini: number, fin: number) => Array.from({ length: CORTES }, (_, j) => ini + j * ((fin - ini) / (CORTES - 1)));
export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.pie, v: 0.5 }, { s: "pop", t: G1.col, v: 0.6 }, { s: "pop", t: G1.vit, v: 0.6 }, { s: "pop", t: G1.pin, v: 0.6 }, { s: "pop", t: G1.pep, v: 0.6 }, { s: "dings", t: G1.da, v: 0.4 },
  { s: "plato", t: G2.s + 0.2, v: 0.5 }, { s: "pop", t: G2.dos, v: 0.6 }, ...tCortes(G2.cor + 0.15, G2.fin - 0.05).map((x) => ({ s: "corte" as Sfx, t: x, v: 0.6 })), { s: "pop", t: G2.tro, v: 0.5 },
  { s: "rallar", t: G3.pel, v: 0.5 }, { s: "rallar", t: G3.pel + 0.4, v: 0.4 }, { s: "pop", t: G3.pel, v: 0.5 }, ...tCortes(G3.cor + 0.1, G3.fin - 0.05).map((x) => ({ s: "corte" as Sfx, t: x, v: 0.6 })), { s: "pop", t: G3.rod, v: 0.5 },
  { s: "plato", t: G4.s + 0.2, v: 0.5 }, ...[0, 1, 2].map((i) => ({ s: "tic" as Sfx, t: G4.s + 0.3 + i * 0.15, v: 0.5 })), { s: "pop", t: G4.vas, v: 0.5 }, { s: "chorrito", t: G4.agu, v: 0.8 }, { s: "click", t: G4.agu + 0.8, v: 0.7 }, { s: "molinillo", t: G4.agu + 0.9, v: 0.9 },
  { s: "plato", t: G5.s + 0.2, v: 0.5 }, { s: "chorrito", t: G5.s + 0.1, v: 0.8 }, { s: "pop", t: G5.lim, v: 0.6 }, { s: "chorrito", t: G5.lim + 0.05, v: 0.3 }, { s: "toque", t: G5.hie + 0.3, v: 0.7 }, { s: "ding", t: G5.fin - 0.05, v: 0.6 },
  { s: "pop", t: G6.vit, v: 0.6 }, { s: "pop", t: G6.col, v: 0.5 }, { s: "toque", t: G6.pie, v: 0.5 }, { s: "whoosh", t: G6.b - 0.1, v: 0.4 }, { s: "pop", t: G6.agu, v: 0.6 }, { s: "toque", t: G6.hid, v: 0.6 },
  { s: "ding", t: G7.s + 0.15, v: 0.5 }, { s: "pop", t: G7.com, v: 0.5 }, { s: "whoosh", t: G7.com + 0.2, v: 0.4 }, { s: "pop", t: G7.con, v: 0.6 }, { s: "pop", t: G7.sin, v: 0.6 },
];
