// PRUEBA DE ESTILO «frente»: la misma receta del batido de pasas y ajonjolí, vista de frente.
// Pared de azulejos oscuros con flores, encimera de madera, etiquetas de cantidad y un inserto (calendario + amanecer).
// Gancho, beneficios y cierre siguen siendo de DR. Salud (los pone el motor).
import React from "react";
import { C, FONT_SANS, V, esc, en, k, io, outC, lerp, pop, rnd, vaiven, clamp } from "../../kit";
import type { Sfx } from "../../Video";

// ---------- paleta ----------
const PARED = "#132036", PARED_OSC = "#0B1424", JUNTA = "#0E1A2D";
const FLOR_A = "#2C4A78", FLOR_B = "#C9A04A";
const MAD = "#6B4428", MAD_TOP = "#8A5A34", MAD_LUZ = "#A06B3F", MAD_OSC = "#4E301B";
const VIDRIO = "rgba(220,236,248,0.20)", VIDRIO_BORDE = "rgba(235,245,255,0.75)";
const PASA = "#5A2A3C", PASA_LUZ = "#7C4258", PASA_OSC = "#3E1B29";
const AGUA = "#9FCBEA", SESAMO = "#F3E6C4", BATIDO = "#B98A63", BATIDO_LUZ = "#D2A77F";
const BASE = "#2F8F6B", BASE_OSC = "#1F6B4F";
const TOPE = 1060; // altura de la encimera

// ---------- momentos (todo sale de la voz) ----------
const T_AGUA_REM = en("s02a", 0.08), T_PASAS = en("s02a", 0.32), T_CHIP_TAZA = en("s02a", 0.42), T_HORA = en("s02a", 0.78);
const T_VUELCA = en("s03a", 0.15);
const T_SES = en("s04a", 0.35), T_CHIP_SES = en("s04a", 0.55);
const T_VASO1 = V("s05a").s + 0.05, T_VASO2 = en("s05a", 0.38), T_LICUA = en("s05a", 0.7);
const T_COLAR = en("s06a", 0.12);
const T_DIA1 = en("s07a", 0.18), T_DIA2 = en("s07a", 0.32), T_SOL = en("s07a", 0.72);

// ---------- fondo fijo: azulejos + encimera ----------
const Flor: React.FC<{ x: number; y: number; c1: string; c2: string }> = ({ x, y, c1, c2 }) => (
  <g transform={`translate(${x} ${y})`} opacity={0.55}>
    {[0, 90, 180, 270].map((a) => (
      <ellipse key={a} cx={0} cy={-22} rx={13} ry={24} fill={c1} transform={`rotate(${a + 45})`} />
    ))}
    {[0, 90, 180, 270].map((a) => (
      <path key={`h${a}`} d="M0 -46 L6 -36 L0 -30 L-6 -36 Z" fill={c2} transform={`rotate(${a})`} />
    ))}
    <circle r={9} fill={c2} />
  </g>
);
const Fondo: React.FC<{ luz?: { x: number; y: number } }> = ({ luz = { x: 540, y: 760 } }) => {
  const L = 150, tiles: React.ReactNode[] = [];
  for (let f = 0; f * L < TOPE; f++) for (let c = 0; c * L < 1080 + L; c++) {
    const x = c * L - 15, y = f * L - 40;
    tiles.push(<rect key={`t${f}-${c}`} x={x + 3} y={y + 3} width={L - 6} height={L - 6} rx={6} fill={(f + c) % 2 ? PARED : "#152541"} />);
    if ((f + c) % 2 === 0) tiles.push(<Flor key={`f${f}-${c}`} x={x + L / 2} y={y + L / 2} c1={FLOR_A} c2={FLOR_B} />);
  }
  const R = rnd(11);
  const vetas = Array.from({ length: 16 }, () => ({ y: TOPE + 70 + R() * 800, x: R() * 900, w: 120 + R() * 380 }));
  return (
    <g>
      <defs>
        <radialGradient id="luzFr" cx={luz.x / 1080} cy={luz.y / 1920} r="0.55">
          <stop offset="0" stopColor="#FFE9C2" stopOpacity="0.28" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="vinFr" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0.55" />
          <stop offset="0.35" stopColor="#000" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width={1080} height={1920} fill={JUNTA} />
      {tiles}
      <rect width={1080} height={TOPE} fill="url(#vinFr)" />
      {/* encimera */}
      <rect y={TOPE} width={1080} height={50} fill={MAD_TOP} />
      <rect y={TOPE} width={1080} height={8} fill={MAD_LUZ} />
      <rect y={TOPE + 50} width={1080} height={1920 - TOPE - 50} fill={MAD} />
      <rect y={TOPE + 50} width={1080} height={14} fill={MAD_OSC} opacity={0.7} />
      {vetas.map((v, i) => <rect key={i} x={v.x} y={v.y} width={v.w} height={4} rx={2} fill={MAD_OSC} opacity={0.35} />)}
      <rect width={1080} height={1920} fill="url(#luzFr)" />
    </g>
  );
};

