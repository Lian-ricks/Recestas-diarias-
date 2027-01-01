// Tostada de aguacate con huevo · FORMATO B. Sartén, cuenco y plato; «en tu cuerpo» con el corazón (potasio) y el hígado (colina).
import React from "react";
import { Chip, Cuenco, Hornilla, SartenF, PlatoF, Listo, F, TOPE, mezcla, V, esc, k, io, outC, lerp, pop, rnd, clamp } from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Anatomia, camara } from "../../formato/anatomia";
import { Cierre } from "../../formato/cierre";
import type { Sfx } from "../../Video";

const AGUACATE = "#3E6B2A", AGUACATE_PULPA = "#C8DC6A", AGUACATE_CLARO = "#E8EE9C", SEMILLA = "#7A4A2A", PURE = "#B9D05A";
const LIMON = "#9CCB3B", LIMON_PULPA = "#E6F2A0";
const PAN = "#C99A5E", PAN_MIGA = "#E8CFA0", PAN_TOSTADO = "#9A6430", CORTEZA = "#7A4A22";
const CASCARA = "#F3E3C8", CASCARA_OSC = "#D9C3A0", YEMA = "#F7B32B", CLARA = "#FFFDF6";
const CY = 190;

export const COLORES: Record<string, string> = { s01: "#2FA05A", s02: "#E07A2E", s03: "#1F8A7A", s04: "#6A3FC9", s05: "#C9457A", s06: "#123058", s07: "#2FA05A" };
export const CORTE_SECO: string[] = [];

