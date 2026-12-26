// Ajoblanco (sopa fría de almendra y ajo con uvas), estilo «FRENTE»: cocina vista de frente, recipientes de pie en la
// encimera, un plano por paso, acumulación y Chip de cantidad en su palabra. Gancho, beneficios y cierre los pone el motor.
import React from "react";
import {
  Frente, Chip, BolVidrio, Cuenco, Licuadora, LIC_FONDO, Jarra, ChorroF, Listo, Apoyo, F, TOPE, mezcla,
  V, esc, en, k, io, outC, lerp, pop, rnd, clamp, palabras,
} from "../../kit";
import type { Sfx } from "../../Video";

const ALM = "#B5784A", ALM_OSC = "#8A5530", MIGA = "#EAD7A8", CORTEZA = "#C98B45", MIGA_MOJ = "#D8CDB4";
const UVA = "#B9D86A", UVA_OSC = "#8FB247", AJO = "#F4EEE3", ACEITE = "#D9B23A", BEIGE = "#DCCBA6", BLANCO = "#F4F1E8";

// inicio de la palabra i de una línea (si no hay tiempos por palabra, la fracción u de la línea)
const P = (id: string, i: number, u: number) => palabras(id)[i]?.[0] ?? en(id, u);

// ---------- momentos (todo sale de la voz) ----------
// los tres primeros ya están de pie al entrar (primer fotograma lleno); el resto sale uno tras otro
const T_ING0 = esc("s02").s - 0.8, T_ING_PASO = (V("s02a").e - 0.25 - T_ING0) / 6;
const T_PAN = P("s03a", 2, 0.35), T_AYER = P("s03a", 4, 0.6), T_AGUA = P("s03a", 6, 0.82), T_DURO = P("s03b", 1, 0.15);
const T_ALM = P("s04a", 2, 0.15), T_AJO = P("s04a", 4, 0.6), T_PAN2 = P("s04a", 7, 0.85);
const T_AGUAF = P("s05a", 2, 0.25), T_CHORRO = P("s05a", 6, 0.65), T_LICUA = V("s05b").s - 0.1, T_BLANCA = P("s05b", 4, 0.6);
const T_UVA1 = P("s06a", 0, 0.05), T_AJO2 = P("s06a", 2, 0.4), T_FRIO = P("s06b", 2, 0.25), T_UVAS = P("s06b", 3, 0.45), T_LISTO = P("s06b", 6, 0.85);

