// MOTOR (no lo dibuja Claude): la parte «en qué te ayuda», con el estilo de los grandes canales de ciencia animada.
// Formas planas con sombra en media luna y borde de luz, órganos con cara, etiquetas que saltan en su palabra,
// partículas del nutriente que viajan del alimento al órgano y fondos en degradado. Sin filtro de plastilina (rinde rápido).
import React from "react";
import { Ing } from "./ingredientes";
import { FONT_SANS, backOut, clamp, io, k, lerp, outC, pop } from "./util";

export type Organo =
  | "corazon" | "rinones" | "higado" | "estomago" | "intestino" | "pulmones" | "cerebro" | "huesos"
  | "piel" | "ojos" | "garganta" | "sangre" | "musculo" | "defensas" | "energia";

export const ORGANOS: Record<Organo, { nombre: string; color: string; fondo: [string, string]; pos: [number, number]; zoom: number }> = {
  corazon: { nombre: "CORAZÓN", color: "#E2464F", fondo: ["#5A1236", "#D2456B"], pos: [565, 560], zoom: 2.6 },
  rinones: { nombre: "RIÑONES", color: "#C24A4E", fondo: ["#1E2A6E", "#4A6BE0"], pos: [540, 720], zoom: 2.3 },
  higado: { nombre: "HÍGADO", color: "#9E3D35", fondo: ["#3A1858", "#9A3FC9"], pos: [500, 650], zoom: 2.4 },
  estomago: { nombre: "ESTÓMAGO", color: "#EE8C88", fondo: ["#6A2A10", "#F08A3C"], pos: [590, 665], zoom: 2.5 },
  intestino: { nombre: "INTESTINO", color: "#F0A3A0", fondo: ["#0E4A44", "#2FB59E"], pos: [540, 790], zoom: 2.2 },
  pulmones: { nombre: "PULMONES", color: "#F28E9C", fondo: ["#0F3A6A", "#38A8E0"], pos: [540, 545], zoom: 2.0 },
  cerebro: { nombre: "CEREBRO", color: "#F4A7BA", fondo: ["#2A1660", "#7A4BE8"], pos: [540, 300], zoom: 2.8 },
  huesos: { nombre: "HUESOS", color: "#F4ECD8", fondo: ["#13405C", "#3D8FC0"], pos: [480, 1020], zoom: 2.2 },
  piel: { nombre: "PIEL", color: "#F1B48C", fondo: ["#6A3A12", "#E8A04A"], pos: [395, 620], zoom: 2.6 },
  ojos: { nombre: "OJOS", color: "#FFFFFF", fondo: ["#0E3C58", "#2E9AD0"], pos: [540, 290], zoom: 3.2 },
  garganta: { nombre: "GARGANTA", color: "#EE8C96", fondo: ["#5A1A3E", "#E0607E"], pos: [540, 420], zoom: 3.0 },
  sangre: { nombre: "SANGRE", color: "#D63A3F", fondo: ["#4A0E1E", "#C8324A"], pos: [600, 560], zoom: 2.4 },
  musculo: { nombre: "MÚSCULOS", color: "#E0605A", fondo: ["#5A1E12", "#E86A3A"], pos: [700, 600], zoom: 2.4 },
  defensas: { nombre: "DEFENSAS", color: "#5BB8E8", fondo: ["#0C2E5A", "#2F7FE0"], pos: [540, 600], zoom: 2.0 },
  energia: { nombre: "ENERGÍA", color: "#8BD14A", fondo: ["#173E12", "#4CAF3A"], pos: [540, 600], zoom: 2.0 },
};
export const esOrgano = (x: unknown): x is Organo => typeof x === "string" && x in ORGANOS;

/* ───────── luz plana: color + media luna de sombra + borde de luz (como F.blob) ───────── */
const oscurece = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.round(clamp(f < 0 ? v * (1 + f) : v + (255 - v) * f, 0, 255));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
};
export const Blob: React.FC<{ id: string; d: string; color: string; sombra?: number }> = ({ id, d, color, sombra = 22 }) => (
  <g>
    <defs><clipPath id={`bl-${id}`}><path d={d} /></clipPath></defs>
    <path d={d} fill={oscurece(color, -0.28)} />
    <g clipPath={`url(#bl-${id})`}>
      <path d={d} fill={color} transform={`translate(${-sombra} ${-sombra * 0.8})`} />
      <path d={d} fill="none" stroke={oscurece(color, 0.55)} strokeWidth={10} opacity={0.7} transform={`translate(${sombra * 0.35} ${sombra * 0.3})`} />
    </g>
  </g>
);

