// Agua de sandía con limón · FORMATO B. Tabla y licuadora; «en tu cuerpo» con los riñones (agua) y el corazón (potasio → presión normal).
import React from "react";
import { Chip, TablaF, Licuadora, LIC_FONDO, VasoAlto, Jarra, ChorroF, Listo, F, TOPE, mezcla, V, esc, k, io, outC, lerp, pop, rnd, clamp, vaiven } from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Anatomia, camara } from "../../formato/anatomia";
import { Cierre } from "../../formato/cierre";
import type { Sfx } from "../../Video";

const CASCARA = "#2F7A32", CASCARA_LUZ = "#5FAE4A", BLANCO = "#F2F6DA", ROJO = "#F0475A", ROJO_LUZ = "#FF7A86", PEPITA = "#2A1C1C";
const AGUA = "#E4F4FF", BEBIDA = "#FF8A96", LIMON = "#9CCB3B", LIMON_PULPA = "#E6F2A0", MENTA = "#2F9A4A", MENTA_OSC = "#1F6B34";
const CY = 190;

export const COLORES: Record<string, string> = { s01: "#C9457A", s02: "#2FA05A", s03: "#2E7BD6", s04: "#E07A2E", s05: "#6A3FC9", s06: "#123058", s07: "#1F8A9A" };
export const CORTE_SECO: string[] = ["s04"];

// ---------- piezas de perfil ----------
const PEPITAS = (() => { const R = rnd(17); return Array.from({ length: 14 }, () => ({ a: 0.15 + R() * 0.7, r: 0.35 + R() * 0.45, rot: R() * 60 - 30 })); })();
/** media sandía con el corte hacia la cámara, apoyada en su lado plano (base y=0); `sinPepitas` 0..1 las hace saltar */
const MediaSandia: React.FC<{ r?: number; sinPepitas?: number; corte?: number; id?: string }> = ({ r = 230, sinPepitas = 0, corte = 999, id = "ms" }) => (
  <g>
    <defs><clipPath id={id}><rect x={-r - 10} y={-r - 10} width={Math.min(2 * r + 20, corte + r + 10)} height={r + 20} /></clipPath></defs>
    <g clipPath={`url(#${id})`}>
      <path d={`M${-r} 0 A${r} ${r} 0 0 1 ${r} 0 Z`} fill={CASCARA} />
      <path d={`M${-r + 14} 0 A${r - 14} ${r - 14} 0 0 1 ${r - 14} 0 Z`} fill={BLANCO} />
      <path d={`M${-r + 28} 0 A${r - 28} ${r - 28} 0 0 1 ${r - 28} 0 Z`} fill={ROJO} />
      <path d={`M${-r * 0.55} -20 A${r * 0.5} ${r * 0.5} 0 0 1 ${-r * 0.1} ${-r * 0.55}`} stroke={ROJO_LUZ} strokeWidth={14} fill="none" opacity={0.6} strokeLinecap="round" />
      {PEPITAS.map((p, i) => {
        const x = Math.cos(Math.PI * p.a) * r * p.r * 0.9, y = -Math.sin(Math.PI * p.a) * r * p.r * 0.9;
        const u = clamp(sinPepitas * 1.6 - i / 14 * 0.6);
        return u < 1 ? <ellipse key={i} cx={x + u * (i % 2 ? 160 : -160)} cy={y - 220 * Math.sin(Math.PI * u)} rx={6} ry={10} fill={PEPITA} transform={`rotate(${p.rot + u * 300} ${x} ${y})`} opacity={1 - u} /> : null;
      })}
    </g>
  </g>
);
const Cubo: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-24} y={-24} width={48} height={48} rx={9} fill={ROJO} />
    <rect x={-18} y={-18} width={20} height={12} rx={5} fill={ROJO_LUZ} opacity={0.7} />
  </g>
);
const Limon: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={70} ry={10} fill="#000" opacity={0.3} />
    <ellipse cx={0} cy={-60} rx={74} ry={60} fill={LIMON} />
    <path d="M70 -60 l14 -4 l-12 -6Z M-70 -60 l-14 -4 l12 -6Z" fill="#7FAE2A" />
    <ellipse cx={-26} cy={-84} rx={20} ry={10} fill="#fff" opacity={0.3} />
  </g>
);
const MedioLimon: React.FC<{ r?: number; aprieta?: number }> = ({ r = 60, aprieta = 0 }) => (
  <g transform={`scale(${1 + 0.1 * aprieta} ${1 - 0.25 * aprieta})`}>
    <path d={`M${-r} 0 A${r} ${r} 0 0 0 ${r} 0 Z`} fill={LIMON} />
    <ellipse cx={0} cy={0} rx={r} ry={r * 0.3} fill="#7FAE2A" />
    <ellipse cx={0} cy={0} rx={r * 0.88} ry={r * 0.24} fill={LIMON_PULPA} />
  </g>
);
const HojaMenta: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 0 C-26 -14 -28 -54 0 -76 C28 -54 26 -14 0 0Z" fill={MENTA} />
    <path d="M0 -4 L0 -70" stroke={MENTA_OSC} strokeWidth={3} />
    {[-50, -34, -18].map((yy) => <path key={yy} d={`M0 ${yy} l-12 -8 M0 ${yy} l12 -8`} stroke={MENTA_OSC} strokeWidth={2} />)}
  </g>
);
const Ramita: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <path d="M0 0 Q6 -90 0 -180" stroke={MENTA_OSC} strokeWidth={8} fill="none" />
    {[-30, -70, -110, -150].map((yy, i) => <g key={i}><HojaMenta x={0} y={yy} rot={-60} s={0.9} /><HojaMenta x={0} y={yy - 10} rot={60} s={0.9} /></g>)}
    <HojaMenta x={0} y={-176} s={0.8} />
  </g>
);
const Cuchillo: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M0 0 L-8 -150 L58 -150 L58 -40 Q40 -8 0 0 Z" fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={3} />
    <rect x={-12} y={-250} width={70} height={104} rx={14} fill="#3B2A20" />
  </g>
);

