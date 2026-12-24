// «Bircher muesli: avena remojada con manzana y yogur»: escenas de la receta (cocina fija, la cámara se mueve por ella).
// El gancho (s01), las escenas de BENEFICIO (s08, s09) y el cierre (s10) los pone el motor.
import React from "react";
import {
  Mundo, Cam, Sombra, camara, golpeZoom, Mano, Tabla, Cuchillo, Rallador, Planta, Trapo, Bol, Trocitos,
  Ing, Chorro, Cae, Destello, Etiqueta, C, GUION, V, esc, en, k, io, outC, lerp, pop, anima, remolino, vaiven, rnd,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- paleta propia ----------
const LECHE = "#F7F3EA";
const CREMA = "#EDE2C8";
const AVENA = "#D9C49A";
const AVENA_OSC = "#BFA272";
const MANZ_PIEL = "#C8402F";
const MANZ_CARNE = "#FFF6D6";
const MANZ_MARRON = "#9A6230";
const MIEL = "#E9A62B";
const YOGUR = "#FDFCF7";

const mezcla = (a: string, b: string, u: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b), uu = Math.min(1, Math.max(0, u));
  return "#" + A.map((x, i) => Math.round(lerp(x, B[i], uu)).toString(16).padStart(2, "0")).join("");
};
const respira = (t: number) => Math.sin(t * 2) * 6;

// ---------- posiciones fijas de la cocina ----------
const BOL = { x: 540, y: 760, r: 230 };
const RIN = BOL.r * 0.84;
const BOLAV = { x: 190, y: 400 };
const JARRA = { x: 900, y: 330 };
const YOG = { x: 905, y: 610 };
const TABLA = { x: 320, y: 1260 };
const MIELJ = { x: 840, y: 1160 };
const TRAPO0 = { x: 170, y: 1620, rot: -8 };

/** plano centrado en el bol grande, con el bol en la mitad de arriba (los subtítulos quedan debajo) */
const cb = (z: number, dx = 0, dy = 0): Cam => ({ cx: BOL.x + dx, cy: BOL.y + 200 / z + dy, z });

// ---------- tiempos (todos salen de la voz) ----------
const E2 = esc("s02"), E3 = esc("s03"), E4 = esc("s04"), E5 = esc("s05"), E6 = esc("s06"), E7 = esc("s07");
const ATS = [-0.45, -0.3, 0.2, 0.5, 0.8, 1.1].map((d) => E2.s + d);      // pop de cada ingrediente
const T_AVENA = en("s03a", 0.15);                                         // «Echa la avena…»
const T_LECHE = en("s03a", 0.72);                                         // «…con la leche»
const T_RALLA = V("s04a").s + 0.05, T_RALLA_FIN = V("s04a").e;            // «Ralla una manzana encima»
const T_MAR0 = V("s04b").s, T_MAR1 = V("s04b").e;                         // «se pondría marrón…»
const T_GOTAS = en("s05a", 0.2), T_GOTAS_FIN = en("s05a", 0.55);          // «unas gotas de limón»
const T_CLARA0 = en("s05a", 0.45), T_CLARA1 = en("s05a", 0.85);           // «…sigue clara»
const T_YOG = en("s06a", 0.38);                                           // «Mezcla con el yogur»
const T_REM = T_YOG + 0.3, T_REM_FIN = V("s06a").e + 0.15;
const T_TAPA0 = V("s06b").s - 0.05, T_TAPA = en("s06b", 0.3);             // se tapa con el trapo
const T_NOCHE = en("s06b", 0.35);                                         // «Toda la noche»
const T_DESTAPA = E7.s;                                                   // «Por la mañana»
const T_MIEL = en("s07a", 0.33), T_MIEL_FIN = en("s07a", 0.78);           // «un hilo de miel»
const T_LISTO = en("s07a", 0.84);                                         // «…y listo»

