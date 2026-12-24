// Servidor local del Panel «Recetas del mundo» (recetas raras de cualquier cocina, vistas desde arriba):
// sirve el panel y conecta Claude Code (claude -p), la voz (ElevenLabs subida o Kokoro), Whisper y Remotion.
// Uso: node servidor.mjs   ->  http://localhost:4555
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const RAIZ = path.dirname(fileURLToPath(import.meta.url));
const PUERTO = Number(process.env.PUERTO || 4555);
const PROY = path.join(RAIZ, "proyectos");
const MOTOR = path.join(RAIZ, "motor");
const EPIS = path.join(MOTOR, "src", "episodios");
const PUB = path.join(MOTOR, "public");
const DESCARGAS = process.env.DESCARGAS || path.join(os.homedir(), "Downloads");
const PY = process.env.PYTHON || (process.platform === "win32" ? "python" : "python3");
const DUR_MIN = 20, DUR_MAX = 60;
fs.mkdirSync(PROY, { recursive: true });

// ---------- utilidades ----------
const leer = (p, def) => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch { return def; } };
const escribir = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, JSON.stringify(o, null, 1)); };
const idValido = (id) => /^[a-z0-9-]{3,60}$/.test(id ?? "");
const BENEFICIOS = () => fs.readFileSync(path.join(RAIZ, "prompts", "beneficios.md"), "utf8");
const prompt = (nombre, vars) => fs.readFileSync(path.join(RAIZ, "prompts", `${nombre}.md`), "utf8").replace(/\{\{(\w+)\}\}/g, (_, k) => String(vars[k] ?? ""));
const limitaDur = (d) => Math.min(DUR_MAX, Math.max(DUR_MIN, Math.round(Number(d) || 30)));
const slug = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const nuevoId = (titulo) => `${slug(titulo).slice(0, 36) || "episodio"}-${Date.now().toString(36)}`;


