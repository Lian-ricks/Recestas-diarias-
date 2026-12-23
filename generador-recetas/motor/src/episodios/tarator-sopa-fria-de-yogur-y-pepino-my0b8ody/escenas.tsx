// «Tarator: sopa fría de yogur y pepino»: escenas de la receta (cocina fija sin fuego, la cámara se mueve por ella).
// El gancho (s01) y el cierre (s08) los pone el motor con DR. Salud a cámara; aquí solo hay un plano de reserva.
import React from "react";
import {
  Mundo, Cam, Sombra, camara, golpeZoom, deriva, Mano, Trocitos, Tabla, Cuchillo, Rallador, Planta, Trapo,
  Cuchara, Bol, Ing, Chorro, Cae, Destello, Etiqueta, Salsa, C, GUION, V, esc, en, k, io, outC, lerp, pop, anima, remolino, vaiven, rnd, puntaIndice,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- paleta propia ----------
const YOGUR = "#FBFBF6";
const CREMA = GUION.colorPlato ?? "#EEF1E4";
const AGUA = "#CFE6F2";
const PEPINO = "#8CC063", PIEL = "#3E7A35";
const ENELDO = "#6E9A3C", ENELDO_OSC = "#4F7A28";
const NUEZ = "#A9773F", NUEZ_OSC = "#7E5428";
const AJO = "#F0DB9C";

// ---------- posiciones fijas de la cocina ----------
const BOL = { x: 540, y: 800 }, R_BOL = 260, RI = R_BOL * 0.84;
const JARRA = { x: 900, y: 1270 };
const YOG = { x: 190, y: 1230 };
const TABLA = { x: 330, y: 1580 };
const RAMO = { x: 880, y: 470 };
const NUECES = { x: 190, y: 470 };

// ---------- tiempos (todos salen de la voz) ----------
const T_RALLA = V("s03a").s + 0.1, T_RALLA_FIN = V("s03b").e;
const T_AJO = en("s04a", 0.3);                      // «ajo»
const T_ENE = en("s04a", 0.72), T_ENE_FIN = en("s04b", 0.35); // «eneldo»
const T_YOG = en("s05a", 0.2), T_YOG_FIN = en("s05a", 0.65);   // «yogur»
const T_AGUA = en("s05a", 0.72), T_AGUA_FIN = en("s05b", 0.55); // «agua bien fría»
const T_HIELO = en("s05b", 0.62);
const T_REM = V("s06a").s, T_REM_FIN = esc("s06").e;
const T_NUE = V("s07a").s + 0.1, T_LISTO = en("s07a", 0.78);   // «listo»

// ---------- ayudas ----------
const rad = (g: number) => (g * Math.PI) / 180;
/** palma de una mano cuyos dedos agarran el punto (px, py) con giro rot */
const agarra = (px: number, py: number, rot: number, d = 165) => ({ x: px - Math.sin(rad(rot)) * d, y: py + Math.cos(rad(rot)) * d, rot });
/** cámara que deja el bol en la mitad de arriba (≈ 780 en pantalla) */
const enBol = (z: number, dx = 0, dy = 0): Cam => ({ cx: BOL.x + dx, cy: BOL.y + 180 / z + dy, z });

// ---------- dibujos propios (SVG simple, vistos desde arriba) ----------
/** cubito de hielo */
const Hielo: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-30} y={-30} width={60} height={60} rx={14} fill="#EAF6FB" stroke="#BFDCE8" strokeWidth={4} opacity={0.92} />
    <rect x={-18} y={-20} width={22} height={10} rx={5} fill="#fff" opacity={0.85} />
  </g>
);
const CUBOS: [number, number, number][] = [[-30, -18, 12], [26, -40, -20], [8, 22, 35]];

