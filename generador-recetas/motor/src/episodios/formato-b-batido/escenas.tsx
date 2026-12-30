// Batido de plátano, avena y ajonjolí · FORMATO B (sin presentador): un protagonista por paso sobre la encimera,
// luz de color por paso, subtítulos arriba. Todo es función pura de t y cada momento sale de la palabra que se dice (W).
import React from "react";
import {
  Chip, BolVidrio, Cuenco, Licuadora, LIC_FONDO, VasoAlto, Jarra, ChorroF, CaeF, Cucharita, TablaF, TazaF, Colador, Listo, F, TOPE, mezcla,
  C, FONT_SANS, V, esc, k, io, outC, lerp, pop, rnd, clamp, vaiven,
} from "../../kit";
import { W, cae, salto, Apoyado, Cam, Destellos, Halo } from "../../formato/base";
import type { Sfx } from "../../Video";

const SESAMO = "#E8D8A6", SESAMO_OSC = "#C9B57A", AVENA = "#D8C095", LECHE = "#F2EADB", BATIDO = "#E6D3A8";
const PLATANO = "#F4D03F", PLATANO_OSC = "#D9AE22", PULPA = "#F6EBC4", CANELA = "#8A4B22";
const CY = 190; // altura de las etiquetas: el plano baja DY, así que en pantalla quedan a ~460, en la pared de color justo encima de los azulejos

export const COLORES: Record<string, string> = {
  s01: "#1F8A7A", s02: "#6A3FC9", s03: "#2E7BD6", s04: "#D2456B", s05: "#2FA05A",
  s06: "#3A6FE0", s07: "#8A3FC9", s08: "#E07A2E", s09: "#1F8A9A", s10: "#C9457A",
};
// pasos que siguen en el mismo plano: sin barrido, la cámara se mueve
export const CORTE_SECO = ["s03", "s06", "s07"];

