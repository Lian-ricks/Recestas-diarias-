// Estilo «FRENTE»: la cocina vista de frente, como un escaparate. Pared de azulejos oscuros con flores, encimera de
// madera a la altura TOPE y los recipientes de pie sobre ella. Las cantidades salen en etiquetas (Chip).
// Todo en coordenadas de pantalla 1080×1920. Un recipiente se coloca con x (centro) e y = TOPE (su base apoyada).
import React from "react";
import { C, FONT_SANS, clamp, io, k, lerp, outC, pop, rnd, vaiven } from "./util";
import { esc } from "./tiempo";

export const TOPE = 1060; // altura de la encimera (los subtítulos van justo debajo, de 1180 a 1400)

export const F = {
  pared: "#132036", pared2: "#152541", junta: "#0E1A2D", florA: "#2C4A78", florB: "#C9A04A",
  mad: "#6B4428", madTop: "#8A5A34", madLuz: "#A06B3F", madOsc: "#4E301B",
  vidrio: "rgba(220,236,248,0.20)", vidrioBorde: "rgba(235,245,255,0.75)",
  agua: "#9FCBEA", crema: "#F6EEDF", chip: "#1B1410", chipBorde: "#EADBC2",
  verdeBase: "#2F8F6B", verdeBaseOsc: "#1F6B4F", acero: "#B9BEC5", aceroOsc: "#8F969F", aceroLuz: "#DDE2E8",
  barro: "#B5653A", barroOsc: "#8E4A27", ceramica: "#F2EDE4", ceramicaOsc: "#D9D1C3", azulBol: "#3D6FB6", azulBolOsc: "#2B528A",
  llama: "#3D8BFF", llamaLuz: "#9CC8FF", hierro: "#2A2A2E", hierroLuz: "#3A3A40",
};

/** mezcla dos colores hex (u de 0 a 1) */
export const mezcla = (a: string, b: string, u: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b), uu = clamp(u);
  return "#" + A.map((x, i) => Math.round(lerp(x, B[i], uu)).toString(16).padStart(2, "0")).join("");
};

const Flor: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} opacity={0.55}>
    {[0, 90, 180, 270].map((a) => <ellipse key={a} cx={0} cy={-22} rx={13} ry={24} fill={F.florA} transform={`rotate(${a + 45})`} />)}
    {[0, 90, 180, 270].map((a) => <path key={`h${a}`} d="M0 -46 L6 -36 L0 -30 L-6 -36 Z" fill={F.florB} transform={`rotate(${a})`} />)}
    <circle r={9} fill={F.florB} />
  </g>
);

/** fondo fijo: azulejos con flores, viñeta, encimera de madera y una luz cálida en `luz` */
export const FondoFrente: React.FC<{ luz?: { x: number; y: number } }> = ({ luz = { x: 540, y: 760 } }) => {
  const L = 150, tiles: React.ReactNode[] = [];
  for (let f = 0; f * L < TOPE + 40; f++) for (let c = 0; c * L < 1080 + L; c++) {
    const x = c * L - 15, y = f * L - 40;
    tiles.push(<rect key={`t${f}-${c}`} x={x + 3} y={y + 3} width={L - 6} height={L - 6} rx={6} fill={(f + c) % 2 ? F.pared : F.pared2} />);
    if ((f + c) % 2 === 0) tiles.push(<Flor key={`f${f}-${c}`} x={x + L / 2} y={y + L / 2} />);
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
        <filter id="sbs" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={8} /></filter>
      </defs>
      <rect width={1080} height={1920} fill={F.junta} />
      {tiles}
      <rect width={1080} height={TOPE} fill="url(#vinFr)" />
      <rect y={TOPE} width={1080} height={50} fill={F.madTop} />
      <rect y={TOPE} width={1080} height={8} fill={F.madLuz} />
      <rect y={TOPE + 50} width={1080} height={1920 - TOPE - 50} fill={F.mad} />
      <rect y={TOPE + 50} width={1080} height={14} fill={F.madOsc} opacity={0.7} />
      {vetas.map((v, i) => <rect key={i} x={v.x} y={v.y} width={v.w} height={4} rx={2} fill={F.madOsc} opacity={0.35} />)}
      <rect width={1080} height={1920} fill="url(#luzFr)" />
    </g>
  );
};