/** jarra de cristal con agua y hielo: pico a la izquierda, asa a la derecha. `hielo` = cubos que quedan dentro */
const Jarra: React.FC<{ x: number; y: number; rot?: number; hielo?: number; t: number }> = ({ x, y, rot = 0, hielo = 3, t }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <Sombra x={0} y={0} rx={110} o={0.2} />
    <path d="M-92 -26 L-128 0 L-92 26 Z" fill="#E3EFF4" stroke="#C3D7E0" strokeWidth={4} />
    <rect x={78} y={-26} width={64} height={52} rx={24} fill="none" stroke="#C3D7E0" strokeWidth={16} />
    <circle r={100} fill="#E8F2F6" stroke="#C3D7E0" strokeWidth={6} />
    <circle r={84} fill={AGUA} opacity={0.9} />
    {CUBOS.slice(0, hielo).map(([cx, cy, r], i) => <Hielo key={i} x={cx + Math.sin(t * 1.5 + i) * 3} y={cy} rot={r + t * 4} s={0.8} />)}
    <ellipse cx={-40} cy={-50} rx={34} ry={12} fill="#fff" opacity={0.55} transform="rotate(-35 -40 -50)" />
  </g>
);

/** ramita de eneldo: tallo y hojitas finas como plumas */
const Ramita: React.FC<{ x: number; y: number; rot?: number; s?: number; seed?: number }> = ({ x, y, rot = 0, s = 1, seed = 3 }) => {
  const R = rnd(seed);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 90 Q6 0 0 -110" fill="none" stroke={ENELDO_OSC} strokeWidth={7} strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, i) => {
        const yy = 60 - i * 19, l = 34 + R() * 16;
        return (
          <g key={i}>
            <path d={`M2 ${yy} q${l * 0.6} -10 ${l} -${l * 0.6}`} fill="none" stroke={i % 2 ? ENELDO : "#86B34E"} strokeWidth={4} strokeLinecap="round" />
            <path d={`M-2 ${yy - 6} q-${l * 0.6} -10 -${l} -${l * 0.6}`} fill="none" stroke={i % 2 ? "#86B34E" : ENELDO} strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};
/** ramo de eneldo sobre la encimera */
const Ramo: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Sombra x={0} y={10} rx={90} ry={60} o={0.15} />
    <Ramita x={-30} y={0} rot={-28} seed={2} />
    <Ramita x={10} y={-10} rot={8} seed={5} />
    <Ramita x={40} y={10} rot={34} seed={8} />
    <rect x={-10} y={70} width={30} height={16} rx={6} fill={C.una} transform="rotate(4)" />
  </g>
);

/** media nuez */
const Nuez: React.FC<{ x: number; y: number; rot?: number; s?: number }> = ({ x, y, rot = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <ellipse rx={26} ry={20} fill={NUEZ} />
    <path d="M0 -18 L0 18 M-18 -6 q8 6 0 12 M18 -6 q-8 6 0 12" stroke={NUEZ_OSC} strokeWidth={4} fill="none" strokeLinecap="round" />
    <ellipse cx={-8} cy={-9} rx={8} ry={4} fill="#fff" opacity={0.25} />
  </g>
);
const NUECES_BOL: [number, number, number][] = [[-30, -25, 10], [28, -20, -40], [0, 18, 70], [-38, 28, -15], [40, 30, 30], [5, -50, 50]];
const BolNueces: React.FC<{ x: number; y: number; s?: number }> = ({ x, y, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Bol x={0} y={0} r={95} color="#F4EEE4">
      {NUECES_BOL.map(([nx, ny, r], i) => <Nuez key={i} x={nx} y={ny} rot={r} s={1.05} />)}
    </Bol>
  </g>
);

/** dibujo de un ingrediente para la escena de ingredientes */
const IngDibujo: React.FC<{ nombre: string; tipo: string; color?: string; x: number; y: number; s: number; rot: number }> = ({ nombre, tipo, color, x, y, s, rot }) => {
  if (nombre.includes("eneldo")) return <Ramo x={x} y={y} s={s * 0.9} />;
  if (nombre.includes("nuez") || nombre.includes("nueces")) return <BolNueces x={x} y={y} s={s * 0.85} />;
  if (nombre.includes("agua")) return <g transform={`translate(${x} ${y}) scale(${s * 0.85})`}><Jarra x={0} y={0} rot={rot} t={0} /></g>;
  if (tipo === "dienteAjo") return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[[-40, -18, 20], [38, -26, -15], [0, 30, 60]].map(([dx, dy, rr], j) => <Ing key={j} tipo="dienteAjo" x={dx} y={dy} s={1.25} rot={rr + rot} />)}
    </g>
  );
  return <Ing tipo={tipo} color={color} x={x} y={y} s={s * (tipo === "pepino" ? 1.0 : 1.3)} rot={rot} />;
};

