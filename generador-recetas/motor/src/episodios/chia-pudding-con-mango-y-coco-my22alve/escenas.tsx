// «Chia pudding con mango y coco»: escenas de la receta (cocina fija, la cámara se mueve por ella).
// El gancho (s01), las escenas de BENEFICIO (s07, s08) y el cierre (s09) los pone el motor.
import React from "react";
import {
  Mundo, Cam, Sombra, camara, golpeZoom, deriva, Mano, Tabla, Cuchillo, Planta, Trapo, Bol, Trocitos,
  Ing, Chorro, Cae, Destello, Etiqueta, C, GUION, V, esc, en, k, io, outC, lerp, pop, anima, remolino, vaiven, rnd,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- paleta propia ----------
const LECHE = "#F7F2E6";
const GEL = "#DCD3C2";
const SEMILLA = ["#2F2A28", "#4A4440", "#6B6460", "#8E8780"];
const MIEL = "#E9A62B";
const MANGO = "#F8AE2C";
const MANGO_LUZ = "#FFD166";

const mezcla = (a: string, b: string, u: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b), uu = Math.min(1, Math.max(0, u));
  return "#" + A.map((x, i) => Math.round(lerp(x, B[i], uu)).toString(16).padStart(2, "0")).join("");
};

// ---------- posiciones fijas de la cocina ----------
const VASO = { x: 540, y: 760, r: 150 };
const BOLCHIA = { x: 220, y: 520 };
const JARRA = { x: 870, y: 560 };
const MIELJ = { x: 840, y: 1010 };
const TABLA = { x: 320, y: 1070 };
const TRAPO0 = { x: 170, y: 1500, rot: -8 };

// ---------- tiempos (todos salen de la voz) ----------
const E2 = esc("s02"), E3 = esc("s03"), E4 = esc("s04"), E5 = esc("s05"), E6 = esc("s06");
const ATS = [-0.3, -0.12, 0.25, 0.55].map((d) => E2.s + d);           // pop de cada ingrediente
const DUMPS = [en("s03a", 0.12), en("s03a", 0.42), en("s03a", 0.74)];   // tres cucharadas de chía
const T_LECHE = V("s04a").s + 0.12, T_LECHE_FIN = V("s04a").e;         // «cúbrela con leche de coco»
const T_MIEL = en("s04b", 0.25), T_MIEL_FIN = en("s04b", 0.85);        // «una cucharadita de miel»
const T_REM = V("s05a").s, T_REM_FIN = V("s05a").e;                     // «remueve bien»
const T_TAPA0 = V("s05b").s - 0.15, T_TAPA = en("s05b", 0.4);           // tapa el vaso con el trapo
const T_NOCHE = en("s05b", 0.5);                                        // a la nevera: se hace de noche
const T_DESTAPA = E6.s;                                                 // por la mañana: fuera el trapo
const T_GEL0 = en("s06a", 0.12), T_GEL1 = en("s06a", 0.5), T_GEL_CORTE = en("s06a", 0.8); // la cuchara levanta el gel
const T_CORTA = V("s06b").s, T_CORTA_FIN = en("s06b", 0.45);           // cortar el mango en cubitos
const T_ECHA = en("s06b", 0.5), T_ECHA_FIN = en("s06b", 0.72);         // los cubitos caen al vaso
const T_LISTO = en("s06b", 0.86);

// ---------- estado del vaso (funciones puras de t) ----------
const chiaU = (t: number) => {
  let n = 0;
  for (const d of DUMPS) n += k(t, d + 0.05, d + 0.35);
  return n / DUMPS.length;
};
const lecheU = (t: number) => outC(k(t, T_LECHE + 0.2, T_LECHE_FIN));
const mielU = (t: number) => k(t, T_MIEL + 0.1, T_MIEL_FIN);
const mezclaU = (t: number) => io(k(t, T_REM + 0.2, T_REM_FIN - 0.2));
const giroU = (t: number) => (t < T_REM ? 0 : (Math.min(t, T_REM_FIN) - T_REM) * 320);
const gelU = (t: number) => k(t, T_NOCHE, T_DESTAPA);
const mangoU = (t: number) => k(t, T_ECHA + 0.15, T_ECHA_FIN + 0.2);