// ---------- piezas ----------
const Platano1: React.FC<{ dy?: number; rot?: number; tono?: string }> = ({ dy = 0, rot = 0, tono = PLATANO }) => (
  <g transform={`translate(0 ${dy}) rotate(${rot})`}>
    <path d="M-190 -110 Q-165 -30 -40 -26 Q95 -26 172 -128 L186 -124 Q120 4 -40 0 Q-182 -4 -206 -98 Z" fill={tono} />
    <path d="M-170 -70 Q-120 -14 -40 -12 Q80 -12 150 -95" stroke={PLATANO_OSC} strokeWidth={6} fill="none" opacity={0.7} />
    <path d="M168 -126 L196 -160 L206 -152 L184 -120 Z" fill="#7A8A3A" />
    <ellipse cx={-200} cy={-104} rx={9} ry={7} fill="#4A3A22" />
    <path d="M-150 -90 Q-100 -40 -40 -38" stroke="#fff" strokeWidth={8} fill="none" opacity={0.25} strokeLinecap="round" />
  </g>
);
const RacimoPlatano: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={180} ry={13} fill="#000" opacity={0.3} />
    <Platano1 dy={-46} rot={-6} tono="#EBC536" />
    <Platano1 />
  </g>
);
const FrascoSesamo: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => {
  const R = rnd(31);
  return (
    <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={110} ry={13} fill="#000" opacity={0.3} />
      <rect x={-95} y={-250} width={190} height={250} rx={34} fill={F.vidrio} />
      <rect x={-86} y={-200} width={172} height={194} rx={28} fill={SESAMO} />
      {Array.from({ length: 46 }, (_, i) => {
        const cx = -70 + R() * 140, cy = -190 + R() * 176;
        return <ellipse key={i} cx={cx} cy={cy} rx={7} ry={4} fill={SESAMO_OSC} transform={`rotate(${R() * 180} ${cx} ${cy})`} opacity={0.8} />;
      })}
      <rect x={-95} y={-250} width={190} height={250} rx={34} fill="none" stroke={F.vidrioBorde} strokeWidth={5} />
      <rect x={-80} y={-292} width={160} height={50} rx={10} fill="#8A5A34" />
      <rect x={-80} y={-292} width={160} height={12} rx={6} fill="#A06B3F" />
      <path d="M-68 -220 L-68 -40" stroke="#fff" strokeWidth={10} opacity={0.35} strokeLinecap="round" />
    </g>
  );
};
const CuencoAvena: React.FC<{ x: number; ancho?: number }> = ({ x, ancho = 300 }) => (
  <Cuenco x={x} ancho={ancho} lleno={AVENA} alto={ancho * 0.19} color={F.ceramica} colorOsc={F.ceramicaOsc}>
    {Array.from({ length: 14 }, (_, i) => <ellipse key={i} cx={-ancho / 3 + (i % 7) * (ancho / 9)} cy={-ancho * 0.5 - 20 * Math.floor(i / 7) - (i % 3) * 6} rx={10} ry={5} fill="#BFA676" />)}
  </Cuenco>
);
/** azucarera de cerámica (sin texto) */
const Azucarera: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x} ${TOPE})`}>
    <ellipse cx={0} cy={6} rx={120} ry={13} fill="#000" opacity={0.3} />
    <path d="M-110 -170 Q-120 -20 -70 0 L70 0 Q120 -20 110 -170 Z" fill={F.ceramica} />
    <rect x={-112} y={-120} width={224} height={26} fill={F.azulBol} />
    <path d="M-100 -150 Q-104 -60 -80 -20" stroke="#fff" strokeWidth={10} opacity={0.5} fill="none" strokeLinecap="round" />
    <ellipse cx={0} cy={-172} rx={118} ry={22} fill={F.ceramicaOsc} />
    {[-50, -8, 36].map((cx, i) => <rect key={i} x={cx - 18} y={-214 + (i % 2) * 8} width={36} height={34} rx={6} fill="#FFFFFF" stroke="#E3DCCF" strokeWidth={3} />)}
  </g>
);
/** rodaja de plátano vista de frente */
const Rodaja: React.FC<{ x: number; y: number; r?: number; rot?: number; pelada?: boolean }> = ({ x, y, r = 30, rot = 0, pelada = true }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse rx={r} ry={r * 0.82} fill={pelada ? "#E4D49C" : PLATANO_OSC} />
    <ellipse rx={r * 0.88} ry={r * 0.72} fill={PULPA} />
    {[0, 1, 2].map((i) => <circle key={i} cx={Math.cos(i * 2.1) * r * 0.2} cy={Math.sin(i * 2.1) * r * 0.18} r={2.6} fill="#9A7A3A" />)}
  </g>
);
const Reloj: React.FC<{ u: number }> = ({ u }) => (
  <g>
    <circle r={100} fill={F.crema} stroke={F.chipBorde} strokeWidth={10} />
    <circle r={100} fill="none" stroke="#000" strokeWidth={3} opacity={0.2} />
    {Array.from({ length: 12 }, (_, i) => <line key={i} x1={0} x2={0} y1={-80} y2={i % 3 === 0 ? -62 : -70} stroke="#3A2E26" strokeWidth={i % 3 === 0 ? 7 : 4} transform={`rotate(${i * 30})`} strokeLinecap="round" />)}
    <path d={`M0 0 L0 -76 A76 76 0 ${u > 0.5 ? 1 : 0} 1 ${76 * Math.sin(u * 2 * Math.PI)} ${-76 * Math.cos(u * 2 * Math.PI)} Z`} fill={C.verde} opacity={u > 0.001 ? 0.35 : 0} />
    <line x1={0} y1={0} x2={0} y2={-44} stroke="#3A2E26" strokeWidth={9} strokeLinecap="round" transform={`rotate(${240 + 30 * u})`} />
    <line x1={0} y1={0} x2={0} y2={-70} stroke="#3A2E26" strokeWidth={6} strokeLinecap="round" transform={`rotate(${360 * u})`} />
    <circle r={9} fill="#3A2E26" />
  </g>
);
const Burbujas: React.FC<{ t: number; x: number; y: number; ancho: number; alto: number; n?: number }> = ({ t, x, y, ancho, alto, n = 5 }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const b = ((t * 0.8 + i * 0.23) % 1 + 1) % 1;
      return <circle key={i} cx={x - ancho / 2 + (i + 0.5) * (ancho / n) + 6 * Math.sin(t * 3 + i)} cy={y - b * alto} r={5 + 5 * b} fill="none" stroke="#fff" strokeWidth={3} opacity={0.6 * (1 - b)} />;
    })}
  </g>
);

// ---------- momentos ----------
const G1 = { pla: W("s01a", "plátano"), ave: W("s01a", "avena"), ajo: W("s01a", "ajonjolí"), gota: W("s01a", "gota"), azu: W("s01a", "azúcar"), dulce: W("s01b", "dulce"), pla2: W("s01b", "plátano") };
const G2 = { s: esc("s02").s, cdas: W("s02a", "cucharadas"), dos: W("s02a", "dos"), ajo: W("s02a", "ajonjolí"), una: W("s02a", "una"), agua: W("s02a", "agua"), e: esc("s02").e };
const G3 = { s: esc("s03").s, abl: W("s03a", "ablanda"), lic: W("s03a", "licúa"), mej: W("s03a", "mejor"), e: esc("s03").e };
const G4 = { s: esc("s04").s, pla: W("s04a", "plátano"), mad: W("s04a", "maduro"), pin: W("s04a", "pintas"), dul: W("s04a", "dulce"), pel: W("s04b", "pélalo"), cor: W("s04b", "córtalo"), rod: W("s04b", "rodajas"), fin: V("s04b").e, e: esc("s04").e };
const G5 = { s: esc("s05").s, pla: W("s05a", "plátano"), ajo: W("s05a", "ajonjolí"), esc: W("s05a", "escurrido"), dos: W("s05a", "dos"), ave: W("s05a", "avena") };
const G6 = { s: esc("s06").s, vaso: W("s06a", "vaso"), vaca: W("s06a", "vaca"), veg: W("s06a", "vegetal") };
const G7 = { s: esc("s07").s, lic: W("s07a", "licúa"), min: W("s07a", "minuto"), cre: W("s07a", "cremoso"), e: esc("s07").e };
const G8 = { s: esc("s08").s, ave: W("s08a", "avena"), fib: W("s08a", "fibra"), lle: W("s08a", "lleno"), pla: W("s08a", "plátano"), pot: W("s08a", "potasio") };
const G9 = { s: esc("s09").s, fri: W("s09a", "frío"), piz: W("s09a", "pizca"), can: W("s09a", "canela"), fin: V("s09a").e };
const G10 = { s: esc("s10").s, man: W("s10a", "mándaselo"), ami: W("s10a", "amigo"), des: W("s10a", "desayunar"), preg: V("s10b").s, fri: W("s10b", "frío"), tib: W("s10b", "tibio") };

// ---------- s01 · gancho: los tres ingredientes, la azucarera que sobra y el plátano que endulza ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const az = cae(t, G1.gota - 0.25, 1100);
  const sello = pop(t, G1.azu, 0.3);
  const fuera = io(k(t, G1.azu + 0.55, G1.azu + 0.95));
  const zoom = io(k(t, V("s01b").s - 0.1, V("s01b").s + 0.5));
  const cx = lerp(540, 300, zoom), s = lerp(1.4, 1.95, zoom) * (1 + 0.02 * Math.sin(t * 0.9));
  return (
    <g>
      <Cam cx={cx} s={s}>
        <Halo x={300} y={TOPE - 130} r={330} u={zoom} id="h1" color="#FFE9A0" />
        <Apoyado x={300} m={salto(t, G1.pla)}><RacimoPlatano x={300} s={0.62} /></Apoyado>
        <Apoyado x={580} m={salto(t, G1.ave)}><CuencoAvena x={580} ancho={260} /></Apoyado>
        <Apoyado x={830} m={salto(t, G1.ajo)}><FrascoSesamo x={830} s={0.85} /></Apoyado>
        {az.vis && fuera < 1 && (
          <g transform={`translate(${fuera * 900} ${-fuera * 700}) rotate(${fuera * 70} 540 ${TOPE})`}>
            <Apoyado x={540} y={TOPE + 20} m={az} s={1.05}><g transform="translate(0 20)"><Azucarera x={540} /></g></Apoyado>
            {sello > 0 && (
              <g transform={`translate(540 ${TOPE - 95}) scale(${sello * 0.85}) rotate(-12)`} opacity={clamp(sello)}>
                <circle r={150} fill="none" stroke={C.rojo} strokeWidth={24} />
                <line x1={-106} y1={106} x2={106} y2={-106} stroke={C.rojo} strokeWidth={24} strokeLinecap="round" />
              </g>
            )}
          </g>
        )}
        <Destellos t={t} at={G1.dulce} x={300} y={TOPE - 100} r={150} n={8} color="#FFF3B0" seed={3} />
        <Destellos t={t} at={G1.pla2} x={300} y={TOPE - 100} r={180} n={6} color="#FFFFFF" seed={9} />
      </Cam>
      <Chip t={t} at={G1.dulce} texto="DULCE NATURAL" y={CY} />
    </g>
  );
};

// ---------- el ajonjolí en el bol de agua ----------
const BOL_ANCHO = 560, BOL_H = BOL_ANCHO * 0.56;
const SemillasBol: React.FC<{ t: number; hincha?: number }> = ({ t, hincha = 1 }) => (
  <g>
    <CaeF t={t} a={G2.cdas + 0.05} x={-20} y0={-460} y1={-18} n={55} ancho={300} dur={0.45} color={mezcla(SESAMO, "#F7EFD6", hincha - 1)} tam={26 * hincha} forma="grano" seed={5} />
    <CaeF t={t} a={G2.ajo + 0.05} x={20} y0={-460} y1={-34} n={55} ancho={300} dur={0.45} color={mezcla(SESAMO, "#F7EFD6", hincha - 1)} tam={26 * hincha} forma="grano" seed={8} />
  </g>
);
const NIVEL_BOL = (t: number) => 0.72 * outC(k(t, G2.agua + 0.15, G2.agua + 1.0));
const BolSemillas: React.FC<{ t: number; hincha?: number; id: string }> = ({ t, hincha = 1, id }) => (
  <g>
    <defs><clipPath id={`sobre-${id}`}><rect x={0} y={-2000} width={1080} height={2000 + TOPE - BOL_H} /></clipPath></defs>
    <BolVidrio x={540} ancho={BOL_ANCHO} nivel={NIVEL_BOL(t)} id={id}><SemillasBol t={t} hincha={hincha} /></BolVidrio>
    <g clipPath={`url(#sobre-${id})`} transform={`translate(540 ${TOPE})`}><SemillasBol t={t} hincha={hincha} /></g>
    {NIVEL_BOL(t) > 0.5 && <Burbujas t={t} x={540} y={TOPE - 30} ancho={360} alto={BOL_H * 0.6} />}
  </g>
);