/**
 * Lienzo de una escena en estilo frente: fondo + plano. `id` = escena del guion (para el acercamiento lento),
 * `cx` = la x que queda en el centro, `base` = zoom (1 = objetos a tamaño real; 1.25 licuadora; 1.45 bol), `z` = acercamiento extra
 * durante la escena. El zoom se ancla en la encimera: lo que está apoyado sigue apoyado. `encima` = capa sin zoom (Chip, textos).
 */
export const Frente: React.FC<{ t: number; id: string; cx?: number; base?: number; z?: number; luz?: { x: number; y: number }; encima?: React.ReactNode; children: React.ReactNode }> = ({ t, id, cx = 540, base = 1.3, z = 0.05, luz, encima, children }) => {
  const e = esc(id), u = io(k(t, e.s, e.e + 0.3)), ent = outC(k(t, e.s, e.s + 0.25));
  const s = base * (1 + z * u) * (0.96 + 0.04 * ent);
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <FondoFrente luz={luz ?? { x: 540, y: TOPE - 300 }} />
      <g transform={`translate(540 ${TOPE}) scale(${s}) translate(${-cx} ${-TOPE})`}>{children}</g>
      {encima}
    </svg>
  );
};

/** etiqueta de cantidad («½ TAZA DE PASAS», «10 MIN») que salta en `at`; `barra` 0..1 dibuja una barra de progreso (tiempos) */
export const Chip: React.FC<{ t: number; at: number; texto: string; x?: number; y?: number; barra?: number; hasta?: number }> = ({ t, at, texto, x = 540, y = 1500, barra, hasta }) => {
  const p = pop(t, at, 0.35) * (hasta !== undefined ? 1 - k(t, hasta, hasta + 0.2) : 1);
  if (p <= 0) return null;
  const w = 56 + texto.length * 33;
  return (
    <g transform={`translate(${x} ${y}) scale(${p})`} opacity={clamp(p)}>
      <rect x={-w / 2} y={-46} width={w} height={92} rx={24} fill={F.chip} stroke={F.chipBorde} strokeWidth={4} />
      <text y={17} textAnchor="middle" fontFamily={FONT_SANS} fontWeight={700} fontSize={50} fill={F.crema} letterSpacing={1}>{texto}</text>
      {barra !== undefined && (
        <g>
          <rect x={-w / 2 + 24} y={30} width={w - 48} height={7} rx={3} fill="#3A2E26" />
          <rect x={-w / 2 + 24} y={30} width={(w - 48) * clamp(barra)} height={7} rx={3} fill={C.verde} />
        </g>
      )}
    </g>
  );
};

/** sombra de apoyo sobre la encimera */
export const Apoyo: React.FC<{ x: number; y?: number; ancho: number }> = ({ x, y = TOPE, ancho }) => <ellipse cx={x} cy={y + 6} rx={ancho / 2} ry={13} fill="#000" opacity={0.3} />;

