// Tortilla de espinaca y huevo · FORMATO B. Bol, tabla y sartén; «en tu cuerpo» con el hígado (colina del huevo) y el hueso (vitamina K).
import React from "react";
import { Chip, BolVidrio, TablaF, CuchilloF, Hornilla, SartenF, PlatoF, Jarra, ChorroF, Listo, F, TOPE, mezcla, V, esc, k, io, outC, lerp, pop, rnd, clamp } from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Anatomia, camara } from "../../formato/anatomia";
import { Hueso } from "../../formato/partes";
import { Cierre } from "../../formato/cierre";
import type { Sfx } from "../../Video";

const CASCARA = "#F3E3C8", CASCARA_OSC = "#D9C3A0", YEMA = "#F7B32B", CLARA = "#FFF8E6", BATIDO = "#F6CF55", TORTILLA = "#EFC24A", TORTILLA_OSC = "#C9932A";
const ESPINACA = "#2F7A32", ESPINACA_LUZ = "#4FA048", CEBOLLA = "#F3E3EC", CEBOLLA_OSC = "#C99AB8", ACEITE = "#E8C23A";
const CY = 190;

export const COLORES: Record<string, string> = { s01: "#E07A2E", s02: "#6A3FC9", s03: "#2FA05A", s04: "#C9457A", s05: "#2E7BD6", s06: "#123058", s07: "#E07A2E" };
export const CORTE_SECO: string[] = [];

// ---------- piezas ----------
const Huevo: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 -120 C46 -120 70 -50 66 -10 C62 30 34 50 0 50 C-34 50 -62 30 -66 -10 C-70 -50 -46 -120 0 -120Z" fill={CASCARA} />
    <path d="M-30 -80 C-44 -50 -46 -20 -40 0" stroke="#fff" strokeWidth={10} opacity={0.5} fill="none" strokeLinecap="round" />
    <path d="M40 -40 C46 -10 40 20 24 34" stroke={CASCARA_OSC} strokeWidth={6} opacity={0.6} fill="none" strokeLinecap="round" />
  </g>
);
const Hoja: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 0 C-30 -20 -34 -70 0 -110 C34 -70 30 -20 0 0Z" fill={ESPINACA} />
    <path d="M0 0 L0 -100" stroke={ESPINACA_LUZ} strokeWidth={4} />
    <path d="M0 0 L0 24" stroke={ESPINACA_LUZ} strokeWidth={6} strokeLinecap="round" />
  </g>
);
const Manojo: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={110} ry={12} fill="#000" opacity={0.3} />
    {[-50, -25, 0, 25, 50, -12, 12].map((a, i) => <Hoja key={i} x={a * 0.6} y={-30 - (i > 4 ? 20 : 0)} rot={a * 0.8} s={1.4 + (i % 2) * 0.2} />)}
    <rect x={-22} y={-40} width={44} height={20} rx={8} fill="#C9457A" />
  </g>
);
const MediaCebolla: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-80 0 A80 80 0 0 1 80 0 Z" fill={CEBOLLA} />
    {[66, 50, 34, 18].map((r) => <path key={r} d={`M${-r} 0 A${r} ${r} 0 0 1 ${r} 0`} stroke={CEBOLLA_OSC} strokeWidth={4} fill="none" />)}
  </g>
);
/** trocitos picados de cebolla y espinaca: posiciones fijas */
const PICADO = (() => { const R = rnd(31); return Array.from({ length: 34 }, (_, i) => ({ x: (R() - 0.5) * 300, y: R() * 18, rot: R() * 180, verde: i % 3 !== 0, o: R() })); })();
const Trocito: React.FC<{ x: number; y: number; rot: number; verde: boolean; s?: number }> = ({ x, y, rot, verde, s = 1 }) =>
  verde ? <path d="M-12 0 Q0 -14 12 0 Q0 8 -12 0Z" fill={ESPINACA} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} />
    : <rect x={-7} y={-7} width={14} height={14} rx={4} fill={CEBOLLA} stroke={CEBOLLA_OSC} strokeWidth={2} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} />;
