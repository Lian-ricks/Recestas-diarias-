// Chocolate santafereño: ingredientes, olla (leche + canela, chocolate, espuma), taza con queso y servir encima.
// Gancho, beneficios y cierre los pone el motor.
import React from "react";
import {
  Frente, Chip, Jarra, ChorroF, Hornilla, OllaF, Listo, Apoyo, Vapor, F, TOPE, mezcla,
  FONT_SANS, V, esc, en, palabras, k, io, outC, lerp, pop, vaiven, rnd, clamp,
} from "../../kit";
import type { Sfx } from "../../Video";

const LECHE = "#F6F0E4", CHOCO = "#74422A", CHOCO_TAZA = "#5A2C17", TABLETA = "#4A2618", TABLETA_LUZ = "#64382A", ESPUMA = "#CDA07A", ESPUMA_LUZ = "#E3C2A0";
const CANELA = "#A65E2E", CANELA_OSC = "#7C421D", CANELA_LUZ = "#C77F48";
const QUESO = "#F8EBBE", QUESO_LUZ = "#FFF8DF", QUESO_OSC = "#DDC583";

// ---------- momentos (todo sale de la voz) ----------
/** inicio de la palabra i de una línea (o una fracción de la línea si no hay tiempos por palabra) */
const pal = (id: string, i: number, u: number) => palabras(id)[i]?.[0] ?? en(id, u);
const T_ING = [esc("s02").s - 0.3, esc("s02").s - 0.02, pal("s02a", 2, 0.12) + 0.1, pal("s02a", 4, 0.58)];
const T_LECHE = V("s03a").s, T_TAZAS = pal("s03a", 1, 0.18), T_CANELA = pal("s03a", 6, 0.8) - 0.12;
const T_CHOC = V("s04a").s + 0.05, T_GRAMOS = pal("s04a", 1, 0.1), T_FUNDE = pal("s04a", 4, 0.6);
const T_BATE = V("s05a").s, T_HASTA = pal("s05a", 2, 0.28), T_ESPUMA = pal("s05a", 5, 0.72), T_RARO = V("s05b").s, T_QUESO = pal("s05b", 2, 0.32);
const T_CUBOS = pal("s06a", 1, 0.08), T_VACIA = pal("s06a", 7, 0.75);
const T_SIRVE = V("s07a").s, T_TOQUES = pal("s07a", 4, 0.6), T_ESPERA = V("s07b").s, T_LISTO = pal("s07b", 4, 0.7);

// ---------- piezas ----------
/** rama de canela, centrada en (x, y) */
const Rama: React.FC<{ x: number; y: number; rot?: number; largo?: number; g?: number }> = ({ x, y, rot = 0, largo = 220, g = 34 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-largo / 2} y={-g / 2} width={largo} height={g} rx={g * 0.4} fill={CANELA} />
    <rect x={-largo / 2 + 6} y={-g / 2 + 4} width={largo - 12} height={g * 0.24} rx={4} fill={CANELA_LUZ} />
    <line x1={-largo / 2 + 12} x2={largo / 2 - 10} y1={g * 0.12} y2={g * 0.12} stroke={CANELA_OSC} strokeWidth={4} />
    <ellipse cx={largo / 2 - 4} rx={g * 0.24} ry={g * 0.5} fill={CANELA_OSC} />
    <ellipse cx={largo / 2 - 3} rx={g * 0.11} ry={g * 0.24} fill={CANELA_LUZ} />
  </g>
);

