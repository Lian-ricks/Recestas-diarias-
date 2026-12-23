// «Omusoba: fideos envueltos en tortilla» · cocina callejera japonesa, vista desde arriba.
import React from "react";
import {
  Mundo, Cam, Sombra, camara, golpeZoom, deriva, Mano, Fogon, Sarten, Salsa, Espagueti, Trocitos, Trapo,
  Pinzas, Bol, Ing, Plato, Vapor, Chorro, Destello, Etiqueta, C, GUION, V, esc, en, k, io, outC, lerp, pop, anima, remolino, vaiven, rnd,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- paleta propia del plato ----------
const HUEVO = "#F4C64A", HUEVO_DORADO = "#E6AE38", MAYO = "#FFF7DD", MAYO_BORDE = "#E9DDB4";
const FIDEO_CRUDO = "#E8C98A", FIDEO_SOJA = "#B97638";
const CARNE = "#8A4A32", REPOLLO = "#A8D07A";

const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mezcla = (a: string, b: string, u: number) => {
  const A = hex(a), B = hex(b);
  return "#" + A.map((x, i) => Math.round(lerp(x, B[i], u)).toString(16).padStart(2, "0")).join("");
};
const rad = (g: number) => (g * Math.PI) / 180;
/** mano que sujeta un utensilio: `a` = dirección (grados) desde la punta hacia el mango; los dedos apuntan a la punta */
const manoTras = (px: number, py: number, a: number, dist: number, t: number) => ({
  x: px + Math.cos(rad(a)) * dist, y: py + Math.sin(rad(a)) * dist + Math.sin(t * 2) * 6, rot: a - 90,
});

// ---------- objetos de la cocina japonesa (dibujados aquí) ----------
/** palillos: (x, y) = puntas; `rot` = dirección hacia el extremo de atrás; `abre` separa las puntas */
const Palillos: React.FC<{ x: number; y: number; rot: number; abre?: number; largo?: number }> = ({ x, y, rot, abre = 0.2, largo = 400 }) => {
  const sep = 6 + abre * 40;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <Sombra x={largo / 2} y={0} rx={largo / 2} ry={16} o={0.18} dx={8} dy={14} />
      {[-1, 1].map((sg) => (
        <g key={sg}>
          <path d={`M0 ${sg * sep - 3} L${largo} ${sg * 14 - 7} L${largo} ${sg * 14 + 7} L0 ${sg * sep + 3} Z`} fill="#D9B27C" />
          <path d={`M${largo * 0.62} ${sg * (sep + (14 - sep) * 0.62) - 6} L${largo} ${sg * 14 - 7} L${largo} ${sg * 14 + 7} L${largo * 0.62} ${sg * (sep + (14 - sep) * 0.62) + 6} Z`} fill="#9A5B33" />
        </g>
      ))}
    </g>
  );
};
/** abanico «uchiwa» de festival de verano */
const Uchiwa: React.FC<{ x: number; y: number; rot?: number }> = ({ x, y, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <Sombra x={0} y={0} rx={140} o={0.18} />
    <rect x={-12} y={100} width={24} height={190} rx={10} fill={C.maderaLuz} />
    <circle r={140} fill="#FFFFFF" />
    <circle r={140} fill="none" stroke="#2F5E9E" strokeWidth={8} />
    {[0, 1, 2].map((i) => <path key={i} d={`M-120 ${30 + i * 28} q30 -22 60 0 t60 0 t60 0 t60 0`} fill="none" stroke="#2F5E9E" strokeWidth={9} strokeLinecap="round" opacity={0.85} />)}
    <circle cx={-20} cy={-40} r={46} fill="#D9473B" />
    {Array.from({ length: 14 }, (_, i) => <line key={i} x1={0} y1={100} x2={Math.cos(rad(-90 + (i - 6.5) * 13)) * 138} y2={100 + Math.sin(rad(-90 + (i - 6.5) * 13)) * 238} stroke="#E8E2D6" strokeWidth={2} opacity={0.5} />)}
  </g>
);
/** montón de yakisoba: fideos + carne + repollo (con `soja` 0..1 que oscurece) */
const Yakisoba: React.FC<{ r: number; soja?: number; giro?: number; seed?: number; carne?: number; repollo?: number; fideos?: number }> = ({ r, soja = 1, giro = 0, seed = 3, carne = 1, repollo = 1, fideos = 1 }) => (
  <g transform={`rotate(${giro})`}>
    {carne > 0 && <Trocitos r={r * 0.85} n={16} u={carne} color={mezcla(CARNE, "#5E2E1E", soja)} tam={r * 0.12} forma="hoja" seed={seed + 1} />}
    {repollo > 0 && <Trocitos r={r * 0.9} n={22} u={repollo} color={mezcla(REPOLLO, "#8EAF55", soja)} tam={r * 0.14} forma="tira" seed={seed + 2} />}
    {fideos > 0 && <g transform={`scale(${fideos})`}><Espagueti r={r} n={Math.round(lerp(30, 60, Math.min(1, r / 150)))} color={mezcla(FIDEO_CRUDO, FIDEO_SOJA, soja)} seed={seed} /></g>}
    {fideos > 0.9 && <Trocitos r={r * 0.75} n={10} color={mezcla(REPOLLO, "#8EAF55", soja)} tam={r * 0.13} forma="tira" seed={seed + 5} />}
    {fideos > 0.9 && <Trocitos r={r * 0.7} n={8} color={mezcla(CARNE, "#5E2E1E", soja)} tam={r * 0.11} forma="hoja" seed={seed + 6} />}
  </g>
);
/** zigzag de mayonesa sobre el paquete (en coordenadas del paquete) */
const ZIG: [number, number][] = [[-120, -70], [-60, -105], [-110, -20], [-10, -90], [-90, 40], [50, -60], [-40, 90], [100, -20], [20, 100], [120, 50]];
const zigLargo = ZIG.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - ZIG[i][0], p[1] - ZIG[i][1]), 0);
const zigPunto = (u: number): [number, number] => {
  let d = u * zigLargo;
  for (let i = 1; i < ZIG.length; i++) {
    const L = Math.hypot(ZIG[i][0] - ZIG[i - 1][0], ZIG[i][1] - ZIG[i - 1][1]);
    if (d <= L) { const f = d / L; return [lerp(ZIG[i - 1][0], ZIG[i][0], f), lerp(ZIG[i - 1][1], ZIG[i][1], f)]; }
    d -= L;
  }
  return ZIG[ZIG.length - 1];
};
const ZIG_D = "M" + ZIG.map((p) => p.join(" ")).join(" L");
/** el omusoba terminado: paquete amarillo con rayas de mayonesa. `abre` separa las mitades y deja ver los fideos */
const Paquete: React.FC<{ x: number; y: number; s?: number; rot?: number; mayo?: number; abre?: number; t?: number }> = ({ x, y, s = 1, rot = 0, mayo = 1, abre = 0 }) => {
  const W = 300, H = 250, sep = abre * 70;
  const mitad = (lado: -1 | 1) => (
    <g transform={`translate(${lado * sep} 0)`}>
      <clipPath id={`mitad${lado}${Math.round(x)}`}><rect x={lado < 0 ? -W : 0} y={-H} width={W} height={H * 2} /></clipPath>
      <g clipPath={abre > 0 ? `url(#mitad${lado}${Math.round(x)})` : undefined}>
        <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={110} fill={HUEVO_DORADO} />
        <rect x={-W / 2 + 8} y={-H / 2 + 6} width={W - 16} height={H - 14} rx={104} fill={HUEVO} />
        <ellipse cx={-50} cy={-55} rx={90} ry={34} fill="#FFE59A" opacity={0.6} transform="rotate(-18 -50 -55)" />
        {[[60, 50, 22], [-80, 60, 16], [90, -40, 12], [-20, 20, 10]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill={HUEVO_DORADO} opacity={0.35} />)}
        {mayo > 0 && <>
          <path d={ZIG_D} fill="none" stroke={MAYO_BORDE} strokeWidth={20} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${mayo * zigLargo} ${zigLargo + 10}`} transform="translate(3 4)" />
          <path d={ZIG_D} fill="none" stroke={MAYO} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${mayo * zigLargo} ${zigLargo + 10}`} />
          <path d={ZIG_D} fill="none" stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${mayo * zigLargo} ${zigLargo + 10}`} transform="translate(-3 -3)" opacity={0.8} />
        </>}
        {abre > 0 && <rect x={lado < 0 ? -10 : 0} y={-H / 2 + 20} width={10} height={H - 40} fill={HUEVO_DORADO} opacity={0.7} />}
      </g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <Sombra x={0} y={0} rx={W / 2} ry={H / 2} o={0.22} dx={8} dy={14} />
      {abre > 0 && <g>
        <clipPath id={`relleno${Math.round(x)}`}><ellipse rx={sep + 30} ry={H / 2 - 20} /></clipPath>
        <g clipPath={`url(#relleno${Math.round(x)})`}><Yakisoba r={130} seed={21} /></g>
      </g>}
      {mitad(-1)}{mitad(1)}
    </g>
  );
};

