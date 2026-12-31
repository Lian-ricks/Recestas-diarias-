// Arroz con leche y canela · FORMATO B. Todo en una olla de barro con ventana; «en tu cuerpo» con hueso y dientes (calcio).
import React from "react";
import { Chip, Cuenco, Hornilla, OllaF, Jarra, ChorroF, Cucharita, TazaF, Vapor, Listo, F, TOPE, mezcla, V, esc, k, io, outC, lerp, pop, rnd, clamp } from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo, DY } from "../../formato/base";
import { Hueso, Dientes } from "../../formato/partes";
import { Cierre } from "../../formato/cierre";
import type { Sfx } from "../../Video";

const ARROZ = "#FBF7EC", ARROZ_SOMBRA = "#E2DACB", AGUA = "#BFE3F7", LECHE = "#F7F1E4", CREMA = "#EFDDBA", CANELA = "#9A5A2A", CANELA_OSC = "#6E3C18", MIEL = "#E8A93A";
const CY = 190;

export const COLORES: Record<string, string> = { s01: "#C9457A", s02: "#2E7BD6", s03: "#2FA05A", s04: "#E07A2E", s05: "#6A3FC9", s06: "#123058", s07: "#C9457A" };
export const CORTE_SECO: string[] = [];

// ---------- piezas ----------
const Rama: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-90} y={-11} width={180} height={22} rx={11} fill={CANELA} />
    <path d="M-86 -2 L86 -2" stroke={CANELA_OSC} strokeWidth={4} />
    <ellipse cx={-90} cy={0} rx={7} ry={11} fill={CANELA_OSC} />
    <path d="M-84 -6 q-6 6 0 12" stroke="#C88A5A" strokeWidth={3} fill="none" />
  </g>
);
const Botella: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={70} ry={10} fill="#000" opacity={0.3} />
    <path d="M-60 0 L-60 -230 Q-60 -260 -36 -280 L-36 -320 L36 -320 L36 -280 Q60 -260 60 -230 L60 0 Z" fill="#FFFFFF" stroke="#D8DEE6" strokeWidth={5} />
    <rect x={-40} y={-346} width={80} height={30} rx={8} fill="#3D8BFF" />
    <rect x={-60} y={-180} width={120} height={80} fill="#3D8BFF" opacity={0.85} />
    <rect x={-40} y={-158} width={80} height={14} rx={7} fill="#fff" />
    <rect x={-40} y={-134} width={56} height={10} rx={5} fill="#fff" opacity={0.7} />
  </g>
);
/** granos de arroz dentro de la olla (base de la olla en y=0); `hinchado` 0..1 */
const GRANOS = (() => { const R = rnd(11); return Array.from({ length: 46 }, (_, i) => ({ x: (R() - 0.5) * 290, y: -42 - R() * 34 - (i % 3) * 6, rot: R() * 180, o: i / 46 })); })();
const Granos: React.FC<{ t: number; at: number; hinchado?: number; color?: string }> = ({ t, at, hinchado = 0, color = ARROZ }) => (
  <g>
    {GRANOS.map((g, i) => {
      const a = at + g.o * 0.7, u = outC(k(t, a, a + 0.35));
      if (u <= 0) return null;
      return <ellipse key={i} cx={g.x} cy={lerp(-700, g.y, u)} rx={9 + 4 * hinchado} ry={4.5 + 2 * hinchado} fill={i % 4 ? color : ARROZ_SOMBRA} transform={`rotate(${g.rot} ${g.x} ${lerp(-700, g.y, u)})`} />;
    })}
  </g>
);
const Cuchara: React.FC<{ x: number; y: number; rot: number }> = ({ x, y, rot }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-10} y={-420} width={20} height={380} rx={10} fill="#C8925A" />
    <ellipse cx={0} cy={-20} rx={34} ry={50} fill="#B37A42" />
  </g>
);

