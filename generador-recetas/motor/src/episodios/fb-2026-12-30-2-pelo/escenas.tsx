// Leche de almendras con semillas de calabaza · FORMATO B. «En tu cuerpo» con los primeros planos de pelo y uñas (formato/partes.tsx).
import React from "react";
import { Chip, BolVidrio, Licuadora, LIC_FONDO, VasoAlto, Jarra, ChorroF, TazaF, Colador, Listo, F, TOPE, mezcla, C, FONT_SANS, V, esc, k, io, outC, lerp, pop, rnd, clamp, vaiven } from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Pelo, Unas } from "../../formato/partes";
import type { Sfx } from "../../Video";

const ALMENDRA = "#A8673A", ALMENDRA_OSC = "#7A4422", ALMENDRA_LUZ = "#D09060", CALABAZA = "#5E8A3A", CALABAZA_BORDE = "#C9D89A";
const AGUA = "#BFE3F7", LECHE = "#F5EEDF", CANELA = "#9A5A2A";
const CY = 190;

export const COLORES: Record<string, string> = { s01: "#8A3FC9", s02: "#2E7BD6", s03: "#2FA05A", s04: "#6A3FC9", s05: "#E07A2E", s06: "#123058", s07: "#C9457A" };
export const CORTE_SECO: string[] = [];

