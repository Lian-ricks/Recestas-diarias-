// Ingredientes vistos desde arriba. <Ing tipo="limon" x y s rot /> dentro de <Mundo>.
// Si un ingrediente no está en el catálogo, usa tipo="bol" con `color` (un bol con ese contenido) o tipo="frasco".
import React from "react";
import { Sombra } from "./mundo";
import { C, rnd } from "./util";

export const TIPOS_ING = [
  "limon", "limonMitad", "ajo", "dienteAjo", "mantequilla", "pasta", "queso", "pimienta", "sal", "aceite", "huevo", "tomate", "cebolla",
  "albahaca", "harina", "azucar", "leche", "chocolate", "fresa", "platano", "aguacate", "pan", "arroz", "pollo", "zanahoria", "champinon",
  "pimiento", "miel", "nata", "lima", "naranja", "bol", "frasco",
  // cocinas del mundo
  "soja", "nori", "tofu", "guindilla", "jengibre", "sesamo", "cebolleta", "cilantro", "fideos", "gamba", "salmon", "carne",
  "tortilla", "maiz", "coco", "kimchi", "curry", "pepino", "mango", "pina", "frijoles", "yogur", "matcha",
] as const;
export type TipoIng = (typeof TIPOS_ING)[number];

const Polvo: React.FC<{ r: number; color: string; seed?: number; grano?: string }> = ({ r, color, seed = 4, grano }) => {
  const R = rnd(seed);
  return (
    <g>
      <circle r={r} fill={color} />
      {grano && Array.from({ length: 40 }, (_, i) => { const a = R() * 6.28, d = Math.sqrt(R()) * r * 0.9; return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={2 + R() * 2.5} fill={grano} opacity={0.6} />; })}
    </g>
  );
};
const BolSimple: React.FC<{ r?: number; children?: React.ReactNode }> = ({ r = 80, children }) => (
  <g><Sombra x={0} y={0} rx={r} o={0.2} /><circle r={r} fill="#fff" /><circle r={r * 0.82} fill="#EEF0F3" /><g>{children}</g></g>
);