// ---------- piezas de perfil ----------
const FORMA_AG = "M0 -230 C40 -230 52 -170 70 -120 C100 -80 112 -40 100 -10 C88 14 50 18 0 18 C-50 18 -88 14 -100 -10 C-112 -40 -100 -80 -70 -120 C-52 -170 -40 -230 0 -230Z";
const Aguacate: React.FC<{ abre?: number; semilla?: number; s?: number; vacia?: number }> = ({ abre = 0, semilla = 0, s = 1, vacia = 0 }) => {
  if (abre <= 0) return (<g transform={`scale(${s})`}><path d={FORMA_AG} fill={AGUACATE} /><path d="M-40 -180 C-60 -120 -70 -60 -60 -20" stroke="#5E8A3E" strokeWidth={10} fill="none" opacity={0.6} strokeLinecap="round" /></g>);
  const sep = 120 * abre;
  const Mitad: React.FC<{ d: number; conSemilla: boolean; vac: number }> = ({ d, conSemilla, vac }) => (
    <g transform={`translate(${d * sep} 0)`}>
      <path d={FORMA_AG} fill={AGUACATE} />
      <path d={FORMA_AG} transform="translate(0 -4) scale(0.9)" fill={mezcla(AGUACATE_PULPA, "#5E8A3E", vac)} />
      {vac < 1 && <path d={FORMA_AG} transform="translate(0 -14) scale(0.62)" fill={AGUACATE_CLARO} opacity={0.8 * (1 - vac)} />}
      {conSemilla && <circle cx={0} cy={-70 - semilla * 260} r={46} fill={SEMILLA} transform={`rotate(${semilla * 200} 0 ${-70 - semilla * 260})`} opacity={1 - clamp((semilla - 0.8) * 5)} />}
      {conSemilla && semilla > 0 && <circle cx={0} cy={-70} r={46} fill="#B9C85A" opacity={clamp(semilla * 3) * (1 - vac)} />}
    </g>
  );
  return <g transform={`scale(${s})`}><Mitad d={-1} conSemilla={false} vac={0} /><Mitad d={1} conSemilla vac={vacia} /></g>;
};
const MedioLimon: React.FC<{ r?: number }> = ({ r = 60 }) => (
  <g>
    <path d={`M${-r} 0 A${r} ${r} 0 0 0 ${r} 0 Z`} fill={LIMON} />
    <ellipse cx={0} cy={0} rx={r} ry={r * 0.28} fill="#7FAE27" />
    <ellipse cx={0} cy={0} rx={r * 0.9} ry={r * 0.24} fill={LIMON_PULPA} />
  </g>
);
const Salero: React.FC<{ x: number; y: number; giro: number }> = ({ x, y, giro }) => (
  <g transform={`translate(${x} ${y}) rotate(${giro})`}>
    <rect x={-40} y={-40} width={80} height={130} rx={20} fill="#EEF2F6" stroke="#B8C2CC" strokeWidth={4} />
    <path d="M-40 -30 Q0 -90 40 -30 Z" fill="#C9CED5" />
    {[-14, 0, 14].map((dx) => <circle key={dx} cx={dx} cy={-52} r={3} fill="#6A737D" />)}
  </g>
);
const Huevo: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 -120 C46 -120 70 -50 66 -10 C62 30 34 50 0 50 C-34 50 -62 30 -66 -10 C-70 -50 -46 -120 0 -120Z" fill={CASCARA} />
    <path d="M-30 -80 C-44 -50 -46 -20 -40 0" stroke="#fff" strokeWidth={10} opacity={0.5} fill="none" strokeLinecap="round" />
    <path d="M40 -40 C46 -10 40 20 24 34" stroke={CASCARA_OSC} strokeWidth={6} opacity={0.6} fill="none" strokeLinecap="round" />
  </g>
);
/** huevo frito de perfil (clara plana y yema en cúpula), base en y=0; `cuaja` 0..1 pasa de transparente a blanco */
const HuevoFrito: React.FC<{ s?: number; cuaja?: number }> = ({ s = 1, cuaja = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-130 0 Q-140 -22 -100 -28 Q-60 -40 -10 -34 Q50 -44 100 -30 Q140 -22 128 0 Z" fill={mezcla("#F4EFD8", CLARA, cuaja)} opacity={0.75 + 0.25 * cuaja} />
    {cuaja > 0.6 && <path d="M-120 -4 Q-110 -16 -90 -20" stroke="#E6C58A" strokeWidth={5} fill="none" opacity={(cuaja - 0.6) * 2} strokeLinecap="round" />}
    <path d="M-44 -30 Q-44 -86 0 -88 Q44 -86 44 -30 Z" fill={YEMA} />
    <ellipse cx={-14} cy={-66} rx={12} ry={8} fill="#FFE08A" opacity={0.8} />
  </g>
);
/** rebanada de pan tumbada, de perfil (base en y=0); `tostado` 0..1; `untado` 0..1 = capa de aguacate encima */
const Rebanada: React.FC<{ ancho?: number; tostado?: number; untado?: number }> = ({ ancho = 300, tostado = 0, untado = 0 }) => {
  const a = ancho / 2;
  return (
    <g>
      <path d={`M${-a} 0 Q${-a - 14} -40 ${-a + 10} -58 L${a - 10} -58 Q${a + 14} -40 ${a} 0 Z`} fill={mezcla(CORTEZA, "#4E2A12", tostado * 0.6)} />
      <path d={`M${-a + 12} -8 L${-a + 16} -50 L${a - 16} -50 L${a - 12} -8 Z`} fill={mezcla(PAN_MIGA, PAN_TOSTADO, tostado * 0.75)} />
      {[-0.6, -0.25, 0.15, 0.5].map((f, i) => <ellipse key={i} cx={f * a} cy={-28 + (i % 2) * 8} rx={6} ry={4} fill={mezcla("#C9A878", "#6E4420", tostado)} opacity={0.7} />)}
      {untado > 0 && <path d={`M${-a * untado + 6} -56 Q${-a * untado} -84 ${-a * untado + 30} -86 L${a * untado - 30} -86 Q${a * untado} -84 ${a * untado - 6} -56 Z`} fill={PURE} />}
      {untado > 0.7 && [-0.5, -0.1, 0.35].map((f, i) => <circle key={i} cx={f * a} cy={-74} r={4} fill="#7FA03A" opacity={0.7} />)}
    </g>
  );
};
/** la tostada terminada (pan + aguacate + huevo), base en y=0 */
const Tostada: React.FC<{ s?: number; huevo?: number }> = ({ s = 1, huevo = 1 }) => (
  <g transform={`scale(${s})`}>
    <Rebanada tostado={1} untado={1} />
    {huevo > 0 && <g transform={`translate(0 ${-84 - (1 - huevo) * 700})`}><HuevoFrito s={0.95} /></g>}
    {huevo >= 1 && [-60, 20, 70].map((x, i) => <circle key={i} cx={x} cy={-130 - (i % 2) * 20} r={3} fill="#2E2A26" />)}
  </g>
);
const Tenedor: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-10} y={-330} width={20} height={200} rx={10} fill="#3B2A20" />
    <rect x={-26} y={-140} width={52} height={40} rx={10} fill={F.aceroLuz} />
    {[-20, -7, 7, 20].map((d) => <rect key={d} x={d - 4} y={-104} width={8} height={100} rx={4} fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={1.5} />)}
  </g>
);

