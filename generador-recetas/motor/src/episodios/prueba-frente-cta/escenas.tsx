// REFERENCIA DEL ESTILO «FRENTE» (batido de pasas y ajonjolí). Cocina vista de frente: pared de azulejos, encimera de
// madera (TOPE) y los recipientes de pie sobre ella. Cada paso es un plano centrado en UN recipiente, con su etiqueta
// de cantidad (Chip) en la palabra exacta y un plano de transición (calendario + amanecer) para lo que no es cocina.
// Gancho, beneficios y cierre los pone el motor.
import React from "react";
import {
  Frente, Chip, BolVidrio, Licuadora, LIC_FONDO, Jarra, ChorroF, CaeF, Cucharita, VasoAlto, Colador, PasaF, Listo, F, TOPE,
  C, FONT_SANS, V, esc, en, k, io, outC, lerp, pop, rnd, clamp,
} from "../../kit";
import type { Sfx } from "../../Video";

const PASA = "#5A2A3C", SESAMO = "#F3E6C4", BATIDO = "#B98A63";

// ---------- momentos (todo sale de la voz) ----------
const T_AGUA = en("s02a", 0.08), T_PASAS = en("s02a", 0.32), T_TAZA = en("s02a", 0.42), T_HORA = en("s02a", 0.78);
const T_VUELCA = en("s03a", 0.15);
const T_SES = en("s04a", 0.35), T_CHIP_SES = en("s04a", 0.55);
const T_VASO1 = V("s05a").s + 0.05, T_VASO2 = en("s05a", 0.38), T_LICUA = en("s05a", 0.7);
const T_COLAR = en("s06a", 0.12);
const T_DIA1 = en("s07a", 0.18), T_DIA2 = en("s07a", 0.32), T_SOL = en("s07a", 0.72);

// las pasas: posiciones fijas dentro de los recipientes (acumulación: lo que ya cayó se queda)
const PASAS = (() => {
  const R = rnd(5);
  return Array.from({ length: 26 }, (_, i) => ({ dx: (R() - 0.5) * 230, dy: -R() * 70, rot: R() * 180, orden: i / 26 + R() * 0.1 }));
})();
const EnLicuadora: React.FC<{ t: number; mueve?: number }> = ({ t, mueve = 0 }) => (
  <g>{PASAS.map((p, i) => <PasaF key={i} x={p.dx * 0.7} y={LIC_FONDO - 30 + p.dy * 0.8 - mueve * 40 * Math.sin(i + t * 3)} r={21} rot={p.rot} color={PASA} />)}</g>
);

// s02 · remojo: agua en el bol, caen las pasas desde arriba, se hinchan en «una hora»
const S02: React.FC<{ t: number }> = ({ t }) => {
  const agua = k(t, T_AGUA, T_AGUA + 0.9), hincha = 1 + 0.35 * io(k(t, T_HORA, T_HORA + 0.8));
  const jarra = io(k(t, T_AGUA - 0.4, T_AGUA)) * (1 - io(k(t, T_AGUA + 1, T_AGUA + 1.4)));
  return (
    <Frente t={t} id="s02" base={1.45} encima={<>
      <Chip t={t} at={T_TAZA} texto="½ TAZA DE PASAS" />
      <Chip t={t} at={T_HORA} texto="1 HORA" y={230} barra={k(t, T_HORA, esc("s02").e)} />
    </>}>
      <BolVidrio x={540} nivel={0.7 * agua}>
        {PASAS.map((p, i) => {
          const a = T_PASAS + p.orden * 0.45, u = outC(k(t, a, a + 0.35));
          if (u <= 0) return null;
          return <PasaF key={i} x={p.dx} y={lerp(-1000, -30 + p.dy, u) - (agua > 0.4 ? 10 * Math.sin(t * 2 + i) : 0)} r={16 * hincha} rot={p.rot} color={PASA} />;
        })}
      </BolVidrio>
      {/* las que aún van por el aire, por encima del borde */}
      {PASAS.map((p, i) => {
        const a = T_PASAS + p.orden * 0.45, u = outC(k(t, a, a + 0.35));
        if (u <= 0 || u >= 0.8) return null;
        return <PasaF key={`a${i}`} x={540 + p.dx} y={TOPE + lerp(-1000, -30 + p.dy, u)} rot={p.rot} color={PASA} />;
      })}
      {jarra > 0 && <Jarra x={lerp(1180, 760, jarra)} y={700} giro={55 * jarra} nivel={1 - agua} asa />}
      <ChorroF x1={650} y1={600} x2={560} y2={TOPE - 60} u={k(t, T_AGUA, T_AGUA + 1.1)} />
    </Frente>
  );
};

