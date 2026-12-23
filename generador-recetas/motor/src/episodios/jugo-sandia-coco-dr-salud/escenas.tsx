// «Jugo de sandía con agua de coco»: escenas de la receta (cocina fija, la cámara se mueve por ella).
import React from "react";
import {
  Mundo, Cam, Sombra, camara, golpeZoom, deriva, Mano, Fogon, Olla, Sarten, Salsa, Espagueti, Trocitos, Tabla, Cuchillo, Rallador, Planta, Trapo,
  Cuchara, Pinzas, Tenedor, Bol, Vaso, Ing, Plato, Vapor, Chorro, Cae, Destello, Etiqueta, C, GUION, V, esc, en, k, io, outC, lerp, pop, anima, remolino, vaiven, rnd, puntaIndice,
} from "../../kit";
import type { Sfx } from "../../Video";

void [Fogon, Olla, Sarten, Espagueti, Rallador, Cuchara, Pinzas, Tenedor, Vaso, Plato, Vapor, remolino];
type CamT = Cam;

// ---------- paleta propia ----------
const ROJO = GUION.colorPlato ?? "#E8394F";
const ROJO_OSC = "#C42A3F";
const ESPUMA = "#F7A9B4";
const CASCARA = "#2F7A3A", CASCARA_LUZ = "#9BCB62";
const LIMA = "#7FAE27", LIMA_PULPA = "#CFE87A";
const AGUA_COCO = "#E6EEDC";

/** mezcla dos colores hex (u de 0 a 1) */
const mezcla = (a: string, b: string, u: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b), uu = Math.min(1, Math.max(0, u));
  return "#" + A.map((x, i) => Math.round(lerp(x, B[i], uu)).toString(16).padStart(2, "0")).join("");
};

// ---------- posiciones fijas de la cocina (la esquina de abajo a la izquierda queda para el DR. Salud) ----------
const LIC = { x: 500, y: 820 }; // licuadora
const BOLS = { x: 210, y: 600 }; // bol con la sandía en trozos
const COCO = { x: 860, y: 560 };
const HIELO = { x: 885, y: 1010 };
const VASO = { x: 760, y: 1250 };
const TABLA = { x: 250, y: 1230 };

// ---------- tiempos (todos salen de la voz) ----------
const T_TOMA = V("s03a").s - 0.1, T_ECHA = en("s03a", 0.33);
const T_COCO = en("s03a", 0.58), T_COCO_FIN = V("s03a").e;
const T_LIC = V("s04a").s - 0.1, T_LIC_FIN = esc("s04").e;
const T_HIELO = V("s05a").s, T_SUELTA = en("s05a", 0.2);
const T_VIERTE = en("s05a", 0.33), T_VIERTE_FIN = en("s05a", 0.8);
const T_EXPRIME = V("s06a").s + 0.05, T_EXPRIME_FIN = en("s06a", 0.5);
const T_RODAJA = en("s06a", 0.7), T_LISTO = en("s06a", 0.86);

// ---------- dibujos propios (SVG simple, vistos desde arriba) ----------
/** cubo de sandía */
const Cubo: React.FC<{ x: number; y: number; s?: number; rot?: number; semilla?: boolean }> = ({ x, y, s = 1, rot = 0, semilla }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-22} y={-22} width={44} height={44} rx={8} fill={ROJO_OSC} />
    <rect x={-20} y={-22} width={40} height={38} rx={7} fill={ROJO} />
    <rect x={-14} y={-16} width={14} height={6} rx={3} fill="#fff" opacity={0.35} />
    {semilla && <ellipse cx={6} cy={4} rx={3.5} ry={6} fill="#2A1D1A" transform="rotate(30 6 4)" />}
  </g>
);

/** media sandía (la cara cortada vista desde arriba) */
const MediaSandia: React.FC<{ x: number; y: number; r?: number }> = ({ x, y, r = 220 }) => {
  const R = rnd(41);
  return (
    <g transform={`translate(${x} ${y})`}>
      <Sombra x={0} y={0} rx={r + 10} o={0.28} />
      <circle r={r} fill={CASCARA} />
      <circle r={r * 0.95} fill={CASCARA_LUZ} />
      <circle r={r * 0.91} fill="#F2F5DC" />
      <circle r={r * 0.87} fill={ROJO} />
      <circle r={r * 0.6} fill="#F0475C" opacity={0.6} />
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + R() * 0.2, d = r * (0.5 + R() * 0.15);
        const sx = Math.cos(a) * d, sy = Math.sin(a) * d;
        return <ellipse key={i} cx={sx} cy={sy} rx={r * 0.027} ry={r * 0.05} fill="#2A1D1A" transform={`rotate(${(a * 180) / Math.PI + 90} ${sx} ${sy})`} />;
      })}
      <ellipse cx={-r * 0.35} cy={-r * 0.4} rx={r * 0.3} ry={r * 0.1} fill="#fff" opacity={0.25} transform={`rotate(-35 ${-r * 0.35} ${-r * 0.4})`} />
    </g>
  );
};

