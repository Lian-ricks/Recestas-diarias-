// Bowl de frijoles negros con aguacate y tomate · FORMATO B. Un protagonista por paso sobre la mesa, luz de color por paso,
// subtítulos sobre la madera, etiquetas arriba y «en tu cuerpo» (intestino y corazón) al final. Todo sale de la palabra que se dice (W).
import React from "react";
import { Chip, Cuenco, TablaF, Jarra, ChorroF, Listo, F, TOPE, C, FONT_SANS, V, esc, k, io, outC, lerp, pop, rnd, clamp } from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Anatomia, camara } from "../../formato/anatomia";
import type { Sfx } from "../../Video";

const FRIJOL = "#2A1C24", FRIJOL_LUZ = "#5A4250", TOMATE = "#E4473A", TOMATE_OSC = "#B8302A", CEBOLLA = "#F3E3EC", CEBOLLA_OSC = "#C99AB8";
const AGUACATE = "#3E6B2A", AGUACATE_PULPA = "#C8DC6A", AGUACATE_CLARO = "#E8EE9C", SEMILLA = "#7A4A2A";
const LIMON = "#9CCB3B", LIMON_PULPA = "#E6F2A0";
const CY = 190;

export const COLORES: Record<string, string> = { s01: "#2FA05A", s02: "#6A3FC9", s03: "#D2456B", s04: "#1F8A7A", s05: "#E07A2E", s06: "#123058", s07: "#C9457A" };
export const CORTE_SECO: string[] = [];