// ---------- estado del bol (funciones puras de t) ----------
const avenaU = (t: number) => k(t, T_AVENA + 0.1, T_AVENA + 0.6);
const lecheU = (t: number) => outC(k(t, T_LECHE + 0.15, E3.e + 0.15));
const rallaU = (t: number) => k(t, T_RALLA + 0.2, T_RALLA_FIN + 0.2);
const marronU = (t: number) => 0.95 * k(t, T_MAR0, T_MAR1 - 0.3) * (1 - k(t, T_CLARA0, T_CLARA1));
const limonU = (t: number) => k(t, T_GOTAS + 0.1, T_GOTAS_FIN + 0.2);
const yogurU = (t: number) => outC(k(t, T_YOG, T_YOG + 0.3));
const mezclaU = (t: number) => io(k(t, T_REM, T_REM_FIN));
const giroU = (t: number) => (t < T_REM ? 0 : (Math.min(t, T_REM_FIN) - T_REM) * 300);
const cremaU = (t: number) => k(t, T_NOCHE, T_DESTAPA);
const mielU = (t: number) => k(t, T_MIEL + 0.1, T_MIEL_FIN);

/** espiral de miel (coordenadas del bol): punto en la fracción u */
const espiral = (u: number): [number, number] => {
  const th = u * Math.PI * 4.2, r = 18 + th * 11.5;
  return [Math.cos(th) * r - 10, Math.sin(th) * r * 0.92];
};
const ESPIRAL_D = (u: number) => {
  const n = Math.max(2, Math.round(80 * u));
  return Array.from({ length: n + 1 }, (_, i) => { const [x, y] = espiral((i / n) * u); return `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" ");
};

// ---------- dibujos propios (SVG simple, vistos desde arriba) ----------
/** copos de avena: redondeados y planos, con brillo. `u` 0..1 = cuántos ya cayeron */
const Copos: React.FC<{ r: number; n: number; u?: number; color: string; tam: number; seed: number }> = ({ r, n, u = 1, color, tam, seed }) => {
  const R = rnd(seed), vis = Math.round(n * Math.min(1, Math.max(0, u)));
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = R() * Math.PI * 2, d = Math.sqrt(R()) * r, rot = R() * 180, sz = tam * (0.7 + R() * 0.6);
        if (i >= vis) return null;
        const x = Math.cos(a) * d, y = Math.sin(a) * d;
        return (
          <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(0)})`}>
            <ellipse rx={sz} ry={sz * 0.78} fill={color} />
            <ellipse cx={-sz * 0.25} cy={-sz * 0.22} rx={sz * 0.45} ry={sz * 0.22} fill="#F6EBD0" opacity={0.6} />
          </g>
        );
      })}
    </g>
  );
};
/** manzana roja; `rallada` 0..1 muestra la cara blanca que se va rallando */
const Manzana: React.FC<{ x: number; y: number; s?: number; rot?: number; rallada?: number }> = ({ x, y, s = 1, rot = 0, rallada = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <Sombra x={0} y={0} rx={76} o={0.24} />
    <circle r={74} fill={MANZ_PIEL} />
    <circle cx={10} cy={10} r={60} fill="#A82E22" opacity={0.35} />
    <ellipse cx={-26} cy={-28} rx={24} ry={14} fill="#fff" opacity={0.35} transform="rotate(-35 -26 -28)" />
    {rallada > 0 && <ellipse cx={-40 + 8 * rallada} cy={8} rx={22 + 26 * rallada} ry={30 + 26 * rallada} fill={MANZ_CARNE} />}
    <circle cx={4} cy={-4} r={9} fill="#7A3A1E" />
    <rect x={2} y={-22} width={6} height={20} rx={3} fill="#5A3A22" />
    <ellipse cx={24} cy={-26} rx={22} ry={10} fill={C.hojaLuz} transform="rotate(-25 24 -26)" />
  </g>
);

/** contenido del bol grande: avena, leche, manzana rallada, limón, yogur, crema de la noche y miel */
const EnBol: React.FC<{ t: number }> = ({ t }) => {
  const av = avenaU(t), le = lecheU(t), ra = rallaU(t), ma = marronU(t), li = limonU(t);
  const yo = yogurU(t), mz = mezclaU(t), cr = cremaU(t), mi = mielU(t), giro = giroU(t);
  const carne = mezcla(MANZ_CARNE, MANZ_MARRON, ma);
  return (
    <g>
      {le > 0 && <circle r={RIN * (0.3 + 0.7 * le)} fill={mezcla(LECHE, CREMA, mz)} opacity={Math.min(1, le * 3)} />}
      <g transform={`rotate(${giro})`}>
        {av > 0 && (
          <g transform={`scale(${lerp(0.72, 1, Math.max(le, mz))})`} opacity={1 - 0.35 * cr}>
            <Copos r={RIN * 0.92} n={120} u={av} color={AVENA} tam={14} seed={3} />
            <Copos r={RIN * 0.92} n={40} u={av} color={AVENA_OSC} tam={12} seed={7} />
          </g>
        )}
        {ra > 0 && (
          <g transform={`translate(18 -12) scale(${lerp(1, 1.5, mz)})`}>
            <Trocitos r={RIN * 0.58} n={90} u={ra} color={carne} tam={16} forma="tira" seed={11} />
            <Trocitos r={RIN * 0.55} n={18} u={ra} color={MANZ_PIEL} tam={11} forma="tira" seed={12} />
          </g>
        )}
        {li > 0 && <g opacity={1 - mz}><Trocitos r={RIN * 0.45} n={16} u={li} color="#FFF3A6" tam={14} seed={15} /></g>}
        {yo > 0 && (
          <g transform={`translate(-30 20) scale(${lerp(1, 2.2, mz)})`} opacity={1 - mz}>
            <circle r={92 * yo} fill={YOGUR} />
            <path d="M-40 -12 C-14 -40 22 -30 40 -4" stroke="#EEEBE0" strokeWidth={7} fill="none" opacity={yo} />
          </g>
        )}
      </g>
      {/* todo mezclado: la crema cubre y, tras la noche, se vuelve espesa */}
      {mz > 0 && <circle r={RIN} fill={CREMA} opacity={0.5 * mz + 0.3 * cr} />}
      {cr > 0 && (
        <g transform={`rotate(${giro})`} opacity={cr}>
          <Copos r={RIN * 0.85} n={34} color="#E2D0A6" tam={13} seed={31} />
          <Trocitos r={RIN * 0.7} n={14} color={MANZ_PIEL} tam={10} forma="tira" seed={33} />
        </g>
      )}
      {mi > 0 && (
        <g>
          <path d={ESPIRAL_D(mi)} fill="none" stroke="#C9861A" strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" opacity={0.5} />
          <path d={ESPIRAL_D(mi)} fill="none" stroke={MIEL} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {le > 0 && <ellipse cx={-50} cy={-70} rx={RIN * 0.45} ry={RIN * 0.14} fill="#fff" opacity={0.18} transform="rotate(-32 -50 -70)" />}
    </g>
  );
};

/** bol pequeño de avena (lo que queda: u 0..1) */
const AvenaChica: React.FC<{ u: number }> = ({ u }) => (
  <g>
    {u > 0 && <Copos r={78} n={70} u={u} color={AVENA} tam={12} seed={41} />}
    {u > 0 && <Copos r={78} n={25} u={u} color={AVENA_OSC} tam={11} seed={43} />}
  </g>
);

/** jarrita de leche (asa a la derecha, pico a la izquierda) */
const Jarra: React.FC<{ x: number; y: number; s?: number; t: number; nivel?: number }> = ({ x, y, s = 1, t, nivel = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Sombra x={10} y={0} rx={120} ry={100} o={0.24} />
    <path d="M78 -38 C150 -40 150 40 78 38" fill="none" stroke="#F4F8FA" strokeWidth={22} strokeLinecap="round" />
    <path d="M-92 -26 L-128 0 L-92 26 Z" fill="#EEF5F8" stroke="#C9DAE2" strokeWidth={3} />
    <circle r={96} fill="#EEF5F8" opacity={0.9} />
    <circle r={80 * (0.5 + 0.5 * nivel)} fill={LECHE} />
    <ellipse cx={-14 + Math.sin(t * 2) * 3} cy={-18} rx={40} ry={13} fill="#FFFFFF" opacity={0.7} transform="rotate(-30 -14 -18)" />
    <circle r={96} fill="none" stroke="#FFFFFF" strokeWidth={7} />
  </g>
);
const jarraPos = (t: number) => anima(t, [
  { t: T_LECHE - 0.45, x: JARRA.x, y: JARRA.y, s: 0.85 },
  { t: T_LECHE, x: 770, y: 520, s: 0.95 },
  { t: E3.e, x: 760, y: 530, s: 0.95 },
  { t: E3.e + 0.5, x: JARRA.x, y: JARRA.y, s: 0.85 },
]);

/** cuchara de acero: (x, y) = centro de la cabeza; `a` = hacia dónde va el mango (grados, 0 = derecha) */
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
const ManoCuchara: React.FC<{ t: number; x: number; y: number; a: number; s?: number }> = ({ t, x, y, a, s = 1 }) => {
  const r = (a * Math.PI) / 180, L = 400 * s;
  return <Mano x={x + Math.cos(r) * L} y={y + Math.sin(r) * L + respira(t)} rot={a - 90} cierra={0.7} />;
};

/** temporizador de cocina: la aguja corre (pasan los minutos) */
const Reloj: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const p = pop(t, at, 0.35);
  if (p <= 0) return null;
  const a = (t - at) * 520;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <Sombra x={0} y={0} rx={66} o={0.25} />
      <circle r={66} fill="#F6F3EC" />
      <circle r={56} fill="#FFFFFF" />
      <path d={`M0 0 L0 -50 A50 50 0 ${a % 360 > 180 ? 1 : 0} 1 ${Math.sin((a * Math.PI) / 180) * 50} ${-Math.cos((a * Math.PI) / 180) * 50} Z`} fill={MANZ_MARRON} opacity={0.35} />
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={-2.5} y={-52} width={5} height={10} rx={2} fill="#B9B3A6" transform={`rotate(${i * 30})`} />)}
      <rect x={-4} y={-44} width={8} height={48} rx={4} fill={C.tinta} transform={`rotate(${a})`} />
      <circle r={8} fill={C.tinta} />
      <rect x={-12} y={-82} width={24} height={16} rx={5} fill="#D9D3C6" />
    </g>
  );
};