// ---------- lo que hay en el bol en cada momento (función pura de t) ----------
const giroDe = (t: number) => (t < T_REM ? 0 : (Math.min(t, T_REM_FIN) - T_REM) * 210 + Math.max(0, t - T_REM_FIN) * 12);
const Tropezones: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {t > T_RALLA && <Trocitos r={150} n={70} u={k(t, T_RALLA, T_RALLA_FIN)} color={PEPINO} tam={13} forma="tira" seed={4} />}
    {t > T_RALLA && <Trocitos r={150} n={30} u={k(t, T_RALLA, T_RALLA_FIN)} color={PIEL} tam={11} forma="tira" seed={9} />}
    {t > T_AJO && <g transform="translate(-30 20)"><Trocitos r={60} n={26} u={k(t, T_AJO, T_AJO + 0.45)} color={AJO} tam={14} seed={12} /></g>}
    {t > T_ENE && <Trocitos r={170} n={60} u={k(t, T_ENE, T_ENE_FIN)} color={ENELDO} tam={8} forma="hoja" seed={21} />}
  </g>
);
const NUECES_SOPA: [number, number, number][] = (() => {
  const R = rnd(41);
  return Array.from({ length: 16 }, () => { const a = R() * 6.28, d = Math.sqrt(R()) * 130; return [Math.cos(a) * d, Math.sin(a) * d - 10, R() * 180] as [number, number, number]; });
})();
const EnBol: React.FC<{ t: number }> = ({ t }) => {
  const giro = giroDe(t);
  const yog = outC(k(t, T_YOG, T_YOG_FIN + 0.3));
  const agua = k(t, T_AGUA, T_AGUA_FIN);
  const mezcla = io(k(t, T_REM, T_REM + 1.3));
  return (
    <g>
      {/* fondo y tropezones sueltos antes de remover */}
      <g opacity={1 - mezcla}><Tropezones t={t} /></g>
      {/* yogur: un montón blanco que se extiende */}
      {yog > 0 && <g transform={`translate(${lerp(-40, 0, yog)} ${lerp(-20, 0, yog)}) rotate(${giro})`} opacity={1 - mezcla}><Salsa r={RI} nivel={0.25 + 0.5 * yog} color={YOGUR} t={t} seed={5} /></g>}
      {/* agua fría: capa clara que sube hasta el borde */}
      {agua > 0 && <g opacity={0.38 * (1 - mezcla)}><Salsa r={RI} nivel={0.55 + 0.45 * agua} color={AGUA} t={t} seed={7} brillo={false} /></g>}
      {/* al remover: crema homogénea con el pepino y el eneldo girando dentro */}
      {mezcla > 0 && (
        <g opacity={mezcla}>
          <circle r={RI} fill={CREMA} />
          <g transform={`rotate(${giro})`} opacity={0.75}><Tropezones t={t} /></g>
          {t < T_REM_FIN + 0.6 && <path transform={`rotate(${giro * 1.3})`} d="M0 0 C40 -10 60 40 20 70 C-40 110 -110 40 -100 -30 C-90 -110 30 -150 110 -90" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.5 * (1 - k(t, T_REM_FIN, T_REM_FIN + 0.6))} />}
          <ellipse cx={-RI * 0.35} cy={-RI * 0.4} rx={RI * 0.3} ry={RI * 0.1} fill="#fff" opacity={0.3} transform={`rotate(-35 ${-RI * 0.35} ${-RI * 0.4})`} />
        </g>
      )}
      {/* hielo que cae de la jarra y flota */}
      {CUBOS.map(([cx, cy, r], i) => {
        const at = T_HIELO + i * 0.14;
        if (t < at) return null;
        const u = outC(k(t, at, at + 0.3)), f = Math.sin(t * 1.6 + i * 2) * 4;
        const a = rad(giro), x = 70 + cx * 1.6, y = 10 + cy * 1.6;
        return <Hielo key={i} x={x * Math.cos(a) - y * Math.sin(a) + f} y={x * Math.sin(a) + y * Math.cos(a) - f} rot={r + giro} s={lerp(1.5, 1, u)} />;
      })}
      {/* nueces por encima */}
      {t > T_NUE && <Trocitos r={140} n={22} u={k(t, T_NUE, T_LISTO)} color={NUEZ_OSC} tam={9} seed={33} />}
      {NUECES_SOPA.map(([nx, ny, r], i) => {
        const at = lerp(T_NUE, T_LISTO - 0.15, i / NUECES_SOPA.length);
        if (t < at) return null;
        return <Nuez key={i} x={nx} y={ny} rot={r} s={lerp(0.9, 0.62, outC(k(t, at, at + 0.25)))} />;
      })}
    </g>
  );
};