// ---------- momentos ----------
const G1 = { hue: W("s01a", "huevo"), sei: W("s01a", "seis"), pro: W("s01a", "proteína."), agu: W("s01b", "aguacate"), des: W("s01b", "desayuno"), lis: W("s01b", "listo.") };
const G2 = { s: esc("s02").s, tue: W("s02a", "tuesta"), reb: W("s02a", "rebanada"), int: W("s02a", "integral."), fin: V("s02a").e, e: esc("s02").e };
const G3 = { s: esc("s03").s, mac: W("s03a", "machaca"), med: W("s03a", "medio"), agu: W("s03a", "aguacate"), sal: W("s03a", "sal"), got: W("s03a", "gotas"), lim: W("s03a", "limón."), fin: V("s03a").e, e: esc("s03").e };
const G4 = { s: esc("s04").s, sar: W("s04a", "sartén,"), coc: W("s04a", "cocina"), hue: W("s04a", "huevo"), fue: W("s04a", "fuego"), med: W("s04a", "medio."), fin: V("s04a").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, unt: W("s05a", "unta"), pan: W("s05a", "pan"), hue: W("s05a", "huevo"), enc: W("s05a", "encima."), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, pot: W("s06a", "potasio"), pre: W("s06a", "presión"), b: V("s06b").s, col: W("s06b", "colina"), hig: W("s06b", "hígado"), e: esc("s06").e };
const G7 = { s: esc("s07").s, gua: W("s07a", "guárdala"), des: W("s07a", "desayuno."), preg: V("s07b").s, fri: W("s07b", "frito"), rev: W("s07b", "revuelto?"), e: esc("s07").e };

// ---------- s01 · gancho: la tostada servida; el huevo y el aguacate a los lados ----------
const S01: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Cam cx={540} s={1.5 * (1 + 0.02 * Math.sin(t * 0.9))}>
      <Halo x={540} y={TOPE - 160} r={400} id="h1" color="#DFFFD6" />
      <Apoyado x={540} m={salto(t, G1.lis)}><PlatoF x={540} ancho={420}><g transform="translate(0 -30)"><Tostada s={1.05} /></g></PlatoF></Apoyado>
      <Apoyado x={300} m={salto(t, G1.hue)} s={pop(t, G1.hue - 0.2, 0.35)}><Huevo x={300} y={TOPE - 52} s={1.05} /></Apoyado>
      <Apoyado x={765} m={salto(t, G1.agu)} s={pop(t, G1.agu - 0.2, 0.35)}><g transform={`translate(765 ${TOPE - 20})`}><Aguacate s={0.75} /></g></Apoyado>
      <Destellos t={t} at={G1.lis} x={540} y={TOPE - 180} r={230} n={8} seed={3} />
    </Cam>
    <Chip t={t} at={G1.sei} texto="6 G DE PROTEÍNA" y={CY} hasta={G1.agu - 0.05} />
    <Chip t={t} at={G1.agu} texto="AGUACATE + HUEVO" y={CY} />
  </g>
);