/** dónde está el trapo (en su sitio, encima del bol o fuera) */
const trapoPos = (t: number) => anima(t, [
  { t: T_TAPA0, x: TRAPO0.x, y: TRAPO0.y, rot: TRAPO0.rot, s: 0.85 },
  { t: T_TAPA, x: BOL.x, y: BOL.y, rot: 10, s: 1.75 },
  { t: T_DESTAPA, x: BOL.x, y: BOL.y, rot: 10, s: 1.75 },
  { t: T_DESTAPA + 0.45, x: -420, y: 1450, rot: 40, s: 1.75 },
]);

// ---------- la cocina: todo vive en el mismo sitio y la cámara se mueve por ella ----------
const Cocina: React.FC<{ t: number; sinBolAvena?: boolean }> = ({ t, sinBolAvena }) => {
  const j = jarraPos(t), tp = trapoPos(t);
  const sacaYog = t > E6.s + 0.35;
  return (
    <g>
      <Planta x={960} y={1660} t={t} />
      <Tabla x={TABLA.x} y={TABLA.y} w={400} h={250} rot={3} />
      <Cuchillo x={TABLA.x + 20} y={TABLA.y + 160} rot={-6} s={0.8} />
      {t < E4.s && <Manzana x={TABLA.x - 70} y={TABLA.y - 10} rot={-10} />}
      {t < E5.s && <Ing tipo="limonMitad" x={TABLA.x + 100} y={TABLA.y - 5} s={0.95} />}
      <Ing tipo="limonMitad" x={TABLA.x + 120} y={TABLA.y + 70} s={0.7} rot={40} />
      <Ing tipo="miel" x={MIELJ.x} y={MIELJ.y} s={0.8} rot={-20} />
      <Bol x={YOG.x} y={YOG.y} r={112}>
        <circle r={86} fill={YOGUR} />
        {sacaYog ? <ellipse cx={-6} cy={4} rx={34} ry={26} fill="#E8E5DA" /> : <path d="M-34 -10 C-12 -32 18 -24 32 0" stroke="#EEEBE0" strokeWidth={6} fill="none" />}
      </Bol>
      <Bol x={BOL.x} y={BOL.y} r={BOL.r}><EnBol t={t} /></Bol>
      {!sinBolAvena && <Bol x={BOLAV.x} y={BOLAV.y} r={105}><AvenaChica u={t < T_AVENA ? 1 : 0} /></Bol>}
      <Jarra x={j.x} y={j.y} s={j.s} t={t} nivel={1 - 0.6 * lecheU(t)} />
      <g transform={`translate(${tp.x} ${tp.y}) scale(${tp.s})`}><Trapo x={0} y={0} w={300} h={280} rot={tp.rot} color="#7FA36B" /></g>
    </g>
  );
};

