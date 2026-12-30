// Agua fresca de sandía, pepino y limón · FORMATO B (sin presentador). Un protagonista por paso sobre la mesa, luz de
// color por paso, subtítulos sobre la madera, etiquetas arriba y la parte del cuerpo (riñones y corazón) al final.
// Todo es función pura de t y cada momento sale de la palabra que se dice (W).
import React from "react";
import {
  Chip, Licuadora, LIC_FONDO, VasoAlto, Jarra, ChorroF, CaeF, TablaF, Colador, Listo, F, TOPE, mezcla,
  C, FONT_SANS, V, esc, k, io, outC, lerp, pop, rnd, clamp, vaiven,
} from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Anatomia, camara } from "../../formato/anatomia";
import type { Sfx } from "../../Video";

const ROJO = "#E8414F", ROJO_LUZ = "#F26B76", CORTEZA = "#2F7D3A", CORTEZA_OSC = "#1F5A28", CORTEZA_CLARA = "#BFE3A0";
const PEPINO = "#3E8A3A", PEPINO_OSC = "#2B6A2A", PEPINO_PULPA = "#D6EDB0", PEPINO_SEM = "#EEF7D8";
const LIMON = "#F6D43B", LIMON_OSC = "#E2B520", LIMON_PULPA = "#FFF2A6";
const MEZCLA = "#F48A95", LIGERA = "#F9AEB5", AGUA = "#BFE3F7", MENTA = "#3FA65A", JENGIBRE = "#D9B27A";
const CY = 190; // etiquetas: en pantalla quedan a ~460, en la pared de color

export const COLORES: Record<string, string> = {
  s01: "#1F8A7A", s02: "#D2456B", s03: "#2FA05A", s04: "#6A3FC9", s05: "#2E7BD6",
  s06: "#E07A2E", s07: "#123058", s08: "#1F8A9A", s09: "#C9457A",
};
export const CORTE_SECO = ["s05"];

