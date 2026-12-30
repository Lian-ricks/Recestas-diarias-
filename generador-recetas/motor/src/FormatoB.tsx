// FORMATO B: composición sin presentador (ver formato/base.tsx). Las escenas del episodio dibujan TODO el vídeo,
// incluido el gancho y el cierre; aquí van el fondo de color, los barridos entre pasos, el bucle final, subtítulos y audio.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { T } from "./ep";
import { ESC, FPS, TOTAL, habla } from "./kit/tiempo";
import { io, k } from "./kit/util";
import { mezcla } from "./kit/frente";
import { DY, FondoColor, SubsArriba } from "./formato/base";
import type { Sfx } from "./Video";
import * as EP from "./actual";

const ep = EP as unknown as {
  ESCENAS: Record<string, React.FC<{ t: number }>>; SONIDOS?: { s: Sfx; t: number; v?: number }[];
  COLORES?: Record<string, string>; CORTE_SECO?: string[];
};
const NIVEL = { musica: 0.055, sfx: 0.2 };
const fr = (s: number) => Math.max(0, Math.round(s * FPS));
const FIN = TOTAL / FPS;
const BARRIDO = 0.3, BUCLE = 0.5;

const useFuentes = () => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    const fs = [
      new FontFace("RcGrotesk", `url(${staticFile("fuentes/SpaceGrotesk.ttf")})`, { weight: "300 700" }),
      new FontFace("RcSerif", `url(${staticFile("fuentes/InstrumentSerif-Italic.ttf")})`, { style: "normal" }),
    ];
    Promise.all(fs.map((x) => x.load())).then((l) => { l.forEach((x) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

const color = (id: string) => ep.COLORES?.[id] ?? "#2F8F6B";
const Plano: React.FC<{ id: string; t: number; dx?: number; blur?: number; fid: string }> = ({ id, t, dx = 0, blur = 0, fid }) => {
  const E = ep.ESCENAS[id];
  if (!E) return null;
  return (
    <g transform={`translate(${dx} ${DY})`} filter={blur > 0.5 ? `url(#${fid})` : undefined}>
      {blur > 0.5 && <defs><filter id={fid} x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation={`${blur} 0`} /></filter></defs>}
      <E t={t} />
    </g>
  );
};

export const FormatoB: React.FC = () => {
  useFuentes();
  const f = useCurrentFrame();
  const t = f / FPS;
  const i = Math.max(0, ESC.findIndex((x) => t >= x.s && t < x.e) >= 0 ? ESC.findIndex((x) => t >= x.s && t < x.e) : t < ESC[0].s ? 0 : ESC.length - 1);
  const e = ESC[i];
  // barrido de entrada a la escena i (de t = s−0,12 a s+0,18): la anterior sale por la izquierda, la nueva entra por la derecha
  const seco = ep.CORTE_SECO?.includes(e.id);
  const uc = i > 0 ? io(k(t, e.s - 0.12, e.s - 0.12 + BARRIDO)) : 1;
  const u = seco ? 1 : uc;
  const prev = i > 0 ? ESC[i - 1] : null;
  // bucle: al final vuelve el primer plano (el fotograma 0) entrando por la derecha
  const b = io(k(t, FIN - BUCLE, FIN - 0.08));
  const fondo = b > 0 ? mezcla(color(e.id), color(ESC[0].id), b) : prev && uc < 1 ? mezcla(color(prev.id), color(e.id), uc) : color(e.id);
  const desenfoque = (v: number) => 46 * Math.sin(Math.PI * v);
  const sonidos = [
    ...(ep.SONIDOS ?? []),
    ...ESC.slice(1).filter((x) => !ep.CORTE_SECO?.includes(x.id)).map((x) => ({ s: "whoosh" as Sfx, t: x.s - 0.12, v: 0.45 })),
    { s: "whoosh" as Sfx, t: FIN - BUCLE, v: 0.45 },
  ].filter((s) => s.t >= 0 && s.t < FIN);
  const completo = (T as { completo?: string }).completo;
  return (
    <AbsoluteFill style={{ background: "#132036", overflow: "hidden" }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <FondoColor t={t} color={fondo} />
        {b > 0 ? (
          <>
            <Plano id={e.id} t={t} dx={-1080 * b} blur={desenfoque(b)} fid="bA" />
            <Plano id={ESC[0].id} t={0} dx={1080 * (1 - b)} blur={desenfoque(b)} fid="bB" />
          </>
        ) : u < 1 && prev ? (
          <>
            <Plano id={prev.id} t={t} dx={-1080 * u} blur={desenfoque(u)} fid="bA" />
            <Plano id={e.id} t={t} dx={1080 * (1 - u)} blur={desenfoque(u)} fid="bB" />
          </>
        ) : (
          <Plano id={e.id} t={t} fid="b0" />
        )}
      </svg>
      <SubsArriba t={t} y={1450} />
      {completo && <Audio src={staticFile(completo)} />}
      <Audio src={staticFile("sfx/musica.wav")} loop volume={(q) => NIVEL.musica * (habla(q / FPS) ? 0.85 : 1.3) * Math.min(1, (TOTAL - q) / 20)} />
      {sonidos.map((s, j) => (
        <Sequence key={`s${j}`} from={fr(s.t)} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={NIVEL.sfx * Math.min(1.3, s.v ?? 1)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