// ---------- momentos ----------
const G1 = { nov: W("s01a", "noventa"), san: W("s01a", "sandía"), agu: W("s01a", "agua."), ref: W("s01b", "refresca"), tan: W("s01b", "tanto.") };
const G2 = { s: esc("s02").s, cor: W("s02a", "corta"), dos: W("s02a", "dos"), san: W("s02a", "sandía"), cub: W("s02a", "cubos,"), sem: W("s02a", "semillas."), fin: V("s02a").e, e: esc("s02").e };
const G3 = { s: esc("s03").s, pon: W("s03a", "ponla"), lic: W("s03a", "licuadora"), vas: W("s03a", "vaso"), agu: W("s03a", "agua."), fin: V("s03a").e, e: esc("s03").e };
const G4 = { s: esc("s04").s, exp: W("s04a", "exprime"), jug: W("s04a", "jugo"), med: W("s04a", "medio"), lim: W("s04a", "limón."), fin: V("s04a").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, lic: W("s05a", "licúa,"), sir: W("s05a", "sirve"), hie: W("s05a", "hielo"), hoj: W("s05a", "hoja"), men: W("s05a", "menta."), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, agu: W("s06a", "agua"), rin: W("s06a", "riñones"), b: V("s06b").s, pot: W("s06b", "potasio"), pre: W("s06b", "presión"), e: esc("s06").e };
const G7 = { s: esc("s07").s, gua: W("s07a", "guárdala"), cal: W("s07a", "calor."), preg: V("s07b").s, lim: W("s07b", "limón"), men: W("s07b", "menta?"), e: esc("s07").e };