const Almendra: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 -22 C14 -18 18 4 10 16 C6 22 -6 22 -10 16 C-18 4 -14 -18 0 -22Z" fill={ALMENDRA} />
    <path d="M-4 -12 C-8 -2 -8 8 -4 14" stroke={ALMENDRA_OSC} strokeWidth={2} fill="none" opacity={0.7} />
    <path d="M4 -14 C8 -6 8 4 6 10" stroke={ALMENDRA_LUZ} strokeWidth={2.5} fill="none" opacity={0.7} />
  </g>
);
const Pepita: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse rx={16} ry={9} fill={CALABAZA_BORDE} />
    <ellipse rx={13} ry={6.5} fill={CALABAZA} />
    <ellipse cx={-4} cy={-2} rx={5} ry={2} fill="#8EB860" opacity={0.8} />
  </g>
);
const Luna: React.FC<{ x: number; y: number; u: number }> = ({ x, y, u }) => (u <= 0 ? null : (
  <g transform={`translate(${x} ${y}) scale(${u})`} opacity={clamp(u)}>
    <circle r={120} fill="#0E1E3A" stroke="#F2E6B0" strokeWidth={6} />
    <path d="M18 -60 A62 62 0 1 0 18 60 A48 48 0 1 1 18 -60Z" fill="#F7E7A0" />
    {[[-70, -40], [60, -70], [70, 50], [-50, 70]].map(([sx, sy], i) => <path key={i} d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z" fill="#fff" transform={`translate(${sx} ${sy})`} />)}
  </g>
));

// ---------- momentos ----------
const G1 = { pel: W("s01a", "pelo"), una: W("s01a", "uñas"), com: W("s01a", "comes."), alm: W("s01b", "almendras"), cal: W("s01b", "calabaza"), nec: W("s01b", "necesitan.") };
const G2 = { s: esc("s02").s, med: W("s02a", "media"), alm: W("s02a", "almendras"), noc: W("s02a", "noche."), e: esc("s02").e };
const G3 = { s: esc("s03").s, esc: W("s03a", "escúrrelas"), lic: W("s03a", "licuadora"), dos: W("s03a", "dos"), cal: W("s03a", "calabaza."), e: esc("s03").e };
const G4 = { s: esc("s04").s, agu: W("s04a", "agua"), can: W("s04a", "canela,"), lcu: W("s04a", "licúa"), min: W("s04a", "minuto."), fin: V("s04a").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, cue: W("s05a", "cuélala"), tel: W("s05a", "tela"), exp: W("s05a", "exprímela"), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, zin: W("s06a", "zinc"), cab: W("s06a", "cabello"), una: W("s06a", "uñas"), b: V("s06b").s, bio: W("s06b", "biotina"), pel: W("s06b", "pelo."), e: esc("s06").e };
const G7 = { s: esc("s07").s, gua: W("s07a", "guárdala"), sem: W("s07a", "semana."), preg: V("s07b").s, fri: W("s07b", "fría"), tib: W("s07b", "tibia?") };

// almendras en el bol: posiciones fijas, se hinchan con el remojo
const ALMS = (() => { const R = rnd(7); return Array.from({ length: 22 }, (_, i) => ({ x: -110 + (i % 8) * 31 + (Math.floor(i / 8) % 2) * 14 + (R() - 0.5) * 8, y: -34 - Math.floor(i / 8) * 26 - R() * 6, rot: R() * 360, o: i / 22 })); })();

// ---------- s01 · gancho: la leche en el centro; pelo y uñas; almendras y semillas a los lados ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const R = rnd(3);
  return (
    <g>
      <Cam cx={540} s={1.45 * (1 + 0.02 * Math.sin(t * 0.9))}>
        <Halo x={540} y={TOPE - 220} r={380} id="h1" color="#F0E6FF" />
        <Apoyado x={540} m={salto(t, G1.com)}><VasoAlto x={540} alto={420} nivel={0.85} color={LECHE} id="v1" /></Apoyado>
        <Apoyado x={300} m={salto(t, G1.alm)} s={pop(t, G1.alm - 0.15, 0.35)}>
          <g transform={`translate(300 ${TOPE})`}>
            <path d="M-110 -70 Q-100 0 -55 0 L55 0 Q100 0 110 -70 Z" fill="#E9E2D6" />
            {Array.from({ length: 12 }, (_, i) => <Almendra key={i} x={-80 + (i % 6) * 32} y={-78 - Math.floor(i / 6) * 22} rot={R() * 360} s={1.2} />)}
            <rect x={-114} y={-76} width={228} height={12} rx={6} fill="#C9BFAE" />
          </g>
        </Apoyado>
        <Apoyado x={780} m={salto(t, G1.cal)} s={pop(t, G1.cal - 0.15, 0.35)}>
          <g transform={`translate(780 ${TOPE})`}>
            <path d="M-110 -70 Q-100 0 -55 0 L55 0 Q100 0 110 -70 Z" fill="#E9E2D6" />
            {Array.from({ length: 14 }, (_, i) => <Pepita key={i} x={-84 + (i % 7) * 28} y={-76 - Math.floor(i / 7) * 18} rot={R() * 360} s={1.15} />)}
            <rect x={-114} y={-76} width={228} height={12} rx={6} fill="#C9BFAE" />
          </g>
        </Apoyado>
        <Destellos t={t} at={G1.nec} x={540} y={TOPE - 260} r={220} n={8} seed={3} />
      </Cam>
      <Chip t={t} at={G1.pel} texto="PELO" x={360} y={CY} hasta={V("s01b").s - 0.05} />
      <Chip t={t} at={G1.una} texto="UÑAS" x={720} y={CY} hasta={V("s01b").s - 0.05} />
      <Chip t={t} at={G1.alm} texto="ALMENDRAS" x={310} y={CY} />
      <Chip t={t} at={G1.cal} texto="SEMILLAS DE CALABAZA" x={720} y={CY + 105} />
    </g>
  );
};

// ---------- s02 · las almendras caen al agua y pasan la noche ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const bol = cae(t, G2.s - 0.2, 1000);
  const hinchan = 1 + 0.25 * io(k(t, G2.noc + 0.2, G2.e));
  const luna = outC(k(t, G2.noc - 0.1, G2.noc + 0.4));
  const noche = io(k(t, G2.noc - 0.1, G2.noc + 0.5));
  return (
    <g>
      <Cam cx={lerp(540, 600, noche)} s={1.75 * (1 + 0.04 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 140} r={380} id="h2" color="#D6E8FF" />
        {bol.vis && (
          <Apoyado x={540} m={bol}>
            <BolVidrio x={540} ancho={360} nivel={0.7} color={AGUA} id="b2">
              {ALMS.map((a, i) => {
                const at = G2.alm + a.o * 0.6, u = outC(k(t, at, at + 0.4));
                if (u <= 0) return null;
                return <Almendra key={i} x={a.x} y={lerp(-1300, a.y, u)} rot={a.rot + (1 - u) * 200} s={1.25 * hinchan} />;
              })}
            </BolVidrio>
          </Apoyado>
        )}
        {noche > 0 && <rect x={-400} y={-400} width={2000} height={2000} fill="#0A1430" opacity={0.25 * noche} />}
      </Cam>
      <Luna x={230} y={CY + 230} u={luna} />
      <Chip t={t} at={G2.med} texto="½ TAZA DE ALMENDRAS" y={CY} hasta={G2.noc - 0.05} />
      <Chip t={t} at={G2.noc} texto="TODA LA NOCHE" y={CY} />
    </g>
  );
};

// ---------- licuadora ----------
const NIVEL = (t: number) => 0.62 * outC(k(t, G4.agu + 0.2, G4.agu + 1.1));
const MIX = (t: number) => io(k(t, G4.lcu + 0.1, G4.fin));
const LicuadoraLeche: React.FC<{ t: number; id: string; licua?: number; tapa?: number }> = ({ t, id, licua = 0, tapa = 0 }) => {
  const mix = MIX(t), nivel = NIVEL(t);
  return (
    <Licuadora t={t} x={580} nivel={nivel + 0.04 * mix} color={mix > 0 ? mezcla(AGUA, LECHE, mix) : AGUA} licua={licua} tapa={tapa} id={id}>
      {mix < 1 && (
        <g opacity={1 - mix}>
          {ALMS.map((a, i) => {
            const at = G3.esc + 0.35 + a.o * 0.4, u = io(k(t, at, at + 0.4));
            if (u <= 0) return null;
            return <Almendra key={i} x={a.x * 0.6} y={lerp(-1100, LIC_FONDO - 24 + a.y * 0.8, u) - nivel * 6 * Math.sin(t * 3 + i)} rot={a.rot} s={1.4} />;
          })}
          {Array.from({ length: 16 }, (_, i) => {
            const at = (i < 8 ? G3.dos : G3.cal) + 0.05 + (i % 8) * 0.03, u = io(k(t, at, at + 0.35));
            if (u <= 0) return null;
            return <Pepita key={i} x={-60 + (i % 8) * 17} y={lerp(LIC_FONDO - 320, LIC_FONDO - 90 - Math.floor(i / 8) * 16, u)} rot={i * 47} s={1.2} />;
          })}
          {k(t, G4.can + 0.1, G4.can + 0.5) > 0 && Array.from({ length: 10 }, (_, i) => <circle key={i} cx={-30 + i * 7} cy={LIC_FONDO - 120 - nivel * 300 + Math.sin(i) * 6} r={3} fill={CANELA} opacity={k(t, G4.can + 0.1, G4.can + 0.5)} />)}
        </g>
      )}
    </Licuadora>
  );
};

// s03 · escurre las almendras en la licuadora y se añaden las semillas de calabaza
const Cucharada: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const ent = io(k(t, at - 0.45, at - 0.1)) * (1 - io(k(t, at + 0.5, at + 0.85)));
  if (ent <= 0) return null;
  const inc = k(t, at - 0.05, at + 0.25);
  return (
    <g transform={`translate(${lerp(x + 600, x, ent)} ${y}) rotate(${-15 - 40 * inc})`}>
      <rect x={0} y={-10} width={300} height={20} rx={10} fill="#C9CED5" />
      <ellipse cx={-20} cy={0} rx={60} ry={30} fill={F.aceroLuz} />
      {inc < 0.6 && [-36, -18, 0].map((dx) => <Pepita key={dx} x={-20 + dx + 18} y={-8} s={1} />)}
    </g>
  );
};
const S03: React.FC<{ t: number }> = ({ t }) => {
  const lic = cae(t, G3.s - 0.25, 1100);
  const col = io(k(t, G3.esc - 0.4, G3.esc)) * (1 - io(k(t, G3.esc + 1.0, G3.esc + 1.4)));
  const tira = io(k(t, G3.esc + 0.2, G3.esc + 0.5));
  return (
    <g>
      <Cam cx={580} s={1.28 * (1 + 0.05 * io(k(t, G3.s, G3.e)))}>
        <Halo x={580} y={TOPE - 330} r={430} id="h3" color="#D8FFD0" />
        {lic.vis && <Apoyado x={580} m={lic}><LicuadoraLeche t={t} id="l3" /></Apoyado>}
        {col > 0 && (
          <g transform={`translate(${lerp(-200, 470, col)} ${TOPE - 620}) rotate(${40 * tira} 120 0)`}>
            <Colador x={120} y={0} ancho={230} />
            {tira < 0.4 && ALMS.slice(0, 8).map((a, i) => <Almendra key={i} x={60 + (i % 4) * 34} y={-14 - Math.floor(i / 4) * 18} rot={a.rot} s={1.2} />)}
          </g>
        )}
        <Cucharada t={t} at={G3.dos + 0.1} x={600} y={TOPE - 600} />
        <Cucharada t={t} at={G3.cal + 0.1} x={600} y={TOPE - 600} />
      </Cam>
      <Chip t={t} at={G3.esc} texto="ESCURRIDAS" y={CY} hasta={G3.dos - 0.05} />
      <Chip t={t} at={G3.dos} texto="2 CDAS DE SEMILLAS" y={CY} />
    </g>
  );
};

