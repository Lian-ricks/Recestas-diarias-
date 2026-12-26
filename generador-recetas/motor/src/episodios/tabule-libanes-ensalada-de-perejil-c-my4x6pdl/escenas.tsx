// Tabulé libanés (ensalada de perejil con bulgur y limón), estilo «FRENTE»: cocina vista de frente, recipientes de pie
// en la encimera, un plano por paso, acumulación y Chip de cantidad en su palabra. Gancho, beneficios y cierre los pone el motor.
import React from "react";
import {
  Frente, Chip, BolVidrio, Cuenco, Jarra, ChorroF, CaeF, TablaF, CuchilloF, Listo, Apoyo, F, TOPE, mezcla,
  V, esc, en, k, io, outC, lerp, pop, vaiven, rnd, clamp, palabras,
} from "../../kit";
import type { Sfx } from "../../Video";

const PEREJIL = "#3E9A34", PEREJIL_OSC = "#2A7426", PEREJIL_LUZ = "#6CC04A", TALLO = "#7DB85A";
const BULGUR = "#CFA766", BULGUR_HUM = "#B98F50", TOMATE = "#D9352A", TOMATE_OSC = "#A9231C", CEBOLLA = "#F2EAD8";
const LIMON = "#F4D23C", ACEITE = "#D9B23A";

// inicio de la palabra i de una línea (si no hay tiempos por palabra, la fracción u de la línea)
const P = (id: string, i: number, u: number) => palabras(id)[i]?.[0] ?? en(id, u);

// ---------- momentos (todo sale de la voz) ----------
const T_ING1 = [esc("s02").s - 0.3, esc("s02").s - 0.1, esc("s02").s + 0.1];
const T_BULGUR = P("s02a", 3, 0.4);
const T_SALE = T_BULGUR - 0.55;
const T_ING2 = [T_SALE + 0.15, T_SALE + 0.35, T_BULGUR];
const T_ADORNO = P("s02a", 6, 0.75);
const T_JARRA = P("s03a", 3, 0.4) - 0.2, T_AGUA = P("s03a", 4, 0.55) - 0.05, T_DIEZ = P("s03a", 5, 0.7);
const T_PICA = V("s04a").s + 0.05, T_GRANDE = P("s04a", 5, 0.55), T_FIN_PICA = V("s04b").e - 0.1, T_ENTERO = P("s04b", 3, 0.8);
const T_TOM = P("s05a", 2, 0.25) - 0.2, T_CEB = P("s05a", 5, 0.55) - 0.1, T_CUBITOS = P("s05a", 7, 0.85);
const T_CAE_PER = esc("s06").s - 0.2, T_CAE_BUL = esc("s06").s + 0.25, T_CAE_CUB = esc("s06").s + 0.5;
const T_MEZCLA = T_CAE_CUB + 0.75, T_VERDE = P("s06b", 2, 0.45);
const T_LIMON = P("s07a", 2, 0.25), T_ACEITE = P("s07a", 3, 0.45), T_SAL = P("s07a", 5, 0.68), T_LISTO = P("s07a", 7, 0.88);