// ---------- S02 · ingredientes ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const ings = GUION.ingredientes ?? [];
  const POS = [[300, 430, -8], [780, 445, 8], [300, 700, -6], [780, 710, 0], [300, 965, 10], [780, 975, -14]];
  const cam = golpeZoom(camara(t, [{ t: E2.s - 0.3, cx: 540, cy: 960, z: 1.0 }, { t: E2.e, cx: 540, cy: 900, z: 1.05 }]), t, [E2.s]);
  return (
    <Mundo cam={cam}>
      {ings.slice(0, 6).map((g, i) => {
        const [x, y, r] = POS[i], p = pop(t, ATS[i], 0.35);
        const yy = y + (1 - p) * 30 + Math.sin(t * 2 + i) * 3;
        if (g.nombre === "manzana") return <Manzana key={i} x={x} y={yy} s={1.45 * p} rot={r} />;
        const s = g.tipo === "miel" ? 1.0 : g.tipo === "limon" ? 1.35 : 1.4;
        return <Ing key={i} tipo={g.tipo} color={g.color} x={x} y={yy} s={s * p} rot={r} />;
      })}
      {ings.slice(0, 6).map((g, i) => {
        const [x, y] = POS[i];
        return <Etiqueta key={`e${i}`} t={t} at={ATS[i] + 0.2} x={x + (i % 2 ? 40 : -40)} y={y - 95} texto={g.nombre} dx={i % 2 ? 20 : -90} dy={-60} />;
      })}
    </Mundo>
  );
};

