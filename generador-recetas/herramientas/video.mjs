// Hace un vídeo completo con el panel (que debe estar en marcha en http://localhost:4555) y escribe un JSON con el resultado.
//   node herramientas/video.mjs audio <archivo_audio>          → la voz dice el texto del audio tal cual
//   node herramientas/video.mjs idea "<categoría>" [variante]   → Claude propone una receta nueva (motor de retención)
//   EVITAR="título 1 | título 2" evita repetir recetas de días anteriores
// Salida (última línea): {"id","titulo","video","redes":{titulo,descripcion,hashtags},"duracion"}
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const API = "http://localhost:4555";
const PY = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");
const espera = (ms) => new Promise((r) => setTimeout(r, ms));
const api = async (ruta, cuerpo) => {
  const r = await fetch(API + ruta, cuerpo === undefined ? {} : { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(cuerpo) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `HTTP ${r.status} en ${ruta}`);
  return j;
};
const trabajo = async (id, que) => {
  for (;;) {
    await espera(5000);
    const t = await api(`/api/proyecto/${id}/trabajo`);
    if (t?.error) throw new Error(`${que}: ${t.error}`);
    if (t?.listo) return t;
    process.stderr.write(`\r${que}: ${t?.etapa ?? "…"} ${Math.round((t?.progreso ?? 0) * 100)}%   `);
  }
};

const [modo, arg, variante] = process.argv.slice(2);
let id;
if (modo === "audio") {
  const r = spawnSync(PY, [path.join(RAIZ, "herramientas", "transcribir.py"), arg], { encoding: "utf8" });
  const texto = r.stdout.trim();
  if (r.status !== 0 || !texto) throw new Error(`No se pudo transcribir ${arg}: ${r.stderr.slice(-500)}`);
  process.stderr.write(`Texto: ${texto}\n`);
  ({ id } = await api("/api/guion", { textoFijo: texto, duracion: 60 }));
} else if (modo === "idea") {
  // EVITAR: títulos ya hechos en días anteriores (separados por « | »), para no repetir
  const evitar = process.env.EVITAR ? `No repitas ninguna de estas recetas ya publicadas: ${process.env.EVITAR}` : "";
  const { ideas } = await api("/api/ideas", { cocina: arg, variante: variante || "cualquiera", rareza: "rara", duracion: 50, extra: evitar });
  if (!ideas?.length) throw new Error("Claude no devolvió ideas");
  process.stderr.write(`Idea: ${ideas[0].titulo}\n`);
  ({ id } = await api("/api/guion", { idea: ideas[0], duracion: 50, cocina: arg, variante }));
} else {
  console.error('Uso: node herramientas/video.mjs audio <archivo> | idea "<categoría>" [variante]');
  process.exit(1);
}
process.stderr.write(`Proyecto: ${id}\n`);
await api(`/api/proyecto/${id}/voz/kokoro`, {});
await trabajo(id, "Voz");
await api(`/api/proyecto/${id}/video`, {});
await trabajo(id, "Vídeo");
const estado = JSON.parse(fs.readFileSync(path.join(RAIZ, "proyectos", id, "estado.json"), "utf8"));
const guion = JSON.parse(fs.readFileSync(path.join(RAIZ, "proyectos", id, "guion.json"), "utf8"));
const video = path.join(RAIZ, "proyectos", id, "video.mp4");
const dur = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video], { encoding: "utf8" }).stdout.trim();
process.stderr.write("\n");
console.log(JSON.stringify({ id, titulo: guion.titulo, video, redes: guion.redes ?? estado.redes ?? null, duracion: Number(dur) || null }));