// ---------- s02 · la rebanada cae en la sartén y se tuesta ----------
const tostado = (t: number) => io(k(t, G2.reb + 0.3, G2.fin + 0.6));
const S02: React.FC<{ t: number }> = ({ t }) => {
  const sar = cae(t, G2.s - 0.25, 900);
  const pan = outC(k(t, G2.reb - 0.15, G2.reb + 0.3));
  const vuelta = k(t, G2.int + 0.1, G2.int + 0.6);
  return (
    <g>
      <Cam cx={560} s={1.6 * (1 + 0.04 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 140} r={420} id="h2" color="#FFE6C8" />
        {sar.vis && (
          <Apoyado x={540} m={sar}>
            <Hornilla t={t} x={540} on={1} ancho={400} />
            <SartenF t={t} x={540} chisporrotea={0.3 * k(t, G2.reb + 0.3, G2.reb + 0.6)}>
              {pan > 0 && <g transform={`translate(0 ${lerp(-900, -60, pan) - 200 * Math.sin(Math.PI * vuelta)}) rotate(${180 * vuelta} 0 -30)`}><Rebanada ancho={320} tostado={tostado(t)} /></g>}
            </SartenF>
          </Apoyado>
        )}
        {/* el calor que sube al tostar */}
        {tostado(t) > 0.1 && Array.from({ length: 5 }, (_, i) => {
          const f = ((t * 0.9 + i / 5) % 1 + 1) % 1;
          return <path key={i} d={`M${440 + i * 50} ${TOPE - 150 - f * 200} q12 -20 0 -40`} stroke="#FFF3D6" strokeWidth={6} fill="none" opacity={0.5 * (1 - f) * tostado(t)} strokeLinecap="round" />;
        })}
      </Cam>
      <Chip t={t} at={G2.reb} texto="1 REBANADA INTEGRAL" y={CY} />
    </g>
  );
};

// ---------- s03 · medio aguacate al cuenco; se machaca con sal y limón ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const cu = cae(t, G3.s - 0.25, 900);
  const ag = io(k(t, G3.med - 0.35, G3.med)) * (1 - io(k(t, G3.sal - 0.2, G3.sal + 0.1)));
  const abre = io(k(t, G3.med, G3.agu));
  const pulpa = outC(k(t, G3.agu, G3.agu + 0.4));
  const tf = io(k(t, G3.mac - 0.1, G3.mac + 0.2)) * (1 - io(k(t, G3.fin + 0.2, G3.fin + 0.5)));
  const machaca = io(k(t, G3.agu + 0.2, G3.fin));
  const sal = io(k(t, G3.sal - 0.3, G3.sal)) * (1 - io(k(t, G3.sal + 0.5, G3.sal + 0.8)));
  const lim = io(k(t, G3.got - 0.3, G3.got)) * (1 - io(k(t, G3.fin + 0.1, G3.fin + 0.4)));
  return (
    <g>
      <Cam cx={540} s={1.7 * (1 + 0.04 * io(k(t, G3.s, G3.e)))}>
        <Halo x={540} y={TOPE - 140} r={420} id="h3" color="#D6FFF2" />
        {cu.vis && (
          <Apoyado x={540} m={cu}>
            <Cuenco x={540} ancho={380} color={F.ceramica} colorOsc={F.ceramicaOsc} lleno={pulpa > 0 ? mezcla(AGUACATE_PULPA, PURE, machaca) : undefined} alto={pulpa > 0 ? 30 + 30 * pulpa : 50}>
              {pulpa > 0 && pulpa < 1 && <ellipse cx={0} cy={lerp(-400, -160, pulpa)} rx={70} ry={50} fill={AGUACATE_PULPA} />}
              {machaca < 0.6 && pulpa >= 1 && <ellipse cx={-10} cy={-168} rx={80 * (1 - machaca)} ry={36 * (1 - machaca)} fill={AGUACATE_CLARO} opacity={0.8} />}
              {k(t, G3.sal, G3.sal + 0.5) > 0 && Array.from({ length: 10 }, (_, i) => <circle key={i} cx={-40 + (i % 5) * 20} cy={lerp(-520, -170, k(t, G3.sal + i * 0.03, G3.sal + 0.35 + i * 0.03))} r={4} fill="#fff" opacity={1 - machaca * 0.7} />)}
            </Cuenco>
          </Apoyado>
        )}
        {ag > 0 && <g transform={`translate(${lerp(1250, 730, ag)} ${TOPE - 240})`}><Aguacate s={0.6} abre={abre} semilla={0} vacia={k(t, G3.agu, G3.agu + 0.3)} /></g>}
        {tf > 0 && <Tenedor x={540 + 50 * Math.sin((t - G3.mac) * 8)} y={TOPE - 150 - (1 - tf) * 600 - 30 * Math.abs(Math.sin((t - G3.mac) * 8))} rot={-10} />}
        {sal > 0 && <Salero x={lerp(1150, 620, sal)} y={TOPE - 560} giro={160 + 10 * Math.sin(t * 24)} />}
        {lim > 0 && <g transform={`translate(${lerp(-200, 470, lim)} ${TOPE - 520}) rotate(${-160 * lim})`}><MedioLimon r={62} /></g>}
        {lim > 0.9 && k(t, G3.got, G3.fin) < 1 && Array.from({ length: 6 }, (_, i) => {
          const f = ((t * 2 + i / 6) % 1 + 1) % 1;
          return <ellipse key={i} cx={480 + (i % 3) * 10} cy={lerp(TOPE - 480, TOPE - 180, f)} rx={6} ry={9} fill={LIMON_PULPA} />;
        })}
      </Cam>
      <Chip t={t} at={G3.med} texto="½ AGUACATE" y={CY} hasta={G3.sal - 0.05} />
      <Chip t={t} at={G3.sal} texto="SAL Y LIMÓN" y={CY} />
    </g>
  );
};