// ---------- piezas de perfil ----------
const Frijol: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse rx={15} ry={9.5} fill={FRIJOL} />
    <ellipse cx={-4} cy={-3} rx={6} ry={2.5} fill={FRIJOL_LUZ} />
    <path d="M-2 4 q3 -2 7 0" stroke="#EDE3D0" strokeWidth={2} fill="none" opacity={0.7} />
  </g>
);
const Tomate: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <ellipse cx={0} cy={-72} rx={86} ry={72} fill={TOMATE} />
    <ellipse cx={-30} cy={-104} rx={26} ry={14} fill="#fff" opacity={0.3} />
    <path d="M0 -140 L12 -160 L6 -136 L34 -146 L8 -128 L24 -112 L0 -124 L-24 -112 L-8 -128 L-34 -146 L-6 -136 L-12 -160Z" fill="#3E8A3A" />
  </g>
);
const MediaCebolla: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-80 0 A80 80 0 0 1 80 0 Z" fill={CEBOLLA} />
    {[66, 50, 34, 18].map((r) => <path key={r} d={`M${-r} 0 A${r} ${r} 0 0 1 ${r} 0`} stroke={CEBOLLA_OSC} strokeWidth={4} fill="none" />)}
    <path d="M0 -80 L-6 -100 M0 -80 L6 -98" stroke={CEBOLLA_OSC} strokeWidth={5} strokeLinecap="round" />
  </g>
);
const Cuadrito: React.FC<{ x: number; y: number; c: string; l?: number; rot?: number }> = ({ x, y, c, l = 22, rot = 0 }) => (
  <rect x={x - l / 2} y={y - l / 2} width={l} height={l} rx={5} fill={c} transform={`rotate(${rot} ${x} ${y})`} />
);
/** aguacate de perfil: `abre` 0..1 separa las mitades; `semilla` 0..1 la saca de la mitad derecha */
const Aguacate: React.FC<{ abre?: number; semilla?: number; s?: number }> = ({ abre = 0, semilla = 0, s = 1 }) => {
  const forma = "M0 -230 C40 -230 52 -170 70 -120 C100 -80 112 -40 100 -10 C88 14 50 18 0 18 C-50 18 -88 14 -100 -10 C-112 -40 -100 -80 -70 -120 C-52 -170 -40 -230 0 -230Z";
  if (abre <= 0) return (<g transform={`scale(${s})`}><path d={forma} fill={AGUACATE} /><path d="M-40 -180 C-60 -120 -70 -60 -60 -20" stroke="#5E8A3E" strokeWidth={10} fill="none" opacity={0.6} strokeLinecap="round" /></g>);
  const sep = 120 * abre;
  const Mitad: React.FC<{ d: number; conSemilla: boolean }> = ({ d, conSemilla }) => (
    <g transform={`translate(${d * sep} 0)`}>
      <path d={forma} fill={AGUACATE} />
      <path d={forma} transform="translate(0 -4) scale(0.9)" fill={AGUACATE_PULPA} />
      <path d={forma} transform="translate(0 -14) scale(0.62)" fill={AGUACATE_CLARO} opacity={0.8} />
      {conSemilla && <circle cx={0} cy={-70 - semilla * 260} r={46} fill={SEMILLA} transform={`rotate(${semilla * 200} 0 ${-70 - semilla * 260})`} opacity={1 - clamp((semilla - 0.8) * 5)} />}
      {conSemilla && semilla > 0 && <circle cx={0} cy={-70} r={46} fill="#B9C85A" opacity={clamp(semilla * 3)} />}
      {!conSemilla && <circle cx={0} cy={-70} r={46} fill="#B9C85A" />}
    </g>
  );
  return <g transform={`scale(${s})`}><Mitad d={-1} conSemilla={false} /><Mitad d={1} conSemilla /></g>;
};
const Lamina: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-50 0 Q0 -36 50 0 Q0 -14 -50 0Z" fill={AGUACATE} />
    <path d="M-46 -2 Q0 -32 46 -2 Q0 -16 -46 -2Z" fill={AGUACATE_PULPA} />
  </g>
);
const Cuchillo: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 14 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d="M0 0 L-8 -150 L58 -150 L58 -40 Q40 -8 0 0 Z" fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={3} />
    <rect x={-12} y={-250} width={70} height={104} rx={14} fill="#3B2A20" />
    {[-225, -195, -165].map((yy) => <circle key={yy} cx={23} cy={yy} r={5} fill="#C9CED5" />)}
  </g>
);
const MedioLimon: React.FC<{ r?: number }> = ({ r = 60 }) => (
  <g>
    <path d={`M${-r} 0 A${r} ${r} 0 0 0 ${r} 0 Z`} fill={LIMON} />
    <ellipse cx={0} cy={0} rx={r} ry={r * 0.28} fill="#7FAE27" />
    <ellipse cx={0} cy={0} rx={r * 0.9} ry={r * 0.24} fill={LIMON_PULPA} />
  </g>
);
const Botella: React.FC<{ x: number; y: number; giro: number }> = ({ x, y, giro }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    <rect x={-46} y={-60} width={92} height={190} rx={26} fill="#C8B33A" opacity={0.92} />
    <rect x={-36} y={-44} width={18} height={150} rx={9} fill="#fff" opacity={0.35} />
    <rect x={-16} y={-120} width={32} height={66} rx={8} fill="#C8B33A" />
    <rect x={-18} y={-140} width={36} height={24} rx={6} fill="#2E2E33" />
  </g>
);
const Salero: React.FC<{ x: number; y: number; giro: number }> = ({ x, y, giro }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    <rect x={-40} y={-40} width={80} height={130} rx={20} fill="#EEF2F6" stroke="#B8C2CC" strokeWidth={4} />
    <path d="M-40 -30 Q0 -90 40 -30 Z" fill="#C9CED5" />
    {[-14, 0, 14].map((dx) => <circle key={dx} cx={dx} cy={-52} r={3} fill="#6A737D" />)}
  </g>
);
const Gotas: React.FC<{ t: number; at: number; dur: number; x: number; y0: number; y1: number; color: string; n?: number; seed?: number; r?: number }> = ({ t, at, dur, x, y0, y1, color, n = 10, seed = 2, r = 6 }) => {
  if (t < at || t > at + dur + 0.5) return null;
  const R = rnd(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = at + (i / n) * dur + R() * 0.05, u = k(t, a, a + 0.4);
        if (u <= 0 || u >= 1) return null;
        return <ellipse key={i} cx={x + (R() - 0.5) * 30} cy={lerp(y0, y1, u * u)} rx={r} ry={r * 1.6} fill={color} />;
      })}
    </g>
  );
};