// ---------- piezas (de perfil, apoyadas en y = 0) ----------
/** media sandía con la cara cortada hacia la cámara; `agua` 0..1 sube un nivel de agua dentro de la pulpa */
const SandiaMitad: React.FC<{ x: number; r?: number; agua?: number; t?: number; id: string }> = ({ x, r = 170, agua = 0, t = 0, id }) => {
  const R = rnd(5), rp = r * 0.84;
  return (
    <g transform={`translate(${x} ${TOPE})`}>
      <ellipse cx={0} cy={6} rx={r * 1.05} ry={14} fill="#000" opacity={0.3} />
      <path d={`M${-r} 0 A${r} ${r} 0 0 1 ${r} 0 Z`} fill={CORTEZA} />
      <path d={`M${-r * 0.93} 0 A${r * 0.93} ${r * 0.93} 0 0 1 ${r * 0.93} 0 Z`} fill={CORTEZA_CLARA} />
      <defs><clipPath id={id}><path d={`M${-rp} 0 A${rp} ${rp} 0 0 1 ${rp} 0 Z`} /></clipPath></defs>
      <path d={`M${-rp} 0 A${rp} ${rp} 0 0 1 ${rp} 0 Z`} fill={ROJO} />
      <g clipPath={`url(#${id})`}>
        <ellipse cx={-rp * 0.3} cy={-rp * 0.6} rx={rp * 0.5} ry={rp * 0.3} fill={ROJO_LUZ} opacity={0.6} />
        {agua > 0 && (
          <path d={`M${-rp} ${-rp * agua + 8 * Math.sin(t * 5)} Q${-rp / 2} ${-rp * agua - 14} 0 ${-rp * agua + 4 * Math.sin(t * 4)} T${rp} ${-rp * agua} L${rp} 4 L${-rp} 4 Z`} fill={AGUA} opacity={0.55} />
        )}
      </g>
      {Array.from({ length: 14 }, (_, i) => {
        const a = Math.PI * (0.12 + 0.76 * R()), d = rp * (0.35 + 0.45 * R());
        const sx = Math.cos(a) * d, sy = -Math.sin(a) * d;
        return <ellipse key={i} cx={sx} cy={sy} rx={5} ry={9} fill="#2A1A14" transform={`rotate(${90 - (a * 180) / Math.PI} ${sx} ${sy})`} />;
      })}
      <path d={`M${-r * 0.85} -10 A${r * 0.85} ${r * 0.85} 0 0 1 ${-r * 0.2} ${-r * 0.82}`} stroke="#fff" strokeWidth={8} fill="none" opacity={0.25} strokeLinecap="round" />
    </g>
  );
};
/** pepino tumbado de perfil (base en y=0). `pelado` 0..1: la piel se va quitando de derecha a izquierda */
const LARGO = 400, ALTO = 86;
const Pepino: React.FC<{ pelado?: number; limite?: number; id: string }> = ({ pelado = 0, limite = 999, id }) => {
  const forma = `M${-LARGO / 2 + 40} ${-ALTO} L${LARGO / 2 - 40} ${-ALTO} Q${LARGO / 2} ${-ALTO} ${LARGO / 2} ${-ALTO / 2} Q${LARGO / 2} 0 ${LARGO / 2 - 40} 0 L${-LARGO / 2 + 40} 0 Q${-LARGO / 2} 0 ${-LARGO / 2} ${-ALTO / 2} Q${-LARGO / 2} ${-ALTO} ${-LARGO / 2 + 40} ${-ALTO} Z`;
  const corte = lerp(LARGO / 2 + 10, -LARGO / 2 - 10, pelado);
  const R = rnd(9);
  return (
    <g>
      <defs>
        <clipPath id={`${id}r`}><rect x={-300} y={-200} width={300 + limite} height={260} /></clipPath>
        <clipPath id={`${id}p`}><rect x={corte} y={-200} width={600} height={260} /></clipPath>
        <clipPath id={`${id}c`}><rect x={-400} y={-200} width={400 + corte} height={260} /></clipPath>
      </defs>
      <g clipPath={`url(#${id}r)`}>
        <g clipPath={`url(#${id}p)`}>
          <path d={forma} fill={PEPINO_PULPA} stroke="#B9D88C" strokeWidth={4} />
          <path d={`M${-LARGO / 2 + 30} ${-ALTO * 0.7} L${LARGO / 2 - 30} ${-ALTO * 0.7}`} stroke="#fff" strokeWidth={8} opacity={0.4} strokeLinecap="round" />
        </g>
        <g clipPath={`url(#${id}c)`}>
          <path d={forma} fill={PEPINO} />
          {[0.3, 0.55, 0.8].map((f) => <path key={f} d={`M${-LARGO / 2 + 30} ${-ALTO * f} L${LARGO / 2 - 30} ${-ALTO * f}`} stroke={PEPINO_OSC} strokeWidth={6} opacity={0.5} />)}
          {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={-LARGO / 2 + 40 + R() * (LARGO - 80)} cy={-ALTO * (0.15 + 0.7 * R())} r={3} fill="#A8D08A" opacity={0.7} />)}
          <path d={`M${-LARGO / 2 + 30} ${-ALTO * 0.78} L${LARGO / 2 - 30} ${-ALTO * 0.78}`} stroke="#fff" strokeWidth={8} opacity={0.2} strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
};
const RodajaPepino: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 30, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse rx={r} ry={r * 0.9} fill="#B9D88C" />
    <ellipse rx={r * 0.9} ry={r * 0.8} fill={PEPINO_PULPA} />
    {Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={Math.cos(i * 1.05) * r * 0.38} cy={Math.sin(i * 1.05) * r * 0.34} rx={3.5} ry={2} fill={PEPINO_SEM} transform={`rotate(${i * 60})`} />)}
  </g>
);
const Limon: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={80} ry={11} fill="#000" opacity={0.3} />
    <ellipse cx={0} cy={-62} rx={86} ry={62} fill={LIMON} />
    <path d="M86 -62 L102 -66 L102 -56 Z" fill={LIMON_OSC} />
    <path d="M-86 -62 L-100 -66 L-100 -56 Z" fill={LIMON_OSC} />
    <ellipse cx={-30} cy={-90} rx={30} ry={14} fill="#fff" opacity={0.35} />
  </g>
);
const MedioLimon: React.FC<{ r?: number }> = ({ r = 60 }) => (
  <g>
    <path d={`M${-r} 0 A${r} ${r} 0 0 1 ${r} 0 Z`} fill={LIMON} transform="scale(1 -1)" />
    <ellipse cx={0} cy={0} rx={r} ry={r * 0.28} fill={LIMON_OSC} />
    <ellipse cx={0} cy={0} rx={r * 0.9} ry={r * 0.24} fill={LIMON_PULPA} />
  </g>
);
const Hoja: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-30 0 Q0 -22 30 0 Q0 22 -30 0Z" fill={MENTA} />
    <path d="M-26 0 L26 0" stroke="#2C7A40" strokeWidth={2.5} />
  </g>
);
const Jengibre: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={70} ry={10} fill="#000" opacity={0.3} />
    <path d="M-70 -20 Q-74 -46 -46 -48 Q-36 -76 -12 -64 Q6 -84 26 -62 Q52 -70 58 -44 Q78 -36 70 -14 Q64 0 40 0 L-50 0 Q-70 0 -70 -20Z" fill={JENGIBRE} />
    {[-40, -6, 30].map((cx) => <path key={cx} d={`M${cx} -10 q6 -14 0 -26`} stroke="#B48A52" strokeWidth={3} fill="none" />)}
  </g>
);
/** jarra grande de vidrio con asa y pico (base en TOPE) */
const Jarron: React.FC<{ x: number; nivel: number; color: string; id: string }> = ({ x, nivel, color, id }) => {
  const forma = "M-120 -380 L110 -380 L140 -404 L148 -390 L125 -360 L105 0 L-105 0 Z";
  return (
    <g transform={`translate(${x} ${TOPE})`}>
      <ellipse cx={0} cy={6} rx={130} ry={14} fill="#000" opacity={0.3} />
      <defs><clipPath id={id}><path d={forma} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>{nivel > 0 && <rect x={-150} y={-370 * nivel} width={300} height={400} fill={color} opacity={0.9} />}</g>
      <path d={forma} fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={6} />
      <path d="M-118 -320 q-70 10 -64 110 q4 90 70 110" stroke={F.vidrioBorde} strokeWidth={18} fill="none" opacity={0.7} />
      <path d="M-90 -350 L-76 -40" stroke="#fff" strokeWidth={10} opacity={0.35} strokeLinecap="round" />
    </g>
  );
};
const Cubo: React.FC<{ x: number; y: number; l?: number; rot?: number }> = ({ x, y, l = 46, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-l / 2} y={-l / 2} width={l} height={l} rx={l * 0.16} fill={ROJO} />
    <rect x={-l / 2 + 5} y={-l / 2 + 5} width={l * 0.45} height={l * 0.22} rx={4} fill={ROJO_LUZ} opacity={0.7} />
    <ellipse cx={l * 0.12} cy={l * 0.1} rx={3} ry={5} fill="#2A1A14" />
  </g>
);
const Cuchillo: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(14)`}>
    <path d="M0 0 L-8 -150 L58 -150 L58 -40 Q40 -8 0 0 Z" fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={3} />
    <rect x={-12} y={-250} width={70} height={104} rx={14} fill="#3B2A20" />
    {[-225, -195, -165].map((yy) => <circle key={yy} cx={23} cy={yy} r={5} fill="#C9CED5" />)}
  </g>
);
const Gotas: React.FC<{ t: number; at: number; dur: number; x: number; y0: number; y1: number; color: string; n?: number; seed?: number }> = ({ t, at, dur, x, y0, y1, color, n = 10, seed = 2 }) => {
  if (t < at || t > at + dur + 0.5) return null;
  const R = rnd(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = at + (i / n) * dur + R() * 0.05, u = k(t, a, a + 0.4);
        if (u <= 0 || u >= 1) return null;
        return <ellipse key={i} cx={x + (R() - 0.5) * 30} cy={lerp(y0, y1, u * u)} rx={6} ry={10} fill={color} />;
      })}
    </g>
  );
};

// ---------- momentos ----------
const G1 = { nov: W("s01a", "noventa"), san: W("s01a", "sandía"), agu: W("s01a", "agua?"), pep: W("s01b", "pepino"), lim: W("s01b", "limón"), hid: W("s01b", "hidrata") };
const G2 = { s: esc("s02").s, cor: W("s02a", "corta"), dos: W("s02a", "dos"), cub: W("s02a", "cubos"), cas: W("s02a", "cáscara"), e: esc("s02").e };
const G3 = { s: esc("s03").s, pel: W("s03a", "pela"), pep: W("s03a", "pepino"), cor: W("s03a", "córtalo"), rod: W("s03a", "rodajas"), fin: V("s03a").e, e: esc("s03").e };
const G4 = { s: esc("s04").s, lic: W("s04a", "licuadora"), jug: W("s04a", "jugo"), lim: W("s04a", "limón"), e: esc("s04").e };
const G5 = { s: esc("s05").s, agu: W("s05a", "agua"), lcu: W("s05a", "licúa"), tre: W("s05a", "treinta"), seg: W("s05a", "segundos"), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, cue: W("s06a", "cuélala"), lig: W("s06a", "ligera"), e: esc("s06").e };
const G7 = { s: esc("s07").s, agu: W("s07a", "agua"), rin: W("s07a", "riñones"), des: W("s07a", "desechos"), ori: W("s07a", "orina"), b: V("s07b").s, pot: W("s07b", "potasio"), pre: W("s07b", "presión"), cor: W("s07b", "corazón"), e: esc("s07").e };
const G8 = { s: esc("s08").s, hie: W("s08a", "hielo"), men: W("s08a", "menta"), fin: V("s08a").e };
const G9 = { s: esc("s09").s, gua: W("s09a", "guárdala"), cal: W("s09a", "calor"), preg: V("s09b").s, men: W("s09b", "menta"), jen: W("s09b", "jengibre") };

// ---------- s01 · gancho: la sandía se llena de agua hasta el 90 %; pepino y limón ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const agua = 0.9 * outC(k(t, G1.nov, G1.agu + 0.2));
  const zoom = io(k(t, G1.nov - 0.2, G1.nov + 0.4)) * (1 - io(k(t, V("s01b").s - 0.1, V("s01b").s + 0.4)));
  const cx = lerp(600, 370, zoom), s = lerp(1.55, 2.1, zoom) * (1 + 0.02 * Math.sin(t * 0.9));
  const gotas = k(t, G1.hid, G1.hid + 0.8);
  return (
    <g>
      <Cam cx={cx} s={s}>
        <Halo x={370} y={TOPE - 120} r={320} u={zoom} id="h1" color="#D6F0FF" />
        <Apoyado x={370} m={salto(t, G1.san)}><SandiaMitad x={370} r={150} agua={agua} t={t} id="sm1" /></Apoyado>
        <Apoyado x={650} m={salto(t, G1.pep)}><g transform={`translate(650 ${TOPE}) scale(0.55)`}><ellipse cx={0} cy={6} rx={200} ry={14} fill="#000" opacity={0.3} /><Pepino id="p1" /></g></Apoyado>
        <Apoyado x={850} m={salto(t, G1.lim)}><Limon x={850} s={0.7} /></Apoyado>
        {gotas > 0 && gotas < 1 && [0, 1, 2, 3, 4, 5].map((i) => {
          const a = -Math.PI / 2 + (i - 2.5) * 0.35, d = 60 + 220 * gotas;
          return <ellipse key={i} cx={560 + Math.cos(a) * d} cy={TOPE - 200 + Math.sin(a) * d * 0.8 + 260 * gotas * gotas} rx={9} ry={14} fill={AGUA} opacity={1 - gotas} />;
        })}
        <Destellos t={t} at={G1.hid} x={560} y={TOPE - 140} r={260} n={8} color="#DFF4FF" seed={3} />
      </Cam>
      <Chip t={t} at={G1.nov + 0.1} texto="90 % AGUA" y={CY} barra={agua / 0.9} hasta={V("s01b").s - 0.05} />
    </g>
  );
};

// ---------- s02 · la rodaja de sandía se corta en cubos y se le quita la cáscara ----------
const RS = 150, RP = RS * 0.84, L = 50;
const CELDAS = (() => {
  const out: { x: number; y: number; dx: number; dy: number; rot: number }[] = [];
  const R = rnd(13);
  for (let cx = -RP + L / 2; cx < RP; cx += L) for (let cy = -L / 2; cy > -RP; cy -= L) {
    if (Math.hypot(cx, cy) < RP - L * 0.45) out.push({ x: cx, y: cy, dx: 0, dy: 0, rot: (R() - 0.5) * 30 });
  }
  // dónde acaba cada cubo: dos filas en la tabla
  out.forEach((c, i) => { const fila = i % 2, col = Math.floor(i / 2); c.dx = -230 + col * (L + 8) + fila * 26 - c.x; c.dy = -L / 2 - fila * (L - 6) - c.y; });
  return out;
})();
const S02: React.FC<{ t: number }> = ({ t }) => {
  const tabla = cae(t, G2.s - 0.2, 900);
  const vert = k(t, G2.cor, G2.cub), hor = k(t, G2.cub, G2.cub + 0.5);
  const sepa = outC(k(t, G2.cub + 0.3, G2.cub + 0.6));
  const sale = io(k(t, G2.cas, G2.cas + 0.45));
  const baja = io(k(t, G2.cas + 0.25, G2.cas + 0.8));
  const nV = Math.floor(vert * 6), nH = Math.floor(hor * 3);
  const kx = lerp(-RP + L, RP - L, clamp(vert)), ky = -RP - 30 + 90 * Math.abs(Math.sin(t * 9));
  return (
    <g>
      <Cam cx={540} s={1.9 * (1 + 0.04 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 140} r={420} id="h2" color="#FFD6E2" />
        {tabla.vis && (
          <Apoyado x={540} m={tabla}>
            <TablaF x={540} ancho={540}>
              <g transform="translate(0 -40)">
                {/* cáscara: sale por la izquierda en «cáscara» */}
                {sale < 1 && (
                  <g transform={`translate(${-sale * 500} ${-Math.sin(Math.PI * sale) * 120})`} opacity={1 - sale * 0.3}>
                    <path d={`M${-RS} 0 A${RS} ${RS} 0 0 1 ${RS} 0 L${RP} 0 A${RP} ${RP} 0 0 0 ${-RP} 0 Z`} fill={CORTEZA} />
                    <path d={`M${-RS * 0.93} 0 A${RS * 0.93} ${RS * 0.93} 0 0 1 ${RS * 0.93} 0 L${RP} 0 A${RP} ${RP} 0 0 0 ${-RP * 0.93} 0 Z`} fill={CORTEZA_CLARA} />
                  </g>
                )}
                {/* pulpa entera hasta que se separan los cubos */}
                {sepa < 1 && (
                  <g opacity={1 - sepa}>
                    <path d={`M${-RP} 0 A${RP} ${RP} 0 0 1 ${RP} 0 Z`} fill={ROJO} />
                    {Array.from({ length: nV }, (_, i) => <line key={`v${i}`} x1={-RP + L * (i + 1)} x2={-RP + L * (i + 1)} y1={0} y2={-RP} stroke="#A8232F" strokeWidth={4} />)}
                    {Array.from({ length: nH }, (_, i) => <line key={`h${i}`} x1={-RP} x2={RP} y1={-L * (i + 1)} y2={-L * (i + 1)} stroke="#A8232F" strokeWidth={4} />)}
                  </g>
                )}
                {sepa > 0 && CELDAS.map((c, i) => <Cubo key={i} x={c.x + c.dx * baja + (c.x / RP) * 10 * sepa} y={c.y + c.dy * baja} l={L - 4} rot={c.rot * baja} />)}
                {vert > 0 && hor < 1 && <Cuchillo x={nH > 0 || vert >= 1 ? RP + 40 : kx} y={vert >= 1 ? -RP - 60 : ky} />}
              </g>
            </TablaF>
          </Apoyado>
        )}
      </Cam>
      <Chip t={t} at={G2.dos} texto="2 TAZAS DE SANDÍA" y={CY} hasta={G2.cas - 0.05} />
      <Chip t={t} at={G2.cas} texto="SIN CÁSCARA" y={CY} />
    </g>
  );
};

// ---------- s03 · el pepino se pela y se corta en rodajas ----------
const CORTES = 6;
const xCorte = (j: number) => 160 - j * 56;
const DT3 = (G3.fin - 0.05 - (G3.cor + 0.1)) / (CORTES - 1);
const tCorte = (j: number) => G3.cor + 0.1 + j * DT3;
const S03: React.FC<{ t: number }> = ({ t }) => {
  const pelado = k(t, G3.pel, G3.cor - 0.1);
  const hechos = Array.from({ length: CORTES }, (_, j) => t >= tCorte(j)).filter(Boolean).length;
  const limite = hechos > 0 ? xCorte(hechos - 1) : 999;
  const sig = Math.min(hechos, CORTES - 1), tc = tCorte(sig);
  const baja = hechos >= CORTES ? 0 : Math.max(0, 1 - Math.abs(t - tc) / (DT3 * 0.45));
  const kx = hechos >= CORTES ? xCorte(CORTES - 1) : lerp(hechos > 0 ? xCorte(hechos - 1) : xCorte(0) + 40, xCorte(sig), io(k(t, tc - DT3 * 0.9, tc - DT3 * 0.35)));
  const entra = io(k(t, G3.cor - 0.4, G3.cor)), sale = io(k(t, tCorte(CORTES - 1) + 0.15, tCorte(CORTES - 1) + 0.5));
  const px = lerp(LARGO / 2, -LARGO / 2, pelado);
  const R = rnd(71);
  return (
    <g>
      <Cam cx={540} s={1.8 * (1 + 0.04 * io(k(t, G3.s, G3.e)))}>
        <Halo x={540} y={TOPE - 120} r={420} id="h3" color="#D8FFD0" />
        <TablaF x={540} ancho={540}>
          <g transform="translate(0 -40) scale(1.2)">
            <Pepino pelado={pelado} limite={limite} id="p3" />
            {/* el pelador va dejando tiras de piel que caen */}
            {pelado > 0 && pelado < 1 && (
              <g transform={`translate(${px} ${-ALTO - 10})`}>
                <rect x={-8} y={-90} width={16} height={70} rx={6} fill="#E0E4EA" stroke={F.aceroOsc} strokeWidth={2} />
                <rect x={-26} y={-24} width={52} height={22} rx={6} fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={2} />
              </g>
            )}
            {Array.from({ length: 7 }, (_, i) => {
              const a = G3.pel + (i / 7) * (G3.cor - 0.1 - G3.pel), u = k(t, a, a + 0.6);
              if (u <= 0 || u >= 1) return null;
              const x0 = lerp(LARGO / 2, -LARGO / 2, i / 7);
              return <path key={i} d="M0 0 q20 -10 34 6 q10 14 -4 22" stroke={PEPINO} strokeWidth={9} fill="none" strokeLinecap="round" transform={`translate(${x0 + 30 * u} ${-ALTO + 140 * u * u}) rotate(${R() * 60 + u * 200})`} opacity={1 - u * 0.5} />;
            })}
            {Array.from({ length: CORTES }, (_, j) => {
              const u = outC(k(t, tCorte(j), tCorte(j) + 0.3));
              if (u <= 0) return null;
              const x = (xCorte(j) + (j ? xCorte(j - 1) : LARGO / 2)) / 2 + 14 * u;
              return <RodajaPepino key={j} x={x} y={lerp(-ALTO / 2, 12, u)} r={30} rot={(1 - u) * 80} />;
            })}
            {entra > 0 && sale < 1 && <Cuchillo x={kx + sale * 300} y={lerp(-220, -10, baja) - (1 - entra) * 600 - sale * 300} />}
          </g>
        </TablaF>
      </Cam>
      <Chip t={t} at={G3.pep} texto="½ PEPINO PELADO" y={CY} hasta={G3.rod - 0.05} />
      <Chip t={t} at={G3.rod} texto="EN RODAJAS" y={CY} />
    </g>
  );
};

// ---------- dentro de la licuadora ----------
const CUBOS_LIC = (() => {
  const R = rnd(23), out: { dx: number; dy: number; rot: number; o: number }[] = [];
  [[-60, -15, 30, 72], [-40, 8, 54], [-56, -10, 36]].forEach((f, fi) => f.forEach((x) => out.push({ dx: x + (R() - 0.5) * 8, dy: -fi * 42, rot: (R() - 0.5) * 50, o: out.length / 10 + R() * 0.05 })));
  return out;
})();
const NIVEL_AGUA = (t: number) => 0.6 * outC(k(t, G5.agu + 0.25, G5.agu + 1.1));
const MIX = (t: number) => io(k(t, G5.lcu + 0.1, G5.fin));
const Contenido: React.FC<{ t: number; mueve: number }> = ({ t, mueve }) => (
  <g>
    {CUBOS_LIC.map((c, i) => {
      const a = G4.lic + 0.1 + c.o * 0.5, u = io(k(t, a, a + 0.4));
      if (u <= 0) return null;
      return <Cubo key={i} x={c.dx * (0.5 + 0.5 * u)} y={lerp(-1150, LIC_FONDO - 28 + c.dy, u) - mueve * 6 * Math.sin(t * 3 + i)} l={42} rot={c.rot + (1 - u) * 90} />;
    })}
    {[-40, 10, 50, -14, 30].map((x, i) => {
      const a = G4.lic + 0.6 + i * 0.07, u = io(k(t, a, a + 0.4));
      if (u <= 0) return null;
      return <RodajaPepino key={`p${i}`} x={x} y={lerp(-1150, LIC_FONDO - 150 - (i % 2) * 26, u) - mueve * 6 * Math.sin(t * 3 + i)} r={24} rot={i * 37} />;
    })}
  </g>
);
const LicuadoraAgua: React.FC<{ t: number; id: string; licua?: number; tapa?: number }> = ({ t, id, licua = 0, tapa = 0 }) => {
  const mix = MIX(t), nivel = NIVEL_AGUA(t);
  const color = mix > 0 ? mezcla(AGUA, MEZCLA, mix) : mezcla(AGUA, "#F6E7A0", clamp(k(t, G4.lim, G4.lim + 0.8)) * 0.2);
  return (
    <Licuadora t={t} x={580} nivel={nivel + 0.05 * mix} color={color} licua={licua} tapa={tapa} id={id}>
      {mix < 1 && <g opacity={1 - mix}><Contenido t={t} mueve={nivel + 2 * licua} /></g>}
    </Licuadora>
  );
};

// s04 · la licuadora cae, recibe la sandía y el pepino, y se exprime el limón encima
const S04: React.FC<{ t: number }> = ({ t }) => {
  const lic = cae(t, G4.s - 0.2, 1100);
  const lim = io(k(t, G4.jug - 0.4, G4.jug)) * (1 - io(k(t, G4.e - 0.1, G4.e + 0.2)));
  const aprieta = Math.max(0, Math.sin((t - G4.lim) * Math.PI * 3)) * k(t, G4.lim - 0.05, G4.lim + 0.1) * (1 - k(t, G4.e - 0.3, G4.e));
  return (
    <g>
      <Cam cx={580} s={1.3 * (1 + 0.05 * io(k(t, G4.s, G4.e)))}>
        <Halo x={580} y={TOPE - 330} r={430} id="h4" color="#E6D6FF" />
        {lic.vis && <Apoyado x={580} m={lic}><LicuadoraAgua t={t} id="l4" /></Apoyado>}
        {lim > 0 && (
          <g transform={`translate(${lerp(1150, 590, lim)} ${TOPE - 560}) rotate(${-8 + 10 * aprieta}) scale(${1 + 0.12 * aprieta} ${1 - 0.18 * aprieta})`}>
            <MedioLimon r={64} />
          </g>
        )}
        <Gotas t={t} at={G4.lim} dur={0.9} x={590} y0={TOPE - 545} y1={TOPE - 250} color={LIMON} n={9} seed={4} />
      </Cam>
      <Chip t={t} at={G4.lic} texto="SANDÍA Y PEPINO" y={CY} hasta={G4.jug - 0.05} />
      <Chip t={t} at={G4.jug} texto="JUGO DE 1 LIMÓN" y={CY} />
    </g>
  );
};

// s05 · un vaso de agua fría y licúa treinta segundos: todo se vuelve rosa
const S05: React.FC<{ t: number }> = ({ t }) => {
  const abre = io(k(t, G5.s - 0.1, G5.s + 0.4)) * (1 - io(k(t, G5.lcu - 0.4, G5.lcu)));
  const vaso = io(k(t, G5.agu - 0.35, G5.agu)) * (1 - io(k(t, G5.agu + 1.15, G5.agu + 1.4)));
  const tapa = io(k(t, G5.lcu - 0.35, G5.lcu - 0.05));
  const licua = k(t, G5.lcu, G5.lcu + 0.1) * (1 - k(t, G5.fin + 0.1, G5.fin + 0.3));
  return (
    <g>
      <Cam cx={lerp(580, 610, abre)} s={lerp(1.26, 1.05, abre) + 0.015 * licua * vaiven(t, 9)}>
        <Halo x={580} y={TOPE - 330} r={430} id="h5" color="#D6E4FF" />
        <LicuadoraAgua t={t} id="l5" licua={licua} tapa={tapa} />
        {vaso > 0 && <Jarra x={lerp(1300, 860, vaso)} y={400} giro={105 * vaso} nivel={1 - k(t, G5.agu + 0.2, G5.agu + 1.1)} color={AGUA} ancho={130} alto={180} />}
        {vaso > 0.85 && <ChorroF x1={690} y1={450} x2={600} y2={TOPE - 200} u={k(t, G5.agu + 0.15, G5.agu + 1.15)} color={AGUA} ancho={26} />}
        <Destellos t={t} at={G5.fin} x={580} y={TOPE - 380} r={200} n={8} seed={14} />
      </Cam>
      <Chip t={t} at={G5.agu} texto="1 VASO DE AGUA FRÍA" y={CY} hasta={G5.tre - 0.05} />
      <Chip t={t} at={G5.tre} texto="LICÚA 30 SEG" y={CY} barra={k(t, G5.lcu, G5.fin)} />
    </g>
  );
};

// s06 · se cuela en la jarra: la pulpa se queda en el colador y el agua sale más ligera
const S06: React.FC<{ t: number }> = ({ t }) => {
  const jar = cae(t, G6.s - 0.2, 900);
  const vierte = io(k(t, G6.cue - 0.3, G6.cue + 0.05)) * (1 - io(k(t, G6.e - 0.25, G6.e + 0.1)));
  const u = k(t, G6.cue + 0.1, G6.e - 0.2);
  const pulpa = outC(u);
  return (
    <g>
      <Cam cx={560} s={1.4 * (1 + 0.04 * io(k(t, G6.s, G6.e)))}>
        <Halo x={540} y={TOPE - 260} r={420} id="h6" color="#FFE2C2" />
        {jar.vis && (
          <Apoyado x={540} m={jar}>
            <Jarron x={540} nivel={0.78 * outC(k(t, G6.cue + 0.3, G6.e))} color={LIGERA} id="j6" />
            <Colador x={520} y={TOPE - 395} ancho={250} />
            {pulpa > 0 && Array.from({ length: 9 }, (_, i) => <ellipse key={i} cx={520 - 80 + i * 20} cy={TOPE - 400 - Math.sin((i / 8) * Math.PI) * 26 * pulpa} rx={16 * pulpa} ry={11 * pulpa} fill={i % 2 ? "#E8606C" : "#F27A86"} />)}
          </Apoyado>
        )}
        {vierte > 0 && <Jarra x={lerp(1250, 780, vierte)} y={500} giro={105 * vierte} nivel={1 - u} color={MEZCLA} ancho={170} alto={240} />}
        {vierte > 0.85 && <ChorroF x1={560} y1={540} x2={525} y2={TOPE - 410} u={k(t, G6.cue + 0.05, G6.e - 0.15)} color={MEZCLA} ancho={30} />}
        <Gotas t={t} at={G6.cue + 0.3} dur={G6.e - G6.cue - 0.6} x={520} y0={TOPE - 350} y1={TOPE - 330 * 0.78 * k(t, G6.cue + 0.3, G6.e)} color={LIGERA} n={14} seed={6} />
      </Cam>
      <Chip t={t} at={G6.lig} texto="MÁS LIGERA" y={CY} />
    </g>
  );
};

// s07 · en tu cuerpo: el agua llega a los riñones (y baja a la vejiga); el potasio, al corazón
const S07: React.FC<{ t: number }> = ({ t }) => {
  const foco = camara(t, [
    [G7.s - 0.1, { z: 0.92, fx: 540, fy: 960 }], [G7.rin - 0.6, { z: 1.0, fx: 540, fy: 960 }], [G7.rin + 0.05, { z: 2.25, fx: 540, fy: 1060 }],
    [G7.pot, { z: 2.35, fx: 540, fy: 1075 }], [G7.pre + 0.1, { z: 2.9, fx: 568, fy: 680 }], [G7.e + 0.3, { z: 3.1, fx: 568, fy: 676 }],
  ]);
  const rin = io(k(t, G7.rin - 0.45, G7.rin + 0.05)) * (1 - io(k(t, G7.pot, G7.pre)));
  const cor = io(k(t, G7.pot + 0.1, G7.pre)) * (1 + 0.25 * Math.sin(Math.PI * k(t, G7.cor, G7.cor + 0.6)));
  return (
    <g>
      <g transform={`translate(0 ${-DY})`}>
        <Anatomia t={t} foco={foco} activo={{ rinones: rin, corazon: Math.min(1, cor) }} rin={{ at: G7.agu, color: "#9FDCFF" }} cor={{ at: G7.pot, color: ROJO_LUZ }} />
      </g>
      <Chip t={t} at={G7.agu} texto="AGUA" y={CY} hasta={G7.pot - 0.05} />
      <Chip t={t} at={G7.rin} texto="RIÑONES" y={CY + 105} hasta={G7.pot - 0.05} />
      <Chip t={t} at={G7.pot} texto="POTASIO" y={CY} />
      <Chip t={t} at={G7.pre} texto="PRESIÓN NORMAL" y={CY + 105} hasta={G7.cor - 0.05} />
      <Chip t={t} at={G7.cor} texto="CORAZÓN" y={CY + 105} />
    </g>
  );
};

// s08 · se sirve con hielo y hojas de menta: listo
const S08: React.FC<{ t: number }> = ({ t }) => {
  const vaso = cae(t, G8.s - 0.2, 900);
  const nivel = 0.84 * outC(k(t, G8.s + 0.15, G8.hie + 0.2));
  const A = 460, w = A * 0.53, top = -A * 0.95 * nivel;
  const R = rnd(8);
  const cubos = [0, 1, 2].map((i) => ({ dx: [-40, 34, -4][i], dy: [40, 70, 110][i], a: G8.hie + i * 0.12, rot: R() * 40 }));
  return (
    <g>
      <Cam cx={540} s={1.45 * (1 + 0.04 * io(k(t, G8.s, esc("s08").e)))}>
        <Halo x={540} y={TOPE - 250} r={400} id="h8" color="#D6F4FF" />
        {vaso.vis && (
          <Apoyado x={540} m={vaso}>
            <VasoAlto x={540} alto={A} nivel={nivel} color={LIGERA} id="v8" />
            <defs><clipPath id="dentro8"><path transform={`translate(540 ${TOPE})`} d={`M${-w / 2} ${-A} L${w / 2} ${-A} L${w * 0.43} 0 L${-w * 0.43} 0 Z`} /></clipPath></defs>
            <g clipPath="url(#dentro8)">
              {cubos.map((c, i) => {
                const u = outC(k(t, c.a, c.a + 0.4));
                if (u <= 0) return null;
                const y = lerp(TOPE - A - 500, TOPE + top + c.dy * 0.4, u) + (u >= 1 ? 4 * Math.sin(t * 2 + i) : 0);
                return <rect key={i} x={540 + c.dx - 34} y={y - 30} width={68} height={62} rx={12} fill="#fff" opacity={0.6} transform={`rotate(${c.rot} ${540 + c.dx} ${y})`} />;
              })}
            </g>
            {[0, 1, 2].map((i) => {
              const u = outC(k(t, G8.men + i * 0.12, G8.men + i * 0.12 + 0.45));
              if (u <= 0) return null;
              return <Hoja key={i} x={540 + [-40, 10, 50][i]} y={lerp(TOPE - A - 600, TOPE + top - 6, u)} s={1.1} rot={[-20, 15, 40][i] + (1 - u) * 160} />;
            })}
          </Apoyado>
        )}
        <ChorroF x1={720} y1={TOPE - 1000} x2={540} y2={TOPE - 60} u={k(t, G8.s + 0.05, G8.hie + 0.25)} color={LIGERA} ancho={30} />
        <Destellos t={t} at={G8.hie + 0.2} x={540} y={TOPE - 330} r={170} n={7} color="#DFF4FF" seed={16} />
        <Listo t={t} at={G8.fin - 0.05} x={540} y={TOPE - 260} />
      </Cam>
      <Chip t={t} at={G8.hie} texto="CON HIELO" y={CY} hasta={G8.men - 0.05} />
      <Chip t={t} at={G8.men} texto="Y HOJAS DE MENTA" y={CY} />
    </g>
  );
};

// s09 · cierre: el vaso en su pedestal, guardar para el próximo día de calor y la pregunta
const Marcador: React.FC<{ lleno: number }> = ({ lleno }) => (
  <path d="M-30 -42 L30 -42 L30 46 L0 24 L-30 46 Z" fill={lleno > 0.5 ? C.verde : "none"} stroke="#fff" strokeWidth={9} strokeLinejoin="round" />
);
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
const S09: React.FC<{ t: number }> = ({ t }) => {
  const sube = outC(k(t, G9.s - 0.1, G9.s + 0.4));
  const boton = pop(t, G9.gua, 0.35) * (1 - k(t, G9.preg - 0.2, G9.preg));
  const lleno = k(t, G9.gua + 0.25, G9.gua + 0.4);
  const late = 1 + 0.14 * Math.sin(Math.PI * clamp(k(t, G9.gua + 0.25, G9.gua + 0.55)));
  const sol = pop(t, G9.cal, 0.4) * (1 - k(t, G9.preg, G9.preg + 0.3));
  return (
    <g>
      <Cam cx={540} s={1.12 * (1 + 0.03 * k(t, G9.s, esc("s09").e))}>
        <path d={`M440 0 L640 0 L${540 + 260} ${TOPE - 20} L${540 - 260} ${TOPE - 20} Z`} fill="#FFFFFF" opacity={0.12} />
        <Halo x={540} y={TOPE - 260} r={420} id="h9" color="#FFE0EE" />
        <g transform={`translate(0 ${(1 - sube) * 60})`} opacity={sube}>
          <ellipse cx={540} cy={TOPE + 4} rx={230} ry={26} fill="#000" opacity={0.3} />
          <rect x={330} y={TOPE - 56} width={420} height={56} rx={14} fill={F.madTop} />
          <rect x={330} y={TOPE - 56} width={420} height={12} rx={6} fill={F.madLuz} />
          <rect x={330} y={TOPE - 14} width={420} height={10} fill={C.verde} opacity={0.9} />
          <VasoAlto x={540} y={TOPE - 56} alto={440} nivel={0.84} color={LIGERA} pajita hielo id="v9" />
          <Hoja x={515} y={TOPE - 56 - 440 * 0.8} s={1.1} rot={-20} /><Hoja x={560} y={TOPE - 56 - 440 * 0.8 - 6} s={1.1} rot={25} />
        </g>
        <Apoyado x={230} m={salto(t, G9.men)} s={pop(t, G9.men, 0.35)}>
          <g transform={`translate(230 ${TOPE})`}>{[0, 1, 2, 3].map((i) => <Hoja key={i} x={(i - 1.5) * 26} y={-30 - (i % 2) * 34} s={1.3} rot={-60 + i * 40} />)}<path d="M0 0 L0 -70" stroke="#2C7A40" strokeWidth={5} /></g>
        </Apoyado>
        <Apoyado x={860} m={salto(t, G9.jen)} s={pop(t, G9.jen, 0.35)}><Jengibre x={860} s={0.9} /></Apoyado>
      </Cam>
      {sol > 0.01 && (
        <g transform={`translate(170 ${CY + 150}) scale(${sol}) rotate(${t * 30})`} opacity={clamp(sol)}>
          {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-6} y={-92} width={12} height={30} rx={6} fill="#FFD23F" transform={`rotate(${i * 36})`} />)}
          <circle r={52} fill="#FFC21A" stroke="#FFE27A" strokeWidth={6} />
        </g>
      )}
      {boton > 0.01 && (
        <g transform={`translate(540 ${CY - 20}) scale(${boton * late})`} opacity={clamp(boton)}>
          <circle r={88} fill="rgba(20,20,22,.82)" stroke={C.verde} strokeWidth={6} />
          <Marcador lleno={lleno} />
          <text y={135} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={44} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" letterSpacing={1}>GUÁRDALA</text>
        </g>
      )}
      <Pildora t={t} at={G9.men} x={290} y={CY + 10} texto="MENTA" fondo="#BDE8C4" />
      <Pildora t={t} at={G9.jen} x={790} y={CY + 10} texto="JENGIBRE" fondo="#F2D9A8" />
      {t >= G9.men && <text x={540} y={CY + 32} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={60} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" opacity={pop(t, G9.men + 0.15, 0.3)}>o</text>}
    </g>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: S08, s09: S09 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.san, v: 0.6 }, { s: "chorrito", t: G1.nov + 0.1, v: 0.6 }, { s: "pop", t: G1.nov + 0.1, v: 0.5 }, { s: "pop", t: G1.pep, v: 0.6 }, { s: "pop", t: G1.lim, v: 0.6 }, { s: "dings", t: G1.hid, v: 0.5 },
  { s: "plato", t: G2.s + 0.22, v: 0.5 }, { s: "pop", t: G2.dos, v: 0.6 }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ s: "corte" as Sfx, t: lerp(G2.cor, G2.cub, i / 6), v: 0.5 })),
  { s: "corte", t: G2.cub + 0.1, v: 0.5 }, { s: "corte", t: G2.cub + 0.3, v: 0.5 }, { s: "whoosh", t: G2.cas, v: 0.5 }, { s: "pop", t: G2.cas, v: 0.5 },
  { s: "rallar", t: G3.pel, v: 0.5 }, { s: "rallar", t: G3.pel + 0.4, v: 0.4 }, { s: "pop", t: G3.pep, v: 0.6 }, ...Array.from({ length: CORTES }, (_, j) => ({ s: "corte" as Sfx, t: tCorte(j), v: 0.6 })), { s: "pop", t: G3.rod, v: 0.5 },
  { s: "plato", t: G4.s + 0.22, v: 0.5 }, { s: "pop", t: G4.lic, v: 0.6 }, { s: "pop", t: G4.jug, v: 0.6 }, { s: "chorrito", t: G4.lim, v: 0.5 },
  { s: "pop", t: G5.agu, v: 0.6 }, { s: "chorrito", t: G5.agu + 0.2, v: 0.9 }, { s: "click", t: G5.lcu - 0.15, v: 0.8 }, { s: "molinillo", t: G5.lcu, v: 1 }, { s: "ding", t: G5.fin, v: 0.5 },
  { s: "plato", t: G6.s + 0.22, v: 0.5 }, { s: "chorrito", t: G6.cue + 0.05, v: 0.9 }, { s: "pop", t: G6.lig, v: 0.6 },
  { s: "pop", t: G7.agu, v: 0.6 }, { s: "whoosh", t: G7.rin - 0.55, v: 0.4 }, { s: "pop", t: G7.rin, v: 0.5 }, { s: "whoosh", t: G7.pot, v: 0.4 }, { s: "pop", t: G7.pot, v: 0.6 }, { s: "pop", t: G7.pre, v: 0.5 }, { s: "toque", t: G7.cor, v: 0.6 },
  { s: "plato", t: G8.s + 0.2, v: 0.5 }, { s: "chorrito", t: G8.s + 0.1, v: 0.8 }, { s: "toque", t: G8.hie + 0.3, v: 0.7 }, { s: "pop", t: G8.men, v: 0.5 }, { s: "ding", t: G8.fin - 0.05, v: 0.6 },
  { s: "pop", t: G9.gua, v: 0.5 }, { s: "click", t: G9.gua + 0.25, v: 0.6 }, { s: "pop", t: G9.cal, v: 0.5 }, { s: "pop", t: G9.men, v: 0.6 }, { s: "pop", t: G9.jen, v: 0.6 },
];