// ---------- la cocina fija ----------
const SA = { x: 330, y: 780 }, SBASE = { x: 790, y: 780 }, PLATO = { x: 560, y: 1680 };
const RS = 185;            // radio de las sartenes
const RT = 168, DT = 82;   // tortilla: radio y distancia de los pliegues

const T_CARNE = en("s03a", 0.16), T_REP = en("s03a", 0.45), T_FID = en("s03a", 0.74);
const T_MEZ = V("s03b").s, T_SOJA = en("s03b", 0.22), T_APARTA = en("s03b", 0.68);
const T_HUEVO = V("s04a").s + 0.05, T_INCL = en("s04a", 0.45);
const T_COGE = V("s05a").s + 0.1, T_PONE = en("s05a", 0.72);
const T_PLIEGUES = [0.02, 0.24, 0.46, 0.68].map((u) => en("s06a", u));
const T_VUELTA = en("s06b", 0.5);
const T_MAYO = V("s07a").s + 0.05, T_MAYO_FIN = en("s07a", 0.7), T_LISTO = en("s07a", 0.8);

/** posición de la sartén de la tortilla en cada momento */
const sartenB = (t: number) => {
  const incl = k(t, T_INCL, T_INCL + 0.9);
  const tiembla = incl > 0 && incl < 1 ? Math.sin(incl * Math.PI * 3) * 16 * Math.sin(incl * Math.PI) : 0;
  // tras el corte de s06b la sartén ya está fuera del fuego, junto al plato; se voltea encima y vuelve al fogón
  const corte = V("s06b").s - 0.15;
  const v = t < corte ? { x: SBASE.x, y: SBASE.y, rot: 0 } : anima(t, [
    { t: corte, x: 820, y: 1420, rot: 10 },
    { t: T_VUELTA - 0.1, x: PLATO.x + 10, y: PLATO.y - 20, rot: -25 },
    { t: T_VUELTA + 0.15, x: PLATO.x, y: PLATO.y - 10, rot: -40 },
    { t: T_VUELTA + 0.9, x: SBASE.x, y: SBASE.y, rot: 0 },
  ]);
  return { x: v.x + tiembla, y: v.y + tiembla * 0.4, rot: v.rot + tiembla * 0.3 };
};