// ---------- momentos ----------
const G1 = { fri: W("s01a", "frijoles"), mit: W("s01a", "mitad"), agu: W("s01b", "aguacate"), tom: W("s01b", "tomate"), alm: W("s01b", "almuerzo.") };
const G2 = { s: esc("s02").s, tz: W("s02a", "taza"), fri: W("s02a", "frijoles"), bol: W("s02a", "bol."), e: esc("s02").e };
const G3 = { s: esc("s03").s, pic: W("s03a", "pica"), tom: W("s03a", "tomate"), ceb: W("s03a", "cebolla"), cua: W("s03a", "cuadritos."), fin: V("s03a").e, e: esc("s03").e };
const G4 = { s: esc("s04").s, abr: W("s04a", "abre"), sem: W("s04a", "semilla"), lam: W("s04a", "láminas."), fin: V("s04a").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, lim: W("s05a", "limón,"), sal: W("s05a", "sal"), ace: W("s05a", "aceite."), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, int: W("s06a", "intestino"), b: V("s06b").s, pot: W("s06b", "potasio"), pre: W("s06b", "presión"), cor: W("s06b", "corazón."), e: esc("s06").e };
const G7 = { s: esc("s07").s, com: W("s07a", "compártelo"), car: W("s07a", "carrera."), preg: V("s07b").s, arr: W("s07b", "arroz"), tor: W("s07b", "tortilla?") };

// frijoles del bol: posiciones fijas; `n` 0..1 cuántos ya cayeron
const FRIJOLES = (() => {
  const R = rnd(17), out: { x: number; y: number; rot: number; o: number }[] = [];
  for (let i = 0; i < 46; i++) {
    const fila = Math.floor(i / 9), x = -150 + (i % 9) * 37 + (fila % 2) * 18 + (R() - 0.5) * 10;
    const techo = Math.sqrt(Math.max(0, 1 - (x / 175) ** 2));
    out.push({ x, y: -196 - fila * 17 * techo - R() * 6, rot: R() * 180, o: i / 46 });
  }
  return out;
})();
const LAMINAS = [-90, -45, 0, 45, 90].map((x, i) => ({ x, y: -262 - Math.abs(x) * 0.18, rot: -20 + i * 10 }));
const CUAD_TOM = Array.from({ length: 12 }, (_, i) => ({ x: -150 + (i % 6) * 22 + (i >= 6 ? 8 : 0), y: -268 - (i >= 6 ? 18 : 0), rot: i * 23 }));
const CUAD_CEB = Array.from({ length: 10 }, (_, i) => ({ x: 70 + (i % 5) * 20, y: -266 - (i >= 5 ? 16 : 0), rot: i * 31 }));

/** el bol de frijoles con todo lo que ya se le echó (acumulación); base en y=0 */
const Bol: React.FC<{ t: number; ancho?: number }> = ({ t, ancho = 420 }) => {
  const n = k(t, G2.fri - 0.1, G2.bol + 0.3);
  const tomates = t >= esc("s05").s - 0.6 ? 1 : 0;
  const lam = t >= esc("s05").s - 0.6 ? 1 : 0;
  return (
    <Cuenco x={0} y={0} ancho={ancho} color="#E9E2D6" colorOsc="#C9BFAE">
      {n > 0 && <ellipse cx={0} cy={-189} rx={185} ry={60 * outC(n)} fill="#3A2630" />}
      {FRIJOLES.map((f, i) => (f.o < n ? <Frijol key={i} x={f.x} y={f.y} rot={f.rot} /> : null))}
      {tomates > 0 && CUAD_TOM.map((c, i) => <Cuadrito key={`t${i}`} x={c.x + 30} y={c.y + 40} c={i % 3 ? TOMATE : TOMATE_OSC} l={24} rot={c.rot} />)}
      {tomates > 0 && CUAD_CEB.map((c, i) => <Cuadrito key={`c${i}`} x={c.x - 20} y={c.y + 40} c={CEBOLLA} l={20} rot={c.rot} />)}
      {lam > 0 && LAMINAS.map((l, i) => <Lamina key={i} x={l.x} y={l.y + 50} rot={l.rot} s={0.9} />)}
    </Cuenco>
  );
};

