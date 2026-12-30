// FORMATO B · «en qué te ayuda» con anatomía realista (como los canales de salud): cuerpo translúcido en rayos X,
// esqueleto tenue, órganos con volumen (degradados, brillo, venas), la cámara entra al órgano y el nutriente viaja
// por dentro (por el tubo digestivo o por los vasos hasta el corazón). Sin caras: estilo de lámina médica.
// Coordenadas de PANTALLA (1080×1920); la escena del episodio debe anular DY con translate(0, -DY).
import React from "react";
import { clamp, io, k, lerp, rnd } from "../kit/util";

export type Foco = { z: number; fx: number; fy: number };
/** cámara por claves: [[t, foco], …] con transición suave entre claves */
export const camara = (t: number, claves: [number, Foco][]): Foco => {
  let f = claves[0][1];
  for (let i = 1; i < claves.length; i++) {
    const [ta] = claves[i - 1], [tb, fb] = claves[i];
    if (t >= tb) { f = fb; continue; }
    if (t > ta) {
      const u = io(k(t, ta, tb)), fa = claves[i - 1][1];
      return { z: lerp(fa.z, fb.z, u), fx: lerp(fa.fx, fb.fx, u), fy: lerp(fa.fy, fb.fy, u) };
    }
    break;
  }
  return f;
};

// ---------- geometría ----------
const SILUETA = "M505 415 L505 470 C430 490 330 500 300 540 C270 580 262 700 255 850 C250 980 240 1100 235 1200 L300 1210 C310 1050 318 900 340 760 C355 900 380 1000 395 1080 C380 1180 375 1300 380 1500 L470 1760 L610 1760 L700 1500 C705 1300 700 1180 685 1080 C700 1000 725 900 740 760 C762 900 770 1050 780 1210 L845 1200 C840 1100 830 980 825 850 C818 700 810 580 780 540 C750 500 650 490 575 470 L575 415 Z";
const ESTOMAGO = "M-36 -160 C-36 -96 -124 -72 -124 18 C-124 120 -12 156 68 122 C136 92 148 22 112 -12 C80 -44 36 -22 26 -66 C20 -100 26 -136 26 -160Z";
const HIGADO = "M-190 -40 C-196 -120 -70 -136 40 -124 C130 -114 190 -96 186 -56 C182 -6 96 34 10 60 C-80 88 -186 60 -190 -40Z";
const CORAZON = "M0 130 C-150 40 -180 -60 -118 -116 C-64 -160 -12 -128 0 -84 C12 -128 64 -160 118 -116 C180 -60 150 40 0 130Z";
const PULMON = "M-20 -120 C-60 -130 -150 -60 -160 40 C-168 120 -120 150 -60 140 C-24 134 -14 110 -14 70 L-14 -90 C-14 -110 -16 -118 -20 -120Z";
const RINON = "M-62 -110 C-6 -136 58 -96 62 -30 C66 20 18 14 24 46 C30 80 52 96 28 120 C-6 150 -74 120 -82 40 C-90 -30 -96 -94 -62 -110Z";

