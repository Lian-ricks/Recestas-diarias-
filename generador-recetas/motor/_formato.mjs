// Formato B: fotos de prueba o el MP4 de la composición "Formato" del episodio actual (src/ep.ts + src/actual.ts).
// Uso:  node motor/_formato.mjs fotos <carpeta> 1.5 3 7.2 …    |    node motor/_formato.mjs video <salida.mp4>
import path from "node:path";
import { renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import { empaquetar, NAV } from "./render.mjs";
const [modo, destino, ...seg] = process.argv.slice(2);
const serveUrl = await empaquetar();
const comp = await selectComposition({ serveUrl, id: "Formato", ...NAV });
if (modo === "fotos") {
  for (const s of seg) {
    const frame = Math.min(comp.durationInFrames - 1, Math.max(0, Math.round(Number(s) * 30)));
    await renderStill({ composition: comp, serveUrl, frame, output: path.join(destino, `f${String(frame).padStart(4, "0")}.jpg`), imageFormat: "jpeg", scale: 0.5, ...NAV });
  }
} else {
  let ult = -1;
  await renderMedia({ composition: comp, serveUrl, codec: "h264", crf: 18, outputLocation: destino, concurrency: null, ...NAV,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== ult) { ult = p; console.log(`${p * 10}%`); } } });
}
console.log("listo");