/* ───────── cara: ojos y boca en cualquier cosa ───────── */
export const Cara: React.FC<{ x: number; y: number; s?: number; feliz: number; t: number }> = ({ x, y, s = 1, feliz, t }) => {
  const parpadeo = ((t * 0.9) % 3.1) < 0.12 ? 0.15 : 1;
  const preocupa = 1 - feliz;
  const boca = feliz > 0.5
    ? <path d={`M-34 6 Q0 ${30 + 14 * feliz} 34 6 Q0 ${16 + 6 * feliz} -34 6Z`} fill="#3A1020" />
    : <path d={`M-26 20 Q0 ${4 - 8 * preocupa} 26 20`} fill="none" stroke="#3A1020" strokeWidth={7} strokeLinecap="round" />;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[-1, 1].map((l) => (
        <g key={l} transform={`translate(${l * 34} -22)`}>
          <ellipse rx={20} ry={24 * parpadeo} fill="#FFFFFF" />
          <circle cx={4} cy={2} r={11 * Math.min(1, parpadeo * 1.4)} fill="#2A1020" />
          <circle cx={8} cy={-4} r={3.5} fill="#FFFFFF" opacity={parpadeo > 0.5 ? 1 : 0} />
          {/* cejas: inclinadas si está preocupado */}
          <path d={`M-18 ${-34 - 4 * feliz} L18 ${-34 - 4 * feliz + l * -10 * preocupa}`} stroke="#3A1020" strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}
      <g transform="translate(0 18)">{boca}</g>
      {feliz > 0.6 && [-1, 1].map((l) => <ellipse key={l} cx={l * 62} cy={14} rx={16} ry={9} fill="#FF6F8E" opacity={0.45 * (feliz - 0.6) / 0.4} />)}
    </g>
  );
};

/* ───────── los órganos (centrados en 0,0, unos 340 px) ───────── */
const CORAZON = "M0 130 C-150 40 -180 -60 -118 -116 C-64 -160 -12 -128 0 -84 C12 -128 64 -160 118 -116 C180 -60 150 40 0 130Z";
const FRIJOL = "M-62 -110 C-6 -136 58 -96 62 -30 C66 20 18 14 24 46 C30 80 52 96 28 120 C-6 150 -74 120 -82 40 C-90 -30 -96 -94 -62 -110Z";
const HIGADO = "M-190 -40 C-196 -120 -70 -136 40 -124 C130 -114 190 -96 186 -56 C182 -6 96 34 10 60 C-80 88 -186 60 -190 -40Z";
const ESTOMAGO = "M-36 -160 C-36 -96 -124 -72 -124 18 C-124 120 -12 156 68 122 C136 92 148 22 112 -12 C80 -44 36 -22 26 -66 C20 -100 26 -136 26 -160Z";
const PULMON = "M-20 -120 C-60 -130 -150 -60 -160 40 C-168 120 -120 150 -60 140 C-24 134 -14 110 -14 70 L-14 -90 C-14 -110 -16 -118 -20 -120Z";
const CEREBRO = "M-170 10 C-176 -80 -100 -150 -10 -150 C90 -150 176 -90 172 0 C170 70 120 110 40 112 C0 130 -60 130 -100 110 C-150 90 -168 60 -170 10Z";
const HUESO = "M-150 -40 a42 42 0 1 1 46 -30 L104 -70 a42 42 0 1 1 46 30 a42 42 0 1 1 -46 30 L-104 30 a42 42 0 1 1 -46 -30Z";
const MUSCULO = "M-180 60 C-180 -10 -150 -40 -100 -40 C-60 -140 40 -150 80 -80 C110 -130 170 -110 180 -60 C190 -10 160 30 120 40 C40 80 -60 90 -180 60Z";
const ESCUDO = "M0 -150 C60 -120 110 -118 150 -120 C150 20 110 110 0 160 C-110 110 -150 20 -150 -120 C-110 -118 -60 -120 0 -150Z";