// s03 · a la licuadora: el bol se inclina y las pasas caen dentro
const S03: React.FC<{ t: number }> = ({ t }) => {
  const inclina = io(k(t, T_VUELCA - 0.3, T_VUELCA + 0.1));
  return (
    <Frente t={t} id="s03" cx={560} base={1.25}>
      <Licuadora t={t} x={580} nivel={0} color={F.agua}>
        {PASAS.map((p, i) => {
          const a = T_VUELCA + p.orden * 0.35, u = io(k(t, a, a + 0.45));
          return u > 0 ? <PasaF key={i} x={p.dx * 0.7} y={lerp(-640, LIC_FONDO - 30 + p.dy * 0.8, u)} r={21} rot={p.rot} color={PASA} /> : null;
        })}
      </Licuadora>
      <g transform={`translate(${lerp(140, 420, inclina)} ${lerp(560, 380, inclina)}) rotate(${110 * inclina}) scale(0.6)`}>
        <BolVidrio x={0} y={0} nivel={0.6 * (1 - inclina)} id="bol2" />
      </g>
    </Frente>
  );
};

// s04 · ajonjolí: una cucharita lo echa y los granos llueven dentro
const S04: React.FC<{ t: number }> = ({ t }) => (
  <Frente t={t} id="s04" cx={580} base={1.25} z={0.08} encima={<Chip t={t} at={T_CHIP_SES} texto="UN POCO DE AJONJOLÍ" />}>
    <Licuadora t={t} x={580} nivel={0} color={F.agua}>
      <EnLicuadora t={t} />
      <CaeF t={t} a={T_SES} x={20} y0={-600} y1={LIC_FONDO - 50} n={60} ancho={140} dur={0.8} color={SESAMO} tam={14} forma="grano" />
    </Licuadora>
    <Cucharita t={t} at={T_SES} x={640} y={420} color={SESAMO} />
  </Frente>
);

// s05 · dos vasos de agua (el Chip cuenta) y licúa: tapa, sacude y el color cambia a batido
const S05: React.FC<{ t: number }> = ({ t }) => {
  const vaso = (a: number) => io(k(t, a, a + 0.25)) * (1 - io(k(t, a + 0.55, a + 0.75)));
  const nivel = 0.32 * k(t, T_VASO1 + 0.1, T_VASO1 + 0.6) + 0.32 * k(t, T_VASO2 + 0.1, T_VASO2 + 0.6);
  const licua = k(t, T_LICUA, T_LICUA + 0.15);
  const color = licua > 0 ? (k(t, T_LICUA, T_LICUA + 0.6) > 0.5 ? BATIDO : "#8E6B66") : F.agua;
  return (
    <Frente t={t} id="s05" cx={580} base={1.25} encima={<Chip t={t} at={T_VASO1 + 0.2} texto={t < T_VASO2 + 0.2 ? "1 VASO DE AGUA" : "2 VASOS DE AGUA"} />}>
      <Licuadora t={t} x={580} nivel={nivel} color={color} licua={licua} tapa={io(k(t, T_LICUA - 0.35, T_LICUA - 0.05))}>
        {licua < 0.2 && <EnLicuadora t={t} mueve={nivel} />}
      </Licuadora>
      {[T_VASO1, T_VASO2].map((a, i) => vaso(a) > 0 && (
        <g key={i}>
          <Jarra x={lerp(1080, 820, vaso(a))} y={330} giro={105 * vaso(a)} nivel={1 - k(t, a + 0.15, a + 0.6)} />
          {vaso(a) > 0.85 && <ChorroF x1={720} y1={300} x2={600} y2={TOPE - 200} u={k(t, a + 0.15, a + 0.62)} />}
        </g>
      ))}
    </Frente>
  );
};

// s06 · colar (opcional): el batido cae por el colador y llena el vaso
const S06: React.FC<{ t: number }> = ({ t }) => {
  const u = k(t, T_COLAR, T_COLAR + 1.2);
  return (
    <Frente t={t} id="s06" base={1.45} encima={<Chip t={t} at={T_COLAR + 0.3} texto="OPCIONAL" />}>
      <VasoAlto x={540} nivel={outC(clamp((u - 0.15) / 0.85))} color={BATIDO} />
      <Colador x={540} y={TOPE - 400} />
      <ChorroF x1={540} y1={360} x2={540} y2={TOPE - 410} u={k(t, T_COLAR - 0.2, T_COLAR + 1.0)} color={BATIDO} ancho={30} />
      <ChorroF x1={540} y1={TOPE - 340} x2={540} y2={TOPE - 60} u={u} color={BATIDO} ancho={14} />
      <Listo t={t} at={T_COLAR + 1.1} x={540} y={TOPE - 200} />
    </Frente>
  );
};

