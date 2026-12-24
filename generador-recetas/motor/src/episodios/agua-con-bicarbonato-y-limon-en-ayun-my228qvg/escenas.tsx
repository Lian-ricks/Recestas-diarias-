// «Agua con bicarbonato y limón en ayunas»: escenas de la receta (cocina fija, la cámara se mueve por ella).
// El gancho (s01), las escenas de BENEFICIO (s06, s07) y el cierre (s08) los pone el motor.
import React from "react";
import {
  Mundo, Cam, Sombra, camara, golpeZoom, deriva, Mano, Tabla, Cuchillo, Planta, Trapo, Burbujas,
  Ing, Cae, Destello, Etiqueta, C, GUION, V, esc, en, k, outC, lerp, pop, anima, rnd,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- paleta propia ----------
const AGUA = "#CFE3EC";
const TURBIO = "#E9ECE6";
const AMARILLO = "#F2F0D2";

/** mezcla dos colores hex (u de 0 a 1) */
const mezcla = (a: string, b: string, u: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b), uu = Math.min(1, Math.max(0, u));
  return "#" + A.map((x, i) => Math.round(lerp(x, B[i], uu)).toString(16).padStart(2, "0")).join("");
};

// ---------- posiciones fijas de la cocina ----------
const JARRA = { x: 290, y: 600 };
const BICA = { x: 790, y: 600 };
const LIMON = { x: 290, y: 960 };
const VASO = { x: 790, y: 960 };
const FILA: [number, number][] = [[250, 1650], [540, 1650], [830, 1650]];

// ---------- tiempos (todos salen de la voz) ----------
const E2 = esc("s02"), E3 = esc("s03"), E4 = esc("s04"), E5 = esc("s05");
const ATS = [-0.3, -0.16, 0.18];                  // pop de cada ingrediente (respecto a s02)
const T_VASO = E2.s - 0.3;                        // el vaso vacío ya está en el primer fotograma
const T_LLENA = en("s02a", 0.55), T_LLENA_FIN = E2.e - 0.02; // «medio vaso de agua»
const T_ECHA = en("s03a", 0.3);                   // «bicarbonato»: vuelca la cucharita
const T_EXP = V("s04a").s + 0.3;                  // empieza a exprimir
const T_EXP_FIN = en("s04a", 0.85);               // «limón»
const T_DIAS = [E5.s + 0.05, en("s05a", 0.33), en("s05a", 0.66)]; // «durante» «tres» «días»
const T_LISTO = en("s05a", 0.95);

// ---------- estado del vaso (función pura de t) ----------
const nivelVaso = (t: number) => 0.55 * outC(k(t, T_LLENA, T_LLENA_FIN));
const turbioVaso = (t: number) => k(t, T_ECHA + 0.1, T_ECHA + 1.0);
const amarilloVaso = (t: number) => k(t, T_EXP + 0.1, T_EXP_FIN + 0.3);
const espumaVaso = (t: number) => k(t, T_EXP + 0.2, T_EXP_FIN) * (1 - 0.5 * k(t, E5.s, E5.e + 1));
const burbujasVaso = (t: number) => Math.max(0.5 * k(t, T_ECHA + 0.15, T_ECHA + 0.5), 1.1 * k(t, T_EXP + 0.1, T_EXP + 0.5));