// s02 · remojo: el bol cae, dos cucharadas de ajonjolí y el reloj corre una hora
const S02: React.FC<{ t: number }> = ({ t }) => {
  const bol = cae(t, G2.s - 0.2, 1000);
  const reloj = pop(t, G2.una, 0.35);
  const hora = k(t, G2.una, G2.e + 0.4);
  const jarra = io(k(t, G2.agua - 0.35, G2.agua)) * (1 - io(k(t, G2.agua + 1.0, G2.agua + 1.3)));
  return (
    <g>
      <Cam cx={540} s={1.6 * (1 + 0.04 * io(k(t, G2.s, G2.e)))}>
        <Halo x={540} y={TOPE - 160} r={420} id="h2" color="#E6D6FF" />
        {bol.vis && <Apoyado x={540} m={bol}><BolSemillas t={t} id="b2" /></Apoyado>}
        <Cucharita t={t} at={G2.cdas + 0.05} x={600} y={TOPE - 420} color={SESAMO} />
        <Cucharita t={t} at={G2.ajo + 0.05} x={480} y={TOPE - 420} color={SESAMO} desde="izq" />
        {jarra > 0 && <Jarra x={lerp(1200, 770, jarra)} y={630} giro={105 * jarra} nivel={1 - k(t, G2.agua + 0.15, G2.agua + 1.0)} color={F.agua} ancho={150} alto={200} asa />}
        {jarra > 0.85 && <ChorroF x1={580} y1={690} x2={540} y2={TOPE - 50} u={k(t, G2.agua + 0.1, G2.agua + 1.05)} color={F.agua} ancho={30} />}
      </Cam>
      {reloj > 0 && <g transform={`translate(200 360) scale(${reloj})`}><Reloj u={hora} /></g>}
      <Chip t={t} at={G2.dos} texto="2 CDAS DE AJONJOLÍ" y={CY} hasta={G2.una - 0.05} />
      <Chip t={t} at={G2.una} texto="1 HORA EN AGUA" y={CY} barra={hora} />
    </g>
  );
};