// semillas: en grumos (antes de remover) o repartidas (después)
const N_SEM = 120;
const SEMILLAS = (() => {
  const R = rnd(41);
  const centros = Array.from({ length: 6 }, () => { const a = R() * 6.28, d = 20 + R() * 55; return [Math.cos(a) * d, Math.sin(a) * d]; });
  return Array.from({ length: N_SEM }, (_, i) => {
    const c = centros[i % centros.length], a = R() * 6.28, d = R() * 24;
    const ae = R() * 6.28, de = Math.sqrt(R()) * VASO.r * 0.78;
    return { gx: c[0] + Math.cos(a) * d, gy: c[1] + Math.sin(a) * d, ex: Math.cos(ae) * de, ey: Math.sin(ae) * de, rot: R() * 180, col: SEMILLA[Math.floor(R() * 4)] };
  });
})();
const CUBOS = (() => {
  const R = rnd(77);
  return Array.from({ length: 14 }, (_, i) => { const a = R() * 6.28, d = Math.sqrt(R()) * 80; return { x: Math.cos(a) * d, y: Math.sin(a) * d, rot: R() * 90, s: 0.85 + R() * 0.3, i }; });
})();

// ---------- dibujos propios (SVG simple, vistos desde arriba) ----------
const Cubo: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-17} y={-17} width={34} height={34} rx={7} fill={MANGO} />
    <rect x={-12} y={-12} width={16} height={10} rx={4} fill={MANGO_LUZ} opacity={0.8} />
  </g>
);

/** vaso de cristal visto desde arriba con la chía, la leche de coco, la miel, el gel y el mango */
const VasoChia: React.FC<{ t: number }> = ({ t }) => {
  const { x, y, r } = VASO, rl = r * 0.86;
  const leche = lecheU(t), mezc = mezclaU(t), gel = gelU(t), giro = giroU(t);
  const visibles = Math.round(N_SEM * chiaU(t));
  const liq = mezcla(LECHE, GEL, gel);
  const id = "vasoChiaClip";
  return (
    <g transform={`translate(${x} ${y})`}>
      <Sombra x={0} y={0} rx={r + 8} o={0.26} />
      <circle r={r} fill="#EEF5F8" opacity={0.8} />
      <circle r={r * 0.9} fill="#DCE9EF" opacity={0.7} />
      <clipPath id={id}><circle r={rl} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {leche > 0 && <circle r={rl * (0.35 + 0.65 * leche)} fill={liq} opacity={Math.min(1, leche * 3)} />}
        {leche > 0 && <ellipse cx={-30} cy={-34} rx={rl * 0.5} ry={rl * 0.2} fill="#FFFFFF" opacity={0.25 * (1 - gel)} transform="rotate(-30 -30 -34)" />}
        <g transform={`rotate(${giro})`}>
          {SEMILLAS.map((s, i) => {
            if (i >= visibles) return null;
            const flota = leche * (1 - mezc) * Math.sin(t * 2 + i) * 2;
            const sx = lerp(s.gx * (1 + 0.2 * leche), s.ex, mezc) + flota, sy = lerp(s.gy * (1 + 0.2 * leche), s.ey, mezc);
            return (
              <g key={i}>
                {gel > 0 && <circle cx={sx} cy={sy} r={9 * gel} fill="#F3EEE3" opacity={0.75} />}
                <ellipse cx={sx} cy={sy} rx={5} ry={3.4} fill={s.col} transform={`rotate(${s.rot} ${sx} ${sy})`} />
              </g>
            );
          })}
          {/* espiral de miel en la superficie: se mezcla al remover */}
          {mielU(t) > 0 && mezc < 1 && (
            <path d="M8 4 C24 -10 4 -30 -16 -16 C-40 2 -16 36 14 28 C50 18 46 -34 6 -46 C-40 -58 -66 -10 -50 28"
              fill="none" stroke={MIEL} strokeWidth={9} strokeLinecap="round" opacity={0.9 * (1 - mezc)}
              strokeDasharray={`${mielU(t) * 420} 600`} />
          )}
        </g>
        {CUBOS.map((c) => {
          const p = pop(t, T_ECHA + 0.15 + c.i * ((T_ECHA_FIN - T_ECHA) / CUBOS.length), 0.25);
          return p > 0 ? <Cubo key={c.i} x={c.x} y={c.y - (1 - Math.min(1, p)) * 40} rot={c.rot} s={c.s * p} /> : null;
        })}
      </g>
      <ellipse cx={-r * 0.42} cy={-r * 0.46} rx={r * 0.34} ry={r * 0.1} fill="#FFFFFF" opacity={0.55} transform={`rotate(-38 ${-r * 0.42} ${-r * 0.46})`} />
      <circle r={r} fill="none" stroke="#FFFFFF" strokeWidth={9} opacity={0.95} />
      <circle r={r * 0.88} fill="none" stroke="#B9CDD6" strokeWidth={3} opacity={0.7} />
    </g>
  );
};

