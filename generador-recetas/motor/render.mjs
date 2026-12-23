// Empaqueta el motor y renderiza fotos o el MP4 del episodio actual (src/ep.ts + src/actual.ts).
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
// Navegador para renderizar: si REMOTION_BROWSER apunta a un Chrome ya instalado, se usa ese y Remotion no descarga el suyo.
export const NAV = process.env.REMOTION_BROWSER ? { browserExecutable: process.env.REMOTION_BROWSER } : {};

export const empaquetar = () =>
  bundle({ entryPoint: path.join(AQUI, "src", "index.ts"), publicDir: path.join(AQUI, "public") });

export async function fotos(segundos, carpeta, serveUrl) {
  serveUrl ??= await empaquetar();
  const comp = await selectComposition({ serveUrl, id: "Episodio", ...NAV });
  const hechas = [];
  for (const s of segundos) {
    const frame = Math.min(comp.durationInFrames - 1, Math.max(0, Math.round(Number(s) * 30)));
    const output = path.join(carpeta, `foto_${String(frame).padStart(4, "0")}.jpg`);
    await renderStill({ composition: comp, serveUrl, frame, output, imageFormat: "jpeg", scale: 0.5, ...NAV });
    hechas.push(output);
  }
  return hechas;
}

export async function video(salida, alProgreso, serveUrl, cancelSignal) {
  serveUrl ??= await empaquetar();
  const comp = await selectComposition({ serveUrl, id: "Episodio", ...NAV });
  await renderMedia({
    composition: comp, serveUrl, codec: "h264", outputLocation: salida, concurrency: null, cancelSignal, ...NAV,
    onProgress: ({ progress }) => alProgreso?.(progress),
  });
  return salida;
}