/** tortilla vista de perfil (disco dorado con picado), base en y=0 */
const Tortilla: React.FC<{ r?: number; dorado?: number }> = ({ r = 170, dorado = 1 }) => (
  <g>
    <ellipse cx={0} cy={-14} rx={r} ry={r * 0.22} fill={mezcla(BATIDO, TORTILLA_OSC, 0.6 * dorado)} />
    <ellipse cx={0} cy={-22} rx={r * 0.96} ry={r * 0.2} fill={mezcla(BATIDO, TORTILLA, dorado)} />
    {PICADO.slice(0, 18).map((p, i) => <Trocito key={i} x={p.x * (r / 170) * 0.9} y={-22 + (p.y - 9) * 0.8} rot={p.rot} verde={p.verde} s={0.9} />)}
  </g>
);
const Batidor: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-10} y={-330} width={20} height={150} rx={10} fill="#3B2A20" />
    {[-1, -0.4, 0.4, 1].map((d) => <path key={d} d={`M0 -190 Q${d * 60} -90 0 -10`} stroke={F.aceroOsc} strokeWidth={5} fill="none" />)}
  </g>
);

// ---------- momentos ----------
const G1 = { hue: W("s01a", "huevo"), sei: W("s01a", "seis"), pro: W("s01a", "proteína,"), esp: W("s01a", "espinaca"), des: W("s01a", "desayuno."), hig: W("s01b", "hígado"), hus: W("s01b", "huesos"), gan: W("s01b", "ganando.") };
const G2 = { s: esc("s02").s, bat: W("s02a", "bate"), dos: W("s02a", "dos"), hue: W("s02a", "huevos"), piz: W("s02a", "pizca"), sal: W("s02a", "sal."), fin: V("s02a").e, e: esc("s02").e };
const G3 = { s: esc("s03").s, pic: W("s03a", "pica"), ceb: W("s03a", "cebolla"), pun: W("s03a", "puñado"), esp: W("s03a", "espinaca."), fin: V("s03a").e, e: esc("s03").e };
const G4 = { s: esc("s04").s, sal: W("s04a", "saltéalas"), sar: W("s04a", "sartén"), got: W("s04a", "gota"), ace: W("s04a", "aceite."), fin: V("s04a").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, ech: W("s05a", "echa"), hue: W("s05a", "huevo"), tap: W("s05a", "tapa"), min: W("s05a", "minutos"), vue: W("s05a", "vuelta."), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, col: W("s06a", "colina"), hig: W("s06a", "hígado."), b: V("s06b").s, vit: W("s06b", "vitamina"), esp: W("s06b", "espinaca"), hue: W("s06b", "huesos"), e: esc("s06").e };
const G7 = { s: esc("s07").s, gua: W("s07a", "guárdala"), man: W("s07a", "mañana."), preg: V("s07b").s, pan: W("s07b", "pan"), are: W("s07b", "arepa?"), e: esc("s07").e };

// ---------- s01 · gancho: la tortilla servida; el huevo y la espinaca a los lados ----------
const S01: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Cam cx={540} s={1.5 * (1 + 0.02 * Math.sin(t * 0.9))}>
      <Halo x={540} y={TOPE - 160} r={400} id="h1" color="#FFE6C8" />
      <Apoyado x={540} m={salto(t, G1.des)}><PlatoF x={540} ancho={400}><g transform="translate(0 -24)"><Tortilla r={150} /></g></PlatoF></Apoyado>
      <Apoyado x={320} m={salto(t, G1.hue)} s={pop(t, G1.hue - 0.2, 0.35)}><Huevo x={320} y={TOPE - 52} s={1.1} /></Apoyado>
      <Apoyado x={770} m={salto(t, G1.esp)} s={pop(t, G1.esp - 0.2, 0.35)}><Manojo x={770} s={0.9} /></Apoyado>
      <Destellos t={t} at={G1.des} x={540} y={TOPE - 140} r={230} n={8} seed={3} />
    </Cam>
    <Chip t={t} at={G1.sei} texto="6 G DE PROTEÍNA" y={CY} hasta={V("s01b").s - 0.05} />
    <Chip t={t} at={G1.hig} texto="HÍGADO" x={340} y={CY} />
    <Chip t={t} at={G1.hus} texto="HUESOS" x={740} y={CY} />
  </g>
);