export const DibujoOrgano: React.FC<{ o: Organo; t: number; feliz: number }> = ({ o, t, feliz }) => {
  const c = ORGANOS[o].color;
  const late = 1 + Math.max(0, Math.sin(t * 7)) * 0.04 * (o === "corazon" ? 1 : 0);
  switch (o) {
    case "corazon":
      return (
        <g transform={`scale(${late})`}>
          <path d="M-40 -110 C-40 -170 -10 -190 30 -190" fill="none" stroke="#C23845" strokeWidth={34} strokeLinecap="round" />
          <path d="M40 -120 L40 -180" stroke="#5B7BE0" strokeWidth={28} strokeLinecap="round" />
          <Blob id="cor" d={CORAZON} color={c} />
          <Cara x={0} y={10} s={1.05} feliz={feliz} t={t} />
        </g>
      );
    case "rinones":
      return (
        <g>
          {[-1, 1].map((l) => (
            <g key={l} transform={`translate(${l * 120} 0) scale(${l} 1)`}>
              <path d="M24 50 C60 90 70 150 60 200" fill="none" stroke="#E8C870" strokeWidth={14} strokeLinecap="round" />
              <Blob id={`rin${l}`} d={FRIJOL} color={c} />
              <g transform="scale(-1 1)"><Cara x={10} y={6} s={0.62} feliz={feliz} t={t + l} /></g>
            </g>
          ))}
        </g>
      );
    case "higado":
      return (
        <g>
          <ellipse cx={40} cy={60} rx={34} ry={46} fill="#6FB44A" />
          <Blob id="hig" d={HIGADO} color={c} />
          <path d="M20 -120 C30 -40 20 20 10 58" fill="none" stroke={oscurece(c, -0.4)} strokeWidth={6} opacity={0.5} />
          <Cara x={-40} y={-30} s={1} feliz={feliz} t={t} />
        </g>
      );
    case "estomago":
      return (<g><Blob id="est" d={ESTOMAGO} color={c} /><Cara x={-10} y={40} s={0.95} feliz={feliz} t={t} /></g>);
    case "intestino":
      return (
        <g>
          <Blob id="int" d="M-170 -120 Q-170 -160 -130 -160 L130 -160 Q170 -160 170 -120 L170 120 Q170 160 130 160 L-130 160 Q-170 160 -170 120Z" color={c} />
          <path d="M-120 -100 C-40 -140 40 -60 120 -100 M-120 -20 C-40 -60 40 20 120 -20 M-120 60 C-40 20 40 100 120 60" fill="none" stroke={oscurece(c, -0.25)} strokeWidth={16} strokeLinecap="round" />
          <Cara x={0} y={10} s={0.95} feliz={feliz} t={t} />
        </g>
      );
    case "pulmones":
      return (
        <g transform={`scale(${1 + Math.sin(t * 2.2) * 0.04})`}>
          <path d="M0 -190 L0 -90 M0 -90 L-40 -60 M0 -90 L40 -60" stroke="#E7D6CF" strokeWidth={26} strokeLinecap="round" fill="none" />
          <g transform="translate(-24 20)"><Blob id="pul1" d={PULMON} color={c} /></g>
          <g transform="translate(24 20) scale(-1 1)"><Blob id="pul2" d={PULMON} color={c} /></g>
          <Cara x={0} y={40} s={0.85} feliz={feliz} t={t} />
        </g>
      );
    case "cerebro":
      return (
        <g>
          <Blob id="cer" d={CEREBRO} color={c} />
          <path d="M-120 -40 C-90 -80 -50 -30 -20 -70 C10 -110 50 -50 80 -90 M-130 40 C-90 0 -60 50 -20 10 C20 -30 60 40 120 0 M0 -150 C10 -80 -10 -20 0 110" fill="none" stroke={oscurece(c, -0.22)} strokeWidth={10} strokeLinecap="round" />
          <Cara x={0} y={20} s={0.95} feliz={feliz} t={t} />
        </g>
      );
    case "huesos":
      return (<g transform="rotate(-18)"><Blob id="hue" d={HUESO} color={c} sombra={14} /><Cara x={0} y={-4} s={0.7} feliz={feliz} t={t} /></g>);
    case "piel":
      return (
        <g>
          <rect x={-180} y={-120} width={360} height={260} rx={36} fill="#D9826A" />
          <rect x={-180} y={-120} width={360} height={110} rx={36} fill={c} />
          <rect x={-180} y={-40} width={360} height={30} fill={c} />
          {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={-140 + i * 56} cy={70 + Math.sin(t * 2 + i) * 10} r={16} fill="#9FD8F5" opacity={0.85} />)}
          <path d="M-150 -96 Q0 -116 150 -96" stroke="#FFFFFF" strokeWidth={8} opacity={0.6} fill="none" strokeLinecap="round" />
          <Cara x={0} y={-60} s={0.8} feliz={feliz} t={t} />
        </g>
      );
    case "ojos":
      return (
        <g>
          {[-1, 1].map((l) => (
            <g key={l} transform={`translate(${l * 120} 0)`}>
              <ellipse rx={100} ry={74} fill="#FFFFFF" stroke="#E7D6CF" strokeWidth={8} />
              <circle cx={Math.sin(t * 1.3) * 16} r={46} fill="#4B8BD6" />
              <circle cx={Math.sin(t * 1.3) * 16} r={22} fill="#1A1A2E" />
              <circle cx={Math.sin(t * 1.3) * 16 + 14} cy={-14} r={9} fill="#FFFFFF" />
            </g>
          ))}
          <path d={feliz > 0.5 ? "M-50 130 Q0 170 50 130" : "M-40 150 Q0 130 40 150"} stroke="#3A1020" strokeWidth={8} fill="none" strokeLinecap="round" />
        </g>
      );
    case "garganta":
      return (
        <g>
          <path d="M-110 -180 L-110 180 L110 180 L110 -180Z" fill="#F1B48C" />
          <path d="M-46 -180 C-56 -40 -56 60 -46 180 L46 180 C56 60 56 -40 46 -180Z" fill={c} />
          <path d="M-46 -180 C-56 -40 -56 60 -46 180" stroke={oscurece(c, -0.3)} strokeWidth={10} fill="none" />
          {Array.from({ length: 4 }, (_, i) => <ellipse key={i} cx={0} cy={-120 + i * 70} rx={30} ry={6} fill={oscurece(c, 0.4)} opacity={0.6} />)}
          <Cara x={0} y={-10} s={0.6} feliz={feliz} t={t} />
        </g>
      );
    case "sangre":
      return (
        <g>
          <rect x={-220} y={-110} width={440} height={220} rx={110} fill="#F2B8B0" />
          <rect x={-220} y={-80} width={440} height={160} rx={80} fill="#E57C78" opacity={0.5} />
          {Array.from({ length: 7 }, (_, i) => {
            const x = ((i * 90 + t * 120) % 520) - 260;
            return (
              <g key={i} transform={`translate(${x} ${Math.sin(i * 2.1) * 36})`}>
                <ellipse rx={34} ry={26} fill={c} />
                <ellipse rx={16} ry={10} fill={oscurece(c, -0.3)} />
              </g>
            );
          })}
          <g transform="translate(0 -6)"><circle r={60} fill={c} /><Cara x={0} y={4} s={0.55} feliz={feliz} t={t} /></g>
        </g>
      );
    case "musculo":
      return (<g transform={`rotate(${Math.sin(t * 3) * 3})`}><Blob id="mus" d={MUSCULO} color={c} /><Cara x={10} y={-10} s={0.85} feliz={feliz} t={t} /></g>);
    case "defensas":
      return (<g><Blob id="def" d={ESCUDO} color={c} /><path d="M0 -110 L0 120 M-110 -40 L110 -40" stroke="#FFFFFF" strokeWidth={10} opacity={0.35} /><Cara x={0} y={10} s={0.9} feliz={feliz} t={t} /></g>);
    case "energia": {
      const carga = 0.2 + 0.8 * feliz;
      return (
        <g>
          <rect x={-120} y={-170} width={240} height={340} rx={36} fill="#2B3A2A" />
          <rect x={-46} y={-200} width={92} height={40} rx={12} fill="#2B3A2A" />
          <rect x={-96} y={146 - 296 * carga} width={192} height={296 * carga} rx={20} fill={c} />
          <path d="M14 -100 L-40 20 L4 20 L-14 110 L46 -10 L2 -10Z" fill="#FFE45C" />
          <Cara x={0} y={70} s={0.7} feliz={feliz} t={t} />
        </g>
      );
    }
  }
};