/** cámara lenta: acerca un poco durante la escena, centrada en (cx, cy) */
const Cam: React.FC<{ t: number; id: string; cx?: number; cy?: number; z?: number; base?: number; children: React.ReactNode }> = ({ t, id, cx = 540, cy = TOPE, z = 0.05, base = 1.45, children }) => {
  const e = esc(id), u = io(k(t, e.s, e.e + 0.3)), s = base * (1 + z * u), ent = outC(k(t, e.s, e.s + 0.25));
  return <g transform={`translate(540 ${cy}) scale(${s * (0.96 + 0.04 * ent)}) translate(${-cx} ${-cy})`}>{children}</g>;
};

/** etiqueta de cantidad (chip) sobre la madera */
const Chip: React.FC<{ t: number; at: number; texto: string; y?: number; barra?: number }> = ({ t, at, texto, y = 1500, barra }) => {
  const p = pop(t, at, 0.35);
  if (p <= 0) return null;
  const w = 56 + texto.length * 33;
  return (
    <g transform={`translate(540 ${y}) scale(${p})`} opacity={clamp(p)}>
      <rect x={-w / 2} y={-46} width={w} height={92} rx={24} fill="#1B1410" stroke="#EADBC2" strokeWidth={4} />
      <text y={17} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={50} fill="#F6EEDF" letterSpacing={1}>{texto}</text>
      {barra !== undefined && (
        <g>
          <rect x={-w / 2 + 24} y={30} width={w - 48} height={7} rx={3} fill="#3A2E26" />
          <rect x={-w / 2 + 24} y={30} width={(w - 48) * clamp(barra)} height={7} rx={3} fill={C.verde} />
        </g>
      )}
    </g>
  );
};