// ---------- momentos ----------
const G1 = { abu: W("s01a", "abuela"), cal: W("s01a", "calcio."), arr: W("s01b", "arroz"), lec: W("s01b", "leche"), can: W("s01b", "canela,"), oll: W("s01b", "olla.") };
const G2 = { s: esc("s02").s, hie: W("s02a", "hierve"), med: W("s02a", "media"), arr: W("s02a", "arroz"), tz: W("s02a", "taza", 1), agu: W("s02a", "agua."), fin: V("s02a").e, e: esc("s02").e };
const G3 = { s: esc("s03").s, seq: W("s03a", "seque,"), ana: W("s03a", "añade"), dos: W("s03a", "dos"), lec: W("s03a", "leche."), fin: V("s03a").e, e: esc("s03").e };
const G4 = { s: esc("s04").s, ech: W("s04a", "echa"), can: W("s04a", "canela"), coc: W("s04a", "cocina"), baj: W("s04a", "bajo,"), rem: W("s04a", "removiendo."), fin: V("s04a").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, end: W("s05a", "endulza"), mie: W("s05a", "miel"), esp: W("s05a", "espolvorea"), can: W("s05a", "canela."), fin: V("s05a").e, e: esc("s05").e };
const G6 = { s: esc("s06").s, cal: W("s06a", "calcio"), hue: W("s06a", "huesos"), b: V("s06b").s, die: W("s06b", "dientes"), e: esc("s06").e };
const G7 = { s: esc("s07").s, com: W("s07a", "compártelo"), abu: W("s07a", "abuela."), preg: V("s07b").s, fri: W("s07b", "frío"), cal: W("s07b", "caliente?"), e: esc("s07").e };

/** el cuenco servido: arroz con leche cremoso con canela por encima (`canela` 0..1) */
const PUNTOS = (() => { const R = rnd(5); return Array.from({ length: 26 }, () => ({ x: (R() - 0.5) * 260, y: -170 - R() * 40, r: 3 + R() * 3 })); })();
const Servido: React.FC<{ x: number; y?: number; ancho?: number; canela?: number; miel?: number }> = ({ x, y = TOPE, ancho = 400, canela = 1, miel = 0 }) => (
  <Cuenco x={x} y={y} ancho={ancho} color={F.ceramica} colorOsc={F.ceramicaOsc} lleno={CREMA} alto={58}>
    <g transform={`scale(${ancho / 400})`}>
      {GRANOS.slice(0, 18).map((g, i) => <ellipse key={i} cx={g.x * 0.8} cy={-200 - (i % 4) * 9} rx={10} ry={5} fill={ARROZ} opacity={0.8} transform={`rotate(${g.rot} ${g.x * 0.8} ${-200 - (i % 4) * 9})`} />)}
      {miel > 0 && <path d={`M-90 -214 q40 ${-16 * miel} 90 0 t90 0`} stroke={MIEL} strokeWidth={10 * miel} fill="none" strokeLinecap="round" />}
      {PUNTOS.map((p, i) => i / PUNTOS.length < canela && <circle key={i} cx={p.x} cy={p.y - 30} r={p.r} fill={CANELA} />)}
      {canela > 0.5 && <Rama x={60} y={-236} rot={-12} s={0.6} />}
    </g>
  </Cuenco>
);

// ---------- s01 · gancho: el cuenco de la abuela; la leche y la canela a los lados ----------
const S01: React.FC<{ t: number }> = ({ t }) => (
  <g>
    <Cam cx={540} s={1.5 * (1 + 0.02 * Math.sin(t * 0.9))}>
      <Halo x={540} y={TOPE - 200} r={380} id="h1" color="#FFE6F0" />
      <Apoyado x={540} m={salto(t, G1.abu)}><Servido x={540} ancho={380} /></Apoyado>
      <Vapor t={t} x={540} y={TOPE - 300} fuerza={0.6} ancho={200} />
      <Apoyado x={295} m={salto(t, G1.lec)} s={pop(t, G1.lec - 0.15, 0.35)}><Botella x={295} s={0.8} /></Apoyado>
      <Apoyado x={790} m={salto(t, G1.can)} s={pop(t, G1.can - 0.15, 0.35)}><g transform={`translate(790 ${TOPE}) scale(0.8)`}>{[0, 1, 2].map((i) => <Rama key={i} x={0} y={-12 - i * 24} rot={i * 6 - 6} s={0.9} />)}</g></Apoyado>
      <Destellos t={t} at={G1.cal} x={540} y={TOPE - 220} r={220} n={8} seed={3} />
    </Cam>
    <Chip t={t} at={G1.cal} texto="CALCIO" y={CY} hasta={V("s01b").s - 0.05} />
    <Chip t={t} at={G1.arr} texto="ARROZ CON LECHE" y={CY} />
  </g>
);