// ---------- s01 · gancho: medidor de fibra a la mitad; aguacate y tomate al lado ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const mit = outC(k(t, G1.mit - 0.1, G1.mit + 0.6));
  const abre = io(k(t, V("s01b").s - 0.2, V("s01b").s + 0.4));
  return (
    <g>
      <Cam cx={lerp(540, 560, abre)} s={lerp(1.75, 1.4, abre) * (1 + 0.015 * Math.sin(t * 0.9))}>
        <Halo x={540} y={TOPE - 160} r={380} id="h1" color="#E6FFD8" />
        <Apoyado x={540} m={salto(t, G1.fri)}><g transform={`translate(540 ${TOPE})`}><Cuenco x={0} y={0} ancho={380} color="#E9E2D6" colorOsc="#C9BFAE"><ellipse cx={0} cy={-171} rx={166} ry={54} fill="#3A2630" />{FRIJOLES.map((f, i) => <Frijol key={i} x={f.x * 0.9} y={f.y * 0.9} rot={f.rot} s={0.9} />)}</Cuenco></g></Apoyado>
        <Apoyado x={250} m={salto(t, G1.agu)} s={pop(t, G1.agu - 0.15, 0.35)}><g transform={`translate(250 ${TOPE})`}><Aguacate s={0.62} /></g></Apoyado>
        <Apoyado x={840} m={salto(t, G1.tom)} s={pop(t, G1.tom - 0.15, 0.35)}><g transform={`translate(840 ${TOPE})`}><Tomate s={0.8} /></g></Apoyado>
        <Destellos t={t} at={G1.alm} x={540} y={TOPE - 160} r={240} n={7} seed={3} />
      </Cam>
      <Chip t={t} at={G1.mit - 0.05} texto="½ DE TU FIBRA DIARIA" y={CY} barra={0.5 * mit} hasta={V("s01b").s - 0.05} />
    </g>
  );
};

// ---------- s02 · el bol cae y recibe una taza de frijoles ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const bol = cae(t, G2.s - 0.2, 1000);
  const taza = io(k(t, G2.tz - 0.3, G2.fri - 0.1)) * (1 - io(k(t, G2.bol + 0.4, G2.e)));
  const giro = 110 * io(k(t, G2.fri - 0.2, G2.fri + 0.2));
  const R = rnd(5);
  return (
    <g>
      <Cam cx={540} s={1.7 * (1 + 0.04 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 160} r={380} id="h2" color="#E6D6FF" />
        {bol.vis && <Apoyado x={540} m={bol}><g transform={`translate(540 ${TOPE})`}><Bol t={t} /></g></Apoyado>}
        {taza > 0 && (
          <g transform={`translate(${lerp(1100, 690, taza)} ${TOPE - 400}) rotate(${-giro})`}>
            <path d="M-70 -90 L70 -90 L56 60 L-56 60 Z" fill="#F2EEE6" stroke="#C9BFAE" strokeWidth={5} />
            <path d="M66 -50 q50 0 44 50 q-6 40 -50 36" stroke="#C9BFAE" strokeWidth={14} fill="none" />
          </g>
        )}
        {Array.from({ length: 22 }, (_, i) => {
          const a = G2.fri + i * 0.05, u = io(k(t, a, a + 0.45));
          if (u <= 0 || u >= 1) return null;
          return <Frijol key={i} x={lerp(610, 540 + (R() - 0.5) * 180, u)} y={lerp(TOPE - 470, TOPE - 180, u * u)} rot={u * 300 + i * 40} />;
        })}
      </Cam>
      <Chip t={t} at={G2.tz} texto="1 TAZA DE FRIJOLES" y={CY} />
    </g>
  );
};

