// Agua de coco con limón y hierbabuena · FORMATO B. Una jarra de vidrio que se llena paso a paso; «en tu cuerpo» con los riñones (agua)
// y el corazón (potasio → presión normal).
import React from "react";
import { Chip, VasoAlto, Jarra, ChorroF, Listo, F, TOPE, mezcla, V, esc, k, io, outC, lerp, pop, rnd, clamp } from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Anatomia, camara } from "../../formato/anatomia";
import { Cierre } from "../../formato/cierre";
import type { Sfx } from "../../Video";

const COCO = "#5E8A2E", COCO_LUZ = "#86B04A", COCO_CAFE = "#7A4E2A", COCO_BLANCO = "#FBF7EE", AGUA_COCO = "#EEF4E2";
const LIMON = "#9CCB3B", LIMON_PULPA = "#E6F2A0", MENTA = "#2F9A4A", MENTA_OSC = "#1F6B34", PLATANO = "#F6D046", PLATANO_OSC = "#C9A228";
const CY = 190;

export const COLORES: Record<string, string> = { s01: "#1F8A9A", s02: "#2E7BD6", s03: "#2FA05A", s04: "#6A3FC9", s05: "#C9457A", s06: "#123058", s07: "#E07A2E" };
export const CORTE_SECO: string[] = [];