// ---------- S03 · avena en el bol grande y la leche encima ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const cam = golpeZoom(camara(t, [
    { t: E3.s, ...cb(1.3, -40) },
    { t: T_LECHE - 0.3, ...cb(1.38, 0) },
    { t: E3.e, ...cb(1.5, 30) },
  ]), t, [E3.s, T_LECHE - 0.3]);
  // la mano izquierda trae el bol de avena, lo vuelca y lo devuelve
  const b = anima(t, [
    { t: E3.s, x: 300, y: 560, s: 1 },
    { t: T_AVENA, x: 440, y: 660, s: 1.06 },
    { t: T_AVENA + 0.6, x: 450, y: 670, s: 1.06 },
    { t: T_AVENA + 1.1, x: BOLAV.x, y: BOLAV.y, s: 1 },
  ]);
  const queda = 1 - k(t, T_AVENA, T_AVENA + 0.55);
  const vuelca = Math.sin(Math.PI * k(t, T_AVENA - 0.1, T_AVENA + 0.7));
  const j = jarraPos(t);
  const pico: [number, number] = [j.x - 128 * j.s, j.y];
  const enMano = t < T_AVENA + 1.1;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} sinBolAvena={enMano} />
      <Cae t={t} a={T_AVENA} b={T_AVENA + 0.5} x={BOL.x - 20} y={BOL.y + 10} ancho={190} color={AVENA} tam={15} n={36} seed={51} />
      <Chorro x1={pico[0]} y1={pico[1]} x2={BOL.x + 20} y2={BOL.y - 10} u={k(t, T_LECHE, E3.e + 0.15)} color={LECHE} ancho={26} />
      {enMano && <>
        <Mano x={b.x - 110 - vuelca * 20} y={b.y + 150 + respira(t)} rot={35} lado="izq" cierra={0.6} />
        <g transform={`translate(${b.x} ${b.y}) rotate(${-vuelca * 18}) translate(${-b.x} ${-b.y})`}>
          <Bol x={b.x} y={b.y} r={105} s={b.s}><g transform={`translate(${vuelca * 25} ${-vuelca * 20})`}><AvenaChica u={queda} /></g></Bol>
        </g>
      </>}
      {t > T_LECHE - 0.6 && <Mano x={j.x + 210 * j.s} y={j.y + 150 + respira(t)} rot={-50} cierra={0.65} />}
    </Mundo>
  );
};