// ---------- piezas de perfil (base en y=0, arriba negativo) ----------
/** copa de hojas de perejil (racimo de círculos) */
const Hojas: React.FC<{ n: number; ancho: number; alto: number; seed: number; y?: number }> = ({ n, ancho, alto, seed, y = 0 }) => {
  const R = rnd(seed);
  return (
    <g transform={`translate(0 ${y})`}>
      {Array.from({ length: n }, (_, i) => {
        const a = R() * Math.PI, d = Math.sqrt(R());
        const x = Math.cos(a) * d * ancho / 2, yy = -Math.sin(a) * d * alto, r = 22 + R() * 18;
        const col = [PEREJIL_OSC, PEREJIL, PEREJIL_LUZ][i % 3];
        return (
          <g key={i} transform={`translate(${x} ${yy})`}>
            <circle r={r} fill={col} />
            <path d={`M${-r * 0.5} 0 q${r * 0.5} ${-r * 0.5} ${r} 0`} stroke={PEREJIL_OSC} strokeWidth={3} fill="none" opacity={0.6} />
          </g>
        );
      })}
    </g>
  );
};
const BolPerejil: React.FC<{ x: number }> = ({ x }) => (
  <Cuenco x={x} ancho={320} lleno={PEREJIL} alto={40} color={F.ceramica} colorOsc={F.ceramicaOsc}>
    <Hojas n={34} ancho={300} alto={150} seed={11} y={-140} />
  </Cuenco>
);
const BolBulgur: React.FC<{ x: number }> = ({ x }) => {
  const R = rnd(9);
  return (
    <Cuenco x={x} ancho={230} lleno={BULGUR} alto={34}>
      {Array.from({ length: 40 }, (_, i) => <ellipse key={i} cx={(R() - 0.5) * 180} cy={-104 - R() * 28} rx={6} ry={4} fill={i % 2 ? BULGUR_HUM : "#E2C287"} />)}
    </Cuenco>
  );
};
const Tomate: React.FC<{ x: number; y?: number; r?: number }> = ({ x, y = TOPE, r = 100 }) => (
  <g transform={`translate(${x} ${y})`}>
    <Apoyo x={0} y={0} ancho={r * 1.6} />
    <ellipse cx={0} cy={-r * 0.9} rx={r * 1.08} ry={r * 0.92} fill={TOMATE} />
    <path d={`M${-r * 0.5} ${-r * 1.5} Q0 ${-r * 1.2} ${r * 0.5} ${-r * 1.5}`} stroke={TOMATE_OSC} strokeWidth={6} fill="none" opacity={0.5} />
    <ellipse cx={-r * 0.45} cy={-r * 1.2} rx={r * 0.22} ry={r * 0.12} fill="#fff" opacity={0.35} />
    {[-50, -15, 20, 55].map((a) => <ellipse key={a} cx={0} cy={-r * 1.78} rx={r * 0.32} ry={r * 0.1} fill="#3F8A2E" transform={`rotate(${a} 0 ${-r * 1.78})`} />)}
    <rect x={-5} y={-r * 1.98} width={10} height={r * 0.22} rx={4} fill="#3F8A2E" />
  </g>
);
const Cebolla: React.FC<{ x: number; y?: number; r?: number }> = ({ x, y = TOPE, r = 100 }) => (
  <g transform={`translate(${x} ${y})`}>
    <Apoyo x={0} y={0} ancho={r * 1.5} />
    <path d={`M0 ${-r * 2.1} C${r * 0.2} ${-r * 1.7} ${r * 1.05} ${-r * 1.5} ${r} ${-r * 0.75} C${r * 0.95} ${-r * 0.1} ${r * 0.4} 0 0 0 C${-r * 0.4} 0 ${-r * 0.95} ${-r * 0.1} ${-r} ${-r * 0.75} C${-r * 1.05} ${-r * 1.5} ${-r * 0.2} ${-r * 1.7} 0 ${-r * 2.1}Z`} fill="#D9A25E" stroke="#B57A3C" strokeWidth={4} />
    {[-0.55, 0, 0.55].map((d) => <path key={d} d={`M${d * r * 0.2} ${-r * 1.85} Q${d * r * 1.1} ${-r} ${d * r * 0.5} ${-r * 0.08}`} stroke="#B57A3C" strokeWidth={4} fill="none" />)}
    <ellipse cx={-r * 0.45} cy={-r * 1.0} rx={r * 0.14} ry={r * 0.3} fill="#fff" opacity={0.35} />
    {[-14, -5, 5, 14].map((d) => <line key={d} x1={d * 0.6} y1={-2} x2={d * 1.4} y2={10} stroke="#8A6A3C" strokeWidth={3} strokeLinecap="round" />)}
    <path d={`M-6 ${-r * 2.05} L0 ${-r * 2.35} L6 ${-r * 2.05}Z`} fill="#A67536" />
  </g>
);
const Limon: React.FC<{ x: number; y?: number; r?: number }> = ({ x, y = TOPE, r = 100 }) => (
  <g transform={`translate(${x} ${y})`}>
    <Apoyo x={0} y={0} ancho={r * 1.6} />
    <ellipse cx={0} cy={-r * 0.72} rx={r * 1.12} ry={r * 0.74} fill={LIMON} />
    <ellipse cx={-r * 1.12} cy={-r * 0.72} rx={r * 0.16} ry={r * 0.12} fill="#E2BC22" />
    <ellipse cx={r * 1.12} cy={-r * 0.72} rx={r * 0.16} ry={r * 0.12} fill="#E2BC22" />
    <ellipse cx={-r * 0.4} cy={-r * 1.0} rx={r * 0.3} ry={r * 0.12} fill="#fff" opacity={0.4} />
  </g>
);
/** botella de aceite de oliva; `giro` grados (vierte hacia la izquierda) */
const Botella: React.FC<{ x: number; y?: number; giro?: number; s?: number }> = ({ x, y = TOPE, giro = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${-giro}) scale(${s})`}>
    {giro === 0 && <Apoyo x={0} y={0} ancho={110} />}
    <path d="M-44 0 L44 0 L44 -150 Q44 -190 16 -210 L16 -250 L-16 -250 L-16 -210 Q-44 -190 -44 -150Z" fill="rgba(200,190,90,0.35)" stroke={F.vidrioBorde} strokeWidth={4} />
    <path d="M-38 -6 L38 -6 L38 -150 Q38 -180 14 -196 L-14 -196 Q-38 -180 -38 -150Z" fill={ACEITE} opacity={0.85} />
    <ellipse cx={0} cy={-92} rx={16} ry={24} fill="#6E8B3D" />
    <rect x={-19} y={-270} width={38} height={24} rx={6} fill="#2E2E33" />
    <path d="M-30 -140 L-30 -30" stroke="#fff" strokeWidth={7} opacity={0.35} strokeLinecap="round" />
  </g>
);
/** salero de vidrio con tapa de metal (boca arriba en y=-236) */
const Salero: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-56 0 L56 0 L62 -180 L-62 -180Z" fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={4} />
    <path d="M-50 -6 L50 -6 L54 -120 L-54 -120Z" fill="#FFFFFF" opacity={0.92} />
    <path d="M-64 -178 Q-64 -236 0 -236 Q64 -236 64 -178Z" fill={F.acero} />
    <rect x={-68} y={-186} width={136} height={14} rx={7} fill={F.aceroOsc} />
  </g>
);
/** medio limón con la pulpa hacia abajo (para exprimir) */
const MedioLimon: React.FC<{ x: number; y: number; aprieta?: number }> = ({ x, y, aprieta = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${1 + 0.08 * aprieta} ${1 - 0.12 * aprieta})`}>
    <path d="M-95 0 A95 80 0 0 1 95 0 Z" fill={LIMON} />
    <ellipse cx={0} cy={0} rx={95} ry={20} fill="#F8E98A" stroke="#E2BC22" strokeWidth={5} />
    {[-60, -20, 20, 60].map((d) => <line key={d} x1={0} y1={0} x2={d} y2={d === -60 || d === 60 ? 8 : 16} stroke="#E8CE52" strokeWidth={3} />)}
  </g>
);