/** rodaja de lima */
const RodajaLima: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 44, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <Sombra x={0} y={0} rx={r} o={0.2} dx={6} dy={10} />
    <circle r={r} fill={LIMA} />
    <circle r={r * 0.88} fill="#F1F6D8" />
    <circle r={r * 0.8} fill={LIMA_PULPA} />
    {Array.from({ length: 8 }, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos((i / 8) * 6.28) * r * 0.8} y2={Math.sin((i / 8) * 6.28) * r * 0.8} stroke="#F1F6D8" strokeWidth={r * 0.09} />)}
    <circle r={r * 0.12} fill="#F1F6D8" />
  </g>
);

/** media lima (cara cortada) */
const MediaLima: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <RodajaLima x={0} y={0} r={60} />
    <circle r={60} fill="none" stroke="#5F8E1C" strokeWidth={5} />
  </g>
);

/** cubito de hielo */
const Hielo: React.FC<{ x: number; y: number; s?: number; rot?: number; o?: number }> = ({ x, y, s = 1, rot = 0, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>
    <rect x={-27} y={-27} width={54} height={54} rx={11} fill="#F4FAFD" opacity={0.75} stroke="#CFE3EC" strokeWidth={2} />
    <rect x={-17} y={-19} width={20} height={9} rx={4} fill="#fff" opacity={0.9} />
  </g>
);

const HIELOS: [number, number, number][] = [[-40, -28, 12], [38, 12, -20], [-8, 48, 35], [30, -52, 5], [-58, 22, 50], [8, -4, 25]];

/** el vaso de jugo: `nivel` 0..1, `hielo` cubitos (puede ser fraccional), `rodaja` 0..1, `gotas` 0..1 de lima */
const Jugo: React.FC<{ x: number; y: number; s?: number; t: number; nivel?: number; hielo?: number; rodaja?: number; gotas?: number; sombra?: number }> = ({ x, y, s = 1, t, nivel = 1, hielo = 6, rodaja = 1, gotas = 0, sombra = 0.25 }) => {
  const r = 125, rr = r * 0.9 * (0.6 + 0.4 * nivel);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Sombra x={0} y={0} rx={r + 8} o={sombra} />
      <circle r={r} fill="#F4F8FA" opacity={0.95} />
      <circle r={r * 0.92} fill="#E1EBEF" />
      {nivel > 0 && (
        <g opacity={0.5 + 0.5 * Math.min(1, nivel * 1.5)}>
          <circle r={rr} fill={ROJO} />
          <circle r={rr * 0.7} cx={-8} cy={-8} fill="#F05468" opacity={0.6} />
          <circle r={rr - 5} fill="none" stroke={ESPUMA} strokeWidth={10} opacity={0.8} />
          <Trocitos r={rr * 0.95} n={26} color={ESPUMA} tam={9} seed={17} u={nivel} />
        </g>
      )}
      {gotas > 0 && <Trocitos r={rr * 0.6} n={14} u={gotas} color={LIMA_PULPA} tam={8} seed={23} />}
      {HIELOS.map(([hx, hy, hr], i) => {
        const p = Math.min(1, Math.max(0, hielo - i));
        if (p <= 0) return null;
        const flota = Math.sin(t * 1.6 + i) * 3;
        return <Hielo key={i} x={hx + flota} y={hy - flota} rot={hr + Math.sin(t + i) * 4} s={lerp(1.5, 1, p)} o={p} />;
      })}
      {rodaja > 0 && <g transform={`translate(${r * 0.66} ${-r * 0.66}) scale(${rodaja})`}><RodajaLima x={0} y={0} r={50} rot={20} /></g>}
      <circle r={r} fill="none" stroke="#fff" strokeWidth={7} opacity={0.95} />
      <path d={`M${-r * 0.75} ${-r * 0.35} A${r * 0.82} ${r * 0.82} 0 0 1 ${-r * 0.3} ${-r * 0.76}`} fill="none" stroke="#fff" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};

/** base de la licuadora */
const Base: React.FC<{ x: number; y: number; on?: number }> = ({ x, y, on = 0 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-176} y={-166} width={360} height={360} rx={50} fill="#2b2f3a" opacity={0.25} filter="url(#sb)" />
    <rect x={-180} y={-180} width={360} height={360} rx={50} fill="#34373E" />
    <rect x={-172} y={-172} width={344} height={344} rx={44} fill="none" stroke="#4A4D55" strokeWidth={4} />
    <circle r={128} fill="#1F2125" />
    <circle r={40} fill="#3E4148" />
    <circle cx={128} cy={140} r={24} fill={C.acero} />
    <line x1={128} y1={140} x2={128} y2={122} stroke="#34373E" strokeWidth={5} strokeLinecap="round" transform={`rotate(${on * 120} 128 140)`} />
    <circle cx={-128} cy={145} r={10} fill={on > 0 ? C.una : "#5A5D64"} />
  </g>
);

/** lo que hay dentro de la jarra en cada momento (función pura de t) */
const EnJarra: React.FC<{ t: number }> = ({ t }) => {
  const coco = k(t, T_COCO + 0.3, T_COCO_FIN + 0.2);
  const B = k(t, T_LIC + 0.1, T_LIC + 1.1);
  const vacia = k(t, T_VIERTE + 0.1, T_VIERTE_FIN);
  const giro = t < T_LIC ? 0 : (Math.min(t, T_LIC_FIN) - T_LIC) * 900 + (t > T_LIC_FIN ? (1 - Math.exp(-(t - T_LIC_FIN) * 3)) * 100 : 0);
  const nivel = Math.max(coco * 0.85, B) * (1 - 0.55 * vacia);
  const R = rnd(51);
  const cubos = Array.from({ length: 16 }, () => ({ a: R() * 6.28, d: Math.sqrt(R()) * 105, rot: R() * 90, sem: R() > 0.6 }));
  return (
    <g>
      {nivel > 0 && <Salsa r={146} nivel={nivel} color={mezcla(AGUA_COCO, ROJO, B)} t={t} seed={5} />}
      {t > T_ECHA && B < 1 && (
        <g transform={`rotate(${giro})`}>
          {cubos.map((c, i) => {
            const u = outC(k(t, T_ECHA + i * 0.015, T_ECHA + 0.25 + i * 0.015));
            if (u <= 0) return null;
            const d = c.d * (1 + B * 0.3);
            return <Cubo key={i} x={Math.cos(c.a) * d} y={Math.sin(c.a) * d} rot={c.rot} s={lerp(1.5, 1, u) * (1 - B)} semilla={c.sem} />;
          })}
        </g>
      )}
      {B > 0 && (
        <g transform={`rotate(${giro * 0.6})`} opacity={1 - vacia * 0.5}>
          <Trocitos r={130 * nivel} n={46} u={B} color={ESPUMA} tam={12} seed={33} />
          <Trocitos r={70 * nivel} n={20} u={B} color="#FBD3D9" tam={9} seed={34} />
        </g>
      )}
    </g>
  );
};

/** dónde está la jarra (posada en la base o levantada para servir) */
const jarraEn = (t: number) => anima(t, [
  { t: T_VIERTE - 0.5, x: LIC.x, y: LIC.y, rot: 0, s: 1 },
  { t: T_VIERTE, x: VASO.x - 250, y: VASO.y - 210, rot: 22, s: 1.08 },
  { t: T_VIERTE_FIN, x: VASO.x - 250, y: VASO.y - 210, rot: 26, s: 1.08 },
  { t: T_VIERTE_FIN + 0.5, x: LIC.x, y: LIC.y, rot: 0, s: 1 },
]);
/** pico de la jarra en coordenadas del mundo */
const picoJarra = (j: { x: number; y: number; rot: number; s: number }): [number, number] => {
  const a = (j.rot * Math.PI) / 180, lx = 160 * j.s, ly = 40 * j.s;
  return [j.x + lx * Math.cos(a) - ly * Math.sin(a), j.y + lx * Math.sin(a) + ly * Math.cos(a)];
};

/** jarra de la licuadora vista desde arriba: asa a la izquierda, pico a la derecha */
const Jarra: React.FC<{ x: number; y: number; rot?: number; s?: number; t: number }> = ({ x, y, rot = 0, s = 1, t }) => {
  const alto = s > 1.01;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {alto && <Sombra x={40} y={60} rx={170} o={0.2} />}
      <path d="M-150 -60 L-215 -60 Q-240 -60 -240 -35 L-240 35 Q-240 60 -215 60 L-150 60" fill="none" stroke="#D3E0E7" strokeWidth={26} strokeLinejoin="round" opacity={0.95} />
      <path d="M150 10 L182 40 L150 70 Z" fill="#E3ECF0" />
      <circle r={160} fill="#EAF1F4" opacity={0.7} />
      <clipPath id="jarraClip"><circle r={148} /></clipPath>
      <g clipPath="url(#jarraClip)">
        <circle r={148} fill="#DCE6EB" />
        <g opacity={0.8}>
          {[0, 90, 45, 135].map((a) => <rect key={a} x={-70} y={-9} width={140} height={18} rx={9} fill={C.aceroOscuro} transform={`rotate(${a})`} />)}
          <circle r={22} fill={C.acero} />
        </g>
        <EnJarra t={t} />
        <ellipse cx={-55} cy={-70} rx={70} ry={22} fill="#fff" opacity={0.3} transform="rotate(-35 -55 -70)" />
      </g>
      <circle r={154} fill="none" stroke="#fff" strokeWidth={10} opacity={0.85} />
      <circle r={162} fill="none" stroke="#C9D7DE" strokeWidth={3} />
    </g>
  );
};