/** intestino delgado: serpentina de 5 filas dentro de la caja del abdomen */
const DELGADO: [number, number][] = (() => {
  const pts: [number, number][] = [];
  const x0 = 455, x1 = 625, y0 = 1015, dy = 34, filas = 5;
  for (let f = 0; f < filas; f++) {
    const y = y0 + f * dy, ida = f % 2 === 0;
    for (let i = 0; i <= 24; i++) {
      const u = i / 24, x = ida ? lerp(x0, x1, u) : lerp(x1, x0, u);
      pts.push([x, y + 7 * Math.sin(u * Math.PI * 3)]);
    }
    if (f < filas - 1) for (let i = 1; i < 8; i++) {
      const a = (i / 8) * Math.PI, cx = ida ? x1 : x0;
      pts.push([cx + (ida ? 1 : -1) * Math.sin(a) * dy * 0.5, y + dy * 0.5 - Math.cos(a) * dy * 0.5]);
    }
  }
  return pts;
})();
const ESOFAGO: [number, number][] = Array.from({ length: 16 }, (_, i) => [550 + 8 * Math.sin(i * 0.4), lerp(470, 790, i / 15)]);
const RECORRIDO_DIG: [number, number][] = [...ESOFAGO, [590, 840], [612, 900], [600, 960], [470, 1000], ...DELGADO];
const AORTA: [number, number][] = [[255, 1100], [262, 950], [275, 800], [300, 640], [360, 585], [440, 600], [500, 640], [535, 680], [560, 715]];
// agua por la sangre a los riñones y de ahí, por los uréteres, a la vejiga (izquierdo y derecho)
const RENAL_I: [number, number][] = [[556, 760], [556, 900], [552, 960], [520, 990], [488, 1002], [482, 1030], [494, 1060], [508, 1120], [522, 1180], [532, 1222]];
const RENAL_D: [number, number][] = [[556, 760], [556, 900], [560, 960], [580, 990], [598, 1002], [602, 1030], [590, 1060], [574, 1120], [560, 1180], [548, 1222]];
export const linea = (pts: [number, number][]) => "M" + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(" L");
export const punto = (pts: [number, number][], u: number): [number, number] => {
  const f = clamp(u) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(f)), r = f - i;
  return [lerp(pts[i][0], pts[i + 1][0], r), lerp(pts[i][1], pts[i + 1][1], r)];
};

/** partículas que recorren un camino: aparecen escalonadas desde `at` y siguen en bucle */
export const Flujo: React.FC<{ t: number; at: number; pts: [number, number][]; color: string; n?: number; vel?: number; r?: number; seed?: number }> = ({ t, at, pts, color, n = 16, vel = 0.45, r = 7, seed = 1 }) => {
  if (t < at) return null;
  const R = rnd(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const fase = i / n + R() * 0.03, edad = (t - at) * vel - fase;
        if (edad < 0) return null;
        const u = edad % 1, [x, y] = punto(pts, u);
        return <circle key={i} cx={x} cy={y} r={r * (0.8 + 0.4 * Math.sin(Math.PI * u))} fill={color} stroke="#FFFFFF" strokeWidth={2} opacity={0.95} />;
      })}
    </g>
  );
};

export const Brillo: React.FC<{ id: string; children: React.ReactNode; u: number; color: string }> = ({ id, children, u, color }) =>
  u <= 0.01 ? null : (
    <g opacity={u} filter={`url(#${id})`}>
      <defs><filter id={id} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={14} /></filter></defs>
      <g fill={color} stroke={color} strokeWidth={10}>{children}</g>
    </g>
  );

const Rinones: React.FC<{ t: number; u: number }> = ({ t, u }) => (
  <g>
    <Brillo id={`brRin${u > 0 ? "A" : "B"}`} u={u} color="#FF9A8A"><path d={RINON} transform="translate(470 1010) scale(0.42) rotate(10)" /><path d={RINON} transform="translate(610 1010) scale(-0.42 0.42) rotate(10)" /></Brillo>
    {/* arterias renales y uréteres */}
    <path d="M556 960 L500 1000 M556 960 L590 1000" stroke="#C8343C" strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d={linea(RENAL_I.slice(5))} stroke="#E8C9A0" strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d={linea(RENAL_D.slice(5))} stroke="#E8C9A0" strokeWidth={7} fill="none" strokeLinecap="round" />
    <path d={RINON} transform="translate(470 1010) scale(0.42) rotate(10)" fill="url(#anRin)" />
    <path d={RINON} transform="translate(610 1010) scale(-0.42 0.42) rotate(10)" fill="url(#anRin)" />
    {[470, 610].map((x, i) => <ellipse key={x} cx={x - (i ? -10 : 10)} cy={990} rx={9} ry={16} fill="#FFFFFF" opacity={0.25} />)}
    {/* vejiga */}
    <path d="M512 1215 Q540 1200 568 1215 Q584 1245 562 1268 Q540 1280 518 1268 Q496 1245 512 1215Z" fill="#E7B48A" opacity={0.9} />
    <path d={`M520 1222 Q540 1214 560 1222`} stroke="#FFF2D8" strokeWidth={4} fill="none" opacity={0.6 + 0.3 * Math.sin(t * 3)} />
  </g>
);

