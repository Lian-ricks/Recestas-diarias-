// Capa del cierre: cuando DR. Salud dice la línea "cta" sale una tarjeta con los iconos de GUARDAR y/o COMPARTIR
// (cada icono «se pulsa» en su palabra), y con la línea "pregunta" un bocadillo de comentario con las opciones «A o B».
// Va en la parte de arriba (y < 470) para no tapar al doctor ni los subtítulos.
import React from "react";
import { ESC, LINEAS, palabras } from "./tiempo";
import { C, FONT_SANS, clamp, k, pop } from "./util";

const limpio = (s: string) => s.replace(/\*/g, "").trim();
const GUARDA = /gu[aá]rd/i, COMPARTE = /m[aá]nd|compart|env[ií]a|p[aá]sa(lo|selo)|comp[aá]rte/i;

/** segundo en que se dice la primera palabra que cumple la regla (o el inicio de la línea) */
const momento = (l: { id: string; s: number; txt: string }, re: RegExp) => {
  const ws = limpio(l.txt).split(/\s+/), ts = palabras(l.id);
  const i = ws.findIndex((w) => re.test(w));
  return i >= 0 && ts[i] ? ts[i][0] : l.s;
};

const Marcador: React.FC<{ lleno: number }> = ({ lleno }) => (
  <g>
    <path d="M-34 -48 L34 -48 L34 52 L0 26 L-34 52 Z" fill={lleno > 0.5 ? C.verde : "none"} stroke="#fff" strokeWidth={10} strokeLinejoin="round" />
  </g>
);
const Avion: React.FC<{ vuela: number }> = ({ vuela }) => (
  <g transform={`translate(${vuela * 26} ${-vuela * 26})`}>
    <path d="M-48 4 L46 -42 L18 50 L4 14 Z" fill={vuela > 0.1 ? C.verde : "none"} stroke="#fff" strokeWidth={10} strokeLinejoin="round" />
    <path d="M4 14 L46 -42" stroke="#fff" strokeWidth={8} strokeLinecap="round" />
  </g>
);
const Burbuja: React.FC = () => (
  <g>
    <path d="M-46 -38 h92 a20 20 0 0 1 20 20 v40 a20 20 0 0 1 -20 20 h-50 l-26 24 v-24 h-16 a20 20 0 0 1 -20 -20 v-40 a20 20 0 0 1 20 -20 Z" fill="none" stroke="#fff" strokeWidth={10} strokeLinejoin="round" />
    {[-24, 0, 24].map((x) => <circle key={x} cx={x} cy={2} r={7} fill="#fff" />)}
  </g>
);

const Boton: React.FC<{ t: number; x: number; aparece: number; pulsa: number; texto: string; children: (u: number) => React.ReactNode }> = ({ t, x, aparece, pulsa, texto, children }) => {
  const p = pop(t, aparece, 0.35), u = clamp(k(t, pulsa, pulsa + 0.25));
  const latido = 1 + 0.18 * Math.sin(Math.PI * clamp(k(t, pulsa, pulsa + 0.3)));
  return (
    <g transform={`translate(${x} 0) scale(${p * latido})`} opacity={clamp(p)}>
      <circle r={92} fill={u > 0.5 ? "#2B3A1A" : "rgba(20,20,22,.78)"} stroke={u > 0.5 ? C.verde : "rgba(255,255,255,.6)"} strokeWidth={6} />
      {children(u)}
      <text y={150} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={44} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" letterSpacing={1}>{texto}</text>
    </g>
  );
};

export const CtaCierre: React.FC<{ t: number }> = ({ t }) => {
  const ult = ESC[ESC.length - 1]?.id;
  const ls = LINEAS.filter((l) => l.escena === ult);
  const cta = ls.find((l) => l.tipo === "cta"), preg = ls.find((l) => l.tipo === "pregunta");
  const fin = ESC[ESC.length - 1]?.e ?? 0;
  const out: React.ReactNode[] = [];

  if (cta && t >= cta.s - 0.15 && t < (preg ? preg.s - 0.1 : fin)) {
    const txt = limpio(cta.txt);
    const botones: { texto: string; pulsa: number; icono: (u: number) => React.ReactNode }[] = [];
    if (GUARDA.test(txt)) botones.push({ texto: "GUÁRDALO", pulsa: momento(cta, GUARDA), icono: (u) => <Marcador lleno={u} /> });
    if (COMPARTE.test(txt)) botones.push({ texto: "COMPÁRTELO", pulsa: momento(cta, COMPARTE), icono: (u) => <Avion vuela={u} /> });
    if (!botones.length) botones.push({ texto: "GUÁRDALO", pulsa: cta.s + 0.2, icono: (u) => <Marcador lleno={u} /> });
    const sep = 300, x0 = 540 - ((botones.length - 1) * sep) / 2;
    out.push(
      <g key="cta" transform="translate(0 220)">
        {botones.map((b, i) => (
          <Boton key={b.texto} t={t} x={x0 + i * sep} aparece={cta.s - 0.15 + i * 0.12} pulsa={b.pulsa} texto={b.texto}>{b.icono}</Boton>
        ))}
      </g>,
    );
  }

  if (preg && t >= preg.s - 0.15) {
    const txt = limpio(preg.txt);
    const m = txt.match(/¿([^?¿]+?)\s+o\s+([^?¿]+?)\?/i);
    const opciones = m ? [m[1], m[2]].map((s) => s.replace(/^(con|de|en|el|la|los|las)\s+/i, "").trim().toUpperCase()) : [];
    const ws = txt.split(/\s+/), ts = palabras(preg.id);
    const tiempoDe = (frag: string) => {
      const pal = frag.split(/\s+/).pop()!.toLowerCase();
      const i = ws.findIndex((w) => w.toLowerCase().replace(/[¿?,.!]/g, "") === pal.toLowerCase());
      return i >= 0 && ts[i] ? ts[i][0] : preg.s + 0.3;
    };
    const p = pop(t, preg.s - 0.15, 0.35);
    out.push(
      <g key="preg" opacity={clamp(p)}>
        <g transform={`translate(540 160) scale(${p})`}>
          <circle r={80} fill="rgba(20,20,22,.78)" stroke={C.verde} strokeWidth={6} />
          <Burbuja />
        </g>
        {opciones.map((o, i) => {
          const q = pop(t, tiempoDe(o) - 0.05, 0.3), w = Math.max(220, 60 + o.length * 30);
          const x = opciones.length === 2 ? (i ? 800 : 280) : 540;
          return (
            <g key={o} transform={`translate(${x} 360) scale(${q * 1.25})`} opacity={clamp(q)}>
              <rect x={-w / 2} y={-50} width={w} height={100} rx={50} fill={i ? "#F6EEDF" : C.verde} stroke={C.tinta} strokeWidth={6} />
              <text y={16} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={46} fill={C.tinta}>{o}</text>
            </g>
          );
        })}
        {opciones.length === 2 && <text x={540} y={380} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={60} fill="#fff" stroke={C.tinta} strokeWidth={8} paintOrder="stroke" opacity={pop(t, tiempoDe(opciones[0]), 0.3)}>o</text>}
      </g>,
    );
  }
  return <g>{out}</g>;
};