// s04 · dos vasos de agua, canela y licúa un minuto
const S04: React.FC<{ t: number }> = ({ t }) => {
  const vaso = io(k(t, G4.agu - 0.35, G4.agu)) * (1 - io(k(t, G4.agu + 1.1, G4.agu + 1.35)));
  const can = io(k(t, G4.can - 0.4, G4.can)) * (1 - io(k(t, G4.can + 0.6, G4.can + 0.9)));
  const tapa = io(k(t, G4.lcu - 0.35, G4.lcu - 0.05));
  const licua = k(t, G4.lcu, G4.lcu + 0.1) * (1 - k(t, G4.fin + 0.1, G4.fin + 0.3));
  return (
    <g>
      <Cam cx={600} s={1.12 + 0.015 * licua * vaiven(t, 9)}>
        <Halo x={580} y={TOPE - 330} r={430} id="h4" color="#E6D6FF" />
        <LicuadoraLeche t={t} id="l4" licua={licua} tapa={tapa} />
        {vaso > 0 && <Jarra x={lerp(1300, 860, vaso)} y={400} giro={105 * vaso} nivel={1 - k(t, G4.agu + 0.2, G4.agu + 1.1)} color={AGUA} ancho={130} alto={180} asa />}
        {vaso > 0.85 && <ChorroF x1={690} y1={450} x2={600} y2={TOPE - 200} u={k(t, G4.agu + 0.15, G4.agu + 1.15)} color={AGUA} ancho={26} />}
        {can > 0 && (
          <g transform={`translate(${lerp(1200, 680, can)} ${TOPE - 680}) rotate(${-30 + 10 * Math.sin(t * 20) * can})`}>
            <path d="M-20 -14 L20 -14 L14 14 L-14 14 Z" fill="#fff" opacity={0.0} />
            {[0, 1].map((i) => <rect key={i} x={-90} y={-12 + i * 18} width={180} height={16} rx={8} fill={i ? "#8A4A22" : CANELA} />)}
          </g>
        )}
        {k(t, G4.can, G4.can + 0.6) > 0 && k(t, G4.can, G4.can + 0.6) < 1 && Array.from({ length: 12 }, (_, i) => <circle key={i} cx={640 + (i % 4) * 10} cy={lerp(TOPE - 660, TOPE - 330, k(t, G4.can + i * 0.03, G4.can + 0.5 + i * 0.03))} r={4} fill={CANELA} />)}
        <Destellos t={t} at={G4.fin} x={580} y={TOPE - 380} r={200} n={8} seed={14} />
      </Cam>
      <Chip t={t} at={G4.agu} texto="2 VASOS DE AGUA" y={CY} hasta={G4.lcu - 0.05} />
      <Chip t={t} at={G4.lcu} texto="LICÚA 1 MIN" y={CY} barra={k(t, G4.lcu, G4.fin)} />
    </g>
  );
};