// s03 · la cámara entra al bol: las semillas se hinchan y se ablandan
const S03: React.FC<{ t: number }> = ({ t }) => {
  const entra = io(k(t, G3.s - 0.1, G3.s + 0.45));
  const hincha = 1 + 0.45 * outC(k(t, G3.abl - 0.1, G3.abl + 0.8));
  return (
    <g>
      <Cam cx={540} s={lerp(1.65, 2.5, entra) * (1 + 0.03 * k(t, G3.s, G3.e))}>
        <BolSemillas t={t} hincha={hincha} id="b3" />
        <Destellos t={t} at={G3.mej} x={540} y={TOPE - 60} r={150} n={7} seed={6} />
      </Cam>
      <Chip t={t} at={G3.abl} texto="SE ABLANDA" y={CY} />
    </g>
  );
};

// s04 · el plátano maduro (le salen las pintas), se pela (la cáscara sale volando) y se corta en rodajas
const CORTES = 6;
const xCorte = (j: number) => 140 - j * 50; // en coordenadas del plátano (antes de escalar)
const DT = (G4.fin - 0.1 - (G4.cor + 0.1)) / (CORTES - 1);
const tCorte = (j: number) => G4.cor + 0.1 + j * DT;
const yPlat = (x: number) => -16 - 100 * Math.pow(x / 200, 2);
const Pintas: React.FC<{ t: number }> = ({ t }) => {
  const R = rnd(44);
  return (
    <g>
      {Array.from({ length: 16 }, (_, i) => {
        const x = -150 + R() * 290, a = lerp(G4.mad, G4.pin + 0.2, R()), u = outC(k(t, a, a + 0.3)), dy = (R() - 0.5) * 10;
        return u > 0 ? <ellipse key={i} cx={x} cy={yPlat(x) - 4 + dy} rx={7 * u} ry={5 * u} fill="#5A3A1A" opacity={0.75} /> : null;
      })}
    </g>
  );
};
/** el plátano ya pelado (más fino que con cáscara) */
const Pulpa: React.FC = () => (
  <g>
    <path d="M-180 -100 Q-160 -36 -40 -32 Q90 -32 160 -118 L170 -112 Q112 -6 -40 -6 Q-172 -10 -192 -92 Z" fill={PULPA} stroke="#E4D49C" strokeWidth={4} />
    <path d="M-160 -80 Q-110 -26 -40 -22 Q70 -22 140 -98" stroke="#EFE0B0" strokeWidth={5} fill="none" />
  </g>
);
const S04: React.FC<{ t: number }> = ({ t }) => {
  const pela = io(k(t, G4.pel, G4.pel + 0.6));
  const hechos = Array.from({ length: CORTES }, (_, j) => t >= tCorte(j)).filter(Boolean).length;
  const limite = hechos > 0 ? xCorte(hechos - 1) : 260;
  // el cuchillo baja en cada corte y pasa al siguiente entre medias
  const sig = Math.min(hechos, CORTES - 1), tc = tCorte(sig);
  const baja = hechos >= CORTES ? 0 : Math.max(0, 1 - Math.abs(t - tc) / (DT * 0.45));
  const kx = hechos >= CORTES ? xCorte(CORTES - 1) : lerp(hechos > 0 ? xCorte(hechos - 1) : xCorte(0) + 40, xCorte(sig), io(k(t, tc - DT * 0.9, tc - DT * 0.35)));
  const entra = io(k(t, G4.cor - 0.45, G4.cor));
  const ky = lerp(-200, yPlat(kx) + 14, baja) - (1 - entra) * 600;
  const sale = io(k(t, tCorte(CORTES - 1) + 0.15, tCorte(CORTES - 1) + 0.5));
  return (
    <g>
      <Cam cx={540} s={1.6 * (1 + 0.04 * io(k(t, G4.s, G4.e)))}>
        <Halo x={540} y={TOPE - 120} r={420} id="h4" color="#FFD6E2" />
        <TablaF x={540} ancho={640}>
          <g transform="scale(1.3)">
            <defs><clipPath id="resto4"><rect x={-300} y={-300} width={300 + limite} height={400} /></clipPath></defs>
            {pela > 0 && <g clipPath="url(#resto4)"><Pulpa /></g>}
            {pela < 1 && (
              <g transform={`translate(${-pela * 700} ${-Math.sin(Math.PI * pela) * 280 + pela * 120}) rotate(${-pela * 60} 0 -60)`}>
                <Platano1 /><Pintas t={t} />
              </g>
            )}
            {Array.from({ length: CORTES }, (_, j) => {
              const u = outC(k(t, tCorte(j), tCorte(j) + 0.3));
              if (u <= 0) return null;
              const x = (xCorte(j) + (j ? xCorte(j - 1) : 176)) / 2 + 12 * u;
              return <Rodaja key={j} x={x} y={lerp(yPlat(x) + 10, -4, u)} r={22} rot={(1 - u) * 80} pelada />;
            })}
            {entra > 0 && sale < 1 && (
              <g transform={`translate(${kx + sale * 300} ${ky - sale * 300}) rotate(14)`}>
                <path d="M0 0 L-8 -150 L58 -150 L58 -40 Q40 -8 0 0 Z" fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={3} />
                <rect x={-12} y={-250} width={70} height={104} rx={14} fill="#3B2A20" />
                {[-225, -195, -165].map((yy) => <circle key={yy} cx={23} cy={yy} r={5} fill="#C9CED5" />)}
              </g>
            )}
            <Destellos t={t} at={G4.dul} x={0} y={-60} r={140} n={7} color="#FFF3B0" seed={12} />
            <Destellos t={t} at={G4.pel + 0.3} x={0} y={-50} r={150} n={6} seed={13} />
          </g>
        </TablaF>
      </Cam>
      <Chip t={t} at={G4.pla} texto="1 PLÁTANO MADURO" y={CY} hasta={G4.rod - 0.05} />
      <Chip t={t} at={G4.rod} texto="EN RODAJAS" y={CY} />
    </g>
  );
};