// ---------- piezas ----------
const Coco: React.FC<{ x: number; s?: number; abierto?: boolean; rot?: number; y?: number }> = ({ x, s = 1, abierto = true, rot = 0, y = TOPE }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={110} ry={13} fill="#000" opacity={0.3} />
    <path d="M-110 -110 C-110 -40 -70 0 0 0 C70 0 110 -40 110 -110 C110 -190 60 -230 0 -236 C-60 -230 -110 -190 -110 -110Z" fill={COCO} />
    <path d="M-80 -170 C-96 -130 -98 -80 -80 -40" stroke={COCO_LUZ} strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.7} />
    {abierto && <><ellipse cx={0} cy={-226} rx={56} ry={16} fill={COCO_BLANCO} /><ellipse cx={0} cy={-226} rx={40} ry={10} fill={AGUA_COCO} /></>}
    {!abierto && <path d="M-20 -236 L20 -236 L0 -256Z" fill={COCO_LUZ} />}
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
const Limon: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={70} ry={10} fill="#000" opacity={0.3} />
    <ellipse cx={0} cy={-60} rx={74} ry={60} fill={LIMON} />
    <path d="M70 -60 l14 -4 l-12 -6Z M-70 -60 l-14 -4 l12 -6Z" fill="#7FAE2A" />
    <ellipse cx={-26} cy={-84} rx={20} ry={10} fill="#fff" opacity={0.3} />
  </g>
);
const MedioLimon: React.FC<{ r?: number }> = ({ r = 60 }) => (
  <g>
    <path d={`M${-r} 0 A${r} ${r} 0 0 0 ${r} 0 Z`} fill={LIMON} />
    <ellipse cx={0} cy={0} rx={r} ry={r * 0.3} fill="#7FAE2A" />
    <ellipse cx={0} cy={0} rx={r * 0.88} ry={r * 0.24} fill={LIMON_PULPA} />
  </g>
);
const HojaMenta: React.FC<{ x: number; y: number; rot?: number; s?: number; c?: string }> = ({ x, y, rot = 0, s = 1, c = MENTA }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 0 C-26 -14 -28 -54 0 -76 C28 -54 26 -14 0 0Z" fill={c} />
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
/** jarra de vidrio grande de pie en la encimera (base y = TOPE). children dentro, recortado al vidrio */
const JA = 420, JW = 250;
const JarraVidrio: React.FC<{ x: number; nivel: number; color: string; id: string; children?: React.ReactNode }> = ({ x, nivel, color, id, children }) => (
  <g transform={`translate(${x} ${TOPE})`}>
    <defs><clipPath id={id}><path d={`M${-JW / 2} ${-JA} L${JW / 2} ${-JA} L${JW / 2 - 14} 0 L${-JW / 2 + 14} 0 Z`} /></clipPath></defs>
    <ellipse cx={0} cy={6} rx={JW / 2 + 10} ry={14} fill="#000" opacity={0.3} />
    <g clipPath={`url(#${id})`}>
      <rect x={-JW} y={-JA * 0.94 * clamp(nivel)} width={JW * 2} height={JA} fill={color} opacity={0.9} />
      {nivel > 0.02 && <rect x={-JW} y={-JA * 0.94 * clamp(nivel)} width={JW * 2} height={8} fill="#fff" opacity={0.35} />}
      {children}
    </g>
    <path d={`M${-JW / 2} ${-JA} L${JW / 2} ${-JA} L${JW / 2 + 22} ${-JA - 26} L${JW / 2 + 30} ${-JA - 10} L${JW / 2 - 14} 0 L${-JW / 2 + 14} 0 Z`} fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={6} />
    <path d={`M${-JW / 2 + 4} ${-JA + 60} q-80 10 -74 130 q4 110 80 130`} stroke={F.vidrioBorde} strokeWidth={20} fill="none" opacity={0.75} />
    <path d={`M${JW / 2 - 40} ${-JA + 30} L${JW / 2 - 52} -40`} stroke="#fff" strokeWidth={10} opacity={0.3} strokeLinecap="round" />
  </g>
);
const Mortero: React.FC<{ x: number; t: number; machaca: number; hojas: number }> = ({ x, t, machaca, hojas }) => {
  const golpe = machaca > 0 && machaca < 1 ? Math.abs(Math.sin(t * 14)) : 0;
  return (
    <g transform={`translate(${x} ${TOPE})`}>
      <ellipse cx={0} cy={6} rx={130} ry={14} fill="#000" opacity={0.3} />
      {hojas > 0 && [-50, -20, 10, 40].map((d, i) => <HojaMenta key={i} x={d} y={-120 + 20 * machaca} rot={i * 50 - 70} s={1.1 - 0.4 * machaca} c={mezcla(MENTA, MENTA_OSC, machaca)} />)}
      <path d="M-130 -130 Q-120 0 -60 0 L60 0 Q120 0 130 -130 Z" fill="#8C8F96" />
      <rect x={-136} y={-138} width={272} height={18} rx={9} fill="#6E7178" />
      <g transform={`translate(30 ${-230 + 80 * golpe - (1 - Math.min(1, machaca * 8)) * 100}) rotate(18)`} opacity={machaca > 0 && machaca < 1 ? 1 : 0}>
        <rect x={-18} y={-180} width={36} height={190} rx={18} fill="#A9ACB3" />
        <ellipse cx={0} cy={10} rx={30} ry={22} fill="#A9ACB3" />
      </g>
    </g>
  );
};

// ---------- momentos ----------
const G1 = { vas: W("s01a", "vaso"), coc: W("s01a", "coco"), pot: W("s01a", "potasio"), pla: W("s01a", "plátano."), lim: W("s01b", "limón"), hie: W("s01b", "hierbabuena"), vac: W("s01b", "vacaciones.") };
const G2 = { s: esc("s02").s, vie: W("s02a", "vierte"), dos: W("s02a", "dos"), coc: W("s02a", "coco"), jar: W("s02a", "jarra."), fin: V("s02a").e, e: esc("s02").e };
const G3 = { s: esc("s03").s, exp: W("s03a", "exprime"), lim: W("s03a", "limón"), ent: W("s03a", "entero."), fin: V("s03a").e, e: esc("s03").e };
const G4 = { s: esc("s04").s, mac: W("s04a", "machaca"), hoj: W("s04a", "hojas"), hie: W("s04a", "hierbabuena"), ech: W("s04a", "échalas."), fin: V("s04a").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, ana: W("s05a", "añade"), hie: W("s05a", "hielo,"), rem: W("s05a", "remueve"), sir: W("s05a", "sirve."), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, agu: W("s06a", "agua"), rin: W("s06a", "riñones"), ori: W("s06a", "orina."), b: V("s06b").s, pot: W("s06b", "potasio"), pre: W("s06b", "presión"), e: esc("s06").e };
const G7 = { s: esc("s07").s, gua: W("s07a", "guárdala"), cal: W("s07a", "calor."), preg: V("s07b").s, hie: W("s07b", "hielo"), nat: W("s07b", "natural?"), e: esc("s07").e };

// nivel y color de la jarra a lo largo del vídeo
const nivelJ = (t: number) => 0.34 * outC(k(t, G2.vie + 0.1, G2.coc)) + 0.34 * outC(k(t, G2.coc, G2.fin + 0.3)) + 0.04 * outC(k(t, G3.lim, G3.fin)) + 0.06 * outC(k(t, G5.hie, G5.hie + 0.6)) - 0.18 * outC(k(t, G5.sir, G5.fin + 0.4));
const colorJ = (t: number) => mezcla(AGUA_COCO, "#E6F0C8", io(k(t, G3.lim, G3.fin)));
const HOJAS_J = (() => { const R = rnd(13); return Array.from({ length: 7 }, (_, i) => ({ x: (R() - 0.5) * 180, rot: R() * 360, o: i / 7, prof: R() })); })();
const CUBOS = [[-60, 0], [40, 1], [-10, 2], [70, 3], [-80, 4]] as const;
/** contenido de la jarra: hojas de hierbabuena y cubos de hielo, flotando en su sitio */
const Dentro: React.FC<{ t: number }> = ({ t }) => {
  const top = -JA * 0.94 * nivelJ(t);
  const giro = t > G5.rem ? (t - G5.rem) * 4 * (1 - k(t, G5.sir, G5.sir + 0.4)) : 0;
  return (
    <g>
      {HOJAS_J.map((h, i) => {
        const a = G4.ech + h.o * 0.4, u = outC(k(t, a, a + 0.45));
        if (u <= 0) return null;
        const yy = lerp(-JA - 400, top + 40 + h.prof * 140, u) + 6 * Math.sin(t * 2 + i);
        return <HojaMenta key={i} x={h.x * Math.cos(giro + i)} y={yy} rot={h.rot + giro * 60} s={0.8} />;
      })}
      {CUBOS.map(([x, i]) => {
        const a = G5.hie + i * 0.1, u = outC(k(t, a, a + 0.4));
        if (u <= 0) return null;
        const y = lerp(-JA - 500, top + 10 + (i % 3) * 30, u) + (u >= 1 ? 4 * Math.sin(t * 2 + i) : 0);
        return <rect key={i} x={x * Math.cos(giro * 0.7 + i) - 34} y={y - 30} width={68} height={62} rx={12} fill="#fff" opacity={0.55} transform={`rotate(${i * 17 + giro * 40} ${x} ${y})`} />;
      })}
    </g>
  );
};

// ---------- s01 · gancho: el coco con el plátano al lado; luego limón y hierbabuena ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const z = io(k(t, V("s01b").s - 0.2, V("s01b").s + 0.4));
  return (
    <g>
      <Cam cx={540} s={lerp(1.5, 1.3, z) * (1 + 0.015 * Math.sin(t * 0.9))}>
        <Halo x={540} y={TOPE - 200} r={400} id="h1" color="#D6F4FF" />
        <Apoyado x={460} m={salto(t, G1.coc)}><Coco x={460} s={1.1} /><path d={`M${460 + 10} ${TOPE - 250} L${460 + 60} ${TOPE - 420}`} stroke="#FF6A8A" strokeWidth={14} strokeLinecap="round" /></Apoyado>
        <Apoyado x={760} m={salto(t, G1.pla)} s={pop(t, G1.pla - 0.2, 0.35)}><Platano x={760} s={0.95} /></Apoyado>
        {t > G1.lim - 0.3 && <Apoyado x={240} m={salto(t, G1.lim)} s={pop(t, G1.lim - 0.15, 0.35)}><Limon x={240} s={1.0} /></Apoyado>}
        {t > G1.hie - 0.3 && <Apoyado x={850} m={salto(t, G1.hie)} s={pop(t, G1.hie - 0.15, 0.35)}><Ramita x={850} s={0.9} /></Apoyado>}
        <Destellos t={t} at={G1.vac} x={540} y={TOPE - 200} r={300} n={10} color="#FFF4C0" seed={3} />
      </Cam>
      <Chip t={t} at={G1.pot} texto="POTASIO" y={CY} hasta={V("s01b").s - 0.05} />
      <Chip t={t} at={G1.pla} texto="= 1 PLÁTANO" y={CY + 105} hasta={V("s01b").s - 0.05} />
      <Chip t={t} at={G1.lim} texto="LIMÓN" x={330} y={CY} />
      <Chip t={t} at={G1.hie} texto="HIERBABUENA" x={720} y={CY} />
    </g>
  );
};