/** cucharita de acero: (x, y) = centro de la cabeza; `a` = hacia dónde va el mango (grados, 0 = derecha) */
const Cucharita: React.FC<{ x: number; y: number; a: number; s?: number; children?: React.ReactNode }> = ({ x, y, a, s = 1, children }) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <Sombra x={110} y={0} rx={170} ry={24} o={0.2} />
    <rect x={30} y={-9} width={300} height={18} rx={9} fill={C.acero} />
    <rect x={40} y={-5} width={270} height={5} rx={2.5} fill={C.aceroLuz} opacity={0.8} />
    <ellipse rx={50} ry={36} fill={C.acero} />
    <ellipse cx={-2} rx={40} ry={27} fill={C.aceroOscuro} opacity={0.35} />
    {children}
    <ellipse cx={-16} cy={-14} rx={16} ry={6} fill="#fff" opacity={0.5} />
  </g>
);
/** la mano que agarra la cucharita por el mango */
const ManoCuchara: React.FC<{ t: number; x: number; y: number; a: number; s?: number; lado?: "der" | "izq" }> = ({ t, x, y, a, s = 1, lado = "der" }) => {
  const r = (a * Math.PI) / 180, L = 400 * s;
  return <Mano x={x + Math.cos(r) * L} y={y + Math.sin(r) * L + Math.sin(t * 2) * 6} rot={a - 90} cierra={0.7} lado={lado} />;
};

/** semillas de chía en la cabeza de la cuchara */
const CargaChia: React.FC = () => {
  const R = rnd(5);
  return <g>{Array.from({ length: 26 }, (_, i) => { const a = R() * 6.28, d = Math.sqrt(R()) * 32; return <ellipse key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d * 0.75} rx={5} ry={3.4} fill={SEMILLA[i % 4]} transform={`rotate(${R() * 180} ${Math.cos(a) * d} ${Math.sin(a) * d * 0.75})`} />; })}</g>;
};
/** bolita de gel de chía en la cuchara */
const CargaGel: React.FC = () => {
  const R = rnd(8);
  return (
    <g>
      <ellipse rx={46} ry={34} fill={GEL} />
      <ellipse cx={-12} cy={-10} rx={18} ry={8} fill="#fff" opacity={0.45} />
      {Array.from({ length: 16 }, (_, i) => { const a = R() * 6.28, d = Math.sqrt(R()) * 34; const cx = Math.cos(a) * d, cy = Math.sin(a) * d * 0.7; return <g key={i}><circle cx={cx} cy={cy} r={8} fill="#F3EEE3" opacity={0.8} /><ellipse cx={cx} cy={cy} rx={5} ry={3.4} fill={SEMILLA[i % 3]} /></g>; })}
    </g>
  );
};