// ---------- dentro de la licuadora (coordenadas de la licuadora) ----------
const RODAJAS = (() => {
  const R = rnd(17), filas = [[-64, -21, 21, 64], [-43, 0, 43], [-52, -6, 40]];
  const out: { dx: number; dy: number; rot: number; orden: number }[] = [];
  filas.forEach((f, fi) => f.forEach((x) => out.push({ dx: x + (R() - 0.5) * 10, dy: -fi * 44, rot: (R() - 0.5) * 60, orden: out.length / 10 + R() * 0.06 })));
  return out;
})();
const ALTO_PILA = LIC_FONDO - 30 - 2 * 44 - 32;
const Contenido: React.FC<{ t: number; mueve?: number }> = ({ t, mueve = 0 }) => (
  <g>
    {RODAJAS.map((r, i) => {
      const a = G5.pla + r.orden * 0.4, u = io(k(t, a, a + 0.4));
      if (u <= 0) return null;
      return <Rodaja key={i} x={r.dx * (0.5 + 0.5 * u)} y={lerp(-1150, LIC_FONDO - 30 + r.dy, u) - mueve * 8 * Math.sin(t * 3 + i)} rot={r.rot + (1 - u) * 120} />;
    })}
    <CaeF t={t} a={G5.esc + 0.3} x={10} y0={-600} y1={ALTO_PILA + 8} n={60} ancho={150} dur={0.6} color={mezcla(SESAMO, "#F7EFD6", 0.45)} tam={24} forma="grano" seed={12} />
    <CaeF t={t} a={G5.dos + 0.05} x={-10} y0={-620} y1={ALTO_PILA} n={45} ancho={170} dur={0.35} color={AVENA} tam={30} forma="grano" seed={7} />
    <CaeF t={t} a={G5.ave + 0.05} x={10} y0={-620} y1={ALTO_PILA - 8} n={45} ancho={170} dur={0.35} color="#C9AE7C" tam={30} forma="grano" seed={9} />
  </g>
);
const NIVEL_LECHE = (t: number) => 0.62 * outC(k(t, G6.vaso + 0.25, G6.vaso + 1.2));
const MIX = (t: number) => io(k(t, G7.lic + 0.1, G7.cre));
const LicuadoraBatido: React.FC<{ t: number; id: string; licua?: number; tapa?: number }> = ({ t, id, licua = 0, tapa = 0 }) => {
  const mix = MIX(t), nivel = NIVEL_LECHE(t);
  return (
    <Licuadora t={t} x={580} nivel={lerp(nivel, nivel + 0.04, mix)} color={mezcla(LECHE, BATIDO, mix)} licua={licua} tapa={tapa} id={id}>
      {mix < 1 && <g opacity={1 - mix}><Contenido t={t} mueve={nivel + 2 * licua} /></g>}
    </Licuadora>
  );
};

/** colador con el ajonjolí remojado: entra a la izquierda, gotea sobre la mesa y en «escurrido» se vuelca en la licuadora */
const ColadorSesamo: React.FC<{ t: number }> = ({ t }) => {
  const entra = io(k(t, G5.ajo - 0.4, G5.ajo)), sale = io(k(t, G5.esc + 1.0, G5.esc + 1.35));
  if (entra <= 0 || sale >= 1) return null;
  const va = io(k(t, G5.esc - 0.1, G5.esc + 0.25)), vuelca = io(k(t, G5.esc + 0.2, G5.esc + 0.45)) * (1 - io(k(t, G5.esc + 0.8, G5.esc + 1.0)));
  const x = lerp(lerp(-300, 330, entra), 530, va) - sale * 700, y = TOPE - 585;
  const lleno = 1 - k(t, G5.esc + 0.3, G5.esc + 0.75), R = rnd(57);
  const SES = mezcla(SESAMO, "#F7EFD6", 0.45);
  return (
    <g>
      {/* gotas que caen del colador a la mesa mientras escurre */}
      {va < 0.2 && Array.from({ length: 6 }, (_, i) => {
        const u = ((t * 1.6 + i / 6) % 1 + 1) % 1;
        return <ellipse key={i} cx={x - 60 + i * 24} cy={lerp(y + 90, TOPE - 8, u * u)} rx={6} ry={9} fill={F.agua} opacity={0.8 * (1 - u * 0.4)} />;
      })}
      {va < 0.3 && <ellipse cx={330} cy={TOPE + 4} rx={70 * k(t, G5.ajo, G5.ajo + 1)} ry={10} fill={F.agua} opacity={0.5} />}
      <g transform={`translate(${x} ${y}) rotate(${vuelca * 38}) scale(-1 1)`}>
        <Colador x={0} y={0} ancho={240} />
        {lleno > 0 && Array.from({ length: 40 }, (_, i) => {
          const gx = (R() - 0.5) * 190, gy = -4 - R() * 24 * lleno;
          return <ellipse key={i} cx={gx} cy={gy} rx={8} ry={5} fill={SES} transform={`rotate(${R() * 180} ${gx} ${gy})`} />;
        })}
      </g>
    </g>
  );
};

// s05 · la licuadora cae y reciben el plátano, el ajonjolí y la avena
const S05: React.FC<{ t: number }> = ({ t }) => {
  const lic = cae(t, G5.s - 0.2, 1100);
  return (
    <g>
      <Cam cx={580} s={1.22 * (1 + 0.05 * io(k(t, G5.s, esc("s05").e)))}>
        <Halo x={580} y={TOPE - 330} r={430} id="h5" color="#D8FFD0" />
        {lic.vis && <Apoyado x={580} m={lic}><LicuadoraBatido t={t} id="l5" /></Apoyado>}
        <ColadorSesamo t={t} />
        <Cucharita t={t} at={G5.dos + 0.05} x={520} y={TOPE - 640} color={AVENA} desde="izq" />
        <Cucharita t={t} at={G5.ave + 0.05} x={650} y={TOPE - 640} color={AVENA} />
      </Cam>
      <Chip t={t} at={G5.pla} texto="1 PLÁTANO" y={CY} hasta={G5.ajo - 0.05} />
      <Chip t={t} at={G5.ajo} texto="AJONJOLÍ ESCURRIDO" y={CY} hasta={G5.dos - 0.05} />
      <Chip t={t} at={G5.dos} texto="2 CDAS DE AVENA" y={CY} />
    </g>
  );
};