/** bol de vidrio de frente: `nivel` de líquido 0..1; children = lo que hay dentro (coordenadas: base del bol en 0,0, arriba es y negativa) */
export const BolVidrio: React.FC<{ x: number; y?: number; ancho?: number; nivel?: number; color?: string; id?: string; children?: React.ReactNode }> = ({ x, y = TOPE, ancho = 340, nivel = 0, color = F.agua, id = "bv", children }) => {
  const W = ancho, H = ancho * 0.56;
  const forma = `M${-W / 2} ${-H} Q${-W / 2 + 10} 0 ${-W / 3} 0 L${W / 3} 0 Q${W / 2 - 10} 0 ${W / 2} ${-H} Z`;
  const cid = `${id}-${Math.round(x)}`;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={6} rx={W / 2.6} ry={14} fill="#000" opacity={0.3} />
      <defs><clipPath id={cid}><path d={forma} /></clipPath></defs>
      <g clipPath={`url(#${cid})`}>
        {nivel > 0 && <rect x={-W / 2} y={-H * nivel} width={W} height={H} fill={color} opacity={0.75} />}
        {children}
      </g>
      <path d={forma} fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={5} />
      <ellipse cx={0} cy={-H} rx={W / 2} ry={18} fill="none" stroke={F.vidrioBorde} strokeWidth={4} />
      <path d={`M${-W / 2 + 34} ${-H + 30} Q${-W / 2 + 40} -40 ${-W / 3 + 20} -18`} stroke="#fff" strokeWidth={8} opacity={0.4} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** cuenco de cerámica (opaco) de frente; `lleno` = color del contenido que asoma por arriba (montículo), `alto` del montículo */
export const Cuenco: React.FC<{ x: number; y?: number; ancho?: number; color?: string; colorOsc?: string; lleno?: string; alto?: number; children?: React.ReactNode }> = ({ x, y = TOPE, ancho = 380, color = F.azulBol, colorOsc = F.azulBolOsc, lleno, alto = 50, children }) => {
  const W = ancho, H = ancho * 0.45;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={6} rx={W / 2.4} ry={14} fill="#000" opacity={0.3} />
      {lleno && <ellipse cx={0} cy={-H} rx={W / 2 - 14} ry={alto} fill={lleno} />}
      {children}
      <path d={`M${-W / 2} ${-H} Q${-W / 2 + 20} 0 ${-W / 4} 0 L${W / 4} 0 Q${W / 2 - 20} 0 ${W / 2} ${-H} Z`} fill={color} />
      <path d={`M${-W / 2 + 30} ${-H * 0.55} l${W / 8} 26 l${W / 8} -26 l${W / 8} 26 l${W / 8} -26 l${W / 8} 26 l${W / 8} -26`} stroke="#fff" strokeWidth={6} fill="none" opacity={0.85} strokeLinejoin="round" />
      <rect x={-W / 2} y={-H - 8} width={W} height={16} rx={8} fill={colorOsc} />
    </g>
  );
};