/** pasa vista de frente (óvalo arrugado) */
const Pasa: React.FC<{ x: number; y: number; r?: number; rot?: number }> = ({ x, y, r = 16, rot = 0 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse rx={r} ry={r * 0.78} fill={PASA} />
    <path d={`M${-r * 0.5} ${-r * 0.1} q${r * 0.5} ${-r * 0.4} ${r} 0`} stroke={PASA_OSC} strokeWidth={3} fill="none" />
    <ellipse cx={-r * 0.35} cy={-r * 0.35} rx={r * 0.28} ry={r * 0.16} fill={PASA_LUZ} />
  </g>
);
const PASAS = (() => {
  const R = rnd(5);
  return Array.from({ length: 26 }, (_, i) => ({ dx: (R() - 0.5) * 230, dy: -R() * 70, rot: R() * 180, orden: i / 26 + R() * 0.1 }));
})();

/** bol de vidrio visto de frente; contenido dentro (y del fondo = 0) */
const BolVidrio: React.FC<{ x: number; y: number; nivel?: number; colorLiq?: string; children?: React.ReactNode }> = ({ x, y, nivel = 0, colorLiq = AGUA, children }) => {
  const W = 340, H = 190;
  const forma = `M${-W / 2} ${-H} Q${-W / 2 + 10} 0 ${-W / 3} 0 L${W / 3} 0 Q${W / 2 - 10} 0 ${W / 2} ${-H} Z`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={6} rx={W / 2.6} ry={14} fill="#000" opacity={0.3} />
      <defs><clipPath id={`bol${x}`}><path d={forma} /></clipPath></defs>
      <g clipPath={`url(#bol${x})`}>
        {nivel > 0 && <rect x={-W / 2} y={-H * nivel} width={W} height={H} fill={colorLiq} opacity={0.75} />}
        {children}
      </g>
      <path d={forma} fill={VIDRIO} stroke={VIDRIO_BORDE} strokeWidth={5} />
      <ellipse cx={0} cy={-H} rx={W / 2} ry={18} fill="none" stroke={VIDRIO_BORDE} strokeWidth={4} />
      <path d={`M${-W / 2 + 34} ${-H + 30} Q${-W / 2 + 40} -40 ${-W / 3 + 20} -18`} stroke="#fff" strokeWidth={8} opacity={0.4} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** licuadora de frente: vaso de vidrio + base; nivel 0..1, color del contenido, sacude */
const Licuadora: React.FC<{ x: number; y: number; nivel: number; color: string; t: number; licua: number; tapa: number; children?: React.ReactNode }> = ({ x, y, nivel, color, t, licua, tapa, children }) => {
  const sx = licua > 0 ? vaiven(t, 14) * 4 * licua : 0;
  const vaso = "M-120 -560 L120 -560 L95 -150 L-95 -150 Z";
  return (
    <g transform={`translate(${x + sx} ${y})`}>
      <ellipse cx={0} cy={8} rx={170} ry={18} fill="#000" opacity={0.35} />
      {/* base */}
      <path d="M-150 0 L150 0 L125 -150 L-125 -150 Z" fill={BASE} />
      <path d="M-150 0 L150 0 L146 -24 L-146 -24 Z" fill={BASE_OSC} />
      <circle cx={0} cy={-80} r={30} fill="#1E2A26" />
      <circle cx={0} cy={-80} r={20} fill={licua > 0 ? C.verde : "#3C4A44"} />
      <rect x={-125} y={-150} width={250} height={14} fill={BASE_OSC} />
      {/* vaso */}
      <defs><clipPath id="vasoLic"><path d={vaso} /></clipPath></defs>
      <g clipPath="url(#vasoLic)">
        {nivel > 0 && <rect x={-130} y={-150 - 410 * nivel} width={260} height={420} fill={color} opacity={0.9} />}
        {licua > 0 && nivel > 0 && [0, 1, 2].map((i) => (
          <path key={i} d={`M-80 ${-200 - i * 70} q40 ${-30} 80 0 t80 0`} stroke="#fff" strokeWidth={6} opacity={0.35 * licua} fill="none"
            transform={`translate(${((t * 300 + i * 60) % 120) - 60} 0)`} />
        ))}
        {children}
      </g>
      <path d={vaso} fill={VIDRIO} stroke={VIDRIO_BORDE} strokeWidth={6} />
      <path d="M-92 -530 L-72 -190" stroke="#fff" strokeWidth={10} opacity={0.35} strokeLinecap="round" />
      {[0.25, 0.5, 0.75].map((m) => <line key={m} x1={70} x2={95} y1={-150 - 410 * m} y2={-150 - 410 * m} stroke={VIDRIO_BORDE} strokeWidth={3} />)}
      {/* asa */}
      <path d="M118 -500 q70 10 64 120 q-4 100 -76 120" stroke={VIDRIO_BORDE} strokeWidth={18} fill="none" opacity={0.7} />
      {/* tapa */}
      <g transform={`translate(0 ${-560 - 220 * (1 - tapa)})`} opacity={tapa}>
        <rect x={-130} y={-34} width={260} height={36} rx={10} fill="#22302B" />
        <rect x={-40} y={-60} width={80} height={30} rx={8} fill="#2E3E38" />
      </g>
      {licua > 0 && [-1, 1].map((d) => (
        <g key={d} opacity={0.7 * licua}>
          <line x1={d * 175} x2={d * 215} y1={-420} y2={-440} stroke="#F6EEDF" strokeWidth={8} strokeLinecap="round" />
          <line x1={d * 180} x2={d * 225} y1={-340} y2={-340} stroke="#F6EEDF" strokeWidth={8} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

/** vaso de agua que entra y vierte */
const VasoVierte: React.FC<{ x: number; y: number; giro: number; nivel: number }> = ({ x, y, giro, nivel }) => (
  <g transform={`translate(${x} ${y}) rotate(${-giro})`}>
    <defs><clipPath id="vasoV"><path d="M-55 -150 L55 -150 L45 0 L-45 0 Z" /></clipPath></defs>
    <g clipPath="url(#vasoV)"><rect x={-60} y={-150 * nivel} width={120} height={160} fill={AGUA} opacity={0.8} /></g>
    <path d="M-55 -150 L55 -150 L45 0 L-45 0 Z" fill={VIDRIO} stroke={VIDRIO_BORDE} strokeWidth={5} />
  </g>
);
/** chorro curvo de (x1,y1) a (x2,y2) */
const Chorro: React.FC<{ x1: number; y1: number; x2: number; y2: number; u: number; color: string; ancho?: number }> = ({ x1, y1, x2, y2, u, color, ancho = 22 }) => {
  if (u <= 0 || u >= 1) return null;
  const ini = clamp(u * 4), fin = clamp((u - 0.75) * 4);
  const ya = lerp(y1, y2, fin), yb = lerp(y1, y2, ini);
  return <path d={`M${x1} ${ya} Q${(x1 + x2) / 2} ${ya} ${x2} ${yb}`} stroke={color} strokeWidth={ancho} strokeLinecap="round" fill="none" opacity={0.9} />;
};

// ---------- escenas ----------
const S02: React.FC<{ t: number }> = ({ t }) => {
  const agua = clamp(k(t, T_AGUA_REM, T_AGUA_REM + 0.9));
  const hincha = 1 + 0.35 * io(k(t, T_HORA, T_HORA + 0.8));
  const jarraIn = io(k(t, T_AGUA_REM - 0.4, T_AGUA_REM)) * (1 - io(k(t, T_AGUA_REM + 1, T_AGUA_REM + 1.4)));
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Fondo />
      <Cam t={t} id="s02">
        <BolVidrio x={540} y={TOPE} nivel={0.7 * agua}>
          {PASAS.map((p, i) => {
            const a = T_PASAS + p.orden * 0.45, u = outC(k(t, a, a + 0.35));
            if (u <= 0) return null;
            const yy = lerp(-1000, -30 + p.dy, u) - (agua > 0.4 ? 10 * Math.sin(t * 2 + i) : 0);
            return <Pasa key={i} x={p.dx} y={yy} r={16 * hincha} rot={p.rot} />;
          })}
        </BolVidrio>
        {PASAS.map((p, i) => {
          const a = T_PASAS + p.orden * 0.45, u = outC(k(t, a, a + 0.35));
          if (u <= 0 || u >= 0.8) return null; // en el aire, por encima del borde
          return <Pasa key={`a${i}`} x={540 + p.dx} y={TOPE + lerp(-1000, -30 + p.dy, u)} rot={p.rot} />;
        })}
        {/* jarra que vierte el agua */}
        <g transform={`translate(${lerp(1180, 760, jarraIn)} 640) rotate(${-55 * jarraIn})`}>
          <path d="M-70 -180 L70 -180 L80 40 L-80 40 Z" fill={VIDRIO} stroke={VIDRIO_BORDE} strokeWidth={6} />
          <rect x={-74} y={-40} width={150} height={80} fill={AGUA} opacity={0.7} />
        </g>
        <Chorro x1={650} y1={600} x2={560} y2={TOPE - 60} u={k(t, T_AGUA_REM, T_AGUA_REM + 1.1)} color={AGUA} />
      </Cam>
      <Chip t={t} at={T_CHIP_TAZA} texto="½ TAZA DE PASAS" />
      {t >= T_HORA - 0.1 && <Chip t={t} at={T_HORA} texto="1 HORA" y={230} barra={k(t, T_HORA, esc("s02").e)} />}
    </svg>
  );
};

const S03: React.FC<{ t: number }> = ({ t }) => {
  const inclina = io(k(t, T_VUELCA - 0.3, T_VUELCA + 0.1));
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Fondo luz={{ x: 560, y: 700 }} />
      <Cam t={t} id="s03" cx={560} base={1.25}>
        <Licuadora x={580} y={TOPE} nivel={0} color={AGUA} t={t} licua={0} tapa={0}>
          {PASAS.map((p, i) => {
            const a = T_VUELCA + p.orden * 0.35, u = io(k(t, a, a + 0.45));
            if (u <= 0) return null;
            return <Pasa key={i} x={p.dx * 0.7} y={lerp(-640, -180 + p.dy * 0.8, u)} r={21} rot={p.rot} />;
          })}
        </Licuadora>
        {/* el bol de las pasas se inclina sobre la licuadora */}
        <g transform={`translate(${lerp(140, 420, inclina)} ${lerp(560, 380, inclina)}) rotate(${110 * inclina}) scale(0.6)`}>
          <BolVidrio x={0} y={0} nivel={0.6 * (1 - inclina)} />
        </g>
      </Cam>
    </svg>
  );
};

const S04: React.FC<{ t: number }> = ({ t }) => {
  const cuchara = io(k(t, T_SES - 0.5, T_SES - 0.1)) * (1 - io(k(t, T_SES + 1.1, T_SES + 1.5)));
  const R = rnd(9);
  const granos = Array.from({ length: 60 }, () => ({ x: (R() - 0.5) * 70, d: R() * 0.8, v: 0.7 + R() * 0.5 }));
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Fondo luz={{ x: 560, y: 700 }} />
      <Cam t={t} id="s04" cx={580} z={0.08} base={1.25}>
        <Licuadora x={580} y={TOPE} nivel={0} color={AGUA} t={t} licua={0} tapa={0}>
          {PASAS.map((p, i) => <Pasa key={i} x={p.dx * 0.7} y={-180 + p.dy * 0.8} r={21} rot={p.rot} />)}
          {granos.map((g, i) => {
            const a = T_SES + g.d, u = k(t, a, a + 0.5 / g.v);
            if (u <= 0) return null;
            return <ellipse key={i} cx={g.x + 20 + 30 * Math.sin(i)} cy={lerp(-600, -200 - (i % 5) * 4, u * u)} rx={5} ry={3} fill={SESAMO} />;
          })}
        </Licuadora>
        {/* cuchara con ajonjolí que se inclina */}
        <g transform={`translate(${lerp(1100, 640, cuchara)} ${lerp(300, 420, cuchara)}) rotate(${-20 - 25 * k(t, T_SES, T_SES + 0.4)})`}>
          <rect x={0} y={-10} width={300} height={20} rx={10} fill="#C9CED5" />
          <ellipse cx={-20} cy={0} rx={60} ry={34} fill="#DDE2E8" />
          <ellipse cx={-20} cy={-6} rx={44} ry={20} fill={SESAMO} opacity={1 - k(t, T_SES, T_SES + 0.8)} />
        </g>
      </Cam>
      <Chip t={t} at={T_CHIP_SES} texto="UN POCO DE AJONJOLÍ" />
    </svg>
  );
};

const S05: React.FC<{ t: number }> = ({ t }) => {
  const v1 = io(k(t, T_VASO1, T_VASO1 + 0.25)) * (1 - io(k(t, T_VASO1 + 0.55, T_VASO1 + 0.75)));
  const v2 = io(k(t, T_VASO2, T_VASO2 + 0.25)) * (1 - io(k(t, T_VASO2 + 0.55, T_VASO2 + 0.75)));
  const nivel = 0.32 * k(t, T_VASO1 + 0.1, T_VASO1 + 0.6) + 0.32 * k(t, T_VASO2 + 0.1, T_VASO2 + 0.6);
  const licua = k(t, T_LICUA, T_LICUA + 0.15);
  const color = licua > 0 ? (k(t, T_LICUA, T_LICUA + 0.6) > 0.5 ? BATIDO : "#8E6B66") : AGUA;
  const tapa = io(k(t, T_LICUA - 0.35, T_LICUA - 0.05));
  const sumergidas = licua < 0.2;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Fondo luz={{ x: 560, y: 700 }} />
      <Cam t={t} id="s05" cx={580} base={1.25}>
        <Licuadora x={580} y={TOPE} nivel={nivel} color={color} t={t} licua={licua} tapa={tapa}>
          {sumergidas && PASAS.map((p, i) => <Pasa key={i} x={p.dx * 0.7} y={-180 + p.dy * 0.8 - nivel * 40 * Math.sin(i + t * 3)} r={21} rot={p.rot} />)}
        </Licuadora>
        {[v1, v2].map((v, i) => v > 0 && (
          <g key={i}>
            <VasoVierte x={lerp(1080, 820, v)} y={330} giro={105 * v} nivel={1 - k(t, (i ? T_VASO2 : T_VASO1) + 0.15, (i ? T_VASO2 : T_VASO1) + 0.6)} />
            {v > 0.85 && <Chorro x1={720} y1={300} x2={600} y2={TOPE - 200} u={k(t, (i ? T_VASO2 : T_VASO1) + 0.15, (i ? T_VASO2 : T_VASO1) + 0.62)} color={AGUA} />}
          </g>
        ))}
      </Cam>
      <Chip t={t} at={T_VASO1 + 0.2} texto={t < T_VASO2 + 0.2 ? "1 VASO DE AGUA" : "2 VASOS DE AGUA"} />
    </svg>
  );
};

const S06: React.FC<{ t: number }> = ({ t }) => {
  const u = k(t, T_COLAR, T_COLAR + 1.2);
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Fondo luz={{ x: 540, y: 820 }} />
      <Cam t={t} id="s06" cx={540}>
        {/* vaso alto que se llena */}
        <g transform={`translate(540 ${TOPE})`}>
          <ellipse cx={0} cy={6} rx={110} ry={12} fill="#000" opacity={0.3} />
          <defs><clipPath id="vasoAlto"><path d="M-100 -380 L100 -380 L85 0 L-85 0 Z" /></clipPath></defs>
          <g clipPath="url(#vasoAlto)"><rect x={-110} y={-360 * outC(clamp((u - 0.15) / 0.85))} width={220} height={400} fill={BATIDO} /></g>
          <rect x={-110} y={-360 * outC(clamp((u - 0.15) / 0.85))} width={220} height={14} fill={BATIDO_LUZ} opacity={u > 0.15 ? 1 : 0} clipPath="url(#vasoAlto)" />
          <path d="M-100 -380 L100 -380 L85 0 L-85 0 Z" fill={VIDRIO} stroke={VIDRIO_BORDE} strokeWidth={6} />
          <path d="M-74 -350 L-62 -40" stroke="#fff" strokeWidth={10} opacity={0.35} strokeLinecap="round" />
        </g>
        {/* colador */}
        <g transform={`translate(540 ${TOPE - 400})`}>
          <path d="M-150 0 A150 120 0 0 0 150 0 Z" fill="#B9BEC5" opacity={0.85} />
          {Array.from({ length: 9 }, (_, i) => <line key={i} x1={-130 + i * 32} x2={-130 + i * 32} y1={4} y2={60 - Math.abs(i - 4) * 10} stroke="#8F969F" strokeWidth={3} />)}
          <rect x={150} y={-10} width={220} height={18} rx={9} fill="#8F969F" />
          <ellipse cx={0} cy={0} rx={150} ry={16} fill="none" stroke="#DDE2E8" strokeWidth={8} />
        </g>
        <Chorro x1={540} y1={360} x2={540} y2={TOPE - 410} u={k(t, T_COLAR - 0.2, T_COLAR + 1.0)} color={BATIDO} ancho={30} />
        <Chorro x1={540} y1={TOPE - 340} x2={540} y2={TOPE - 60} u={k(t, T_COLAR, T_COLAR + 1.2)} color={BATIDO} ancho={14} />
      </Cam>
      <Chip t={t} at={T_COLAR + 0.3} texto="OPCIONAL" />
    </svg>
  );
};

// inserto: calendario en la pared y amanecer por la ventana
const S07: React.FC<{ t: number }> = ({ t }) => {
  const dias = ["L", "M", "X", "J", "V", "S", "D"];
  const marca = (d: number) => pop(t, d === 0 ? T_DIA1 : T_DIA2, 0.3);
  const sol = io(k(t, T_SOL - 0.5, T_SOL + 0.6));
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
      <Fondo luz={{ x: 540, y: 600 }} />
      <Cam t={t} id="s07" cx={540} cy={640} z={0.04} base={1}>
        {/* ventana con amanecer */}
        <g transform="translate(540 280)">
          <defs><clipPath id="ventana"><rect x={-300} y={-200} width={600} height={330} rx={16} /></clipPath></defs>
          <rect x={-300} y={-200} width={600} height={330} rx={16} fill={`rgb(${lerp(30, 250, sol)},${lerp(45, 190, sol)},${lerp(80, 130, sol)})`} />
          <circle cx={0} cy={lerp(200, 40, sol)} r={70} fill="#FFD35C" opacity={0.3 + 0.7 * sol} clipPath="url(#ventana)" />
          <rect x={-300} y={60} width={600} height={70} fill="#3E5A3A" />
          <rect x={-300} y={-200} width={600} height={330} rx={16} fill="none" stroke="#EADBC2" strokeWidth={14} />
          <line x1={0} x2={0} y1={-200} y2={130} stroke="#EADBC2" strokeWidth={10} />
          <text y={190} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={42} fill="#F6EEDF" opacity={k(t, T_SOL, T_SOL + 0.3)}>EN AYUNAS</text>
        </g>
        {/* calendario */}
        <g transform={`translate(540 640) scale(${pop(t, esc("s07").s, 0.35)})`}>
          <rect x={-380} y={-130} width={760} height={260} rx={22} fill="#F6EEDF" />
          <rect x={-380} y={-130} width={760} height={64} rx={22} fill="#C9483B" />
          <rect x={-380} y={-90} width={760} height={24} fill="#C9483B" />
          <text y={-84} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={36} fill="#fff">SEMANA</text>
          {dias.map((d, i) => {
            const x = -324 + i * 108, m = i === 0 ? marca(0) : i === 3 ? marca(1) : 0;
            return (
              <g key={d} transform={`translate(${x} 30)`}>
                <circle r={42} fill={m > 0 ? "#2F8F6B" : "#E8DCC8"} transform={`scale(${m > 0 ? 0.8 + 0.2 * m : 1})`} />
                {m > 0.6 ? <path d="M-16 0 L-4 13 L18 -12" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                  : <text y={14} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={38} fill={m > 0 ? "#fff" : "#7A6A58"}>{d}</text>}
              </g>
            );
          })}
        </g>
        {/* vaso de batido en la encimera */}
        <g transform={`translate(800 ${TOPE}) scale(0.8)`}>
          <ellipse cx={0} cy={6} rx={100} ry={12} fill="#000" opacity={0.3} />
          <path d="M-90 -300 L90 -300 L76 0 L-76 0 Z" fill={BATIDO} />
          <rect x={-90} y={-300} width={180} height={16} fill={BATIDO_LUZ} />
          <path d="M-90 -320 L90 -320 L76 0 L-76 0 Z" fill={VIDRIO} stroke={VIDRIO_BORDE} strokeWidth={6} />
          <rect x={30} y={-440} width={16} height={260} rx={8} fill={C.verde} transform="rotate(12)" />
        </g>
      </Cam>
      <Chip t={t} at={T_DIA2 + 0.1} texto="2 VECES POR SEMANA" />
    </svg>
  );
};

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "chorrito", t: T_AGUA_REM, v: 0.9 },
  { s: "pop", t: T_CHIP_TAZA, v: 0.6 },
  { s: "tic", t: T_HORA, v: 0.6 },
  { s: "whoosh", t: T_VUELCA - 0.3, v: 0.5 },
  { s: "pop", t: T_VUELCA + 0.3, v: 0.5 },
  { s: "rallar", t: T_SES, v: 0.4 },
  { s: "pop", t: T_CHIP_SES, v: 0.6 },
  { s: "chorrito", t: T_VASO1 + 0.15, v: 0.9 },
  { s: "chorrito", t: T_VASO2 + 0.15, v: 0.9 },
  { s: "click", t: T_LICUA - 0.1, v: 0.9 },
  { s: "molinillo", t: T_LICUA, v: 1 },
  { s: "chorrito", t: T_COLAR, v: 1 },
  { s: "pop", t: T_COLAR + 0.3, v: 0.5 },
  { s: "ding", t: T_DIA1, v: 0.5 },
  { s: "ding", t: T_DIA2, v: 0.5 },
  { s: "campana", t: T_SOL, v: 0.4 },
];
