// FORMATO B (sin presentador): un objeto protagonista por paso sobre nuestra encimera de madera, la pared de azulejos
// teñida con una luz de color distinta en cada paso, subtítulos sobre la madera palabra a palabra (la que se dice, resaltada),
// las etiquetas arriba, en la pared de color justo encima de los azulejos,
// cortes con barrido entre pasos y un final que vuelve al primer plano (bucle).
import React from "react";
import { C, FONT_SANS, clamp, io, k, lerp, outC, rnd } from "../kit/util";
import { LINEAS, palabras } from "../kit/tiempo";
import { FondoFrente, TOPE, mezcla } from "../kit/frente";

// ---------- tiempos por palabra ----------
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9ñ]/g, "");
/** segundo en que se dice la palabra `pal` (la n-ésima vez) en la línea `id`; si no hay tiempos por palabra, se reparte por letras */
export const W = (id: string, pal: string, n = 0): number => {
  const l = LINEAS.find((x) => x.id === id);
  if (!l) throw new Error(`No existe la línea ${id}`);
  const ws = l.txt.replace(/\*/g, "").trim().split(/\s+/);
  let vista = -1, i = -1;
  for (let j = 0; j < ws.length; j++) if (norm(ws[j]) === norm(pal) && ++vista === n) { i = j; break; }
  if (i < 0) throw new Error(`«${pal}» no está en ${id}`);
  const ts = palabras(id);
  if (ts.length === ws.length) return ts[i][0];
  const tot = ws.reduce((a, w) => a + w.length + 1, 0), antes = ws.slice(0, i).reduce((a, w) => a + w.length + 1, 0);
  return l.s + ((l.e - l.s) * antes) / tot;
};

// ---------- movimiento ----------
/** cae desde `alto` px por encima y aterriza en `at + d` con aplastamiento y rebote. Devuelve y (desplazamiento) y escala */
export const cae = (t: number, at: number, alto = 1100, d = 0.42) => {
  const u = k(t, at, at + d), v = k(t, at + d, at + d + 0.45);
  const y = -alto * (1 - u * u) - (v > 0 ? 70 * Math.sin(Math.PI * clamp(v * 1.6)) * (1 - v) : 0);
  const sq = v > 0 ? Math.sin(Math.PI * clamp(v * 2.2)) * (1 - v) * 0.28 : 0;
  const st = u < 1 ? 0.12 * u : 0;
  return { y, sx: 1 + sq - st * 0.5, sy: 1 - sq + st, vis: t >= at };
};
/** saltito de énfasis (en su palabra): sube, cae y se aplasta */
export const salto = (t: number, at: number, h = 70) => {
  const u = k(t, at, at + 0.5);
  if (u <= 0 || u >= 1) return { y: 0, sx: 1, sy: 1 };
  const arco = Math.sin(Math.PI * clamp(u / 0.6)) * (u < 0.6 ? 1 : 0);
  const sq = u >= 0.6 ? Math.sin(Math.PI * (u - 0.6) / 0.4) * 0.18 : u < 0.12 ? Math.sin(Math.PI * u / 0.12) * 0.15 : 0;
  return { y: -h * arco, sx: 1 + sq, sy: 1 - sq + (u > 0.12 && u < 0.6 ? 0.08 : 0) };
};
/** agrupa algo apoyado en la encimera en x y le aplica desplazamiento y escala anclados en su base */
export const Apoyado: React.FC<{ x: number; y?: number; m: { y: number; sx: number; sy: number }; s?: number; children: React.ReactNode }> = ({ x, y = TOPE, m, s = 1, children }) => (
  <g transform={`translate(${x} ${y + m.y}) scale(${m.sx * s} ${m.sy * s}) translate(${-x} ${-y})`}>{children}</g>
);

/** cámara: (cx, cy) queda en el centro de la pantalla con zoom s, anclado en la encimera */
export const Cam: React.FC<{ cx?: number; s?: number; dy?: number; children: React.ReactNode }> = ({ cx = 540, s = 1, dy = 0, children }) => (
  <g transform={`translate(540 ${TOPE + dy}) scale(${s}) translate(${-cx} ${-TOPE})`}>{children}</g>
);

