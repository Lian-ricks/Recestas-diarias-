// Té de jengibre, limón y miel · FORMATO B. «En tu cuerpo»: la garganta (miel con limón, por tradición) y el estómago (jengibre, por tradición).
import React from "react";
import { Chip, Hornilla, OllaF, TablaF, TazaF, Colador, Vapor, Listo, F, TOPE, mezcla, C, FONT_SANS, V, esc, k, io, outC, lerp, pop, rnd, clamp } from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Anatomia, camara } from "../../formato/anatomia";
import type { Sfx } from "../../Video";

const JENGIBRE = "#D9B27A", JENGIBRE_OSC = "#B48A52", JENGIBRE_PULPA = "#F3DCA0", LIMON = "#F6D43B", LIMON_OSC = "#E2B520", LIMON_PULPA = "#FFF2A6";
const MIEL = "#E9A62B", AGUA = "#BFE3F7", TE = "#E8C27A";
const CY = 190;

export const COLORES: Record<string, string> = { s01: "#C9457A", s02: "#2FA05A", s03: "#E07A2E", s04: "#1F8A7A", s05: "#6A3FC9", s06: "#123058", s07: "#2E7BD6" };
export const CORTE_SECO: string[] = [];

const Jengibre: React.FC<{ s?: number; corte?: number }> = ({ s = 1, corte = 999 }) => (
  <g transform={`scale(${s})`}>
    <defs><clipPath id="jgC"><rect x={-300} y={-200} width={300 + corte} height={260} /></clipPath></defs>
    <g clipPath="url(#jgC)">
      <path d="M-150 -30 Q-156 -70 -112 -72 Q-96 -118 -56 -100 Q-30 -132 4 -100 Q40 -112 60 -80 L150 -66 Q176 -40 150 -10 Q130 0 100 0 L-120 0 Q-150 0 -150 -30Z" fill={JENGIBRE} />
      {[-110, -40, 30, 100].map((x) => <path key={x} d={`M${x} -8 q8 -18 0 -36`} stroke={JENGIBRE_OSC} strokeWidth={4} fill="none" />)}
      <path d="M-110 -60 L120 -52" stroke="#fff" strokeWidth={8} opacity={0.2} strokeLinecap="round" />
    </g>
  </g>
);
const Lamina: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse rx={28} ry={22} fill={JENGIBRE_OSC} /><ellipse rx={24} ry={18} fill={JENGIBRE_PULPA} />
    <path d="M-12 -4 Q0 6 12 -4" stroke="#E0C080" strokeWidth={2} fill="none" />
  </g>
);
const MedioLimon: React.FC<{ r?: number }> = ({ r = 60 }) => (
  <g>
    <path d={`M${-r} 0 A${r} ${r} 0 0 0 ${r} 0 Z`} fill={LIMON} />
    <ellipse cx={0} cy={0} rx={r} ry={r * 0.28} fill={LIMON_OSC} />
    <ellipse cx={0} cy={0} rx={r * 0.9} ry={r * 0.24} fill={LIMON_PULPA} />
  </g>
);
const Tarro: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={80} ry={11} fill="#000" opacity={0.3} />
    <path d="M-70 -170 L70 -170 L76 -10 Q76 0 64 0 L-64 0 Q-76 0 -76 -10 Z" fill={MIEL} opacity={0.92} />
    <rect x={-78} y={-196} width={156} height={34} rx={10} fill="#C9A05A" />
    <rect x={-60} y={-150} width={22} height={130} rx={10} fill="#fff" opacity={0.3} />
    <path d="M-40 -110 l14 -8 l14 8 l0 16 l-14 8 l-14 -8z M-12 -110 l14 -8 l14 8 l0 16 l-14 8 l-14 -8z" fill="#F7C65A" opacity={0.7} />
  </g>
);
const Cuchillo: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y}) rotate(14)`}>
    <path d="M0 0 L-8 -150 L58 -150 L58 -40 Q40 -8 0 0 Z" fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={3} />
    <rect x={-12} y={-250} width={70} height={104} rx={14} fill="#3B2A20" />
  </g>
);
const Reloj: React.FC<{ x: number; y: number; u: number; s: number }> = ({ x, y, u, s }) => (s <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={84} fill="#fff" stroke={C.tinta} strokeWidth={8} />
    <path d={`M0 0 L0 -70 A70 70 0 ${u > 0.5 ? 1 : 0} 1 ${70 * Math.sin(u * Math.PI * 2)} ${-70 * Math.cos(u * Math.PI * 2)} Z`} fill={C.verde} opacity={0.7} />
    <line x1={0} y1={0} x2={60 * Math.sin(u * Math.PI * 2)} y2={-60 * Math.cos(u * Math.PI * 2)} stroke={C.tinta} strokeWidth={7} strokeLinecap="round" />
    <circle r={8} fill={C.tinta} />
  </g>
));

// ---------- momentos ----------
const G1 = { abu: W("s01a", "abuela"), gar: W("s01a", "garganta."), jen: W("s01b", "jengibre,"), lim: W("s01b", "limón"), mie: W("s01b", "miel.") };
const G2 = { s: esc("s02").s, cor: W("s02a", "corta"), jen: W("s02a", "jengibre"), lam: W("s02a", "láminas"), fin: V("s02a").e, e: esc("s02").e };
const G3 = { s: esc("s03").s, hie: W("s03a", "hiérvelo"), agu: W("s03a", "agua"), die: W("s03a", "diez"), min: W("s03a", "minutos."), fin: V("s03a").e, e: esc("s03").e };
const G4 = { s: esc("s04").s, apa: W("s04a", "apaga"), cue: W("s04a", "cuélalo"), lim: W("s04a", "limón."), fin: V("s04a").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, tib: W("s05a", "tibio,"), cuc: W("s05a", "cucharada"), mie: W("s05a", "miel."), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, tra: W("s06a", "tradición,"), mie: W("s06a", "miel"), gar: W("s06a", "garganta."), b: V("s06b").s, jen: W("s06b", "jengibre"), est: W("s06b", "estómago"), e: esc("s06").e };
const G7 = { s: esc("s07").s, com: W("s07a", "compártelo"), res: W("s07a", "resfriado."), preg: V("s07b").s, mie: W("s07b", "miel"), nad: W("s07b", "nada?") };

const LAMS = Array.from({ length: 7 }, (_, i) => ({ x: -120 + i * 40, rot: i * 37 }));

// ---------- s01 · gancho: la taza humeante; jengibre, limón y miel a los lados ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const z = io(k(t, V("s01b").s - 0.2, V("s01b").s + 0.4));
  return (
    <g>
      <Cam cx={540} s={lerp(1.8, 1.35, z) * (1 + 0.015 * Math.sin(t * 0.9))}>
        <Halo x={540} y={TOPE - 160} r={380} id="h1" color="#FFE6C8" />
        <Apoyado x={540} m={salto(t, G1.abu)}><TazaF x={540} liquido={TE} vapor={1} t={t} ancho={260} /></Apoyado>
        {z > 0 && <Apoyado x={220} m={salto(t, G1.jen)} s={pop(t, G1.jen - 0.1, 0.35)}><g transform={`translate(220 ${TOPE}) scale(0.8)`}><Jengibre /></g></Apoyado>}
        {z > 0 && <Apoyado x={820} m={salto(t, G1.lim)} s={pop(t, G1.lim - 0.1, 0.35)}><g transform={`translate(820 ${TOPE - 2})`}><g transform="scale(1 -1)"><MedioLimon r={66} /></g></g></Apoyado>}
        {z > 0 && <Apoyado x={940} m={salto(t, G1.mie)} s={pop(t, G1.mie - 0.1, 0.35)}><Tarro x={940} s={0.7} /></Apoyado>}
      </Cam>
      {/* la garganta se dibuja como un cuello sencillo con un brillo cálido */}
      {t > G1.gar - 0.2 && z < 1 && (
        <g transform={`translate(540 ${CY + 230}) scale(${pop(t, G1.gar, 0.4)})`} opacity={1 - z}>
          <path d="M-50 -90 Q-60 0 -46 90 L46 90 Q60 0 50 -90 Z" fill="#F2C9A8" stroke={C.tinta} strokeWidth={6} />
          <ellipse cx={0} cy={0} rx={22} ry={40} fill="#FF9A6A" opacity={0.5 + 0.3 * Math.sin(t * 4)} />
        </g>
      )}
      <Chip t={t} at={G1.jen} texto="JENGIBRE, LIMÓN Y MIEL" y={CY} />
    </g>
  );
};

// ---------- s02 · el jengibre se corta en láminas finas ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const DT = (G2.fin - 0.05 - G2.lam + 0.3) / (LAMS.length - 1), tC = (i: number) => G2.lam - 0.3 + i * DT;
  const hechos = LAMS.filter((_, i) => t >= tC(i)).length;
  const corte = hechos > 0 ? 150 - hechos * 34 : 999;
  return (
    <g>
      <Cam cx={540} s={1.85 * (1 + 0.04 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 120} r={420} id="h2" color="#D8FFD0" />
        <TablaF x={540} ancho={540}>
          <g transform="translate(30 -40) scale(1.1)">
            <Jengibre corte={corte} />
            {LAMS.map((l, i) => {
              const u = outC(k(t, tC(i), tC(i) + 0.3));
              return u > 0 ? <Lamina key={i} x={150 - i * 34 + 40 + 20 * u} y={lerp(-40, 4 - (i % 2) * 6, u)} rot={l.rot * u} s={1.1} /> : null;
            })}
            {t > G2.lam - 0.6 && hechos < LAMS.length && <Cuchillo x={150 - (hechos + 1) * 34 + 8} y={-90 + 70 * Math.abs(Math.sin((t - G2.lam) * Math.PI / DT))} />}
          </g>
        </TablaF>
      </Cam>
      <Chip t={t} at={G2.jen} texto="UN TROCITO DE JENGIBRE" y={CY} hasta={G2.lam - 0.05} />
      <Chip t={t} at={G2.lam} texto="EN LÁMINAS FINAS" y={CY} />
    </g>
  );
};

// ---------- s03 · hierve en dos tazas de agua diez minutos ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const color = mezcla(AGUA, TE, k(t, G3.die, G3.e));
  const hierve = k(t, G3.agu + 0.4, G3.agu + 1.0);
  const reloj = outC(k(t, G3.die - 0.1, G3.die + 0.3));
  return (
    <g>
      <Cam cx={540} s={1.45 * (1 + 0.04 * io(k(t, G3.s, G3.e)))}>
        <Halo x={540} y={TOPE - 200} r={420} id="h3" color="#FFE6C8" />
        <Hornilla t={t} x={540} on={1} ancho={360} />
        <OllaF t={t} x={540} nivel={0.62} color={color} hierve={hierve} id="o3">
          {LAMS.map((l, i) => {
            const a = G3.hie + i * 0.06, u = outC(k(t, a, a + 0.4));
            return u > 0 ? <Lamina key={i} x={l.x} y={lerp(-900, -60 - (i % 3) * 30 + 8 * Math.sin(t * 3 + i) * hierve, u)} rot={l.rot + t * 30 * hierve} s={1.1} /> : null;
          })}
        </OllaF>
        <Vapor t={t} x={540} y={TOPE - 330} fuerza={hierve} />
      </Cam>
      <Reloj x={200} y={CY + 250} u={k(t, G3.die, G3.e)} s={reloj} />
      <Chip t={t} at={G3.agu} texto="2 TAZAS DE AGUA" y={CY} hasta={G3.die - 0.05} />
      <Chip t={t} at={G3.die} texto="10 MINUTOS" y={CY} barra={k(t, G3.die, G3.e)} />
    </g>
  );
};

// ---------- s04 · se apaga, se cuela a la taza y se exprime medio limón ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const on = 1 - k(t, G4.apa, G4.apa + 0.3);
  const vierte = io(k(t, G4.cue - 0.3, G4.cue + 0.1)) * (1 - io(k(t, G4.lim - 0.4, G4.lim - 0.1)));
  const lleno = outC(k(t, G4.cue, G4.lim - 0.2));
  const lim = io(k(t, G4.lim - 0.35, G4.lim)) * (1 - io(k(t, G4.fin + 0.3, G4.e)));
  const aprieta = Math.max(0, Math.sin((t - G4.lim) * Math.PI * 3)) * k(t, G4.lim, G4.lim + 0.1);
  return (
    <g>
      <Cam cx={600} s={1.4 * (1 + 0.04 * io(k(t, G4.s, G4.e)))}>
        <Halo x={600} y={TOPE - 200} r={420} id="h4" color="#D6FFF0" />
        <TazaF x={620} liquido={mezcla(TE, "#F2D880", k(t, G4.lim, G4.fin))} vapor={lleno} t={t} ancho={280} />
        {lleno < 1 && <rect x={500} y={TOPE - 180} width={240} height={(1 - lleno) * 120} fill="#F4F1EA" opacity={0} />}
        {vierte > 0 && (
          <g transform={`translate(${lerp(1200, 820, vierte)} ${TOPE - 560}) rotate(${-80 * vierte})`}>
            <path d="M-130 -100 L130 -100 L110 80 L-110 80 Z" fill="#6A5A4A" />
            <rect x={-140} y={-112} width={280} height={24} rx={10} fill="#4A3E32" />
            <ellipse cx={-120} cy={-100} rx={30} ry={14} fill={TE} />
          </g>
        )}
        {vierte > 0.85 && <Colador x={620} y={TOPE - 330} ancho={230} />}
        {vierte > 0.85 && <path d={`M720 ${TOPE - 600} Q660 ${TOPE - 470} 630 ${TOPE - 340}`} stroke={TE} strokeWidth={22} fill="none" strokeLinecap="round" />}
        {lim > 0 && <g transform={`translate(${lerp(1100, 640, lim)} ${TOPE - 470}) rotate(${10 * aprieta}) scale(${1 + 0.12 * aprieta} ${1 - 0.18 * aprieta})`}><MedioLimon r={60} /></g>}
        {t > G4.lim && t < G4.lim + 1.1 && Array.from({ length: 8 }, (_, i) => { const u = k(t, G4.lim + i * 0.1, G4.lim + i * 0.1 + 0.35); return u > 0 && u < 1 ? <ellipse key={i} cx={640 + (i % 3 - 1) * 10} cy={lerp(TOPE - 450, TOPE - 200, u * u)} rx={6} ry={10} fill={LIMON} /> : null; })}
      </Cam>
      <g transform={`translate(200 ${CY + 250})`} opacity={on}>
        <circle r={60} fill="#3A3F48" stroke={C.tinta} strokeWidth={6} />
        <path d="M-14 22 Q-30 -10 0 -40 Q30 -10 14 22 Z" fill="#4AA8FF" />
      </g>
      <Chip t={t} at={G4.apa} texto="FUEGO APAGADO" y={CY} hasta={G4.cue - 0.05} />
      <Chip t={t} at={G4.cue} texto="COLADO" y={CY} hasta={G4.lim - 0.05} />
      <Chip t={t} at={G4.lim} texto="½ LIMÓN" y={CY} />
    </g>
  );
};

// ---------- s05 · tibio: una cucharada de miel ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const cuch = io(k(t, G5.cuc - 0.4, G5.cuc)) * (1 - io(k(t, G5.fin, G5.e)));
  const vierte = k(t, G5.mie - 0.1, G5.fin);
  const termo = 1 - 0.5 * k(t, G5.s, G5.tib);
  return (
    <g>
      <Cam cx={560} s={1.65 * (1 + 0.04 * io(k(t, G5.s, G5.e)))}>
        <Halo x={560} y={TOPE - 180} r={420} id="h5" color="#E6D6FF" />
        <TazaF x={560} liquido={mezcla("#F2D880", "#E8B85A", vierte)} vapor={termo} t={t} ancho={300} />
        {cuch > 0 && (
          <g transform={`translate(${lerp(1100, 610, cuch)} ${TOPE - 380}) rotate(${-15 - 35 * vierte})`}>
            <rect x={0} y={-12} width={300} height={24} rx={12} fill="#C9CED5" />
            <ellipse cx={-30} cy={0} rx={70} ry={38} fill={F.aceroLuz} />
            <ellipse cx={-30} cy={-6} rx={54} ry={22} fill={MIEL} opacity={1 - vierte * 0.8} />
          </g>
        )}
        {vierte > 0 && vierte < 1 && <path d={`M${590} ${TOPE - 370} Q580 ${TOPE - 300} 560 ${TOPE - 200}`} stroke={MIEL} strokeWidth={10} fill="none" strokeLinecap="round" />}
        <Listo t={t} at={G5.fin} x={560} y={TOPE - 200} />
      </Cam>
      <Chip t={t} at={G5.tib} texto="TIBIO" y={CY} hasta={G5.cuc - 0.05} />
      <Chip t={t} at={G5.cuc} texto="1 CDA DE MIEL" y={CY} />
    </g>
  );
};

// ---------- s06 · en tu cuerpo, por tradición: la garganta y el estómago ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const foco = camara(t, [
    [G6.s - 0.1, { z: 0.92, fx: 540, fy: 960 }], [G6.mie - 0.4, { z: 1.0, fx: 545, fy: 900 }], [G6.gar, { z: 2.6, fx: 548, fy: 560 }],
    [G6.jen, { z: 2.6, fx: 552, fy: 600 }], [G6.est + 0.1, { z: 2.7, fx: 600, fy: 905 }], [G6.e + 0.3, { z: 2.85, fx: 605, fy: 905 }],
  ]);
  const dig = io(k(t, G6.mie - 0.3, G6.gar));
  return (
    <g>
      <g transform={`translate(0 ${-DY})`}>
        <Anatomia t={t} foco={foco} activo={{ digestivo: dig }} dig={{ at: G6.mie - 0.2, color: MIEL }} />
      </g>
      <Chip t={t} at={G6.tra - 0.1} texto="POR TRADICIÓN" y={CY} />
      <Chip t={t} at={G6.gar} texto="GARGANTA" y={CY + 105} hasta={G6.est - 0.05} />
      <Chip t={t} at={G6.est} texto="ESTÓMAGO" y={CY + 105} />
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
  const boton = pop(t, G7.com, 0.35) * (1 - k(t, G7.preg - 0.2, G7.preg));
  const vuela = k(t, G7.com + 0.2, G7.com + 1.2);
  return (
    <g>
      <Cam cx={540} s={1.2 * (1 + 0.03 * k(t, G7.s, esc("s07").e))}>
        <path d={`M440 0 L640 0 L${540 + 260} ${TOPE - 20} L${540 - 260} ${TOPE - 20} Z`} fill="#FFFFFF" opacity={0.12} />
        <Halo x={540} y={TOPE - 220} r={420} id="h7" color="#D6E8FF" />
        <g transform={`translate(0 ${(1 - sube) * 60})`} opacity={sube}>
          <rect x={330} y={TOPE - 56} width={420} height={56} rx={14} fill={F.madTop} />
          <rect x={330} y={TOPE - 56} width={420} height={12} rx={6} fill={F.madLuz} />
          <rect x={330} y={TOPE - 14} width={420} height={10} fill={C.verde} opacity={0.9} />
          <TazaF x={540} y={TOPE - 56} liquido="#E8B85A" vapor={1} t={t} ancho={280} />
        </g>
        <Apoyado x={200} m={salto(t, G7.mie)} s={pop(t, G7.mie, 0.35)}><Tarro x={200} s={0.75} /></Apoyado>
      </Cam>
      {boton > 0.01 && (
        <g transform={`translate(540 ${CY - 20}) scale(${boton})`} opacity={clamp(boton)}>
          <circle r={88} fill="rgba(20,20,22,.82)" stroke={C.verde} strokeWidth={6} />
          <g transform={`translate(${vuela > 0 && vuela < 1 ? 260 * vuela : 0} ${vuela > 0 && vuela < 1 ? -120 * Math.sin(Math.PI * vuela) : 0}) scale(1.4)`}><path d="M-34 6 L36 -26 L10 34 L2 12 Z M2 12 L36 -26" fill="#fff" stroke="#fff" strokeWidth={4} strokeLinejoin="round" /></g>
          <text y={135} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={44} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" letterSpacing={1}>COMPÁRTELO</text>
        </g>
      )}
      <Pildora t={t} at={G7.mie} x={290} y={CY + 10} texto="CON MIEL" fondo="#FFD98A" />
      <Pildora t={t} at={G7.nad} x={790} y={CY + 10} texto="SIN NADA" fondo="#E6EEF6" />
      {t >= G7.mie && <text x={540} y={CY + 32} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={60} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" opacity={pop(t, G7.mie + 0.15, 0.3)}>o</text>}
    </g>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.abu, v: 0.5 }, { s: "pop", t: G1.gar, v: 0.6 }, { s: "pop", t: G1.jen, v: 0.6 }, { s: "pop", t: G1.lim, v: 0.6 }, { s: "pop", t: G1.mie, v: 0.6 },
  { s: "pop", t: G2.jen, v: 0.6 }, ...LAMS.map((_, i) => ({ s: "corte" as Sfx, t: G2.lam - 0.3 + i * ((G2.fin - 0.05 - G2.lam + 0.3) / (LAMS.length - 1)), v: 0.55 })),
  { s: "chorrito", t: G3.s + 0.1, v: 0.5 }, { s: "pop", t: G3.agu, v: 0.6 }, { s: "hervor", t: G3.agu + 0.4, v: 0.7 }, { s: "tic", t: G3.die, v: 0.6 }, { s: "tic", t: G3.die + 0.5, v: 0.5 },
  { s: "click", t: G4.apa, v: 0.7 }, { s: "chorrito", t: G4.cue, v: 0.8 }, { s: "pop", t: G4.lim, v: 0.6 }, { s: "chorrito", t: G4.lim + 0.05, v: 0.4 },
  { s: "pop", t: G5.tib, v: 0.5 }, { s: "pop", t: G5.cuc, v: 0.6 }, { s: "remover", t: G5.mie + 0.2, v: 0.5 }, { s: "ding", t: G5.fin, v: 0.6 },
  { s: "pop", t: G6.tra, v: 0.6 }, { s: "whoosh", t: G6.mie - 0.3, v: 0.4 }, { s: "pop", t: G6.gar, v: 0.5 }, { s: "whoosh", t: G6.jen, v: 0.4 }, { s: "toque", t: G6.est, v: 0.6 },
  { s: "pop", t: G7.com, v: 0.5 }, { s: "whoosh", t: G7.com + 0.2, v: 0.4 }, { s: "pop", t: G7.mie, v: 0.6 }, { s: "pop", t: G7.nad, v: 0.6 },
];