// ---------- dibujos propios (SVG simple, vistos desde arriba) ----------
/** vaso de cristal visto desde arriba con el agua, la nube de bicarbonato, el tinte de limón y la espuma */
const VasoAgua: React.FC<{
  t: number; x: number; y: number; r?: number; s?: number;
  nivel?: number; turbio?: number; amarillo?: number; espuma?: number; burbujas?: number; nube?: number; rodaja?: boolean; seed?: number;
}> = ({ t, x, y, r = 140, s = 1, nivel = 0, turbio = 0, amarillo = 0, espuma = 0, burbujas = 0, nube = 0, rodaja, seed = 3 }) => {
  const R = rnd(seed);
  const liq = mezcla(mezcla(AGUA, TURBIO, turbio), AMARILLO, amarillo);
  const rl = r * 0.86;
  const id = `vasoClip${seed}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={0} y={0} rx={r + 8} o={0.24} />
      <circle r={r} fill="#EEF5F8" opacity={0.75} />
      <circle r={r * 0.9} fill="#DCE9EF" opacity={0.6} />
      <clipPath id={id}><circle r={rl} /></clipPath>
      <g clipPath={`url(#${id})`}>
        {nivel > 0 && (
          <g opacity={Math.min(1, nivel * 2.2)}>
            <circle r={rl * (0.55 + 0.45 * Math.min(1, nivel / 0.55))} fill={liq} />
            <circle r={rl * 0.6} cx={-10} cy={-12} fill="#FFFFFF" opacity={0.18 + 0.2 * turbio} />
          </g>
        )}
        {/* nube blanca de bicarbonato que se abre en el agua */}
        {nube > 0 && nube < 1 && Array.from({ length: 7 }, (_, i) => {
          const a = (i / 7) * 6.28 + 0.4, d = 22 + nube * 50;
          return <circle key={i} cx={Math.cos(a) * d * 0.6} cy={Math.sin(a) * d * 0.6} r={20 + nube * 46} fill="#FFFFFF" opacity={0.55 * (1 - nube)} filter="url(#sbs)" />;
        })}
        {burbujas > 0 && <Burbujas t={t} r={rl * 0.9} fuerza={burbujas} seed={seed + 4} />}
        {/* espuma: corona de burbujitas junto al borde y manchas en la superficie */}
        {espuma > 0 && Array.from({ length: 34 }, (_, i) => {
          const a = R() * 6.28, borde = i < 22, d = borde ? rl * (0.86 + R() * 0.1) : Math.sqrt(R()) * rl * 0.6, rr = (borde ? 7 : 6) + R() * 8;
          const w = Math.sin(t * 3 + i) * 1.5;
          return i < Math.round(34 * espuma) ? <circle key={i} cx={Math.cos(a) * d + w} cy={Math.sin(a) * d} r={rr} fill="#FFFFFF" opacity={0.75} /> : null;
        })}
        {rodaja && (
          <g transform={`translate(${rl * 0.35} ${-rl * 0.32}) rotate(${t * 6})`}>
            <circle r={40} fill={C.limonOscuro} /><circle r={35} fill="#FFF6C4" /><circle r={31} fill={C.limonLuz} />
            {Array.from({ length: 8 }, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos((i / 8) * 6.28) * 31} y2={Math.sin((i / 8) * 6.28) * 31} stroke="#FFF6C4" strokeWidth={4} />)}
          </g>
        )}
      </g>
      <ellipse cx={-r * 0.42} cy={-r * 0.46} rx={r * 0.34} ry={r * 0.1} fill="#FFFFFF" opacity={0.55} transform={`rotate(-38 ${-r * 0.42} ${-r * 0.46})`} />
      <circle r={r} fill="none" stroke="#FFFFFF" strokeWidth={9} opacity={0.95} />
      <circle r={r * 0.88} fill="none" stroke="#B9CDD6" strokeWidth={3} opacity={0.7} />
    </g>
  );
};