// ---------- S04 · rallar la manzana como lluvia… que se pondría marrón ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const corte = T_MAR0 - 0.05;
  const cam = golpeZoom(camara(t, [
    { t: E4.s, ...cb(1.62, 10) },
    { t: corte - 0.05, ...cb(1.72, 10) },
    { t: corte, ...cb(1.95, 40, -20) },
    { t: E4.e, ...cb(2.08, 40, -20) },
  ]), t, [E4.s, corte]);
  const izq = <Mano x={BOL.x - 280} y={BOL.y + 260 + respira(t)} rot={42} lado="izq" cierra={0.55} />;
  if (t < corte) {
    const v = vaiven(t, 3) * 40 * k(t, T_RALLA - 0.1, T_RALLA + 0.1);
    const ax = BOL.x + 30 + v, ay = BOL.y - 80 - v * 0.55;
    return (
      <Mundo cam={cam}>
        <Cocina t={t} />
        <Rallador x={BOL.x + 20} y={BOL.y - 60} rot={-30} />
        <Cae t={t} a={T_RALLA} b={T_RALLA_FIN} x={BOL.x} y={BOL.y + 10} ancho={210} color={MANZ_CARNE} forma="tira" tam={13} n={70} seed={61} />
        <Cae t={t} a={T_RALLA} b={T_RALLA_FIN} x={BOL.x} y={BOL.y + 10} ancho={190} color={MANZ_PIEL} forma="tira" tam={11} n={16} seed={62} />
        {izq}
        <Mano x={ax + 130} y={ay + 135 + respira(t) * 0.3} rot={-35} cierra={0.6} />
        <Manzana x={ax} y={ay} s={1.05 - 0.2 * k(t, T_RALLA, T_RALLA_FIN)} rot={-30} rallada={k(t, T_RALLA, T_RALLA + 0.6)} />
      </Mundo>
    );
  }
  // la manzana rallada empieza a oscurecerse mientras corre el reloj
  const sale = io(k(t, corte, corte + 0.4));
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {sale < 1 && <g transform={`translate(${sale * 500} ${sale * 600})`}>
        <Mano x={BOL.x + 160} y={BOL.y + 55} rot={-35} cierra={0.6} />
        <Manzana x={BOL.x + 30} y={BOL.y - 80} s={0.85} rot={-30} rallada={1} />
      </g>}
      {izq}
      <Reloj t={t} at={T_MAR0 + 0.1} x={BOL.x + 205} y={BOL.y - 170} />
    </Mundo>
  );
};