// ---------- olla ----------
const nivelOlla = (t: number) => {
  const agua = 0.42 * outC(k(t, G2.agu - 0.1, G2.agu + 0.8));
  const seca = agua * (1 - 0.85 * io(k(t, G3.s, G3.seq + 0.3)));
  return seca + 0.55 * outC(k(t, G3.lec - 0.1, G3.fin + 0.4));
};
const colorOlla = (t: number) => (t < G3.ana ? AGUA : mezcla(LECHE, CREMA, io(k(t, G4.coc, G4.fin + 0.5))));
const fuego = (t: number) => (t < G2.hie - 0.2 ? 0.6 : t < G4.baj ? 1 : 1 - 0.6 * io(k(t, G4.baj, G4.baj + 0.4)));
const Olla: React.FC<{ t: number; id: string; children?: React.ReactNode }> = ({ t, id, children }) => {
  const hierve = t < G3.ana ? io(k(t, G2.agu + 0.4, G2.agu + 1.2)) : t < G4.s ? 0.3 : 0.5 * fuego(t);
  return (
    <g>
      <Hornilla t={t} x={540} on={fuego(t)} ancho={380} />
      <OllaF t={t} x={540} nivel={nivelOlla(t)} color={colorOlla(t)} hierve={hierve} id={id}>
        <Granos t={t} at={G2.arr - 0.1} hinchado={io(k(t, G2.fin, G3.seq + 0.3))} color={t < G3.ana ? ARROZ : mezcla(ARROZ, "#FFF6E0", 0.5)} />
        {children}
      </OllaF>
      <Vapor t={t} x={540} y={TOPE - 340} fuerza={hierve} />
    </g>
  );
};

// ---------- s02 · el arroz cae en la olla y luego el agua ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const olla = cae(t, G2.s - 0.25, 1000);
  const taza = io(k(t, G2.med - 0.3, G2.arr)) * (1 - io(k(t, G2.arr + 0.6, G2.arr + 0.9)));
  const vaso = io(k(t, G2.tz - 0.3, G2.agu - 0.05)) * (1 - io(k(t, G2.agu + 0.9, G2.agu + 1.2)));
  return (
    <g>
      <Cam cx={540} s={1.45 * (1 + 0.05 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 260} r={430} id="h2" color="#D6E8FF" />
        {olla.vis && <Apoyado x={540} m={olla}><Olla t={t} id="o2" /></Apoyado>}
        {taza > 0 && (
          <g transform={`translate(${lerp(1250, 690, taza)} ${TOPE - 450}) rotate(${-100 * k(t, G2.arr - 0.15, G2.arr + 0.1)})`}>
            <path d="M-70 -60 L70 -60 L56 50 L-56 50 Z" fill={F.ceramica} stroke={F.ceramicaOsc} strokeWidth={4} />
            {k(t, G2.arr - 0.15, G2.arr + 0.2) < 1 && <ellipse cx={0} cy={-60} rx={66} ry={14} fill={ARROZ} />}
          </g>
        )}
        {vaso > 0 && <Jarra x={lerp(1300, 820, vaso)} y={TOPE - 530} giro={105 * vaso} nivel={1 - k(t, G2.agu, G2.agu + 0.8)} color={AGUA} ancho={130} alto={180} asa />}
        {vaso > 0.85 && <ChorroF x1={650} y1={TOPE - 470} x2={560} y2={TOPE - 140} u={k(t, G2.agu - 0.05, G2.agu + 0.85)} color={AGUA} ancho={26} />}
      </Cam>
      <Chip t={t} at={G2.med} texto="½ TAZA DE ARROZ" y={CY} hasta={G2.tz - 0.05} />
      <Chip t={t} at={G2.tz} texto="1 TAZA DE AGUA" y={CY} />
    </g>
  );
};

// ---------- s03 · el agua se seca y entran dos tazas de leche ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const bot = io(k(t, G3.dos - 0.35, G3.dos)) * (1 - io(k(t, G3.fin + 0.3, G3.fin + 0.6)));
  const vierte = k(t, G3.lec - 0.1, G3.fin + 0.4);
  return (
    <g>
      <Cam cx={560} s={1.6 * (1 + 0.04 * io(k(t, G3.s, G3.e)))}>
        <Halo x={540} y={TOPE - 260} r={430} id="h3" color="#D8FFD0" />
        <Olla t={t} id="o3" />
        {bot > 0 && (
          <g transform={`translate(${lerp(1300, 760, bot)} ${TOPE - 470}) rotate(${-115 * io(k(t, G3.dos, G3.lec))})`}>
            <path d="M-50 60 L-50 -110 Q-50 -130 -30 -146 L-30 -176 L30 -176 L30 -146 Q50 -130 50 -110 L50 60 Z" fill="#FFFFFF" stroke="#D8DEE6" strokeWidth={5} />
            <rect x={-50} y={-40} width={100} height={60} fill="#3D8BFF" opacity={0.85} />
          </g>
        )}
        {bot > 0.85 && vierte > 0 && vierte < 1 && <ChorroF x1={640} y1={TOPE - 440} x2={560} y2={TOPE - 140} u={vierte} color={LECHE} ancho={28} />}
        {/* el agua que se va: vapor más fuerte mientras se seca */}
        <Vapor t={t} x={540} y={TOPE - 360} fuerza={io(k(t, G3.s, G3.seq)) * (1 - k(t, G3.ana, G3.ana + 0.4))} seed={3} />
      </Cam>
      <Chip t={t} at={G3.seq} texto="SIN AGUA" y={CY} hasta={G3.dos - 0.05} />
      <Chip t={t} at={G3.dos} texto="2 TAZAS DE LECHE" y={CY} />
    </g>
  );
};