// ---------- s02 · dos vasos de agua de coco a la jarra ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const jar = cae(t, G2.s - 0.25, 1000);
  const v1 = io(k(t, G2.vie - 0.3, G2.vie + 0.05)) * (1 - io(k(t, G2.coc - 0.15, G2.coc + 0.1)));
  const v2 = io(k(t, G2.coc - 0.1, G2.coc + 0.15)) * (1 - io(k(t, G2.fin + 0.3, G2.fin + 0.55)));
  const vaso = v2 > 0 ? v2 : v1, u = v2 > 0 ? k(t, G2.coc, G2.fin + 0.3) : k(t, G2.vie + 0.1, G2.coc);
  return (
    <g>
      <Cam cx={540} s={1.45 * (1 + 0.05 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 240} r={430} id="h2" color="#D6E8FF" />
        {jar.vis && <Apoyado x={540} m={jar}><JarraVidrio x={540} nivel={nivelJ(t)} color={colorJ(t)} id="j2"><Dentro t={t} /></JarraVidrio></Apoyado>}
        {vaso > 0 && <Jarra x={lerp(1300, 820, vaso)} y={TOPE - 520} giro={105 * vaso} nivel={1 - u} color={AGUA_COCO} ancho={130} alto={180} />}
        {vaso > 0.85 && u > 0 && u < 1 && <ChorroF x1={660} y1={TOPE - 480} x2={560} y2={TOPE - 60} u={u} color={AGUA_COCO} ancho={26} />}
        <Coco x={810} s={0.55} />
      </Cam>
      <Chip t={t} at={G2.dos} texto="2 VASOS DE AGUA DE COCO" y={CY} />
    </g>
  );
};