/* ───────── la silueta de rayos X ───────── */
const Silueta: React.FC<{ resalta: Organo; t: number; brillo: number }> = ({ resalta, t, brillo }) => {
  const [ox, oy] = ORGANOS[resalta].pos;
  const linea = { fill: "#7FD6FF", opacity: 0.16, stroke: "#9EE3FF", strokeWidth: 5 } as const;
  return (
    <g>
      <circle cx={540} cy={300} r={105} {...linea} />
      <rect x={500} y={395} width={80} height={60} {...linea} />
      <path d="M380 450 Q540 420 700 450 L730 900 Q540 960 350 900Z" {...linea} />
      <path d="M380 460 Q300 470 290 560 L250 880 L300 890 L350 600Z" {...linea} />
      <path d="M700 460 Q780 470 790 560 L830 880 L780 890 L730 600Z" {...linea} />
      <path d="M390 900 L400 1200 L480 1200 L530 940Z" {...linea} />
      <path d="M690 900 L680 1200 L600 1200 L550 940Z" {...linea} />
      {/* costillas y columna, como en una radiografía */}
      {Array.from({ length: 5 }, (_, i) => <path key={i} d={`M450 ${500 + i * 44} Q540 ${480 + i * 44} 630 ${500 + i * 44}`} stroke="#BFEFFF" strokeWidth={6} fill="none" opacity={0.25} />)}
      <line x1={540} y1={460} x2={540} y2={900} stroke="#BFEFFF" strokeWidth={10} opacity={0.2} strokeDasharray="18 10" />
      <circle cx={ox} cy={oy} r={90 + Math.sin(t * 6) * 10} fill={ORGANOS[resalta].color} opacity={0.25 + 0.35 * brillo} />
      <circle cx={ox} cy={oy} r={130 + Math.sin(t * 6) * 14} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={0.5 * brillo} />
      <g transform={`translate(${ox} ${oy}) scale(0.32)`}><DibujoOrgano o={resalta} t={t} feliz={0} /></g>
    </g>
  );
};