/** bol con los trozos de sandía: se vacía cuando la mano los coge */
const CUBOS_BOL = (() => {
  const R = rnd(71);
  return Array.from({ length: 10 }, (_, i) => ({ x: (R() - 0.5) * 120, y: (R() - 0.5) * 120, rot: R() * 90, sem: i % 3 === 0 }));
})();
const BolSandia: React.FC<{ x: number; y: number; r?: number; quedan?: number; rot?: number }> = ({ x, y, r = 115, quedan = 10, rot = 0 }) => (
  <Bol x={x} y={y} r={r} rot={rot}>
    {CUBOS_BOL.slice(0, quedan).map((c, i) => <Cubo key={i} x={c.x * r / 120} y={c.y * r / 120} rot={c.rot} s={r / 105} semilla={c.sem} />)}
  </Bol>
);

/** cuenco de hielo: se vacía cuando se coge */
const BolHielo: React.FC<{ x: number; y: number; t: number; r?: number; s?: number }> = ({ x, y, t, r = 105, s = 1 }) => {
  const quita = t > T_HIELO + 0.2 ? 3 : 0;
  const P: [number, number, number][] = [[-30, -25, 10], [28, -20, -15], [0, 25, 30], [-38, 32, 55], [40, 30, 5], [5, -50, 40]];
  return (
    <Bol x={x} y={y} r={r} color="#FFFFFF">
      <circle r={r} fill="#E3F0F6" />
      {P.slice(quita).map(([hx, hy, hr], i) => <Hielo key={i} x={hx * s} y={hy * s} rot={hr} s={0.9 * s} />)}
    </Bol>
  );
};