// posiciones de lo que se lleva la mano (funciones puras de t)
const posYogur = (t: number) => anima(t, [
  { t: T_YOG - 0.6, x: YOG.x, y: YOG.y, rot: 0 }, { t: T_YOG - 0.05, x: BOL.x - 250, y: BOL.y + 150, rot: 0 },
  { t: T_YOG_FIN + 0.1, x: BOL.x - 250, y: BOL.y + 150, rot: 0 }, { t: T_YOG_FIN + 0.6, x: YOG.x, y: YOG.y, rot: 0 },
]);
const posJarra = (t: number) => anima(t, [
  { t: T_AGUA - 0.6, x: JARRA.x, y: JARRA.y, rot: 0 }, { t: T_AGUA - 0.05, x: BOL.x + 290, y: BOL.y + 60, rot: -8 },
  { t: T_HIELO + 0.4, x: BOL.x + 290, y: BOL.y + 60, rot: -8 }, { t: T_HIELO + 1.0, x: JARRA.x, y: JARRA.y, rot: 0 },
]);

/** la cocina fija. `tc` = momento del contenido (para el plano de reserva con el tarator ya hecho) */
const Cocina: React.FC<{ t: number; tc?: number }> = ({ t, tc }) => {
  const c = tc ?? t;
  const yo = posYogur(c), ja = posJarra(c);
  return (
    <g>
      <Trapo x={100} y={860} rot={-6} w={260} h={220} color="#8FB27A" />
      <Planta x={990} y={1720} t={t} />
      <Tabla x={TABLA.x} y={TABLA.y} rot={-4} w={420} h={260} />
      <Cuchillo x={TABLA.x + 40} y={TABLA.y + 80} rot={-8} />
      <Ing tipo="ajo" x={TABLA.x + 140} y={TABLA.y - 40} s={0.7} />
      {c < T_AJO - 0.5 && <g transform={`translate(${TABLA.x - 60} ${TABLA.y - 20})`}><Trocitos r={40} n={24} color={AJO} tam={10} seed={6} /></g>}
      {c > T_RALLA_FIN && <Ing tipo="pepino" x={TABLA.x - 40} y={TABLA.y - 10} s={0.45} rot={-12} />}
      <Ramo x={RAMO.x} y={RAMO.y} s={0.95} />
      <BolNueces x={NUECES.x} y={NUECES.y} s={c > T_NUE ? 0.9 : 1} />
      <Bol x={BOL.x} y={BOL.y} r={R_BOL} color="#FFFFFF"><EnBol t={c} /></Bol>
      <g transform={`translate(${yo.x} ${yo.y})`}><Ing tipo="yogur" x={0} y={0} s={1.3 - 0.15 * k(c, T_YOG, T_YOG_FIN)} /></g>
      <Jarra x={ja.x} y={ja.y} rot={ja.rot} hielo={c < T_HIELO ? 3 : 0} t={t} />
    </g>
  );
};