const dibujo = (tipo: string, color?: string): React.ReactNode => {
  switch (tipo) {
    case "limon": case "lima": case "naranja": {
      const c = tipo === "lima" ? ["#9CCB3B", "#7FAE27"] : tipo === "naranja" ? ["#F59A2E", "#DB7F18"] : [C.limon, C.limonOscuro];
      return (<g><Sombra x={0} y={0} rx={70} ry={54} o={0.22} /><ellipse rx={70} ry={54} fill={c[0]} /><ellipse cx={-74} rx={10} ry={8} fill={c[1]} /><ellipse cx={74} rx={9} ry={7} fill={c[1]} /><ellipse cx={-18} cy={-18} rx={30} ry={13} fill="#fff" opacity={0.35} /></g>);
    }
    case "limonMitad":
      return (<g><Sombra x={0} y={0} rx={62} o={0.22} /><circle r={62} fill={C.limon} /><circle r={53} fill="#FFF6C4" /><circle r={47} fill={C.limonLuz} />
        {Array.from({ length: 9 }, (_, i) => <line key={i} x1={0} y1={0} x2={Math.cos((i / 9) * 6.28) * 46} y2={Math.sin((i / 9) * 6.28) * 46} stroke="#FFF6C4" strokeWidth={5} />)}<circle r={7} fill="#FFF6C4" /></g>);
    case "ajo":
      return (<g><Sombra x={0} y={0} rx={58} o={0.2} />{[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cx={Math.cos((a * Math.PI) / 180) * 24} cy={Math.sin((a * Math.PI) / 180) * 24} rx={30} ry={22} fill="#F4EEE3" stroke="#DCD1BF" strokeWidth={2} transform={`rotate(${a} ${Math.cos((a * Math.PI) / 180) * 24} ${Math.sin((a * Math.PI) / 180) * 24})`} />)}<circle r={14} fill="#E6DCCB" /><circle r={5} fill="#BFAE92" /></g>);
    case "dienteAjo":
      return (<g><Sombra x={0} y={0} rx={30} ry={18} o={0.2} /><path d="M-32 6 C-30 -20 20 -22 34 2 C20 16 -20 18 -32 6Z" fill="#F4EEE3" stroke="#DCD1BF" strokeWidth={2} /></g>);
    case "mantequilla":
      return (<g><Sombra x={0} y={0} rx={90} ry={60} o={0.2} /><rect x={-95} y={-62} width={190} height={124} rx={8} fill="#F6F1E4" /><rect x={-70} y={-44} width={140} height={88} rx={8} fill={C.mantequilla} /><rect x={-62} y={-38} width={60} height={14} rx={7} fill="#FFF3B8" /></g>);
    case "pasta":
      return (<g><Sombra x={0} y={0} rx={150} ry={30} o={0.2} />{Array.from({ length: 16 }, (_, i) => <rect key={i} x={-160} y={-24 + i * 3} width={320} height={4} rx={2} fill={i % 2 ? C.pasta : C.pastaOscura} />)}<rect x={-30} y={-30} width={60} height={60} rx={6} fill="#C64B3B" opacity={0.85} /></g>);
    case "queso":
      return (<g><Sombra x={0} y={0} rx={86} ry={62} o={0.2} /><path d="M-90 -50 L90 -50 L70 60 L-70 60 Z" fill={C.queso} /><path d="M-90 -50 L90 -50 L86 -34 L-86 -34 Z" fill={C.quesoOscuro} />{[[-30, 0], [20, 20], [40, -10], [-50, 30]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={5} fill={C.quesoOscuro} opacity={0.6} />)}</g>);
    case "pimienta":
      return (<g><Sombra x={0} y={0} rx={120} ry={34} o={0.22} /><rect x={-110} y={-32} width={190} height={64} rx={30} fill="#6B4430" /><rect x={-100} y={-24} width={170} height={14} rx={7} fill="#8A5C42" /><rect x={74} y={-22} width={50} height={44} rx={10} fill={C.acero} /><circle cx={126} r={10} fill={C.aceroOscuro} /></g>);
    case "sal": case "azucar":
      return (<BolSimple r={70}><Polvo r={56} color="#FFFFFF" seed={tipo === "sal" ? 3 : 8} grano="#D9DCE2" /></BolSimple>);
    case "harina":
      return (<BolSimple r={80}><Polvo r={64} color="#FBF8F1" seed={6} grano="#EDE6D6" /></BolSimple>);
    case "arroz":
      return (<BolSimple r={80}><Polvo r={64} color="#F8F5EC" seed={7} grano="#E6DECB" /></BolSimple>);
    case "aceite": case "miel": case "frasco": {
      const col = color ?? (tipo === "miel" ? "#E9A62B" : "#C8B33A");
      return (<g><Sombra x={0} y={0} rx={150} ry={46} o={0.22} /><rect x={-130} y={-46} width={200} height={92} rx={40} fill={col} opacity={0.92} /><rect x={-118} y={-34} width={170} height={16} rx={8} fill="#fff" opacity={0.35} /><rect x={66} y={-22} width={60} height={44} rx={8} fill={col} /><rect x={120} y={-18} width={34} height={36} rx={6} fill={tipo === "miel" ? "#7A4E2D" : "#2E2E33"} /></g>);
    }
    case "huevo":
      return (<g><Sombra x={0} y={0} rx={44} ry={58} o={0.2} /><ellipse rx={44} ry={58} fill="#F3E3CC" /><ellipse cx={-12} cy={-20} rx={12} ry={18} fill="#fff" opacity={0.5} /></g>);
    case "tomate":
      return (<g><Sombra x={0} y={0} rx={64} o={0.22} /><circle r={64} fill={C.tomate} /><ellipse cx={-20} cy={-22} rx={20} ry={11} fill="#fff" opacity={0.3} /><path d="M0 -10 L10 -28 L4 -6 L26 -12 L6 2 L18 20 L0 6 L-16 22 L-6 2 L-26 -8 L-4 -6 L-10 -28Z" fill={C.hoja} /></g>);
    case "cebolla":
      return (<g><Sombra x={0} y={0} rx={62} o={0.22} /><circle r={62} fill="#B5567A" /><circle r={46} fill="none" stroke="#9A4366" strokeWidth={4} /><circle r={28} fill="none" stroke="#9A4366" strokeWidth={4} /><circle r={8} fill="#E3B4C6" /></g>);
    case "albahaca":
      return (<g>{[0, 72, 144, 216, 288].map((a, i) => <g key={a} transform={`rotate(${a + i * 7})`}><ellipse cx={32} rx={34} ry={17} fill={i % 2 ? C.hoja : C.hojaLuz} /><line x1={4} x2={62} stroke={C.hojaOscura} strokeWidth={2} /></g>)}</g>);
    case "leche": case "nata":
      return (<g><Sombra x={0} y={0} rx={70} o={0.2} /><circle r={72} fill="#F4F8FA" /><circle r={62} fill="#FFFFFF" /><circle r={62} fill="none" stroke="#E2E8EE" strokeWidth={3} /></g>);
    case "chocolate":
      return (<g><Sombra x={0} y={0} rx={100} ry={56} o={0.22} /><rect x={-100} y={-56} width={200} height={112} rx={8} fill="#5A3322" />{[0, 1, 2, 3].map((i) => [0, 1].map((j) => <rect key={`${i}${j}`} x={-92 + i * 47} y={-48 + j * 50} width={41} height={44} rx={5} fill="#6E4130" />))}</g>);
    case "fresa":
      return (<g><Sombra x={0} y={0} rx={50} o={0.2} /><path d="M0 60 C-60 20 -54 -40 0 -36 C54 -40 60 20 0 60Z" fill="#E2394A" />{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={-24 + (i % 4) * 16} cy={-14 + Math.floor(i / 4) * 20} r={2.5} fill="#FFE07A" />)}<path d="M0 -34 L14 -52 L6 -30 L30 -40 L4 -26 L-26 -40 L-6 -30 L-14 -52Z" fill={C.hoja} /></g>);
    case "platano":
      return (<g><Sombra x={0} y={0} rx={130} ry={40} o={0.2} /><path d="M-140 -10 C-60 60 60 60 140 -10 C120 30 -120 30 -140 -10Z" fill="#F6D44A" stroke="#D9B32C" strokeWidth={3} /><rect x={134} y={-18} width={20} height={14} rx={4} fill="#6B4E2D" /></g>);
    case "aguacate":
      return (<g><Sombra x={0} y={0} rx={66} ry={84} o={0.22} /><ellipse rx={66} ry={86} fill="#3F5F2A" /><ellipse rx={56} ry={76} fill="#D5E59A" /><ellipse rx={42} ry={58} fill="#E6EFB5" /><circle cy={12} r={30} fill="#8A5530" /><ellipse cx={-8} cy={2} rx={10} ry={6} fill="#B07A50" /></g>);
    case "pan":
      return (<g><Sombra x={0} y={0} rx={86} o={0.2} /><path d="M-80 70 L-80 -20 C-90 -80 90 -80 80 -20 L80 70Z" fill="#C88B4A" /><path d="M-66 60 L-66 -16 C-74 -62 74 -62 66 -16 L66 60Z" fill="#F2DDB0" /></g>);
    case "pollo":
      return (<g><Sombra x={0} y={0} rx={100} ry={64} o={0.2} /><path d="M-100 0 C-100 -60 60 -70 100 -20 C110 30 40 70 -40 60 C-80 54 -100 30 -100 0Z" fill="#F2C2B0" /><path d="M-60 -10 C-20 -30 40 -30 70 -10" stroke="#E5A894" strokeWidth={4} fill="none" /></g>);
    case "zanahoria":
      return (<g><Sombra x={0} y={0} rx={130} ry={26} o={0.2} /><path d="M-130 0 L100 -24 L100 24 Z" fill="#F08A2C" />{[-60, -20, 30].map((x) => <line key={x} x1={x} y1={-10} x2={x + 8} y2={8} stroke="#D8701A" strokeWidth={3} />)}<path d="M100 -10 L150 -36 M100 0 L156 0 M100 10 L150 36" stroke={C.hoja} strokeWidth={10} strokeLinecap="round" /></g>);
    case "champinon":
      return (<g><Sombra x={0} y={0} rx={56} o={0.2} /><circle r={56} fill="#D9C4A8" /><circle r={56} fill="none" stroke="#C2AA8A" strokeWidth={4} /><circle cx={-14} cy={-14} r={14} fill="#EADBC6" /></g>);
    case "pimiento":
      return (<g><Sombra x={0} y={0} rx={62} o={0.2} /><path d="M0 -60 C50 -60 66 -10 56 30 C46 66 -46 66 -56 30 C-66 -10 -50 -60 0 -60Z" fill={color ?? "#E23D31"} /><rect x={-8} y={-74} width={16} height={22} rx={6} fill={C.hoja} /></g>);
    case "soja": case "vinagre": {
      const col = color ?? "#3B2419";
      return (<g><Sombra x={0} y={0} rx={52} o={0.22} /><circle r={52} fill={col} /><circle r={40} fill={col} stroke="#ffffff22" strokeWidth={4} /><circle r={20} fill="#C9372C" /><circle r={9} fill="#7A1E18" /><ellipse cx={-18} cy={-22} rx={12} ry={6} fill="#fff" opacity={0.25} /></g>);
    }
    case "nori":
      return (<g><Sombra x={0} y={0} rx={110} ry={80} o={0.2} /><rect x={-110} y={-80} width={220} height={160} rx={6} fill="#1F2A22" />{[-60, -10, 40, 90].map((x) => <line key={x} x1={x} y1={-78} x2={x - 20} y2={78} stroke="#2E3D31" strokeWidth={3} />)}</g>);
    case "tofu":
      return (<g><Sombra x={0} y={0} rx={84} ry={62} o={0.2} /><rect x={-84} y={-62} width={168} height={124} rx={10} fill="#F7F3E6" stroke="#E6DFC8" strokeWidth={3} /><line x1={0} y1={-62} x2={0} y2={62} stroke="#E6DFC8" strokeWidth={3} /><line x1={-84} y1={0} x2={84} y2={0} stroke="#E6DFC8" strokeWidth={3} /></g>);
    case "guindilla":
      return (<g><Sombra x={0} y={0} rx={90} ry={20} o={0.2} /><path d="M-90 0 C-40 -22 40 -18 84 -4 C40 14 -40 18 -90 0Z" fill={color ?? "#D9281E"} /><path d="M84 -4 L108 -14" stroke={C.hoja} strokeWidth={10} strokeLinecap="round" /><ellipse cx={-10} cy={-7} rx={40} ry={4} fill="#fff" opacity={0.3} /></g>);
    case "jengibre":
      return (<g><Sombra x={0} y={0} rx={90} ry={50} o={0.2} /><path d="M-90 10 C-80 -40 -30 -30 -20 -50 C0 -70 30 -40 20 -20 C50 -30 90 -10 80 20 C70 50 -20 40 -40 50 C-70 54 -94 36 -90 10Z" fill="#D9B27A" stroke="#BD925A" strokeWidth={3} /></g>);
    case "sesamo":
      return (<BolSimple r={66}><Polvo r={52} color="#F3E6C4" seed={9} grano="#C9A96E" /></BolSimple>);
    case "cebolleta": case "cilantro":
      return tipo === "cilantro"
        ? (<g>{[0, 50, 100, 150, 200, 250, 300].map((a, i) => <g key={a} transform={`rotate(${a})`}><line x1={0} x2={50} stroke={C.hojaOscura} strokeWidth={3} /><circle cx={56} r={18} fill={i % 2 ? C.hoja : C.hojaLuz} /><circle cx={70} cy={10} r={12} fill={C.hojaLuz} /></g>)}</g>)
        : (<g><Sombra x={0} y={0} rx={150} ry={24} o={0.2} />{[-12, 0, 12].map((y) => <g key={y}><rect x={-150} y={y - 5} width={120} height={10} rx={5} fill="#F2F4E6" /><rect x={-34} y={y - 5} width={190} height={10} rx={5} fill={C.hojaLuz} /></g>)}</g>);
    case "fideos":
      return (<g><Sombra x={0} y={0} rx={100} ry={70} o={0.2} /><rect x={-100} y={-70} width={200} height={140} rx={22} fill={color ?? "#EFD9A0"} />{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M-90 ${-60 + i * 15} q20 -10 40 0 t40 0 t40 0 t40 0`} stroke="#D8BD7A" strokeWidth={4} fill="none" />)}</g>);
    case "gamba":
      return (<g><Sombra x={0} y={0} rx={60} o={0.2} /><path d="M40 -30 C10 -60 -50 -40 -50 10 C-50 50 0 60 30 40 C10 40 -20 30 -20 0 C-20 -24 14 -30 40 -30Z" fill="#F48A62" stroke="#D9673F" strokeWidth={3} />{[-30, -10, 10].map((a) => <line key={a} x1={a} y1={-30} x2={a - 8} y2={30} stroke="#FFC2A6" strokeWidth={3} opacity={0.6} />)}<path d="M40 -30 L66 -46 L60 -20Z" fill="#E0704A" /></g>);
    case "salmon":
      return (<g><Sombra x={0} y={0} rx={120} ry={56} o={0.2} /><path d="M-120 -40 L110 -50 C130 -10 130 20 110 50 L-120 40 C-130 10 -130 -10 -120 -40Z" fill="#F4845F" />{[-80, -40, 0, 40, 80].map((x) => <path key={x} d={`M${x} -44 C${x + 20} -10 ${x - 10} 10 ${x + 14} 44`} stroke="#FFD1BF" strokeWidth={6} fill="none" />)}</g>);
    case "carne":
      return (<g><Sombra x={0} y={0} rx={110} ry={70} o={0.2} /><path d="M-110 -10 C-110 -70 80 -80 110 -20 C130 40 40 76 -40 66 C-90 60 -110 30 -110 -10Z" fill={color ?? "#B5403A"} /><path d="M-60 -20 C-10 -40 40 -10 80 -30 M-70 20 C-20 0 30 30 70 10" stroke="#F3D6CF" strokeWidth={6} fill="none" opacity={0.8} /></g>);
    case "tortilla": {
      const R = rnd(31);
      return (<g><Sombra x={0} y={0} rx={110} o={0.2} /><circle r={110} fill="#F1DDA6" />{Array.from({ length: 16 }, (_, i) => { const a = R() * 6.28, d = Math.sqrt(R()) * 92; return <circle key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} r={5 + R() * 7} fill="#D9B26A" opacity={0.55} />; })}</g>);
    }
    case "maiz":
      return (<g><Sombra x={0} y={0} rx={140} ry={44} o={0.2} /><ellipse rx={120} ry={40} fill="#F6CE3E" />{Array.from({ length: 30 }, (_, i) => <circle key={i} cx={-100 + (i % 10) * 22} cy={-20 + Math.floor(i / 10) * 20} r={8} fill="#E8B62A" />)}<path d="M110 -30 L160 -50 L150 0 L160 46 L110 30Z" fill={C.hojaLuz} /></g>);
    case "coco":
      return (<g><Sombra x={0} y={0} rx={70} o={0.22} /><circle r={70} fill="#6B4430" /><circle r={56} fill="#FFFFFF" /><circle r={44} fill="#F4F1EA" /></g>);
    case "kimchi": case "curry":
      return (<BolSimple r={78}><Polvo r={62} color={color ?? (tipo === "kimchi" ? "#D9472E" : "#E09B2D")} seed={14} grano={tipo === "kimchi" ? "#F6E1C6" : "#B7701A"} /></BolSimple>);
    case "pepino":
      return (<g><Sombra x={0} y={0} rx={140} ry={34} o={0.2} /><rect x={-140} y={-32} width={280} height={64} rx={32} fill="#3E7A35" /><rect x={-130} y={-20} width={260} height={10} rx={5} fill="#5E9A4A" /></g>);
    case "mango":
      return (<g><Sombra x={0} y={0} rx={84} ry={64} o={0.22} /><ellipse rx={86} ry={64} fill="#F6A623" transform="rotate(-15)" /><ellipse cx={30} cy={-20} rx={40} ry={26} fill="#E8402E" opacity={0.5} /><ellipse cx={-20} cy={-20} rx={24} ry={10} fill="#fff" opacity={0.3} /></g>);
    case "pina":
      return (<g><Sombra x={0} y={0} rx={70} ry={100} o={0.22} /><ellipse rx={66} ry={96} fill="#E8A72E" />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${-50 + (i % 4) * 33} ${-60 + Math.floor(i / 4) * 50} l16 16 l-16 16 l-16 -16Z`} fill="#C9861A" />)}{[-30, 0, 30].map((a) => <ellipse key={a} cy={-110} rx={14} ry={46} fill={C.hoja} transform={`rotate(${a} 0 -80)`} />)}</g>);
    case "frijoles":
      return (<BolSimple r={78}>{Array.from({ length: 34 }, (_, i) => { const R = rnd(i + 50); const a = R() * 6.28, d = Math.sqrt(R()) * 52; return <ellipse key={i} cx={Math.cos(a) * d} cy={Math.sin(a) * d} rx={11} ry={7} fill={color ?? "#4A2A24"} transform={`rotate(${R() * 180} ${Math.cos(a) * d} ${Math.sin(a) * d})`} />; })}</BolSimple>);
    case "yogur":
      return (<BolSimple r={74}><circle r={58} fill="#FBFBF8" /><path d="M-30 -10 C-10 -30 20 -20 30 0" stroke="#EEEDE6" strokeWidth={6} fill="none" /></BolSimple>);
    case "matcha":
      return (<BolSimple r={66}><Polvo r={52} color="#8DB54A" seed={21} grano="#6E9634" /></BolSimple>);
    case "bol": default:
      return (<BolSimple r={78}><Polvo r={62} color={color ?? "#E9C46A"} seed={12} grano="#00000022" /></BolSimple>);
  }
};

/** Un ingrediente. tipo: limon, ajo, mantequilla, pasta, queso, pimienta, sal, aceite, huevo, tomate… (ver TIPOS_ING) */
export const Ing: React.FC<{ tipo: string; x: number; y: number; s?: number; rot?: number; color?: string; o?: number }> = ({ tipo, x, y, s = 1, rot = 0, color, o = 1 }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={o}>{dibujo(tipo, color)}</g>
);
