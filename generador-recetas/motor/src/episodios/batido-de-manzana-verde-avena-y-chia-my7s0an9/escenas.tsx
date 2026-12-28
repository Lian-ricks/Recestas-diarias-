// Batido de manzana verde, avena y chía · estilo FRENTE. Gancho, beneficios y cierre los pone el motor.
import React from "react";
import {
  Frente, Chip, BolVidrio, Licuadora, LIC_FONDO, LIC_BOCA, VasoAlto, Jarra, ChorroF, Listo, Apoyo, F, TOPE, mezcla,
  C, V, esc, en, palabras, k, io, outC, lerp, pop, rnd,
} from "../../kit";
import type { Sfx } from "../../Video";

const VERDE = "#8CBF3F", VERDE_OSC = "#6C9C2B", PULPA = "#F4F2D2", LECHE = "#F5EFE0", BATIDO = "#C9D59A", CHIA = "#4A4540";
const AVENAS = ["#E3CFA4", "#D9C08E", "#EDDDB8"];

// ---------- momentos (todo sale de la voz) ----------
/** inicio de la palabra i de una línea (o la fracción u si no hay tiempos por palabra) */
const pal = (id: string, i: number, u: number) => palabras(id)[i]?.[0] ?? en(id, u);
const E2 = esc("s02").s;
const T_T1 = [E2 - 0.4, E2 - 0.25, E2 - 0.05];
const T_CDAS = pal("s02a", 4, 0.37), T_FUERA = T_CDAS - 0.4;
const T_T2 = [T_CDAS - 0.35, T_CDAS - 0.2, T_CDAS - 0.3];
const T_CUCH = [0, 1, 2].map((i) => T_CDAS + 0.15 + i * 0.48);
const T_AGUA = V("s03a").s + 0.1, T_MIN10 = pal("s03a", 5, 0.62);
const T_MANZ = pal("s04a", 6, 0.45), T_PLAT = pal("s04a", 9, 0.85) - 0.12;
const T_AVENA = V("s05a").s + 0.1, T_CHIA = pal("s05a", 5, 0.6), T_LECHE = pal("s05b", 2, 0.17);
const T_LICUA = pal("s06a", 2, 0.29) - 0.15, T_MIN1 = pal("s06a", 4, 0.65);
const T_SIRVE = V("s07a").s, T_SEM = V("s07b").s, T_PAJITA = pal("s07b", 2, 0.2), T_RODAJA = pal("s07b", 5, 0.4), T_LISTO = pal("s07b", 6, 0.63);