// ---------- s01 · gancho: el vaso rojo con hielo; la media sandía detrás; «90 % agua» ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const barra = io(k(t, G1.nov - 0.1, G1.agu + 0.2));
  return (
    <g>
      <Cam cx={540} s={1.35 * (1 + 0.02 * Math.sin(t * 0.9))}>
        <Halo x={540} y={TOPE - 240} r={420} id="h1" color="#FFE0EE" />
        <Apoyado x={375} m={salto(t, G1.san)}><g transform={`translate(375 ${TOPE})`}><ellipse cx={0} cy={6} rx={180} ry={14} fill="#000" opacity={0.3} /><MediaSandia r={165} id="ms1" /></g></Apoyado>
        <Apoyado x={670} m={salto(t, G1.ref)}><VasoAlto x={670} alto={460} nivel={0.84} color={BEBIDA} pajita hielo id="v1" /></Apoyado>
        <Apoyado x={850} m={salto(t, G1.tan)} s={pop(t, G1.ref - 0.2, 0.35)}><Ramita x={860} s={0.8} /></Apoyado>
        <Destellos t={t} at={G1.ref} x={670} y={TOPE - 300} r={220} n={8} color="#E4F4FF" seed={3} />
      </Cam>
      {barra > 0 && (
        <g transform={`translate(540 ${CY + 140})`} opacity={clamp(barra * 3)}>
          <rect x={-300} y={-22} width={600} height={44} rx={22} fill="#FFFFFF" opacity={0.25} />
          <rect x={-300} y={-22} width={600 * 0.92 * barra} height={44} rx={22} fill="#7FD3FF" />
        </g>
      )}
      <Chip t={t} at={G1.nov} texto="MÁS DEL 90 % ES AGUA" y={CY} />
    </g>
  );
};