// ---------- s02 · dos huevos caen y se rompen en el bol; se baten con sal ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const bol = cae(t, G2.s - 0.25, 900);
  const huevo = (i: number) => {
    const a = G2.bat + i * 0.35, u = k(t, a, a + 0.35), r = k(t, a + 0.35, a + 0.7);
    return { u, r, a };
  };
  const mix = io(k(t, G2.hue + 0.2, G2.fin + 0.2));
  const bat = io(k(t, G2.hue, G2.hue + 0.25)) * (1 - io(k(t, G2.fin + 0.2, G2.fin + 0.5)));
  const ang = Math.sin((t - G2.hue) * 14) * 30;
  return (
    <g>
      <Cam cx={540} s={1.7 * (1 + 0.04 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 140} r={420} id="h2" color="#EBDDFF" />
        {bol.vis && (
          <Apoyado x={540} m={bol}>
            <BolVidrio x={540} ancho={380} nivel={0.42 * outC(k(t, G2.bat + 0.35, G2.bat + 1.1))} color={mezcla(CLARA, BATIDO, mix)} id="b2">
              {[0, 1].map((i) => {
                const h = huevo(i);
                return h.r > 0 && mix < 1 ? <circle key={i} cx={-40 + i * 80} cy={lerp(-260, -60, outC(h.r))} r={34} fill={YEMA} opacity={1 - mix} /> : null;
              })}
              {k(t, G2.sal, G2.sal + 0.6) > 0 && Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-40 + (i % 6) * 16} cy={lerp(-400, -80, k(t, G2.sal + i * 0.03, G2.sal + 0.4 + i * 0.03))} r={4} fill="#fff" opacity={1 - mix * 0.8} />)}
            </BolVidrio>
          </Apoyado>
        )}
        {[0, 1].map((i) => {
          const h = huevo(i);
          if (h.u <= 0 || h.r >= 1) return null;
          const x = 500 + i * 80, y = lerp(TOPE - 1100, TOPE - 280, h.u * h.u);
          return h.r <= 0 ? <Huevo key={i} x={x} y={y} s={0.75} rot={20 - i * 40} />
            : <g key={i} opacity={1 - h.r}><g transform={`translate(${-40 * h.r} 0)`}><path d={`M${x - 50} ${y - 20} L${x} ${y - 20} L${x - 10} ${y + 30} Z`} fill={CASCARA} /></g><g transform={`translate(${40 * h.r} 0)`}><path d={`M${x} ${y - 20} L${x + 50} ${y - 20} L${x + 10} ${y + 30} Z`} fill={CASCARA} /></g></g>;
        })}
        {bat > 0 && <Batidor x={540 + 40 * Math.sin((t - G2.hue) * 7)} y={TOPE - 60 - (1 - bat) * 600} rot={ang} />}
        {k(t, G2.piz - 0.3, G2.sal) > 0 && k(t, G2.sal + 0.5, G2.sal + 0.8) < 1 && (
          <g transform={`translate(${lerp(1000, 620, io(k(t, G2.piz - 0.3, G2.piz))) + 400 * io(k(t, G2.sal + 0.5, G2.sal + 0.8))} ${TOPE - 480})`}>
            <rect x={-30} y={-60} width={60} height={110} rx={14} fill="#F4F4F4" stroke="#C9CED5" strokeWidth={4} />
            <rect x={-30} y={-80} width={60} height={26} rx={8} fill="#9AA3AE" />
          </g>
        )}
      </Cam>
      <Chip t={t} at={G2.dos} texto="2 HUEVOS" y={CY} hasta={G2.piz - 0.05} />
      <Chip t={t} at={G2.piz} texto="1 PIZCA DE SAL" y={CY} />
    </g>
  );
};

// ---------- s03 · se pica media cebolla y un puñado de espinaca en la tabla ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const ceb = 1 - io(k(t, G3.ceb + 0.3, G3.pun));
  const hojas = io(k(t, G3.pun - 0.3, G3.pun + 0.1)) * (1 - io(k(t, G3.esp + 0.2, G3.fin + 0.4)));
  const pic1 = k(t, G3.ceb, G3.pun), pic2 = k(t, G3.esp - 0.1, G3.fin + 0.4);
  const corta = (pic1 > 0 && pic1 < 1) || (pic2 > 0 && pic2 < 1) ? 1 : 0;
  return (
    <g>
      <Cam cx={540} s={1.8 * (1 + 0.04 * io(k(t, G3.s, G3.e)))}>
        <Halo x={540} y={TOPE - 120} r={420} id="h3" color="#D8FFD0" />
        <TablaF x={540} ancho={560}>
          {ceb > 0 && <g transform={`translate(-70 -40) scale(${ceb})`}><MediaCebolla s={1.2} /></g>}
          {hojas > 0 && <g opacity={hojas}>{[-30, 0, 30, 60].map((a, i) => <Hoja key={i} x={90 + a} y={-44} rot={-80 + i * 8} s={1.4} />)}</g>}
          {PICADO.map((p, i) => {
            const u = p.verde ? k(t, G3.esp + p.o * 0.8, G3.esp + p.o * 0.8 + 0.2) : k(t, G3.ceb + 0.1 + p.o * 0.6, G3.ceb + 0.3 + p.o * 0.6);
            return u > 0 ? <Trocito key={i} x={p.x * 0.8 + (p.verde ? 40 : -50)} y={-46 + p.y * 0.4} rot={p.rot} verde={p.verde} s={1.3} /> : null;
          })}
          <CuchilloF t={t} x={t < G3.pun ? -40 : 90} y={-50} corta={corta} />
        </TablaF>
      </Cam>
      <Chip t={t} at={G3.ceb} texto="½ CEBOLLA" y={CY} hasta={G3.pun - 0.05} />
      <Chip t={t} at={G3.pun} texto="1 PUÑADO DE ESPINACA" y={CY} />
    </g>
  );
};