/** estado del vaso en el tiempo t */
const vasoEn = (t: number) => ({
  nivel: k(t, T_VIERTE + 0.25, T_VIERTE_FIN + 0.1),
  hielo: t < T_SUELTA ? 0 : 6 * k(t, T_SUELTA, T_SUELTA + 0.35),
  gotas: k(t, T_EXPRIME + 0.2, T_EXPRIME_FIN + 0.2),
  rodaja: pop(t, T_RODAJA, 0.3),
});

const Cocina: React.FC<{ t: number; sinVaso?: boolean; sinCoco?: boolean; on?: number }> = ({ t, sinVaso, sinCoco, on = 0 }) => {
  const j = jarraEn(t);
  const exprimida = t > T_EXPRIME;
  const quedan = t > T_TOMA + 0.25 ? 3 : 10;
  return (
    <g>
      <Trapo x={150} y={880} rot={-8} w={260} h={220} color="#E8394F" />
      <Planta x={990} y={290} t={t} />
      <MediaSandia x={150} y={300} r={170} />
      <Tabla x={TABLA.x} y={TABLA.y} w={420} h={280} rot={4} />
      <Cuchillo x={TABLA.x + 40} y={TABLA.y + 100} rot={-6} />
      {[[-110, -40, 20], [-60, -70, 60], [-140, 30, -10]].map(([dx, dy, r], i) => <Cubo key={i} x={TABLA.x + dx} y={TABLA.y + dy} rot={r} semilla={i === 1} />)}
      <BolSandia x={BOLS.x} y={BOLS.y} quedan={quedan} />
      <Base x={LIC.x} y={LIC.y} on={on} />
      {!sinCoco && <Ing tipo="coco" x={COCO.x} y={COCO.y} s={1.15} />}
      <BolHielo x={HIELO.x} y={HIELO.y} t={t} />
      <Ing tipo="lima" x={990} y={1500} s={0.9} rot={-20} />
      {!exprimida && <MediaLima x={985} y={1350} s={0.75} rot={10} />}
      <MediaLima x={900} y={1580} s={0.75} rot={-30} />
      {!sinVaso && <Jugo x={VASO.x} y={VASO.y} t={t} {...vasoEn(t)} />}
      <Jarra x={j.x} y={j.y} rot={j.rot} s={j.s} t={t} />
    </g>
  );
};