// ---------- s02 · ingredientes: dos tandas de tres ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const sale = io(k(t, T_SALE, T_SALE + 0.35));
  const en1 = (i: number) => pop(t, T_ING1[i], 0.3), en2 = (i: number) => pop(t, T_ING2[i], 0.3);
  const pie = (x: number, s: number, el: React.ReactNode) => s > 0 && (
    <g transform={`translate(${x} ${TOPE}) scale(${s}) translate(${-x} ${-TOPE})`}>{el}</g>
  );
  return (
    <Frente t={t} id="s02" base={1.1} z={0.04} encima={<Chip t={t} at={T_BULGUR + 0.1} texto="UN POCO DE BULGUR" />}>
      {sale < 1 && (
        <g transform={`translate(${-1200 * sale} 0)`}>
          {pie(190, en1(1), <Tomate x={190} r={105} />)}
          {pie(540, en1(0), <BolPerejil x={540} />)}
          {pie(890, en1(2), <Cebolla x={890} r={105} />)}
        </g>
      )}
      {pie(190, en2(0), <Limon x={190} r={110} />)}
      {pie(870, en2(1), <Botella x={870} s={1.15} />)}
      {pie(540, en2(2) * (1 + 0.06 * Math.sin(k(t, T_ADORNO, T_ADORNO + 0.4) * Math.PI)), <BolBulgur x={540} />)}
    </Frente>
  );
};