/** jarrita de cristal con agua, vista desde arriba (asa a la derecha, pico a la izquierda) */
const Jarra: React.FC<{ x: number; y: number; s?: number; t: number; nivel?: number }> = ({ x, y, s = 1, t, nivel = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Sombra x={10} y={0} rx={120} ry={100} o={0.24} />
    <path d="M78 -38 C150 -40 150 40 78 38" fill="none" stroke="#F4F8FA" strokeWidth={22} strokeLinecap="round" />
    <path d="M78 -38 C150 -40 150 40 78 38" fill="none" stroke="#C9DAE2" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
    <path d="M-92 -26 L-128 0 L-92 26 Z" fill="#EEF5F8" stroke="#C9DAE2" strokeWidth={3} />
    <circle r={96} fill="#EEF5F8" opacity={0.85} />
    <circle r={80 * (0.7 + 0.3 * nivel)} fill={AGUA} />
    <ellipse cx={-14 + Math.sin(t * 2) * 3} cy={-18} rx={42} ry={14} fill="#FFFFFF" opacity={0.45} transform="rotate(-30 -14 -18)" />
    <circle r={96} fill="none" stroke="#FFFFFF" strokeWidth={7} />
  </g>
);

/** medio limón visto por la piel (el corte va hacia abajo, sobre el vaso) */
const LimonDomo: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse cx={0} cy={-6} rx={72} ry={56} fill="#FFF6C4" />
    <ellipse cx={0} cy={-6} rx={64} ry={48} fill={C.limonLuz} />
    {Array.from({ length: 8 }, (_, i) => <line key={i} x1={0} y1={-6} x2={Math.cos((i / 8) * 6.28) * 60} y2={-6 + Math.sin((i / 8) * 6.28) * 44} stroke="#FFF6C4" strokeWidth={5} />)}
    <path d="M-74 -2 C-74 62 74 62 74 -2 C74 38 -74 38 -74 -2 Z" fill={C.limon} stroke={C.limonOscuro} strokeWidth={4} />
    <ellipse cx={0} cy={56} rx={12} ry={8} fill={C.limonOscuro} />
  </g>
);