/** jarrita de leche de coco (asa a la derecha, pico a la izquierda) */
const Jarra: React.FC<{ x: number; y: number; s?: number; t: number; nivel?: number }> = ({ x, y, s = 1, t, nivel = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Sombra x={10} y={0} rx={120} ry={100} o={0.24} />
    <path d="M78 -38 C150 -40 150 40 78 38" fill="none" stroke="#F4F8FA" strokeWidth={22} strokeLinecap="round" />
    <path d="M-92 -26 L-128 0 L-92 26 Z" fill="#EEF5F8" stroke="#C9DAE2" strokeWidth={3} />
    <circle r={96} fill="#EEF5F8" opacity={0.9} />
    <circle r={80 * (0.55 + 0.45 * nivel)} fill={LECHE} />
    <ellipse cx={-14 + Math.sin(t * 2) * 3} cy={-18} rx={40} ry={13} fill="#FFFFFF" opacity={0.7} transform="rotate(-30 -14 -18)" />
    <circle r={96} fill="none" stroke="#FFFFFF" strokeWidth={7} />
  </g>
);
const jarraPos = (t: number) => anima(t, [
  { t: T_LECHE - 0.45, x: JARRA.x, y: JARRA.y, s: 0.85 },
  { t: T_LECHE, x: 730, y: 600, s: 0.95 },
  { t: T_LECHE_FIN, x: 720, y: 610, s: 0.95 },
  { t: T_LECHE_FIN + 0.4, x: JARRA.x, y: JARRA.y, s: 0.85 },
]);

/** medio mango pelado sobre la tabla, que se va cortando en cubitos (u 0..1) */
const MangoTabla: React.FC<{ t: number }> = ({ t }) => {
  const { x, y } = TABLA;
  if (t < T_CORTA - 0.2) return <Ing tipo="mango" x={x + 10} y={y} s={1.1} rot={-10} />;
  const u = k(t, T_CORTA, T_CORTA_FIN), sep = k(t, T_CORTA_FIN, T_CORTA_FIN + 0.25);
  if (t > T_ECHA) return null; // ya están en el vaso
  if (u < 1) {
    return (
      <g transform={`translate(${x + 10} ${y})`}>
        <Sombra x={0} y={0} rx={100} ry={70} o={0.2} />
        <rect x={-100} y={-66} width={200} height={132} rx={50} fill={MANGO} />
        <rect x={-80} y={-50} width={90} height={26} rx={13} fill={MANGO_LUZ} opacity={0.7} />
        {[-50, 0, 50].map((cx, i) => k(u, i / 4, (i + 1) / 4) > 0 && <rect key={`v${i}`} x={cx - 2} y={-66} width={4} height={132 * k(u, i / 4, (i + 1) / 4)} fill="#D98714" />)}
        {k(u, 0.75, 1) > 0 && [-22, 22].map((cy, i) => <rect key={`h${i}`} x={-100} y={cy - 2} width={200 * k(u, 0.75, 1)} height={4} fill="#D98714" />)}
      </g>
    );
  }
  return (
    <g transform={`translate(${x + 10} ${y})`}>
      {Array.from({ length: 12 }, (_, i) => { const cx = -75 + (i % 4) * 50, cy = -44 + Math.floor(i / 4) * 44; return <Cubo key={i} x={cx * (1 + 0.15 * sep)} y={cy * (1 + 0.2 * sep)} rot={sep * ((i * 37) % 30 - 15)} s={1.2} />; })}
    </g>
  );
};

/** dónde está el trapo (en su sitio, en la mano, encima del vaso o fuera) */
const trapoPos = (t: number) => anima(t, [
  { t: T_TAPA0, x: TRAPO0.x, y: TRAPO0.y, rot: TRAPO0.rot, s: 1 },
  { t: T_TAPA, x: VASO.x, y: VASO.y, rot: 14, s: 1.15 },
  { t: T_DESTAPA, x: VASO.x, y: VASO.y, rot: 14, s: 1.15 },
  { t: T_DESTAPA + 0.45, x: -320, y: 1300, rot: 40, s: 1.15 },
]);

// ---------- la cocina: todo vive en el mismo sitio y la cámara se mueve por ella ----------
const Cocina: React.FC<{ t: number; sinJarra?: boolean }> = ({ t, sinJarra }) => {
  const j = jarraPos(t), tp = trapoPos(t);
  return (
    <g>
      <Planta x={960} y={1560} t={t} />
      <Tabla x={TABLA.x} y={TABLA.y} w={340} h={240} rot={3} />
      {t < T_CORTA - 0.3 && <Cuchillo x={TABLA.x + 30} y={TABLA.y + 150} rot={-6} s={0.8} />}
      <MangoTabla t={t} />
      <Ing tipo="miel" x={MIELJ.x} y={MIELJ.y} s={0.75} rot={-25} />
      <Ing tipo="coco" x={950} y={790} s={0.9} rot={10} />
      <Bol x={BOLCHIA.x} y={BOLCHIA.y} r={120}>
        <circle r={110} fill="#4A4440" />
        <Trocitos r={95} n={140} color="#2A2523" tam={9} seed={3} />
        <Trocitos r={95} n={60} color="#8E8780" tam={8} seed={9} />
      </Bol>
      <VasoChia t={t} />
      {!sinJarra && <Jarra x={j.x} y={j.y} s={j.s} t={t} nivel={1 - 0.6 * lecheU(t)} />}
      <g transform={`translate(${tp.x} ${tp.y}) scale(${tp.s})`}><Trapo x={0} y={0} w={320} h={300} rot={tp.rot} color="#7FA36B" /></g>
    </g>
  );
};
const respira = (t: number) => Math.sin(t * 2) * 6;

// ---------- S02 · ingredientes ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const ings = GUION.ingredientes ?? [];
  const POS = [[290, 580, -8], [800, 600, 8], [290, 950, -12], [790, 970, -20]];
  const cam = golpeZoom(deriva({ cx: 540, cy: 850, z: 1.06 }, t, E2.s - 0.3, E2.e, 0.06), t, [E2.s]);
  return (
    <Mundo cam={cam}>
      {ings.slice(0, 4).map((g, i) => {
        const [x, y, r] = POS[i], p = pop(t, ATS[i], 0.35);
        const s = g.tipo === "miel" ? 1.05 : g.tipo === "bol" ? 1.55 : 1.75;
        return <Ing key={i} tipo={g.tipo} color={g.color} x={x} y={y + (1 - p) * 30 + Math.sin(t * 2 + i) * 3} s={s * p} rot={r} />;
      })}
      {ings.slice(0, 4).map((g, i) => {
        const [x, y] = POS[i];
        return <Etiqueta key={`e${i}`} t={t} at={ATS[i] + 0.2} x={x + (i % 2 ? -50 : 30)} y={y - 100} texto={g.nombre} dx={-90} dy={i % 2 ? -40 : -80} />;
      })}
    </Mundo>
  );
};