// s06 · la cámara se abre y un vaso de leche cae en chorro
const S06: React.FC<{ t: number }> = ({ t }) => {
  const abre = io(k(t, G6.s - 0.1, G6.s + 0.4));
  const vaso = io(k(t, G6.vaso - 0.35, G6.vaso)) * (1 - io(k(t, G6.vaso + 1.2, G6.vaso + 1.5)));
  return (
    <g>
      <Cam cx={lerp(580, 610, abre)} s={lerp(1.26, 1.05, abre)}>
        <Halo x={580} y={TOPE - 330} r={430} id="h6" color="#D6E4FF" />
        <LicuadoraBatido t={t} id="l6" />
        {vaso > 0 && <Jarra x={lerp(1300, 860, vaso)} y={400} giro={105 * vaso} nivel={1 - k(t, G6.vaso + 0.2, G6.vaso + 1.15)} color={LECHE} ancho={130} alto={180} />}
        {vaso > 0.85 && <ChorroF x1={690} y1={450} x2={600} y2={TOPE - 200} u={k(t, G6.vaso + 0.15, G6.vaso + 1.2)} color={LECHE} ancho={26} />}
      </Cam>
      <Chip t={t} at={G6.vaso} texto="1 VASO DE LECHE" y={CY} hasta={G6.vaca - 0.05} />
      <Chip t={t} at={G6.vaca} texto="DE VACA" x={290} y={CY} />
      <Chip t={t} at={G6.veg} texto="O VEGETAL" x={770} y={CY} />
    </g>
  );
};

// s07 · tapa, licúa un minuto y todo se vuelve crema
const S07: React.FC<{ t: number }> = ({ t }) => {
  const cerca = io(k(t, G7.s - 0.1, G7.s + 0.4));
  const tapa = io(k(t, G7.s - 0.05, G7.s + 0.25));
  const licua = k(t, G7.lic, G7.lic + 0.1) * (1 - k(t, G7.cre + 0.15, G7.cre + 0.35));
  const brillo = k(t, G7.cre + 0.1, G7.cre + 0.8);
  return (
    <g>
      <Cam cx={lerp(610, 580, cerca)} s={lerp(1.05, 1.24, cerca) + 0.015 * licua * vaiven(t, 9)}>
        <Halo x={580} y={TOPE - 330} r={430} id="h7" color="#EBD6FF" />
        <LicuadoraBatido t={t} id="l7" licua={licua} tapa={tapa} />
        {brillo > 0 && brillo < 1 && (
          <g>
            <defs><clipPath id="vaso7"><path transform={`translate(580 ${TOPE})`} d="M-120 -560 L120 -560 L95 -150 L-95 -150 Z" /></clipPath></defs>
            <rect clipPath="url(#vaso7)" x={lerp(330, 830, brillo) - 40} y={TOPE - 620} width={60} height={520} fill="#fff" opacity={0.45} transform={`rotate(18 580 ${TOPE - 360})`} />
          </g>
        )}
        <Destellos t={t} at={G7.cre + 0.1} x={580} y={TOPE - 380} r={200} n={8} seed={14} />
      </Cam>
      <Chip t={t} at={G7.min} texto="LICÚA 1 MIN" y={CY} barra={k(t, G7.lic, G7.cre)} />
    </g>
  );
};

// s08 · lo que aporta: la fibra de la avena y el potasio del plátano viajan al vaso
const Viaje: React.FC<{ t: number; at: number; x0: number; y0: number; x1: number; y1: number; color: string; seed: number }> = ({ t, at, x0, y0, x1, y1, color, seed }) => {
  const R = rnd(seed);
  return (
    <g>
      {Array.from({ length: 14 }, (_, i) => {
        const a = at + i * 0.06 + R() * 0.05, u = io(k(t, a, a + 0.7));
        if (u <= 0 || u >= 1) return null;
        const x = lerp(x0, x1, u), y = lerp(y0, y1, u) - Math.sin(Math.PI * u) * (160 + 60 * R());
        return <circle key={i} cx={x} cy={y} r={9 + 6 * Math.sin(Math.PI * u)} fill={color} stroke="#fff" strokeWidth={3} opacity={0.95} />;
      })}
    </g>
  );
};
const S08: React.FC<{ t: number }> = ({ t }) => {
  const lleno = salto(t, G8.lle, 50);
  return (
    <g>
      <Cam cx={540} s={1.28 * (1 + 0.04 * io(k(t, G8.s, esc("s08").e)))}>
        <Halo x={540} y={TOPE - 220} r={380} id="h8" color="#FFE2C2" u={0.6 + 0.4 * Math.sin(Math.PI * k(t, G8.lle, G8.lle + 0.6))} />
        <Apoyado x={250} m={salto(t, G8.ave)}><CuencoAvena x={250} ancho={210} /></Apoyado>
        <Apoyado x={835} m={salto(t, G8.pla)}><RacimoPlatano x={835} s={0.42} /></Apoyado>
        <Apoyado x={540} m={lleno}><VasoAlto x={540} alto={440} nivel={0.9} color={BATIDO} pajita id="v8" /></Apoyado>
        <Viaje t={t} at={G8.fib} x0={250} y0={TOPE - 120} x1={540} y1={TOPE - 300} color={AVENA} seed={2} />
        <Viaje t={t} at={G8.pot} x0={835} y0={TOPE - 70} x1={540} y1={TOPE - 300} color={PLATANO} seed={5} />
        <Destellos t={t} at={G8.lle} x={540} y={TOPE - 250} r={220} n={8} seed={21} />
      </Cam>
      <Chip t={t} at={G8.fib} texto="FIBRA" x={270} y={CY} />
      <Chip t={t} at={G8.pot} texto="POTASIO" x={810} y={CY} />
    </g>
  );
};