// ---------- piezas de perfil ----------
const Almendra: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 22, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <path d={`M${-r} 0 Q${-r * 0.2} ${-r * 0.72} ${r} 0 Q${-r * 0.2} ${r * 0.72} ${-r} 0Z`} fill={ALM} />
    <path d={`M${-r * 0.6} 0 Q0 ${-r * 0.2} ${r * 0.6} 0`} stroke={ALM_OSC} strokeWidth={3} fill="none" />
  </g>
);
const Miga: React.FC<{ x: number; y: number; s?: number; rot?: number; moja?: number }> = ({ x, y, s = 40, rot = 0, moja = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <rect x={-s / 2} y={-s / 2} width={s} height={s} rx={s * 0.18} fill={mezcla(CORTEZA, "#B88E5E", moja)} />
    <rect x={-s / 2 + 6} y={-s / 2 + 8} width={s - 12} height={s - 14} rx={s * 0.14} fill={mezcla(MIGA, MIGA_MOJ, moja)} />
  </g>
);
const Uva: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 22 }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r={r} fill={UVA} />
    <circle r={r} fill="none" stroke={UVA_OSC} strokeWidth={3} />
    <ellipse cx={-r * 0.35} cy={-r * 0.35} rx={r * 0.3} ry={r * 0.18} fill="#fff" opacity={0.45} />
  </g>
);
const Diente: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-30 14 C-34 -10 -6 -34 0 -44 C6 -34 34 -10 30 14 Q0 22 -30 14Z" fill={AJO} stroke="#D6CAB4" strokeWidth={3} />
    <path d="M-8 12 Q-6 -16 0 -40" stroke="#E0D5C2" strokeWidth={3} fill="none" />
  </g>
);
/** cabeza de ajo de pie (base en y=0) */
const CabezaAjo: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <Apoyo x={0} y={0} ancho={130} />
    <path d="M-70 -50 C-80 -110 -20 -130 0 -150 C20 -130 80 -110 70 -50 C64 -10 30 0 0 0 C-30 0 -64 -10 -70 -50Z" fill={AJO} stroke="#D6CAB4" strokeWidth={4} />
    {[-36, 0, 36].map((d) => <path key={d} d={`M${d * 0.4} -146 Q${d} -80 ${d * 0.8} -6`} stroke="#DCD0BC" strokeWidth={4} fill="none" />)}
    <path d="M-6 -150 L0 -178 L6 -150Z" fill="#CDBF9F" />
  </g>
);
/** pan de ayer (hogaza de perfil) */
const Hogaza: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
    <Apoyo x={0} y={0} ancho={220} />
    <path d="M-110 0 C-120 -70 -60 -120 0 -120 C60 -120 120 -70 110 0Z" fill={CORTEZA} />
    <path d="M-110 0 C-114 -20 -112 -30 -106 -40 L106 -40 C112 -30 114 -20 110 0Z" fill="#B07535" />
    {[-50, 0, 50].map((d) => <path key={d} d={`M${d - 22} -84 Q${d} -100 ${d + 22} -80`} stroke={MIGA} strokeWidth={10} strokeLinecap="round" fill="none" />)}
  </g>
);
/** botella de aceite de oliva; (x, y) = centro de su base; `giro` grados (vierte hacia la izquierda) */
const Botella: React.FC<{ x: number; y?: number; giro?: number; s?: number }> = ({ x, y = TOPE, giro = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${-giro}) scale(${s})`}>
    {giro === 0 && <Apoyo x={0} y={0} ancho={110} />}
    <path d="M-44 0 L44 0 L44 -150 Q44 -190 16 -210 L16 -250 L-16 -250 L-16 -210 Q-44 -190 -44 -150Z" fill="rgba(200,190,90,0.35)" stroke={F.vidrioBorde} strokeWidth={4} />
    <path d="M-38 -6 L38 -6 L38 -150 Q38 -180 14 -196 L-14 -196 Q-38 -180 -38 -150Z" fill={ACEITE} opacity={0.85} />
    <rect x={-30} y={-120} width={60} height={56} rx={8} fill={F.crema} />
    <ellipse cx={0} cy={-92} rx={14} ry={20} fill="#6E8B3D" />
    <rect x={-19} y={-270} width={38} height={24} rx={6} fill="#2E2E33" />
    <path d="M-30 -140 L-30 -30" stroke="#fff" strokeWidth={7} opacity={0.35} strokeLinecap="round" />
  </g>
);
/** racimo de uvas en un platito */
const Racimo: React.FC<{ x: number; s?: number }> = ({ x, s = 1 }) => {
  const R = rnd(21), uvas: [number, number][] = [];
  [[5, -40], [4, -78], [3, -114], [2, -146]].forEach(([n, y]) => { for (let i = 0; i < n; i++) uvas.push([(i - (n - 1) / 2) * 40 + (R() - 0.5) * 6, y]); });
  return (
    <g transform={`translate(${x} ${TOPE}) scale(${s})`}>
      <Apoyo x={0} y={0} ancho={200} />
      <path d="M-100 -16 Q0 0 100 -16 L70 0 L-70 0Z" fill={F.ceramica} />
      <rect x={-104} y={-22} width={208} height={10} rx={5} fill="#fff" />
      {uvas.map(([ux, uy], i) => <Uva key={i} x={ux} y={uy} r={22} />)}
      <path d="M0 -166 Q6 -190 -4 -206" stroke="#6B5A2E" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d="M2 -184 Q40 -210 60 -180 Q30 -170 2 -184Z" fill={UVA_OSC} />
    </g>
  );
};

// lo que va dentro de la licuadora (posiciones fijas: lo que cayó se queda)
const ALMS = (() => { const R = rnd(7); return Array.from({ length: 22 }, (_, i) => ({ dx: (R() - 0.5) * 150, dy: -R() * 50, rot: R() * 180, o: i / 22 + R() * 0.08 })); })();
const MIGAS = (() => { const R = rnd(9); return Array.from({ length: 12 }, (_, i) => ({ dx: (R() - 0.5) * 230, dy: -R() * 60, rot: R() * 40 - 20, s: 44 + R() * 16, o: i / 12 + R() * 0.06 })); })();
const MIGAS_LIC = MIGAS.slice(0, 7);

const EnLicuadora: React.FC<{ t: number; mueve?: number }> = ({ t, mueve = 0 }) => {
  const w = (i: number) => -mueve * 40 * Math.sin(i + t * 3);
  return (
    <g>
      {ALMS.map((a, i) => <Almendra key={i} x={a.dx} y={LIC_FONDO - 18 + a.dy * 0.6 + w(i)} rot={a.rot} />)}
      <Diente x={-30} y={LIC_FONDO - 70 + w(3)} s={0.8} rot={20} />
      {MIGAS_LIC.map((m, i) => <Miga key={i} x={m.dx * 0.6} y={LIC_FONDO - 90 + m.dy * 0.5 + w(i + 5)} s={m.s * 0.8} rot={m.rot} moja={1} />)}
    </g>
  );
};

// s02 · ingredientes de pie en fila, uno tras otro, cada uno con su etiqueta
const NOMBRES = ["ALMENDRAS", "AJO", "PAN DE AYER", "ACEITE DE OLIVA", "AGUA FRÍA", "UVAS"];
const S02: React.FC<{ t: number }> = ({ t }) => {
  const at = (i: number) => T_ING0 + i * T_ING_PASO;
  const sc = (i: number) => pop(t, at(i), 0.3);
  const xs = [150, 305, 465, 630, 790, 935];
  const pie = (i: number, nodo: React.ReactNode) => {
    const s = sc(i);
    return s > 0 ? <g key={i} transform={`translate(${xs[i]} ${TOPE}) scale(${s}) translate(${-xs[i]} ${-TOPE})`}>{nodo}</g> : null;
  };
  return (
    <Frente t={t} id="s02" base={1.05} z={0.04} luz={{ x: 540, y: 800 }} encima={<>
      {NOMBRES.map((n, i) => <Chip key={n} t={t} at={at(i) + 0.12} texto={n} hasta={i < 5 ? at(i + 1) - 0.1 : undefined} />)}
    </>}>
      {pie(0, <Cuenco x={xs[0]} ancho={190} color={F.ceramica} colorOsc={F.ceramicaOsc} lleno={ALM} alto={26}>
        {[-50, -15, 20, 52, -30, 30].map((d, j) => <Almendra key={j} x={d} y={-86 - (j > 3 ? 22 : 0)} r={20} rot={j * 40} />)}
      </Cuenco>)}
      {pie(1, <CabezaAjo x={xs[1]} s={0.8} />)}
      {pie(2, <Hogaza x={xs[2]} s={0.75} />)}
      {pie(3, <Botella x={xs[3]} s={0.95} />)}
      {pie(4, <g><Apoyo x={xs[4]} ancho={110} /><Jarra x={xs[4]} y={TOPE} ancho={120} alto={200} nivel={0.8} asa /></g>)}
      {pie(5, <Racimo x={xs[5]} s={0.75} />)}
    </Frente>
  );
};

// s03 · el pan de ayer en el bol; la jarra vierte agua y el pan se empapa
const S03: React.FC<{ t: number }> = ({ t }) => {
  const agua = k(t, T_AGUA, T_AGUA + 1.0), moja = io(k(t, T_AGUA + 0.3, T_DURO + 0.6));
  const jarra = io(k(t, T_AGUA - 0.45, T_AGUA - 0.05)) * (1 - io(k(t, T_AGUA + 1.1, T_AGUA + 1.5)));
  return (
    <Frente t={t} id="s03" base={1.45} encima={<>
      <Chip t={t} at={T_AYER} texto="PAN DE AYER" />
      <Chip t={t} at={T_DURO} texto="PAN DURO: EL TRUCO" y={230} />
    </>}>
      <BolVidrio x={540} nivel={0.65 * agua}>
        {MIGAS.map((m, i) => {
          const a = esc("s03").s - 0.2 + m.o * 0.5, u = outC(k(t, a, a + 0.35));
          if (u <= 0) return null;
          const flota = agua > 0.4 ? 6 * Math.sin(t * 2 + i) : 0;
          return <Miga key={i} x={m.dx} y={lerp(-900, -30 + m.dy, u) - flota} s={m.s * (1 + 0.12 * moja)} rot={m.rot} moja={moja} />;
        })}
      </BolVidrio>
      {jarra > 0 && <Jarra x={lerp(1180, 760, jarra)} y={700} giro={55 * jarra} nivel={1 - agua} asa />}
      <ChorroF x1={650} y1={600} x2={560} y2={TOPE - 60} u={k(t, T_AGUA, T_AGUA + 1.1)} />
    </Frente>
  );
};

// s04 · a la licuadora: caen las almendras, un diente de ajo y el pan empapado
const S04: React.FC<{ t: number }> = ({ t }) => {
  const ajo = io(k(t, T_AJO, T_AJO + 0.4));
  return (
    <Frente t={t} id="s04" cx={560} base={1.25} z={0.08} encima={<>
      <Chip t={t} at={T_ALM + 0.25} texto="1 TAZA DE ALMENDRAS" />
      <Chip t={t} at={T_AJO + 0.1} texto="1 DIENTE DE AJO" y={230} />
    </>}>
      <Licuadora t={t} x={580} nivel={0} color={F.agua}>
        {ALMS.map((a, i) => {
          const a0 = T_ALM + a.o * 0.45, u = io(k(t, a0, a0 + 0.4));
          return u > 0 ? <Almendra key={i} x={a.dx} y={lerp(-700, LIC_FONDO - 18 + a.dy * 0.6, u)} rot={a.rot + u * 90} /> : null;
        })}
        {ajo > 0 && <Diente x={-30} y={lerp(-700, LIC_FONDO - 70, ajo)} s={0.8} rot={20 * ajo} />}
        {MIGAS_LIC.map((m, i) => {
          const a0 = T_PAN2 - 0.1 + m.o * 0.3, u = io(k(t, a0, a0 + 0.35));
          return u > 0 ? <Miga key={i} x={m.dx * 0.6} y={lerp(-700, LIC_FONDO - 90 + m.dy * 0.5, u)} s={m.s * 0.8} rot={m.rot} moja={1} /> : null;
        })}
      </Licuadora>
      <CabezaAjo x={250} s={0.7} />
    </Frente>
  );
};

// s05 · agua fría y un chorro de aceite; licúa y pasa de beige a blanco como leche
const S05: React.FC<{ t: number }> = ({ t }) => {
  const jarra = io(k(t, T_AGUAF - 0.3, T_AGUAF)) * (1 - io(k(t, T_AGUAF + 0.8, T_AGUAF + 1.1)));
  const bot = io(k(t, T_CHORRO - 0.3, T_CHORRO)) * (1 - io(k(t, T_CHORRO + 0.7, T_CHORRO + 1.0)));
  const nivel = 0.6 * k(t, T_AGUAF + 0.1, T_AGUAF + 0.85) + 0.05 * k(t, T_CHORRO + 0.1, T_CHORRO + 0.6);
  const licua = k(t, T_LICUA, T_LICUA + 0.15) * (1 - k(t, esc("s05").e - 0.35, esc("s05").e - 0.15));
  const blanco = io(k(t, T_LICUA + 0.2, T_BLANCA + 0.4));
  const color = licua > 0 || blanco > 0 ? mezcla(BEIGE, BLANCO, blanco) : F.agua;
  return (
    <Frente t={t} id="s05" cx={580} base={1.25} encima={<>
      <Chip t={t} at={T_AGUAF + 0.15} texto="AGUA FRÍA" />
      <Chip t={t} at={T_CHORRO + 0.1} texto="UN CHORRITO" y={230} />
    </>}>
      <Licuadora t={t} x={580} nivel={nivel} color={color} licua={licua} tapa={io(k(t, T_LICUA - 0.35, T_LICUA - 0.05))}>
        {t < T_LICUA + 0.1 && <EnLicuadora t={t} mueve={nivel * 0.5} />}
        {blanco < 0.2 && t < T_LICUA + 0.1 && t > T_CHORRO + 0.3 && <ellipse cx={0} cy={-150 - 410 * nivel} rx={70} ry={8} fill={ACEITE} opacity={0.7} />}
      </Licuadora>
      {jarra > 0 && <Jarra x={lerp(1080, 820, jarra)} y={330} giro={105 * jarra} nivel={1 - k(t, T_AGUAF + 0.1, T_AGUAF + 0.8)} />}
      {jarra > 0.85 && <ChorroF x1={720} y1={300} x2={600} y2={TOPE - 200} u={k(t, T_AGUAF + 0.05, T_AGUAF + 0.85)} />}
      {bot > 0 && <Botella x={lerp(1100, 860, bot)} y={360} giro={110 * bot} s={0.9} />}
      {bot > 0.85 && <ChorroF x1={640} y1={440} x2={590} y2={TOPE - 220} u={k(t, T_CHORRO + 0.05, T_CHORRO + 0.7)} color={ACEITE} ancho={10} />}
    </Frente>
  );
};

// s06 · el cuenco de crema blanca: ¿uvas con ajo?; bien frío, uvas encima… y listo
const UVAS_SOPA = (() => { const R = rnd(31); return Array.from({ length: 7 }, (_, i) => ({ dx: (i - 3) * 44 + (R() - 0.5) * 14, dy: (R() - 0.5) * 14, o: i / 7 + R() * 0.05 })); })();
const S06: React.FC<{ t: number }> = ({ t }) => {
  const H = 380 * 0.45;
  const duda = pop(t, T_UVA1, 0.3) * (1 - io(k(t, T_FRIO - 0.3, T_FRIO)));
  const ajo = pop(t, T_AJO2, 0.3) * (1 - io(k(t, T_FRIO - 0.3, T_FRIO)));
  const frio = io(k(t, T_FRIO, T_FRIO + 0.5));
  return (
    <Frente t={t} id="s06" base={1.45} encima={<>
      <Chip t={t} at={T_FRIO} texto="BIEN FRÍO" y={230} />
      <Chip t={t} at={T_UVAS + 0.1} texto="UVAS ENCIMA" />
    </>}>
      <Cuenco x={540} lleno={BLANCO} alto={44}>
        {/* hilo de aceite sobre la crema */}
        <path d={`M-100 ${-H - 22} q30 -10 60 0 t60 0`} stroke={ACEITE} strokeWidth={5} fill="none" opacity={0.8} />
        {UVAS_SOPA.map((u, i) => {
          const a0 = T_UVAS + u.o * 0.5, p = outC(k(t, a0, a0 + 0.35));
          if (p <= 0) return null;
          const balanceo = p >= 1 ? 2 * Math.sin(t * 2 + i) : 0;
          return <Uva key={i} x={u.dx} y={lerp(-1000, -H - 26 + u.dy, p) + balanceo} r={20} />;
        })}
      </Cuenco>
      {/* ¿uvas con ajo? una uva y un diente, de pie a los lados */}
      {duda > 0 && <g transform={`translate(300 ${TOPE - 30}) scale(${duda})`}><Apoyo x={0} y={30} ancho={60} /><Uva x={0} y={0} r={30} /></g>}
      {ajo > 0 && <g transform={`translate(780 ${TOPE - 20}) scale(${ajo})`}><Apoyo x={0} y={20} ancho={70} /><Diente x={0} y={0} s={1.15} /></g>}
      {/* frío: escarcha que brilla en el borde */}
      {frio > 0 && [-150, -60, 40, 140].map((d, i) => (
        <path key={i} transform={`translate(${540 + d} ${TOPE - H - 30 - 20 * (i % 2)}) scale(${frio * (0.8 + 0.2 * Math.sin(t * 4 + i))})`}
          d="M0 -16 L4 -4 L16 0 L4 4 L0 16 L-4 4 L-16 0 L-4 -4Z" fill="#DDF1FF" opacity={0.9 * frio} />
      ))}
      <Listo t={t} at={T_LISTO} x={540} y={TOPE - 200} />
    </Frente>
  );
};

void clamp;

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...Array.from({ length: 6 }, (_, i) => ({ s: "pop" as Sfx, t: Math.max(esc("s02").s, T_ING0 + i * T_ING_PASO), v: 0.5 })).filter((x, i, a) => i === a.length - 1 || x.t !== a[i + 1].t),
  { s: "plato", t: esc("s03").s + 0.1, v: 0.5 }, { s: "pop", t: T_AYER, v: 0.6 }, { s: "chorrito", t: T_AGUA, v: 0.9 }, { s: "pop", t: T_DURO, v: 0.5 },
  { s: "whoosh", t: T_ALM - 0.1, v: 0.5 }, { s: "pop", t: T_ALM + 0.25, v: 0.6 }, { s: "pop", t: T_AJO + 0.1, v: 0.5 }, { s: "whoosh", t: T_PAN2 - 0.1, v: 0.4 },
  { s: "chorrito", t: T_AGUAF + 0.05, v: 0.9 }, { s: "chorrito", t: T_CHORRO + 0.05, v: 0.6 },
  { s: "click", t: T_LICUA - 0.1, v: 0.9 }, { s: "molinillo", t: T_LICUA, v: 1 },
  { s: "pop", t: T_UVA1, v: 0.5 }, { s: "pop", t: T_AJO2, v: 0.5 }, { s: "tic", t: T_FRIO, v: 0.5 },
  { s: "pop", t: T_UVAS + 0.1, v: 0.6 }, { s: "ding", t: T_LISTO, v: 0.6 },
];