export type Activo = { digestivo?: number; corazon?: number; rinones?: number; higado?: number };
type Flujo_ = { at: number; color: string };

/** el cuerpo en rayos X con los órganos. `activo` 0..1 enciende cada sistema; `dig` y `cor` = momento en que empieza su flujo */
export const Anatomia: React.FC<{ t: number; foco: Foco; activo: Activo; dig?: Flujo_; cor?: Flujo_; rin?: Flujo_; aparece?: number }> = ({ t, foco, activo, dig, cor, rin, aparece = 1 }) => {
  const late = Math.pow(Math.max(0, Math.sin(t * Math.PI * 2 * 1.2)), 6);
  const ac = activo.corazon ?? 0, ad = activo.digestivo ?? 0, ar = activo.rinones ?? 0, ah = activo.higado ?? 0;
  const tenue = (u: number) => 0.5 + 0.5 * u;
  const barrido = k(t % 3.2, 0, 1.4);
  return (
    <g>
      <defs>
        <radialGradient id="anFondo" cx="0.5" cy="0.45" r="0.75"><stop offset="0" stopColor="#123058" /><stop offset="1" stopColor="#040A16" /></radialGradient>
        <radialGradient id="anPiel" cx="0.5" cy="0.4" r="0.6"><stop offset="0" stopColor="#7CC8FF" stopOpacity="0.22" /><stop offset="1" stopColor="#3A7BC8" stopOpacity="0.08" /></radialGradient>
        <radialGradient id="anEst" cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor="#F8B7A0" /><stop offset="0.6" stopColor="#D9715F" /><stop offset="1" stopColor="#8E3A34" /></radialGradient>
        <radialGradient id="anHig" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#C86A52" /><stop offset="0.6" stopColor="#8E3A2C" /><stop offset="1" stopColor="#4E1A16" /></radialGradient>
        <radialGradient id="anCor" cx="0.4" cy="0.3" r="0.8"><stop offset="0" stopColor="#F07A78" /><stop offset="0.55" stopColor="#C0323C" /><stop offset="1" stopColor="#5E0F1C" /></radialGradient>
        <radialGradient id="anRin" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stopColor="#D9806E" /><stop offset="0.6" stopColor="#A2443C" /><stop offset="1" stopColor="#5A1C1C" /></radialGradient>
        <filter id="anHalo" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation={10} /></filter>
      </defs>
      <rect x={-200} y={-200} width={1480} height={2320} fill="url(#anFondo)" />
      <g opacity={aparece} transform={`translate(540 900) scale(${foco.z}) translate(${-foco.fx} ${-foco.fy})`}>
        {/* piel translúcida con borde de luz */}
        <circle cx={540} cy={330} r={95} fill="url(#anPiel)" />
        <path d={SILUETA} fill="url(#anPiel)" />
        <g filter="url(#anHalo)" opacity={0.7}>
          <circle cx={540} cy={330} r={95} fill="none" stroke="#7FD0FF" strokeWidth={8} />
          <path d={SILUETA} fill="none" stroke="#7FD0FF" strokeWidth={8} />
        </g>
        <circle cx={540} cy={330} r={95} fill="none" stroke="#BFE8FF" strokeWidth={2.5} opacity={0.8} />
        <path d={SILUETA} fill="none" stroke="#BFE8FF" strokeWidth={2.5} opacity={0.8} />
        {/* esqueleto tenue */}
        <g opacity={0.28} stroke="#D6EEFF" fill="none" strokeLinecap="round">
          {Array.from({ length: 22 }, (_, i) => <rect key={i} x={530} y={480 + i * 34} width={20} height={26} rx={7} fill="#D6EEFF" stroke="none" />)}
          {Array.from({ length: 8 }, (_, i) => {
            const y = 590 + i * 34;
            return <g key={i} strokeWidth={9}><path d={`M532 ${y} Q440 ${y - 6} 410 ${y + 50}`} /><path d={`M548 ${y} Q640 ${y - 6} 670 ${y + 50}`} /></g>;
          })}
          <path d="M540 570 L540 760" strokeWidth={16} />
          <path d="M420 1210 Q540 1150 660 1210 Q640 1290 540 1300 Q440 1290 420 1210Z" strokeWidth={8} />
        </g>
        {/* vasos: arterias y venas por todo el cuerpo (el pulso corre cuando el corazón está activo) */}
        <g fill="none" strokeLinecap="round" opacity={0.25 + 0.5 * ac}>
          <path d={linea(AORTA)} stroke="#E0464E" strokeWidth={6} />
          <path d={linea(AORTA.map(([x, y]) => [1080 - x, y] as [number, number]))} stroke="#4E7EE8" strokeWidth={6} />
          {ac > 0 && <path d={linea(AORTA)} stroke="#FFFFFF" strokeWidth={3} strokeDasharray="10 60" strokeDashoffset={-t * 120} opacity={0.5 * ac} />}
          {ac > 0 && <path d={linea(AORTA.map(([x, y]) => [1080 - x, y] as [number, number]))} stroke="#FFFFFF" strokeWidth={3} strokeDasharray="10 60" strokeDashoffset={t * 120} opacity={0.5 * ac} />}
          <path d="M560 760 L560 1200 L470 1450 L470 1720" stroke="#E0464E" strokeWidth={5} />
          <path d="M520 760 L520 1200 L610 1450 L610 1720" stroke="#4E7EE8" strokeWidth={5} />
        </g>
        {/* pulmones tenues */}
        <g opacity={0.16}>
          <path d={PULMON} transform="translate(495 700) scale(0.62)" fill="#9FD4FF" />
          <path d={PULMON} transform="translate(585 700) scale(-0.62 0.62)" fill="#9FD4FF" />
        </g>
        {/* riñones (detrás, tenues) */}
        <g opacity={0.5 * (1 - ar)}><Rinones t={t} u={0} /></g>
        {/* hígado */}
        <g opacity={tenue(Math.max(ah, ad * 0.6))}>
          <Brillo id="brHig" u={ah} color="#FF9A7A"><path d={HIGADO} transform="translate(485 870) scale(0.52) rotate(-8)" /></Brillo>
          <path d={HIGADO} transform="translate(485 870) scale(0.52) rotate(-8)" fill="url(#anHig)" />
          <path d="M420 850 Q470 835 530 845" stroke="#F0A08A" strokeWidth={5} fill="none" opacity={0.5} strokeLinecap="round" />
        </g>
        {/* aparato digestivo: esófago, estómago, intestino grueso y delgado */}
        <g opacity={tenue(ad) * (1 - 0.8 * ar)}>
          <Brillo id="brDig" u={ad} color="#FFB09A">
            <path d={ESTOMAGO} transform="translate(612 905) scale(0.55) rotate(8)" />
            <path d={linea(DELGADO)} fill="none" strokeWidth={40} />
          </Brillo>
          <path d={linea(ESOFAGO)} stroke="#C9776A" strokeWidth={14} fill="none" strokeLinecap="round" />
          <path d={ESTOMAGO} transform={`translate(612 905) scale(${0.55 * (1 + 0.04 * ad * Math.sin(t * 3))}) rotate(8)`} fill="url(#anEst)" />
          {[0, 1, 2].map((i) => <path key={i} d={`M${580 + i * 14} ${872 + i * 10} q22 30 6 64`} stroke="#9C4440" strokeWidth={4} fill="none" opacity={0.55} />)}
          <ellipse cx={592} cy={880} rx={16} ry={26} fill="#FFFFFF" opacity={0.25} transform="rotate(20 592 880)" />
          {/* grueso: marco alrededor del delgado */}
          <path d="M640 1190 L655 1060 Q660 985 610 985 L470 985 Q425 985 425 1040 L428 1190" stroke="#8E4A40" strokeWidth={42} fill="none" strokeLinecap="round" />
          <path d="M640 1190 L655 1060 Q660 985 610 985 L470 985 Q425 985 425 1040 L428 1190" stroke="#D99280" strokeWidth={32} fill="none" strokeLinecap="round" />
          <path d="M640 1190 L655 1060 Q660 985 610 985 L470 985 Q425 985 425 1040 L428 1190" stroke="#8E4A40" strokeWidth={32} fill="none" strokeDasharray="4 20" opacity={0.6} />
          {/* delgado: tubo con volumen */}
          <path d={linea(DELGADO)} stroke="#9C4A44" strokeWidth={30} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <path d={linea(DELGADO)} stroke="#E8968A" strokeWidth={23} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <path d={linea(DELGADO.map(([x, y]) => [x - 2, y - 5] as [number, number]))} stroke="#F7C2B6" strokeWidth={7} fill="none" strokeLinejoin="round" strokeLinecap="round" opacity={0.7} />
          {dig && <Flujo t={t} at={dig.at} pts={RECORRIDO_DIG} color={dig.color} n={22} vel={0.32} r={7} seed={3} />}
        </g>
        {/* riñones delante cuando se nombran, con uréteres, vejiga y el agua que los recorre */}
        {ar > 0.01 && <g opacity={ar}><Rinones t={t} u={ar} />{rin && <><Flujo t={t} at={rin.at} pts={RENAL_I} color={rin.color} n={10} vel={0.42} r={7} seed={11} /><Flujo t={t} at={rin.at + 0.2} pts={RENAL_D} color={rin.color} n={10} vel={0.42} r={7} seed={12} /></>}</g>}
        {/* corazón con aorta y vena cava; late */}
        <g opacity={tenue(ac)}>
          <Brillo id="brCor" u={ac * (0.7 + 0.3 * late)} color="#FF6A6A"><path d={CORAZON} transform={`translate(565 725) scale(${0.42 * (1 + 0.07 * late)}) rotate(-18)`} /></Brillo>
          <path d="M572 690 C580 640 610 615 585 600 C560 588 525 610 528 650" stroke="#B0283A" strokeWidth={22} fill="none" strokeLinecap="round" />
          <path d="M600 700 L606 610" stroke="#3E63C8" strokeWidth={18} strokeLinecap="round" />
          <g transform={`translate(565 725) scale(${0.42 * (1 + 0.07 * late)}) rotate(-18)`}>
            <path d={CORAZON} fill="url(#anCor)" />
            <path d="M-40 -90 C-20 -20 -40 40 -10 100" stroke="#6E1420" strokeWidth={7} fill="none" opacity={0.6} />
            <path d="M40 -80 C20 -10 50 30 30 90" stroke="#6E1420" strokeWidth={6} fill="none" opacity={0.5} />
            <ellipse cx={-70} cy={-70} rx={34} ry={20} fill="#FFFFFF" opacity={0.28} transform="rotate(-30 -70 -70)" />
          </g>
          {cor && <Flujo t={t} at={cor.at} pts={AORTA} color={cor.color} n={12} vel={0.7} r={8} seed={7} />}
        </g>
        {/* barrido de escáner */}
        <rect x={200} y={lerp(200, 1760, barrido)} width={680} height={6} fill="#9FE0FF" opacity={0.35 * Math.sin(Math.PI * barrido)} />
      </g>
    </g>
  );
};