// ---------- sartén ----------
const capa = (t: number) => outC(k(t, G5.hue - 0.1, G5.tap));
const Sarten: React.FC<{ t: number; children?: React.ReactNode }> = ({ t, children }) => {
  const picado = (p: { o: number }) => io(k(t, G4.sal - 0.1 + p.o * 0.5, G4.sal + 0.3 + p.o * 0.5));
  const hechos = io(k(t, G4.sal, G4.fin + 1));
  return (
    <g>
      <Hornilla t={t} x={540} on={1} ancho={400} />
      <SartenF t={t} x={540} capa={capa(t)} color={mezcla(BATIDO, TORTILLA, io(k(t, G5.tap, G5.vue)))} chisporrotea={t < G5.s ? k(t, G4.ace, G4.ace + 0.3) * 0.9 + 0.4 * k(t, G4.sal, G4.sal + 0.3) : 0.3}>
        {PICADO.map((p, i) => {
          const u = picado(p);
          if (u <= 0) return null;
          return <Trocito key={i} x={p.x * 0.9} y={lerp(-900, -64 - p.y * 0.4 - capa(t) * 10, u)} rot={p.rot} verde={p.verde} s={1.3 - 0.25 * hechos} />;
        })}
        {children}
      </SartenF>
    </g>
  );
};

// ---------- s04 · el picado cae en la sartén y una gota de aceite ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const sar = cae(t, G4.s - 0.25, 900);
  const bot = io(k(t, G4.got - 0.35, G4.got)) * (1 - io(k(t, G4.ace + 0.5, G4.ace + 0.8)));
  const inc = k(t, G4.got, G4.ace + 0.1);
  const gota = k(t, G4.ace - 0.05, G4.ace + 0.35);
  return (
    <g>
      <Cam cx={560} s={1.55 * (1 + 0.04 * io(k(t, G4.s, G4.e)))}>
        <Halo x={540} y={TOPE - 140} r={420} id="h4" color="#FFE0EE" />
        {sar.vis && <Apoyado x={540} m={sar}><Sarten t={t} /></Apoyado>}
        {bot > 0 && (
          <g transform={`translate(${lerp(1200, 700, bot)} ${TOPE - 420}) rotate(${-120 * inc})`}>
            <path d="M-36 80 L-36 -40 Q-36 -60 -16 -76 L-16 -110 L16 -110 L16 -76 Q36 -60 36 -40 L36 80 Z" fill={ACEITE} opacity={0.9} stroke="#B9932A" strokeWidth={4} />
            <rect x={-18} y={-128} width={36} height={22} rx={6} fill="#3E8A3A" />
          </g>
        )}
        {gota > 0 && gota < 1 && <ellipse cx={lerp(640, 560, gota)} cy={lerp(TOPE - 520, TOPE - 100, gota * gota)} rx={9} ry={14} fill={ACEITE} />}
      </Cam>
      <Chip t={t} at={G4.sal} texto="SALTEADO" y={CY} hasta={G4.got - 0.05} />
      <Chip t={t} at={G4.got} texto="1 GOTA DE ACEITE" y={CY} />
    </g>
  );
};