/** licuadora de frente: vaso de vidrio sobre base verde. `nivel` 0..1 del contenido, `licua` 0..1 sacude y remolina, `tapa` 0..1 la baja */
export const Licuadora: React.FC<{ t: number; x: number; y?: number; nivel: number; color: string; licua?: number; tapa?: number; id?: string; children?: React.ReactNode }> = ({ t, x, y = TOPE, nivel, color, licua = 0, tapa = 0, id = "lic", children }) => {
  const sx = licua > 0 ? vaiven(t, 14) * 4 * licua : 0;
  const vaso = "M-120 -560 L120 -560 L95 -150 L-95 -150 Z";
  return (
    <g transform={`translate(${x + sx} ${y})`}>
      <ellipse cx={0} cy={8} rx={170} ry={18} fill="#000" opacity={0.35} />
      <path d="M-150 0 L150 0 L125 -150 L-125 -150 Z" fill={F.verdeBase} />
      <path d="M-150 0 L150 0 L146 -24 L-146 -24 Z" fill={F.verdeBaseOsc} />
      <circle cx={0} cy={-80} r={30} fill="#1E2A26" />
      <circle cx={0} cy={-80} r={20} fill={licua > 0 ? C.verde : "#3C4A44"} />
      <rect x={-125} y={-150} width={250} height={14} fill={F.verdeBaseOsc} />
      <defs><clipPath id={id}><path d={vaso} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        {nivel > 0 && <rect x={-130} y={-150 - 410 * nivel} width={260} height={420} fill={color} opacity={0.9} />}
        {licua > 0 && nivel > 0 && [0, 1, 2].map((i) => (
          <path key={i} d={`M-80 ${-200 - i * 70} q40 -30 80 0 t80 0`} stroke="#fff" strokeWidth={6} opacity={0.35 * licua} fill="none" transform={`translate(${((t * 300 + i * 60) % 120) - 60} 0)`} />
        ))}
        {children}
      </g>
      <path d={vaso} fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={6} />
      <path d="M-92 -530 L-72 -190" stroke="#fff" strokeWidth={10} opacity={0.35} strokeLinecap="round" />
      {[0.25, 0.5, 0.75].map((m) => <line key={m} x1={70} x2={95} y1={-150 - 410 * m} y2={-150 - 410 * m} stroke={F.vidrioBorde} strokeWidth={3} />)}
      <path d="M118 -500 q70 10 64 120 q-4 100 -76 120" stroke={F.vidrioBorde} strokeWidth={18} fill="none" opacity={0.7} />
      <g transform={`translate(0 ${-560 - 220 * (1 - tapa)})`} opacity={tapa}>
        <rect x={-130} y={-34} width={260} height={36} rx={10} fill="#22302B" />
        <rect x={-40} y={-60} width={80} height={30} rx={8} fill="#2E3E38" />
      </g>
      {licua > 0 && [-1, 1].map((d) => (
        <g key={d} opacity={0.7 * licua}>
          <line x1={d * 175} x2={d * 215} y1={-420} y2={-440} stroke={F.crema} strokeWidth={8} strokeLinecap="round" />
          <line x1={d * 180} x2={d * 225} y1={-340} y2={-340} stroke={F.crema} strokeWidth={8} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};
/** dentro de la Licuadora, el fondo del vaso está en y = -150 y la boca en y = -560 */
export const LIC_FONDO = -150, LIC_BOCA = -560;

/** vaso alto de vidrio; `nivel` 0..1, `espuma` = franja clara arriba, `pajita` */
export const VasoAlto: React.FC<{ x: number; y?: number; alto?: number; nivel: number; color: string; espuma?: boolean; pajita?: boolean; hielo?: boolean; id?: string }> = ({ x, y = TOPE, alto = 380, nivel, color, espuma = true, pajita = false, hielo = false, id = "va" }) => {
  const a = alto, w = alto * 0.53, cid = `${id}-${Math.round(x)}`;
  const forma = `M${-w / 2} ${-a} L${w / 2} ${-a} L${w * 0.43} 0 L${-w * 0.43} 0 Z`;
  const top = -a * 0.95 * clamp(nivel);
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={6} rx={w * 0.55} ry={12} fill="#000" opacity={0.3} />
      {pajita && <rect x={w * 0.12} y={-a - 120} width={18} height={a} rx={9} fill={C.verde} transform={`rotate(10 ${w * 0.12} ${-a})`} />}
      <defs><clipPath id={cid}><path d={forma} /></clipPath></defs>
      <g clipPath={`url(#${cid})`}>
        {nivel > 0 && <rect x={-w} y={top} width={w * 2} height={a} fill={color} />}
        {nivel > 0 && espuma && <rect x={-w} y={top} width={w * 2} height={14} fill="#fff" opacity={0.35} />}
        {hielo && nivel > 0.3 && [[-30, 0], [26, 40], [-6, 86]].map(([dx, dy], i) => (
          <rect key={i} x={dx - 30} y={top + 20 + dy} width={60} height={56} rx={10} fill="#fff" opacity={0.45} />
        ))}
      </g>
      <path d={forma} fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={6} />
      <path d={`M${-w * 0.37} ${-a + 30} L${-w * 0.31} -40`} stroke="#fff" strokeWidth={10} opacity={0.35} strokeLinecap="round" />
    </g>
  );
};

/** vaso o jarra que entra y vierte: (x, y) = centro de su base; `giro` grados (0 de pie, 100 vertiendo hacia la izquierda), `nivel` 0..1 */
export const Jarra: React.FC<{ x: number; y: number; giro?: number; nivel?: number; color?: string; ancho?: number; alto?: number; asa?: boolean }> = ({ x, y, giro = 0, nivel = 1, color = F.agua, ancho = 110, alto = 150, asa = false }) => {
  const forma = `M${-ancho / 2} ${-alto} L${ancho / 2} ${-alto} L${ancho * 0.41} 0 L${-ancho * 0.41} 0 Z`, cid = `jar-${Math.round(x)}-${Math.round(y)}`;
  return (
    <g transform={`translate(${x} ${y}) rotate(${-giro})`}>
      <defs><clipPath id={cid}><path d={forma} /></clipPath></defs>
      <g clipPath={`url(#${cid})`}><rect x={-ancho} y={-alto * clamp(nivel)} width={ancho * 2} height={alto + 10} fill={color} opacity={0.85} /></g>
      <path d={forma} fill={F.vidrio} stroke={F.vidrioBorde} strokeWidth={5} />
      {asa && <path d={`M${ancho / 2 - 4} ${-alto * 0.85} q50 6 46 ${alto * 0.4} q-2 ${alto * 0.3} -50 ${alto * 0.36}`} stroke={F.vidrioBorde} strokeWidth={12} fill="none" />}
    </g>
  );
};

/** chorro curvo de (x1,y1) a (x2,y2) mientras u va de 0 a 1 (empieza, cae y se corta) */
export const ChorroF: React.FC<{ x1: number; y1: number; x2: number; y2: number; u: number; color?: string; ancho?: number }> = ({ x1, y1, x2, y2, u, color = F.agua, ancho = 22 }) => {
  if (u <= 0 || u >= 1) return null;
  const ini = clamp(u * 4), fin = clamp((u - 0.75) * 4);
  const ya = lerp(y1, y2, fin), yb = lerp(y1, y2, ini);
  return <path d={`M${x1} ${ya} Q${(x1 + x2) / 2} ${ya} ${x2} ${yb}`} stroke={color} strokeWidth={ancho} strokeLinecap="round" fill="none" opacity={0.9} />;
};

/** trozos que caen de (x, y0) a (x, y1) con dispersión: forma "pasa", "grano", "cubo", "rodaja", "hoja"; aparecen escalonados entre a y a+dur */
export const CaeF: React.FC<{ t: number; a: number; x: number; y0: number; y1: number; n?: number; ancho?: number; dur?: number; color?: string; tam?: number; forma?: "pasa" | "grano" | "cubo" | "rodaja" | "hoja"; seed?: number; quedan?: boolean }> = ({ t, a, x, y0, y1, n = 20, ancho = 160, dur = 0.5, color = "#5A2A3C", tam = 16, forma = "grano", seed = 3, quedan = true }) => {
  const R = rnd(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const dx = (R() - 0.5) * ancho, dy = R() * 40, rot = R() * 180, a0 = a + R() * dur;
        const u = outC(k(t, a0, a0 + 0.4));
        if (u <= 0 || (!quedan && u >= 1)) return null;
        const xx = x + dx * (0.4 + 0.6 * u), yy = lerp(y0, y1 - dy, u);
        return (
          <g key={i} transform={`translate(${xx} ${yy}) rotate(${rot + u * 90})`}>
            {forma === "pasa" && <ellipse rx={tam} ry={tam * 0.78} fill={color} />}
            {forma === "grano" && <ellipse rx={tam * 0.35} ry={tam * 0.22} fill={color} />}
            {forma === "cubo" && <rect x={-tam / 2} y={-tam / 2} width={tam} height={tam} rx={tam * 0.18} fill={color} />}
            {forma === "rodaja" && <g><circle r={tam} fill={color} /><circle r={tam * 0.7} fill="#fff" opacity={0.35} /></g>}
            {forma === "hoja" && <ellipse rx={tam} ry={tam * 0.45} fill={color} />}
          </g>
        );
      })}
    </g>
  );
};