// ---------- s03 · remojo: bulgur en el bol, la jarra echa agua y corren 10 minutos ----------
const GRANOS = (() => { const R = rnd(21); return Array.from({ length: 70 }, () => ({ x: (R() - 0.5) * 220, h: R(), c: R() > 0.5 })); })();
const S03: React.FC<{ t: number }> = ({ t }) => {
  const agua = k(t, T_AGUA, T_AGUA + 0.9), hincha = io(k(t, T_DIEZ, esc("s03").e + 0.2));
  const jarra = io(k(t, T_JARRA, T_AGUA)) * (1 - io(k(t, T_AGUA + 1, T_AGUA + 1.3)));
  const monte = 42 + 22 * hincha, col = mezcla(BULGUR, BULGUR_HUM, agua);
  return (
    <Frente t={t} id="s03" base={1.45} encima={<Chip t={t} at={T_DIEZ} texto="10 MIN" y={230} barra={k(t, T_DIEZ, esc("s03").e)} />}>
      <BolVidrio x={540} nivel={0.62 * agua} id="bremojo">
        <path d={`M-160 0 L-160 ${-monte * 0.6} Q0 ${-monte * 1.5} 160 ${-monte * 0.6} L160 0Z`} fill={col} />
        {GRANOS.map((g, i) => {
          const tope = -monte * (1.05 - Math.pow(g.x / 170, 2) * 0.5);
          return <ellipse key={i} cx={g.x} cy={lerp(-6, tope + 6, g.h) - (agua > 0.3 ? 4 * Math.sin(t * 3 + i) * agua : 0)} rx={6 + 2 * hincha} ry={4 + 1.5 * hincha} fill={g.c ? mezcla("#E2C287", BULGUR_HUM, agua * 0.5) : BULGUR_HUM} />;
        })}
      </BolVidrio>
      {jarra > 0 && <Jarra x={lerp(1180, 760, jarra)} y={700} giro={55 * jarra} nivel={1 - agua} asa />}
      <ChorroF x1={650} y1={600} x2={560} y2={TOPE - 60} u={k(t, T_AGUA, T_AGUA + 1.1)} />
    </Frente>
  );
};

// ---------- cortar sobre la tabla: lo que queda a la derecha del corte sigue entero, a la izquierda queda picado ----------
type Pieza = { x: number; y: number; r: number; rot: number; c: string };
const pila = (seed: number, n: number, x0: number, x1: number, alto: number, colores: string[], r0: number, cubo = false): (Pieza & { cubo: boolean })[] => {
  const R = rnd(seed), mid = (x0 + x1) / 2, half = (x1 - x0) / 2;
  return Array.from({ length: n }, (_, i) => {
    const x = lerp(x0, x1, R()), m = 1 - Math.pow((x - mid) / half, 2);
    return { x, y: -42 - R() * alto * Math.max(0.15, m), r: r0 * (0.7 + R() * 0.6), rot: R() * 180, c: colores[i % colores.length], cubo };
  }).sort((a, b) => a.y - b.y).reverse();
};
const Trozos: React.FC<{ p: (Pieza & { cubo: boolean })[]; hasta: number }> = ({ p, hasta }) => (
  <g>{p.map((q, i) => q.x < hasta && (q.cubo
    ? <rect key={i} x={q.x - q.r} y={q.y - q.r} width={q.r * 2} height={q.r * 2} rx={q.r * 0.3} fill={q.c} transform={`rotate(${q.rot} ${q.x} ${q.y})`} />
    : <ellipse key={i} cx={q.x} cy={q.y} rx={q.r} ry={q.r * 0.7} fill={q.c} transform={`rotate(${q.rot} ${q.x} ${q.y})`} />))}</g>
);