// ---------- s04 · el huevo cae en la sartén y se fríe ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const sar = cae(t, G4.s - 0.25, 900);
  const cae_ = k(t, G4.hue - 0.35, G4.hue);
  const rompe = k(t, G4.hue, G4.hue + 0.35);
  const cuaja = io(k(t, G4.hue + 0.2, G4.fin + 0.5));
  const fuego = t < G4.fue ? 1 : 1 - 0.35 * io(k(t, G4.fue, G4.med));
  return (
    <g>
      <Cam cx={560} s={1.6 * (1 + 0.04 * io(k(t, G4.s, G4.e)))}>
        <Halo x={540} y={TOPE - 140} r={420} id="h4" color="#EBDDFF" />
        {sar.vis && (
          <Apoyado x={540} m={sar}>
            <Hornilla t={t} x={540} on={fuego} ancho={400} />
            <SartenF t={t} x={540} chisporrotea={rompe > 0 ? 0.9 * (1 - 0.5 * cuaja) : 0}>
              {rompe > 0 && <g transform={`translate(0 -58) scale(${lerp(0.4, 1, outC(rompe))})`}><HuevoFrito s={1.05} cuaja={cuaja} /></g>}
            </SartenF>
          </Apoyado>
        )}
        {cae_ > 0 && rompe < 1 && (rompe <= 0
          ? <Huevo x={540} y={lerp(TOPE - 1100, TOPE - 260, cae_ * cae_)} s={0.8} rot={20} />
          : <g opacity={1 - rompe}>
              <path d={`M${490 - 60 * rompe} ${TOPE - 280} L540 ${TOPE - 280} L530 ${TOPE - 230} Z`} fill={CASCARA} />
              <path d={`M540 ${TOPE - 280} L${590 + 60 * rompe} ${TOPE - 280} L550 ${TOPE - 230} Z`} fill={CASCARA} />
            </g>)}
      </Cam>
      <Chip t={t} at={G4.hue} texto="1 HUEVO" y={CY} hasta={G4.fue - 0.05} />
      <Chip t={t} at={G4.fue} texto="FUEGO MEDIO" y={CY} />
    </g>
  );
};

