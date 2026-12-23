// Paleta, fuentes y utilidades de animación (deterministas) del estilo «cocina cenital».
export const C = {
  marmol: "#9E6E45", vena: "#7F5432", venaSuave: "#B07E52", // encimera de madera de nogal (el nombre «marmol» se mantiene por compatibilidad)
  piel: "#F2C9A8", pielSombra: "#E3AE8A", pielLuz: "#F8DCC4",
  una: "#C8EE3A", unaOscura: "#A2C92A", unaLuz: "#E6FF8A",
  manga: "#E9DFCD", mangaPunto: "#DCCFB8", mangaPuno: "#D8CAB0",
  acero: "#C9CED5", aceroOscuro: "#8F969F", aceroLuz: "#EEF1F4", aceroBorde: "#A9B0B8",
  fogon: "#1B1B1E", fogonLuz: "#2A2A2F", anillo: "#38383E", brasa: "#E5482E",
  sarten: "#2A2A2E", sartenLuz: "#3A3A40",
  madera: "#E2BA82", maderaOscura: "#BE8E55", maderaLuz: "#F0D2A4",
  hoja: "#3F8F3B", hojaLuz: "#5FB54F", hojaOscura: "#2E6E2C", maceta: "#B9573C", macetaOscura: "#94432E",
  plato: "#FFFFFF", platoSombra: "#E4E6EA",
  limon: "#F6D43B", limonOscuro: "#E2B520", limonLuz: "#FFF0A0",
  mantequilla: "#F7E08A", pasta: "#ECCB7C", pastaOscura: "#D2AC5A", salsa: "#DDAA3E", agua: "#DCE8EE",
  queso: "#F2DFA2", quesoOscuro: "#DCC37C", pimienta: "#3A2A20",
  tinta: "#1E1E21", gris: "#8C8F96", verde: "#C8EE3A", verdeTexto: "#4E7A12", blanco: "#FFFFFF",
  rojo: "#E2483B", tomate: "#E5483A", naranja: "#F29A38", morado: "#7E4A86", marron: "#7A4E2D",
};
export const FONT_SANS = "RcGrotesk, 'Space Grotesk', Arial, sans-serif";
export const FONT_SERIF = "RcSerif, 'Instrument Serif', Georgia, serif";
export const FONT_SERIF_R = "RcSerifR, 'Instrument Serif', Georgia, serif";

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** curva suave de entrada y salida */
export const io = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** curva que frena al final */
export const outC = (t: number) => 1 - Math.pow(1 - t, 3);
/** progreso 0..1 entre los segundos a y b */
export const k = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const backOut = (t: number) => { const c1 = 1.7, c3 = c1 + 1; const u = t - 1; return t <= 0 ? 0 : t >= 1 ? 1 : 1 + c3 * u * u * u + c1 * u * u; };
/** aparición con rebote que empieza en el segundo a */
export const pop = (t: number, a: number, d = 0.3) => backOut(k(t, a, a + d));
/** generador pseudoaleatorio estable: const R = rnd(7); R() → 0..1 */
export const rnd = (seed: number) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

/** interpola cualquier objeto de números por claves: anima(t, [{t:1, x:0, y:0, rot:0}, {t:2, x:100, …}]) */
export function anima<T extends Record<string, number>>(t: number, claves: (T & { t: number })[]): T {
  const quita = (o: T & { t: number }) => { const { t: _t, ...r } = o; return r as unknown as T; };
  if (!claves.length) return {} as T;
  if (t <= claves[0].t) return quita(claves[0]);
  for (let i = 1; i < claves.length; i++) {
    const a = claves[i - 1], b = claves[i];
    if (t < b.t) {
      const u = io(k(t, a.t, b.t));
      const r: Record<string, number> = {};
      for (const key of Object.keys(b)) if (key !== "t") r[key] = lerp((a as Record<string, number>)[key] ?? (b as Record<string, number>)[key], (b as Record<string, number>)[key], u);
      return r as T;
    }
  }
  return quita(claves[claves.length - 1]);
}
/** movimiento circular (remover): devuelve [dx, dy] */
export const remolino = (t: number, radio = 40, vueltasPorSeg = 1.2, fase = 0): [number, number] =>
  [Math.cos((t * vueltasPorSeg + fase) * Math.PI * 2) * radio, Math.sin((t * vueltasPorSeg + fase) * Math.PI * 2) * radio * 0.8];
/** vaivén (rallar, cortar, espolvorear): -1..1 */
export const vaiven = (t: number, porSeg = 3) => Math.sin(t * porSeg * Math.PI * 2);
