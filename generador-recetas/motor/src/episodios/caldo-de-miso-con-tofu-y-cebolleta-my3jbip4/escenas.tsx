// «Caldo de miso con tofu y cebolleta» · escenas de la receta (ingredientes y pasos). Gancho, beneficios y cierre los pone el motor.
import React from "react";
import {
  Mundo, Cam, Sombra, camara, golpeZoom, deriva, Mano, Fogon, Olla, Salsa, Trocitos, Tabla, Cuchillo, Planta, Trapo,
  Cuchara, Bol, Ing, Vapor, Chorro, Cae, Destello, Etiqueta, C, GUION, V, esc, en, k, io, outC, lerp, pop, anima, remolino, vaiven, rnd,
} from "../../kit";
import type { Sfx } from "../../Video";

// ---------- posiciones fijas de la cocina ----------
const OLLA = { x: 470, y: 800 }, RO = 200;
const TOFU = { x: 790, y: 1320 };
const BOL_AGUA = { x: 190, y: 1260 };
const MISO = { x: 200, y: 1560 }, CEB = { x: 530, y: 1590 }, NORI = { x: 870, y: 1640 };
const PERILLA = { x: 796, y: 1046 };

// ---------- momentos (todo sale de la voz) ----------
const T_AGUA = V("s03a").s + 0.15, T_AGUA_F = en("s03a", 0.7), T_BAJA = en("s03a", 0.82);
const T_MISO = en("s04a", 0.3), T_R2 = V("s04b").s, T_DORADO = en("s04b", 0.85);
const T_CORTE_A = V("s05a").s - 0.05, T_CORTE_B = en("s05a", 0.5), T_ECHA = en("s05a", 0.72);
const T_NORI = V("s06a").s + 0.05, T_NORI_F = en("s06a", 0.5);
const T_CEB = V("s07a").s + 0.05, T_LISTO = en("s07a", 0.78);

const MISO_COL = "#C9954A", AGUA_COL = "#D6E6EE", NORI_COL = "#22332A";

/** giro acumulado del caldo (grados): rápido al disolver el miso, lento después */
const giro = (t: number) => {
  if (t < T_MISO) return 0;
  return 110 * (Math.min(t, T_R2) - T_MISO) + 14 * Math.max(0, t - T_R2);
};
const rotar = (x: number, y: number, g: number): [number, number] => {
  const r = (g * Math.PI) / 180;
  return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)];
};
/** mano derecha colocada para que la punta del índice quede en (px, py) */
const manoEnPunta = (px: number, py: number, rot: number, lado: "der" | "izq" = "der") => {
  const esp = lado === "izq" ? -1 : 1, r = (rot * Math.PI) / 180;
  const lx = -60 * esp, ly = -207;
  return { x: px - (lx * Math.cos(r) - ly * Math.sin(r)), y: py - (lx * Math.sin(r) + ly * Math.cos(r)), rot };
};

// ---------- tofu: 4×3 cubitos ----------
const CUBO = 38, COLS = 4, FILAS = 3;
const CUBOS = (() => {
  const R = rnd(77), out: { tx: number; ty: number; ox: number; oy: number; orden: number; rot: number }[] = [];
  for (let f = 0; f < FILAS; f++) for (let c = 0; c < COLS; c++) {
    const a = R() * Math.PI * 2, d = 30 + Math.sqrt(R()) * 120;
    out.push({ tx: (c - 1.5) * CUBO, ty: (f - 1) * CUBO, ox: Math.cos(a) * d, oy: Math.sin(a) * d, orden: R(), rot: R() * 90 });
  }
  return out;
})();
const salida = (i: number) => T_ECHA + CUBOS[i].orden * 0.22;
const VUELO = 0.42;

const Cubito: React.FC<{ x: number; y: number; s?: number; rot?: number }> = ({ x, y, s = 1, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-CUBO / 2 + 2} y={-CUBO / 2 + 2} width={CUBO - 4} height={CUBO - 4} rx={6} fill="#F7F3E6" stroke="#E2D9BE" strokeWidth={2.5} />
    <rect x={-CUBO / 2 + 7} y={-CUBO / 2 + 7} width={12} height={5} rx={2.5} fill="#fff" opacity={0.8} />
  </g>
);