// ---------- S02 · ingredientes ----------
const ATS = [-0.3, -0.2, 0.15, 0.35, 0.55, 0.75];
const S02: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s02");
  const ings = (GUION.ingredientes ?? []).slice(0, 6);
  const POS: [number, number, number][] = [[290, 380, -8], [790, 390, -18], [290, 630, 0], [790, 640, 6], [290, 880, 8], [790, 890, 0]];
  const cam = golpeZoom(deriva({ cx: 540, cy: 760, z: 1.0 }, t, e.s - 0.3, e.e, 0.07), t, [e.s]);
  return (
    <Mundo cam={cam}>
      <Planta x={1020} y={1380} t={t} />
      <Trapo x={90} y={1300} rot={-10} color="#8FB27A" />
      {ings.map((g, i) => {
        const [x, y, r] = POS[i], p = pop(t, e.s + ATS[i], 0.35);
        if (p <= 0) return null;
        return <g key={i} transform={`translate(${x} ${y + (1 - p) * 30}) scale(${p})`}><IngDibujo nombre={g.nombre} tipo={g.tipo} color={g.color} x={0} y={0} s={1} rot={r} /></g>;
      })}
      {ings.map((g, i) => {
        const [x, y] = POS[i];
        const w = g.nombre.length * 21 + 44;
        const ini = i % 2 ? 1020 - w : 60;
        return <Etiqueta key={`e${i}`} t={t} at={e.s + ATS[i] + 0.15} x={x} y={y - 92} texto={g.nombre} dx={ini + 6 - x} dy={-34} />;
      })}
    </Mundo>
  );
};

// ---------- S03 · rallar el pepino con piel ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s03"), piel = V("s03b").s;
  const cam = golpeZoom(camara(t, [{ t: e.s, ...enBol(1.45) }, { t: piel - 0.1, ...enBol(1.55) }, { t: piel + 0.3, ...enBol(1.8, -60, -30) }, { t: e.e, ...enBol(1.88, -60, -30) }]), t, [e.s, piel]);
  const ra = { x: BOL.x + 10, y: BOL.y - 20, rot: 30 };
  const ax = Math.cos(rad(ra.rot)), ay = Math.sin(rad(ra.rot));
  const raspa = t > T_RALLA && t < T_RALLA_FIN ? vaiven(t, 2.6) * 55 : 0;
  const P = { x: ra.x + ax * (-60 + raspa), y: ra.y + ay * (-60 + raspa) };
  const dx = -0.5, dy = 0.866; // eje del pepino (perpendicular al rallador), hacia abajo a la izquierda
  const entra = outC(k(t, e.s - 0.2, e.s + 0.35));
  const off = (1 - entra) * 400;
  const asa = { x: ra.x + ax * 185, y: ra.y + ay * 185 };
  const md = agarra(asa.x, asa.y, -40, 150);
  const mi = agarra(P.x + dx * 175, P.y + dy * 175, 30, 120);
  const resp = Math.sin(t * 2) * 6;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Rallador x={ra.x} y={ra.y} rot={ra.rot} />
      <Cae t={t} a={T_RALLA} b={T_RALLA_FIN} x={BOL.x - 40} y={BOL.y + 10} ancho={230} color={PEPINO} forma="tira" tam={13} n={70} seed={3} />
      <Mano {...md} x={md.x + off * 0.4} y={md.y + off + resp} cierra={0.65} />
      <g transform={`translate(${-off * 0.4} ${off})`}>
        <Ing tipo="pepino" x={P.x + dx * 95} y={P.y + dy * 95} s={1.05} rot={120} />
        <ellipse cx={P.x + dx * -38} cy={P.y + dy * -38} rx={26} ry={30} fill={PEPINO} transform={`rotate(30 ${P.x + dx * -38} ${P.y + dy * -38})`} />
        <Mano {...mi} lado="izq" y={mi.y + resp} cierra={0.7} />
      </g>
    </Mundo>
  );
};