const resp = (t: number, f = 0) => Math.sin(t * 2 + f) * 6;
/** encuadra un punto del mundo para que quede a la altura de pantalla `py` (sujeto en la mitad de arriba) */
const mira = (x: number, y: number, z: number, py = 820): CamT => ({ cx: x, cy: y + (960 - py) / z, z });

// ---------- S01 · gancho: el jugo terminado ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s01");
  const corte = V("s01b").s - 0.05;
  const G = { x: 600, y: 790 }, gs = 1.8;
  const escena = (
    <>
      <Trapo x={880} y={1250} rot={8} w={320} h={250} color="#E8394F" />
      <MediaSandia x={140} y={430} r={240} />
      <Ing tipo="coco" x={930} y={400} s={1.35} />
      <MediaLima x={210} y={1000} s={0.95} rot={15} />
      <RodajaLima x={350} y={1130} r={42} rot={40} />
      <Ing tipo="lima" x={920} y={1520} s={0.85} rot={-25} />
      {[[300, 760, 15], [250, 860, 50], [880, 1050, -10], [960, 980, 30]].map(([x, y, r], i) => <Cubo key={i} x={x} y={y} rot={r} s={1.2} semilla={i === 1} />)}
      <Jugo x={G.x} y={G.y} s={gs} t={t} />
      <Mano x={G.x + 330 + resp(t) * 0.5} y={G.y + 330 + resp(t)} rot={-42} cierra={0.55} />
    </>
  );
  const cam = t < corte
    ? deriva({ cx: 540, cy: 960, z: 1.0 }, t, 0, corte, 0.07)
    : golpeZoom(deriva(mira(G.x, G.y, 1.3, 800), t, corte, e.e, 0.06), t, [corte]);
  return (
    <Mundo cam={cam}>
      {escena}
      <Destello t={t} at={0.2} x={G.x - 120} y={G.y - 110} s={1.3} />
      <Destello t={t} at={1.1} x={G.x + 140} y={G.y + 60} s={1} />
      <Destello t={t} at={corte + 0.3} x={G.x - 60} y={G.y + 90} s={1.2} />
    </Mundo>
  );
};

// ---------- S02 · ingredientes ----------
const IngDibujo: React.FC<{ g: { nombre: string; tipo: string; color?: string }; x: number; y: number; s: number; rot: number; t: number }> = ({ g, x, y, s, rot, t }) => {
  if (/sand/i.test(g.nombre)) return <BolSandia x={x} y={y} r={120 * s} rot={rot} />;
  if (/hielo/i.test(g.nombre)) return <BolHielo x={x} y={y} r={120 * s} s={1.15 * s} t={0 * t} />;
  if (g.tipo === "lima") {
    return (
      <g>
        <Ing tipo="lima" x={x - 40 * s} y={y - 10 * s} s={1.2 * s} rot={rot} />
        <MediaLima x={x + 70 * s} y={y + 50 * s} s={0.8 * s} rot={rot} />
      </g>
    );
  }
  return <Ing tipo={g.tipo} color={g.color} x={x} y={y} s={1.6 * s} rot={rot} />;
};

const POS2 = [[300, 650, -8], [780, 680, 6], [300, 1030, 4], [780, 1050, -6]];
const AT2 = (i: number) => esc("s02").s - 0.3 + [0, 0.12, 0.9, 1.6][i];

const S02: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s02");
  const ings = (GUION.ingredientes ?? []).slice(0, 4);
  const cam = golpeZoom(deriva({ cx: 540, cy: 960, z: 1.0 }, t, e.s, e.e, 0.06), t, [e.s]);
  return (
    <Mundo cam={cam}>
      <Planta x={1000} y={1720} t={t} />
      <Trapo x={130} y={230} rot={8} color="#E8394F" />
      {ings.map((g, i) => {
        const [x, y, r] = POS2[i];
        const p = pop(t, AT2(i), 0.35);
        if (p <= 0) return null;
        return <IngDibujo key={i} g={g} x={x} y={y + (1 - p) * 30} s={Math.max(0.01, p)} rot={r + Math.sin(t * 1.5 + i) * 2} t={t} />;
      })}
      {ings.map((g, i) => {
        const [x, y] = POS2[i];
        return <Etiqueta key={`e${i}`} t={t} at={AT2(i) + 0.1} x={x + (i % 2 ? -30 : 30)} y={y - 115} texto={g.nombre} dx={i % 2 ? -170 : 20} dy={-60} />;
      })}
    </Mundo>
  );
};