// ---------- s03 · tomate y media cebolla se pican en cuadritos ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const picaT = k(t, G3.pic, G3.ceb - 0.1), picaC = k(t, G3.ceb, G3.fin);
  const golpe = (u: number) => (u > 0 && u < 1 ? Math.abs(Math.sin(u * Math.PI * 7)) : 0);
  const kx = picaC > 0 ? lerp(60, 200, picaC) : lerp(-230, -80, picaT);
  const ky = -260 + 210 * (picaC > 0 ? golpe(picaC) : golpe(picaT));
  const ent = io(k(t, G3.pic - 0.4, G3.pic)) * (1 - io(k(t, G3.fin + 0.1, G3.fin + 0.5)));
  return (
    <g>
      <Cam cx={540} s={1.75 * (1 + 0.04 * io(k(t, G3.s, G3.e)))}>
        <Halo x={540} y={TOPE - 140} r={420} id="h3" color="#FFD6E2" />
        <TablaF x={540} ancho={560}>
          <g transform="translate(0 -40)">
            <g transform="translate(-150 0)">
              {picaT < 1 && <g opacity={1 - picaT} transform={`scale(${1 - 0.3 * picaT})`}><Tomate s={0.85} /></g>}
              {Array.from({ length: 16 }, (_, i) => {
                const v = clamp(picaT * 16 - i);
                return v > 0 ? <Cuadrito key={i} x={-70 + (i % 6) * 28} y={-14 - Math.floor(i / 6) * 26} c={i % 3 ? TOMATE : TOMATE_OSC} l={26 * v} rot={i * 23} /> : null;
              })}
            </g>
            <g transform="translate(140 0)">
              {picaC < 1 && <g opacity={1 - picaC} transform={`scale(${1 - 0.3 * picaC})`}><MediaCebolla s={1} /></g>}
              {Array.from({ length: 14 }, (_, i) => {
                const v = clamp(picaC * 14 - i);
                return v > 0 ? <Cuadrito key={i} x={-62 + (i % 5) * 28} y={-12 - Math.floor(i / 5) * 24} c={i % 4 ? CEBOLLA : CEBOLLA_OSC} l={22 * v} rot={i * 31} /> : null;
              })}
            </g>
            {ent > 0 && <Cuchillo x={kx} y={ky - (1 - ent) * 500} />}
          </g>
        </TablaF>
      </Cam>
      <Chip t={t} at={G3.tom} texto="1 TOMATE" y={CY} hasta={G3.ceb - 0.05} />
      <Chip t={t} at={G3.ceb} texto="½ CEBOLLA" y={CY} />
    </g>
  );
};

// ---------- s04 · el aguacate se abre, sale la semilla y se corta en láminas ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const abre = io(k(t, G4.abr, G4.abr + 0.4)), sem = io(k(t, G4.sem - 0.1, G4.sem + 0.5));
  const lam = k(t, G4.lam - 0.25, G4.fin + 0.2);
  const golpe = lam > 0 && lam < 1 ? Math.abs(Math.sin(lam * Math.PI * 5)) : 0;
  const mitad = 1 - clamp(lam * 1.2);
  return (
    <g>
      <Cam cx={540} s={1.7 * (1 + 0.04 * io(k(t, G4.s, G4.e)))}>
        <Halo x={540} y={TOPE - 160} r={420} id="h4" color="#D6FFF0" />
        <TablaF x={540} ancho={560}>
          <g transform="translate(0 -40)">
            <g opacity={lam > 0 ? mitad : 1}><Aguacate abre={abre} semilla={sem} s={0.95} /></g>
            {lam > 0 && [-2, -1, 0, 1, 2].map((i) => {
              const v = outC(clamp(lam * 5 - (i + 2)));
              return v > 0 ? <Lamina key={i} x={i * 70 + 10 * v} y={-10 - 20 * (1 - v)} rot={-30 + i * 6} s={1.5} /> : null;
            })}
            {lam > 0 && lam < 1 && <Cuchillo x={-140 + 280 * lam} y={-220 + 170 * golpe} />}
          </g>
        </TablaF>
      </Cam>
      <Chip t={t} at={G4.abr} texto="1 AGUACATE" y={CY} hasta={G4.lam - 0.05} />
      <Chip t={t} at={G4.lam} texto="EN LÁMINAS" y={CY} />
    </g>
  );
};