// ---------- ingredientes de perfil, con la base en (0,0) ----------
const Manzana: React.FC<{ x: number; y?: number; s?: number; rot?: number; sombra?: boolean }> = ({ x, y = TOPE, s = 1, rot = 0, sombra = true }) => (
  <g>
    {sombra && <Apoyo x={x} y={y} ancho={130 * s} />}
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot} 0 -80)`}>
      <path d="M0 -148 C-34 -176 -98 -160 -96 -92 C-94 -34 -56 4 -26 0 Q0 -8 26 0 C56 4 94 -34 96 -92 C98 -160 34 -176 0 -148 Z" fill={VERDE} />
      <path d="M96 -92 C94 -34 56 4 26 0 Q0 -8 -20 0 C40 -16 66 -70 60 -160 C82 -152 98 -130 96 -92 Z" fill={VERDE_OSC} opacity={0.55} />
      <path d="M-34 -150 Q0 -126 34 -150" stroke={VERDE_OSC} strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M0 -142 Q-2 -176 12 -196" stroke="#6B4428" strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d="M8 -174 Q38 -212 78 -190 Q50 -156 8 -174 Z" fill={C.hoja} />
      <ellipse cx={-56} cy={-108} rx={13} ry={28} fill="#fff" opacity={0.4} transform="rotate(18 -56 -108)" />
    </g>
  </g>
);
const Platano: React.FC<{ x: number; y?: number; s?: number; rot?: number; sombra?: boolean }> = ({ x, y = TOPE, s = 1, rot = 0, sombra = true }) => (
  <g>
    {sombra && <Apoyo x={x} y={y} ancho={150 * s} />}
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot} 0 -70)`}>
      <path d="M-74 -186 C-112 -70 -40 10 84 -16 L94 -44 C20 -46 -34 -96 -46 -184 Z" fill="#F5CF3E" />
      <path d="M-74 -186 C-112 -70 -40 10 84 -16 L88 -28 C-20 -14 -84 -80 -62 -186 Z" fill="#DDB02A" />
      <path d="M-78 -184 L-74 -216 L-54 -218 L-44 -184 Z" fill="#8A6A24" />
      <path d="M82 -14 L94 -46 L106 -36 L100 -18 Z" fill="#5A4020" />
      <path d="M-44 -124 Q-20 -76 34 -54" stroke="#FFF0A0" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
    </g>
  </g>
);
const CartonLeche: React.FC<{ x: number; y?: number }> = ({ x, y = TOPE }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={6} rx={84} ry={13} fill="#000" opacity={0.3} />
    <rect x={-72} y={-190} width={144} height={190} rx={6} fill={F.crema} />
    <rect x={36} y={-190} width={36} height={190} fill={F.ceramicaOsc} />
    <path d="M-72 -190 L-46 -246 L46 -246 L72 -190 Z" fill={C.hojaLuz} />
    <rect x={-46} y={-266} width={92} height={24} rx={4} fill={C.hoja} />
    <path d="M-72 -58 Q-30 -84 0 -58 T72 -58 L72 -6 Q72 0 66 0 L-66 0 Q-72 0 -72 -6 Z" fill={C.hojaLuz} />
    <path d="M-36 -84 Q-44 -150 20 -160 Q22 -96 -36 -84 Z" fill={C.hoja} />
    <path d="M-34 -86 Q-14 -124 10 -148" stroke={F.crema} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

// ---------- trozos: posiciones fijas (lo que cayó se queda) ----------
type Trozo = { x: number; y: number; rot: number; orden: number; c: number };
/** n trozos apilados entre las alturas y0 e y1 (positivas); `medio` = media anchura a la altura h */
const pila = (n: number, seed: number, y0: number, y1: number, medio: (h: number) => number): Trozo[] => {
  const R = rnd(seed);
  for (let i = 0; i < 5; i++) R();
  return Array.from({ length: n }, (_, i) => {
    const h = lerp(y0, y1, (i + R() * 0.6) / n), lado = ((i * 0.618) % 1) * 2 - 1;
    return { x: lado * medio(h), y: -h, rot: R() * 360, orden: i / n, c: i % 3 };
  });
};
const Hojuela: React.FC<{ r?: number; c: number }> = ({ r = 14, c }) => (
  <g><ellipse rx={r} ry={r * 0.68} fill={AVENAS[c]} stroke="#BFA06A" strokeWidth={1.5} /><line x1={-r * 0.6} x2={r * 0.6} y1={0} y2={0} stroke="#BFA06A" strokeWidth={2} /></g>
);
const Cubo: React.FC<{ c: number }> = ({ c }) => (
  <g><path d="M-25 20 L-21 -16 Q0 -30 21 -16 L25 20 Z" fill={PULPA} stroke="#D5D79C" strokeWidth={2} /><path d="M-22 -13 Q0 -36 22 -13 L21 -21 Q0 -42 -21 -21 Z" fill={c ? VERDE : VERDE_OSC} stroke={VERDE_OSC} strokeWidth={2} /></g>
);
const Rodaja: React.FC = () => (
  <g><ellipse rx={29} ry={24} fill="#F7E7A6" stroke="#E3C65A" strokeWidth={4} /><ellipse rx={15} ry={12} fill="#FBF2C8" />{[0, 120, 240].map((a) => <ellipse key={a} cx={6} rx={3.5} ry={2} fill="#A8843A" transform={`rotate(${a})`} />)}</g>
);
const Semilla: React.FC<{ c: number }> = ({ c }) => <ellipse rx={5.5} ry={3.8} fill={c === 0 ? "#8B8378" : c === 1 ? CHIA : "#2F2A27"} />;

/** trozo que cae con gravedad: en el aire (`aire`) o ya dentro; sus coordenadas son las del recipiente */
const Trozos: React.FC<{ t: number; ps: Trozo[]; a: number; dur: number; desde: number; x0?: number; aire: boolean; flota?: number; dib: (p: Trozo) => React.ReactNode }> = ({ t, ps, a, dur, desde, x0 = 0, aire, flota = 0, dib }) => (
  <g>{ps.map((p, i) => {
    const u = k(t, a + p.orden * dur, a + p.orden * dur + 0.32);
    if (u <= 0 || (aire ? u >= 1 : u < 1)) return null;
    const y = lerp(desde, p.y, u * u) - flota * (8 + 6 * Math.sin(t * 3 + i * 1.7));
    return <g key={i} transform={`translate(${lerp(x0 + p.x * 0.35, p.x, u)} ${y}) rotate(${p.rot + (1 - u) * 140})`}>{dib(p)}</g>;
  })}</g>
);

const BOL = 300;
const AVENA_BOL = pila(80, 5, 12, 88, (h) => 92 + h * 0.28);
const anchoLic = (h: number) => 66 + h * 0.06;
const P_MANZ = pila(12, 9, 28, 118, anchoLic), P_PLAT = pila(9, 21, 128, 196, anchoLic);
const P_AVENA = pila(46, 33, 196, 246, (h) => anchoLic(h) + 18), P_CHIA = pila(80, 41, 236, 266, (h) => anchoLic(h) + 18);
const enLic = (ps: Trozo[]) => ps.map((p) => ({ ...p, y: p.y + LIC_FONDO }));
const L_MANZ = enLic(P_MANZ), L_PLAT = enLic(P_PLAT), L_AVENA = enLic(P_AVENA), L_CHIA = enLic(P_CHIA);

/** esquina por la que vierte una Jarra inclinada */
const pico = (x: number, y: number, giro: number, ancho: number, alto: number): [number, number] => {
  const g = (giro * Math.PI) / 180;
  return [x - (ancho / 2) * Math.cos(g) - alto * Math.sin(g), y + (ancho / 2) * Math.sin(g) - alto * Math.cos(g)];
};

/** cuchara cargada cuya punta está en (x, y); `inc` 0..1 la vacía */
const Cuchara: React.FC<{ x: number; y: number; inc: number; children: React.ReactNode }> = ({ x, y, inc, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${-14 - 48 * inc})`}>
    <rect x={30} y={-9} width={330} height={18} rx={9} fill={F.acero} />
    <g opacity={1 - k(inc, 0.45, 0.95)}>{children}</g>
    <path d="M-66 -8 Q-50 34 0 32 Q42 28 50 -8 Z" fill={F.aceroLuz} />
    <rect x={-68} y={-13} width={120} height={9} rx={4} fill={F.aceroOsc} />
  </g>
);

// s02 · ingredientes en dos tandas; en «3 cucharadas» la avena cae en el recipiente
const S02: React.FC<{ t: number }> = ({ t }) => {
  const fuera = io(k(t, T_FUERA, T_FUERA + 0.35)) * -900;
  const entra = (a: number, x: number, hijo: React.ReactNode) => {
    const p = pop(t, a, 0.32);
    return p > 0 ? <g transform={`translate(${x} ${TOPE}) scale(${p}) translate(${-x} ${-TOPE})`}>{hijo}</g> : null;
  };
  const R = rnd(8);
  return (
    <Frente t={t} id="s02" base={1.55} encima={<>
      <Chip t={t} at={E2 - 0.1} texto="CHÍA, LECHE Y AGUA" hasta={T_CDAS - 0.25} />
      <Chip t={t} at={T_CDAS} texto="3 CUCHARADAS DE AVENA" />
    </>}>
      {t < T_FUERA + 0.4 && (
        <g transform={`translate(${fuera} 0)`}>
          {entra(T_T1[0], 318, (
            <BolVidrio x={318} ancho={215} id="chia">
              <path d="M-120 0 L-120 -62 Q0 -112 120 -62 L120 0 Z" fill={CHIA} />
              {Array.from({ length: 90 }, (_, i) => <ellipse key={i} cx={(R() - 0.5) * 200} cy={-4 - R() * 78} rx={5} ry={3.5} fill={i % 2 ? "#8B8378" : "#2A2522"} />)}
            </BolVidrio>
          ))}
          {entra(T_T1[1], 535, <CartonLeche x={535} />)}
          {entra(T_T1[2], 735, <g><Apoyo x={735} ancho={150} /><Jarra x={735} y={TOPE} ancho={150} alto={215} nivel={0.78} asa /></g>)}
        </g>
      )}
      {entra(T_T2[0], 300, <Manzana x={300} s={0.84} />)}
      {entra(T_T2[1], 777, <Platano x={777} s={0.82} />)}
      <g transform={`translate(540 ${TOPE})`}>
        {T_CUCH.map((a, j) => <Trozos key={j} t={t} ps={AVENA_BOL.filter((_, i) => Math.floor((i * 3) / 80) === j).map((p, i, l) => ({ ...p, orden: i / l.length }))} a={a} dur={0.2} desde={-300} aire dib={(p) => <Hojuela c={p.c} />} />)}
      </g>
      {entra(T_T2[2], 540, (
        <BolVidrio x={540} ancho={BOL} id="bol">
          {T_CUCH.map((a, j) => <Trozos key={j} t={t} ps={AVENA_BOL.filter((_, i) => Math.floor((i * 3) / 80) === j).map((p, i, l) => ({ ...p, orden: i / l.length }))} a={a} dur={0.2} desde={-300} aire={false} dib={(p) => <Hojuela c={p.c} />} />)}
        </BolVidrio>
      ))}
      {T_CUCH.map((a, j) => {
        const ent = io(k(t, a - 0.24, a - 0.02)) * (1 - io(k(t, a + 0.24, a + 0.44)));
        return ent > 0 && (
          <Cuchara key={j} x={lerp(900, 570, ent)} y={lerp(420, TOPE - 320, ent)} inc={io(k(t, a - 0.02, a + 0.2))}>
            <ellipse cx={-8} cy={-16} rx={48} ry={22} fill={AVENAS[1]} />
            {[-38, -16, 8, 28].map((x, i) => <g key={i} transform={`translate(${x} ${-24 - (i % 2) * 8}) rotate(${i * 40})`}><Hojuela c={i % 3} /></g>)}
          </Cuchara>
        );
      })}
    </Frente>
  );
};

// s03 · remojo: el agua cubre la avena y se hincha mientras corre la barra
const S03: React.FC<{ t: number }> = ({ t }) => {
  const agua = k(t, T_AGUA + 0.1, T_AGUA + 0.95), hincha = io(k(t, T_MIN10 - 0.1, esc("s03").e));
  const j = io(k(t, T_AGUA - 0.4, T_AGUA)) * (1 - io(k(t, T_AGUA + 1, T_AGUA + 1.35)));
  const jx = lerp(1050, 735, j), jy = 760, giro = 68 * j, [px, py] = pico(jx, jy, giro, 130, 180);
  return (
    <Frente t={t} id="s03" base={1.8} z={0.07} encima={<Chip t={t} at={T_MIN10} texto="10 MIN" y={230} barra={k(t, T_MIN10, esc("s03").e)} />}>
      <ChorroF x1={px} y1={py} x2={545} y2={TOPE - 60} u={k(t, T_AGUA, T_AGUA + 1.1)} />
      <BolVidrio x={540} ancho={BOL} id="bol3" nivel={0.76 * agua} color={mezcla(F.agua, "#E6DDC2", hincha * 0.8)}>
        {AVENA_BOL.map((p, i) => (
          <g key={i} transform={`translate(${p.x} ${p.y * (1 + 0.32 * hincha + 0.08 * agua) - agua * 4 * Math.sin(t * 3 + i)}) rotate(${p.rot})`}><Hojuela r={14 * (1 + 0.32 * hincha)} c={p.c} /></g>
        ))}
      </BolVidrio>
      {j > 0 && <Jarra x={jx} y={jy} giro={giro} nivel={0.9 - 0.75 * agua} ancho={130} alto={180} asa />}
    </Frente>
  );
};

/** la fruta entera salta de la encimera a la boca de la licuadora y desaparece al llegar */
const salto = (t: number, at: number, x: number) => {
  const u = io(k(t, at - 0.55, at + 0.02));
  return { x: lerp(x, 540, u), y: lerp(TOPE, TOPE - 600, u) - 150 * Math.sin(u * Math.PI), s: 1 - 0.45 * u, rot: (x < 540 ? 1 : -1) * 140 * u, fuera: u >= 1, vuela: u > 0 };
};

// s04 · manzana y plátano a la licuadora
const S04: React.FC<{ t: number }> = ({ t }) => {
  const m = salto(t, T_MANZ, 225), p = salto(t, T_PLAT, 860);
  return (
    <Frente t={t} id="s04" base={1.25} encima={<>
      <Chip t={t} at={T_MANZ} texto="1 MANZANA VERDE" hasta={T_PLAT - 0.15} />
      <Chip t={t} at={T_PLAT + 0.02} texto="1 PLÁTANO" />
    </>}>
      <g transform={`translate(540 ${TOPE})`}>
        <Trozos t={t} ps={L_MANZ} a={T_MANZ} dur={0.4} desde={-620} aire dib={(q) => <Cubo c={q.c} />} />
        <Trozos t={t} ps={L_PLAT} a={T_PLAT} dur={0.12} desde={-620} aire dib={() => <Rodaja />} />
      </g>
      <Licuadora t={t} x={540} nivel={0} color={LECHE} id="lic4">
        <Trozos t={t} ps={L_MANZ} a={T_MANZ} dur={0.4} desde={-620} aire={false} dib={(q) => <Cubo c={q.c} />} />
        <Trozos t={t} ps={L_PLAT} a={T_PLAT} dur={0.12} desde={-620} aire={false} dib={() => <Rodaja />} />
      </Licuadora>
      {!m.fuera && <Manzana x={m.x} y={m.y} s={0.85 * m.s} rot={m.rot} sombra={!m.vuela} />}
      {!p.fuera && <Platano x={p.x} y={p.y} s={0.9 * p.s} rot={p.rot} sombra={!p.vuela} />}
    </Frente>
  );
};

// s05 · avena hidratada, chía y leche vegetal
const NIVEL = 0.68;
const S05: React.FC<{ t: number }> = ({ t }) => {
  const leche = k(t, T_LECHE + 0.12, T_LECHE + 1.1);
  const bol = io(k(t, T_AVENA - 0.45, T_AVENA - 0.05)) * (1 - io(k(t, T_AVENA + 0.75, T_AVENA + 1.05)));
  const cuch = io(k(t, T_CHIA - 0.4, T_CHIA - 0.05)) * (1 - io(k(t, T_CHIA + 0.65, T_CHIA + 0.95)));
  const j = io(k(t, T_LECHE - 0.35, T_LECHE + 0.05)) * (1 - io(k(t, T_LECHE + 1.15, T_LECHE + 1.5)));
  const jx = lerp(1150, 745, j), jy = 435, giro = 82 * j, [px, py] = pico(jx, jy, giro, 125, 175);
  const capas = (aire: boolean) => <>
    <Trozos t={t} ps={L_AVENA} a={T_AVENA} dur={0.45} desde={-640} x0={-30} aire={aire} flota={leche} dib={(p) => <Hojuela r={17} c={p.c} />} />
    <Trozos t={t} ps={L_CHIA} a={T_CHIA} dur={0.4} desde={-640} aire={aire} flota={leche} dib={(p) => <Semilla c={p.c} />} />
  </>;
  return (
    <Frente t={t} id="s05" base={1.32} z={0.04} encima={<>
      <Chip t={t} at={T_AVENA} texto="AVENA HIDRATADA" hasta={T_CHIA - 0.25} />
      <Chip t={t} at={T_CHIA - 0.05} texto="1 CUCHARADA DE CHÍA" hasta={T_LECHE - 0.25} />
      <Chip t={t} at={T_LECHE} texto="1 VASO DE LECHE" />
    </>}>
      <g transform={`translate(540 ${TOPE})`}>{capas(true)}</g>
      <ChorroF x1={px} y1={py} x2={545} y2={lerp(TOPE + LIC_FONDO - 180, TOPE + LIC_FONDO - 400 * NIVEL, leche)} u={k(t, T_LECHE, T_LECHE + 1.2)} color={LECHE} />
      <Licuadora t={t} x={540} nivel={NIVEL * outC(leche)} color={LECHE} id="lic5">
        {L_MANZ.map((p, i) => <g key={`m${i}`} transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}><Cubo c={p.c} /></g>)}
        {L_PLAT.map((p, i) => <g key={`p${i}`} transform={`translate(${p.x} ${p.y}) rotate(${p.rot})`}><Rodaja /></g>)}
        {capas(false)}
      </Licuadora>
      {bol > 0 && (
        <g transform={`translate(${lerp(-80, 330, bol)} ${lerp(520, 420, bol)}) rotate(${78 * bol}) scale(0.72)`}>
          <BolVidrio x={0} y={0} ancho={BOL} id="bol5">
            {AVENA_BOL.map((p, i) => t < T_AVENA + 0.5 * (1 - p.orden) && <g key={i} transform={`translate(${p.x} ${p.y * 1.4}) rotate(${p.rot})`}><Hojuela r={18} c={p.c} /></g>)}
          </BolVidrio>
        </g>
      )}
      {cuch > 0 && (
        <Cuchara x={lerp(1000, 575, cuch)} y={TOPE + LIC_BOCA - 75} inc={io(k(t, T_CHIA - 0.05, T_CHIA + 0.35))}>
          <ellipse cx={-8} cy={-14} rx={50} ry={22} fill={CHIA} />
          {Array.from({ length: 16 }, (_, i) => <g key={i} transform={`translate(${-44 + ((i * 29) % 74)} ${-16 - ((i * 7) % 15)})`}><Semilla c={i % 2 ? 0 : 2} /></g>)}
        </Cuchara>
      )}
      {j > 0 && <Jarra x={jx} y={jy} giro={giro} nivel={0.92 - 0.85 * leche} color={LECHE} ancho={125} alto={175} />}
    </Frente>
  );
};

// s06 · licuar: baja la tapa, los trozos giran y se deshacen, y todo pasa a verde claro cremoso
const S06: React.FC<{ t: number }> = ({ t }) => {
  const licua = k(t, T_LICUA, T_LICUA + 0.15), mez = io(k(t, T_LICUA + 0.05, T_LICUA + 0.85)), e = esc("s06");
  const gira = (ps: Trozo[], dib: (p: Trozo) => React.ReactNode, cl: string) => ps.map((p, i) => {
    const a = i * 2.4 + (t - T_LICUA) * 15, r = 78 * mez;
    const x = lerp(p.x, Math.cos(a) * r, mez), y = lerp(p.y, LIC_FONDO - 140 + Math.sin(a * 0.8) * 100, mez) - (1 - licua) * (8 + 6 * Math.sin(t * 3 + i));
    return <g key={cl + i} opacity={1 - k(mez, 0.35, 0.95)} transform={`translate(${x} ${y}) rotate(${p.rot + mez * 500}) scale(${1 - 0.6 * mez})`}>{dib(p)}</g>;
  });
  return (
    <Frente t={t} id="s06" base={1.38} z={0.07} encima={<Chip t={t} at={T_MIN1 - 0.1} texto="1 MIN" barra={k(t, T_MIN1, e.e)} />}>
      <Licuadora t={t} x={540} nivel={NIVEL + 0.05 * mez} color={mezcla(LECHE, BATIDO, mez)} licua={licua} tapa={io(k(t, e.s - 0.15, T_LICUA - 0.05))} id="lic6">
        {mez < 1 && <>
          {gira(L_MANZ, (p) => <Cubo c={p.c} />, "m")}
          {gira(L_PLAT, () => <Rodaja />, "p")}
          {gira(L_AVENA, (p) => <Hojuela r={17} c={p.c} />, "a")}
        </>}
        {/* las semillas de chía se quedan como motitas en el batido */}
        {L_CHIA.map((p, i) => {
          const a = i * 1.9 + Math.max(0, t - T_LICUA) * 11, x = Math.cos(a) * (20 + (i % 9) * 9), y = LIC_FONDO - 14 - ((i * 37) % 260);
          return <g key={i} transform={`translate(${lerp(p.x, x, mez)} ${lerp(p.y - 8, y, mez)}) scale(${1 - 0.25 * mez})`}><Semilla c={p.c} /></g>;
        })}
      </Licuadora>
    </Frente>
  );
};

// s07 · servir: vaso lleno, semillas, pajita, rodaja de manzana y brillo de listo
const VX = 520, ALTO = 380;
const S07: React.FC<{ t: number }> = ({ t }) => {
  const u = k(t, T_SIRVE + 0.15, T_SIRVE + 1.75), nivel = 0.93 * u;
  const j = io(k(t, esc("s07").s - 0.35, T_SIRVE)) * (1 - io(k(t, T_SIRVE + 1.8, T_SIRVE + 2.2)));
  const jx = lerp(1200, 785, j), jy = 560, giro = lerp(20, 80, j), [px, py] = pico(jx, jy, giro, 160, 215);
  const sup = TOPE - ALTO * 0.95 * nivel, paj = outC(k(t, T_PAJITA, T_PAJITA + 0.4)), rod = pop(t, T_RODAJA, 0.35);
  const R = rnd(14);
  return (
    <Frente t={t} id="s07" cx={530} base={1.42} z={0.06} encima={<Chip t={t} at={T_LISTO} texto="¡LISTO!" />}>
      <Manzana x={275} s={0.82} />
      <BolVidrio x={776} ancho={190} id="bol7">{AVENA_BOL.map((p, i) => <g key={i} transform={`translate(${p.x * 0.62} ${p.y * 0.72}) rotate(${p.rot})`}><Hojuela r={12} c={p.c} /></g>)}</BolVidrio>
      {paj > 0 && <g transform={`translate(${VX + 42} ${lerp(-500, TOPE - 40, paj)}) rotate(9)`}><rect x={-10} y={-500} width={20} height={480} rx={10} fill={C.verde} /><rect x={-10} y={-500} width={6} height={480} rx={3} fill="#fff" opacity={0.4} /></g>}
      <VasoAlto x={VX} alto={ALTO} nivel={nivel} color={BATIDO} id="vaso7" />
      {/* motitas de chía dentro del batido */}
      {Array.from({ length: 34 }, (_, i) => { const x = VX + (R() - 0.5) * 150, y = TOPE - 16 - R() * 310; return y > sup + 24 ? <g key={i} transform={`translate(${x} ${y})`} opacity={0.75}><Semilla c={1} /></g> : null; })}
      <ChorroF x1={px} y1={py} x2={VX + 5} y2={Math.min(sup + 6, TOPE - 12)} u={k(t, T_SIRVE, T_SIRVE + 1.85)} color={BATIDO} ancho={30} />
      {/* semillas por encima */}
      {Array.from({ length: 30 }, (_, i) => {
        const x = VX + (R() - 0.5) * 168, a = T_SEM + R() * 0.4, c = k(t, a, a + 0.4);
        return c > 0 && <g key={`s${i}`} transform={`translate(${x} ${lerp(200, sup + 3 + (i % 3) * 5, c * c)}) rotate(${i * 40})`}><Semilla c={i % 3} /></g>;
      })}
      {rod > 0 && (
        <g transform={`translate(${VX - 92} ${TOPE - ALTO + 4}) scale(${rod}) rotate(-14)`}>
          <circle r={52} fill={VERDE_OSC} /><circle r={45} fill={PULPA} />
          {[0, 72, 144, 216, 288].map((a) => <path key={a} d="M0 -6 Q7 -15 0 -24 Q-7 -15 0 -6 Z" fill="#7A5230" transform={`rotate(${a})`} />)}
          <rect x={-4} y={6} width={8} height={48} fill={F.pared} opacity={0.35} />
        </g>
      )}
      {j > 0 && <Jarra x={jx} y={jy} giro={giro} nivel={0.95 - 0.9 * u} color={BATIDO} ancho={160} alto={215} asa />}
      <Listo t={t} at={T_LISTO} x={VX} y={TOPE - 200} />
    </Frente>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "pop", t: E2, v: 0.6 }, { s: "pop", t: E2 + 0.18, v: 0.5 },
  { s: "whoosh", t: T_FUERA, v: 0.5 }, { s: "pop", t: T_T2[0] + 0.05, v: 0.6 }, { s: "pop", t: T_T2[1] + 0.05, v: 0.6 },
  ...T_CUCH.map((a) => ({ s: "rallar" as Sfx, t: a + 0.05, v: 0.35 })),
  { s: "chorrito", t: T_AGUA, v: 0.9 }, { s: "tic", t: T_MIN10, v: 0.6 },
  { s: "whoosh", t: T_MANZ - 0.5, v: 0.5 }, { s: "pop", t: T_MANZ + 0.2, v: 0.7 }, { s: "pop", t: T_PLAT + 0.15, v: 0.7 },
  { s: "pop", t: T_AVENA + 0.2, v: 0.5 }, { s: "rallar", t: T_CHIA, v: 0.4 }, { s: "chorrito", t: T_LECHE + 0.1, v: 0.9 },
  { s: "click", t: T_LICUA - 0.08, v: 0.9 }, { s: "molinillo", t: T_LICUA, v: 1 },
  { s: "chorrito", t: T_SIRVE + 0.1, v: 1 }, { s: "rallar", t: T_SEM + 0.2, v: 0.35 }, { s: "whoosh", t: T_PAJITA, v: 0.4 },
  { s: "pop", t: T_RODAJA, v: 0.6 }, { s: "ding", t: T_LISTO, v: 0.7 },
];