/** cubo de queso centrado; `m` 0..1 = derretido (se redondea y se aplasta) */
const Cubo: React.FC<{ x: number; y: number; l?: number; rot?: number; m?: number }> = ({ x, y, l = 66, rot = 0, m = 0 }) => (
  <g transform={`translate(${x} ${y + l * 0.12 * m}) rotate(${rot * (1 - m)}) scale(${1 + 0.3 * m} ${1 - 0.24 * m})`}>
    <rect x={-l / 2} y={-l / 2} width={l} height={l} rx={lerp(9, l * 0.45, m)} fill={QUESO} stroke={QUESO_OSC} strokeWidth={3} strokeOpacity={1 - m} />
    <rect x={-l / 2 + 6 + l * 0.14 * m} y={-l / 2 + 5 + 3 * m} width={l - 12 - l * 0.28 * m} height={l * 0.2} rx={7} fill={QUESO_LUZ} />
    <circle cx={-l * 0.16} cy={l * 0.16} r={l * 0.06} fill={QUESO_OSC} opacity={1 - m} />
    <circle cx={l * 0.2} cy={l * 0.02} r={l * 0.045} fill={QUESO_OSC} opacity={1 - m} />
  </g>
);

/** bloque de queso fresco de pie (base en 0,0) con dos cubos cortados delante */
const QuesoBloque: React.FC = () => (
  <g>
    <Apoyo x={0} y={0} ancho={250} />
    <rect x={-115} y={-215} width={230} height={215} rx={26} fill={QUESO} />
    <rect x={-115} y={-215} width={230} height={48} rx={24} fill={QUESO_LUZ} />
    <path d="M115 -160 L115 -26 Q115 0 89 0 L50 0 Q96 -20 92 -160 Z" fill={QUESO_OSC} opacity={0.5} />
    {[[-70, -130, 9], [-20, -105, 6], [40, -135, 8], [70, -90, 6], [-85, -85, 5]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={QUESO_OSC} opacity={0.75} />)}
    <Cubo x={-58} y={-36} l={72} />
    <Cubo x={30} y={-34} l={68} rot={3} />
  </g>
);

const Botella: React.FC = () => {
  const f = "M-46 -400 L46 -400 L46 -310 Q100 -270 100 -210 L100 -24 Q100 0 76 0 L-76 0 Q-100 0 -100 -24 L-100 -210 Q-100 -270 -46 -310 Z";
  return (
    <g>
      <Apoyo x={0} y={0} ancho={220} />
      <defs><clipPath id="botLeche"><path d={f} /></clipPath></defs>
      <rect x={-110} y={-330} width={220} height={340} fill={LECHE} clipPath="url(#botLeche)" />
      <path d={f} fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={6} />
      <rect x={-56} y={-424} width={112} height={40} rx={10} fill={F.azulBol} />
      <rect x={-56} y={-396} width={112} height={12} rx={6} fill={F.azulBolOsc} />
      <path d="M-76 -205 L-76 -50" stroke="#fff" strokeWidth={12} strokeLinecap="round" opacity={0.8} />
      <path d="M40 -170 C70 -130 74 -112 74 -98 A34 34 0 0 1 6 -98 C6 -112 10 -130 40 -170 Z" fill={F.azulBol} opacity={0.85} />
    </g>
  );
};

const Tableta: React.FC = () => (
  <g>
    <Apoyo x={0} y={0} ancho={230} />
    <rect x={-100} y={-350} width={200} height={350} rx={12} fill={TABLETA} />
    {Array.from({ length: 12 }, (_, i) => {
      const x = -90 + (i % 3) * 62, y = -340 + Math.floor(i / 3) * 62;
      return <g key={i}><rect x={x} y={y} width={56} height={56} rx={7} fill={TABLETA_LUZ} /><rect x={x + 5} y={y + 5} width={46} height={9} rx={4} fill="#8A5644" /></g>;
    })}
    <path d="M-108 -170 L-72 -186 L-36 -168 L0 -186 L36 -168 L72 -186 L108 -170 L108 -140 L-108 -140 Z" fill={F.aceroLuz} />
    <rect x={-108} y={-160} width={216} height={160} rx={8} fill="#B8402F" />
    <rect x={-108} y={-136} width={216} height={8} fill="#E9B44C" />
    <rect x={-108} y={-30} width={216} height={8} fill="#E9B44C" />
    {/* una mazorca de cacao en el papel, sin marca */}
    <g transform="translate(0 -80) rotate(-20)"><ellipse rx={52} ry={26} fill="#E9B44C" /><path d="M-48 0 Q0 -16 48 0 M-48 0 Q0 16 48 0" stroke="#B8402F" strokeWidth={4} fill="none" /></g>
  </g>
);