// ---------- S04 · ajo picado y mucho eneldo ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s04"), ojo = V("s04b").s;
  const cam = golpeZoom(camara(t, [{ t: e.s, ...enBol(1.3) }, { t: T_ENE, ...enBol(1.38) }, { t: ojo - 0.1, ...enBol(1.4) }, { t: ojo + 0.35, ...enBol(1.85, -40, -10) }, { t: e.e, ...enBol(1.95, -40, -10) }]), t, [e.s, ojo]);
  const resp = Math.sin(t * 2) * 6;
  // mano izquierda con una pizca de ajo picado
  const ma = anima(t, [{ t: e.s, x: 60, y: 1500, rot: 30 }, { t: T_AJO - 0.1, x: BOL.x - 150, y: BOL.y + 240, rot: 38 }, { t: T_AJO + 0.4, x: BOL.x - 160, y: BOL.y + 250, rot: 36 }, { t: T_AJO + 1.0, x: 40, y: 1650, rot: 30 }]);
  // mano derecha con ramitas de eneldo que sacude
  const sac = t > T_ENE && t < T_ENE_FIN ? vaiven(t, 4) * 20 : 0;
  const me = anima(t, [{ t: T_ENE - 0.7, x: 1150, y: 1500, rot: -35 }, { t: T_ENE, x: BOL.x + 170, y: BOL.y + 200, rot: -38 }, { t: T_ENE_FIN, x: BOL.x + 160, y: BOL.y + 190, rot: -38 }, { t: T_ENE_FIN + 0.5, x: 1200, y: 1600, rot: -30 }]);
  // al decir «ojo»: el índice señala el ajo crudo
  const blanco = { x: BOL.x - 30, y: BOL.y + 20 };
  const pr = 26, [px, py] = puntaIndice({ x: 0, y: 0, rot: pr, lado: "izq" });
  const mp = anima(t, [{ t: ojo - 0.2, x: -80, y: 1700, rot: pr }, { t: ojo + 0.35, x: blanco.x - px - 10, y: blanco.y - py + 30, rot: pr }, { t: e.e, x: blanco.x - px - 5, y: blanco.y - py + 20, rot: pr }]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_AJO} b={T_AJO + 0.4} x={BOL.x - 30} y={BOL.y + 20} ancho={110} color={AJO} tam={10} n={26} seed={11} />
      <Cae t={t} a={T_ENE} b={T_ENE_FIN} x={BOL.x} y={BOL.y} ancho={280} color={ENELDO} forma="tira" tam={8} n={60} seed={17} />
      {t < T_AJO + 1.0 && <>
        <Mano {...ma} lado="izq" y={ma.y + resp} cierra={t < T_AJO ? 0.85 : 0.25} abre={t < T_AJO ? 0 : 0.6} />
        {t < T_AJO && <g transform={`translate(${ma.x + 110} ${ma.y - 140})`}><Trocitos r={22} n={14} color={AJO} tam={10} seed={6} /></g>}
      </>}
      {t > T_ENE - 0.7 && t < T_ENE_FIN + 0.5 && <>
        <Mano {...me} x={me.x + sac} y={me.y + resp - sac * 0.5} cierra={0.75} />
        <Ramita x={me.x - 120 + sac} y={me.y - 160 - sac * 0.5} rot={-38 + sac * 0.6} s={1.1} seed={4} />
        <Ramita x={me.x - 90 + sac} y={me.y - 180 - sac * 0.5} rot={-20 + sac * 0.6} s={1.0} seed={7} />
      </>}
      {t > ojo - 0.2 && <Mano {...mp} lado="izq" y={mp.y + resp * 0.5} cierra={0.9} indice={0} />}
    </Mundo>
  );
};

