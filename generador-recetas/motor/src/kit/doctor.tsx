// DR. Salud: el presentador de plastilina de todos los videos (lo pone el MOTOR, no lo dibuja Claude).
// Vista de frente, medio cuerpo. Parpadea, respira y mueve la boca con la voz (tiempos de Whisper).
import React from "react";
import { clamp, k, lerp, rnd } from "./util";
import { LINEAS, palabras } from "./tiempo";

export const DR = {
  piel: "#F1B48C", pielSombra: "#D98F66", pielLuz: "#FAD0AE", mejilla: "#F08C7A",
  pelo: "#5B3A24", peloLuz: "#7A5134", ceja: "#4A2E1C",
  bata: "#F6F3EC", bataSombra: "#D9D3C6", camisa: "#C8EE3A", camisaSombra: "#A2C92A",
  esteto: "#2E6A6E", acero: "#C9CED5", ojo: "#FFFFFF", pupila: "#2A1D17", boca: "#6B2430", lengua: "#E2707A", diente: "#FFFDF6",
};

/** cuánto abre la boca en t (0..1): sigue las palabras medidas; si no hay, sílabas mientras habla */
export const bocaEn = (t: number): number => {
  const l = LINEAS.find((x) => t >= x.s - 0.03 && t < x.e + 0.05);
  if (!l) return 0;
  const p = palabras(l.id);
  if (p.length) {
    const w = p.find(([s, e]) => t >= s && t < Math.max(e, s + 0.12));
    if (!w) return 0.08;
    const [s, e] = w, d = Math.max(0.12, e - s);
    const sil = Math.max(1, Math.round(d / 0.16));
    return 0.25 + 0.75 * Math.abs(Math.sin(((t - s) / d) * Math.PI * sil));
  }
  return 0.2 + 0.8 * Math.abs(Math.sin((t - l.s) * Math.PI * 6.2));
};

/** parpadeo: 1 = abierto. Fijo por semilla, cada ~3 s */
const PARPADEOS = (() => { const R = rnd(42), out: number[] = []; let x = 0.8; while (x < 300) { out.push(x); x += 2.2 + R() * 2.4; } return out; })();
const ojoAbierto = (t: number) => { for (const b of PARPADEOS) { if (t >= b && t < b + 0.16) return 1 - Math.sin(((t - b) / 0.16) * Math.PI); if (b > t) break; } return 1; };

export type Gesto = "saluda" | "senala" | "pulgar" | "explica";

/** Mano de plastilina de frente (4 dedos gorditos). Origen en la muñeca, dedos hacia arriba. */
const ManoFrente: React.FC<{ gesto: Gesto; t: number }> = ({ gesto, t }) => {
  const P = DR.piel, S = DR.pielSombra;
  const dedo = (x: number, L: number, a: number, w = 30, cerrado = false) => (
    <g transform={`translate(${x} -40) rotate(${a})`}>
      <rect x={-w / 2} y={cerrado ? -26 : -L} width={w} height={cerrado ? 40 : L + 14} rx={w / 2} fill={P} stroke={S} strokeWidth={3} />
      {!cerrado && <ellipse cx={-w * 0.18} cy={-L + 16} rx={w * 0.16} ry={10} fill={DR.pielLuz} opacity={0.8} />}
    </g>
  );
  const puno = gesto === "pulgar" || gesto === "senala";
  return (
    <g>
      {dedo(-36, 70, -14, 30, puno)}
      {dedo(-10, 82, -4, 31, puno && gesto !== "senala")}
      {dedo(16, 78, 6, 30, puno)}
      {dedo(40, 62, 16, 27, puno)}
      {gesto === "senala" && dedo(-10, 92, -4, 31)}
      <path d="M-58 -50 C-62 -10 -54 26 -36 40 L36 40 C54 26 62 -10 58 -50 C30 -66 -30 -66 -58 -50Z" fill={P} stroke={S} strokeWidth={3} />
      {/* pulgar */}
      <g transform={gesto === "pulgar" ? "translate(-30 -60) rotate(-8)" : "translate(-56 -8) rotate(-50)"}>
        <rect x={-15} y={-62} width={30} height={74} rx={15} fill={P} stroke={S} strokeWidth={3} />
        <ellipse cx={-4} cy={-46} rx={5} ry={9} fill={DR.pielLuz} opacity={0.8} />
      </g>
      <path d="M-30 -30 q10 -6 20 0" fill="none" stroke={S} strokeWidth={3} strokeLinecap="round" opacity={0.6} />
      {void t}
    </g>
  );
};