// ---------- s02 · la media sandía en la tabla: cortes en cubos y las pepitas saltan ----------
const CORTES = 5;
const tCorte = (j: number) => lerp(G2.cor + 0.1, G2.cub, j / (CORTES - 1));
const S02: React.FC<{ t: number }> = ({ t }) => {
  const hechos = Array.from({ length: CORTES }, (_, j) => t >= tCorte(j)).filter(Boolean).length;
  const DT = (G2.cub - G2.cor - 0.1) / (CORTES - 1);
  const tc = tCorte(Math.min(hechos, CORTES - 1));
  const baja = hechos >= CORTES ? 0 : Math.max(0, 1 - Math.abs(t - tc) / (DT * 0.45));
  const ent = io(k(t, G2.cor - 0.4, G2.cor)), sale = io(k(t, G2.cub + 0.15, G2.cub + 0.5));
  const xc = (j: number) => 200 - j * 90;
  return (
    <g>
      <Cam cx={540} s={1.45 * (1 + 0.04 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 160} r={430} id="h2" color="#D8FFD0" />
        <TablaF x={540} ancho={600}>
          <g transform="translate(0 -40)">
            <MediaSandia r={230} id="ms2" sinPepitas={k(t, G2.sem - 0.2, G2.sem + 0.5)} corte={hechos > 0 ? xc(hechos - 1) : 999} />
            {Array.from({ length: hechos }, (_, j) => {
              const u = outC(k(t, tCorte(j), tCorte(j) + 0.3));
              return [0, 1, 2].map((r) => <Cubo key={`${j}-${r}`} x={xc(j) + 45 + 40 * u} y={-26 - r * 52 + (1 - u) * -20} rot={(j * 17 + r * 9) % 20 - 10} s={1.1} />);
            })}
            {ent > 0 && sale < 1 && <Cuchillo x={(hechos >= CORTES ? xc(CORTES - 1) : xc(Math.min(hechos, CORTES - 1))) + sale * 300} y={lerp(-300, -10, baja) - (1 - ent) * 600 - sale * 300} />}
          </g>
        </TablaF>
      </Cam>
      <Chip t={t} at={G2.dos} texto="2 TAZAS EN CUBOS" y={CY} hasta={G2.sem - 0.05} />
      <Chip t={t} at={G2.sem} texto="SIN SEMILLAS" y={CY} />
    </g>
  );
};

// ---------- la licuadora (s03–s05) ----------
const CUBOS = (() => { const R = rnd(29); return Array.from({ length: 12 }, (_, i) => ({ x: -90 + (i % 5) * 44 + (R() - 0.5) * 10, y: LIC_FONDO - 30 - Math.floor(i / 5) * 50, rot: R() * 40 - 20, o: i / 12 })); })();
const NIVEL = (t: number) => 0.6 * outC(k(t, G3.agu - 0.1, G3.agu + 0.8));
const MIX = (t: number) => io(k(t, G5.lic, G5.sir));
const Licua: React.FC<{ t: number }> = ({ t }) => {
  const mix = MIX(t);
  const licua = k(t, G5.lic - 0.1, G5.lic) * (1 - k(t, G5.sir - 0.2, G5.sir));
  return (
    <Licuadora t={t} x={540} nivel={NIVEL(t)} color={mezcla(AGUA, BEBIDA, Math.max(0.15 * k(t, G3.agu, G3.fin), mix))} licua={licua} tapa={io(k(t, G5.lic - 0.3, G5.lic))} id="l">
      {mix < 1 && <g opacity={1 - mix}>{CUBOS.map((c, i) => {
        const a = G3.pon - 0.1 + c.o * 0.7, u = outC(k(t, a, a + 0.4));
        return u > 0 ? <Cubo key={i} x={c.x} y={lerp(-1200, c.y, u) - 6 * Math.sin(t * 3 + i) * k(t, G3.agu, G3.agu + 0.5)} rot={c.rot + (1 - u) * 120} s={1.15} /> : null;
      })}</g>}
    </Licuadora>
  );
};

// ---------- s03 · los cubos caen a la licuadora y entra un vaso de agua ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const lic = cae(t, G3.s - 0.25, 1100);
  const vaso = io(k(t, G3.vas - 0.35, G3.agu - 0.05)) * (1 - io(k(t, G3.agu + 0.8, G3.agu + 1.05)));
  return (
    <g>
      <Cam cx={560} s={1.2 * (1 + 0.04 * io(k(t, G3.s, G3.e)))}>
        <Halo x={540} y={TOPE - 330} r={430} id="h3" color="#D6E4FF" />
        {lic.vis && <Apoyado x={540} m={lic}><Licua t={t} /></Apoyado>}
        {vaso > 0 && <Jarra x={lerp(1300, 820, vaso)} y={420} giro={105 * vaso} nivel={1 - k(t, G3.agu, G3.agu + 0.8)} color={AGUA} ancho={130} alto={180} />}
        {vaso > 0.85 && <ChorroF x1={650} y1={460} x2={560} y2={TOPE - 240} u={k(t, G3.agu - 0.05, G3.agu + 0.8)} color={AGUA} ancho={24} />}
      </Cam>
      <Chip t={t} at={G3.pon} texto="A LA LICUADORA" y={CY} hasta={G3.vas - 0.05} />
      <Chip t={t} at={G3.vas} texto="1 VASO DE AGUA" y={CY} />
    </g>
  );
};

// ---------- s04 · se exprime medio limón sobre la licuadora (corte seco: la cámara sube a la boca) ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const lim = io(k(t, G4.exp - 0.3, G4.exp + 0.1)) * (1 - io(k(t, G4.fin + 0.2, G4.fin + 0.5)));
  const aprieta = Math.abs(Math.sin(Math.PI * 2 * k(t, G4.jug, G4.fin)));
  const gotea = k(t, G4.jug, G4.fin + 0.1);
  return (
    <g>
      <Cam cx={560} s={lerp(1.2, 1.32, io(k(t, G4.s, G4.e)))} dy={60 * io(k(t, G4.s, G4.s + 0.5))}>
        <Halo x={540} y={TOPE - 420} r={430} id="h4" color="#FFE6C8" />
        <Licua t={t} />
        {lim > 0 && <g transform={`translate(${lerp(1200, 560, lim)} ${TOPE - 600}) rotate(180)`}><MedioLimon r={80} aprieta={aprieta} /></g>}
        {lim > 0.9 && gotea > 0 && gotea < 1 && Array.from({ length: 8 }, (_, i) => {
          const f = ((t * 2.2 + i / 8) % 1 + 1) % 1;
          return <ellipse key={i} cx={545 + (i % 3) * 12} cy={lerp(TOPE - 580, TOPE - 280, f)} rx={7} ry={11} fill={LIMON_PULPA} />;
        })}
      </Cam>
      <Chip t={t} at={G4.med} texto="JUGO DE ½ LIMÓN" y={CY} />
    </g>
  );
};