// ---------- S05 · yogur y agua bien fría ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s05"), pecado = V("s05b").s;
  const cam = golpeZoom(camara(t, [{ t: e.s, ...enBol(1.15, -60, 40) }, { t: T_YOG_FIN, ...enBol(1.25, -40, 40) }, { t: T_AGUA + 0.2, ...enBol(1.2, 70, 40) }, { t: pecado, ...enBol(1.3, 50, 30) }, { t: e.e, ...enBol(1.5, 20, 10) }]), t, [e.s, pecado]);
  const resp = Math.sin(t * 2) * 6;
  const yo = posYogur(t), ja = posJarra(t);
  const mi = agarra(yo.x - 70, yo.y + 70, 40, 130);
  const asa = { x: ja.x + Math.cos(rad(ja.rot)) * 120, y: ja.y + Math.sin(rad(ja.rot)) * 120 };
  const md = agarra(asa.x, asa.y, -60, 130);
  const pico = { x: ja.x - Math.cos(rad(ja.rot)) * 125, y: ja.y - Math.sin(rad(ja.rot)) * 125 };
  const llevaYog = t > T_YOG - 0.8 && t < T_YOG_FIN + 0.7;
  const llevaJar = t > T_AGUA - 0.8 && t < T_HIELO + 1.1;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Chorro x1={yo.x + 60} y1={yo.y - 50} x2={BOL.x - 50} y2={BOL.y - 10} u={k(t, T_YOG, T_YOG_FIN + 0.2)} color={YOGUR} ancho={44} />
      <Chorro x1={pico.x} y1={pico.y} x2={BOL.x + 50} y2={BOL.y + 10} u={k(t, T_AGUA, T_AGUA_FIN)} color={AGUA} ancho={24} />
      {CUBOS.map(([cx, cy], i) => {
        const at = T_HIELO + i * 0.14, u = k(t, at - 0.25, at);
        if (u <= 0 || u >= 1) return null;
        return <Hielo key={i} x={lerp(pico.x + 20, BOL.x + 70 + cx * 1.6, u)} y={lerp(pico.y, BOL.y + 10 + cy * 1.6, u)} s={lerp(0.8, 1.5, u)} rot={u * 90} />;
      })}
      {llevaYog && <Mano {...mi} lado="izq" y={mi.y + resp} cierra={0.6} />}
      {llevaJar && <Mano {...md} y={md.y + resp * 0.6} cierra={0.7} />}
    </Mundo>
  );
};

// ---------- S06 · remover hasta que quede cremoso ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s06");
  const cam = golpeZoom(deriva(camara(t, [{ t: e.s, ...enBol(1.6) }, { t: e.e, ...enBol(1.7, 10, 0) }]), t, e.s, e.e, 0.04), t, [e.s]);
  const ent = outC(k(t, e.s - 0.2, e.s + 0.3));
  const [rx, ry] = t > T_REM ? remolino(t, 75, 1.3) : [0, 0];
  const cab = { x: BOL.x + rx, y: BOL.y + ry };
  const cr = 35, ux = Math.cos(rad(cr)), uy = Math.sin(rad(cr));
  const o = { x: cab.x + ux * 120 + (1 - ent) * 300, y: cab.y + uy * 120 + (1 - ent) * 300 };
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cuchara x={o.x} y={o.y} rot={cr} />
      <Mano x={o.x + ux * 300} y={o.y + uy * 300 + Math.sin(t * 2) * 6} rot={-55} cierra={0.75} />
    </Mundo>
  );
};