// ---------- S03 · tres cucharadas de chía en el vaso ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const cam = golpeZoom(camara(t, [
    { t: E3.s, cx: 400, cy: 760, z: 1.3 },
    { t: DUMPS[2], cx: 470, cy: 800, z: 1.42 },
    { t: E3.e, cx: 540, cy: 860, z: 1.6 },
  ]), t, [E3.s]);
  const claves: { t: number; x: number; y: number; a: number }[] = [{ t: E3.s - 0.1, x: BOLCHIA.x + 10, y: BOLCHIA.y, a: 62 }];
  DUMPS.forEach((d, i) => {
    claves.push({ t: d - 0.08, x: VASO.x - 10, y: VASO.y - 10, a: 45 });
    claves.push({ t: d + 0.12, x: VASO.x, y: VASO.y, a: 38 });
    if (i < DUMPS.length - 1) claves.push({ t: d + 0.45, x: BOLCHIA.x + 10, y: BOLCHIA.y, a: 62 });
  });
  claves.push({ t: E3.e, x: VASO.x + 260, y: VASO.y + 420, a: 45 });
  const c = anima(t, claves);
  const cargada = DUMPS.some((d, i) => t > (i ? DUMPS[i - 1] + 0.4 : -1) && t < d);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {DUMPS.map((d, i) => <Cae key={i} t={t} a={d} b={d + 0.2} x={VASO.x} y={VASO.y} ancho={110} color={SEMILLA[i % 2]} tam={9} n={20} seed={20 + i} />)}
      <Cucharita x={c.x} y={c.y} a={c.a}>{cargada && <CargaChia />}</Cucharita>
      <ManoCuchara t={t} x={c.x} y={c.y} a={c.a} />
    </Mundo>
  );
};