/** yakisoba en la sartén grande */
const EnSartenA: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_CARNE) return null;
  const giro = t > T_MEZ ? (t - T_MEZ) * 120 : 0;
  const soja = k(t, T_SOJA + 0.1, T_SOJA + 1.0);
  const aparta = io(k(t, T_APARTA, T_APARTA + 0.5));
  const queda = 1 - 0.45 * k(t, T_COGE, T_COGE + 0.3);
  return (
    <g transform={`translate(${-aparta * 40} ${-aparta * 20})`}>
      {soja > 0 && <Salsa r={150} nivel={0.6 * soja} color="#5A2E14" t={t} brillo={false} seed={7} />}
      <g transform={`scale(${queda})`}>
        <Yakisoba r={150} soja={soja} giro={giro} carne={k(t, T_CARNE, T_CARNE + 0.4)} repollo={k(t, T_REP, T_REP + 0.4)} fideos={t > T_FID ? outC(k(t, T_FID, T_FID + 0.4)) : 0} seed={3} />
      </g>
    </g>
  );
};

/** tortilla: huevo líquido que se extiende y después cuatro solapas que se doblan sobre los fideos */
const Tortilla: React.FC<{ t: number }> = ({ t }) => {
  const plie = T_PLIEGUES.map((a) => io(k(t, a, a + 0.38)));
  // cada solapa es la cuña de su lado (entre diagonales), fuera del cuadrado central: no se pisan
  const q = RT / Math.SQRT2;
  const CUNA = `M${-DT} ${-DT} L${-q} ${-q} A${RT} ${RT} 0 0 1 ${q} ${-q} L${DT} ${-DT} Z`;
  const solapa = (i: number) => {
    const s = 1 - 2 * plie[i];
    return (
      <g key={i} transform={`rotate(${i * 90})`}>
        <g transform={`translate(0 ${-DT}) scale(1 ${s}) translate(0 ${DT})`}>
          {s < 0.98 && <path d={CUNA} fill="#2b2f3a" opacity={0.18 * (1 - s) / 2} transform="translate(5 7)" />}
          <path d={CUNA} fill={s >= 0 ? HUEVO : HUEVO_DORADO} stroke={s >= 0 ? "none" : "#D79C2C"} strokeWidth={3} />
        </g>
      </g>
    );
  };
  const nido = t > T_PONE ? pop(t, T_PONE, 0.3) : 0;
  const cerrado = k(t, T_PLIEGUES[3] + 0.36, T_PLIEGUES[3] + 0.6);
  return (
    <g>
      <rect x={-DT - 2} y={-DT - 2} width={DT * 2 + 4} height={DT * 2 + 4} fill={HUEVO} />
      <ellipse cx={-40} cy={-40} rx={60} ry={24} fill="#FFE59A" opacity={0.5} transform="rotate(-25 -40 -40)" />
      {nido > 0 && <g transform={`scale(${nido})`}><Yakisoba r={78} seed={8} /></g>}
      {[0, 1, 2, 3].map(solapa)}
      {cerrado > 0 && <g opacity={cerrado}>
        <rect x={-118} y={-118} width={236} height={236} rx={78} fill={HUEVO_DORADO} />
        <rect x={-108} y={-110} width={216} height={214} rx={70} fill="#EDB843" />
        <path d="M-70 -70 L70 70 M70 -70 L-70 70" stroke="#D79C2C" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
        <ellipse cx={-40} cy={-55} rx={50} ry={18} fill="#FFE59A" opacity={0.45} transform="rotate(-20 -40 -55)" />
      </g>}
    </g>
  );
};
const EnSartenB: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_HUEVO || t > T_VUELTA) return null;
  if (t < esc("s04").e) {
    const nivel = 0.35 * k(t, T_HUEVO + 0.15, T_HUEVO + 0.6) + 0.6 * io(k(t, T_INCL, T_INCL + 0.9));
    return <Salsa r={178} nivel={nivel} color={HUEVO} t={t} seed={5} />;
  }
  return <Tortilla t={t} />;
};