/** DR. Salud. x, y = centro de la base del busto; s = escala (1 ≈ 620 px de ancho y 760 de alto). */
export const DrSalud: React.FC<{ t: number; x: number; y: number; s?: number; gesto?: Gesto; mira?: number }> = ({ t, x, y, s = 1, gesto = "explica", mira = 0 }) => {
  const resp = Math.sin(t * 2.4) * 6;
  const inclina = Math.sin(t * 1.3) * 2.2;
  const boca = clamp(bocaEn(t));
  const ojo = ojoAbierto(t);
  const pX = mira * 9;
  // brazo con gesto
  const saludo = gesto === "saluda" ? Math.sin(t * 9) * 14 : 0;
  const brazoRot = gesto === "saluda" ? -150 + saludo : gesto === "senala" ? -125 : gesto === "pulgar" ? -160 : -168 + Math.sin(t * 3) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter="url(#plastilinaDr)">
      {/* sombra en el suelo */}
      <ellipse cx={0} cy={-8} rx={300} ry={30} fill="#2b2f3a" opacity={0.18} />
      <g transform={`translate(0 ${resp * 0.4})`}>
        {/* cuerpo: bata */}
        <path d="M-300 0 C-300 -170 -260 -300 -150 -330 L150 -330 C260 -300 300 -170 300 0 Z" fill={DR.bata} stroke={DR.bataSombra} strokeWidth={5} />
        {/* camisa verde lima en V */}
        <path d="M-78 -330 L0 -170 L78 -330 Z" fill={DR.camisa} stroke={DR.camisaSombra} strokeWidth={4} />
        {/* solapas */}
        <path d="M-150 -330 L-78 -330 L0 -170 L-40 -60 L-120 -230 Z" fill={DR.bata} stroke={DR.bataSombra} strokeWidth={5} />
        <path d="M150 -330 L78 -330 L0 -170 L40 -60 L120 -230 Z" fill={DR.bata} stroke={DR.bataSombra} strokeWidth={5} />
        {/* botones */}
        {[-40, 20].map((b) => <circle key={b} cx={0} cy={b - 60} r={11} fill={DR.bataSombra} />)}
        {/* bolsillo con hoja */}
        <path d="M150 -150 h90 v78 q-45 16 -90 0 Z" fill={DR.bata} stroke={DR.bataSombra} strokeWidth={4} />
        <path d="M178 -150 q-6 -50 28 -72 q14 40 -16 72 Z" fill="#5FB54F" stroke="#3F8F3B" strokeWidth={3} />
        {/* gafete */}
        <rect x={-250} y={-210} width={120} height={58} rx={12} fill={DR.camisa} stroke={DR.camisaSombra} strokeWidth={3} />
        <text x={-190} y={-173} textAnchor="middle" fontFamily="RcGrotesk, Arial" fontWeight={700} fontSize={24} fill="#2E4A10">DR. SALUD</text>
        {/* estetoscopio */}
        <path d="M-95 -330 C-120 -230 -70 -130 0 -120 C70 -130 120 -230 95 -330" fill="none" stroke={DR.esteto} strokeWidth={14} strokeLinecap="round" />
        <circle cx={0} cy={-112} r={22} fill={DR.acero} stroke="#8F969F" strokeWidth={4} />
        <circle cx={-4} cy={-116} r={8} fill="#EEF1F4" />
        {/* brazo derecho (de él) en reposo, a la izquierda de la imagen */}
        <path d="M-250 -260 C-300 -200 -310 -90 -290 -10" fill="none" stroke={DR.bataSombra} strokeWidth={6} />
        {/* brazo con gesto (izquierda de él, derecha de la imagen) */}
        <g transform={`translate(235 -270) rotate(${brazoRot})`}>
          <rect x={-52} y={-10} width={104} height={240} rx={52} fill={DR.bata} stroke={DR.bataSombra} strokeWidth={5} />
          <rect x={-50} y={190} width={100} height={36} rx={18} fill={DR.camisa} stroke={DR.camisaSombra} strokeWidth={3} />
          <g transform="translate(0 280) rotate(180)"><ManoFrente gesto={gesto} t={t} /></g>
        </g>
      </g>
      {/* cabeza */}
      <g transform={`translate(0 ${-330 + resp}) rotate(${inclina})`}>
        <rect x={-58} y={-60} width={116} height={80} rx={30} fill={DR.piel} stroke={DR.pielSombra} strokeWidth={4} />
        {/* orejas */}
        <ellipse cx={-175} cy={-190} rx={34} ry={46} fill={DR.piel} stroke={DR.pielSombra} strokeWidth={5} />
        <ellipse cx={175} cy={-190} rx={34} ry={46} fill={DR.piel} stroke={DR.pielSombra} strokeWidth={5} />
        <path d="M-180 -205 q12 15 0 30 M180 -205 q-12 15 0 30" fill="none" stroke={DR.pielSombra} strokeWidth={6} strokeLinecap="round" />
        {/* cara */}
        <path d="M-180 -210 C-185 -340 -110 -400 0 -400 C110 -400 185 -340 180 -210 C178 -110 110 -40 0 -40 C-110 -40 -178 -110 -180 -210 Z" fill={DR.piel} stroke={DR.pielSombra} strokeWidth={5} />
        <ellipse cx={-70} cy={-320} rx={60} ry={26} fill={DR.pielLuz} opacity={0.55} transform="rotate(-18 -70 -320)" />
        {/* pelo con tupé */}
        <path d="M-182 -230 C-200 -330 -150 -420 -40 -432 C40 -470 150 -440 176 -360 C196 -300 186 -250 180 -228 C160 -300 120 -330 60 -336 C20 -300 -60 -310 -110 -330 C-150 -310 -170 -270 -182 -230 Z" fill={DR.pelo} stroke="#3E2616" strokeWidth={5} />
        <path d="M-40 -432 C-10 -480 70 -486 96 -446 C60 -458 20 -450 -10 -420 Z" fill={DR.pelo} stroke="#3E2616" strokeWidth={4} />
        <path d="M-120 -380 q60 -40 130 -30 M20 -420 q60 -10 110 30" fill="none" stroke={DR.peloLuz} strokeWidth={10} strokeLinecap="round" opacity={0.8} />
        {/* cejas */}
        <path d={`M-118 ${-290 - boca * 6} q42 -26 84 -4`} fill="none" stroke={DR.ceja} strokeWidth={18} strokeLinecap="round" />
        <path d={`M34 ${-294 - boca * 6} q42 -22 84 4`} fill="none" stroke={DR.ceja} strokeWidth={18} strokeLinecap="round" />
        {/* ojos */}
        {[-76, 76].map((ox) => (
          <g key={ox} transform={`translate(${ox} -238)`}>
            <ellipse rx={44} ry={50 * Math.max(0.08, ojo)} fill={DR.ojo} stroke={DR.pielSombra} strokeWidth={4} />
            {ojo > 0.3 && <>
              <circle cx={pX + 4} cy={6} r={20} fill={DR.pupila} />
              <circle cx={pX + 11} cy={-2} r={7} fill="#FFFFFF" />
            </>}
            <path d={`M-46 ${-50 * ojo + 6} q46 -14 92 0`} fill="none" stroke={DR.pielSombra} strokeWidth={6} strokeLinecap="round" opacity={0.7} />
          </g>
        ))}
        {/* nariz */}
        <ellipse cx={0} cy={-176} rx={36} ry={30} fill={DR.piel} stroke={DR.pielSombra} strokeWidth={5} />
        <ellipse cx={-10} cy={-186} rx={12} ry={8} fill={DR.pielLuz} />
        {/* mejillas */}
        <ellipse cx={-122} cy={-158} rx={30} ry={18} fill={DR.mejilla} opacity={0.45} />
        <ellipse cx={122} cy={-158} rx={30} ry={18} fill={DR.mejilla} opacity={0.45} />
        {/* boca: sonrisa ancha que se abre al hablar */}
        <g transform="translate(0 -118)">
          {(() => {
            const a = lerp(8, 54, boca), w = 92;
            const d = `M${-w} -6 C${-w * 0.6} ${a * 0.4 + 6} ${-w * 0.3} ${a + 10} 0 ${a + 10} C${w * 0.3} ${a + 10} ${w * 0.6} ${a * 0.4 + 6} ${w} -6 C${w * 0.5} 4 ${-w * 0.5} 4 ${-w} -6 Z`;
            return (
              <g>
                <path d={d} fill={DR.boca} stroke={DR.pielSombra} strokeWidth={5} strokeLinejoin="round" />
                <path d={`M${-w * 0.7} -1 C${-w * 0.3} 8 ${w * 0.3} 8 ${w * 0.7} -1 L${w * 0.6} ${6 + a * 0.18} C${w * 0.2} ${12 + a * 0.18} ${-w * 0.2} ${12 + a * 0.18} ${-w * 0.6} ${6 + a * 0.18} Z`} fill={DR.diente} />
                {boca > 0.35 && <ellipse cx={0} cy={a + 2} rx={w * 0.38} ry={a * 0.28} fill={DR.lengua} />}
              </g>
            );
          })()}
        </g>
      </g>
    </g>
  );
};