// s05 · se cuela con una tela y se exprime: la leche cae a la jarra y la pulpa se queda en la tela
const S05: React.FC<{ t: number }> = ({ t }) => {
  const jar = cae(t, G5.s - 0.2, 900);
  const vierte = io(k(t, G5.cue - 0.2, G5.cue + 0.15)) * (1 - io(k(t, G5.tel + 0.4, G5.tel + 0.8)));
  const exp = k(t, G5.exp - 0.1, G5.fin + 0.3);
  const giro = exp * 540;
  const nivel = 0.5 * outC(k(t, G5.cue + 0.2, G5.exp)) + 0.25 * outC(exp);
  const bolsa = 1 - 0.35 * exp;
  return (
    <g>
      <Cam cx={540} s={1.35 * (1 + 0.04 * io(k(t, G5.s, G5.e)))}>
        <Halo x={540} y={TOPE - 260} r={420} id="h5" color="#FFE6C8" />
        {jar.vis && (
          <Apoyado x={540} m={jar}>
            <g transform={`translate(540 ${TOPE})`}>
              <defs><clipPath id="j5"><path d="M-120 -380 L110 -380 L125 -360 L105 0 L-105 0 Z" /></clipPath></defs>
              <ellipse cx={0} cy={6} rx={130} ry={14} fill="#000" opacity={0.3} />
              <g clipPath="url(#j5)"><rect x={-150} y={-370 * nivel} width={300} height={400} fill={LECHE} /></g>
              <path d="M-120 -380 L110 -380 L140 -404 L148 -390 L125 -360 L105 0 L-105 0 Z" fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={6} />
              <path d="M-118 -320 q-70 10 -64 110 q4 90 70 110" stroke={F.vidrioBorde} strokeWidth={18} fill="none" opacity={0.7} />
            </g>
          </Apoyado>
        )}
        {/* la tela: una bolsa colgando sobre la jarra que se retuerce al exprimirla */}
        {t > G5.cue - 0.3 && (
          <g transform={`translate(540 ${TOPE - 520})`}>
            <path d={`M-150 -60 Q0 -90 150 -60 Q${120 * bolsa} ${150 * bolsa} 0 ${200 * bolsa} Q${-120 * bolsa} ${150 * bolsa} -150 -60Z`} fill="#F4F1EA" stroke="#D8D1C2" strokeWidth={4} opacity={0.95} />
            {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-130 + i * 52} -64 Q${-60 + i * 24} ${60 * bolsa} 0 ${190 * bolsa}`} stroke="#E0D8C8" strokeWidth={2} fill="none" />)}
            <path d="M-150 -60 Q0 -90 150 -60" stroke="#D8D1C2" strokeWidth={8} fill="none" />
            {exp > 0 && <g transform={`translate(0 -90) rotate(${giro})`}><path d="M-40 -10 L40 10 M-40 10 L40 -10" stroke="#D8D1C2" strokeWidth={10} strokeLinecap="round" /></g>}
          </g>
        )}
        {vierte > 0 && <Jarra x={lerp(1250, 760, vierte)} y={360} giro={105 * vierte} nivel={1 - k(t, G5.cue, G5.tel + 0.5)} color={LECHE} ancho={160} alto={220} />}
        {vierte > 0.85 && <ChorroF x1={600} y1={400} x2={540} y2={TOPE - 560} u={k(t, G5.cue + 0.1, G5.tel + 0.5)} color={LECHE} ancho={26} />}
        {t > G5.cue + 0.2 && t < G5.e - 0.1 && Array.from({ length: 10 }, (_, i) => {
          const per = exp > 0 ? 0.35 : 0.7, f = ((t - G5.cue - 0.2 + i * per / 10) % per) / per;
          return <ellipse key={i} cx={540 + (i % 3 - 1) * 6} cy={lerp(TOPE - 320, TOPE - 370 * nivel, f)} rx={6} ry={10} fill={LECHE} />;
        })}
      </Cam>
      <Chip t={t} at={G5.tel} texto="COLADA CON TELA" y={CY} />
    </g>
  );
};

// s06 · en tu cuerpo: pelo (zinc), uñas (zinc) y otra vez pelo (biotina)
const S06: React.FC<{ t: number }> = ({ t }) => {
  const aUnas = io(k(t, G6.una - 0.25, G6.una + 0.1)) * (1 - io(k(t, G6.b + 0.15, G6.b + 0.45)));
  const z1 = 1 + 0.12 * k(t, G6.s, G6.una);
  const z2 = 1 + 0.1 * k(t, G6.una, G6.b);
  const z3 = 1.05 + 0.15 * k(t, G6.b, G6.e);
  const uPelo = t < G6.b ? io(k(t, G6.cab - 0.3, G6.cab + 0.2)) : io(k(t, G6.pel - 0.3, G6.pel + 0.2)) * 0.6 + 0.4;
  return (
    <g>
      <g transform={`translate(0 ${-DY})`}>
        {aUnas < 1 && <Pelo t={t} u={uPelo} at={t < G6.b ? G6.zin : G6.bio} color={t < G6.b ? CALABAZA_BORDE : ALMENDRA_LUZ} z={t < G6.b ? z1 : z3} />}
        {aUnas > 0 && <Unas t={t} u={io(k(t, G6.una, G6.una + 0.5))} at={G6.una - 0.1} color={CALABAZA_BORDE} z={z2} o={aUnas} />}
      </g>
      <Chip t={t} at={G6.zin} texto="ZINC" y={CY} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.cab} texto="CABELLO" y={CY + 105} hasta={G6.una - 0.05} />
      <Chip t={t} at={G6.una} texto="UÑAS" y={CY + 105} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.bio} texto="BIOTINA" y={CY} />
      <Chip t={t} at={G6.pel} texto="PELO" y={CY + 105} />
    </g>
  );
};

// s07 · cierre: el vaso en su pedestal, guárdala para la semana y fría o tibia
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
  const boton = pop(t, G7.gua, 0.35) * (1 - k(t, G7.preg - 0.2, G7.preg));
  const lleno = k(t, G7.gua + 0.25, G7.gua + 0.4);
  const cal = pop(t, G7.sem, 0.4) * (1 - k(t, G7.preg, G7.preg + 0.3));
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
          <VasoAlto x={540} y={TOPE - 56} alto={440} nivel={0.86} color={LECHE} id="v7" />
          {Array.from({ length: 8 }, (_, i) => <circle key={i} cx={505 + i * 9} cy={TOPE - 56 - 440 * 0.86 + 4} r={3} fill={CANELA} />)}
        </g>
        {t > G7.fri - 0.2 && (
          <Apoyado x={250} m={salto(t, G7.fri)} s={pop(t, G7.fri, 0.35)}>
            <g transform={`translate(250 ${TOPE - 60})`}>{[0, 1].map((i) => <rect key={i} x={-60 + i * 50} y={-50 + i * 30} width={70} height={64} rx={12} fill="#E8F6FF" stroke="#BFE3F7" strokeWidth={4} opacity={0.9} transform={`rotate(${i * 14 - 8})`} />)}</g>
          </Apoyado>
        )}
        {t > G7.tib - 0.2 && <Apoyado x={840} m={salto(t, G7.tib)} s={pop(t, G7.tib, 0.35)}><TazaF x={840} liquido={LECHE} vapor={1} t={t} ancho={170} /></Apoyado>}
      </Cam>
      {cal > 0.01 && (
        <g transform={`translate(170 ${CY + 160}) scale(${cal})`} opacity={clamp(cal)}>
          <rect x={-70} y={-60} width={140} height={130} rx={16} fill="#fff" stroke={C.tinta} strokeWidth={6} />
          <rect x={-70} y={-60} width={140} height={36} rx={14} fill="#E2394A" />
          {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-56 + (i % 3) * 40} y={-10 + Math.floor(i / 3) * 36} width={30} height={26} rx={5} fill={i === 4 ? C.verde : "#E6E8EC"} />)}
        </g>
      )}
      {boton > 0.01 && (
        <g transform={`translate(540 ${CY - 20}) scale(${boton * (1 + 0.14 * Math.sin(Math.PI * clamp(k(t, G7.gua + 0.25, G7.gua + 0.55))))})`} opacity={clamp(boton)}>
          <circle r={88} fill="rgba(20,20,22,.82)" stroke={C.verde} strokeWidth={6} />
          <path d="M-30 -42 L30 -42 L30 46 L0 24 L-30 46 Z" fill={lleno > 0.5 ? C.verde : "none"} stroke="#fff" strokeWidth={9} strokeLinejoin="round" />
          <text y={135} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={44} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" letterSpacing={1}>GUÁRDALA</text>
        </g>
      )}
      <Pildora t={t} at={G7.fri} x={300} y={CY + 10} texto="FRÍA" fondo="#CFEFFF" />
      <Pildora t={t} at={G7.tib} x={780} y={CY + 10} texto="TIBIA" fondo="#FFD9A8" />
      {t >= G7.fri && <text x={540} y={CY + 32} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={60} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" opacity={pop(t, G7.fri + 0.15, 0.3)}>o</text>}
      <Listo t={t} at={G7.s + 0.15} x={540} y={TOPE - 300} />
    </g>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.pel, v: 0.6 }, { s: "pop", t: G1.una, v: 0.6 }, { s: "pop", t: G1.alm, v: 0.6 }, { s: "pop", t: G1.cal, v: 0.6 }, { s: "dings", t: G1.nec, v: 0.5 },
  { s: "plato", t: G2.s + 0.22, v: 0.5 }, { s: "pop", t: G2.med, v: 0.6 }, ...[0, 1, 2, 3].map((i) => ({ s: "tic" as Sfx, t: G2.alm + 0.3 + i * 0.15, v: 0.5 })), { s: "campana", t: G2.noc, v: 0.4 },
  { s: "plato", t: G3.s + 0.2, v: 0.5 }, { s: "chorrito", t: G3.esc - 0.2, v: 0.4 }, { s: "pop", t: G3.esc + 0.4, v: 0.5 }, { s: "pop", t: G3.dos, v: 0.6 }, { s: "tic", t: G3.dos + 0.15, v: 0.5 }, { s: "tic", t: G3.cal + 0.15, v: 0.5 },
  { s: "pop", t: G4.agu, v: 0.6 }, { s: "chorrito", t: G4.agu + 0.2, v: 0.9 }, { s: "rallar", t: G4.can, v: 0.3 }, { s: "click", t: G4.lcu - 0.15, v: 0.8 }, { s: "molinillo", t: G4.lcu, v: 1 }, { s: "ding", t: G4.fin, v: 0.5 },
  { s: "plato", t: G5.s + 0.2, v: 0.5 }, { s: "chorrito", t: G5.cue + 0.1, v: 0.8 }, { s: "pop", t: G5.tel, v: 0.6 }, { s: "remover", t: G5.exp, v: 0.5 },
  { s: "pop", t: G6.zin, v: 0.6 }, { s: "pop", t: G6.cab, v: 0.5 }, { s: "whoosh", t: G6.una - 0.25, v: 0.4 }, { s: "pop", t: G6.una, v: 0.5 }, { s: "whoosh", t: G6.b - 0.1, v: 0.4 }, { s: "pop", t: G6.bio, v: 0.6 }, { s: "toque", t: G6.pel, v: 0.6 },
  { s: "ding", t: G7.s + 0.15, v: 0.5 }, { s: "pop", t: G7.gua, v: 0.5 }, { s: "click", t: G7.gua + 0.25, v: 0.6 }, { s: "pop", t: G7.sem, v: 0.5 }, { s: "pop", t: G7.fri, v: 0.6 }, { s: "pop", t: G7.tib, v: 0.6 },
];