// ---------- s05 · licúa y se sirve con hielo y una hoja de menta ----------
const HIELOS = [[-40, -120], [30, -180], [-10, -250]];
const S05: React.FC<{ t: number }> = ({ t }) => {
  const sale = io(k(t, G5.sir - 0.3, G5.sir + 0.1));
  const vaso = cae(t, G5.sir - 0.2, 900);
  const jarra = io(k(t, G5.sir, G5.sir + 0.25)) * (1 - io(k(t, G5.hie + 0.5, G5.hie + 0.8)));
  const lleno = k(t, G5.sir + 0.25, G5.hie + 0.5);
  const hoja = outC(k(t, G5.hoj - 0.1, G5.men));
  return (
    <g>
      <Cam cx={540} s={lerp(1.2, 1.4, sale) + 0.015 * (1 - sale) * vaiven(t, 9) * k(t, G5.lic - 0.1, G5.lic)}>
        <Halo x={540} y={TOPE - 300} r={430} id="h5" color="#EBDDFF" />
        {sale < 1 && <g transform={`translate(${-700 * sale} 0)`}><Licua t={t} /></g>}
        {vaso.vis && (
          <Apoyado x={540} m={vaso}>
            <VasoAlto x={540} alto={460} nivel={0.84 * outC(lleno)} color={BEBIDA} pajita={t > G5.men} id="v5" />
            {HIELOS.map(([dx, dy], i) => {
              const u = outC(k(t, G5.hie - 0.1 + i * 0.12, G5.hie + 0.25 + i * 0.12));
              return u > 0 ? <rect key={i} x={540 + dx - 34} y={lerp(TOPE - 1100, TOPE + dy - 60, u)} width={68} height={62} rx={12} fill="#F2FBFF" stroke="#BFE3F7" strokeWidth={4} opacity={0.85} transform={`rotate(${i * 14 - 10} ${540 + dx} ${TOPE + dy - 30})`} /> : null;
            })}
            {hoja > 0 && <HojaMenta x={lerp(560, 600, hoja)} y={lerp(TOPE - 1100, TOPE - 420, hoja)} rot={20} s={1.4} />}
          </Apoyado>
        )}
        {jarra > 0 && <Jarra x={lerp(1250, 770, jarra)} y={TOPE - 590} giro={100 * jarra} nivel={1 - lleno} color={BEBIDA} ancho={150} alto={220} asa />}
        {jarra > 0.85 && lleno > 0 && lleno < 1 && <ChorroF x1={650} y1={TOPE - 550} x2={560} y2={TOPE - 200} u={lleno} color={BEBIDA} ancho={28} />}
        <Listo t={t} at={G5.men + 0.1} x={540} y={TOPE - 300} />
      </Cam>
      <Chip t={t} at={G5.lic} texto="LICÚA" y={CY} hasta={G5.hie - 0.05} />
      <Chip t={t} at={G5.hie} texto="HIELO Y MENTA" y={CY} />
    </g>
  );
};

// ---------- s06 · en tu cuerpo: riñones (agua) y corazón (potasio) ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const foco = camara(t, [
    [G6.s - 0.1, { z: 0.95, fx: 540, fy: 920 }], [G6.agu - 0.2, { z: 1.0, fx: 540, fy: 920 }], [G6.rin + 0.1, { z: 2.3, fx: 540, fy: 1010 }],
    [G6.b, { z: 2.35, fx: 540, fy: 1010 }], [G6.pre + 0.1, { z: 2.8, fx: 568, fy: 690 }], [G6.e + 0.3, { z: 3.0, fx: 568, fy: 680 }],
  ]);
  const rin = io(k(t, G6.rin - 0.3, G6.rin + 0.2)) * (1 - 0.6 * io(k(t, G6.b, G6.pot)));
  const cor = io(k(t, G6.pot, G6.pre));
  return (
    <g>
      <g transform={`translate(0 ${-DY})`}>
        <Anatomia t={t} foco={foco} activo={{ rinones: rin, corazon: cor }} rin={{ at: G6.agu, color: "#BFE3F7" }} cor={{ at: G6.pot, color: ROJO_LUZ }} />
      </g>
      <Chip t={t} at={G6.agu} texto="AGUA" y={CY} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.rin} texto="RIÑONES" y={CY + 105} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.pot} texto="POTASIO" y={CY} />
      <Chip t={t} at={G6.pre} texto="PRESIÓN NORMAL" y={CY + 105} />
    </g>
  );
};