const Cocina: React.FC<{ t: number }> = ({ t }) => {
  const sb = sartenB(t);
  const listo = t > T_VUELTA;
  return (
    <g>
      <Uchiwa x={150} y={1860} rot={150} />
      <Trapo x={930} y={290} rot={8} color="#2F5E9E" />
      <Ing tipo="soja" x={170} y={1480} s={1.2} />
      <Palillos x={890} y={1520} rot={80} abre={0.05} />
      <Plato x={PLATO.x} y={PLATO.y} comida="bebida" r={230} />
      {listo && <g transform={`translate(${PLATO.x} ${PLATO.y}) scale(${1 + 0.12 * (1 - outC(k(t, T_VUELTA, T_VUELTA + 0.3)))}) translate(${-PLATO.x} ${-PLATO.y})`}>
        <Paquete x={PLATO.x} y={PLATO.y} s={0.95} rot={-8} mayo={k(t, T_MAYO, T_MAYO_FIN)} />
      </g>}
      <Fogon x={560} y={780} w={930} h={600} fuegos={[[-230, 0, 195], [230, 0, 195]]} on={[1 - k(t, T_COGE, T_COGE + 1), k(t, T_HUEVO - 0.8, T_HUEVO) * (1 - k(t, T_VUELTA, T_VUELTA + 0.5))]} />
      <Sarten x={SA.x} y={SA.y} r={RS} mango={145}><EnSartenA t={t} /></Sarten>
      <Sarten x={sb.x} y={sb.y} r={RS} rot={sb.rot} mango={40}><EnSartenB t={t} /></Sarten>
      <Vapor t={t} x={SA.x} y={SA.y - 30} ancho={180} fuerza={k(t, T_FID, T_FID + 0.5) * (1 - k(t, T_COGE + 0.5, T_COGE + 1.5))} seed={2} />
      <Vapor t={t} x={PLATO.x} y={PLATO.y - 60} ancho={160} fuerza={k(t, T_VUELTA, T_VUELTA + 0.6) * 0.8} seed={4} />
    </g>
  );
};