// ---------- S03 · sandía y agua de coco a la licuadora ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s03");
  const cortes = [e.s, T_COCO - 0.35];
  const cam = golpeZoom(camara(t, [
    { t: e.s, ...mira(380, 700, 1.2, 760) },
    { t: T_ECHA + 0.2, ...mira(420, 760, 1.25, 760) },
    { t: T_COCO - 0.35, ...mira(600, 700, 1.35, 800) },
    { t: e.e, ...mira(590, 720, 1.42, 800) },
  ]), t, cortes);

  // la mano lleva un puñado de sandía del bol a la jarra
  const m = anima(t, [
    { t: e.s - 0.2, x: BOLS.x + 110, y: BOLS.y + 330, rot: -20 },
    { t: T_TOMA + 0.25, x: BOLS.x + 100, y: BOLS.y + 200, rot: -25 },
    { t: T_ECHA, x: LIC.x + 110, y: LIC.y + 200, rot: -28 },
    { t: T_ECHA + 0.5, x: 900, y: 1500, rot: -25 },
  ]);
  const lleva = t > T_TOMA + 0.25 && t < T_ECHA;
  const R = rnd(81);
  const pun = Array.from({ length: 6 }, (_, i) => ({ dx: (R() - 0.5) * 90, dy: (R() - 0.5) * 70, rot: R() * 90, sem: i % 2 === 0 }));

  // el coco se inclina sobre la jarra
  const c = anima(t, [
    { t: T_COCO - 0.45, x: COCO.x, y: COCO.y, rot: 0 },
    { t: T_COCO, x: LIC.x + 210, y: LIC.y - 90, rot: -30 },
    { t: T_COCO_FIN, x: LIC.x + 200, y: LIC.y - 80, rot: -42 },
    { t: e.e + 0.4, x: COCO.x, y: COCO.y, rot: 0 },
  ]);
  const conCoco = t > T_COCO - 0.45;
  const inclina = k(t, T_COCO - 0.2, T_COCO + 0.2) * (1 - k(t, T_COCO_FIN, T_COCO_FIN + 0.2));
  const v = vaiven(t, 1.5) * 4;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} sinCoco={conCoco} />
      {!conCoco && (
        <>
          <Mano {...m} y={m.y + resp(t)} cierra={lleva ? 0.45 : 0.15} />
          {lleva && pun.map((p, i) => <Cubo key={i} x={m.x - 100 + p.dx} y={m.y - 200 + p.dy} rot={p.rot} s={1.1} semilla={p.sem} />)}
          <Cae t={t} a={T_ECHA - 0.05} b={T_ECHA + 0.15} x={LIC.x} y={LIC.y} ancho={160} color={ROJO} tam={14} n={10} />
        </>
      )}
      {conCoco && (
        <>
          <Chorro x1={c.x - 60} y1={c.y + 10} x2={LIC.x + 20} y2={LIC.y + 10} u={k(t, T_COCO, T_COCO_FIN + 0.15)} color="#F3F7EE" ancho={20} />
          <g transform={`translate(${c.x} ${c.y}) rotate(${c.rot}) scale(${1 + 0.1 * inclina} ${1 - 0.12 * inclina})`}>
            <Ing tipo="coco" x={0} y={0} s={1.15} />
          </g>
          <Mano x={c.x + 175 + v} y={c.y + 80 + resp(t)} rot={-68} cierra={0.6} />
        </>
      )}
    </Mundo>
  );
};