// ---------- s07 · cierre ----------
const S07: React.FC<{ t: number }> = ({ t }) => (
  <Cierre t={t} s={G7.s} e={G7.e} cta={{ at: G7.gua, tipo: "guardar" }} preg={G7.preg}
    op1={{ at: G7.lim, texto: "LIMÓN", fondo: "#E6F4C8" }} op2={{ at: G7.men, texto: "MENTA", fondo: "#C8F0D8" }}
    plato={<VasoAlto x={540} y={TOPE - 56} alto={440} nivel={0.84} color={BEBIDA} pajita hielo id="v7" />}
    lados={<>
      {t > G7.lim - 0.2 && <Apoyado x={220} m={salto(t, G7.lim)} s={pop(t, G7.lim, 0.35)}><Limon x={220} /></Apoyado>}
      {t > G7.men - 0.2 && <Apoyado x={860} m={salto(t, G7.men)} s={pop(t, G7.men, 0.35)}><Ramita x={860} s={0.85} /></Apoyado>}
    </>} />
);

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.nov, v: 0.6 }, { s: "pop", t: G1.san, v: 0.5 }, { s: "dings", t: G1.agu, v: 0.4 }, { s: "pop", t: G1.ref, v: 0.6 },
  ...Array.from({ length: CORTES }, (_, j) => ({ s: "corte" as Sfx, t: tCorte(j), v: 0.6 })), { s: "pop", t: G2.dos, v: 0.6 }, { s: "whoosh", t: G2.sem - 0.1, v: 0.4 }, { s: "pop", t: G2.sem, v: 0.5 },
  { s: "plato", t: G3.s + 0.2, v: 0.5 }, ...[0, 1, 2].map((i) => ({ s: "tic" as Sfx, t: G3.pon + 0.3 + i * 0.2, v: 0.5 })), { s: "pop", t: G3.vas, v: 0.5 }, { s: "chorrito", t: G3.agu, v: 0.8 },
  { s: "pop", t: G4.med, v: 0.6 }, { s: "chorrito", t: G4.jug, v: 0.5 },
  { s: "click", t: G5.lic - 0.3, v: 0.6 }, { s: "molinillo", t: G5.lic - 0.1, v: 0.9 }, { s: "plato", t: G5.sir, v: 0.5 }, { s: "chorrito", t: G5.sir + 0.25, v: 0.8 }, { s: "tic", t: G5.hie + 0.2, v: 0.6 }, { s: "tic", t: G5.hie + 0.35, v: 0.5 }, { s: "pop", t: G5.hoj, v: 0.5 }, { s: "ding", t: G5.men + 0.1, v: 0.6 },
  { s: "pop", t: G6.agu, v: 0.6 }, { s: "whoosh", t: G6.agu + 0.1, v: 0.4 }, { s: "pop", t: G6.rin, v: 0.5 }, { s: "whoosh", t: G6.b - 0.1, v: 0.4 }, { s: "pop", t: G6.pot, v: 0.6 }, { s: "pop", t: G6.pre, v: 0.5 },
  { s: "ding", t: G7.s + 0.15, v: 0.5 }, { s: "pop", t: G7.gua, v: 0.5 }, { s: "click", t: G7.gua + 0.25, v: 0.6 }, { s: "pop", t: G7.lim, v: 0.6 }, { s: "pop", t: G7.men, v: 0.6 },
];