/** Capa del motor: el DR. Salud aparece grande en el gancho, pequeño en la esquina durante los pasos y grande otra vez en el cierre. */
export const Presentador: React.FC<{ t: number; ini: [number, number]; fin: [number, number]; total: number }> = ({ t, ini, fin, total }) => {
  const enGancho = t < ini[1], enCierre = t >= fin[0];
  const grande = enGancho ? 1 - k(t, ini[1] - 0.4, ini[1]) : enCierre ? k(t, fin[0], fin[0] + 0.45) : 0;
  const entra = k(t, 0, 0.35);
  const s = lerp(0.52, 0.8, grande);
  const x = lerp(220, 300, grande);
  const y = 1920 + 10 + (1 - entra) * 500;
  const gesto: Gesto = enGancho ? (t < 1.6 ? "saluda" : "explica") : enCierre ? (t > total - 1.6 ? "pulgar" : "saluda") : "senala";
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <defs><PlastilinaFiltro id="plastilinaDr" /></defs>
      <DrSalud t={t} x={x} y={y} s={s} gesto={gesto} mira={enGancho || enCierre ? 0 : 1} />
    </svg>
  );
};

/** Filtro de plastilina: relieve suave en los bordes (luz arriba a la izquierda) y textura mate de huellas. */
export const PlastilinaFiltro: React.FC<{ id: string; fuerza?: number }> = ({ id, fuerza = 1 }) => (
  <filter id={id} x="-10%" y="-10%" width="120%" height="120%" colorInterpolationFilters="sRGB">
    <feGaussianBlur in="SourceAlpha" stdDeviation={7} result="alfa" />
    <feSpecularLighting in="alfa" surfaceScale={6 * fuerza} specularConstant={0.55} specularExponent={16} lightingColor="#FFF6E8" result="brillo">
      <fePointLight x={-3000} y={-4000} z={3500} />
    </feSpecularLighting>
    <feComposite in="brillo" in2="SourceAlpha" operator="in" result="brilloDentro" />
    <feTurbulence type="fractalNoise" baseFrequency={0.09} numOctaves={3} seed={7} result="ruido" />
    <feDiffuseLighting in="ruido" surfaceScale={2.2 * fuerza} diffuseConstant={1} lightingColor="#FFFFFF" result="luzRuido">
      <feDistantLight azimuth={225} elevation={65} />
    </feDiffuseLighting>
    <feComponentTransfer in="luzRuido" result="huellas">
      <feFuncR type="linear" slope={0.28} intercept={0.76} />
      <feFuncG type="linear" slope={0.28} intercept={0.76} />
      <feFuncB type="linear" slope={0.28} intercept={0.76} />
    </feComponentTransfer>
    <feBlend in="SourceGraphic" in2="huellas" mode="multiply" result="texturado" />
    <feComposite in="texturado" in2="SourceAlpha" operator="in" result="tex" />
    <feComposite in="brilloDentro" in2="tex" operator="arithmetic" k1={0} k2={0.5} k3={1} k4={0} />
  </filter>
);