// ---------- s05 · en el plato: se unta el aguacate y el huevo cae encima ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const pl = cae(t, G5.s - 0.25, 900);
  const unta = io(k(t, G5.unt, G5.pan + 0.3));
  const huevo = outC(k(t, G5.enc - 0.35, G5.enc + 0.05));
  const cuch = io(k(t, G5.unt - 0.3, G5.unt)) * (1 - io(k(t, G5.pan + 0.3, G5.pan + 0.6)));
  return (
    <g>
      <Cam cx={540} s={1.75 * (1 + 0.04 * io(k(t, G5.s, G5.e)))}>
        <Halo x={540} y={TOPE - 160} r={420} id="h5" color="#FFE0EE" />
        {pl.vis && (
          <Apoyado x={540} m={pl}>
            <PlatoF x={540} ancho={420}>
              <g transform="translate(0 -30)">
                <Rebanada tostado={1} untado={unta} />
                {huevo > 0 && <g transform={`translate(0 ${lerp(-900, -84, huevo)})`}><HuevoFrito s={0.95} /></g>}
              </g>
            </PlatoF>
          </Apoyado>
        )}
        {cuch > 0 && (
          <g transform={`translate(${lerp(1100, 540 + 110 * Math.cos((t - G5.unt) * 5), cuch)} ${TOPE - 210}) rotate(-70)`}>
            <rect x={-12} y={-300} width={24} height={220} rx={12} fill="#3B2A20" />
            <path d="M-22 -90 L22 -90 L18 0 Q0 14 -18 0 Z" fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={3} />
            <ellipse cx={0} cy={-20} rx={16} ry={10} fill={PURE} />
          </g>
        )}
        <Listo t={t} at={G5.enc + 0.1} x={540} y={TOPE - 200} />
      </Cam>
      <Chip t={t} at={G5.unt} texto="UNTA EL AGUACATE" y={CY} hasta={G5.hue - 0.05} />
      <Chip t={t} at={G5.hue} texto="HUEVO ENCIMA" y={CY} />
    </g>
  );
};

// ---------- s06 · en tu cuerpo: corazón (potasio) e hígado (colina) ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const foco = camara(t, [
    [G6.s - 0.1, { z: 0.95, fx: 540, fy: 900 }], [G6.pot - 0.2, { z: 1.0, fx: 540, fy: 880 }], [G6.pre + 0.1, { z: 2.8, fx: 568, fy: 690 }],
    [G6.b - 0.1, { z: 2.9, fx: 568, fy: 686 }], [G6.col, { z: 1.4, fx: 530, fy: 820 }], [G6.hig + 0.1, { z: 2.6, fx: 500, fy: 880 }], [G6.e + 0.3, { z: 2.8, fx: 500, fy: 880 }],
  ]);
  const cor = io(k(t, G6.pot - 0.1, G6.pre)) * (1 - 0.6 * io(k(t, G6.b, G6.col)));
  const hig = io(k(t, G6.col - 0.1, G6.hig + 0.1));
  return (
    <g>
      <g transform={`translate(0 ${-DY})`}>
        <Anatomia t={t} foco={foco} activo={{ corazon: cor, higado: hig }} cor={{ at: G6.pot, color: AGUACATE_PULPA }} dig={{ at: G6.col, color: YEMA }} />
      </g>
      <Chip t={t} at={G6.pot} texto="POTASIO" y={CY} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.pre} texto="PRESIÓN NORMAL" y={CY + 105} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.col} texto="COLINA DEL HUEVO" y={CY} />
      <Chip t={t} at={G6.hig} texto="HÍGADO" y={CY + 105} />
    </g>
  );
};