/** cucharita de acero: (x, y) = centro de la cabeza; `rot` = hacia dónde va el mango (0 = a la derecha). */
const Cucharita: React.FC<{ x: number; y: number; rot: number; carga?: number; vuelca?: number }> = ({ x, y, rot, carga = 0, vuelca = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(1.3)`}>
    <Sombra x={90} y={0} rx={150} ry={20} o={0.18} dx={10} dy={16} />
    <rect x={20} y={-9} width={250} height={18} rx={9} fill={C.acero} />
    <rect x={28} y={-6} width={230} height={5} rx={2.5} fill={C.aceroLuz} />
    <g transform={`scale(1 ${1 - 0.45 * vuelca})`}>
      <ellipse cx={0} cy={0} rx={44} ry={32} fill={C.acero} />
      <ellipse cx={-2} cy={-2} rx={34} ry={23} fill={C.aceroOscuro} opacity={0.45} />
      {carga > 0 && (
        <g transform={`scale(${0.35 + 0.65 * carga})`}>
          <ellipse rx={32} ry={22} fill="#FBFBF6" />
          <ellipse cx={-6} cy={-5} rx={16} ry={9} fill="#FFFFFF" />
          <circle cx={10} cy={6} r={3} fill="#DADDE2" /><circle cx={-12} cy={8} r={2.5} fill="#DADDE2" />
        </g>
      )}
    </g>
  </g>
);

// ---------- la cocina ----------
const Cocina: React.FC<{ t: number }> = ({ t }) => {
  const ings = GUION.ingredientes ?? [];
  const p = (i: number) => pop(t, E2.s + ATS[i], 0.35);
  const pv = pop(t, T_VASO, 0.35);
  const bic = ings[1], lim = ings[2];
  return (
    <g>
      <Trapo x={120} y={1330} rot={-8} w={280} h={200} />
      <Planta x={1010} y={1330} t={t} />
      <Tabla x={LIMON.x} y={LIMON.y} rot={-5} w={330} h={220} />
      <Cuchillo x={LIMON.x + 30} y={LIMON.y + 75} rot={-6} s={0.75} />
      {p(0) > 0 && <Jarra x={JARRA.x} y={JARRA.y + (1 - p(0)) * 30} s={p(0)} t={t} nivel={1 - 0.4 * k(t, T_LLENA, T_LLENA_FIN)} />}
      {p(1) > 0 && <Ing tipo={bic?.tipo ?? "bol"} color={bic?.color ?? "#F7F7F2"} x={BICA.x} y={BICA.y + (1 - p(1)) * 30} s={1.5 * p(1)} />}
      {p(2) > 0 && (t < E4.s
        ? <Ing tipo={lim?.tipo ?? "limon"} x={LIMON.x} y={LIMON.y + (1 - p(2)) * 30} s={1.35 * p(2)} rot={-12} />
        : <Ing tipo="limonMitad" x={LIMON.x - 20} y={LIMON.y - 10} s={1.1} />)}
      {pv > 0 && (
        <VasoAgua t={t} x={VASO.x} y={VASO.y + (1 - pv) * 30} s={pv} nivel={nivelVaso(t)} turbio={turbioVaso(t)}
          amarillo={amarilloVaso(t)} espuma={espumaVaso(t)} burbujas={burbujasVaso(t)} nube={k(t, T_ECHA, T_ECHA + 0.9)} />
      )}
      {/* «durante tres días»: un vaso por día */}
      {FILA.map(([x, y], i) => {
        const q = pop(t, T_DIAS[i], 0.35);
        return q > 0 ? <VasoAgua key={i} t={t} x={x} y={y + (1 - q) * 40} r={120} s={q} nivel={0.55} turbio={1} amarillo={1} espuma={0.6} burbujas={0.4} rodaja seed={10 + i} /> : null;
      })}
    </g>
  );
};

// ---------- S02 · ingredientes ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const e = E2;
  const ings = (GUION.ingredientes ?? []).slice(0, 3);
  const POS = [JARRA, BICA, LIMON];
  const cam = golpeZoom(deriva(camara(t, [{ t: e.s, cx: 540, cy: 840, z: 1.14 }, { t: e.e, cx: 560, cy: 860, z: 1.06 }]), t, e.s, e.e, 0.03), t, [e.s]);
  const fill = k(t, T_LLENA, T_LLENA_FIN);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {/* el agua cae en el vaso: ondas que se abren desde el centro */}
      {fill > 0 && fill < 1 && [0, 0.33, 0.66].map((f, i) => {
        const u = ((fill * 2.2 + f) % 1);
        return <circle key={i} cx={VASO.x} cy={VASO.y} r={20 + u * 100} fill="none" stroke="#FFFFFF" strokeWidth={5} opacity={0.6 * (1 - u)} />;
      })}
      {fill > 0 && fill < 1 && <circle cx={VASO.x} cy={VASO.y} r={22 + Math.sin(t * 30) * 3} fill="#FFFFFF" opacity={0.7} />}
      {ings.map((g, i) => {
        const { x, y } = POS[i];
        const w = g.nombre.length * 21 + 44;
        const ini = i % 2 ? 1010 - w : 70;
        return <Etiqueta key={`e${i}`} t={t} at={e.s + ATS[i] + 0.18} x={x} y={y - 100} texto={g.nombre} dx={ini + 6 - x} dy={-70} />;
      })}
    </Mundo>
  );
};

// ---------- S03 · la cucharita de bicarbonato ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const e = E3;
  const cam = golpeZoom(deriva(camara(t, [
    { t: e.s, cx: 760, cy: 860, z: 1.3 },
    { t: T_ECHA, cx: 780, cy: 1050, z: 1.6 },
    { t: e.e, cx: 780, cy: 1060, z: 1.68 },
  ]), t, e.s, e.e, 0.03), t, [e.s, T_ECHA]);
  const resp = Math.sin(t * 2) * 6;
  const ROT = 50, a = (ROT * Math.PI) / 180;
  // la cabeza de la cucharita: del cuenco al vaso, vuelca y se va
  const h = anima(t, [
    { t: e.s - 0.1, x: BICA.x + 10, y: BICA.y + 10 },
    { t: e.s + 0.15, x: BICA.x + 20, y: BICA.y + 60 },
    { t: T_ECHA - 0.05, x: VASO.x - 10, y: VASO.y - 20 },
    { t: T_ECHA + 0.45, x: VASO.x - 5, y: VASO.y - 25 },
    { t: e.e + 0.3, x: VASO.x + 260, y: VASO.y + 330 },
  ]);
  const vuelca = k(t, T_ECHA, T_ECHA + 0.3) * (1 - k(t, T_ECHA + 0.5, T_ECHA + 0.8));
  const carga = 1 - k(t, T_ECHA, T_ECHA + 0.3);
  const mx = h.x + 400 * Math.cos(a), my = h.y + 400 * Math.sin(a) + resp;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_ECHA} b={T_ECHA + 0.3} x={VASO.x - 5} y={VASO.y - 15} ancho={90} color="#FFFFFF" tam={8} n={26} seed={5} />
      <Mano x={mx} y={my} rot={ROT - 90} cierra={0.7} pulgar={0.6} />
      <Cucharita x={h.x} y={h.y + resp * 0.3} rot={ROT} carga={carga} vuelca={vuelca} />
    </Mundo>
  );
};

// ---------- S04 · exprimir medio limón ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const e = E4;
  const cam = golpeZoom(deriva(camara(t, [{ t: e.s, cx: 740, cy: 1060, z: 1.5 }, { t: e.e, cx: 760, cy: 1070, z: 1.62 }]), t, e.s, e.e, 0.03), t, [e.s]);
  const resp = Math.sin(t * 2) * 6;
  // mano derecha con el medio limón: entra por abajo a la derecha, exprime sobre el vaso y se va
  const m = anima(t, [
    { t: e.s - 0.05, x: 1180, y: 1420, rot: -30 },
    { t: T_EXP, x: 900, y: 1110, rot: -35 },
    { t: T_EXP_FIN, x: 895, y: 1105, rot: -35 },
    { t: e.e + 0.35, x: 1200, y: 1500, rot: -25 },
  ]);
  const exprime = t > T_EXP && t < T_EXP_FIN ? Math.abs(Math.sin((t - T_EXP) * 9)) : 0;
  const ra = (m.rot * Math.PI) / 180;
  const lx = m.x + Math.sin(ra) * 195, ly = m.y - Math.cos(ra) * 195;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_EXP} b={T_EXP_FIN} x={VASO.x} y={VASO.y} ancho={110} color={C.limon} tam={9} n={34} seed={9} />
      {/* la mano izquierda sujeta el vaso por el borde */}
      <Mano x={VASO.x - 245} y={VASO.y + 175 + resp * 0.6} rot={40} lado="izq" cierra={0.55} s={0.9} />
      <Mano x={m.x} y={m.y + resp} rot={m.rot} cierra={0.62 + 0.25 * exprime} pulgar={0.5} />
      <LimonDomo x={lx} y={ly + resp} rot={m.rot} s={1.05 - 0.08 * exprime} />
    </Mundo>
  );
};

// ---------- S05 · un vaso por día, tres días ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const e = E5;
  const cam: Cam = golpeZoom(deriva(camara(t, [{ t: e.s, cx: 560, cy: 1590, z: 1.22 }, { t: e.e, cx: 540, cy: 1620, z: 1.1 }]), t, e.s, e.e, 0.04), t, [e.s]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {FILA.map(([x, y], i) => (
        <Etiqueta key={i} t={t} at={T_DIAS[i] + 0.1} x={x} y={y - 125} texto={`Día ${i + 1}`} dx={-74} dy={-70} />
      ))}
      <Destello t={t} at={T_LISTO} x={FILA[2][0] - 50} y={FILA[2][1] - 50} s={1.4} />
      <Destello t={t} at={T_LISTO + 0.12} x={FILA[1][0] + 60} y={FILA[1][1] + 40} s={1} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...ATS.map((d) => ({ s: "pop" as Sfx, t: E2.s + d, v: 0.7 })),
  { s: "click", t: T_VASO, v: 0.6 },
  { s: "chorrito", t: T_LLENA, v: 0.8 },
  { s: "whoosh", t: E3.s, v: 0.5 },
  { s: "tic", t: T_ECHA + 0.1, v: 0.7 },
  { s: "hervor", t: T_ECHA + 0.2, v: 0.4 },
  { s: "chorrito", t: T_EXP, v: 0.6 },
  { s: "hervor", t: T_EXP + 0.3, v: 0.5 },
  { s: "whoosh", t: E5.s, v: 0.5 },
  ...T_DIAS.map((d) => ({ s: "pop" as Sfx, t: d, v: 0.7 })),
  { s: "ding", t: T_LISTO, v: 0.9 },
];