/* ───────── etiquetas ───────── */
export const Tag: React.FC<{ texto: string; x: number; y: number; p: number; rot?: number; tam?: number }> = ({ texto, x, y, p, rot = -4, tam = 68 }) => {
  if (p <= 0) return null;
  const w = texto.length * tam * 0.68 + 60;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${p})`}>
      <rect x={-w / 2 + 8} y={-tam * 0.8 + 10} width={w} height={tam * 1.5} rx={10} fill="#000" opacity={0.25} />
      <rect x={-w / 2} y={-tam * 0.8} width={w} height={tam * 1.5} rx={10} fill="#FFD43B" />
      <text x={0} y={tam * 0.18} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={800} fontSize={tam} fill="#141414" dominantBaseline="middle">{texto}</text>
    </g>
  );
};
export const Pastilla: React.FC<{ texto: string; sub?: string; x: number; y: number; p: number; fondo?: string; tam?: number }> = ({ texto, sub, x, y, p, fondo = "#5B2BD6", tam = 52 }) => {
  if (p <= 0) return null;
  const largo = Math.max(texto.length * tam * 0.56, (sub?.length ?? 0) * tam * 0.36) + 80;
  const alto = sub ? tam * 2.3 : tam * 1.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`}>
      <rect x={-largo / 2} y={-alto / 2 + 8} width={largo} height={alto} rx={alto / 2} fill="#000" opacity={0.22} />
      <rect x={-largo / 2} y={-alto / 2} width={largo} height={alto} rx={alto / 2} fill={fondo} />
      {sub && <text x={0} y={-alto / 2 + tam * 0.72} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={600} fontSize={tam * 0.62} fill="#FFFFFF" opacity={0.85}>{sub}</text>}
      <text x={0} y={sub ? alto / 2 - tam * 0.45 : tam * 0.35} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={800} fontSize={tam} fill="#FFFFFF">{texto}</text>
    </g>
  );
};