/** cucharita que entra, se inclina y vacía su contenido (color) en `at`; (x, y) = punta de la cuchara */
export const Cucharita: React.FC<{ t: number; at: number; x: number; y: number; color?: string; desde?: "der" | "izq" }> = ({ t, at, x, y, color = "#F3E6C4", desde = "der" }) => {
  const d = desde === "der" ? 1 : -1;
  const ent = io(k(t, at - 0.5, at - 0.1)) * (1 - io(k(t, at + 1.0, at + 1.4)));
  if (ent <= 0) return null;
  const inc = k(t, at, at + 0.4);
  return (
    <g transform={`translate(${lerp(x + d * 600, x, ent)} ${y}) scale(${d} 1) rotate(${-20 - 25 * inc})`}>
      <rect x={0} y={-10} width={300} height={20} rx={10} fill="#C9CED5" />
      <ellipse cx={-20} cy={0} rx={60} ry={34} fill={F.aceroLuz} />
      <ellipse cx={-20} cy={-6} rx={44} ry={20} fill={color} opacity={1 - k(t, at, at + 0.8)} />
    </g>
  );
};

/** fuego de gas visto de frente (on 0..1) sobre la encimera */
export const Hornilla: React.FC<{ t: number; x: number; y?: number; on?: number; ancho?: number }> = ({ t, x, y = TOPE, on = 1, ancho = 300 }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-ancho / 2} y={-30} width={ancho} height={30} rx={6} fill={F.hierro} />
    <rect x={-ancho / 2} y={-30} width={ancho} height={6} rx={3} fill={F.hierroLuz} />
    {on > 0 && Array.from({ length: 9 }, (_, i) => {
      const xx = -ancho * 0.38 + (i * ancho * 0.76) / 8, h = (18 + 6 * Math.sin(t * 20 + i * 1.7)) * on;
      return <path key={i} d={`M${xx - 8} -30 Q${xx} ${-30 - h * 2} ${xx + 8} -30 Z`} fill={i % 2 ? F.llama : F.llamaLuz} />;
    })}
  </g>
);