// s09 · se sirve frío, con hielo y una pizca de canela: listo
const S09: React.FC<{ t: number }> = ({ t }) => {
  const vaso = cae(t, G9.s - 0.2, 900);
  const nivel = 0.86 * outC(k(t, G9.s + 0.15, G9.fri + 0.2));
  const A = 460, w = A * 0.53, top = -A * 0.95 * nivel;
  const R = rnd(8);
  const cubos = [0, 1, 2].map((i) => ({ dx: [-40, 34, -4][i], dy: [40, 70, 110][i], a: G9.fri + i * 0.12, rot: R() * 40 }));
  return (
    <g>
      <Cam cx={540} s={1.45 * (1 + 0.04 * io(k(t, G9.s, esc("s09").e)))}>
        <Halo x={540} y={TOPE - 250} r={400} id="h9" color="#D6F4FF" />
        {vaso.vis && (
          <Apoyado x={540} m={vaso}>
            <VasoAlto x={540} alto={A} nivel={nivel} color={BATIDO} id="v9" />
            <defs><clipPath id="dentro9"><path transform={`translate(540 ${TOPE})`} d={`M${-w / 2} ${-A} L${w / 2} ${-A} L${w * 0.43} 0 L${-w * 0.43} 0 Z`} /></clipPath></defs>
            <g clipPath="url(#dentro9)">
              {cubos.map((c, i) => {
                const u = outC(k(t, c.a, c.a + 0.4));
                if (u <= 0) return null;
                const y = lerp(TOPE - A - 500, TOPE + top + c.dy * 0.4, u) + (u >= 1 ? 4 * Math.sin(t * 2 + i) : 0);
                return <rect key={i} x={540 + c.dx - 34} y={y - 30} width={68} height={62} rx={12} fill="#fff" opacity={0.6} transform={`rotate(${c.rot} ${540 + c.dx} ${y})`} />;
              })}
              <CaeF t={t} a={G9.piz} x={540} y0={TOPE - A - 600} y1={TOPE + top + 10} n={50} ancho={150} dur={0.7} color={CANELA} tam={12} forma="grano" seed={30} />
            </g>
            {cubos.map((c, i) => {
              const u = outC(k(t, c.a, c.a + 0.4));
              if (u <= 0 || u >= 1 || lerp(TOPE - A - 500, TOPE + top, u) > TOPE - A) return null;
              const y = lerp(TOPE - A - 500, TOPE + top + c.dy * 0.4, u);
              return <rect key={`f${i}`} x={540 + c.dx - 34} y={y - 30} width={68} height={62} rx={12} fill="#fff" opacity={0.85} transform={`rotate(${c.rot} ${540 + c.dx} ${y})`} />;
            })}
          </Apoyado>
        )}
        <ChorroF x1={720} y1={TOPE - 1000} x2={540} y2={TOPE - 60} u={k(t, G9.s + 0.05, G9.fri + 0.25)} color={BATIDO} ancho={30} />
        <Destellos t={t} at={G9.fri + 0.2} x={540} y={TOPE - 330} r={170} n={7} color="#DFF4FF" seed={16} />
        <Listo t={t} at={G9.fin - 0.05} x={540} y={TOPE - 260} />
      </Cam>
      <Chip t={t} at={G9.fri} texto="BIEN FRÍO" y={CY} hasta={G9.piz - 0.05} />
      <Chip t={t} at={G9.piz} texto="1 PIZCA DE CANELA" y={CY} />
    </g>
  );
};