// ---------- S07 · corona con nueces y listo ----------
const S07: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s07");
  const cam = golpeZoom(camara(t, [{ t: e.s, ...enBol(1.45, 0, 10) }, { t: T_LISTO, ...enBol(1.6) }, { t: e.e, ...enBol(1.72) }]), t, [e.s, T_LISTO]);
  const sale = io(k(t, T_LISTO, T_LISTO + 0.45));
  const esp = vaiven(t, 3) * 30;
  const m = anima(t, [{ t: e.s, x: 80, y: 1500, rot: 32 }, { t: T_NUE, x: BOL.x - 150, y: BOL.y + 230, rot: 36 }, { t: T_LISTO, x: BOL.x - 110, y: BOL.y + 220, rot: 36 }]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Cae t={t} a={T_NUE} b={T_LISTO} x={BOL.x} y={BOL.y} ancho={260} color={NUEZ} tam={16} n={40} seed={31} />
      <g transform={`translate(${-sale * 500} ${sale * 600})`}>
        <Mano x={m.x + esp} y={m.y + Math.sin(t * 2) * 6} rot={m.rot} lado="izq" cierra={0.6 + 0.2 * vaiven(t, 3)} abre={0.3} />
        {t < T_LISTO && <g transform={`translate(${m.x + 110 + esp} ${m.y - 150})`}><Nuez x={0} y={0} rot={t * 40} s={0.7} /><Nuez x={18} y={14} rot={-t * 30} s={0.6} /></g>}
      </g>
      <Destello t={t} at={T_LISTO} x={BOL.x - 90} y={BOL.y - 80} s={1.5} />
      <Destello t={t} at={T_LISTO + 0.15} x={BOL.x + 100} y={BOL.y + 50} s={1.1} />
      <Destello t={t} at={T_LISTO + 0.28} x={BOL.x + 190} y={BOL.y - 190} s={1.2} />
      <Destello t={t} at={T_LISTO + 0.4} x={BOL.x - 200} y={BOL.y + 170} s={0.9} />
    </Mundo>
  );
};

// ---------- plano de reserva (gancho y cierre los pone el motor) ----------
const Terminado: React.FC<{ t: number }> = ({ t }) => (
  <Mundo cam={deriva(enBol(1.35), t, 0, 30, 0.05)}>
    <Cocina t={t} tc={T_LISTO + 2} />
  </Mundo>
);

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: Terminado, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: Terminado };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...ATS.slice(0, (GUION.ingredientes ?? []).length).map((a) => ({ s: "pop" as Sfx, t: esc("s02").s + a, v: 0.7 })),
  { s: "whoosh", t: esc("s03").s - 0.1, v: 0.5 },
  { s: "rallar", t: T_RALLA, v: 1 },
  { s: "rallar", t: V("s03b").s, v: 0.9 },
  { s: "pop", t: T_AJO, v: 0.6 },
  { s: "whoosh", t: T_ENE - 0.3, v: 0.5 },
  { s: "tic", t: V("s04b").s + 0.3, v: 0.6 },
  { s: "chorrito", t: T_YOG, v: 0.8 },
  { s: "chorrito", t: T_AGUA, v: 1 },
  ...CUBOS.map((_, i) => ({ s: "click" as Sfx, t: T_HIELO + i * 0.14, v: 0.8 })),
  { s: "remover", t: T_REM, v: 1 },
  { s: "pop", t: T_NUE + 0.2, v: 0.5 },
  { s: "pop", t: T_NUE + 0.6, v: 0.5 },
  { s: "ding", t: T_LISTO, v: 0.9 },
];