/** olla de barro (o acero) de frente sobre la Hornilla: `nivel` 0..1 de líquido, `color`; `hierve` 0..1 burbujas y vapor; children = lo que flota (base de la olla en y=0, boca en y=-alto) */
export const OllaF: React.FC<{ t: number; x: number; y?: number; ancho?: number; nivel?: number; color?: string; hierve?: number; acero?: boolean; id?: string; children?: React.ReactNode }> = ({ t, x, y = TOPE - 30, ancho = 440, nivel = 0.6, color = F.agua, hierve = 0, acero = false, id = "olla", children }) => {
  const W = ancho, A = ancho * 0.62, cuerpo = acero ? F.acero : F.barro, osc = acero ? F.aceroOsc : F.barroOsc;
  const forma = `M${-W / 2} ${-A} Q${-W / 2 - 20} ${-A / 2} ${-W / 2 + 10} -10 Q0 10 ${W / 2 - 10} -10 Q${W / 2 + 20} ${-A / 2} ${W / 2} ${-A} Z`;
  const ventana = `M${-W / 2 + 34} ${-A + 26} L${W / 2 - 34} ${-A + 26} L${W / 2 - 46} -30 L${-W / 2 + 46} -30 Z`;
  const R = rnd(4);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={forma} fill={cuerpo} />
      {/* ventana de vidrio para ver dentro (estilo escaparate) */}
      <defs><clipPath id={id}><path d={ventana} /></clipPath></defs>
      <path d={ventana} fill="#0C1626" opacity={0.55} />
      <g clipPath={`url(#${id})`}>
        {nivel > 0 && <rect x={-W} y={-30 - (A - 56) * clamp(nivel)} width={W * 2} height={A} fill={color} opacity={0.85} />}
        {children}
        {hierve > 0 && Array.from({ length: 14 }, (_, i) => {
          const bx = (R() - 0.5) * (W - 120), per = 0.6 + R() * 0.6, u = ((t / per + R()) % 1 + 1) % 1;
          return <circle key={i} cx={bx} cy={-34 - u * (A - 60) * clamp(nivel)} r={5 + 8 * u} fill="none" stroke="#fff" strokeWidth={3} opacity={hierve * (1 - u) * 0.8} />;
        })}
      </g>
      <path d={ventana} fill="none" stroke={F.vidrioBorde} strokeWidth={4} opacity={0.6} />
      <rect x={-W / 2 - 16} y={-A - 18} width={W + 32} height={24} rx={12} fill={osc} />
      {[-1, 1].map((d) => <path key={d} d={`M${d * (W / 2 + 6)} ${-A + 30} q${d * 40} 6 ${d * 40} 40 q0 20 ${-d * 30} 24`} stroke={osc} strokeWidth={16} fill="none" strokeLinecap="round" />)}
    </g>
  );
};