// ---------- s03 · se exprime un limón entero ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const m1 = io(k(t, G3.exp - 0.3, G3.exp + 0.05)) * (1 - io(k(t, G3.lim + 0.3, G3.lim + 0.55)));
  const m2 = io(k(t, G3.lim + 0.3, G3.lim + 0.55)) * (1 - io(k(t, G3.fin + 0.2, G3.fin + 0.5)));
  const lim = Math.max(m1, m2);
  const apr = m2 > 0 ? k(t, G3.lim + 0.55, G3.fin + 0.2) : k(t, G3.exp + 0.05, G3.lim + 0.3);
  return (
    <g>
      <Cam cx={540} s={1.6 * (1 + 0.04 * io(k(t, G3.s, G3.e)))}>
        <Halo x={540} y={TOPE - 240} r={430} id="h3" color="#E8FFD0" />
        <JarraVidrio x={540} nivel={nivelJ(t)} color={colorJ(t)} id="j3"><Dentro t={t} /></JarraVidrio>
        {lim > 0 && <g transform={`translate(${lerp(1150, 540, lim)} ${TOPE - 472}) scale(${1 - 0.25 * Math.sin(Math.PI * clamp(apr * 2)) * (apr < 1 ? 1 : 0)} 1) rotate(180)`}><MedioLimon r={56} /></g>}
        {apr > 0 && apr < 1 && Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={540 + (i % 3 - 1) * 14} cy={TOPE - 445 + ((t * 700 + i * 60) % 110)} rx={5} ry={9} fill={LIMON_PULPA} />)}
        {[t > G3.lim + 0.35, t > G3.fin + 0.25].map((v, i) => v && <g key={i} transform={`translate(${330 + i * 80} ${TOPE - 8}) scale(0.55)`}><MedioLimon r={70} /></g>)}
      </Cam>
      <Chip t={t} at={G3.lim} texto="1 LIMÓN ENTERO" y={CY} />
    </g>
  );
};

