// Vuelve a renderizar la imagen de un episodio ya hecho (mismas escenas) y conserva su audio ya masterizado.
import fs from "node:fs"; import path from "node:path"; import { execFileSync } from "node:child_process";
import { video } from "./render.mjs";
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
for (const id of process.argv.slice(2)) {
  for (const f of ["actual.ts", "ep.ts"]) { const p = path.join(RAIZ, "motor/src", f); fs.writeFileSync(p, fs.readFileSync(p, "utf8").replace(/episodios\/[^/]+\//g, `episodios/${id}/`)); }
  const dir = path.join(RAIZ, "proyectos", id), bruto = path.join(dir, "bruto2.mp4"), viejo = path.join(dir, "video.mp4"), nuevo = path.join(dir, "video_nuevo.mp4");
  console.log("render", id, new Date().toISOString());
  await video(bruto, null);
  execFileSync("npx", ["remotion", "ffmpeg", "-y", "-v", "error", "-i", bruto, "-i", viejo, "-map", "0:v", "-map", "1:a", "-c", "copy", "-shortest", nuevo], { cwd: RAIZ });
  fs.renameSync(nuevo, viejo); fs.rmSync(bruto);
  console.log("listo", id, new Date().toISOString());
}