// s07 · plano de transición: calendario (dos días marcados) y amanecer por la ventana («en ayunas»)
const S07: React.FC<{ t: number }> = ({ t }) => {
  const dias = ["L", "M", "X", "J", "V", "S", "D"];
  const marca = (d: number) => pop(t, d === 0 ? T_DIA1 : T_DIA2, 0.3);
  const sol = io(k(t, T_SOL - 0.5, T_SOL + 0.6));
  return (
    <Frente t={t} id="s07" base={1} z={0.04} luz={{ x: 540, y: 600 }} encima={<Chip t={t} at={T_DIA2 + 0.1} texto="2 VECES POR SEMANA" />}>
      <g transform="translate(540 280)">
        <defs><clipPath id="ventana"><rect x={-300} y={-200} width={600} height={330} rx={16} /></clipPath></defs>
        <rect x={-300} y={-200} width={600} height={330} rx={16} fill={`rgb(${lerp(30, 250, sol)},${lerp(45, 190, sol)},${lerp(80, 130, sol)})`} />
        <circle cx={0} cy={lerp(200, 40, sol)} r={70} fill="#FFD35C" opacity={0.3 + 0.7 * sol} clipPath="url(#ventana)" />
        <rect x={-300} y={60} width={600} height={70} fill="#3E5A3A" />
        <rect x={-300} y={-200} width={600} height={330} rx={16} fill="none" stroke={F.chipBorde} strokeWidth={14} />
        <line x1={0} x2={0} y1={-200} y2={130} stroke={F.chipBorde} strokeWidth={10} />
        <text y={190} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={42} fill={F.crema} opacity={k(t, T_SOL, T_SOL + 0.3)}>EN AYUNAS</text>
      </g>
      <g transform={`translate(540 640) scale(${pop(t, esc("s07").s, 0.35)})`}>
        <rect x={-380} y={-130} width={760} height={260} rx={22} fill={F.crema} />
        <rect x={-380} y={-130} width={760} height={64} rx={22} fill="#C9483B" />
        <rect x={-380} y={-90} width={760} height={24} fill="#C9483B" />
        <text y={-84} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={36} fill="#fff">SEMANA</text>
        {dias.map((d, i) => {
          const m = i === 0 ? marca(0) : i === 3 ? marca(1) : 0;
          return (
            <g key={d} transform={`translate(${-324 + i * 108} 30)`}>
              <circle r={42} fill={m > 0 ? F.verdeBase : "#E8DCC8"} transform={`scale(${m > 0 ? 0.8 + 0.2 * m : 1})`} />
              {m > 0.6 ? <path d="M-16 0 L-4 13 L18 -12" stroke="#fff" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                : <text y={14} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={38} fill={m > 0 ? "#fff" : "#7A6A58"}>{d}</text>}
            </g>
          );
        })}
      </g>
      <g transform={`translate(800 ${TOPE}) scale(0.8) translate(-800 ${-TOPE})`}>
        <VasoAlto x={800} alto={320} nivel={0.9} color={BATIDO} pajita />
      </g>
    </Frente>
  );
};
void C;

export const ESCENAS: Record<string, React.FC<{ t: number }>> = { s02: S02, s03: S03, s04: S04, s05: S05, s06: S06, s07: S07 };

export const SONIDOS: { s: Sfx; t: number; v?: number }[] = [
  { s: "chorrito", t: T_AGUA, v: 0.9 }, { s: "pop", t: T_TAZA, v: 0.6 }, { s: "tic", t: T_HORA, v: 0.6 },
  { s: "whoosh", t: T_VUELCA - 0.3, v: 0.5 }, { s: "pop", t: T_VUELCA + 0.3, v: 0.5 },
  { s: "rallar", t: T_SES, v: 0.4 }, { s: "pop", t: T_CHIP_SES, v: 0.6 },
  { s: "chorrito", t: T_VASO1 + 0.15, v: 0.9 }, { s: "chorrito", t: T_VASO2 + 0.15, v: 0.9 },
  { s: "click", t: T_LICUA - 0.1, v: 0.9 }, { s: "molinillo", t: T_LICUA, v: 1 },
  { s: "chorrito", t: T_COLAR, v: 1 }, { s: "ding", t: T_COLAR + 1.1, v: 0.6 },
  { s: "ding", t: T_DIA1, v: 0.5 }, { s: "ding", t: T_DIA2, v: 0.5 }, { s: "campana", t: T_SOL, v: 0.4 },
];