/** Ejecuta un comando y devuelve {code, out, err}; onLinea recibe cada línea de stdout */
const procesos = {}; // id de proyecto -> Set de procesos hijos (para poder cancelar)
function matarProcesos(id) {
  for (const p of procesos[id] ?? []) {
    if (process.platform === "win32") spawn("taskkill", ["/pid", String(p.pid), "/T", "/F"], { stdio: "ignore" }).on("error", () => {});
    else p.kill("SIGTERM");
  }
}
function correr(cmd, args, { cwd = RAIZ, entrada, onLinea, env, id } = {}) {
  return new Promise((res) => {
    // en Windows, los comandos por nombre (claude, npx) son .cmd/.exe del PATH y necesitan la consola; las rutas absolutas no
    const shell = process.platform === "win32" && !path.isAbsolute(cmd);
    const q = (a) => (shell && /[\s()&|<>^,*"]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a);
    const p = spawn(cmd, shell ? args.map(q) : args, { cwd, shell, env: { ...process.env, ...env } });
    if (id) { (procesos[id] ??= new Set()).add(p); p.on("close", () => procesos[id]?.delete(p)); }
    let out = "", err = "", buf = "";
    p.stdout.on("data", (d) => {
      const s = d.toString(); out += s; buf += s;
      let i;
      while ((i = buf.indexOf("\n")) >= 0) { onLinea?.(buf.slice(0, i)); buf = buf.slice(i + 1); }
    });
    p.stderr.on("data", (d) => (err += d.toString()));
    p.on("error", (e) => res({ code: -1, out, err: String(e) }));
    p.on("close", (code) => { if (buf) onLinea?.(buf); res({ code, out, err }); });
    if (entrada !== undefined) { p.stdin.write(entrada); p.stdin.end(); }
  });
}

/** Encuentra Claude Code solo: CLAUDE_BIN, el PATH, el instalador nativo o el que trae la app de escritorio de Claude */
let CLAUDE_BIN = null;
async function buscarClaude() {
  if (CLAUDE_BIN) return CLAUDE_BIN;
  const exe = process.platform === "win32" ? "claude.exe" : "claude";
  const home = process.env.USERPROFILE || process.env.HOME || "";
  const candidatos = [];
  if (process.env.CLAUDE_BIN) candidatos.push(process.env.CLAUDE_BIN);
  candidatos.push("claude"); // del PATH
  candidatos.push(path.join(home, ".local", "bin", exe), path.join(home, ".claude", "local", exe));
  // copia que trae la app de escritorio (carpetas claude-code/<versión>/…/claude[.exe]); la más reciente primero
  const raices = process.platform === "win32"
    ? [process.env.LOCALAPPDATA, process.env.APPDATA].filter(Boolean).flatMap((b) => ["Claude-Data", "Claude", "AnthropicClaude"].map((n) => path.join(b, n)))
    : [path.join(home, "Library", "Application Support", "Claude"), path.join(home, ".config", "Claude")];
  const halladas = [];
  const explorar = (dir, prof) => {
    let items; try { items = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const it of items) {
      const p = path.join(dir, it.name);
      if (it.isFile() && it.name === exe && /claude-code/i.test(p)) { try { halladas.push({ p, t: fs.statSync(p).mtimeMs }); } catch {} }
      else if (it.isDirectory() && prof > 0 && !/^(node_modules|Cache|Code Cache|GPUCache|logs|vm_bundles)$/i.test(it.name)) explorar(p, prof - 1);
    }
  };
  for (const r of raices) explorar(r, 5);
  candidatos.push(...halladas.sort((a, b) => b.t - a.t).map((h) => h.p));
  for (const c of candidatos) {
    if (path.isAbsolute(c) && !fs.existsSync(c)) continue;
    const v = await correr(c, ["--version"]);
    if (v.code === 0) { CLAUDE_BIN = c; console.log(`  Claude Code: ${c} (${v.out.trim()})`); return c; }
  }
  return null;
}
async function claudeBin() {
  const c = await buscarClaude();
  if (!c) throw new Error("No encontré Claude Code en esta computadora. Abre la app de Claude (pestaña Code) o instala Claude Code y vuelve a intentarlo.");
  return c;
}

const BASE_CLAUDE = ["-p", "--setting-sources", "project", "--strict-mcp-config"];
if (process.env.CLAUDE_MODELO) BASE_CLAUDE.push("--model", process.env.CLAUDE_MODELO);

/** Claude sin herramientas: devuelve el JSON que responda (si viene roto, le pide una vez que lo corrija) */
async function claudeJSON(texto, reparado = false) {
  const r = await correr(await claudeBin(), [...BASE_CLAUDE, "--output-format", "json"], { entrada: texto });
  if (r.code !== 0) {
    let motivo = r.err; try { motivo = JSON.parse(r.out).result || motivo; } catch {}
    if (/not logged in|login/i.test(motivo)) throw new Error("Tu Claude no tiene sesión iniciada: pulsa «Conectar mi Claude» arriba.");
    throw new Error(`Claude Code no respondió (${r.code}). ${String(motivo).slice(0, 300)}`);
  }
  const res = JSON.parse(r.out).result ?? "";
  const m = res.match(/\{[\s\S]*\}/);
  // ideas: objetos planos con "titulo" aunque el arreglo venga mal cerrado
  const planos = /"escenas"/.test(res) ? [] : [...res.matchAll(/\{\s*"titulo"[^{}]*\}/g)].map((x) => { try { return JSON.parse(x[0]); } catch { return null; } }).filter(Boolean);
  try {
    if (!m) throw new Error("sin JSON");
    const o = JSON.parse(m[0]);
    if (o.ideas && o.ideas.length < planos.length) o.ideas = planos;
    return o;
  } catch {
    if (planos.length >= 4) return { ideas: planos };
    if (reparado) throw new Error("Claude devolvió un JSON inválido, prueba otra vez");
    return claudeJSON(`Este JSON está mal formado. Devuélvelo corregido, completo y válido, SOLO el JSON, sin cambiar el contenido:\n${res}`, true);
  }

}
const RAREZA = {
  curiosa: "clásicos: remedios caseros muy conocidos (de la abuela) pero con un toque o dato que sorprende",
  rara: "curiosos: remedios tradicionales de otros países o combinaciones poco vistas que hacen decir «¿eso se toma?», siempre reales",
  rarisima: "sorprendentes: los remedios tradicionales más inesperados que existan de verdad y que sean seguros de preparar en casa, nunca inventados ni peligrosos",
};

// ---------- trabajos (voz y video) ----------
const trabajos = {}; // id -> {etapa, progreso, log[], error, listo}
let ocupado = null; // solo un video a la vez (ep.ts es global): los demás esperan en la cola
const cola = [];
const sigue = (id) => { if (trabajos[id]?.cancelado) throw new Error("CANCELADO"); };
const log = (id, msg) => { const t = trabajos[id]; if (t) { t.log.push(msg); if (t.log.length > 200) t.log.shift(); } console.log(`[${id}] ${msg}`); };
const etapa = (id, e, p = 0) => Object.assign(trabajos[id], { etapa: e, progreso: p });
const enMarcha = (id) => { const t = trabajos[id]; return !!t && !t.listo && !t.error; };
const ffmpeg = (args, id) => correr("npx", ["remotion", "ffmpeg", ...args], { cwd: RAIZ, id });
const python = (args, opts = {}) => correr(PY, args, { ...opts, env: { PYTHONIOENCODING: "utf-8", PYTHONUTF8: "1", ...(opts.env || {}) } });
const textoEscena = (e) => e.lineas.map((l) => (l.tts || l.txt).replace(/[*^«»]/g, "")).join("\n");

async function hacerVoz(id, modo) {
  const t = (trabajos[id] = { etapa: "Preparando la voz", progreso: 0, log: [], error: null, listo: false, tipo: "voz" });
  try {
    const dir = path.join(PROY, id);
    const guion = leer(path.join(dir, "guion.json"));
    const salida = path.join(PUB, "ep", id, "voz");
    fs.rmSync(salida, { recursive: true, force: true });
    fs.mkdirSync(salida, { recursive: true });
    let fuente;
    if (modo === "kokoro") {
      const tmp = path.join(dir, "voz_kokoro");
      fs.rmSync(tmp, { recursive: true, force: true });
      const modelo = process.env.KOKORO_MODELO || path.join(RAIZ, "voz", "modelo");
      const n = guion.escenas.reduce((a, e) => a + e.lineas.length, 0);
      let hechas = 0;
      etapa(id, "Kokoro está leyendo el guion", 0);
      const r = await python([path.join(RAIZ, "voz", "narrar.py"), path.join(dir, "guion.json"), tmp, modelo], {
        id, onLinea: (l) => { if (/^s\d+\w*: /.test(l)) { hechas++; t.progreso = 0.6 * hechas / n; log(id, `Voz ${l}`); } },
      });
      if (r.code !== 0) throw new Error(`Kokoro falló: ${r.err.slice(-400)}`);
      fuente = tmp;
    } else {
      const carpeta = path.join(dir, "voz_elevenlabs");
      const f = fs.existsSync(carpeta) && fs.readdirSync(carpeta).find((a) => /^completo\.(mp3|wav|m4a|ogg)$/i.test(a));
      if (!f) throw new Error("Falta el audio: sube la narración completa de ElevenLabs.");
      etapa(id, "Leyendo tu audio", 0.05);
      fuente = path.join(carpeta, "_completo.wav");
      const r = await ffmpeg(["-y", "-v", "error", "-i", path.join(carpeta, f), "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", fuente], id);
      if (r.code !== 0) throw new Error(`No pude leer ${f}: ${r.err.slice(-200)}`);
    }
    sigue(id);
    etapa(id, "Whisper mide cada palabra", 0.65);
    const r = await python([path.join(RAIZ, "voz", "alinear.py"), path.join(dir, "guion.json"), fuente, salida, path.join(dir, "tiempos.json"), `ep/${id}/voz`], {
      id, onLinea: (l) => { if (l.trim()) log(id, l.trim()); if (/^s\d+\w*: /.test(l)) t.progreso = Math.min(0.98, t.progreso + 0.01); },
    });
    if (r.code !== 0) throw new Error(`No pude medir la voz: ${r.err.slice(-500)}`);
    if (trabajos[id] !== t) return;
    const tiempos = leer(path.join(dir, "tiempos.json"));
    const est = leer(path.join(dir, "estado.json"), {});
    escribir(path.join(dir, "estado.json"), { ...est, voz: modo, duracionReal: +(tiempos.total / 30).toFixed(1) });
    Object.assign(t, { etapa: `Voz lista · ${(tiempos.total / 30).toFixed(1)} s`, progreso: 1, listo: true, segundos: +(tiempos.total / 30).toFixed(1) });
  } catch (e) {
    if (t.cancelado) Object.assign(t, { error: "Cancelaste este trabajo.", etapa: "Cancelado" });
    else Object.assign(t, { error: String(e.message || e), etapa: "Error en la voz" });
  }
}

function apuntarEpisodio(id) {
  fs.writeFileSync(path.join(MOTOR, "src", "ep.ts"),
    `// LO ESCRIBE EL SERVIDOR: datos del episodio que se está renderizando.\nimport T from "./episodios/${id}/tiempos.json";\nimport G from "./episodios/${id}/guion.json";\n\nexport { G, T };\n`);
  fs.writeFileSync(path.join(MOTOR, "src", "actual.ts"), `// LO ESCRIBE EL SERVIDOR: escenas del episodio que se está renderizando.\nexport * from "./episodios/${id}/escenas";\n`);
}

async function claudeEscenas(id, extra) {
  const guion = leer(path.join(EPIS, id, "guion.json"));
  const tiempos = leer(path.join(EPIS, id, "tiempos.json"));
  const texto = prompt("escenas", { titulo: guion.titulo, id, total: (tiempos.total / 30).toFixed(1), ids: guion.escenas.filter((e, i, l) => !e.auto && !e.organo && i > 0 && i < l.length - 1).map((e) => e.id).join(", "), extra });
  const herramientas = "Read,Write,Edit,Glob,Grep,Bash(npx tsc:*),Bash(node motor/foto.mjs:*)";
  const r = await correr(await claudeBin(), [...BASE_CLAUDE, "--output-format", "stream-json", "--verbose", "--permission-mode", "acceptEdits", "--allowedTools", herramientas], {
    id,
    entrada: texto,
    onLinea: (l) => {
      try {
        const m = JSON.parse(l);
        for (const c of m.message?.content ?? []) {
          if (c.type === "tool_use") {
            const d = c.input?.file_path || c.input?.command || c.input?.pattern || "";
            log(id, `Claude · ${c.name} ${String(d).replace(RAIZ, "").slice(0, 90)}`);
            trabajos[id].progreso = Math.min(0.95, trabajos[id].progreso + 0.02);
          } else if (c.type === "text" && c.text?.trim()) log(id, `Claude: ${c.text.trim().slice(0, 160)}`);
        }
      } catch { /* línea no JSON */ }
    },
  });
  if (r.code !== 0) throw new Error(`Claude Code terminó con error: ${r.err.slice(-300)}`);
}

/** al terminar un video: el MP4 se copia a Descargas */
function copiarADescargas(id) {
  const guion = leer(path.join(PROY, id, "guion.json"), {});
  let nombre = `receta-${slug(guion.titulo).slice(0, 40) || id}.mp4`;
  try {
    fs.mkdirSync(DESCARGAS, { recursive: true });
    fs.copyFileSync(path.join(PROY, id, "video.mp4"), path.join(DESCARGAS, nombre));
  } catch { nombre = null; }
  return nombre;
}

const soloRender = new Set(); // proyectos cuyo escenas.tsx ya existe y no hay que redibujar
async function hacerVideo(id) {
  trabajos[id] = { etapa: "Preparando", progreso: 0, log: [], error: null, listo: false, tipo: "video" };
  if (ocupado && ocupado !== id) {
    Object.assign(trabajos[id], { etapa: "En cola: empieza cuando termine el otro video", enCola: true });
    if (!cola.includes(id)) cola.push(id);
    return;
  }
  ocupado = id;
  try {
    const dir = path.join(EPIS, id);
    fs.mkdirSync(dir, { recursive: true });
    fs.copyFileSync(path.join(PROY, id, "guion.json"), path.join(dir, "guion.json"));
    fs.copyFileSync(path.join(PROY, id, "tiempos.json"), path.join(dir, "tiempos.json"));
    apuntarEpisodio(id);
    if (!fs.existsSync(path.join(dir, "escenas.tsx")) || !soloRender.has(id)) {
      etapa(id, "Claude está cocinando las escenas", 0.02);
      await claudeEscenas(id, "");
    }
    for (let intento = 1; ; intento++) {
      sigue(id);
      etapa(id, "Revisando el código", 0.96);
      const tsc = await correr("npx", ["tsc", "-p", "motor/tsconfig.json"], { id });
      if (tsc.code === 0 && fs.existsSync(path.join(dir, "escenas.tsx"))) break;
      if (intento > 2) throw new Error(`El código tiene errores:\n${tsc.out.slice(0, 800)}`);
      log(id, "Hay errores de TypeScript: se los paso a Claude");
      etapa(id, `Claude corrige errores (intento ${intento})`, 0.9);
      await claudeEscenas(id, `\nIMPORTANTE: el archivo tiene estos errores de TypeScript, corrígelos:\n${tsc.out.slice(0, 3000)}`);
    }
    sigue(id);
    etapa(id, "Renderizando el video", 0);
    const { video, empaquetar, NAV } = await import("./motor/render.mjs");
    const { makeCancelSignal, renderStill, selectComposition } = await import("@remotion/renderer");
    const { cancelSignal, cancel } = makeCancelSignal();
    trabajos[id].cancelarRender = cancel;
    const serveUrl = await empaquetar();
    const bruto = path.join(PROY, id, "bruto.mp4");
    await video(bruto, (p) => { trabajos[id].progreso = p; }, serveUrl, cancelSignal);
    sigue(id);
    // portada para el recetario (el plato en el gancho)
    try {
      const comp = await selectComposition({ serveUrl, id: "Episodio", ...NAV });
      await renderStill({ composition: comp, serveUrl, frame: Math.min(comp.durationInFrames - 1, 20), output: path.join(PROY, id, "foto.jpg"), imageFormat: "jpeg", scale: 1 / 3, ...NAV });
    } catch (e) { log(id, `Sin portada: ${e.message}`); }
    etapa(id, "Dejando el volumen a −14 LUFS", 0.99);
    const final = path.join(PROY, id, "video.mp4");
    const wavB = path.join(PROY, id, "_bruto.wav"), wavM = path.join(PROY, id, "_master.wav");
    let ok = (await ffmpeg(["-y", "-v", "error", "-i", bruto, "-vn", "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", wavB], id)).code === 0;
    if (ok) { const m = await python([path.join(RAIZ, "herramientas", "master.py"), wavB, wavM], { id }); ok = m.code === 0; if (ok) log(id, m.out.trim()); }
    if (ok) ok = (await ffmpeg(["-y", "-v", "error", "-i", bruto, "-i", wavM, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", final], id)).code === 0;
    if (!ok) fs.copyFileSync(bruto, final);
    for (const f of [bruto, wavB, wavM]) fs.rmSync(f, { force: true });
    const est = leer(path.join(PROY, id, "estado.json"), {});
    escribir(path.join(PROY, id, "estado.json"), { ...est, video: "video.mp4", creado: new Date().toISOString() });
    const descarga = copiarADescargas(id);
    if (descarga) log(id, `Copiado a Descargas: ${descarga}`);
    Object.assign(trabajos[id], { etapa: "¡Video listo!", progreso: 1, listo: true, descarga: descarga ? path.join(DESCARGAS, descarga) : null });
  } catch (e) {
    if (trabajos[id].cancelado) Object.assign(trabajos[id], { error: "Cancelaste este video.", etapa: "Cancelado" });
    else Object.assign(trabajos[id], { error: String(e.message || e), etapa: "Error" });
  } finally {
    delete trabajos[id].cancelarRender;
    ocupado = null;
    const siguiente = cola.shift();
    if (siguiente) hacerVideo(siguiente);
  }
}

function cancelarTrabajo(id) {
  const t = trabajos[id];
  if (!t || t.listo || t.error) return false;
  t.cancelado = true;
  const i = cola.indexOf(id);
  if (i >= 0) { cola.splice(i, 1); Object.assign(t, { enCola: false, error: "Cancelaste este video.", etapa: "Cancelado" }); return true; }
  t.etapa = "Cancelando…";
  matarProcesos(id);
  t.cancelarRender?.();
  return true;
}

// ---------- HTTP ----------
const TIPOS = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".mp4": "video/mp4", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".woff2": "font/woff2", ".ttf": "font/ttf" };
const enviar = (res, code, obj) => { res.writeHead(code, { "content-type": "application/json; charset=utf-8" }); res.end(JSON.stringify(obj)); };
const cuerpo = (req, max = 60e6) => new Promise((ok, mal) => {
  const partes = []; let n = 0;
  req.on("data", (d) => { n += d.length; if (n > max) { mal(new Error("Archivo demasiado grande")); req.destroy(); } else partes.push(d); });
  req.on("end", () => ok(Buffer.concat(partes)));
});
const json = async (req) => JSON.parse((await cuerpo(req)).toString() || "{}");

function servirArchivo(req, res, p) {
  if (!fs.existsSync(p) || !fs.statSync(p).isFile()) { res.writeHead(404); return res.end("No existe"); }
  const tam = fs.statSync(p).size, tipo = TIPOS[path.extname(p).toLowerCase()] || "application/octet-stream";
  const rango = req.headers.range?.match(/bytes=(\d*)-(\d*)/);
  if (rango) {
    const a = Number(rango[1] || 0), b = rango[2] ? Number(rango[2]) : tam - 1;
    res.writeHead(206, { "content-type": tipo, "content-range": `bytes ${a}-${b}/${tam}`, "accept-ranges": "bytes", "content-length": b - a + 1 });
    return fs.createReadStream(p, { start: a, end: b }).pipe(res);
  }
  res.writeHead(200, { "content-type": tipo, "content-length": tam, "accept-ranges": "bytes", "cache-control": "no-cache" });
  fs.createReadStream(p).pipe(res);
}

/** completa el guion de Claude: ids de escenas y líneas */
function completarGuion(g, extra = {}) {
  Object.assign(g, extra);
  g.escenas.forEach((e, i) => {
    e.id = `s${String(i + 1).padStart(2, "0")}`;
    delete e.auto;
    e.lineas.forEach((l, k) => { l.id = `${e.id}${String.fromCharCode(97 + k)}`; });
  });
  return g;
}

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  const ruta = decodeURIComponent(url.pathname);
  try {
    if (req.method === "GET" && !ruta.startsWith("/api/") && !ruta.startsWith("/proyectos/")) {
      const p = path.normalize(path.join(RAIZ, "panel", ruta === "/" ? "index.html" : ruta));
      if (!p.startsWith(path.join(RAIZ, "panel"))) { res.writeHead(403); return res.end(); }
      return servirArchivo(req, res, p);
    }
    let m;
    if (req.method === "GET" && (m = ruta.match(/^\/proyectos\/([a-z0-9-]+)\/(video\.mp4|foto\.jpg)$/)) && idValido(m[1])) return servirArchivo(req, res, path.join(PROY, m[1], m[2]));

    if (req.method === "GET" && ruta === "/api/estado") {
      const bin = await buscarClaude();
      const c = bin ? await correr(bin, ["--version"]) : { code: 1 };
      let sesion = false;
      if (bin) { const a = await correr(bin, ["auth", "status"]); try { sesion = !!JSON.parse(a.out).loggedIn; } catch { sesion = a.code === 0; } }
      const kokoro = fs.existsSync(path.join(RAIZ, "voz", "modelo", "kokoro-v1.0.int8.onnx")) || !!process.env.KOKORO_MODELO;
      const w = await python(["-c", "import faster_whisper"]);
      return enviar(res, 200, { claude: c.code === 0 ? c.out.trim() : null, sesion, kokoro, whisper: w.code === 0, duracion: [DUR_MIN, DUR_MAX], descargas: DESCARGAS });
    }
    if (req.method === "POST" && ruta === "/api/conectar") {
      const bin = await buscarClaude();
      if (!bin) return enviar(res, 400, { error: "No encontré Claude Code en esta computadora." });
      const exe = path.isAbsolute(bin) ? `"${bin}"` : bin;
      if (process.platform === "win32") spawn(`start "Conectar Claude" ${exe} auth login`, { shell: true, detached: true, stdio: "ignore" }).unref();
      else if (process.platform === "darwin") spawn("osascript", ["-e", `tell application "Terminal" to do script "${exe.replace(/"/g, '\\"')} auth login"`, "-e", 'tell application "Terminal" to activate'], { detached: true, stdio: "ignore" }).unref();
      else spawn("x-terminal-emulator", ["-e", `${exe} auth login`], { detached: true, stdio: "ignore" }).on("error", () => {}).unref();
      return enviar(res, 200, { ok: true });
    }

    if (req.method === "GET" && ruta === "/api/trabajos") {
      const lista = Object.entries(trabajos).map(([id, t]) => {
        const est = leer(path.join(PROY, id, "estado.json"), {});
        return { id, titulo: est.titulo || id, tipo: t.tipo, etapa: t.etapa, progreso: t.progreso || 0, error: t.error, listo: t.listo, enCola: !!t.enCola, cancelado: !!t.cancelado, video: !!est.video };
      });
      return enviar(res, 200, lista);
    }
    if (req.method === "GET" && ruta === "/api/proyectos") {
      const lista = fs.readdirSync(PROY).filter(idValido).map((id) => ({ id, ...leer(path.join(PROY, id, "estado.json"), {}) })).sort((a, b) => (b.creadoGuion || "").localeCompare(a.creadoGuion || ""));
      return enviar(res, 200, lista);
    }
    if (req.method === "POST" && ruta === "/api/ideas") {
      const { cocina, variante, rareza, plato, duracion, extra } = await json(req);
      const hechas = fs.readdirSync(PROY).filter(idValido).map((id) => leer(path.join(PROY, id, "estado.json"), {}).titulo).filter(Boolean).slice(0, 40);
      const out = await claudeJSON(prompt("ideas", {
        cocina: String(cocina || "de cualquier parte del mundo").slice(0, 40), variante: String(variante || "cualquiera").slice(0, 50),
        rareza: RAREZA[rareza] || RAREZA.rara, plato: String(plato || "").slice(0, 120), duracion: limitaDur(duracion),
        extra: String(extra || "").slice(0, 3000), hechas: hechas.join(" · ") || "ninguna todavía",
      }));
      return enviar(res, 200, { ideas: (out.ideas || []).slice(0, 6) });
    }
    if (req.method === "POST" && ruta === "/api/guion") {
      const { idea, duracion, cocina, variante, textoFijo } = await json(req);
      const d = limitaDur(duracion);
      // con textoFijo (la narración de un vídeo de referencia) la voz dice ese texto tal cual; Claude solo lo reparte en escenas
      const guion = textoFijo
        ? await claudeJSON(prompt("guion_audio", { texto: String(textoFijo).slice(0, 4000), beneficios: BENEFICIOS() }))
        : await claudeJSON(prompt("guion", { idea: JSON.stringify(idea, null, 1), duracion: d, palabras: Math.round(d * 2.6), beneficios: BENEFICIOS() }));
      if (guion.descartar) return enviar(res, 422, { error: `Claude propone descartar este remedio: ${guion.descartar}${guion.propuesta ? ` · Propuesta: ${guion.propuesta}` : ""}`, descartar: guion.descartar, propuesta: guion.propuesta || "" });
      if (!Array.isArray(guion.escenas) || !guion.escenas.length) throw new Error("El guion llegó incompleto, prueba otra vez");
      completarGuion(guion, { cocina: String(cocina || idea?.cocina || "").slice(0, 40), variante: String(variante || "").slice(0, 50) });
      const id = nuevoId(guion.titulo);
      escribir(path.join(PROY, id, "guion.json"), guion);
      escribir(path.join(PROY, id, "estado.json"), { titulo: guion.titulo, plato: guion.plato, cocina: guion.cocina, duracion: d, idea: idea ?? null, textoFijo: textoFijo ?? null, redes: guion.redes ?? null, creadoGuion: new Date().toISOString() });
      return enviar(res, 200, { id, guion });
    }
    if ((m = ruta.match(/^\/api\/proyecto\/([a-z0-9-]+)(\/.*)?$/)) && idValido(m[1])) {
      const id = m[1], sub = m[2] || "";
      const dir = path.join(PROY, id);
      if (!fs.existsSync(dir)) return enviar(res, 404, { error: "No existe ese proyecto" });
      if (req.method === "GET" && sub === "") return enviar(res, 200, { id, guion: leer(path.join(dir, "guion.json")), estado: leer(path.join(dir, "estado.json"), {}), carpeta: path.join(dir, "voz_elevenlabs") });
      if (req.method === "PUT" && sub === "/guion") {
        const g = JSON.parse((await cuerpo(req)).toString());
        if (!Array.isArray(g.escenas)) return enviar(res, 400, { error: "Guion inválido" });
        escribir(path.join(dir, "guion.json"), g);
        fs.rmSync(path.join(dir, "tiempos.json"), { force: true });
        return enviar(res, 200, { ok: true });
      }
      if (req.method === "POST" && sub === "/etiquetas") {
        const guion = leer(path.join(dir, "guion.json"));
        const narracion = guion.escenas.map((e) => `[${e.id}]\n${textoEscena(e)}`).join("\n\n");
        const cache = leer(path.join(dir, "etiquetas.json"), {});
        if (cache.narracion === narracion && cache.texto) return enviar(res, 200, { texto: cache.texto });
        const out = await claudeJSON(prompt("etiquetas", { narracion }));
        const porId = Object.fromEntries((out.escenas || []).map((e) => [e.id, e.texto]));
        const texto = guion.escenas.map((e) => (porId[e.id] || textoEscena(e)).trim()).join("\n\n");
        escribir(path.join(dir, "etiquetas.json"), { narracion, texto });
        return enviar(res, 200, { texto });
      }
      if (req.method === "POST" && (m = sub.match(/^\/audio\/completo\.(mp3|wav|m4a|ogg)$/))) {
        const carpeta = path.join(dir, "voz_elevenlabs");
        fs.mkdirSync(carpeta, { recursive: true });
        for (const f of fs.readdirSync(carpeta)) fs.rmSync(path.join(carpeta, f));
        fs.writeFileSync(path.join(carpeta, `completo.${m[1]}`), await cuerpo(req));
        return enviar(res, 200, { ok: true });
      }
      if (req.method === "GET" && sub === "/audios") {
        const carpeta = path.join(dir, "voz_elevenlabs");
        return enviar(res, 200, { archivos: fs.existsSync(carpeta) ? fs.readdirSync(carpeta) : [], carpeta });
      }
      if (req.method === "POST" && (sub === "/voz/kokoro" || sub === "/voz/subida")) {
        if (enMarcha(id)) return enviar(res, 409, { error: trabajos[id].tipo === "video" ? "Este proyecto ya está haciendo su video: espera o cancélalo." : "La voz ya se está preparando, espera un momento." });
        hacerVoz(id, sub.endsWith("kokoro") ? "kokoro" : "subida");
        return enviar(res, 202, { ok: true });
      }
      if (req.method === "POST" && sub === "/video") {
        if (!fs.existsSync(path.join(dir, "tiempos.json"))) return enviar(res, 400, { error: "Primero genera o sube la voz" });
        if (enMarcha(id)) return enviar(res, 409, { error: trabajos[id].tipo === "video" ? "Este video ya se está creando" : "Espera a que termine la voz" });
        const { soloRender: solo } = await json(req).catch(() => ({}));
        if (solo) soloRender.add(id); else soloRender.delete(id);
        hacerVideo(id);
        return enviar(res, 202, { ok: true, enCola: !!trabajos[id]?.enCola });
      }
      if (req.method === "POST" && sub === "/cancelar") {
        if (!cancelarTrabajo(id)) return enviar(res, 400, { error: "Este proyecto no tiene nada en marcha" });
        return enviar(res, 200, { ok: true });
      }
      if (req.method === "POST" && sub === "/abrir-carpeta") {
        const p = DESCARGAS;
        if (process.platform === "win32") spawn("explorer", [p], { detached: true, stdio: "ignore" }).unref();
        else spawn(process.platform === "darwin" ? "open" : "xdg-open", [p], { detached: true, stdio: "ignore" }).unref();
        return enviar(res, 200, { ok: true });
      }
      if (req.method === "GET" && sub === "/trabajo") return enviar(res, 200, trabajos[id] ?? null);
    }
    enviar(res, 404, { error: "Ruta desconocida" });
  } catch (e) {
    enviar(res, 500, { error: String(e.message || e) });
  }
});

servidor.listen(PUERTO, "127.0.0.1", () => console.log(`\n  Panel «Remedios naturales» listo en  http://localhost:${PUERTO}\n`));