/** parte una frase larga en 2 líneas para la pastilla */
const partir = (s: string, max = 24): [string, string?] => {
  if (s.length <= max) return [s];
  const pal = s.split(" ");
  let a = "";
  while (pal.length && (a + " " + pal[0]).trim().length <= Math.ceil(s.length / 2) + 3) a = (a + " " + pal.shift()).trim();
  return [a, pal.join(" ")];
};

const COLOR_NUTRIENTE = (n: string) => {
  const x = n.toLowerCase();
  if (x.includes("agua")) return "#7FD6FF";
  if (x.includes("potasio")) return "#FFD43B";
  if (x.includes("vitamina c")) return "#FF9F2E";
  if (x.includes("fibra")) return "#8BD14A";
  if (x.includes("hierro")) return "#C0504D";
  if (x.includes("calcio")) return "#FFFFFF";
  if (x.includes("prote")) return "#F2A65A";
  if (x.includes("omega")) return "#FFB36B";
  if (x.includes("magnesio")) return "#B48CFF";
  return "#FFE45C";
};

/** escena completa de beneficio: rayos X con el órgano encendido → primer plano del órgano con el nutriente llegando */
export const EscenaCuerpo: React.FC<{
  t: number; s: number; e: number; corte?: number;
  organo: Organo; nutriente?: string; efecto?: string; alimento?: string; primera?: boolean;
}> = ({ t, s, e, corte, organo, nutriente, efecto, alimento, primera }) => {
  const O = ORGANOS[organo];
  const dur = e - s;
  // fase A: rayos X (más corta si no es el primer beneficio); fase B: primer plano
  const a = corte ?? s + Math.min(primera ? 2.0 : 1.3, dur * (primera ? 0.42 : 0.3));
  const enB = t >= a;
  const id = `cu-${organo}`;
  if (!enB) {
    const u = k(t, s, a);
    const z = lerp(1, O.zoom * 0.55, io(u)) * (1 + 0.02 * Math.sin(t));
    const [ox, oy] = O.pos;
    const cx = lerp(540, ox, io(u)), cy = lerp(760, oy, io(u));
    return (
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <defs><linearGradient id={`${id}-x`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#081436" /><stop offset="1" stopColor="#123A6E" /></linearGradient></defs>
        <rect width={1080} height={1920} fill={`url(#${id}-x)`} />
        {Array.from({ length: 24 }, (_, i) => <circle key={i} cx={(i * 197) % 1080} cy={((i * 331) % 1920 + t * 20 * (1 + (i % 3))) % 1920} r={3 + (i % 4)} fill="#9EE3FF" opacity={0.25} />)}
        <g transform={`translate(540 760) scale(${z}) translate(${-cx} ${-cy})`}>
          <Silueta resalta={organo} t={t} brillo={k(t, s, s + 0.4)} />
        </g>
        <Tag texto={O.nombre} x={540} y={1060} p={pop(t, s + 0.15, 0.35)} />
      </svg>
    );
  }
  // fase B
  const u = k(t, a, e);
  const entra = backOut(k(t, a, a + 0.35));
  const feliz = io(k(t, a + (e - a) * 0.35, a + (e - a) * 0.55));
  const color = COLOR_NUTRIENTE(nutriente ?? "");
  const [fx, fy] = [210, 360];
  const [gx, gy] = [565, 700];
  const n = 22;
  const efectoP = pop(t, a + (e - a) * 0.5, 0.4);
  const [e1, e2] = partir(efecto ?? "");
  const cam = 1 + 0.06 * u;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <defs>
        <linearGradient id={`${id}-f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={O.fondo[0]} /><stop offset="1" stopColor={O.fondo[1]} /></linearGradient>
        <radialGradient id={`${id}-g`}><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} /><stop offset="1" stopColor="#FFFFFF" stopOpacity={0} /></radialGradient>
      </defs>
      <rect width={1080} height={1920} fill={`url(#${id}-f)`} />
      {Array.from({ length: 18 }, (_, i) => <circle key={i} cx={(i * 263) % 1080} cy={((i * 401) % 1920 - t * 18 * (1 + (i % 3)) + 1920) % 1920} r={10 + (i % 5) * 9} fill="#FFFFFF" opacity={0.06 + (i % 3) * 0.03} />)}
      <ellipse cx={540} cy={1760} rx={760} ry={260} fill="#FFFFFF" opacity={0.08} />
      <g transform={`translate(540 760) scale(${cam}) translate(-540 -760)`}>
        {/* foco suave y rayos detrás del órgano */}
        <circle cx={gx} cy={gy} r={420} fill={`url(#${id}-g)`} opacity={0.5 + 0.3 * feliz} />
        {feliz > 0.05 && Array.from({ length: 12 }, (_, i) => {
          const ang = (i / 12) * Math.PI * 2 + t * 0.4;
          return <path key={i} d={`M${gx} ${gy} L${gx + Math.cos(ang - 0.08) * 520} ${gy + Math.sin(ang - 0.08) * 520} L${gx + Math.cos(ang + 0.08) * 520} ${gy + Math.sin(ang + 0.08) * 520}Z`} fill="#FFFFFF" opacity={0.07 * feliz} />;
        })}
        {/* el alimento arriba a la izquierda, con su etiqueta del nutriente */}
        {alimento && <g transform={`translate(${fx} ${fy + Math.sin(t * 2) * 8}) scale(${1.7 * entra})`}><Ing tipo={alimento} x={0} y={0} s={1} /></g>}
        {/* el nutriente viaja en una curva hasta el órgano */}
        {Array.from({ length: n }, (_, i) => {
          const fase = ((t - a) * 0.75 + i / n) % 1;
          if (t - a < (i / n) * 1.0) return null;
          const q = outC(fase);
          const mx = (fx + gx) / 2 + 160, my = Math.min(fy, gy) - 40;
          const x = (1 - q) * (1 - q) * fx + 2 * (1 - q) * q * mx + q * q * gx;
          const y = (1 - q) * (1 - q) * fy + 2 * (1 - q) * q * my + q * q * gy;
          return <circle key={i} cx={x} cy={y} r={20 * (1 - q * 0.5)} fill={color} stroke="#FFFFFF" strokeWidth={3} opacity={Math.sin(fase * Math.PI)} />;
        })}
        <g transform={`translate(${gx} ${gy + Math.sin(t * 2.4) * 10}) scale(${1.7 * entra})`}>
          <DibujoOrgano o={organo} t={t} feliz={feliz} />
        </g>
        {feliz > 0.9 && Array.from({ length: 5 }, (_, i) => {
          const ang = i * 1.3 + 0.4, r = 300 + Math.sin(t * 3 + i) * 20;
          const sc = 0.6 + 0.4 * Math.sin(t * 5 + i);
          return <path key={i} transform={`translate(${gx + Math.cos(ang) * r} ${gy + Math.sin(ang) * r * 0.8}) scale(${sc})`} d="M0 -26 L7 -7 L26 0 L7 7 L0 26 L-7 7 L-26 0 L-7 -7Z" fill="#FFF6B0" />;
        })}
      </g>
      {nutriente && <Tag texto={nutriente.toUpperCase()} x={330} y={205} p={pop(t, a + 0.25, 0.35)} rot={-6} tam={58} />}
      <Tag texto={O.nombre} x={790} y={250} p={pop(t, a + 0.05, 0.3)} rot={4} tam={54} />
      {efecto && <Pastilla texto={e2 ? e2 : e1} sub={e2 ? e1 : undefined} x={540} y={1075} p={efectoP} tam={60} />}
    </svg>
  );
};

/** cuándo suena cada cosa de una escena de beneficio (para la mezcla del motor) */
export const sonidosCuerpo = (s: number, e: number, primera: boolean, corte?: number) => {
  const a = corte ?? s + Math.min(primera ? 2.0 : 1.3, (e - s) * (primera ? 0.42 : 0.3));
  return [
    { s: "whoosh" as const, t: s + 0.02, v: 0.8 },
    { s: "pop" as const, t: s + 0.15, v: 0.9 },
    { s: "whoosh" as const, t: a, v: 1 },
    { s: "pop" as const, t: a + 0.25, v: 0.9 },
    { s: "ding" as const, t: a + (e - a) * 0.5, v: 0.8 },
  ];
};
void clamp;