// ---------- s04 · la rama de canela cae, el fuego baja y se remueve ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const rama = outC(k(t, G4.can - 0.2, G4.can + 0.3));
  const cuch = io(k(t, G4.rem - 0.5, G4.rem - 0.1));
  const gira = (t - G4.rem) * 3.2;
  return (
    <g>
      <Cam cx={540} s={lerp(1.5, 1.7, io(k(t, G4.s, G4.e)))}>
        <Halo x={540} y={TOPE - 260} r={430} id="h4" color="#FFE6C8" />
        <Olla t={t} id="o4">
          {rama > 0 && <Rama x={-20 + 40 * Math.sin(Math.max(0, gira))} y={lerp(-800, -120 - nivelOlla(t) * 150, rama)} rot={lerp(-60, 8, rama)} s={1.1} />}
        </Olla>
        {cuch > 0 && <Cuchara x={540 + 90 * Math.sin(gira * 2) * cuch} y={TOPE - 140 + (1 - cuch) * -500} rot={-12 + 18 * Math.sin(gira * 2)} />}
      </Cam>
      <Chip t={t} at={G4.can} texto="1 RAMA DE CANELA" y={CY} hasta={G4.baj - 0.05} />
      <Chip t={t} at={G4.baj} texto="FUEGO BAJO" y={CY} hasta={G4.rem - 0.05} />
      <Chip t={t} at={G4.rem} texto="REMUEVE" y={CY} />
    </g>
  );
};

// ---------- s05 · servido: miel y canela por encima ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const cu = cae(t, G5.s - 0.2, 900);
  const can = k(t, G5.esp, G5.fin);
  const frasco = io(k(t, G5.esp - 0.4, G5.esp)) * (1 - io(k(t, G5.fin + 0.1, G5.fin + 0.4)));
  return (
    <g>
      <Cam cx={540} s={1.7 * (1 + 0.04 * io(k(t, G5.s, G5.e)))}>
        <Halo x={540} y={TOPE - 200} r={400} id="h5" color="#EBDDFF" />
        {cu.vis && <Apoyado x={540} m={cu}><Servido x={540} ancho={400} canela={can} miel={io(k(t, G5.mie + 0.2, G5.mie + 0.8))} /></Apoyado>}
        <Cucharita t={t} at={G5.mie} x={560} y={TOPE - 300} color={MIEL} />
        {frasco > 0 && (
          <g transform={`translate(${lerp(1200, 600, frasco)} ${TOPE - 520}) rotate(${150 + 12 * Math.sin(t * 22) * frasco})`}>
            <rect x={-40} y={-70} width={80} height={140} rx={14} fill="#F3E9DA" stroke="#C9BFAE" strokeWidth={4} />
            <rect x={-40} y={-20} width={80} height={60} fill={CANELA} opacity={0.8} />
            <rect x={-44} y={-90} width={88} height={26} rx={8} fill="#7A4A2A" />
          </g>
        )}
        {can > 0 && can < 1 && Array.from({ length: 14 }, (_, i) => {
          const f = ((t * 1.6 + i / 14) % 1 + 1) % 1;
          return <circle key={i} cx={560 + (i % 5 - 2) * 14} cy={lerp(TOPE - 470, TOPE - 230, f)} r={4} fill={CANELA} opacity={0.9} />;
        })}
        <Listo t={t} at={G5.fin - 0.1} x={540} y={TOPE - 220} />
      </Cam>
      <Chip t={t} at={G5.mie} texto="1 CDA DE MIEL" y={CY} hasta={G5.esp - 0.05} />
      <Chip t={t} at={G5.esp} texto="CANELA ENCIMA" y={CY} />
    </g>
  );
};