// ---------- S04 · leche de coco y una cucharadita de miel ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const cortaMiel = V("s04b").s;
  const cam = golpeZoom(camara(t, [
    { t: E4.s, cx: 620, cy: 820, z: 1.45 },
    { t: cortaMiel - 0.05, cx: 600, cy: 840, z: 1.5 },
    { t: cortaMiel + 0.05, cx: 580, cy: 860, z: 1.7 },
    { t: E4.e, cx: 560, cy: 860, z: 1.8 },
  ]), t, [E4.s, cortaMiel]);
  const j = jarraPos(t);
  const pico: [number, number] = [j.x - 128 * j.s, j.y];
  // cucharita de miel: sale del tarro, se pone sobre el vaso, el hilo cae y vuelve
  const m = anima(t, [
    { t: cortaMiel - 0.2, x: MIELJ.x - 60, y: MIELJ.y - 10, a: 40 },
    { t: T_MIEL, x: VASO.x + 20, y: VASO.y - 40, a: 42 },
    { t: T_MIEL_FIN, x: VASO.x - 20, y: VASO.y - 20, a: 46 },
    { t: E4.e + 0.2, x: VASO.x + 300, y: VASO.y + 400, a: 45 },
  ]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Chorro x1={pico[0]} y1={pico[1]} x2={VASO.x + 10} y2={VASO.y + 10} u={k(t, T_LECHE, T_LECHE_FIN + 0.1)} color={LECHE} ancho={24} />
      {t < cortaMiel + 0.2 && <Mano x={j.x + 210 * j.s} y={j.y + 150 + respira(t)} rot={-50} cierra={0.65} />}
      {t > cortaMiel - 0.2 && <>
        <Chorro x1={m.x} y1={m.y} x2={m.x - 10} y2={m.y + 30} u={k(t, T_MIEL, T_MIEL_FIN)} color={MIEL} ancho={8} />
        <Cucharita x={m.x} y={m.y} a={m.a} s={0.85}>{t < T_MIEL_FIN && <ellipse rx={38} ry={26} fill={MIEL} opacity={1 - 0.6 * mielU(t)} />}</Cucharita>
        <ManoCuchara t={t} x={m.x} y={m.y} a={m.a} s={0.85} />
      </>}
    </Mundo>
  );
};

// ---------- S05 · remover bien y a la nevera toda la noche ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const cortaTapa = V("s05b").s;
  const cam = golpeZoom(camara(t, [
    { t: E5.s, cx: 540, cy: 860, z: 1.75 },
    { t: cortaTapa - 0.1, cx: 540, cy: 860, z: 1.85 },
    { t: cortaTapa, cx: 480, cy: 900, z: 1.3 },
    { t: E5.e, cx: 520, cy: 880, z: 1.42 },
  ]), t, [E5.s, cortaTapa]);
  const noche = 0.5 * io(k(t, T_NOCHE, E5.e));
  if (t < cortaTapa) {
    const [dx, dy] = remolino(t, 55 * (1 - 0.3 * k(t, T_REM_FIN, cortaTapa)), 1.3);
    const a = 48 + dx * 0.08;
    return (
      <Mundo cam={cam}>
        <Cocina t={t} />
        <Cucharita x={VASO.x + dx} y={VASO.y + dy} a={a} />
        <ManoCuchara t={t} x={VASO.x + dx} y={VASO.y + dy} a={a} />
        <Mano x={VASO.x - 260} y={VASO.y + 330 + respira(t)} rot={35} lado="izq" cierra={0.55} />
      </Mundo>
    );
  }
  const tp = trapoPos(t);
  const sale = k(t, T_TAPA + 0.1, T_TAPA + 0.6);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Mano x={tp.x - 150 - sale * 300} y={tp.y + 200 + sale * 500 + respira(t)} rot={35} lado="izq" cierra={t < T_TAPA ? 0.6 : 0.1} />
      <rect x={-1500} y={-1500} width={4080} height={4920} fill="#1C2748" opacity={noche} />
      {noche > 0 && <g opacity={noche * 1.6}><circle cx={600} cy={380} r={60} fill="#F4EFD8" /><circle cx={628} cy={360} r={54} fill="#1C2748" opacity={0.9} /></g>}
    </Mundo>
  );
};