// manojo tumbado sobre la tabla: hojas a la izquierda, tallos a la derecha
const MANOJO = (() => { const R = rnd(31); return Array.from({ length: 70 }, (_, i) => ({ x: -250 + R() * 300, y: -78 - R() * 150, r: 30 + R() * 22, c: [PEREJIL_OSC, PEREJIL, PEREJIL_LUZ][i % 3] })); })();
const PICADO = pila(41, 380, -250, 250, 170, [PEREJIL_OSC, PEREJIL, PEREJIL_LUZ, PEREJIL], 9);
const S04: React.FC<{ t: number }> = ({ t }) => {
  const c = lerp(-320, 280, io(k(t, T_PICA, T_FIN_PICA)));
  const corta = k(t, T_PICA - 0.1, T_PICA + 0.1) * (1 - k(t, T_FIN_PICA, T_FIN_PICA + 0.2));
  const sale = io(k(t, T_FIN_PICA + 0.1, T_FIN_PICA + 0.5));
  return (
    <Frente t={t} id="s04" base={1.4} z={0.06} encima={<>
      <Chip t={t} at={T_GRANDE} texto="1 MANOJO GRANDE" hasta={T_ENTERO - 0.25} />
      <Chip t={t} at={T_ENTERO} texto="EL MANOJO ENTERO" />
    </>}>
      <TablaF x={540} ancho={640}>
        <defs><clipPath id="manojo-s04"><rect x={c} y={-400} width={700} height={400} /></clipPath></defs>
        <g clipPath="url(#manojo-s04)">
          {[-18, -6, 6, 18].map((d) => <path key={d} d={`M20 ${-110 + d} Q150 ${-90 + d * 0.6} 280 ${-62 + d * 0.3}`} stroke={TALLO} strokeWidth={10} strokeLinecap="round" fill="none" />)}
          <rect x={30} y={-118} width={26} height={60} rx={8} fill="#C9483B" />
          {MANOJO.map((m, i) => <circle key={i} cx={m.x} cy={m.y} r={m.r} fill={m.c} />)}
        </g>
        <Trozos p={PICADO} hasta={c} />
        {sale < 1 && <g transform={`translate(${600 * sale} 0)`}><CuchilloF t={t} x={c + 50} y={-44} corta={corta} /></g>}
      </TablaF>
    </Frente>
  );
};

// ---------- s05 · tomate y cebolla en cubitos ----------
const CUB_TOM = pila(51, 70, -270, -30, 90, [TOMATE, TOMATE_OSC, TOMATE, "#E85A44"], 13, true);
const CUB_CEB = pila(52, 60, 30, 270, 80, [CEBOLLA, "#FFFFFF", "#E6DCC4"], 12, true);
const S05: React.FC<{ t: number }> = ({ t }) => {
  const u1 = io(k(t, T_TOM, T_CEB - 0.1)), u2 = io(k(t, T_CEB, T_CUBITOS + 0.35));
  const c1 = lerp(-260, -10, u1), c2 = lerp(30, 280, u2);
  const cx = t < T_CEB - 0.1 ? c1 : c2;
  const corta = k(t, T_TOM - 0.1, T_TOM + 0.1) * (1 - k(t, T_CUBITOS + 0.35, T_CUBITOS + 0.5));
  return (
    <Frente t={t} id="s05" base={1.4} z={0.06} encima={<Chip t={t} at={T_CUBITOS} texto="EN CUBITOS" />}>
      <TablaF x={540} ancho={640}>
        <defs>
          <clipPath id="tom-s05"><rect x={c1} y={-400} width={400} height={400} /></clipPath>
          <clipPath id="ceb-s05"><rect x={c2} y={-400} width={400} height={400} /></clipPath>
        </defs>
        <g clipPath="url(#tom-s05)"><Tomate x={-145} y={-40} r={90} /></g>
        <g clipPath="url(#ceb-s05)"><Cebolla x={150} y={-40} r={82} /></g>
        <Trozos p={CUB_TOM} hasta={c1} />
        <Trozos p={CUB_CEB} hasta={c2} />
        <CuchilloF t={t} x={cx + 50} y={-44} corta={corta} />
      </TablaF>
    </Frente>
  );
};