// ---------- s04 · se machaca la hierbabuena en el mortero y se echa a la jarra ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const mor = cae(t, G4.s - 0.25, 900);
  const mac = k(t, G4.mac, G4.ech - 0.1);
  const cuch = io(k(t, G4.ech - 0.3, G4.ech)) * (1 - io(k(t, G4.ech + 0.5, G4.ech + 0.8)));
  return (
    <g>
      <Cam cx={480} s={1.4 * (1 + 0.05 * io(k(t, G4.s, G4.e)))}>
        <Halo x={460} y={TOPE - 200} r={430} id="h4" color="#EBDDFF" />
        <JarraVidrio x={660} nivel={nivelJ(t)} color={colorJ(t)} id="j4"><Dentro t={t} /></JarraVidrio>
        {mor.vis && <Apoyado x={300} m={mor}><Mortero x={300} t={t} machaca={mac} hojas={t < G4.ech + 0.1 ? 1 : 0} /></Apoyado>}
        {cuch > 0 && (
          <g transform={`translate(${lerp(300, 640, cuch)} ${TOPE - 300 - 260 * Math.sin(Math.PI * cuch)}) rotate(${-40 * cuch})`}>
            <rect x={0} y={-10} width={240} height={20} rx={10} fill="#C9CED5" />
            <ellipse cx={-20} cy={0} rx={56} ry={30} fill={F.aceroLuz} />
            {cuch < 0.8 && [-30, -10, 10].map((d) => <HojaMenta key={d} x={-20 + d} y={-6} rot={80} s={0.6} c={MENTA_OSC} />)}
          </g>
        )}
      </Cam>
      <Chip t={t} at={G4.hoj} texto="HOJAS DE HIERBABUENA" y={CY} hasta={G4.ech - 0.05} />
      <Chip t={t} at={G4.ech} texto="A LA JARRA" y={CY} />
    </g>
  );
};

// ---------- s05 · hielo, se remueve y se sirve ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const cuch = io(k(t, G5.rem - 0.35, G5.rem)) * (1 - io(k(t, G5.sir - 0.2, G5.sir + 0.1)));
  const vaso = cae(t, G5.sir - 0.5, 800);
  const vierte = io(k(t, G5.sir - 0.1, G5.sir + 0.25)) * (1 - io(k(t, G5.fin + 0.4, G5.fin + 0.7)));
  const lleno = k(t, G5.sir + 0.1, G5.fin + 0.4);
  return (
    <g>
      <Cam cx={lerp(540, 600, io(k(t, G5.sir - 0.4, G5.sir)))} s={1.4 * (1 + 0.04 * io(k(t, G5.s, G5.e)))}>
        <Halo x={540} y={TOPE - 240} r={430} id="h5" color="#FFE0EE" />
        <g transform={`translate(${-120 * vierte} ${0}) rotate(${-28 * vierte} 540 ${TOPE - 380})`}><JarraVidrio x={540} nivel={nivelJ(t)} color={colorJ(t)} id="j5"><Dentro t={t} /></JarraVidrio></g>
        {cuch > 0 && <g transform={`translate(${540 + 60 * Math.sin((t - G5.rem) * 9)} ${TOPE - 120 - (1 - cuch) * 600})`}><rect x={-8} y={-480} width={16} height={460} rx={8} fill="#C9CED5" /><ellipse cx={0} cy={-14} rx={20} ry={30} fill={F.aceroLuz} /></g>}
        {vaso.vis && <Apoyado x={820} m={vaso}><VasoAlto x={820} alto={360} nivel={0.8 * outC(lleno)} color={colorJ(t)} hielo={lleno > 0.4} id="v5" /></Apoyado>}
        {vierte > 0.8 && lleno > 0 && lleno < 1 && <ChorroF x1={700} y1={TOPE - 470} x2={820} y2={TOPE - 60} u={lleno} color={colorJ(t)} ancho={24} />}
        <Listo t={t} at={G5.fin + 0.3} x={820} y={TOPE - 220} />
      </Cam>
      <Chip t={t} at={G5.hie} texto="HIELO" y={CY} hasta={G5.rem - 0.05} />
      <Chip t={t} at={G5.rem} texto="REMUEVE" y={CY} hasta={G5.sir - 0.05} />
      <Chip t={t} at={G5.sir} texto="¡A SERVIR!" y={CY} />
    </g>
  );
};

