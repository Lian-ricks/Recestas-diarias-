// MOTOR (no lo edita Claude): escena según el tiempo, los subtítulos y la mezcla.
// La primera escena (gancho) y la última (cierre) son siempre DR. Salud hablando a cámara (kit/estudio.tsx).
// La voz manda: música ≈ −24 dB y efectos ≥ 12 dB por debajo. El volumen final (−14 LUFS) lo ajusta el servidor.
import React, { useEffect, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { T } from "./ep";
import { ESC, FPS, LINEAS, TOTAL, habla } from "./kit/tiempo";
import { Subtitulos } from "./capas";
import { EscenaDoctor } from "./kit/estudio";
import * as EP from "./actual";

export type Sfx =
  | "pop" | "whoosh" | "ding" | "dings" | "logro" | "click" | "teclas" | "sello" | "tic" | "campana"
  | "chisporroteo" | "hervor" | "corte" | "rallar" | "chorrito" | "remover" | "molinillo" | "plato" | "papel" | "toque";

const NIVEL = { musica: 0.06, sfx: 0.2 };
const ep = EP as unknown as { ESCENAS: Record<string, React.FC<{ t: number }>>; SONIDOS?: { s: Sfx; t: number; v?: number }[] };
const fr = (s: number) => Math.max(0, Math.round(s * FPS));

const useFuentes = () => {
  const [h] = useState(() => delayRender("fuentes"));
  useEffect(() => {
    const fs = [
      new FontFace("RcGrotesk", `url(${staticFile("fuentes/SpaceGrotesk.ttf")})`, { weight: "300 700" }),
      new FontFace("RcSerif", `url(${staticFile("fuentes/InstrumentSerif-Italic.ttf")})`, { style: "normal" }),
      new FontFace("RcSerifR", `url(${staticFile("fuentes/InstrumentSerif-Regular.ttf")})`),
    ];
    Promise.all(fs.map((x) => x.load())).then((l) => { l.forEach((x) => (document.fonts as unknown as { add: (f: FontFace) => void }).add(x)); continueRender(h); }).catch(() => continueRender(h));
  }, [h]);
};

export const Video: React.FC = () => {
  useFuentes();
  const f = useCurrentFrame();
  const t = f / FPS;
  const e = ESC.find((x) => t >= x.s && t < x.e) ?? (t < ESC[0].s ? ESC[0] : ESC[ESC.length - 1]);
  const sonidos = (ep.SONIDOS ?? []).filter((s) => s.t >= 0 && s.t < TOTAL / FPS);
  const completo = (T as { completo?: string }).completo;
  // una escena sin dibujo (p. ej. de un guion viejo) mantiene la última que sí existe
  const conDibujo = ESC.filter((x) => ep.ESCENAS[x.id] && x.s <= t);
  const Escena = ep.ESCENAS[e.id] ?? (conDibujo.length ? ep.ESCENAS[conDibujo[conDibujo.length - 1].id] : undefined);
  return (
    <AbsoluteFill style={{ background: "#9E6E45", overflow: "hidden" }}>
      {e.id === ESC[0].id ? <EscenaDoctor t={t} s={0} e={e.e} modo="gancho" />
        : e.id === ESC[ESC.length - 1].id && ESC.length > 1 ? <EscenaDoctor t={t} s={e.s} e={TOTAL / FPS} modo="cierre" />
        : Escena ? <Escena t={t} /> : <div style={{ position: "absolute", top: 900, width: "100%", textAlign: "center", fontSize: 50 }}>Falta la escena {e.id}</div>}
      <Subtitulos t={t} />
      {completo && <Audio src={staticFile(completo)} />}
      <Audio src={staticFile("sfx/musica.wav")} loop volume={(q) => NIVEL.musica * (habla(q / FPS) ? 0.85 : 1.3) * Math.min(1, (TOTAL - q) / 20)} />
      {sonidos.map((s, i) => (
        <Sequence key={`s${i}`} from={fr(s.t)} layout="none">
          <Audio src={staticFile(`sfx/${s.s}.wav`)} volume={NIVEL.sfx * Math.min(1.3, s.v ?? 1)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
void LINEAS;