// ---------- s05 · el bol completo: limón exprimido, sal y aceite ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const lim = io(k(t, G5.lim - 0.4, G5.lim)) * (1 - io(k(t, G5.sal - 0.2, G5.sal + 0.1)));
  const aprieta = Math.max(0, Math.sin((t - G5.lim) * Math.PI * 3)) * k(t, G5.lim, G5.lim + 0.1);
  const sal = io(k(t, G5.sal - 0.35, G5.sal)) * (1 - io(k(t, G5.ace - 0.3, G5.ace)));
  const ace = io(k(t, G5.ace - 0.2, G5.ace + 0.1)) * (1 - io(k(t, G5.e - 0.3, G5.e)));
  const brillo = k(t, G5.ace + 0.2, G5.ace + 0.8);
  return (
    <g>
      <Cam cx={540} s={1.65 * (1 + 0.04 * io(k(t, G5.s, G5.e)))}>
        <Halo x={540} y={TOPE - 200} r={420} id="h5" color="#FFE6C8" />
        <g transform={`translate(540 ${TOPE})`}><Bol t={t} /></g>
        {lim > 0 && <g transform={`translate(${lerp(1050, 600, lim)} ${TOPE - 450}) rotate(${10 * aprieta}) scale(${1 + 0.12 * aprieta} ${1 - 0.18 * aprieta})`}><MedioLimon r={56} /></g>}
        <Gotas t={t} at={G5.lim} dur={0.8} x={600} y0={TOPE - 430} y1={TOPE - 230} color="#DDEB8A" n={8} seed={4} />
        {sal > 0 && <Salero x={lerp(1050, 560, sal)} y={TOPE - 430} giro={-150 * sal + Math.sin(t * 22) * 8 * sal} />}
        <Gotas t={t} at={G5.sal + 0.05} dur={0.6} x={548} y0={TOPE - 380} y1={TOPE - 260} color="#FFFFFF" n={12} seed={6} r={3} />
        {ace > 0 && <Botella x={lerp(1050, 640, ace)} y={TOPE - 470} giro={-115 * ace} />}
        <ChorroF x1={575} y1={TOPE - 470} x2={520} y2={TOPE - 250} u={k(t, G5.ace + 0.05, G5.e - 0.35)} color="#E7CF4A" ancho={12} />
        {brillo > 0 && <path d="M400 820 Q540 780 680 820" stroke="#FFF7C0" strokeWidth={6} fill="none" opacity={0.6 * brillo} transform={`translate(0 ${TOPE - 1060})`} />}
        <Destellos t={t} at={G5.fin} x={540} y={TOPE - 250} r={180} n={7} seed={14} />
      </Cam>
      <Chip t={t} at={G5.lim} texto="JUGO DE 1 LIMÓN" y={CY} hasta={G5.sal - 0.05} />
      <Chip t={t} at={G5.sal} texto="1 PIZCA DE SAL" y={CY} hasta={G5.ace - 0.05} />
      <Chip t={t} at={G5.ace} texto="UN CHORRITO DE ACEITE" y={CY} />
    </g>
  );
};