// ---------- S05 · unas gotas de limón: la manzana sigue clara ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const cam = golpeZoom(camara(t, [
    { t: E5.s, ...cb(1.72, 0) },
    { t: T_CLARA0, ...cb(1.8, 0) },
    { t: E5.e, ...cb(1.9, -10) },
  ]), t, [E5.s, T_CLARA1]);
  const l = anima(t, [
    { t: E5.s, x: BOL.x + 180, y: BOL.y + 420 },
    { t: T_GOTAS - 0.1, x: BOL.x - 10, y: BOL.y - 70 },
    { t: T_GOTAS_FIN + 0.3, x: BOL.x - 10, y: BOL.y - 70 },
    { t: E5.e + 0.3, x: BOL.x + 300, y: BOL.y + 600 },
  ]);
  const apr = k(t, T_GOTAS, T_GOTAS_FIN);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_GOTAS} b={T_GOTAS_FIN} x={BOL.x - 10} y={BOL.y - 20} ancho={110} color="#FFF3A6" tam={14} n={16} seed={71} />
      <Ing tipo="limonMitad" x={l.x} y={l.y} s={1.3 - 0.15 * apr} rot={20} />
      <Mano x={l.x + 185} y={l.y + 95 + respira(t)} rot={-62} s={0.9} cierra={0.45 + 0.4 * apr} />
      <Mano x={BOL.x - 300} y={BOL.y + 280 + respira(t)} rot={40} lado="izq" cierra={0.5} />
      <Destello t={t} at={T_CLARA1} x={BOL.x + 60} y={BOL.y - 30} s={1.1} />
      <Destello t={t} at={T_CLARA1 + 0.12} x={BOL.x - 40} y={BOL.y + 50} s={0.8} />
    </Mundo>
  );
};

// ---------- S06 · el yogur, remover, tapar y a la nevera toda la noche ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_TAPA0) {
    const cam = golpeZoom(camara(t, [
      { t: E6.s, ...cb(1.4, 120) },
      { t: T_YOG - 0.2, ...cb(1.5, 60) },
      { t: T_REM, ...cb(1.75, 0) },
      { t: T_TAPA0, ...cb(1.82, 0) },
    ]), t, [E6.s, T_REM]);
    let c = anima(t, [
      { t: E6.s, x: YOG.x + 40, y: YOG.y + 200, a: 50 },
      { t: E6.s + 0.3, x: YOG.x - 5, y: YOG.y + 5, a: 45 },
      { t: E6.s + 0.45, x: YOG.x - 10, y: YOG.y, a: 45 },
      { t: T_YOG - 0.05, x: BOL.x + 10, y: BOL.y - 10, a: 48 },
      { t: T_REM, x: BOL.x + 60, y: BOL.y, a: 48 },
    ]);
    if (t > T_REM) {
      const [dx, dy] = remolino(t - T_REM, 70, 1.4);
      c = { t, x: BOL.x - 10 + dx, y: BOL.y + dy, a: 48 + dx * 0.06 };
    }
    const lleva = t > E6.s + 0.35 && t < T_YOG;
    return (
      <Mundo cam={cam}>
        <Cocina t={t} />
        <Cucharita x={c.x} y={c.y} a={c.a} s={1.1}>{lleva && <><ellipse rx={42} ry={30} fill={YOGUR} /><ellipse cx={-8} cy={-6} rx={18} ry={8} fill="#fff" /></>}</Cucharita>
        <ManoCuchara t={t} x={c.x} y={c.y} a={c.a} s={1.1} />
        <Mano x={BOL.x - 290} y={BOL.y + 270 + respira(t)} rot={40} lado="izq" cierra={0.55} />
      </Mundo>
    );
  }
  const cam = golpeZoom(camara(t, [
    { t: T_TAPA0, ...cb(1.22, -30) },
    { t: E6.e, ...cb(1.34, 0) },
  ]), t, [T_TAPA0]);
  const tp = trapoPos(t);
  const sale = k(t, T_TAPA + 0.1, T_TAPA + 0.6);
  const noche = 0.68 * io(k(t, T_NOCHE, T_NOCHE + 0.8));
  const R = rnd(91);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Mano x={tp.x - 150 - sale * 300} y={tp.y + 220 + sale * 500 + respira(t)} rot={35} lado="izq" cierra={t < T_TAPA ? 0.6 : 0.1} />
      <rect x={-1500} y={-1500} width={4080} height={4920} fill="#1C2748" opacity={noche} />
      {noche > 0 && (
        <g opacity={Math.min(1, noche * 1.8)}>
          <path d="M540 370 A70 70 0 1 0 540 510 A52 70 0 1 1 540 370 Z" fill="#F4EFD8" />
          {Array.from({ length: 9 }, (_, i) => {
            const x = 260 + R() * 560, y = 380 + R() * 220, f = 0.5 + 0.5 * Math.sin(t * 4 + i * 1.7);
            return <circle key={i} cx={x} cy={y} r={4 + 3 * f} fill="#F4EFD8" opacity={0.5 + 0.5 * f} />;
          })}
        </g>
      )}
    </Mundo>
  );
};