// ---------- s07 · cierre ----------
const Revuelto: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${TOPE})`}>
    <PlatoF x={0} ancho={200} alto={50}>
      <g transform="translate(0 -14)">
        {[[-40, -10], [-10, -22], [20, -12], [45, -4], [-20, -2], [8, -34], [30, -28]].map(([dx, dy], i) => <ellipse key={i} cx={dx} cy={dy} rx={24} ry={15} fill={i % 2 ? "#F7D460" : "#F2C43A"} />)}
      </g>
    </PlatoF>
  </g>
);
const S07: React.FC<{ t: number }> = ({ t }) => (
  <Cierre t={t} s={G7.s} e={G7.e} cta={{ at: G7.gua, tipo: "guardar" }} preg={G7.preg}
    op1={{ at: G7.fri, texto: "FRITO", fondo: "#FFF0B8" }} op2={{ at: G7.rev, texto: "REVUELTO", fondo: "#FFD9A8" }}
    plato={<PlatoF x={540} y={TOPE - 56} ancho={400}><g transform="translate(0 -28)"><Tostada s={0.95} /></g></PlatoF>}
    lados={<>
      {t > G7.fri - 0.2 && <Apoyado x={200} m={salto(t, G7.fri)} s={pop(t, G7.fri, 0.35)}><g transform={`translate(200 ${TOPE})`}><PlatoF x={0} ancho={200} alto={50}><g transform="translate(0 -14)"><HuevoFrito s={0.62} /></g></PlatoF></g></Apoyado>}
      {t > G7.rev - 0.2 && <Apoyado x={880} m={salto(t, G7.rev)} s={pop(t, G7.rev, 0.35)}><Revuelto x={880} /></Apoyado>}
    </>} />
);

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.hue, v: 0.6 }, { s: "pop", t: G1.sei, v: 0.6 }, { s: "pop", t: G1.agu, v: 0.6 }, { s: "dings", t: G1.lis, v: 0.4 },
  { s: "plato", t: G2.s + 0.2, v: 0.5 }, { s: "pop", t: G2.reb, v: 0.6 }, { s: "chisporroteo", t: G2.reb + 0.3, v: 0.5 }, { s: "whoosh", t: G2.int + 0.1, v: 0.4 },
  { s: "plato", t: G3.s + 0.2, v: 0.5 }, { s: "pop", t: G3.med, v: 0.6 }, { s: "plato", t: G3.agu + 0.35, v: 0.4 }, { s: "remover", t: G3.agu + 0.3, v: 0.6 }, { s: "pop", t: G3.sal, v: 0.5 }, { s: "rallar", t: G3.sal + 0.05, v: 0.3 }, { s: "chorrito", t: G3.got, v: 0.4 },
  { s: "plato", t: G4.s + 0.2, v: 0.5 }, { s: "toque", t: G4.hue, v: 0.6 }, { s: "pop", t: G4.hue, v: 0.6 }, { s: "chisporroteo", t: G4.hue + 0.1, v: 0.8 }, { s: "pop", t: G4.fue, v: 0.5 },
  { s: "plato", t: G5.s + 0.2, v: 0.5 }, { s: "pop", t: G5.unt, v: 0.5 }, { s: "remover", t: G5.unt + 0.1, v: 0.4 }, { s: "pop", t: G5.hue, v: 0.6 }, { s: "plato", t: G5.enc, v: 0.5 }, { s: "ding", t: G5.enc + 0.1, v: 0.6 },
  { s: "pop", t: G6.pot, v: 0.6 }, { s: "whoosh", t: G6.pot + 0.1, v: 0.4 }, { s: "pop", t: G6.pre, v: 0.5 }, { s: "whoosh", t: G6.col - 0.1, v: 0.4 }, { s: "pop", t: G6.col, v: 0.6 }, { s: "pop", t: G6.hig, v: 0.5 },
  { s: "ding", t: G7.s + 0.15, v: 0.5 }, { s: "pop", t: G7.gua, v: 0.5 }, { s: "click", t: G7.gua + 0.25, v: 0.6 }, { s: "pop", t: G7.fri, v: 0.6 }, { s: "pop", t: G7.rev, v: 0.6 },
];