// ---------- s06 · en tu cuerpo: intestino (fibra) y corazón (potasio) ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const foco = camara(t, [
    [G6.s - 0.1, { z: 0.92, fx: 540, fy: 960 }], [G6.int - 0.6, { z: 1.0, fx: 540, fy: 950 }], [G6.int + 0.1, { z: 2.3, fx: 545, fy: 1000 }],
    [G6.pot, { z: 2.4, fx: 545, fy: 1010 }], [G6.pre + 0.1, { z: 2.9, fx: 568, fy: 680 }], [G6.e + 0.3, { z: 3.1, fx: 568, fy: 676 }],
  ]);
  const dig = io(k(t, G6.int - 0.4, G6.int + 0.1)) * (1 - io(k(t, G6.pot, G6.pre)));
  const cor = io(k(t, G6.pot + 0.1, G6.pre)) * (1 + 0.25 * Math.sin(Math.PI * k(t, G6.cor, G6.cor + 0.6)));
  return (
    <g>
      <g transform={`translate(0 ${-DY})`}>
        <Anatomia t={t} foco={foco} activo={{ digestivo: dig, corazon: Math.min(1, cor) }} dig={{ at: G6.s + 0.6, color: "#6A4A5A" }} cor={{ at: G6.pot, color: AGUACATE_PULPA }} />
      </g>
      <Chip t={t} at={G6.s + 0.4} texto="FIBRA DE FRIJOLES" y={CY} hasta={G6.pot - 0.05} />
      <Chip t={t} at={G6.int} texto="INTESTINO" y={CY + 105} hasta={G6.pot - 0.05} />
      <Chip t={t} at={G6.pot} texto="POTASIO" y={CY} />
      <Chip t={t} at={G6.pre} texto="PRESIÓN NORMAL" y={CY + 105} hasta={G6.cor - 0.05} />
      <Chip t={t} at={G6.cor} texto="CORAZÓN" y={CY + 105} />
    </g>
  );
};