// ---------- s05 · el huevo batido cubre el picado, se tapa 2 minutos y se le da la vuelta ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const bol = io(k(t, G5.ech - 0.35, G5.hue - 0.05)) * (1 - io(k(t, G5.tap - 0.3, G5.tap)));
  const tapa = io(k(t, G5.tap - 0.1, G5.tap + 0.25)) * (1 - io(k(t, G5.vue - 0.5, G5.vue - 0.2)));
  const salto_ = k(t, G5.vue - 0.15, G5.vue + 0.45);
  const vuela = salto_ > 0 && salto_ < 1;
  return (
    <g>
      <Cam cx={540} s={lerp(1.55, 1.7, io(k(t, G5.s, G5.e)))}>
        <Halo x={540} y={TOPE - 160} r={420} id="h5" color="#D6E4FF" />
        <Sarten t={t}>
          {vuela && <g transform={`translate(0 ${-360 * Math.sin(Math.PI * salto_)}) rotate(${180 * salto_} 0 -60)`}><g transform="translate(0 -42)"><Tortilla r={175} dorado={1} /></g></g>}
        </Sarten>
        {bol > 0 && (
          <g transform={`translate(${lerp(1200, 720, bol)} ${TOPE - 330}) rotate(${-95 * k(t, G5.hue - 0.1, G5.hue + 0.3)})`}>
            <path d="M-110 -60 Q-100 40 -50 40 L50 40 Q100 40 110 -60 Z" fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={5} />
            <ellipse cx={0} cy={-56} rx={104} ry={14} fill={BATIDO} opacity={1 - k(t, G5.hue, G5.tap - 0.3)} />
          </g>
        )}
        {bol > 0.85 && <ChorroF x1={630} y1={TOPE - 360} x2={560} y2={TOPE - 110} u={k(t, G5.hue - 0.05, G5.tap - 0.3)} color={BATIDO} ancho={30} />}
        {tapa > 0 && (
          <g transform={`translate(540 ${lerp(TOPE - 900, TOPE - 104, tapa)})`}>
            <path d="M-230 0 Q0 -120 230 0 Z" fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={6} opacity={0.9} />
            <rect x={-30} y={-84} width={60} height={22} rx={10} fill={F.hierro} />
          </g>
        )}
        <Listo t={t} at={G5.vue + 0.45} x={540} y={TOPE - 180} />
      </Cam>
      <Chip t={t} at={G5.hue} texto="EL HUEVO BATIDO" y={CY} hasta={G5.tap - 0.05} />
      <Chip t={t} at={G5.tap} texto="TAPA 2 MIN" y={CY} barra={k(t, G5.tap, G5.vue - 0.2)} hasta={G5.vue - 0.15} />
      <Chip t={t} at={G5.vue} texto="DALE LA VUELTA" y={CY} />
    </g>
  );
};

// ---------- s06 · en tu cuerpo: hígado (colina) y huesos (vitamina K) ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const foco = camara(t, [[G6.s - 0.1, { z: 0.95, fx: 540, fy: 900 }], [G6.col - 0.3, { z: 1.0, fx: 540, fy: 900 }], [G6.hig + 0.1, { z: 2.6, fx: 500, fy: 880 }], [G6.e + 0.3, { z: 2.8, fx: 500, fy: 880 }]]);
  const aHue = io(k(t, G6.b - 0.15, G6.b + 0.3));
  const hig = io(k(t, G6.col - 0.2, G6.hig + 0.1));
  return (
    <g>
      <g transform={`translate(0 ${-DY})`}>
        {aHue < 1 && <g opacity={1 - aHue}><Anatomia t={t} foco={foco} activo={{ higado: hig }} dig={{ at: G6.col, color: YEMA }} /></g>}
        {aHue > 0 && <Hueso t={t} u={io(k(t, G6.vit, G6.hue + 0.3))} at={G6.vit - 0.1} color={ESPINACA_LUZ} z={1 + 0.15 * k(t, G6.b, G6.e)} o={aHue} />}
      </g>
      <Chip t={t} at={G6.col} texto="COLINA DEL HUEVO" y={CY} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.hig} texto="HÍGADO" y={CY + 105} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.vit} texto="VITAMINA K" y={CY} />
      <Chip t={t} at={G6.hue} texto="HUESOS" y={CY + 105} />
    </g>
  );
};