// ---------- S04 · licuar ----------
/** punta del índice relativa a la palma (para pulsar el botón de la licuadora) */
const PI = (() => { const [x, y] = puntaIndice({ x: 0, y: 0, rot: -12 }); return { x, y }; })();
const S04: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s04");
  const vib = k(t, T_LIC, T_LIC + 0.15) * Math.sin(t * 70) * 3;
  const c0 = mira(LIC.x, LIC.y, 1.65, 820), c1 = mira(LIC.x, LIC.y, 1.8, 820);
  const cam = golpeZoom(camara(t, [{ t: e.s, ...c0, cx: c0.cx + vib }, { t: e.e, ...c1, cx: c1.cx + vib }]), t, [e.s]);
  const on = k(t, T_LIC - 0.1, T_LIC + 0.1);
  const pulsa = k(t, T_LIC - 0.25, T_LIC - 0.1) * 10;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} on={on} />
      <Mano x={LIC.x + 128 - PI.x} y={LIC.y + 140 - PI.y + 10 - pulsa + Math.abs(resp(t))} rot={-12} cierra={0.85} indice={0} />
      <Mano x={LIC.x - 430} y={LIC.y + 50 + resp(t, 1)} rot={75} lado="izq" cierra={0.6} />
    </Mundo>
  );
};

// ---------- S05 · hielo y servir ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s05");
  const cam = golpeZoom(camara(t, [
    { t: e.s, ...mira(800, 1120, 1.3, 840) },
    { t: T_VIERTE, ...mira(660, 1150, 1.25, 860) },
    { t: e.e, ...mira(690, 1180, 1.38, 860) },
  ]), t, [e.s]);
  const h = anima(t, [
    { t: e.s, x: HIELO.x + 120, y: HIELO.y + 330, rot: -20 },
    { t: T_HIELO + 0.2, x: HIELO.x + 90, y: HIELO.y + 210, rot: -22 },
    { t: T_SUELTA, x: VASO.x + 110, y: VASO.y + 200, rot: -28 },
    { t: T_SUELTA + 0.5, x: 1150, y: 1900, rot: -25 },
  ]);
  const lleva = t > T_HIELO + 0.2 && t < T_SUELTA;
  const j = jarraEn(t);
  const [px, py] = picoJarra(j);
  const ja = (j.rot * Math.PI) / 180;
  // mano izquierda en el asa (a la izquierda de la jarra)
  const ax = j.x - 228 * j.s * Math.cos(ja), ay = j.y - 228 * j.s * Math.sin(ja);
  const conJarra = t > T_VIERTE - 0.6 && t < T_VIERTE_FIN + 0.5;
  // la mano derecha, tras el hielo, sujeta el vaso mientras se sirve
  const sujeta = anima(t, [
    { t: T_SUELTA + 0.5, x: 1150, y: 1900, rot: -25 },
    { t: T_VIERTE, x: VASO.x + 200, y: VASO.y + 170, rot: -45 },
    { t: T_VIERTE_FIN + 0.2, x: VASO.x + 200, y: VASO.y + 170, rot: -45 },
    { t: e.e, x: VASO.x + 260, y: VASO.y + 330, rot: -40 },
  ]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Chorro x1={px} y1={py} x2={VASO.x - 10} y2={VASO.y} u={k(t, T_VIERTE, T_VIERTE_FIN + 0.1)} color={ROJO} ancho={26} />
      {conJarra && <Mano x={ax - 120} y={ay + 120 + resp(t)} rot={55 + j.rot * 0.3} lado="izq" cierra={0.7} />}
      {lleva && [0, 1, 2].map((i) => <Hielo key={i} x={h.x - 90 + i * 34} y={h.y - 200 + (i % 2) * 26} rot={i * 25} s={0.85} />)}
      {t < T_SUELTA + 0.5
        ? <Mano {...h} y={h.y + resp(t)} cierra={lleva ? 0.5 : 0.2} />
        : <Mano {...sujeta} y={sujeta.y + resp(t)} cierra={0.55} />}
      <Destello t={t} at={T_VIERTE_FIN} x={VASO.x - 40} y={VASO.y - 50} s={1} />
    </Mundo>
  );
};

