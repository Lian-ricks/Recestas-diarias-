import fs from "node:fs";
// Empaqueta el motor y renderiza fotos o el MP4 del episodio actual (src/ep.ts + src/actual.ts).
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
import { fileURLToPath } from "node:url";

const AQUI = path.dirname(fileURLToPath(import.meta.url));
// Navegador para renderizar: si REMOTION_BROWSER apunta a un Chrome ya instalado, se usa ese y Remotion no descarga el suyo.
// navegador: REMOTION_BROWSER o, en la nube, el Chromium ya instalado (remotion.media no es accesible)
const NUBE = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const NAVEGADOR = process.env.REMOTION_BROWSER || (fs.existsSync(NUBE) ? NUBE : null);
export const NAV = NAVEGADOR ? { browserExecutable: NAVEGADOR } : {};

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