/** sartén de frente sobre la Hornilla: capa de contenido (`color`) con `chisporrotea` 0..1; children encima (base en y=0) */
export const SartenF: React.FC<{ t: number; x: number; y?: number; ancho?: number; color?: string; capa?: number; chisporrotea?: number; children?: React.ReactNode }> = ({ t, x, y = TOPE - 30, ancho = 460, color = "#E8C15A", capa = 0, chisporrotea = 0, children }) => {
  const W = ancho;
  return (
    <g transform={`translate(${x} ${y})`}>
      {capa > 0 && <ellipse cx={0} cy={-56} rx={W / 2 - 30} ry={22 * capa + 4} fill={color} />}
      {children}
      <path d={`M${-W / 2} -60 L${W / 2} -60 L${W / 2 - 40} 0 L${-W / 2 + 40} 0 Z`} fill={F.hierro} />
      <rect x={-W / 2 - 6} y={-70} width={W + 12} height={16} rx={8} fill={F.hierroLuz} />
      <rect x={W / 2} y={-66} width={260} height={22} rx={11} fill="#1B1B1E" transform={`rotate(-8 ${W / 2} -60)`} />
      {chisporrotea > 0 && Array.from({ length: 8 }, (_, i) => {
        const u = ((t * 2.2 + i * 0.37) % 1 + 1) % 1, xx = -W / 3 + (i * W) / 12;
        return <circle key={i} cx={xx + 20 * Math.sin(i * 5 + t * 3)} cy={-70 - u * 90} r={4} fill="#FFE7A0" opacity={chisporrotea * (1 - u)} />;
      })}
    </g>
  );
};