// ---------- S06 · por la mañana hay gel; mango en cubitos y listo ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const cortaMango = V("s06b").s;
  const cam = golpeZoom(camara(t, [
    { t: E6.s, cx: 560, cy: 820, z: 1.6 },
    { t: T_GEL1, cx: 580, cy: 760, z: 1.5 },
    { t: cortaMango - 0.05, cx: 590, cy: 780, z: 1.45 },
    { t: cortaMango + 0.05, cx: 420, cy: 1030, z: 1.45 },
    { t: T_ECHA, cx: 440, cy: 980, z: 1.4 },
    { t: T_ECHA_FIN, cx: 540, cy: 860, z: 1.65 },
    { t: E6.e, cx: 540, cy: 860, z: 1.75 },
  ]), t, [E6.s, cortaMango, T_LISTO]);
  const manana = 0.35 * (1 - k(t, E6.s, E6.s + 0.5));
  if (t < cortaMango) {
    // la cuchara entra en el vaso y levanta una cucharada de gel que se estira y se corta
    const c = anima(t, [
      { t: E6.s, x: VASO.x + 260, y: VASO.y + 380, a: 45, s: 1 },
      { t: T_GEL0, x: VASO.x + 10, y: VASO.y + 10, a: 45, s: 1 },
      { t: T_GEL0 + 0.35, x: VASO.x, y: VASO.y, a: 42, s: 1 },
      { t: T_GEL1 + 0.6, x: VASO.x + 120, y: VASO.y - 230, a: 55, s: 1.15 },
      { t: cortaMango, x: VASO.x + 140, y: VASO.y - 250, a: 55, s: 1.15 },
    ]);
    const conGel = t > T_GEL0 + 0.3;
    const estira = k(t, T_GEL0 + 0.35, T_GEL_CORTE), roto = k(t, T_GEL_CORTE, T_GEL_CORTE + 0.25);
    const tp = trapoPos(t);
    return (
      <Mundo cam={cam}>
        <Cocina t={t} />
        {t < T_DESTAPA + 0.45 && <Mano x={tp.x - 100} y={tp.y + 200} rot={40} lado="izq" cierra={0.6} />}
        {conGel && roto < 1 && estira > 0 && (
          <path d={`M${VASO.x + 5} ${VASO.y + 5} Q${lerp(VASO.x, c.x, 0.5) - 20} ${lerp(VASO.y, c.y, 0.5) + 10} ${c.x} ${c.y}`}
            fill="none" stroke={GEL} strokeWidth={lerp(40, 12, estira) * (1 - roto)} strokeLinecap="round" opacity={0.9} />
        )}
        <Cucharita x={c.x} y={c.y + Math.sin(t * 5) * 3 * k(t, T_GEL_CORTE, T_GEL_CORTE + 0.3)} a={c.a} s={c.s}>{conGel && <CargaGel />}</Cucharita>
        <ManoCuchara t={t} x={c.x} y={c.y} a={c.a} s={c.s} />
        <Destello t={t} at={T_GEL_CORTE + 0.1} x={c.x - 30} y={c.y - 40} s={0.8} />
        <rect x={-1500} y={-1500} width={4080} height={4920} fill="#FFE6A8" opacity={manana} />
      </Mundo>
    );
  }
  // cortar el mango en la tabla y echarlo al vaso
  const v = vaiven(t, 4.5);
  const corteX = lerp(-70, 70, k(t, T_CORTA, T_CORTA_FIN));
  const kn = anima(t, [
    { t: cortaMango, x: TABLA.x + 120, y: TABLA.y + 140, rot: 70 },
    { t: T_CORTA + 0.15, x: TABLA.x + 10 + corteX, y: TABLA.y - 10, rot: 92 },
    { t: T_CORTA_FIN, x: TABLA.x + 10 + 70, y: TABLA.y - 10, rot: 92 },
    { t: T_CORTA_FIN + 0.3, x: TABLA.x + 260, y: TABLA.y + 400, rot: 70 },
  ]);
  const kx = t < T_CORTA_FIN && t > T_CORTA + 0.15 ? TABLA.x + 10 + corteX : kn.x;
  const ky = kn.y + (t < T_CORTA_FIN ? v * 10 : 0);
  // la mano izquierda recoge los cubitos y los deja caer en el vaso
  const mi = anima(t, [
    { t: T_CORTA_FIN - 0.2, x: TABLA.x - 400, y: TABLA.y + 700, rot: 30 },
    { t: T_ECHA - 0.1, x: TABLA.x - 40, y: TABLA.y + 170, rot: 25 },
    { t: T_ECHA + 0.15, x: VASO.x - 90, y: VASO.y + 230, rot: 20 },
    { t: T_ECHA_FIN + 0.15, x: VASO.x - 110, y: VASO.y + 260, rot: 22 },
    { t: T_LISTO + 0.3, x: VASO.x - 380, y: VASO.y + 700, rot: 30 },
  ]);
  const lleva = t > T_ECHA - 0.1 && t < T_ECHA + 0.2;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {t < T_CORTA_FIN + 0.3 && <>
        <Cuchillo x={kx} y={ky} rot={kn.rot} s={0.9} />
        <Mano x={kx + Math.cos((kn.rot * Math.PI) / 180) * 290} y={ky + Math.sin((kn.rot * Math.PI) / 180) * 290 + respira(t)} rot={kn.rot - 90} cierra={0.75} />
      </>}
      {lleva && <g>{[0, 1, 2, 3, 4].map((i) => <Cubo key={i} x={mi.x - 20 + i * 18 - 30} y={mi.y - 160 + (i % 2) * 20} rot={i * 20} s={1.1} />)}</g>}
      <Cae t={t} a={T_ECHA + 0.1} b={T_ECHA_FIN} x={VASO.x} y={VASO.y} ancho={150} color={MANGO} tam={22} n={16} seed={61} />
      <Mano x={mi.x} y={mi.y + respira(t)} rot={mi.rot} lado="izq" cierra={lleva ? 0.75 : 0.3} />
      <Destello t={t} at={T_LISTO} x={VASO.x - 60} y={VASO.y - 60} s={1.4} />
      <Destello t={t} at={T_LISTO + 0.15} x={VASO.x + 70} y={VASO.y + 30} s={1} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...ATS.map((at) => ({ s: "pop" as Sfx, t: Math.max(E2.s - 0.25, at), v: 0.7 })),
  ...DUMPS.map((d) => ({ s: "tic" as Sfx, t: d + 0.05, v: 0.7 })),
  { s: "chorrito", t: T_LECHE + 0.1, v: 1 },
  { s: "chorrito", t: T_MIEL + 0.05, v: 0.6 },
  { s: "remover", t: T_REM, v: 1 },
  { s: "whoosh", t: T_TAPA0 + 0.1, v: 0.6 },
  { s: "whoosh", t: T_DESTAPA, v: 0.6 },
  { s: "click", t: T_GEL_CORTE, v: 0.6 },
  { s: "corte", t: T_CORTA + 0.1, v: 0.9 },
  { s: "corte", t: T_CORTA + 0.45, v: 0.8 },
  { s: "pop", t: T_ECHA + 0.2, v: 0.7 },
  { s: "ding", t: T_LISTO, v: 0.9 },
];