// ---------- s06 y s07 · el bol grande: cae todo, se mezcla y se aliña (acumulación) ----------
const BW = 500, BH = BW * 0.56;
type Cae = { a: number; x0: number; y0: number; x1: number; y1: number; r: number; rot: number; c: string; f: "hoja" | "grano" | "cubo" };
const BOL: Cae[] = (() => {
  const R = rnd(61), out: Cae[] = [];
  const dentro = (y: number) => BW / 3 + (BW / 6) * (-y / BH) - 26;
  const add = (n: number, a: number, dur: number, cols: string[], f: Cae["f"], r0: number, yA: number, yB: number) => {
    for (let i = 0; i < n; i++) {
      const y0 = lerp(yA, yB, R()), y1 = lerp(-14, -BH + 30, Math.sqrt(R()) * 0.95);
      out.push({ a: a + R() * dur, x0: (R() * 2 - 1) * dentro(y0), y0, x1: (R() * 2 - 1) * dentro(y1), y1, r: r0 * (0.75 + R() * 0.5), rot: R() * 180, c: cols[i % cols.length], f });
    }
  };
  add(240, T_CAE_PER, 0.6, [PEREJIL_OSC, PEREJIL, PEREJIL_LUZ], "hoja", 17, -14, -200);
  add(45, T_CAE_BUL, 0.4, [BULGUR, BULGUR_HUM], "grano", 8, -180, -215);
  add(16, T_CAE_CUB, 0.4, [TOMATE, TOMATE_OSC], "cubo", 10, -195, -240);
  add(10, T_CAE_CUB + 0.1, 0.4, [CEBOLLA, "#FFFFFF"], "cubo", 9, -195, -240);
  return out;
})();
const Trozo: React.FC<{ x: number; y: number; q: Cae; brillo?: number }> = ({ x, y, q, brillo = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${q.rot})`}>
    {q.f === "hoja" && <ellipse rx={q.r} ry={q.r * 0.6} fill={q.c} />}
    {q.f === "grano" && <ellipse rx={q.r} ry={q.r * 0.65} fill={q.c} />}
    {q.f === "cubo" && <rect x={-q.r} y={-q.r} width={q.r * 2} height={q.r * 2} rx={q.r * 0.3} fill={q.c} />}
    {brillo > 0 && <ellipse cx={-q.r * 0.3} cy={-q.r * 0.3} rx={q.r * 0.35} ry={q.r * 0.18} fill="#fff" opacity={0.55 * brillo} />}
  </g>
);
/** contenido del bol en t: lo que ya cayó se queda; al mezclar pasa de capas a todo revuelto */
const EnBol: React.FC<{ t: number; x: number; brillo?: number }> = ({ t, x, brillo = 0 }) => {
  const mz = io(k(t, T_MEZCLA, T_MEZCLA + 0.7)), gira = Math.sin(k(t, T_MEZCLA, T_MEZCLA + 0.7) * Math.PI);
  const masa = io(k(t, T_CAE_PER + 0.25, T_CAE_PER + 1.0)) * 205;
  const caidos: React.ReactNode[] = [], aire: React.ReactNode[] = [];
  if (masa > 0) caidos.push(<path key="masa" d={`M${-BW / 2} 0 L${-BW / 2} ${-masa * 0.8} Q0 ${-masa * 1.25} ${BW / 2} ${-masa * 0.8} L${BW / 2} 0Z`} fill={PEREJIL_OSC} />);
  BOL.forEach((q, i) => {
    const u = outC(k(t, q.a, q.a + 0.4));
    if (u <= 0) return;
    const fx = lerp(q.x0, q.x1, mz) + gira * 30 * Math.sin(t * 9 + i), fy = lerp(q.y0, q.y1, mz) + gira * 10 * Math.cos(t * 9 + i);
    const y = lerp(-1150, fy, u);
    const el = <Trozo key={i} x={fx * (0.5 + 0.5 * u)} y={y} q={q} brillo={brillo} />;
    if (u >= 0.85) caidos.push(el); else aire.push(<g key={`a${i}`} transform={`translate(${x} ${TOPE})`}>{el}</g>);
  });
  return (
    <>
      <BolVidrio x={x} ancho={BW} id="bolgrande">{caidos}</BolVidrio>
      {aire}
    </>
  );
};

const S06: React.FC<{ t: number }> = ({ t }) => {
  const cuchara = io(k(t, T_MEZCLA - 0.3, T_MEZCLA)) * (1 - io(k(t, T_MEZCLA + 0.8, T_MEZCLA + 1.1)));
  const verde = io(k(t, T_VERDE - 0.1, T_VERDE + 0.4));
  return (
    <Frente t={t} id="s06" base={1.3} z={0.08} encima={<Chip t={t} at={T_VERDE} texto="CASI TODO PEREJIL" />}>
      {verde > 0 && <ellipse cx={540} cy={TOPE - 190} rx={300 + 40 * verde} ry={170 + 20 * verde} fill={PEREJIL_LUZ} opacity={0.22 * verde} />}
      <EnBol t={t} x={540} />
      {cuchara > 0 && (
        <g transform={`translate(${540 + 60 * Math.sin(t * 9)} ${lerp(TOPE - 700, TOPE - 120, cuchara)}) rotate(${12 + 10 * Math.sin(t * 9)})`}>
          <rect x={-12} y={-460} width={24} height={420} rx={12} fill="#B07A45" />
          <ellipse cx={0} cy={-20} rx={44} ry={64} fill="#C68C52" />
        </g>
      )}
    </Frente>
  );
};

const S07: React.FC<{ t: number }> = ({ t }) => {
  const lim = io(k(t, T_LIMON - 0.4, T_LIMON - 0.1)) * (1 - io(k(t, T_ACEITE - 0.05, T_ACEITE + 0.25)));
  const bot = io(k(t, T_ACEITE - 0.25, T_ACEITE + 0.05)) * (1 - io(k(t, T_SAL - 0.05, T_SAL + 0.25)));
  const sal = io(k(t, T_SAL - 0.25, T_SAL)) * (1 - io(k(t, T_LISTO + 0.2, T_LISTO + 0.5)));
  const brillo = io(k(t, T_LIMON, T_LISTO));
  const chip = t < T_ACEITE ? "+ LIMÓN" : t < T_SAL ? "+ ACEITE DE OLIVA" : "+ UNA PIZCA DE SAL";
  return (
    <Frente t={t} id="s07" cx={560} base={1.25} z={0.06} encima={<Chip t={t} at={T_LIMON} texto={chip} />}>
      <EnBol t={Math.max(t, esc("s06").e)} x={540} brillo={brillo} />
      {lim > 0 && <MedioLimon x={lerp(1100, 580, lim)} y={TOPE - 520} aprieta={k(t, T_LIMON, T_LIMON + 0.3) * (1 - k(t, T_ACEITE - 0.2, T_ACEITE))} />}
      <ChorroF x1={580} y1={TOPE - 500} x2={560} y2={TOPE - 230} u={k(t, T_LIMON, T_ACEITE - 0.05)} color={LIMON} ancho={10} />
      {bot > 0 && <Botella x={lerp(1150, 860, bot)} y={TOPE - 440} giro={100 * bot} />}
      {bot > 0.9 && <ChorroF x1={600} y1={TOPE - 400} x2={560} y2={TOPE - 230} u={k(t, T_ACEITE + 0.05, T_SAL - 0.05)} color={ACEITE} ancho={16} />}
      {sal > 0 && <Salero x={lerp(-100, 470, sal)} y={TOPE - 560} rot={180 + 12 * vaiven(t, 4) * k(t, T_SAL, T_SAL + 0.1)} s={0.8} />}
      <CaeF t={t} a={T_SAL + 0.05} x={470} y0={TOPE - 360} y1={TOPE - 230} n={30} ancho={120} dur={0.5} color="#FFFFFF" tam={14} forma="grano" quedan={false} />
      <Listo t={t} at={T_LISTO} x={540} y={TOPE - 180} />
    </Frente>
  );
};
void clamp;

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...T_ING1.map((a) => ({ s: "pop" as Sfx, t: a + 0.05, v: 0.5 })),
  { s: "whoosh", t: T_SALE, v: 0.5 },
  ...T_ING2.map((a) => ({ s: "pop" as Sfx, t: a + 0.05, v: 0.5 })),
  { s: "chorrito", t: T_AGUA, v: 0.9 }, { s: "tic", t: T_DIEZ, v: 0.6 },
  { s: "corte", t: T_PICA + 0.1, v: 0.8 }, { s: "corte", t: T_PICA + 1.3, v: 0.8 }, { s: "corte", t: T_PICA + 2.5, v: 0.8 },
  { s: "pop", t: T_GRANDE, v: 0.6 }, { s: "pop", t: T_ENTERO, v: 0.6 },
  { s: "corte", t: T_TOM + 0.1, v: 0.8 }, { s: "corte", t: T_CEB + 0.1, v: 0.8 }, { s: "pop", t: T_CUBITOS, v: 0.6 },
  { s: "whoosh", t: T_CAE_PER, v: 0.5 }, { s: "plato", t: T_CAE_PER + 0.4, v: 0.5 }, { s: "pop", t: T_CAE_CUB + 0.3, v: 0.4 },
  { s: "remover", t: T_MEZCLA, v: 0.9 }, { s: "pop", t: T_VERDE, v: 0.6 },
  { s: "chorrito", t: T_LIMON, v: 0.7 }, { s: "chorrito", t: T_ACEITE + 0.05, v: 0.8 }, { s: "rallar", t: T_SAL, v: 0.4 },
  { s: "ding", t: T_LISTO, v: 0.6 },
];