// ---------- s06 · en tu cuerpo: huesos y dientes ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const aDie = io(k(t, G6.b - 0.1, G6.die));
  return (
    <g>
      <g transform={`translate(0 ${-DY})`}>
        {aDie < 1 && <Hueso t={t} u={io(k(t, G6.cal, G6.hue + 0.3))} at={G6.cal - 0.1} color="#FFFFFF" z={1 + 0.15 * k(t, G6.s, G6.b)} />}
        {aDie > 0 && <Dientes t={t} u={io(k(t, G6.die, G6.die + 0.7))} at={G6.b} color="#FFFFFF" z={1.05 + 0.1 * k(t, G6.b, G6.e)} o={aDie} />}
      </g>
      <Chip t={t} at={G6.cal} texto="CALCIO" y={CY} />
      <Chip t={t} at={G6.hue} texto="HUESOS" y={CY + 105} hasta={G6.b - 0.05} />
      <Chip t={t} at={G6.die} texto="DIENTES" y={CY + 105} />
    </g>
  );
};

// ---------- s07 · cierre ----------
const S07: React.FC<{ t: number }> = ({ t }) => (
  <Cierre t={t} s={G7.s} e={G7.e} cta={{ at: G7.com, tipo: "compartir" }} preg={G7.preg}
    op1={{ at: G7.fri, texto: "FRÍO", fondo: "#CFEFFF" }} op2={{ at: G7.cal, texto: "CALIENTE", fondo: "#FFD9A8" }}
    plato={<g><Servido x={540} y={TOPE - 56} ancho={360} /><Vapor t={t} x={540} y={TOPE - 330} fuerza={0.5} ancho={180} /></g>}
    lados={<>
      {t > G7.fri - 0.2 && <Apoyado x={230} m={salto(t, G7.fri)} s={pop(t, G7.fri, 0.35)}><g transform={`translate(230 ${TOPE - 60})`}>{[0, 1].map((i) => <rect key={i} x={-60 + i * 50} y={-50 + i * 30} width={70} height={64} rx={12} fill="#E8F6FF" stroke="#BFE3F7" strokeWidth={4} opacity={0.9} transform={`rotate(${i * 14 - 8})`} />)}</g></Apoyado>}
      {t > G7.cal - 0.2 && <Apoyado x={850} m={salto(t, G7.cal)} s={pop(t, G7.cal, 0.35)}><TazaF x={850} liquido={CREMA} vapor={1} t={t} ancho={160} /></Apoyado>}
    </>} />
);

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.abu, v: 0.5 }, { s: "pop", t: G1.cal, v: 0.6 }, { s: "dings", t: G1.cal + 0.1, v: 0.4 }, { s: "pop", t: G1.lec, v: 0.6 }, { s: "pop", t: G1.can, v: 0.6 },
  { s: "plato", t: G2.s + 0.2, v: 0.5 }, { s: "pop", t: G2.med, v: 0.6 }, ...[0, 1, 2, 3].map((i) => ({ s: "tic" as Sfx, t: G2.arr + i * 0.15, v: 0.5 })), { s: "pop", t: G2.tz, v: 0.5 }, { s: "chorrito", t: G2.agu, v: 0.8 }, { s: "hervor", t: G2.agu + 0.5, v: 0.6 },
  { s: "hervor", t: G3.s + 0.1, v: 0.4 }, { s: "pop", t: G3.seq, v: 0.5 }, { s: "pop", t: G3.dos, v: 0.6 }, { s: "chorrito", t: G3.lec, v: 0.9 },
  { s: "pop", t: G4.can, v: 0.6 }, { s: "tic", t: G4.can + 0.3, v: 0.5 }, { s: "pop", t: G4.baj, v: 0.5 }, { s: "remover", t: G4.rem - 0.1, v: 0.7 }, { s: "pop", t: G4.rem, v: 0.5 },
  { s: "plato", t: G5.s + 0.2, v: 0.5 }, { s: "pop", t: G5.mie, v: 0.6 }, { s: "pop", t: G5.esp, v: 0.5 }, { s: "rallar", t: G5.esp + 0.1, v: 0.3 }, { s: "ding", t: G5.fin - 0.1, v: 0.6 },
  { s: "pop", t: G6.cal, v: 0.6 }, { s: "pop", t: G6.hue, v: 0.5 }, { s: "whoosh", t: G6.b - 0.1, v: 0.4 }, { s: "toque", t: G6.die, v: 0.6 },
  { s: "ding", t: G7.s + 0.15, v: 0.5 }, { s: "pop", t: G7.com, v: 0.5 }, { s: "whoosh", t: G7.com + 0.2, v: 0.4 }, { s: "pop", t: G7.fri, v: 0.6 }, { s: "pop", t: G7.cal, v: 0.6 },
];