// ---------- s07 · cierre: el bol en su pedestal, compártelo y arroz o tortilla ----------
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
const Avion: React.FC = () => <path d="M-34 6 L36 -26 L10 34 L2 12 Z M2 12 L36 -26" fill="#fff" stroke="#fff" strokeWidth={4} strokeLinejoin="round" />;
const S07: React.FC<{ t: number }> = ({ t }) => {
  const sube = outC(k(t, G7.s - 0.1, G7.s + 0.4));
  const boton = pop(t, G7.com, 0.35) * (1 - k(t, G7.preg - 0.2, G7.preg));
  const vuela = k(t, G7.com + 0.2, G7.com + 1.2);
  const R = rnd(9);
  return (
    <g>
      <Cam cx={540} s={1.25 * (1 + 0.03 * k(t, G7.s, esc("s07").e))}>
        <path d={`M440 0 L640 0 L${540 + 280} ${TOPE - 20} L${540 - 280} ${TOPE - 20} Z`} fill="#FFFFFF" opacity={0.12} />
        <Halo x={540} y={TOPE - 220} r={420} id="h7" color="#FFE0EE" />
        <g transform={`translate(0 ${(1 - sube) * 60})`} opacity={sube}>
          <rect x={300} y={TOPE - 56} width={480} height={56} rx={14} fill={F.madTop} />
          <rect x={300} y={TOPE - 56} width={480} height={12} rx={6} fill={F.madLuz} />
          <rect x={300} y={TOPE - 14} width={480} height={10} fill={C.verde} opacity={0.9} />
          <g transform={`translate(540 ${TOPE - 56})`}><Bol t={t} /></g>
        </g>
        <Apoyado x={220} m={salto(t, G7.arr)} s={pop(t, G7.arr, 0.35)}>
          <g transform={`translate(220 ${TOPE})`}><Cuenco x={0} y={0} ancho={200} color="#E9E2D6" colorOsc="#C9BFAE" lleno="#FFFFFF" alto={36}>{Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={-60 + R() * 120} cy={-100 - R() * 26} rx={6} ry={3} fill="#E8E8E8" />)}</Cuenco></g>
        </Apoyado>
        <Apoyado x={870} m={salto(t, G7.tor)} s={pop(t, G7.tor, 0.35)}>
          <g transform={`translate(870 ${TOPE})`}>{[0, 1, 2].map((i) => <ellipse key={i} cx={0} cy={-14 - i * 14} rx={110} ry={20} fill={i % 2 ? "#E8C47A" : "#F2D48E"} stroke="#C9A055" strokeWidth={3} />)}{Array.from({ length: 6 }, (_, i) => <circle key={i} cx={-70 + i * 28} cy={-44} r={5} fill="#B88A3E" opacity={0.6} />)}</g>
        </Apoyado>
      </Cam>
      {boton > 0.01 && (
        <g transform={`translate(540 ${CY - 20}) scale(${boton})`} opacity={clamp(boton)}>
          <circle r={88} fill="rgba(20,20,22,.82)" stroke={C.verde} strokeWidth={6} />
          <g transform={`translate(${vuela > 0 && vuela < 1 ? 260 * vuela : 0} ${vuela > 0 && vuela < 1 ? -120 * Math.sin(Math.PI * vuela) : 0}) scale(1.4)`}><Avion /></g>
          <text y={135} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={44} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" letterSpacing={1}>COMPÁRTELO</text>
        </g>
      )}
      <Pildora t={t} at={G7.arr} x={290} y={CY + 10} texto="ARROZ" fondo="#F4F0E6" />
      <Pildora t={t} at={G7.tor} x={790} y={CY + 10} texto="TORTILLA" fondo="#F2D9A8" />
      {t >= G7.arr && <text x={540} y={CY + 32} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={60} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" opacity={pop(t, G7.arr + 0.15, 0.3)}>o</text>}
      <Listo t={t} at={G7.s + 0.15} x={540} y={TOPE - 330} />
    </g>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.fri, v: 0.6 }, { s: "pop", t: G1.mit, v: 0.5 }, { s: "pop", t: G1.agu, v: 0.6 }, { s: "pop", t: G1.tom, v: 0.6 }, { s: "dings", t: G1.alm, v: 0.5 },
  { s: "plato", t: G2.s + 0.22, v: 0.5 }, { s: "pop", t: G2.tz, v: 0.6 }, { s: "chorrito", t: G2.fri, v: 0.5 }, ...[0, 1, 2, 3].map((i) => ({ s: "tic" as Sfx, t: G2.fri + 0.3 + i * 0.22, v: 0.5 })),
  ...Array.from({ length: 7 }, (_, i) => ({ s: "corte" as Sfx, t: lerp(G3.pic, G3.ceb - 0.1, (i + 0.5) / 7), v: 0.5 })), ...Array.from({ length: 7 }, (_, i) => ({ s: "corte" as Sfx, t: lerp(G3.ceb, G3.fin, (i + 0.5) / 7), v: 0.5 })), { s: "pop", t: G3.tom, v: 0.5 }, { s: "pop", t: G3.ceb, v: 0.5 },
  { s: "whoosh", t: G4.abr, v: 0.4 }, { s: "pop", t: G4.abr, v: 0.6 }, { s: "pop", t: G4.sem + 0.1, v: 0.7 }, ...Array.from({ length: 5 }, (_, i) => ({ s: "corte" as Sfx, t: lerp(G4.lam - 0.25, G4.fin + 0.2, (i + 0.5) / 5), v: 0.5 })),
  { s: "pop", t: G5.lim, v: 0.6 }, { s: "chorrito", t: G5.lim, v: 0.4 }, { s: "pop", t: G5.sal, v: 0.5 }, { s: "rallar", t: G5.sal + 0.05, v: 0.3 }, { s: "pop", t: G5.ace, v: 0.5 }, { s: "chorrito", t: G5.ace + 0.05, v: 0.6 }, { s: "ding", t: G5.fin, v: 0.4 },
  { s: "pop", t: G6.s + 0.4, v: 0.6 }, { s: "whoosh", t: G6.int - 0.55, v: 0.4 }, { s: "pop", t: G6.int, v: 0.5 }, { s: "whoosh", t: G6.pot, v: 0.4 }, { s: "pop", t: G6.pot, v: 0.6 }, { s: "pop", t: G6.pre, v: 0.5 }, { s: "toque", t: G6.cor, v: 0.6 },
  { s: "ding", t: G7.s + 0.15, v: 0.5 }, { s: "pop", t: G7.com, v: 0.5 }, { s: "whoosh", t: G7.com + 0.2, v: 0.4 }, { s: "pop", t: G7.arr, v: 0.6 }, { s: "pop", t: G7.tor, v: 0.6 },
];