/** tabla de cortar de frente (una losa de madera) con lo que se corta encima: children (base en y=0, superficie en y=-40) */
export const TablaF: React.FC<{ x: number; y?: number; ancho?: number; children?: React.ReactNode }> = ({ x, y = TOPE, ancho = 520, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={6} rx={ancho / 2} ry={12} fill="#000" opacity={0.3} />
    <rect x={-ancho / 2} y={-40} width={ancho} height={40} rx={12} fill="#D9A867" />
    <rect x={-ancho / 2} y={-40} width={ancho} height={10} rx={5} fill="#EAC38C" />
    <circle cx={ancho / 2 - 34} cy={-20} r={9} fill="#9C6E3A" />
    {children}
  </g>
);

/** cuchillo que corta subiendo y bajando (`corta` 0..1 activo) sobre la TablaF en (x, y = superficie) */
export const CuchilloF: React.FC<{ t: number; x: number; y: number; corta?: number; avanza?: number }> = ({ t, x, y, corta = 0, avanza = 0 }) => {
  const sube = corta > 0 ? Math.abs(vaiven(t, 3)) * 70 * corta : 0;
  return (
    <g transform={`translate(${x - avanza} ${y - sube}) rotate(-8)`}>
      <path d="M-180 0 L60 0 L60 -70 Q-80 -70 -180 0 Z" fill={F.aceroLuz} stroke={F.aceroOsc} strokeWidth={4} />
      <rect x={60} y={-62} width={170} height={46} rx={14} fill="#3B2A20" />
      {[110, 160, 205].map((r) => <circle key={r} cx={r} cy={-39} r={6} fill="#C9CED5" />)}
    </g>
  );
};

/** colador sobre un recipiente: (x, y) = centro del aro */
export const Colador: React.FC<{ x: number; y: number; ancho?: number }> = ({ x, y, ancho = 300 }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M${-ancho / 2} 0 A${ancho / 2} ${ancho * 0.4} 0 0 0 ${ancho / 2} 0 Z`} fill={F.acero} opacity={0.85} />
    {Array.from({ length: 9 }, (_, i) => <line key={i} x1={-ancho * 0.43 + (i * ancho * 0.86) / 8} x2={-ancho * 0.43 + (i * ancho * 0.86) / 8} y1={4} y2={ancho * 0.2 - Math.abs(i - 4) * ancho * 0.033} stroke={F.aceroOsc} strokeWidth={3} />)}
    <rect x={ancho / 2} y={-10} width={ancho * 0.73} height={18} rx={9} fill={F.aceroOsc} />
    <ellipse cx={0} cy={0} rx={ancho / 2} ry={16} fill="none" stroke={F.aceroLuz} strokeWidth={8} />
  </g>
);

/** taza de cerámica de frente con vapor opcional */
export const TazaF: React.FC<{ x: number; y?: number; color?: string; liquido?: string; vapor?: number; t?: number; ancho?: number }> = ({ x, y = TOPE, color = F.ceramica, liquido = "#8A5A2B", vapor = 0, t = 0, ancho = 220 }) => {
  const W = ancho, H = ancho * 0.9;
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={6} rx={W * 0.55} ry={12} fill="#000" opacity={0.3} />
      <path d={`M${W / 2 - 6} ${-H * 0.78} q${W * 0.32} 0 ${W * 0.3} ${H * 0.3} q-2 ${H * 0.28} ${-W * 0.32} ${H * 0.3}`} stroke={color} strokeWidth={22} fill="none" />
      <path d={`M${-W / 2} ${-H} L${W / 2} ${-H} L${W * 0.44} -10 Q${W * 0.4} 0 ${W * 0.3} 0 L${-W * 0.3} 0 Q${-W * 0.4} 0 ${-W * 0.44} -10 Z`} fill={color} />
      <ellipse cx={0} cy={-H} rx={W / 2} ry={16} fill={liquido} />
      <rect x={-W / 2} y={-H * 0.5} width={W} height={10} fill={F.ceramicaOsc} opacity={0.7} />
      {vapor > 0 && [0, 1, 2].map((i) => {
        const u = ((t / 2.2 + i / 3) % 1 + 1) % 1;
        return <path key={i} d={`M${-40 + i * 40} ${-H - 30 - u * 160} q-22 -40 0 -80 t0 -80`} stroke="#fff" strokeWidth={18 * (1 - u * 0.6)} strokeLinecap="round" fill="none" opacity={vapor * Math.sin(u * Math.PI) * 0.5} />;
      })}
    </g>
  );
};

/** plato de frente (perfil) con un montículo de comida `color`; children encima (base en y=0, superficie en y=-24) */
export const PlatoF: React.FC<{ x: number; y?: number; ancho?: number; color?: string; alto?: number; children?: React.ReactNode }> = ({ x, y = TOPE, ancho = 520, color, alto = 90, children }) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={6} rx={ancho / 2.3} ry={12} fill="#000" opacity={0.3} />
    {color && <ellipse cx={0} cy={-24} rx={ancho * 0.36} ry={alto} fill={color} />}
    {children}
    <path d={`M${-ancho / 2} -26 Q0 -6 ${ancho / 2} -26 L${ancho * 0.3} 0 L${-ancho * 0.3} 0 Z`} fill={F.ceramica} />
    <rect x={-ancho / 2} y={-32} width={ancho} height={12} rx={6} fill="#FFFFFF" />
  </g>
);

/** pasa vista de frente */
export const PasaF: React.FC<{ x: number; y: number; r?: number; rot?: number; color?: string }> = ({ x, y, r = 16, rot = 0, color = "#5A2A3C" }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`}>
    <ellipse rx={r} ry={r * 0.78} fill={color} />
    <path d={`M${-r * 0.5} ${-r * 0.1} q${r * 0.5} ${-r * 0.4} ${r} 0`} stroke="#3E1B29" strokeWidth={3} fill="none" />
    <ellipse cx={-r * 0.35} cy={-r * 0.35} rx={r * 0.28} ry={r * 0.16} fill="#fff" opacity={0.25} />
  </g>
);

/** brillo de «listo» y anillo de luz sobre el resultado */
export const Listo: React.FC<{ t: number; at: number; x: number; y: number }> = ({ t, at, x, y }) => {
  const u = k(t, at, at + 0.7);
  if (u <= 0 || u >= 1) return null;
  return (
    <g transform={`translate(${x} ${y})`} opacity={Math.sin(u * Math.PI)}>
      <circle r={120 + 120 * u} fill="none" stroke={C.verde} strokeWidth={8 * (1 - u)} />
      <path transform={`scale(${1.2 * Math.sin(u * Math.PI)}) rotate(${u * 90})`} d="M0 -50 L10 -10 L50 0 L10 10 L0 50 L-10 10 L-50 0 L-10 -10Z" fill="#fff" />
    </g>
  );
};