/** destellos de 4 puntas alrededor de (x, y) en `at` */
export const Destellos: React.FC<{ t: number; at: number; x: number; y: number; r?: number; n?: number; color?: string; seed?: number }> = ({ t, at, x, y, r = 160, n = 6, color = "#FFFFFF", seed = 4 }) => {
  const R = rnd(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2 + R(), d = r * (0.6 + 0.5 * R()), a0 = at + R() * 0.25;
        const u = k(t, a0, a0 + 0.6);
        if (u <= 0 || u >= 1) return null;
        const s = Math.sin(Math.PI * u) * (14 + 14 * R());
        return <path key={i} transform={`translate(${x + Math.cos(a) * d * (0.7 + 0.3 * u)} ${y + Math.sin(a) * d * (0.7 + 0.3 * u)}) rotate(${u * 80})`}
          d={`M0 ${-s} L${s * 0.22} ${-s * 0.22} L${s} 0 L${s * 0.22} ${s * 0.22} L0 ${s} L${-s * 0.22} ${s * 0.22} L${-s} 0 L${-s * 0.22} ${-s * 0.22}Z`} fill={color} />;
      })}
    </g>
  );
};

/** halo de luz detrás del protagonista */
export const Halo: React.FC<{ x: number; y: number; r?: number; u?: number; color?: string; id: string }> = ({ x, y, r = 380, u = 1, color = "#FFF4D6", id }) => (
  <g opacity={u}>
    <defs>
      <radialGradient id={id}><stop offset="0" stopColor={color} stopOpacity="0.55" /><stop offset="1" stopColor={color} stopOpacity="0" /></radialGradient>
    </defs>
    <circle cx={x} cy={y} r={r} fill={`url(#${id})`} />
  </g>
);

/** el plano baja DY px: los objetos se apoyan SOBRE la mesa (la madera en perspectiva), no en el borde de la pared */
export const DY = 270;

// ---------- fondo: nuestros azulejos y madera, con la luz del paso ----------
export const FondoColor: React.FC<{ t: number; color: string }> = ({ t, color }) => {
  const claro = mezcla(color, "#FFFFFF", 0.45);
  const R = rnd(21);
  const motas = Array.from({ length: 16 }, () => ({ x: R() * 1080, y0: R() * TOPE, v: 18 + R() * 30, r: 4 + R() * 9, f: R() * 6 }));
  return (
    <g>
      <FondoFrente luz={{ x: 540, y: TOPE - 380 }} />
      <defs>
        <linearGradient id="tinte" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.78" />
          <stop offset={String(TOPE / 1920)} stopColor={color} stopOpacity="0.38" />
          <stop offset={String(TOPE / 1920)} stopColor={color} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="foco" cx="0.5" cy={String((TOPE - 380) / 1920)} r="0.42">
          <stop offset="0" stopColor={claro} stopOpacity="0.75" />
          <stop offset="0.6" stopColor={color} stopOpacity="0.18" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </radialGradient>
        <linearGradient id="borde" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={claro} stopOpacity="0.35" />
          <stop offset="1" stopColor={claro} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={1080} height={TOPE} fill="url(#tinte)" />
      <rect width={1080} height={TOPE} fill="url(#foco)" />
      {motas.map((m, i) => {
        const y = ((m.y0 - t * m.v) % TOPE + TOPE) % TOPE;
        return <circle key={i} cx={m.x + 14 * Math.sin(t * 0.8 + m.f)} cy={y} r={m.r} fill={claro} opacity={0.18 + 0.12 * Math.sin(t * 2 + m.f)} />;
      })}
      <rect y={TOPE} width={1080} height={90} fill="url(#borde)" />
      {/* tablas de la mesa en perspectiva (fugan hacia el centro de la pared) */}
      {Array.from({ length: 13 }, (_, i) => {
        const x = -540 + i * 180;
        return <line key={`tb${i}`} x1={540 + (x - 540) * 0.22} y1={TOPE + 50} x2={x} y2={1920} stroke="#3E2615" strokeWidth={5} opacity={0.35} />;
      })}
      <rect y={TOPE + 50} width={1080} height={1920 - TOPE - 50} fill="url(#sombraMesa)" />
      <defs>
        <linearGradient id="sombraMesa" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.25" />
          <stop offset="0.35" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </linearGradient>
      </defs>
    </g>
  );
};