// ---------- s07 · cierre ----------
const Pan: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${TOPE})`}>
    <ellipse cx={0} cy={6} rx={110} ry={12} fill="#000" opacity={0.3} />
    <path d="M-110 0 Q-120 -90 -40 -100 Q0 -110 40 -100 Q120 -90 110 0 Z" fill="#D49A4E" />
    {[-50, 0, 50].map((d) => <path key={d} d={`M${d - 20} -84 q20 -14 40 0`} stroke="#A86A2A" strokeWidth={6} fill="none" strokeLinecap="round" />)}
  </g>
);
const Arepa: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${TOPE})`}>
    <ellipse cx={0} cy={6} rx={100} ry={12} fill="#000" opacity={0.3} />
    <ellipse cx={0} cy={-26} rx={100} ry={28} fill="#F2DDA0" />
    <ellipse cx={0} cy={-38} rx={96} ry={20} fill="#F8E8B8" />
    {[-50, -10, 30, 60].map((d, i) => <ellipse key={i} cx={d} cy={-40 + (i % 2) * 6} rx={12} ry={5} fill="#C9923A" opacity={0.7} />)}
  </g>
);
const S07: React.FC<{ t: number }> = ({ t }) => (
  <Cierre t={t} s={G7.s} e={G7.e} cta={{ at: G7.gua, tipo: "guardar" }} preg={G7.preg}
    op1={{ at: G7.pan, texto: "PAN", fondo: "#FFD9A8" }} op2={{ at: G7.are, texto: "AREPA", fondo: "#FFF0B8" }}
    plato={<PlatoF x={540} y={TOPE - 56} ancho={400}><g transform="translate(0 -24)"><Tortilla r={135} /></g></PlatoF>}
    lados={<>
      {t > G7.pan - 0.2 && <Apoyado x={210} m={salto(t, G7.pan)} s={pop(t, G7.pan, 0.35)}><Pan x={210} /></Apoyado>}
      {t > G7.are - 0.2 && <Apoyado x={870} m={salto(t, G7.are)} s={pop(t, G7.are, 0.35)}><Arepa x={870} /></Apoyado>}
    </>} />
);

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.hue, v: 0.6 }, { s: "pop", t: G1.sei, v: 0.6 }, { s: "pop", t: G1.esp, v: 0.6 }, { s: "dings", t: G1.des, v: 0.4 }, { s: "pop", t: G1.hig, v: 0.5 }, { s: "pop", t: G1.hus, v: 0.5 },
  { s: "plato", t: G2.s + 0.2, v: 0.5 }, { s: "toque", t: G2.bat + 0.35, v: 0.6 }, { s: "toque", t: G2.bat + 0.7, v: 0.6 }, { s: "pop", t: G2.dos, v: 0.6 }, { s: "remover", t: G2.hue + 0.1, v: 0.7 }, { s: "pop", t: G2.piz, v: 0.5 }, { s: "rallar", t: G2.sal, v: 0.3 },
  ...Array.from({ length: 6 }, (_, i) => ({ s: "corte" as Sfx, t: lerp(G3.ceb, G3.pun - 0.1, (i + 0.5) / 6), v: 0.5 })), { s: "pop", t: G3.ceb, v: 0.5 }, { s: "pop", t: G3.pun, v: 0.6 }, ...Array.from({ length: 6 }, (_, i) => ({ s: "corte" as Sfx, t: lerp(G3.esp - 0.1, G3.fin + 0.3, (i + 0.5) / 6), v: 0.5 })),
  { s: "plato", t: G4.s + 0.2, v: 0.5 }, { s: "chisporroteo", t: G4.sal + 0.3, v: 0.7 }, { s: "pop", t: G4.got, v: 0.5 }, { s: "chisporroteo", t: G4.ace + 0.3, v: 0.6 },
  { s: "pop", t: G5.hue, v: 0.6 }, { s: "chorrito", t: G5.hue, v: 0.7 }, { s: "chisporroteo", t: G5.hue + 0.3, v: 0.6 }, { s: "click", t: G5.tap + 0.25, v: 0.6 }, { s: "tic", t: G5.min, v: 0.5 }, { s: "whoosh", t: G5.vue - 0.1, v: 0.5 }, { s: "plato", t: G5.vue + 0.45, v: 0.5 }, { s: "ding", t: G5.vue + 0.5, v: 0.5 },
  { s: "pop", t: G6.col, v: 0.6 }, { s: "whoosh", t: G6.col + 0.1, v: 0.4 }, { s: "pop", t: G6.hig, v: 0.5 }, { s: "whoosh", t: G6.b - 0.1, v: 0.4 }, { s: "pop", t: G6.vit, v: 0.6 }, { s: "toque", t: G6.hue, v: 0.6 },
  { s: "ding", t: G7.s + 0.15, v: 0.5 }, { s: "pop", t: G7.gua, v: 0.5 }, { s: "click", t: G7.gua + 0.25, v: 0.6 }, { s: "pop", t: G7.pan, v: 0.6 }, { s: "pop", t: G7.are, v: 0.6 },
];