// ---------- S06 · la lima y listo ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s06");
  const cam = golpeZoom(camara(t, [
    { t: e.s, ...mira(VASO.x, VASO.y, 1.55, 820) },
    { t: T_LISTO, ...mira(VASO.x + 10, VASO.y, 1.68, 820) },
    { t: e.e, ...mira(VASO.x + 10, VASO.y, 1.75, 820) },
  ]), t, [e.s, T_RODAJA]);
  if (t < T_EXPRIME_FIN + 0.3) {
    const apr = k(t, T_EXPRIME, T_EXPRIME_FIN);
    const sale = io(k(t, T_EXPRIME_FIN, T_EXPRIME_FIN + 0.3));
    const tiembla = Math.sin(t * 30) * 2 * apr;
    return (
      <Mundo cam={cam}>
        <Cocina t={t} />
        <Cae t={t} a={T_EXPRIME + 0.1} b={T_EXPRIME_FIN} x={VASO.x} y={VASO.y + 10} ancho={80} color={LIMA_PULPA} tam={12} n={16} />
        <g transform={`translate(${sale * 300} ${sale * 500})`}>
          <MediaLima x={VASO.x + tiembla} y={VASO.y - 20} s={1.25 - 0.2 * apr} rot={20} />
          <Mano x={VASO.x + 175} y={VASO.y + 130 + resp(t)} rot={-40} cierra={0.45 + 0.35 * apr} />
          <Mano x={VASO.x - 195} y={VASO.y + 95 + resp(t, 1)} rot={55} lado="izq" cierra={0.45 + 0.35 * apr} />
        </g>
      </Mundo>
    );
  }
  const rx = VASO.x + 82, ry = VASO.y - 82;
  const m = anima(t, [
    { t: T_EXPRIME_FIN + 0.3, x: 1150, y: 1950, rot: -22 },
    { t: T_RODAJA, x: rx + 80, y: ry + 215, rot: -20 },
    { t: T_RODAJA + 0.45, x: 1150, y: 1950, rot: -22 },
  ]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {t < T_RODAJA && <RodajaLima x={m.x - 80} y={m.y - 215} r={50} rot={20} />}
      <Mano {...m} y={m.y + resp(t)} cierra={t < T_RODAJA ? 0.55 : 0.2} pulgar={t < T_RODAJA ? 0.8 : 0.2} />
      <Destello t={t} at={T_LISTO} x={VASO.x - 50} y={VASO.y - 40} s={1.4} />
      <Destello t={t} at={T_LISTO + 0.15} x={VASO.x + 60} y={VASO.y + 50} s={1} />
    </Mundo>
  );
};

// ---------- S07 · cierre: el jugo grande, una mano lo levanta; zoom lento ----------
const S07: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s07");
  const u = io(k(t, e.s + 0.1, e.s + 1.6));
  const sube = io(k(t, V("s07b").s - 0.3, V("s07b").s + 1.2));
  const gx = lerp(VASO.x, 640, u), gy = lerp(VASO.y, 1130, u), gs = lerp(1, 1.4, u) + 0.12 * sube;
  const z = 1.3;
  const cam = golpeZoom(deriva(camara(t, [
    { t: e.s, ...mira(VASO.x - 20, VASO.y, 1.35, 820) },
    { t: e.s + 1.6, ...mira(640, 1130, z, 800) },
  ]), t, e.s, e.e, 0.12), t, [e.s]);
  const r = 125 * gs;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} sinVaso />
      <Jugo x={gx} y={gy} s={gs} t={t} {...vasoEn(t)} sombra={lerp(0.25, 0.14, u)} />
      <Mano x={gx + r * 0.62 + 110 + resp(t) * 0.5} y={gy + r * 0.62 + 125 + resp(t)} rot={-42} cierra={0.55 + 0.1 * sube} />
      <Destello t={t} at={e.s + 0.4} x={gx - r * 0.5} y={gy - r * 0.4} s={1.3} />
      <Destello t={t} at={e.s + 1.7} x={gx + r * 0.4} y={gy + r * 0.2} s={1} />
      <Destello t={t} at={V("s07b").s + 0.2} x={gx - r * 0.2} y={gy - r * 0.7} s={1.4} />
      <Destello t={t} at={en("s07b", 0.8)} x={gx + r * 0.55} y={gy - r * 0.3} s={1.1} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "plato", t: 0.05, v: 0.8 },
  { s: "whoosh", t: V("s01b").s - 0.05, v: 0.6 },
  ...(GUION.ingredientes ?? []).slice(0, 4).map((_, i) => ({ s: "pop" as Sfx, t: Math.max(0, AT2(i)), v: 0.7 })),
  { s: "whoosh", t: esc("s03").s, v: 0.5 },
  { s: "pop", t: T_ECHA, v: 0.7 },
  { s: "chorrito", t: T_COCO, v: 1 },
  { s: "click", t: T_LIC - 0.1, v: 0.9 },
  { s: "molinillo", t: T_LIC, v: 1 },
  { s: "tic", t: T_SUELTA, v: 0.8 },
  { s: "tic", t: T_SUELTA + 0.12, v: 0.6 },
  { s: "chorrito", t: T_VIERTE, v: 1 },
  { s: "chorrito", t: T_EXPRIME + 0.1, v: 0.6 },
  { s: "pop", t: T_RODAJA, v: 0.7 },
  { s: "ding", t: T_LISTO, v: 0.9 },
  { s: "whoosh", t: esc("s07").s + 0.1, v: 0.5 },
];