// ---------- subtítulos arriba: la palabra que se dice va en una píldora verde ----------
type Pal = { txt: string; clave: boolean; s: number };
type Trozo = { s: number; e: number; pal: Pal[] };
const MAX_LETRAS = 30, MAX_PAL = 6;
const TROZOS: Trozo[] = (() => {
  const out: Trozo[] = [];
  for (const l of LINEAS) {
    if (l.nosub || !l.txt?.trim()) continue;
    let clave = false;
    const ws = l.txt.replace(/\s+/g, " ").trim().split(" ");
    const pal: Pal[] = ws.map((w) => {
      if (w.startsWith("*") || w.startsWith("¿*")) clave = true;
      const p = { txt: w.replace(/\*/g, ""), clave, s: 0 };
      if (w.replace(/[.,!?…:;»"]+$/, "").endsWith("*")) clave = false;
      return p;
    });
    const ts = palabras(l.id);
    if (ts.length === pal.length) pal.forEach((p, i) => (p.s = ts[i][0]));
    else {
      const tot = pal.reduce((a, p) => a + p.txt.length + 1, 0);
      let acc = 0;
      pal.forEach((p) => { p.s = l.s + ((l.e - l.s) * acc) / tot; acc += p.txt.length + 1; });
    }
    let cur: Pal[] = [];
    const cierra = () => { if (cur.length) out.push({ s: cur[0].s, e: l.e, pal: cur }); cur = []; };
    pal.forEach((p, i) => {
      const letras = cur.reduce((a, q) => a + q.txt.length + 1, 0) + p.txt.length;
      if (cur.length && (letras > MAX_LETRAS || cur.length >= MAX_PAL)) cierra();
      cur.push(p);
      const fin = /[,.;:?!…]$/.test(p.txt) && cur.length >= 2 && i < pal.length - 2;
      if (fin) cierra();
    });
    cierra();
  }
  out.forEach((x, i) => { const sig = out[i + 1]; x.e = sig ? Math.min(sig.s, Math.max(x.e, x.pal[x.pal.length - 1].s + 0.4) + 0.5) : x.e + 0.6; });
  return out;
})();

export const SubsArriba: React.FC<{ t: number; y?: number }> = ({ t, y = 200 }) => {
  const i = TROZOS.findIndex((x) => t >= x.s - 0.04 && t < x.e);
  const c = TROZOS[i];
  if (!c) return null;
  const entra = outC(k(t, c.s - 0.04, c.s + 0.14));
  const actual = c.pal.reduce((a, p, j) => (t >= p.s - 0.03 ? j : a), -1);
  return (
    <div key={i} style={{ position: "absolute", left: 50, top: y, width: 980, display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", rowGap: 6,
      fontFamily: FONT_SANS, fontWeight: 700, fontSize: 66, lineHeight: 1.12, letterSpacing: -0.5, transform: `translateY(${(1 - entra) * -16}px)`, opacity: entra, willChange: "transform", isolation: "isolate" }}>
      {c.pal.map((p, j) => {
        const u = k(t, p.s - 0.05, p.s + 0.1), es = j === actual;
        if (t < p.s - 0.05) return <span key={j} style={{ margin: "0 7px", padding: "2px 14px", visibility: "hidden" }}>{p.txt}</span>;
        return (
          <span key={j} style={{ margin: "0 7px", padding: "2px 14px", borderRadius: 18, display: "inline-block",
            transform: `scale(${lerp(0.75, 1, io(u)) * (es ? 1.06 : 1)})`,
            background: es ? C.verde : "transparent", color: es ? C.tinta : p.clave ? C.verde : "#FFFFFF",
            boxShadow: es ? `0 6px 0 ${C.tinta}` : "none",
            WebkitTextStroke: es ? "0px" : `9px ${C.tinta}`, paintOrder: "stroke fill",
            textShadow: es ? "none" : "0 4px 14px rgba(0,0,0,.45)" }}>{p.txt}</span>
        );
      })}
    </div>
  );
};