// ---------- recipientes dibujados aquí ----------
const BolAgua: React.FC<{ x: number; y: number; nivel: number; inclina?: number }> = ({ x, y, nivel, inclina = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${-35 * inclina}) scale(${1 - 0.12 * inclina} 1) translate(${-x} ${-y})`}>
    <Bol x={x} y={y} r={110} color="#FFFFFF">
      {nivel > 0 && <circle cx={-14 * inclina} r={92 * (0.35 + 0.65 * nivel)} fill={AGUA_COL} />}
      {nivel > 0 && <ellipse cx={-30} cy={-30} rx={40} ry={12} fill="#fff" opacity={0.5} transform="rotate(-30 -30 -30)" />}
    </Bol>
  </g>
);
const BolMiso: React.FC<{ x: number; y: number; t: number }> = ({ x, y, t }) => {
  const usado = k(t, T_MISO - 0.8, T_MISO - 0.6);
  return (
    <Bol x={x} y={y} r={92} color="#3E5A4A">
      <circle r={62} fill={MISO_COL} />
      <circle cx={-14} cy={-12} r={30} fill="#D9A65A" />
      {usado > 0 && <circle cx={18} cy={14} r={22 * usado} fill="#A9783A" />}
    </Bol>
  );
};
const PicadoCeb: React.FC<{ r: number; n?: number; seed?: number }> = ({ r, n = 46, seed = 5 }) => (
  <g>
    <Trocitos r={r} n={n} color={C.hojaLuz} tam={15} seed={seed} />
    <Trocitos r={r * 0.9} n={Math.round(n / 3)} color="#F2F4E6" tam={11} seed={seed + 3} />
    <Trocitos r={r * 0.8} n={Math.round(n / 4)} color={C.hoja} tam={9} seed={seed + 6} />
  </g>
);
const BolCeb: React.FC<{ x: number; y: number; rot?: number; queda?: number }> = ({ x, y, rot = 0, queda = 1 }) => (
  <g transform={`rotate(${rot} ${x} ${y})`}>
    <Bol x={x} y={y} r={86} color="#FFFFFF">{queda > 0.05 && <PicadoCeb r={60 * (0.5 + 0.5 * queda)} n={Math.round(50 * queda) + 4} />}</Bol>
  </g>
);
const Nori: React.FC<{ x: number; y: number }> = ({ x, y }) => <Ing tipo="nori" x={x} y={y} s={0.8} rot={-8} />;

/** tofu sobre la tabla: bloque → cortes → cubitos separados → (vuelan a la olla) */
const TofuTabla: React.FC<{ t: number }> = ({ t }) => {
  if (t < T_CORTE_A) {
    return (
      <g>
        <Sombra x={TOFU.x} y={TOFU.y} rx={90} ry={66} o={0.22} />
        <rect x={TOFU.x - 76} y={TOFU.y - 57} width={152} height={114} rx={10} fill="#F7F3E6" stroke="#E2D9BE" strokeWidth={3} />
        <rect x={TOFU.x - 64} y={TOFU.y - 47} width={50} height={8} rx={4} fill="#fff" opacity={0.8} />
      </g>
    );
  }
  const sep = 6 * outC(k(t, T_CORTE_B, T_CORTE_B + 0.3));
  return (
    <g>
      <Sombra x={TOFU.x} y={TOFU.y} rx={92} ry={68} o={0.2} />
      {CUBOS.map((c, i) => (t < salida(i) ? <Cubito key={i} x={TOFU.x + c.tx * (1 + sep / CUBO)} y={TOFU.y + c.ty * (1 + sep / CUBO)} /> : null))}
    </g>
  );
};
/** cubitos en vuelo de la tabla a la olla (arco: crecen en el aire) */
const TofuVuela: React.FC<{ t: number }> = ({ t }) => (
  <g>
    {CUBOS.map((c, i) => {
      const u = k(t, salida(i), salida(i) + VUELO);
      if (u <= 0 || u >= 1) return null;
      const [ex, ey] = rotar(c.ox, c.oy, giro(t));
      const x = lerp(TOFU.x + c.tx, OLLA.x + ex, io(u)), y = lerp(TOFU.y + c.ty, OLLA.y + ey, io(u)) - Math.sin(u * Math.PI) * 80;
      return <Cubito key={i} x={x} y={y} s={1 + Math.sin(u * Math.PI) * 0.5} rot={c.rot * u} />;
    })}
  </g>
);

// ---------- lo que hay en la olla (función pura de t) ----------
const RN = rnd(40), RT = rnd(91);
const NUBES = Array.from({ length: 11 }, (_, i) => ({ a: i * 32.7 + RN() * 20, d: 20 + RN() * 110, r: 40 + RN() * 50, f: RN() * 0.5 }));
const TIRAS = Array.from({ length: 11 }, (_, i) => { const R = RT; const a = i * 2.4 + R() * 0.8, d = 30 + Math.sqrt(R()) * 120; return { x: Math.cos(a) * d, y: Math.sin(a) * d, rot: R() * 180, L: 60 + R() * 40, at: T_NORI + 0.1 + (i / 11) * (T_NORI_F - T_NORI) }; });

const EnOlla: React.FC<{ t: number }> = ({ t }) => {
  const agua = k(t, T_AGUA, T_AGUA_F);
  if (agua <= 0) return null;
  const dor = io(k(t, T_MISO + 0.2, T_DORADO));
  const g = giro(t);
  return (
    <g>
      {agua < 1 ? <Salsa r={RO - 8} nivel={0.25 + 0.85 * outC(agua)} color={AGUA_COL} t={t} brillo={false} /> : <circle r={RO} fill={AGUA_COL} />}
      {dor > 0 && <circle r={RO} fill="url(#gMiso)" opacity={dor} />}
      {/* la nube dorada del miso que se abre al disolverse */}
      {t > T_MISO && t < T_DORADO + 1.5 && (
        <g transform={`rotate(${g * 0.8})`} opacity={1 - k(t, T_DORADO, T_DORADO + 1.5) * 0.7}>
          {NUBES.map((n, i) => {
            const u = k(t, T_MISO + n.f, T_DORADO);
            if (u <= 0) return null;
            const [x, y] = rotar(n.d * outC(u), 0, n.a);
            return <circle key={i} cx={x} cy={y} r={n.r * (0.4 + 0.8 * outC(u))} fill="#E8BE6E" opacity={0.75 * Math.sin(Math.min(1, u * 1.2) * Math.PI * 0.5 + 0.2)} filter="url(#sb)" />;
          })}
        </g>
      )}
      {dor > 0.6 && <g transform={`rotate(${g})`}><Trocitos r={150} n={30} color="#B98640" tam={6} seed={23} u={k(t, T_MISO + 1, T_DORADO)} /></g>}
      {/* tofu, nori y cebolleta: lo que entra se queda */}
      <g transform={`rotate(${g})`}>
        {CUBOS.map((c, i) => (t >= salida(i) + VUELO ? <Cubito key={i} x={c.ox + Math.sin(t * 1.6 + i) * 2} y={c.oy + Math.cos(t * 1.3 + i) * 2} rot={c.rot} /> : null))}
        {TIRAS.map((s, i) => {
          const u = k(t, s.at, s.at + 0.3);
          if (u <= 0) return null;
          return <rect key={`n${i}`} x={s.x - s.L / 2} y={s.y - 8} width={s.L} height={16} rx={4} fill={NORI_COL} opacity={0.5 + 0.45 * u} transform={`rotate(${s.rot + Math.sin(t + i) * 4} ${s.x} ${s.y})`} />;
        })}
        {t > T_CEB && <g opacity={k(t, T_CEB, T_CEB + 0.3)}><Trocitos r={155} n={60} u={k(t, T_CEB + 0.15, T_LISTO)} color={C.hojaLuz} tam={15} seed={31} /><Trocitos r={140} n={22} u={k(t, T_CEB + 0.15, T_LISTO)} color="#F2F4E6" tam={11} seed={35} /></g>}
      </g>
      <ellipse cx={-RO * 0.3} cy={-RO * 0.35} rx={RO * 0.4} ry={RO * 0.12} fill="#fff" opacity={0.16} transform={`rotate(-30 ${-RO * 0.3} ${-RO * 0.35})`} />
    </g>
  );
};

const Cocina: React.FC<{ t: number; sinAgua?: boolean; sinCeb?: boolean }> = ({ t, sinAgua, sinCeb }) => {
  const fuego = k(t, esc("s03").s, esc("s03").s + 0.4) * (1 - 0.45 * k(t, T_BAJA, T_BAJA + 0.3));
  const vapor = 0.45 * k(t, T_AGUA_F - 0.6, T_AGUA_F + 0.6) + 0.35 * k(t, en("s06a", 0.55), en("s06a", 0.85));
  return (
    <g>
      <defs>
        <radialGradient id="gMiso" cx="0.42" cy="0.38" r="0.75"><stop offset="0" stopColor="#ECCB83" /><stop offset="1" stopColor="#C8994F" /></radialGradient>
      </defs>
      <Trapo x={990} y={1000} w={200} h={300} rot={6} />
      <Planta x={980} y={420} t={t} />
      <Tabla x={800} y={1330} w={420} h={280} rot={-5} />
      <TofuTabla t={t} />
      {!sinAgua && <BolAgua x={BOL_AGUA.x} y={BOL_AGUA.y} nivel={t > T_AGUA_F ? 0.05 : 1} />}
      <BolMiso x={MISO.x} y={MISO.y} t={t} />
      {!sinCeb && <BolCeb x={CEB.x} y={CEB.y} queda={t > T_LISTO ? 0.2 : 1} />}
      <Nori x={NORI.x} y={NORI.y} />
      <Fogon x={470} y={800} w={760} h={560} fuegos={[[0, 0, 215], [270, 170, 80]]} on={[fuego, 0]} />
      <Olla x={OLLA.x} y={OLLA.y} t={t} r={RO} agua={false}><EnOlla t={t} /></Olla>
      <Vapor t={t} x={OLLA.x} y={OLLA.y - 40} fuerza={vapor} ancho={240} />
      <TofuVuela t={t} />
    </g>
  );
};

const resp = (t: number, f = 0) => Math.sin(t * 2 + f) * 6;

// ---------- S02 · ingredientes ----------
const POS: [number, number, number][] = [[300, 480, -8], [790, 490, 6], [300, 740, 4], [790, 750, -6], [540, 990, 0]];
const ESCALA: Record<string, number> = { frasco: 1.15, tofu: 1.55, nori: 1.25, cebolleta: 1.45, bol: 1.4 };
const atIng = (i: number) => { const s = esc("s02").s; return i < 2 ? s - 0.3 + i * 0.12 : s + 0.15 + (i - 2) * 0.3; };

const S02: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s02"), ings = (GUION.ingredientes ?? []).slice(0, 5);
  const cam = golpeZoom(deriva({ cx: 545, cy: 900, z: 1.02 }, t, e.s - 0.3, e.e, 0.07), t, [e.s]);
  return (
    <Mundo cam={cam}>
      <Trapo x={150} y={1250} w={260} h={200} rot={-10} />
      <Planta x={980} y={1230} t={t} />
      {ings.map((g, i) => {
        const [x, y, r] = POS[i], p = pop(t, atIng(i), 0.35);
        if (p <= 0) return null;
        const s = (ESCALA[g.tipo] ?? 1.3) * p, yy = y + (1 - p) * 30;
        if (/agua/i.test(g.nombre)) return <g key={i} transform={`translate(${x} ${yy}) scale(${s / 1.4}) translate(${-x} ${-yy})`}><BolAgua x={x} y={yy} nivel={1} /></g>;
        if (g.tipo === "frasco") return <g key={i} transform={`translate(${x} ${yy}) scale(${s / 1.15}) translate(${-x} ${-yy})`}><BolMiso x={x} y={yy} t={0} /></g>;
        return <Ing key={i} tipo={g.tipo} color={g.color} x={x} y={yy} s={s} rot={r} />;
      })}
      {ings.map((g, i) => {
        const [x, y] = POS[i];
        return <Etiqueta key={`e${i}`} t={t} at={atIng(i) + 0.2} x={x + (i % 2 ? -60 : 40)} y={y - 60} texto={g.nombre} dx={i === 4 ? 90 : 50} dy={-70} />;
      })}
    </Mundo>
  );
};

// ---------- S03 · agua a la olla y fuego bajo ----------
const S03: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s03");
  const cam: Cam = golpeZoom(camara(t, [{ t: e.s, cx: 420, cy: 960, z: 1.32 }, { t: T_AGUA_F, cx: 480, cy: 960, z: 1.25 }, { t: e.e, cx: 560, cy: 960, z: 1.3 }]), t, [e.s]);
  const b = anima(t, [{ t: e.s, x: 210, y: 1150, i: 0.2 }, { t: T_AGUA - 0.05, x: 215, y: 1000, i: 1 }, { t: T_AGUA_F + 0.1, x: 215, y: 1000, i: 1 }, { t: e.e, x: BOL_AGUA.x, y: BOL_AGUA.y, i: 0 }]);
  const nivel = 1 - k(t, T_AGUA, T_AGUA_F) * 0.95;
  // mano derecha que baja el fuego (toca la perilla)
  const toca = manoEnPunta(PERILLA.x, PERILLA.y, -25);
  const md = anima(t, [{ t: T_BAJA - 0.6, x: toca.x + 260, y: toca.y + 420 }, { t: T_BAJA - 0.05, x: toca.x, y: toca.y }, { t: T_BAJA + 0.25, x: toca.x, y: toca.y + 8 }, { t: e.e, x: toca.x + 120, y: toca.y + 260 }]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} sinAgua />
      <Mano x={b.x - 120} y={b.y + 210 + resp(t)} rot={28} lado="izq" cierra={0.55} />
      <BolAgua x={b.x} y={b.y} nivel={nivel} inclina={b.i * 0.6} />
      <Chorro x1={b.x + 70} y1={b.y - 75} x2={OLLA.x - 30} y2={OLLA.y + 10} u={k(t, T_AGUA, T_AGUA_F)} color="#E4F0F5" ancho={26} />
      {t > T_BAJA - 0.6 && <Mano x={md.x} y={md.y + resp(t, 1)} rot={-25} cierra={0.9} indice={0} />}
      <Destello t={t} at={T_BAJA} x={PERILLA.x} y={PERILLA.y} s={0.6} />
    </Mundo>
  );
};

// ---------- S04 · disolver el miso: nube dorada ----------
const TH = 35, DIR = [Math.cos((TH * Math.PI) / 180), Math.sin((TH * Math.PI) / 180)];
const ROT_CUCH = (Math.atan2(-DIR[0], DIR[1]) * 180) / Math.PI;
const CucharaEnMano: React.FC<{ hx: number; hy: number; bola: number }> = ({ hx, hy, bola }) => (
  <g>
    <Mano x={hx + DIR[0] * 470} y={hy + DIR[1] * 470} rot={ROT_CUCH} cierra={0.75} />
    <Cuchara x={hx + DIR[0] * 120} y={hy + DIR[1] * 120} rot={TH} />
    {bola > 0.02 && <g><circle cx={hx - 4} cy={hy - 2} r={36 * bola} fill={MISO_COL} /><circle cx={hx - 14} cy={hy - 12} r={14 * bola} fill="#DDB06A" /></g>}
  </g>
);
const S04: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s04"), sale = T_R2 + 0.35;
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: 500, cy: 920, z: 1.5 }, { t: T_R2, cx: 480, cy: 905, z: 1.62 }, { t: e.e, cx: 470, cy: 890, z: 1.82 }]), t, [e.s, T_R2]);
  const entra = anima(t, [{ t: e.s, x: 760, y: 1180 }, { t: T_MISO - 0.15, x: OLLA.x + 10, y: OLLA.y + 10 }]);
  const [rx, ry] = remolino(t, t < T_MISO ? 0 : 55 * k(t, T_MISO, T_MISO + 0.3), 1.6);
  const fuera = io(k(t, sale, sale + 0.5));
  const hx = entra.x + rx + fuera * 520, hy = entra.y + ry + fuera * 520;
  const bola = 1 - k(t, T_MISO, T_MISO + 1.1);
  const punta = manoEnPunta(OLLA.x + 175, OLLA.y - 20, -70);
  const pm = anima(t, [{ t: sale + 0.2, x: punta.x + 420, y: punta.y + 150 }, { t: sale + 0.6, x: punta.x, y: punta.y }, { t: e.e, x: punta.x + 30, y: punta.y + 10 }]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {fuera < 1 && <CucharaEnMano hx={hx} hy={hy} bola={bola} />}
      {t > sale + 0.2 && <Mano x={pm.x} y={pm.y + resp(t)} rot={-70} cierra={0.9} indice={0} />}
      <Destello t={t} at={T_DORADO - 0.2} x={OLLA.x - 70} y={OLLA.y - 60} s={1.1} />
    </Mundo>
  );
};

// ---------- S05 · cortar el tofu en cubitos y echarlo ----------
const S05: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s05");
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: 790, cy: 1450, z: 1.5 }, { t: T_CORTE_B, cx: 780, cy: 1440, z: 1.58 }, { t: T_ECHA - 0.05, cx: 640, cy: 1120, z: 1.12 }, { t: e.e, cx: 520, cy: 960, z: 1.22 }]), t, [e.s, T_ECHA]);
  const u = k(t, T_CORTE_A, T_CORTE_B) * 3, j = Math.min(2, Math.floor(u)), fr = Math.min(1, u - j);
  const kx = TOFU.x - 38 + lerp(j, Math.min(j + 1, 2), io(k(fr, 0.6, 1))) * 38, alza = Math.sin(fr * Math.PI) * 26;
  const fueraK = io(k(t, T_CORTE_B + 0.05, T_ECHA));
  const cx = kx + fueraK * 380, cy = TOFU.y + 10 - alza + fueraK * 300;
  // mano izquierda: sujeta el tofu y luego lo empuja hacia la olla
  const mi = anima(t, [{ t: e.s, x: TOFU.x - 245, y: TOFU.y + 150, rot: 50 }, { t: T_ECHA - 0.15, x: TOFU.x - 245, y: TOFU.y + 170, rot: 45 }, { t: T_ECHA + 0.15, x: TOFU.x - 180, y: TOFU.y - 60, rot: 20 }, { t: e.e, x: TOFU.x - 260, y: TOFU.y + 300, rot: 30 }]);
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      {/* líneas de corte que van apareciendo */}
      {t > T_CORTE_A && t < T_CORTE_B + 0.05 && [0, 1, 2].map((c) => (c < j || (c === j && fr > 0.5)) && (
        <line key={c} x1={TOFU.x - 38 + c * 38} y1={TOFU.y - 57} x2={TOFU.x - 38 + c * 38} y2={TOFU.y + 57} stroke="#D6CBA9" strokeWidth={3} />
      ))}
      <Mano x={mi.x} y={mi.y + resp(t)} rot={mi.rot} lado="izq" s={0.85} cierra={t < T_ECHA - 0.15 ? 0.35 : 0.1} abre={t > T_ECHA - 0.15 ? 0.6 : 0} />
      {fueraK < 1 && <g>
        <Mano x={cx + 30} y={cy + 330} rot={-6} s={0.85} cierra={0.75} />
        <Cuchillo x={cx} y={cy} rot={90} s={1 + alza * 0.002} />
      </g>}
      <TofuVuela t={t} />
    </Mundo>
  );
};

// ---------- S06 · tiras de nori… huele a mar ----------
const S06: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s06"), mar = en("s06a", 0.55);
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: 440, cy: 880, z: 1.75 }, { t: mar - 0.1, cx: 455, cy: 885, z: 1.68 }, { t: e.e, cx: 480, cy: 880, z: 1.5 }]), t, [e.s, mar]);
  const [dx, dy] = remolino(t, 40, 1.1);
  const mi = anima(t, [{ t: e.s, x: OLLA.x - 300, y: OLLA.y + 460, rot: 35 }, { t: T_NORI + 0.1, x: OLLA.x - 210, y: OLLA.y + 270, rot: 32 }, { t: T_NORI_F, x: OLLA.x - 210, y: OLLA.y + 270, rot: 32 }, { t: T_NORI_F + 0.5, x: OLLA.x - 460, y: OLLA.y + 660, rot: 40 }]);
  const enMano = 1 - k(t, T_NORI, T_NORI_F);
  const fx = mi.x + dx * (1 - k(t, T_NORI_F, T_NORI_F + 0.2)), fy = mi.y + dy * (1 - k(t, T_NORI_F, T_NORI_F + 0.2));
  const r = (mi.rot * Math.PI) / 180, px = fx + Math.sin(r) * 175, py = fy - Math.cos(r) * 175;
  const abanico = vaiven(t, 2.2) * 12;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} />
      <Mano x={fx} y={fy + resp(t)} rot={mi.rot} lado="izq" cierra={0.55} pulgar={0.7} s={0.9} />
      {enMano > 0.05 && [0, 1, 2, 3].map((i) => i < Math.ceil(enMano * 4) && (
        <rect key={i} x={px - 50 + i * 6} y={py - 8 + i * 12 - 18} width={100} height={16} rx={4} fill={NORI_COL} transform={`rotate(${-50 + i * 14} ${px} ${py})`} />
      ))}
      {t > mar - 0.2 && <Mano x={OLLA.x + 260 + (1 - outC(k(t, mar - 0.2, mar + 0.2))) * 300} y={OLLA.y + 300 + resp(t, 2)} rot={-40 + abanico} abre={1} cierra={0.05} />}
    </Mundo>
  );
};

// ---------- S07 · cebolleta picada y listo ----------
const S07: React.FC<{ t: number }> = ({ t }) => {
  const e = esc("s07");
  const cam = golpeZoom(camara(t, [{ t: e.s, cx: 500, cy: 900, z: 1.5 }, { t: T_LISTO, cx: 480, cy: 890, z: 1.62 }, { t: e.e, cx: 470, cy: 880, z: 1.78 }]), t, [e.s, T_LISTO]);
  const sacude = vaiven(t, 4) * 10 * (t > T_CEB && t < T_LISTO ? 1 : 0);
  const llega = outC(k(t, e.s - 0.1, T_CEB));
  const sale = io(k(t, T_LISTO, T_LISTO + 0.45));
  const bx = lerp(CEB.x + 150, OLLA.x + 210, llega) + sale * 450 + sacude, by = lerp(CEB.y - 300, OLLA.y - 20, llega) + sale * 500;
  const queda = 1 - k(t, T_CEB, T_LISTO) * 0.8;
  return (
    <Mundo cam={cam}>
      <Cocina t={t} sinCeb />
      <Cae t={t} a={T_CEB + 0.05} b={T_LISTO - 0.2} x={OLLA.x + 20} y={OLLA.y} ancho={240} color={C.hojaLuz} tam={15} n={55} seed={12} />
      <Cae t={t} a={T_CEB + 0.1} b={T_LISTO - 0.2} x={OLLA.x + 10} y={OLLA.y + 10} ancho={200} color="#F2F4E6" tam={11} n={20} seed={15} />
      <Mano x={bx + 170} y={by + 180 + resp(t)} rot={-42} cierra={0.6} />
      <BolCeb x={bx} y={by} rot={-30 + sacude} queda={queda} />
      <Destello t={t} at={T_LISTO} x={OLLA.x - 70} y={OLLA.y - 60} s={1.4} />
      <Destello t={t} at={T_LISTO + 0.15} x={OLLA.x + 80} y={OLLA.y + 40} s={1} />
      <Destello t={t} at={T_LISTO + 0.3} x={OLLA.x - 20} y={OLLA.y + 110} s={0.8} />
    </Mundo>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  ...(GUION.ingredientes ?? []).slice(0, 5).map((_, i) => ({ s: "pop" as Sfx, t: atIng(i), v: 0.7 })),
  { s: "whoosh", t: esc("s03").s, v: 0.6 },
  { s: "chorrito", t: T_AGUA, v: 1 },
  { s: "click", t: T_BAJA, v: 0.9 },
  { s: "remover", t: T_MISO, v: 1 },
  { s: "whoosh", t: T_R2, v: 0.5 },
  { s: "corte", t: T_CORTE_A + (T_CORTE_B - T_CORTE_A) * 0.15, v: 0.8 },
  { s: "corte", t: T_CORTE_A + (T_CORTE_B - T_CORTE_A) * 0.48, v: 0.8 },
  { s: "corte", t: T_CORTE_A + (T_CORTE_B - T_CORTE_A) * 0.82, v: 0.8 },
  { s: "whoosh", t: T_ECHA, v: 0.7 },
  { s: "pop", t: T_ECHA + 0.4, v: 0.6 },
  { s: "pop", t: T_NORI + 0.15, v: 0.5 },
  { s: "tic", t: T_CEB + 0.1, v: 0.7 },
  { s: "ding", t: T_LISTO, v: 0.9 },
];