// ---------- s06 · en tu cuerpo: riñones (agua) y corazón (potasio, presión) ----------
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
        <Anatomia t={t} foco={foco} activo={{ rinones: rin, corazon: cor }} rin={{ at: G6.agu, color: "#BFE3F7" }} cor={{ at: G6.pot, color: PLATANO }} />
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
    op1={{ at: G7.hie, texto: "CON HIELO", fondo: "#CFEFFF" }} op2={{ at: G7.nat, texto: "NATURAL", fondo: "#E6F4C8" }}
    plato={<VasoAlto x={540} y={TOPE - 56} alto={440} nivel={0.84} color="#E6F0C8" pajita hielo id="v7" />}
    lados={<>
      <Apoyado x={200} m={salto(t, G7.hie)} s={pop(t, G7.s + 0.2, 0.35)}><Coco x={200} s={0.62} /></Apoyado>
      <Apoyado x={880} m={salto(t, G7.nat)} s={pop(t, G7.s + 0.35, 0.35)}><Ramita x={880} s={0.9} /></Apoyado>
    </>} />
);

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.coc, v: 0.6 }, { s: "pop", t: G1.pot, v: 0.6 }, { s: "pop", t: G1.pla, v: 0.6 }, { s: "pop", t: G1.lim, v: 0.6 }, { s: "pop", t: G1.hie, v: 0.6 }, { s: "dings", t: G1.vac, v: 0.4 },
  { s: "plato", t: G2.s + 0.2, v: 0.5 }, { s: "chorrito", t: G2.vie + 0.1, v: 0.8 }, { s: "pop", t: G2.dos, v: 0.6 }, { s: "chorrito", t: G2.coc + 0.05, v: 0.8 },
  { s: "pop", t: G3.lim, v: 0.6 }, { s: "chorrito", t: G3.exp + 0.1, v: 0.3 }, { s: "chorrito", t: G3.lim + 0.6, v: 0.3 },
  { s: "plato", t: G4.s + 0.2, v: 0.5 }, ...Array.from({ length: 5 }, (_, i) => ({ s: "toque" as Sfx, t: lerp(G4.mac, G4.ech - 0.2, (i + 0.5) / 5), v: 0.5 })), { s: "pop", t: G4.hoj, v: 0.6 }, { s: "whoosh", t: G4.ech, v: 0.4 }, { s: "pop", t: G4.ech + 0.4, v: 0.5 },
  ...[0, 1, 2, 3, 4].map((i) => ({ s: "tic" as Sfx, t: G5.hie + 0.35 + i * 0.1, v: 0.6 })), { s: "pop", t: G5.hie, v: 0.6 }, { s: "remover", t: G5.rem, v: 0.7 }, { s: "chorrito", t: G5.sir + 0.15, v: 0.8 }, { s: "ding", t: G5.fin + 0.3, v: 0.6 },
  { s: "pop", t: G6.agu, v: 0.6 }, { s: "whoosh", t: G6.agu + 0.1, v: 0.4 }, { s: "pop", t: G6.rin, v: 0.5 }, { s: "whoosh", t: G6.b, v: 0.4 }, { s: "pop", t: G6.pot, v: 0.6 }, { s: "toque", t: G6.pre, v: 0.6 },
  { s: "ding", t: G7.s + 0.15, v: 0.5 }, { s: "pop", t: G7.gua, v: 0.5 }, { s: "click", t: G7.gua + 0.25, v: 0.6 }, { s: "pop", t: G7.hie, v: 0.6 }, { s: "pop", t: G7.nat, v: 0.6 },
];