const Canelas: React.FC = () => (
  <g>
    <Apoyo x={0} y={0} ancho={200} />
    {[[-62, 330, -5], [58, 340, 5], [-30, 385, -2], [32, 370, 2], [0, 350, 0]].map(([x, l, r], i) => (
      <g key={i} transform={`rotate(${r})`}><Rama x={x} y={-l / 2} rot={-90} largo={l} g={48} /></g>
    ))}
    <rect x={-92} y={-190} width={184} height={34} rx={14} fill="#E9D8B4" />
    <path d="M-88 -178 L88 -178 M-88 -167 L88 -167" stroke="#BFA878" strokeWidth={3} />
    <path d="M0 -172 q-54 -46 -60 -6 q4 30 60 6 q54 -46 60 -6 q-4 30 -60 6 M-4 -170 l-22 62 M4 -170 l24 58" stroke="#E9D8B4" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

/** taza de vidrio con asa: se ve el queso dentro. Base en (x, TOPE). `nivel` 0..1 */
const TAZA_H = 270;
const TazaVidrio: React.FC<{ x: number; nivel?: number; espuma?: number; children?: React.ReactNode }> = ({ x, nivel = 0, espuma = 0, children }) => {
  const f = `M-150 ${-TAZA_H} L150 ${-TAZA_H} L134 -34 Q130 0 96 0 L-96 0 Q-130 0 -134 -34 Z`, top = -12 - (TAZA_H - 12) * nivel;
  return (
    <g transform={`translate(${x} ${TOPE})`}>
      <Apoyo x={10} y={0} ancho={310} />
      <path d="M140 -222 C236 -232 236 -66 134 -72" stroke={F.vidrioBorde} strokeWidth={24} fill="none" opacity={0.75} />
      <path d="M140 -222 C236 -232 236 -66 134 -72" stroke="#fff" strokeWidth={6} fill="none" opacity={0.5} />
      <defs><clipPath id="tazaV"><path d={f} /></clipPath></defs>
      <path d={f} fill="#0C1626" opacity={0.35} />
      <g clipPath="url(#tazaV)">
        {nivel > 0 && <rect x={-160} y={top} width={320} height={300} fill={CHOCO_TAZA} />}
        {children}
        {nivel > 0 && <rect x={-160} y={top} width={320} height={300} fill={CHOCO_TAZA} opacity={0.14} />}
        {espuma > 0 && <Espuma y={top} ancho={300} alto={34 * espuma} />}
      </g>
      <path d={f} fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={6} />
      <path d={`M-122 ${-TAZA_H + 30} L-110 -46`} stroke="#fff" strokeWidth={10} opacity={0.35} strokeLinecap="round" />
    </g>
  );
};

/** capa de espuma: burbujas fijas sobre la superficie y */
const BURB = (() => { const R = rnd(21); return Array.from({ length: 46 }, () => ({ x: R() - 0.5, y: R(), r: 9 + R() * 13, luz: R() > 0.5 })); })();
const Espuma: React.FC<{ y: number; ancho: number; alto: number; t?: number }> = ({ y, ancho, alto, t = 0 }) => alto <= 0 ? null : (
  <g>
    <rect x={-ancho / 2} y={y - alto * 0.6} width={ancho} height={alto * 0.9} rx={alto * 0.4} fill={ESPUMA} />
    {BURB.map((b, i) => (
      <circle key={i} cx={b.x * ancho} cy={y - alto * 0.75 + b.y * alto * 0.9 + Math.sin(t * 9 + i) * 1.5} r={b.r * clamp(alto / 40, 0, 1.3)} fill={b.luz ? ESPUMA_LUZ : ESPUMA} stroke={ESPUMA_LUZ} strokeWidth={2} />
    ))}
  </g>
);

// ---------- la olla, igual en s03, s04 y s05 ----------
const OX = 540, OY = TOPE - 30, NIVEL = 0.64;
const superficie = (nivel: number) => -30 - (440 * 0.62 - 56) * nivel;
/** `detras`: lo que entra por la boca (se dibuja detrás del borde y también dentro de la ventana), en coordenadas de la olla */
const Olla: React.FC<{ t: number; nivel: number; color: string; hierve?: number; detras?: React.ReactNode; children?: React.ReactNode }> = ({ t, nivel, color, hierve = 0, detras, children }) => (
  <g>
    <Apoyo x={OX} ancho={420} />
    <g transform={`translate(${OX} ${OY})`}>{detras}</g>
    <Hornilla t={t} x={OX} ancho={340} />
    <OllaF t={t} x={OX} y={OY} nivel={nivel} color={color} hierve={hierve}>
      {/* aire oscuro sobre el líquido, para que se vea hasta dónde llega */}
      <rect x={-230} y={-280} width={460} height={280 + superficie(nivel)} fill="#0C1626" opacity={0.62} />
      {detras}{children}
    </OllaF>
  </g>
);
const ramaFlota = (t: number) => ({ x: -70 + 6 * Math.sin(t * 1.6), y: superficie(NIVEL) + 4 * Math.sin(t * 2.4), rot: -7 + 2 * Math.sin(t * 2) });

// s02 · los ingredientes entran uno tras otro; el queso cae al final y los demás se apartan
const NOMBRES = ["LECHE", "CHOCOLATE DE MESA", "CANELA", "QUESO FRESCO"];
const ING_X = [140, 400, 650, 910];
const S02: React.FC<{ t: number }> = ({ t }) => {
  const abre = io(k(t, T_ING[3] - 0.4, T_ING[3] + 0.1)), cae = outC(k(t, T_ING[3], T_ING[3] + 0.28));
  const golpe = k(t, T_ING[3] + 0.2, T_ING[3] + 0.85), susto = Math.sin(golpe * Math.PI) * -7;
  const ult = T_ING.filter((a) => t >= a).length - 1;
  const piezas = [<Botella key="a" />, <Tableta key="b" />, <Canelas key="c" />];
  return (
    <Frente t={t} id="s02" cx={lerp(395, 535, abre)} base={lerp(1.32, 1, abre)} z={0.02} encima={ult >= 0 && <Chip key={ult} t={t} at={ult === 0 ? T_ING[0] : T_ING[ult] + 0.05} texto={NOMBRES[ult]} />}>
      {piezas.map((p, i) => {
        const s = pop(t, T_ING[i], 0.32);
        return s > 0 && <g key={i} transform={`translate(${ING_X[i]} ${TOPE}) rotate(${susto * (0.4 + i * 0.3)}) scale(${s})`}>{p}</g>;
      })}
      {cae > 0 && (
        <g transform={`translate(${ING_X[3]} ${lerp(-300, TOPE, cae)}) scale(${1.12 + 0.08 * Math.sin(golpe * Math.PI * 3) * (1 - golpe)} ${1.12 - 0.1 * Math.sin(golpe * Math.PI * 3) * (1 - golpe)})`}>
          <QuesoBloque />
        </g>
      )}
      {/* rayitas de sorpresa sobre el queso */}
      {golpe > 0.1 && [-40, -14, 14, 40].map((a) => (
        <line key={a} x1={0} x2={0} y1={-150} y2={-150 - 50 * outC(golpe)} stroke={F.crema} strokeWidth={10} strokeLinecap="round" transform={`translate(${ING_X[3]} ${TOPE - 160}) rotate(${a})`} />
      ))}
    </Frente>
  );
};

// s03 · la jarra vierte la leche en la olla y cae la rama de canela
const S03: React.FC<{ t: number }> = ({ t }) => {
  const fin = T_CANELA - 0.1, u = k(t, T_LECHE, fin), nivel = NIVEL * io(k(t, T_LECHE + 0.15, fin));
  const ent = io(k(t, esc("s03").s - 0.2, T_LECHE + 0.05)) * (1 - io(k(t, fin - 0.1, fin + 0.3)));
  const c = k(t, T_CANELA, T_CANELA + 0.35), f = ramaFlota(t), hunde = Math.sin(k(t, T_CANELA + 0.28, T_CANELA + 0.7) * Math.PI) * 26;
  const caida = c * c;
  return (
    <Frente t={t} id="s03" cx={555} base={1.42} encima={<Chip t={t} at={T_TAZAS} texto="2 TAZAS DE LECHE" />}>
      <Olla t={t} nivel={nivel} color={LECHE} hierve={0.5 * k(t, fin, fin + 0.4)} detras={<>
        <ChorroF x1={60} y1={-405} x2={24} y2={superficie(nivel) + 6} u={u} color={LECHE} ancho={30} />
        {c > 0 && <Rama x={lerp(-20, f.x, caida)} y={lerp(-820, f.y, caida) + hunde} rot={lerp(-60, f.rot, caida)} />}
      </>} />
      {ent > 0 && <Jarra x={lerp(1180, 812, ent)} y={600} giro={75 * ent} nivel={lerp(1, 0.25, u)} color={LECHE} ancho={150} alto={200} asa />}
      <Vapor t={t} x={OX} y={740} ancho={260} fuerza={0.7 * k(t, fin, fin + 0.5)} />
    </Frente>
  );
};

// s04 · caen los trozos de chocolate, se hunden y se funden; la leche pasa de blanca a marrón
const TROZOS = (() => {
  const R = rnd(8);
  return Array.from({ length: 12 }, (_, i) => ({ x: -150 + ((i * 5) % 12) * 27 + R() * 14, y: -58 - (i % 3) * 14 - R() * 16, rot: R() * 90 - 45, a: T_CHOC + (i / 12) * 1.0 + R() * 0.05, l: 48 + R() * 14 }));
})();
const S04: React.FC<{ t: number }> = ({ t }) => {
  const f = ramaFlota(t), tinte = io(k(t, T_CHOC + 0.5, esc("s04").e - 0.1));
  const trozos = TROZOS.map((p, i) => {
    const u = k(t, p.a, p.a + 0.3), sup = superficie(NIVEL), hundeU = io(k(t, p.a + 0.3, p.a + 0.75));
    if (u <= 0) return null;
    const y = u < 1 ? lerp(-820, sup, u * u) : lerp(sup, p.y, hundeU), m = k(t, T_FUNDE - 0.2 + i * 0.03, T_FUNDE + 0.95 + i * 0.03);
    return (
      <g key={i} transform={`translate(${p.x} ${y}) rotate(${p.rot + 120 * u}) scale(${1 - 0.55 * m})`} opacity={1 - 0.75 * m}>
        <rect x={-p.l / 2} y={-p.l / 2} width={p.l} height={p.l} rx={8 + 12 * m} fill={TABLETA} />
        <rect x={-p.l / 2 + 7} y={-p.l / 2 + 7} width={p.l - 14} height={p.l - 14} rx={6} fill={TABLETA_LUZ} />
        <rect x={-p.l / 2 + 10} y={-p.l / 2 + 10} width={p.l - 20} height={8} rx={4} fill="#8A5644" />
      </g>
    );
  });
  const est = k(t, T_CHOC + 0.6, T_FUNDE + 0.2) * (1 - k(t, T_FUNDE + 0.4, esc("s04").e));
  return (
    <Frente t={t} id="s04" cx={540} base={1.62} encima={<Chip t={t} at={T_GRAMOS} texto="60 G DE CHOCOLATE" />}>
      <Olla t={t} nivel={NIVEL} color={mezcla(LECHE, CHOCO, tinte)} hierve={0.8} detras={trozos}>
        {/* estelas de chocolate que se mezclan */}
        {est > 0 && [0, 1, 2, 3].map((i) => <path key={i} d={`M-190 ${-60 - i * 30} q48 -26 95 0 t95 0 t95 0 t95 0`} stroke={CHOCO} strokeWidth={14} fill="none" opacity={0.45 * est} strokeLinecap="round" transform={`translate(${22 * Math.sin(t * 3 + i * 1.8)} 0)`} />)}
        <Rama {...f} />
      </Olla>
      <Vapor t={t} x={OX} y={740} ancho={280} fuerza={0.7} seed={3} />
    </Frente>
  );
};

/** molinillo de madera (el batidor tradicional); (0, y) = parte baja de la cabeza */
const Molinillo: React.FC<{ t: number; y: number; gira: number }> = ({ t, y, gira }) => {
  const ph = gira * t * 16;
  return (
    <g transform={`translate(${gira * vaiven(t, 5) * 7} ${y})`}>
      <rect x={-13} y={-620} width={26} height={560} rx={12} fill="#C08A4E" />
      <rect x={-7} y={-610} width={7} height={520} rx={3} fill="#DDB077" />
      {[-150, -124].map((yy) => <rect key={yy} x={-34} y={yy} width={68} height={18} rx={9} fill="#9C6A36" />)}
      <path d="M-30 -102 L30 -102 Q66 -70 58 -28 Q50 0 0 0 Q-50 0 -58 -28 Q-66 -70 -30 -102 Z" fill="#C08A4E" />
      {Array.from({ length: 8 }, (_, i) => {
        const a = ph + (i * Math.PI) / 4;
        return Math.cos(a) > 0 && <path key={i} d={`M${Math.sin(a) * 28} -96 Q${Math.sin(a) * 66} -50 ${Math.sin(a) * 38} -6`} stroke="#7F5326" strokeWidth={9 * Math.cos(a) + 1} fill="none" strokeLinecap="round" />;
      })}
    </g>
  );
};

// s05 · el molinillo bate, sube la espuma y asoma; luego entra el queso: «lo más raro»
const S05: React.FC<{ t: number }> = ({ t }) => {
  const gira = k(t, T_BATE - 0.1, T_BATE + 0.1) * (1 - k(t, T_RARO - 0.15, T_RARO + 0.05));
  const sale = io(k(t, T_RARO - 0.05, T_RARO + 0.45)), esp = io(k(t, T_BATE + 0.25, T_ESPUMA + 0.3));
  const sup = superficie(lerp(NIVEL, 0.78, esp)), pan = io(k(t, T_RARO, T_QUESO + 0.1));
  const q = outC(k(t, T_QUESO, T_QUESO + 0.4)), brinco = Math.abs(Math.sin(k(t, T_QUESO, T_QUESO + 0.6) * Math.PI * 2)) * 50;
  return (
    <Frente t={t} id="s05" cx={lerp(540, 660, pan)} base={lerp(1.55, 1.18, pan)} encima={<Chip t={t} at={T_HASTA} texto="HASTA HACER ESPUMA" hasta={T_RARO + 0.2} />}>
      <Olla t={t} nivel={lerp(NIVEL, 0.78, esp)} color={CHOCO} hierve={0.4} detras={<>
        <Rama x={-95 + gira * 14 * vaiven(t, 2.5)} y={-66 + gira * 8 * vaiven(t, 1.7)} rot={6 + gira * 8 * vaiven(t, 2)} largo={170} g={30} />
        {sale < 1 &&<Molinillo t={t} y={lerp(-48, -760, sale)} gira={gira} />}
        {/* la espuma asoma por la boca de la olla */}
        <Espuma t={gira * t} y={lerp(-240, -286, esp)} ancho={390} alto={62 * k(esp, 0.6, 1)} />
      </>}>
        {gira > 0 && [0, 1, 2].map((i) => <path key={i} d={`M-230 ${-70 - i * 36} q38 -22 76 0 t76 0 t76 0 t76 0 t76 0 t76 0`} stroke={ESPUMA} strokeWidth={8} fill="none" opacity={0.55 * gira} transform={`translate(${(t * 420 + i * 50) % 152 - 76} 0)`} />)}
        <Espuma t={gira * t} y={sup} ancho={430} alto={lerp(6, 74, esp)} />
      </Olla>
      <Vapor t={t} x={OX} y={690} ancho={260} fuerza={0.6} seed={5} />
      {q > 0 && (
        <g transform={`translate(${lerp(1350, 940, q)} ${TOPE - brinco})`}>
          <QuesoBloque />
          <g transform={`translate(0 -300) scale(${pop(t, T_QUESO + 0.45, 0.3)}) rotate(${6 * Math.sin(t * 6)})`}>
            <text y={36} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={150} fill={F.crema} stroke={F.chip} strokeWidth={14} paintOrder="stroke">?</text>
          </g>
        </g>
      )}
    </Frente>
  );
};

// ---------- los cubos de queso dentro de la taza (s06 y s07) ----------
const CUBOS = [
  { x: -78, y: -40, rot: 3 }, { x: 74, y: -40, rot: -4 }, { x: -2, y: -38, rot: 1 },
  { x: -42, y: -106, rot: -8 }, { x: 40, y: -107, rot: 9 }, { x: 0, y: -174, rot: -5 },
].map((c, i) => ({ ...c, a: i < 5 ? T_CUBOS + i * 0.2 : T_VACIA - 0.1 }));

/** pares de cubos vecinos que se unen al derretirse */
const HILOS = [[0, 2], [2, 1], [0, 3], [1, 4], [2, 3], [2, 4], [3, 4], [3, 5], [4, 5]];

// s06 · taza vacía: caen los cubos y se quedan
const S06: React.FC<{ t: number }> = ({ t }) => {
  const cubos = CUBOS.map((c, i) => {
    const u = k(t, c.a, c.a + 0.26), b = k(t, c.a + 0.26, c.a + 0.5);
    return u > 0 && <Cubo key={i} x={c.x} y={lerp(-900, c.y, u * u) - Math.sin(b * Math.PI) * 14} rot={c.rot + (1 - u) * 90} l={72} />;
  });
  return (
    <Frente t={t} id="s06" cx={560} base={1.62} z={0.07} encima={<Chip t={t} at={T_CUBOS + 0.1} texto="CUBOS DE QUESO" />}>
      {/* por el aire, por encima del borde */}
      <defs><clipPath id="aire"><rect x={-600} y={-1500} width={1200} height={1500 - TAZA_H} /></clipPath></defs>
      <g transform={`translate(540 ${TOPE})`} clipPath="url(#aire)">{cubos}</g>
      <TazaVidrio x={540}>{cubos}</TazaVidrio>
    </Frente>
  );
};

/** cuchara que se acerca, dice «no» y se va */
const CucharaNo: React.FC<{ t: number }> = ({ t }) => {
  const a = T_TOQUES - 0.05, p = io(k(t, a, a + 0.35)) * (1 - io(k(t, a + 0.85, a + 1.15)));
  if (p <= 0) return null;
  const no = k(t, a + 0.35, a + 0.85);
  return (
    <g transform={`translate(${lerp(1150, 640, p) + (no < 1 ? Math.sin(no * Math.PI * 5) * 16 : 0)} ${lerp(480, 690, p)}) rotate(-50)`}>
      <rect x={30} y={-10} width={330} height={20} rx={10} fill={F.acero} />
      <rect x={40} y={-7} width={300} height={5} rx={2} fill="#fff" opacity={0.6} />
      <ellipse rx={56} ry={34} fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={4} />
      <ellipse cx={-4} cy={3} rx={40} ry={21} fill={F.acero} />
    </g>
  );
};

// s07 · el chocolate cae sobre el queso, nadie lo toca, un minuto (el queso se derrite en hilos) y listo
const S07: React.FC<{ t: number }> = ({ t }) => {
  const fin = T_TOQUES - 0.1, u = k(t, T_SIRVE, fin), nivel = 0.84 * io(k(t, T_SIRVE + 0.12, fin));
  const ent = io(k(t, esc("s07").s - 0.2, T_SIRVE + 0.05)) * (1 - io(k(t, fin - 0.1, fin + 0.3)));
  const m = io(k(t, T_ESPERA - 0.5, T_LISTO)), barra = k(t, T_ESPERA, T_LISTO);
  return (
    <Frente t={t} id="s07" cx={555} base={1.5} z={0.08} encima={<Chip t={t} at={T_ESPERA - 0.05} texto="1 MIN" y={230} barra={barra} />}>
      <ChorroF x1={606} y1={628} x2={556} y2={TOPE - 14 - 256 * nivel} u={u} color={CHOCO_TAZA} ancho={32} />
      <TazaVidrio x={540} nivel={nivel} espuma={k(nivel, 0.3, 0.8)}>
        {/* hilos de queso entre los cubos al derretirse */}
        {m > 0 && HILOS.map(([a, b], i) => {
          const c = CUBOS[a], d = CUBOS[b], cx = (c.x + d.x) / 2 + 5 * Math.sin(t * 1.5 + i), cy = (c.y + d.y) / 2 + 14 * m;
          return <path key={i} d={`M${c.x} ${c.y} Q${cx} ${cy} ${d.x} ${d.y}`} stroke={QUESO} strokeWidth={30 * m} fill="none" strokeLinecap="round" />;
        })}
        {/* hilos finos que suben hacia la espuma */}
        {m > 0 && [[-96, -60, -112], [-50, -120, -66], [2, -190, 8], [52, -120, 74], [98, -60, 112]].map(([x, y, x2], i) => (
          <path key={`h${i}`} d={`M${x} ${y} Q${x + 10 * Math.sin(t * 2 + i)} ${y - 45 * m} ${lerp(x, x2, m)} ${lerp(y, -236, m)}`} stroke={QUESO} strokeWidth={9} fill="none" strokeLinecap="round" opacity={clamp(m * 3)} />
        ))}
        {CUBOS.map((c, i) => <Cubo key={i} x={c.x + (nivel > 0.3 ? 3 * Math.sin(t * 1.8 + i) : 0)} y={c.y} rot={c.rot} l={72} m={m} />)}
      </TazaVidrio>
      {ent > 0 && <Jarra x={lerp(1200, 812, ent)} y={600} giro={75 * ent} nivel={lerp(1, 0.25, u)} color={CHOCO_TAZA} ancho={150} alto={200} asa />}
      <CucharaNo t={t} />
      <Vapor t={t} x={540} y={790} ancho={220} fuerza={k(t, T_SIRVE + 0.5, fin + 0.3)} seed={2} />
      <Listo t={t} at={T_LISTO - 0.05} x={540} y={TOPE - 150} />
    </Frente>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...T_ING.slice(0, 3).map((t) => ({ s: "pop" as Sfx, t: t + 0.05, v: 0.7 })),
  { s: "whoosh", t: T_ING[3] - 0.1, v: 0.5 }, { s: "plato", t: T_ING[3] + 0.22, v: 0.8 },
  { s: "chorrito", t: T_LECHE + 0.05, v: 1 }, { s: "pop", t: T_TAZAS, v: 0.6 }, { s: "pop", t: T_CANELA + 0.3, v: 0.7 },
  { s: "pop", t: T_CHOC + 0.28, v: 0.6 }, { s: "pop", t: T_GRAMOS + 0.35, v: 0.6 }, { s: "pop", t: T_CHOC + 0.95, v: 0.5 }, { s: "hervor", t: T_FUNDE, v: 0.7 },
  { s: "remover", t: T_BATE, v: 1.1 }, { s: "pop", t: T_HASTA, v: 0.5 },
  { s: "whoosh", t: T_RARO, v: 0.5 }, { s: "pop", t: T_QUESO + 0.45, v: 0.7 },
  ...CUBOS.map((c) => ({ s: "pop" as Sfx, t: c.a + 0.26, v: 0.6 })),
  { s: "chorrito", t: T_SIRVE + 0.05, v: 1.1 }, { s: "tic", t: T_ESPERA, v: 0.7 }, { s: "tic", t: (T_ESPERA + T_LISTO) / 2, v: 0.7 }, { s: "ding", t: T_LISTO, v: 0.7 },
];