// s10 · cierre: el batido en su pedestal, el avión de papel para compartir y la pregunta
const Avion: React.FC<{ s?: number }> = ({ s = 1 }) => (
  <g transform={`scale(${s})`}>
    <path d="M-60 6 L58 -52 L22 62 L4 18 Z" fill="#FFFFFF" stroke={C.tinta} strokeWidth={5} strokeLinejoin="round" />
    <path d="M4 18 L58 -52 L-14 26 Z" fill="#DCE6EE" stroke={C.tinta} strokeWidth={4} strokeLinejoin="round" />
  </g>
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
const S10: React.FC<{ t: number }> = ({ t }) => {
  const sube = outC(k(t, G10.s - 0.1, G10.s + 0.4));
  // avión: entra por la izquierda, da una vuelta al vaso y sale por la derecha
  const v = k(t, G10.man - 0.1, G10.des + 0.3);
  const ang = lerp(Math.PI, -Math.PI * 1.1, io(v));
  const ax = 540 + Math.cos(ang) * lerp(560, 230, Math.sin(Math.PI * v)), ay = 560 + Math.sin(ang) * 120 - 80 * Math.sin(Math.PI * v);
  const dir = Math.atan2(-Math.cos(ang) * 120, Math.sin(ang) * 230) * (180 / Math.PI);
  const boton = pop(t, G10.man, 0.35) * (1 - k(t, G10.preg - 0.2, G10.preg));
  const late = 1 + 0.12 * Math.sin(Math.PI * clamp(k(t, G10.ami, G10.ami + 0.3)));
  const hiel = k(t, G10.fri, G10.fri + 2), vap = k(t, G10.tib, G10.tib + 2);
  return (
    <g>
      <Cam cx={540} s={1.12 * (1 + 0.03 * k(t, G10.s, esc("s10").e))}>
        <path d={`M440 0 L640 0 L${540 + 260} ${TOPE - 20} L${540 - 260} ${TOPE - 20} Z`} fill="#FFFFFF" opacity={0.12} />
        <Halo x={540} y={TOPE - 260} r={420} id="h10" color="#FFE0EE" />
        <g transform={`translate(0 ${(1 - sube) * 60})`} opacity={sube}>
          <ellipse cx={540} cy={TOPE + 4} rx={230} ry={26} fill="#000" opacity={0.3} />
          <rect x={330} y={TOPE - 56} width={420} height={56} rx={14} fill={F.madTop} />
          <rect x={330} y={TOPE - 56} width={420} height={12} rx={6} fill={F.madLuz} />
          <rect x={330} y={TOPE - 14} width={420} height={10} fill={C.verde} opacity={0.9} />
          <VasoAlto x={540} y={TOPE - 56} alto={440} nivel={0.86} color={BATIDO} pajita hielo id="v10" />
        </g>
        {hiel > 0 && hiel < 1 && <Destellos t={t} at={G10.fri} x={330} y={TOPE - 360} r={110} n={7} color="#DFF4FF" seed={41} />}
        {vap > 0 && (
          <g transform={`translate(880 ${TOPE}) scale(${pop(t, G10.tib, 0.35)}) translate(-880 ${-TOPE})`}>
            <TazaF x={880} ancho={150} liquido={BATIDO} vapor={clamp(vap * 3)} t={t} />
          </g>
        )}
      </Cam>
      {v > 0 && v < 1 && <g transform={`translate(${ax} ${ay}) rotate(${dir})`}><Avion s={1.1} /></g>}
      {boton > 0.01 && (
        <g transform={`translate(540 ${CY - 20}) scale(${boton * late})`} opacity={clamp(boton)}>
          <circle r={88} fill="rgba(20,20,22,.82)" stroke={C.verde} strokeWidth={6} />
          <g transform="translate(-2 4) scale(0.95)"><Avion /></g>
          <text y={135} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={44} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" letterSpacing={1}>COMPÁRTELO</text>
        </g>
      )}
      <Pildora t={t} at={G10.fri} x={300} y={CY + 10} texto="FRÍO" fondo="#BFE3F7" />
      <Pildora t={t} at={G10.tib} x={780} y={CY + 10} texto="TIBIO" fondo="#F6C27A" />
      {t >= G10.fri && <text x={540} y={CY + 32} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={60} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" opacity={pop(t, G10.fri + 0.15, 0.3)}>o</text>}
    </g>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: S08, s09: S09, s10: S10 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: G1.pla, v: 0.6 }, { s: "pop", t: G1.ave, v: 0.6 }, { s: "pop", t: G1.ajo, v: 0.6 },
  { s: "plato", t: G1.gota - 0.25 + 0.42, v: 0.5 }, { s: "sello", t: G1.azu, v: 0.6 }, { s: "whoosh", t: G1.azu + 0.55, v: 0.4 }, { s: "dings", t: G1.dulce, v: 0.5 },
  { s: "plato", t: G2.s + 0.22, v: 0.5 }, { s: "pop", t: G2.dos, v: 0.6 }, { s: "rallar", t: G2.cdas + 0.05, v: 0.4 }, { s: "rallar", t: G2.ajo + 0.05, v: 0.4 },
  { s: "chorrito", t: G2.agua + 0.1, v: 0.8 }, { s: "tic", t: G2.una, v: 0.6 }, { s: "tic", t: G2.una + 0.5, v: 0.5 }, { s: "pop", t: G3.abl, v: 0.6 }, { s: "ding", t: G3.mej, v: 0.4 },
  ...Array.from({ length: CORTES }, (_, j) => ({ s: "corte" as Sfx, t: tCorte(j), v: 0.6 })), { s: "pop", t: G4.pla, v: 0.6 }, { s: "dings", t: G4.dul, v: 0.4 }, { s: "whoosh", t: G4.pel, v: 0.5 }, { s: "pop", t: G4.rod, v: 0.5 },
  { s: "plato", t: G5.s + 0.22, v: 0.5 }, { s: "pop", t: G5.pla, v: 0.6 }, { s: "chorrito", t: G5.ajo, v: 0.35 }, { s: "rallar", t: G5.esc + 0.3, v: 0.4 }, { s: "rallar", t: G5.dos + 0.05, v: 0.4 }, { s: "rallar", t: G5.ave + 0.05, v: 0.4 },
  { s: "pop", t: G6.vaso, v: 0.6 }, { s: "chorrito", t: G6.vaso + 0.2, v: 0.9 }, { s: "pop", t: G6.vaca, v: 0.5 }, { s: "pop", t: G6.veg, v: 0.5 },
  { s: "click", t: G7.s + 0.15, v: 0.8 }, { s: "molinillo", t: G7.lic, v: 1 }, { s: "ding", t: G7.cre + 0.1, v: 0.5 },
  { s: "pop", t: G8.fib, v: 0.6 }, { s: "logro", t: G8.lle, v: 0.4 }, { s: "pop", t: G8.pot, v: 0.6 },
  { s: "plato", t: G9.s + 0.2, v: 0.5 }, { s: "chorrito", t: G9.s + 0.1, v: 0.8 }, { s: "toque", t: G9.fri + 0.3, v: 0.7 }, { s: "pop", t: G9.piz, v: 0.5 }, { s: "ding", t: G9.fin - 0.05, v: 0.6 },
  { s: "whoosh", t: G10.man, v: 0.5 }, { s: "pop", t: G10.man, v: 0.5 }, { s: "pop", t: G10.fri, v: 0.6 }, { s: "pop", t: G10.tib, v: 0.6 },
];