// ---------- S01 · gancho: el omusoba se abre con palillos ----------
const S01: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s01"), corte = V("s01b").s - 0.15;
  const abre = io(k(t, en("s01a", 0.35), en("s01a", 0.95)));
  const cam = golpeZoom(camara(t, [{ t: 0, cx: 560, cy: 1120, z: 1.45 }, { t: corte, cx: 560, cy: 1110, z: 1.3 }, { t: e.e, cx: 560, cy: 1060, z: 1.12 }]), t, [corte], 0.04);
  // palillos: entran abiertos, se clavan en el centro y separan; luego levantan fideos
  const levanta = io(k(t, en("s01b", 0.2), en("s01b", 0.7)));
  const px = 560 + 30, py = 1150 - levanta * 120;
  const pal = { x: px + Math.sin(t * 2) * 4, y: py, rot: -50 };
  const m = manoTras(pal.x, pal.y, pal.rot, 270, t);
  return (
    <Mundo cam={cam}>
      <Uchiwa x={930} y={1640} rot={-150} />
      <Trapo x={190} y={880} rot={-10} color="#2F5E9E" w={240} h={180} />
      <Ing tipo="soja" x={240} y={1420} s={1.1} />
      <Plato x={560} y={1160} comida="bebida" r={250} />
      <Paquete x={560} y={1160} s={1.15} rot={-8} abre={abre} />
      <Vapor t={t} x={560} y={1120} ancho={180} fuerza={0.4 + abre * 0.6} seed={6} />
      {levanta > 0 && <g transform={`translate(${px} ${py})`}>
        {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M${-8 + i * 4} 0 C${-30 + i * 10} ${40 + levanta * 60} ${-20 + i * 8} ${80 + levanta * 80} ${-40 + i * 16} ${120 * levanta + 10}`} fill="none" stroke={FIDEO_SOJA} strokeWidth={5} strokeLinecap="round" opacity={levanta} />)}
      </g>}
      <Palillos x={pal.x} y={pal.y} rot={pal.rot} abre={0.15 + abre * 0.4 - levanta * 0.4} />
      <Mano {...m} cierra={0.6} pulgar={0.6} />
      <Mano x={250 + Math.sin(t * 2 + 1) * 5} y={1520} rot={35} lado="izq" cierra={0.2} />
      <Destello t={t} at={en("s01a", 0.9)} x={460} y={1040} s={1.2} />
    </Mundo>
  );
};

// ---------- S02 · ingredientes ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s02");
  const ings = GUION.ingredientes ?? [];
  const POS = [[310, 740, -8], [750, 760, 10], [310, 1100, 0], [750, 1120, -6], [310, 1460, 8], [750, 1480, -20]];
  const cam = golpeZoom(deriva({ cx: 540, cy: 1120, z: 1.04 }, t, e.s, e.e, 0.06), t, [e.s]);
  return (
    <Mundo cam={cam}>
      {ings.slice(0, 6).map((g, i) => {
        const [x, y, r] = POS[i], at = e.s + 0.05 + i * 0.17;
        const p = pop(t, at, 0.35);
        const s = g.tipo === "frasco" ? 1.25 : g.tipo === "fideos" ? 1.3 : 1.6;
        return <Ing key={i} tipo={g.tipo} color={g.color} x={x} y={y + (1 - p) * 30} s={s * p} rot={r} />;
      })}
      {ings.slice(0, 6).map((g, i) => {
        const [x, y] = POS[i];
        return <Etiqueta key={`e${i}`} t={t} at={e.s + 0.15 + i * 0.17} x={x - 20} y={y + 60} texto={g.nombre} dx={i % 2 ? -90 : -60} dy={100} />;
      })}
    </Mundo>
  );
};

// ---------- S03 · saltear carne, repollo y fideos; chorrito de soja ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s03");
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: SA.x + 40, cy: SA.y + 60, z: 1.45 }, { t: T_MEZ, cx: SA.x + 20, cy: SA.y + 50, z: 1.6 }, { t: e.e, cx: SA.x + 10, cy: SA.y + 40, z: 1.7 }]), t, [e.s, T_MEZ]);
  if (t < T_MEZ - 0.1) {
    // una mano va echando cada ingrediente
    const drops: [number, string, string | undefined][] = [[T_CARNE, "carne", undefined], [T_REP, "bol", REPOLLO], [T_FID, "fideos", undefined]];
    const actual = drops.reduce((a, d, i) => (t > d[0] - 0.45 ? i : a), 0);
    const [td, tipo, color] = drops[actual];
    const m = anima(t, [{ t: td - 0.45, x: 560, y: 1500, rot: -30 }, { t: td - 0.05, x: SA.x + 170, y: SA.y + 210, rot: -35 }, { t: td + 0.3, x: 620, y: 1500, rot: -25 }]);
    const lleva = t < td;
    return (
      <Mundo cam={cam}>
        <Cocina t={t} />
        {lleva && <Ing tipo={tipo} color={color} x={m.x - 90} y={m.y - 170} s={tipo === "bol" ? 0.75 : 0.6} rot={-30} />}
        <Mano {...m} y={m.y + Math.sin(t * 2) * 6} cierra={lleva ? 0.65 : 0.2} />
        <Mano x={SA.x - 250} y={SA.y + 420 + Math.sin(t * 2 + 1) * 6} rot={40} lado="izq" cierra={0.3} />
      </Mundo>
    );
  }
  // pinzas que mezclan y chorrito de soja
  const [dx, dy] = remolino(t, 40, 1.3);
  const tip = { x: SA.x + 20 + dx, y: SA.y + 10 + dy };
  const mp = manoTras(tip.x, tip.y, 40, 470, t);
  const s = anima(t, [{ t: T_SOJA - 0.5, x: 120, y: 1500, rot: 30 }, { t: T_SOJA - 0.05, x: SA.x - 150, y: SA.y - 20, rot: 50 }, { t: T_SOJA + 0.9, x: SA.x - 150, y: SA.y - 20, rot: 55 }, { t: T_SOJA + 1.4, x: 100, y: 1550, rot: 30 }]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Chorro x1={s.x + 30} y1={s.y - 30} x2={SA.x + 10} y2={SA.y - 10} u={k(t, T_SOJA, T_SOJA + 1.0)} color="#4A2210" ancho={12} />
      {t > T_SOJA - 0.5 && t < T_SOJA + 1.4 && <>
        <Ing tipo="soja" x={s.x} y={s.y} s={0.9} />
        <Mano x={s.x - 70} y={s.y + 140} rot={s.rot} lado="izq" cierra={0.7} />
      </>}
      <Pinzas x={tip.x + Math.cos(rad(40)) * 170} y={tip.y + Math.sin(rad(40)) * 170} rot={40} abre={0.25 + 0.15 * vaiven(t, 2)} />
      <Mano {...mp} cierra={0.7} />
    </Mundo>
  );
};

// ---------- S04 · tortilla fina ----------
const S04: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s04"), sb = sartenB(t);
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: SBASE.x - 40, cy: SBASE.y + 80, z: 1.5 }, { t: e.e, cx: SBASE.x - 60, cy: SBASE.y + 60, z: 1.62 }]), t, [e.s]);
  const b = anima(t, [{ t: e.s, x: 520, y: 1350, rot: 0 }, { t: T_HUEVO + 0.1, x: SBASE.x - 150, y: SBASE.y - 20, rot: 0 }, { t: T_INCL - 0.1, x: SBASE.x - 150, y: SBASE.y - 20, rot: 0 }, { t: T_INCL + 0.4, x: 380, y: 1500, rot: 0 }]);
  const vierte = k(t, T_HUEVO + 0.1, T_INCL - 0.1);
  const grip = { x: sb.x + Math.cos(rad(40 + sb.rot)) * (RS + 260), y: sb.y + Math.sin(rad(40 + sb.rot)) * (RS + 260) };
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Chorro x1={b.x + 40} y1={b.y} x2={SBASE.x - 20} y2={SBASE.y + 10} u={vierte} color={HUEVO} ancho={22} />
      <Bol x={b.x} y={b.y} r={95} rot={b.rot}><Salsa r={80} nivel={1 - 0.7 * vierte} color={HUEVO} t={t} seed={9} /></Bol>
      <Mano x={b.x - 120} y={b.y + 150 + Math.sin(t * 2) * 6} rot={30} lado="izq" cierra={0.6} />
      <Mano {...manoTras(grip.x - Math.cos(rad(40)) * 40, grip.y - Math.sin(rad(40)) * 40, 40, 60, t)} cierra={0.75} />
    </Mundo>
  );
};

// ---------- S05 · fideos al centro de la tortilla ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s05");
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: 560, cy: 1000, z: 1.12 }, { t: e.e, cx: 600, cy: 990, z: 1.2 }]), t, [e.s]);
  const p = anima(t, [{ t: e.s, x: SA.x + 120, y: SA.y + 120, a: 60 }, { t: T_COGE, x: SA.x + 10, y: SA.y, a: 55 }, { t: T_COGE + 0.25, x: SA.x + 10, y: SA.y, a: 55 }, { t: T_PONE - 0.05, x: SBASE.x, y: SBASE.y, a: 50 }, { t: e.e, x: SBASE.x + 100, y: SBASE.y + 150, a: 45 }]);
  const lleva = t > T_COGE + 0.15 && t < T_PONE;
  const m = manoTras(p.x, p.y, p.a, 470, t);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {lleva && <g transform={`translate(${p.x} ${p.y - 10})`}><Yakisoba r={72} seed={8} /></g>}
      <Pinzas x={p.x + Math.cos(rad(p.a)) * 170} y={p.y + Math.sin(rad(p.a)) * 170} rot={p.a} abre={lleva ? 0.15 : 0.55} />
      <Mano {...m} cierra={0.7} />
      <Destello t={t} at={T_PONE + 0.1} x={SBASE.x + 60} y={SBASE.y - 60} s={0.8} />
    </Mundo>
  );
};

// ---------- S06 · cerrar como un regalo y voltear sobre el plato ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s06"), giro = V("s06b").s - 0.15;
  if (t < giro) {
    const cam = golpeZoom(camara(t, [{ t: e.s, cx: SBASE.x - 10, cy: SBASE.y + 60, z: 1.6 }, { t: giro, cx: SBASE.x - 10, cy: SBASE.y + 40, z: 1.75 }]), t, [e.s]);
    // el índice empuja cada solapa hacia el centro
    const idx = T_PLIEGUES.reduce((a, s, i) => (t > s - 0.15 ? i : a), 0);
    const ang = idx * 90 - 90, u = k(t, T_PLIEGUES[idx], T_PLIEGUES[idx] + 0.38);
    const dist = lerp(RT - 10, 20, io(u));
    const punta = { x: SBASE.x + Math.cos(rad(ang)) * dist, y: SBASE.y + Math.sin(rad(ang)) * dist };
    const m = manoTras(punta.x, punta.y, 35, 250, t);
    return (
      <Mundo cam={cam}>
        <Cocina t={t} />
        <Mano {...m} cierra={0.9} indice={0} />
        <Mano x={SBASE.x - 330} y={SBASE.y + 380 + Math.sin(t * 2 + 1) * 6} rot={40} lado="izq" cierra={0.3} />
      </Mundo>
    );
  }
  const cam = golpeZoom(camara(t, [{ t: giro, cx: 640, cy: 1800, z: 1.15 }, { t: T_VUELTA + 0.3, cx: 600, cy: 1800, z: 1.2 }, { t: e.e, cx: 570, cy: 1790, z: 1.3 }]), t, [giro, T_VUELTA]);
  const sb = sartenB(t);
  const grip = { x: sb.x + Math.cos(rad(40 + sb.rot)) * (RS + 230), y: sb.y + Math.sin(rad(40 + sb.rot)) * (RS + 230) };
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Mano {...manoTras(grip.x, grip.y, 40 + sb.rot, 60, t)} cierra={0.75} />
      <Destello t={t} at={T_VUELTA + 0.35} x={PLATO.x - 90} y={PLATO.y - 80} s={1.2} />
    </Mundo>
  );
};

// ---------- S07 · rayas de mayonesa… y listo ----------
const S07: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s07");
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: PLATO.x, cy: PLATO.y + 20, z: 1.6 }, { t: T_LISTO, cx: PLATO.x, cy: PLATO.y + 20, z: 1.7 }, { t: e.e, cx: PLATO.x, cy: PLATO.y + 20, z: 1.8 }]), t, [e.s, T_LISTO]);
  const u = k(t, T_MAYO, T_MAYO_FIN);
  // punto del zigzag en el mundo (paquete en el plato: s 0.95, rot -8)
  const [zx, zy] = zigPunto(u), c = Math.cos(rad(-8)), s = Math.sin(rad(-8));
  const px = PLATO.x + (zx * c - zy * s) * 0.95, py = PLATO.y + (zx * s + zy * c) * 0.95;
  const sale = io(k(t, T_MAYO_FIN, T_MAYO_FIN + 0.5));
  // frasco: la boquilla (x local ≈ +154) toca el punto y el cuerpo queda abajo a la derecha (40°)
  const fx = px + sale * 450, fy = py + sale * 380;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {u > 0 && u < 1 && <circle cx={px} cy={py} r={9} fill={MAYO} />}
      <g transform={`translate(${fx} ${fy}) rotate(-140) scale(0.85) translate(-158 0)`}>
        <Ing tipo="frasco" color={MAYO} x={0} y={0} s={1} rot={0} />
      </g>
      <Mano {...manoTras(fx, fy, 40, 280, t)} cierra={0.7} />
      <Destello t={t} at={T_LISTO} x={PLATO.x - 80} y={PLATO.y - 70} s={1.4} />
      <Destello t={t} at={T_LISTO + 0.15} x={PLATO.x + 90} y={PLATO.y + 50} s={1} />
    </Mundo>
  );
};

// ---------- S08 · cierre: palillos que lo abren ----------
const S08: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s08");
  const cam = deriva(golpeZoom({ cx: PLATO.x, cy: PLATO.y - 10, z: 1.5 }, t, [e.s]), t, e.s, e.e, 0.12);
  const abre = io(k(t, e.s + 0.15, e.e - 0.2));
  const pal = { x: PLATO.x + 20 + Math.sin(t * 2) * 4, y: PLATO.y + 10 - abre * 30, rot: -45 };
  return (
    <Mundo cam={cam}>
      <Ing tipo="soja" x={170} y={1480} s={1.2} />
      <Uchiwa x={150} y={1860} rot={150} />
      <Palillos x={890} y={1520} rot={80} abre={0.05} />
      <Plato x={PLATO.x} y={PLATO.y} comida="bebida" r={230} />
      <Paquete x={PLATO.x} y={PLATO.y} s={0.95} rot={-8} abre={abre * 0.8} />
      <Vapor t={t} x={PLATO.x} y={PLATO.y - 40} ancho={160} fuerza={0.6 + abre * 0.4} seed={9} />
      <Palillos x={pal.x} y={pal.y} rot={pal.rot} abre={0.15 + abre * 0.45} />
      <Mano {...manoTras(pal.x, pal.y, pal.rot, 270, t)} cierra={0.6} pulgar={0.6} />
      <Destello t={t} at={e.s + 0.2} x={PLATO.x - 100} y={PLATO.y - 90} s={1.1} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s01: S01, s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07, s08: S08 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "plato", t: 0.05, v: 0.8 },
  { s: "whoosh", t: en("s01a", 0.35), v: 0.6 },
  ...(GUION.ingredientes ?? []).slice(0, 6).map((_, i) => ({ s: "pop" as Sfx, t: esc("s02").s + 0.05 + i * 0.17, v: 0.7 })),
  { s: "chisporroteo", t: T_CARNE, v: 1 },
  { s: "chisporroteo", t: T_REP, v: 0.7 },
  { s: "chisporroteo", t: T_FID, v: 0.8 },
  { s: "remover", t: T_MEZ, v: 0.9 },
  { s: "chorrito", t: T_SOJA, v: 0.9 },
  { s: "chisporroteo", t: T_SOJA + 0.3, v: 0.8 },
  { s: "chorrito", t: T_HUEVO + 0.1, v: 0.8 },
  { s: "chisporroteo", t: T_HUEVO + 0.3, v: 0.7 },
  { s: "click", t: T_PONE, v: 0.6 },
  ...T_PLIEGUES.map((a) => ({ s: "tic" as Sfx, t: a + 0.2, v: 0.6 })),
  { s: "whoosh", t: T_VUELTA - 0.3, v: 0.8 },
  { s: "plato", t: T_VUELTA, v: 0.9 },
  { s: "chorrito", t: T_MAYO, v: 0.7 },
  { s: "ding", t: T_LISTO, v: 0.9 },
  { s: "whoosh", t: esc("s08").s, v: 0.5 },
];
