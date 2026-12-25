// MOTOR (no lo edita Claude): subtítulos cinéticos centrados, a media altura (zona segura de TikTok, Reels y Shorts).
// Cada palabra aparece cuando se dice; lo que va entre *asteriscos* sale en serif cursiva (la palabra que importa).
import React from "react";
import { C, FONT_SANS, FONT_SERIF, k } from "./kit/util";
import { LINEAS, palabras } from "./kit/tiempo";

type Pal = { txt: string; serif: boolean; s: number };
type Trozo = { s: number; e: number; pal: Pal[] };

const trocear = (l: (typeof LINEAS)[number]): Trozo[] => {
  let serif = false;
  const crudas = l.txt.replace(/\s+/g, " ").trim().split(" ");
  const pal = crudas.map((w) => {
    const abre = w.startsWith("*"), cierra = w.replace(/[.,!?…:;»"]+$/, "").endsWith("*");
    if (abre) serif = true;
    const p = { txt: w.replace(/\*/g, ""), serif, s: 0 };
    if (cierra) serif = false;
    return p;
  });
  const medidas = palabras(l.id);
  const dur = Math.max(0.3, l.e - l.s);
  if (medidas.length === pal.length && !l.tts) pal.forEach((p, i) => (p.s = medidas[i][0]));
  else {
    const tot = pal.reduce((a, p) => a + p.txt.length + 2, 0);
    let acc = 0;
    pal.forEach((p) => { p.s = l.s + (dur * acc) / tot; acc += p.txt.length + 2; });
  }
  // líneas largas: en dos trozos (por la puntuación más cercana a la mitad)
  if (pal.length <= 8) return [{ s: l.s, e: l.e, pal }];
  let corte = Math.floor(pal.length / 2);
  for (let d = 0; d < 3; d++) { if (/[,.;:…]$/.test(pal[corte - 1 + d]?.txt ?? "")) { corte += d; break; } if (/[,.;:…]$/.test(pal[corte - 1 - d]?.txt ?? "")) { corte -= d; break; } }
  return [{ s: l.s, e: pal[corte].s, pal: pal.slice(0, corte) }, { s: pal[corte].s, e: l.e, pal: pal.slice(corte) }];
};

const TROZOS: Trozo[] = LINEAS.filter((l) => !l.nosub && l.txt?.trim()).flatMap(trocear);
TROZOS.forEach((x, i) => { const sig = TROZOS[i + 1]; x.e = sig && sig.s - x.e < 0.9 ? sig.s : x.e + 0.5; });

export const Subtitulos: React.FC<{ t: number }> = ({ t }) => {
  const i = TROZOS.findIndex((x) => t >= x.s - 0.05 && t < x.e);
  const c = TROZOS[i];
  if (!c) return null;
  // capa propia y una clave por trozo: Chromium no debe reutilizar píxeles del trozo anterior (dejaba «fantasmas» sobre DR. Salud)
  return (
    <div key={i} style={{ willChange: "transform", transform: "translateZ(0)", isolation: "isolate", position: "absolute", left: 90, top: 1180, width: 900, textAlign: "center", fontFamily: FONT_SANS, fontWeight: 700, fontSize: 64, lineHeight: 1.15, color: "#FFFFFF", letterSpacing: -0.5,
      textShadow: `0 0 3px ${C.tinta}, 0 3px 0 ${C.tinta}, 0 0 18px rgba(0,0,0,.45)`, WebkitTextStroke: `2px ${C.tinta}`, paintOrder: "stroke fill" }}>
      {c.pal.map((p, i) => {
        const u = k(t, p.s - 0.06, p.s + 0.12);
        return (
          <span key={i} style={{ display: "inline-block", margin: "0 8px", opacity: 0.12 + 0.88 * u, transform: `translateY(${(1 - u) * 10}px)`, visibility: t < p.s - 0.25 ? "hidden" : "visible",
            ...(p.serif ? { fontFamily: FONT_SERIF, fontWeight: 400, fontSize: 74, letterSpacing: 0 } : {}) }}>{p.txt}</span>
        );
      })}
    </div>
  );
};