// ---------- S07 · por la mañana está cremosa; un hilo de miel y listo ----------
const S07: React.FC<{ t: number }> = ({ t }) => {
  const cam = golpeZoom(camara(t, [
    { t: E7.s, ...cb(1.45, 0) },
    { t: T_MIEL, ...cb(1.68, 0) },
    { t: E7.e, ...cb(1.85, 0) },
  ]), t, [E7.s, T_LISTO]);
  const manana = 0.35 * (1 - k(t, E7.s, E7.s + 0.5));
  const tp = trapoPos(t);
  // la cuchara de miel sigue la espiral que va dibujando
  const [sx, sy] = espiral(mielU(t));
  const c = t < T_MIEL + 0.1
    ? anima(t, [{ t: E7.s + 0.05, x: MIELJ.x - 120, y: MIELJ.y - 40, a: 40 }, { t: T_MIEL + 0.1, x: BOL.x + espiral(0)[0] + 20, y: BOL.y + espiral(0)[1] - 55, a: 42 }])
    : anima(t, [{ t: T_MIEL_FIN, x: BOL.x + sx + 20, y: BOL.y + sy - 55, a: 42 }, { t: E7.e + 0.3, x: BOL.x + 320, y: BOL.y + 420, a: 45 }]);
  const enEspiral = t >= T_MIEL + 0.1 && t <= T_MIEL_FIN;
  const cx = enEspiral ? BOL.x + sx + 20 : c.x, cy = enEspiral ? BOL.y + sy - 55 : c.y;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {t < T_DESTAPA + 0.5 && <Mano x={tp.x - 150} y={tp.y + 220 + respira(t)} rot={35} lado="izq" cierra={0.6} />}
      {enEspiral && <line x1={cx - 20} y1={cy + 10} x2={BOL.x + sx} y2={BOL.y + sy} stroke={MIEL} strokeWidth={8} strokeLinecap="round" />}
      <Cucharita x={cx} y={cy} a={c.a} s={0.9}>{t < T_MIEL_FIN && <ellipse rx={40} ry={28} fill={MIEL} opacity={1 - 0.5 * mielU(t)} />}</Cucharita>
      <ManoCuchara t={t} x={cx} y={cy} a={c.a} s={0.9} />
      <Destello t={t} at={T_LISTO} x={BOL.x - 70} y={BOL.y - 70} s={1.4} />
      <Destello t={t} at={T_LISTO + 0.15} x={BOL.x + 80} y={BOL.y + 40} s={1} />
      <rect x={-1500} y={-1500} width={4080} height={4920} fill="#FFE6A8" opacity={manana} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...ATS.map((at) => ({ s: "pop" as Sfx, t: Math.max(E2.s - 0.25, at), v: 0.7 })),
  { s: "whoosh", t: E3.s + 0.05, v: 0.5 },
  { s: "tic", t: T_AVENA + 0.1, v: 0.6 },
  { s: "chorrito", t: T_LECHE + 0.05, v: 1 },
  { s: "rallar", t: T_RALLA, v: 1 },
  { s: "tic", t: T_MAR0 + 0.15, v: 0.8 },
  { s: "tic", t: T_MAR0 + 0.75, v: 0.8 },
  { s: "tic", t: T_MAR0 + 1.35, v: 0.8 },
  { s: "chorrito", t: T_GOTAS + 0.05, v: 0.6 },
  { s: "pop", t: T_YOG, v: 0.7 },
  { s: "remover", t: T_REM, v: 1 },
  { s: "whoosh", t: T_TAPA0 + 0.1, v: 0.6 },
  { s: "whoosh", t: T_DESTAPA, v: 0.6 },
  { s: "chorrito", t: T_MIEL + 0.1, v: 0.6 },
  { s: "ding", t: T_LISTO, v: 0.9 },
];
