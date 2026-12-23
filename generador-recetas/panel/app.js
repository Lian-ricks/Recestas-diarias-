// Panel «Recetas del mundo» (sin dependencias). Habla con servidor.mjs.
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const estado = { paso: 1, max: 1, cocina: null, variante: null, rareza: "rara", duracion: 30, ideas: [], id: null, guion: null, sondeo: null };
const TIPOS = { gancho: "Gancho", dato: "Dato curioso", ingredientes: "Ingredientes", paso: "Paso", cierre: "Pregunta final" };
const STK = ["limon", "limonMitad", "ajo", "mantequilla", "queso", "tomate", "huevo", "aguacate", "fresa", "albahaca", "pimienta", "chocolate", "pasta", "champinon",
  "guindilla", "nori", "tofu", "gamba", "salmon", "mango", "pina", "coco", "kimchi", "maiz", "jengibre", "soja", "tortilla", "matcha", "fideos", "cilantro"];
const ALIAS_STK = { lima: "limon", naranja: "limon", dienteAjo: "ajo", nata: "huevo", cebolleta: "cilantro", curry: "kimchi" };
const stk = (tipo) => { const t = ALIAS_STK[tipo] || tipo; return STK.includes(t) ? `img/stk-${t}.png` : null; };
const PLATOS_STK = ["ensalada", "tortitas", "ramen", "sushi", "gyozas", "tacos", "curry", "brochetas", "arroz", "sopa", "tarta", "huevos"];
const platoStk = (p) => (PLATOS_STK.includes(p) ? `stk-plato-${p}` : p === "bowl" ? "stk-plato-arroz" : "stk-plato");

const api = async (ruta, opciones = {}) => {
  const r = await fetch(ruta, { headers: { "content-type": "application/json" }, ...opciones });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || `Error ${r.status}`);
  return d;
};
const aviso = (msg, bien = false) => { const a = $("#aviso"); a.textContent = msg; a.classList.remove("oculto"); a.classList.toggle("bien", bien); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.add("oculto"), 7000); };
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const cursiva = (s) => esc(s).replace(/\*([^*]+)\*/g, "<i>$1</i>");

// ---------- sonidos cortitos (solo al tocar algo) ----------
let ctx;
function blip(tipo = "pop") {
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
    const n = { pop: [520, 1100, 0.09], ding: [1320, 1320, 0.3], toc: [220, 140, 0.08] }[tipo] || [520, 1100, 0.09];
    o.type = "sine"; o.frequency.setValueAtTime(n[0], t); o.frequency.exponentialRampToValueAtTime(n[1], t + n[2]);
    g.gain.setValueAtTime(0.1, t); g.gain.exponentialRampToValueAtTime(0.001, t + n[2]);
    o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + n[2] + 0.02);
  } catch { /* sin audio */ }
}

// ---------- confeti verde lima (2,6 s por pieza) ----------
const PIEZAS = []; let confetiVivo = false;
function confeti(x = innerWidth / 2, y = innerHeight / 3, n = 80) {
  const c = $("#confeti"), g = c.getContext("2d");
  if (c.width !== innerWidth || c.height !== innerHeight) { c.width = innerWidth; c.height = innerHeight; }
  const cols = ["#C8EE3A", "#A2C92A", "#FFFFFF", "#F6D43B", "#1E1E21"], t0 = performance.now();
  for (let i = 0; i < n; i++) { const a = Math.random() * Math.PI * 2, v = 5 + Math.random() * 9; PIEZAS.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: Math.random() * 6, w: 7 + Math.random() * 7, h: 10 + Math.random() * 9, c: cols[i % cols.length], vr: (Math.random() - 0.5) * 0.4, t0 }); }
  if (confetiVivo) return;
  confetiVivo = true; let antes = performance.now();
  (function paso(ahora) {
    const dt = Math.min(3, ((ahora ?? performance.now()) - antes) / 16.7); antes = ahora ?? performance.now();
    g.clearRect(0, 0, c.width, c.height);
    for (let i = PIEZAS.length - 1; i >= 0; i--) {
      const p = PIEZAS[i];
      if (antes - p.t0 > 2600 || p.y > c.height + 40) { PIEZAS.splice(i, 1); continue; }
      p.vy += 0.33 * dt; p.vx *= 0.99; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore();
    }
    if (PIEZAS.length) requestAnimationFrame(paso); else { g.clearRect(0, 0, c.width, c.height); confetiVivo = false; }
  })();
}

// ---------- mármol con vetas (fijas) ----------
(function vetas() {
  let s = 11; const R = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const W = 1600, H = 1000; let html = "";
  for (let i = 0; i < 12; i++) {
    let x = -200 + R() * W, y = -200 + R() * H, d = `M${x | 0} ${y | 0}`;
    for (let j = 0; j < 6; j++) { const nx = x + 120 + R() * 240, ny = y + (R() - 0.35) * 220; d += ` Q${((x + nx) / 2 + (R() - 0.5) * 100) | 0} ${((y + ny) / 2 + (R() - 0.5) * 140) | 0} ${nx | 0} ${ny | 0}`; x = nx; y = ny; }
    html += `<path d="${d}" stroke="${i % 3 ? "#E0E2E7" : "#D2D4DA"}" stroke-width="${i % 3 ? 2 : 3.5}"/>`;
  }
  $("#vetas").setAttribute("viewBox", `0 0 ${W} ${H}`); $("#vetas").innerHTML = html;
})();

// ---------- ingredientes que flotan, se arrastran y hablan ----------
const FRASES = ["¡Al punto!", "¿eso se come?", "¡Qué rico!", "solo necesitas esto", "y listo", "un chorrito", "¿la probarías?", "itadakimasu", "¡Ñam!", "¡qué raro!", "¡buen provecho!", "mucho sésamo"];
const PEGAS = [
  { src: "stk-guindilla", x: 3, y: 20, w: 120, rot: -20 }, { src: "stk-plato-sushi", x: 6, y: 44, w: 130, rot: 6 }, { src: "stk-limon", x: 2, y: 70, w: 100, rot: -8 },
  { src: "stk-gamba", x: 4, y: 88, w: 100, rot: 10 }, { src: "stk-plato-gyozas", x: 88, y: 18, w: 130, rot: 6 }, { src: "stk-tomate", x: 92, y: 40, w: 90, rot: -4 },
  { src: "stk-plato-tacos", x: 90, y: 62, w: 130, rot: 0 }, { src: "stk-pimienta", x: 86, y: 84, w: 150, rot: -40 }, { src: "stk-mango", x: 8, y: 32, w: 80, rot: 12 },
  { src: "stk-nori", x: 94, y: 74, w: 90, rot: 18 },
];
function pintarPegatinas() {
  const caja = $("#pegatinas");
  caja.innerHTML = PEGAS.map((p, i) => `<div class="pega" data-i="${i}"><img src="img/${p.src}.png" alt="" draggable="false" style="--dur:${5 + (i % 4)}s;--delay:-${i * 0.7}s;--rot:${p.rot}deg"><span class="dice"></span></div>`).join("");
  colocarPegatinas();
  caja.querySelectorAll(".pega").forEach((el) => {
    let ini = null, mov = false;
    el.addEventListener("pointerdown", (e) => { ini = { x: e.clientX, y: e.clientY, l: el.offsetLeft, t: el.offsetTop }; mov = false; el.setPointerCapture(e.pointerId); });
    el.addEventListener("pointermove", (e) => {
      if (!ini) return;
      const dx = e.clientX - ini.x, dy = e.clientY - ini.y;
      if (!mov && Math.hypot(dx, dy) > 5) { mov = true; el.classList.add("arrastra"); }
      if (mov) { el.style.left = `${ini.l + dx}px`; el.style.top = `${ini.t + dy}px`; el.dataset.movida = "1"; }
    });
    el.addEventListener("pointerup", () => { if (!ini) return; el.classList.remove("arrastra"); if (!mov) hablar(el); else blip("toc"); ini = null; });
  });
}
function colocarPegatinas() {
  const margen = (innerWidth - 1080) / 2;
  $$(".pega").forEach((el) => {
    if (el.dataset.movida) return;
    const p = PEGAS[+el.dataset.i], izq = p.x < 50, w = Math.min(p.w, margen - 20);
    el.style.display = w < 60 ? "none" : ""; el.style.width = `${w}px`;
    const centro = izq ? margen / 2 : innerWidth - margen / 2;
    el.style.left = `${centro - w / 2 + (p.x % 7) * 2 - 6}px`;
    el.style.top = `${Math.max(80, (p.y / 100) * innerHeight)}px`;
  });
}
addEventListener("resize", colocarPegatinas);
function hablar(el) {
  const d = el.querySelector(".dice");
  d.textContent = FRASES[Math.floor(Math.random() * FRASES.length)];
  el.classList.remove("toca"); void el.offsetWidth; el.classList.add("toca");
  d.classList.add("ver"); blip("pop");
  clearTimeout(el.t); el.t = setTimeout(() => d.classList.remove("ver"), 1600);
}
addEventListener("pointermove", (e) => {
  const fx = e.clientX / innerWidth - 0.5, fy = e.clientY / innerHeight - 0.5;
  $$(".pega:not(.arrastra)").forEach((el, i) => { const d = 0.5 + (i % 3) * 0.3; el.style.transform = `translate(${fx * -26 * d}px, ${fy * -18 * d}px)`; });
});

// ---------- mascota ----------
const MASCOTA = { 1: ["stk-sarten", "¿de dónde hoy?"], 2: ["stk-plato-ramen", "¿cuál te atreves?"], 3: ["stk-rallador", "un toque más…"], 4: ["stk-olla", "¡al fuego!"] };
function mascota(src, dice) {
  const img = $("#mascotaImg"), b = $("#mascotaDice");
  if (!img.src.endsWith(`${src}.png`)) { img.src = `img/${src}.png`; img.classList.remove("cambia"); void img.offsetWidth; img.classList.add("cambia"); }
  b.textContent = dice; b.style.animation = "none"; void b.offsetWidth; b.style.animation = "";
}
$("#mascotaImg").addEventListener("click", () => { mascota($("#mascotaImg").src.split("/").pop().replace(".png", ""), FRASES[Math.floor(Math.random() * FRASES.length)]); blip("pop"); });

// ---------- pasos ----------
const pasoDisponible = (n) => n <= estado.max && (n !== 2 || estado.ideas.length > 0) && (n < 3 || !!estado.guion);
function ir(p) {
  estado.paso = p; estado.max = Math.max(estado.max, p); document.body.dataset.paso = p;
  for (let i = 1; i <= 4; i++) $(`#p${i}`).classList.toggle("oculto", i !== p);
  $$("#pasos li").forEach((li) => {
    const n = +li.dataset.p, puede = n !== p && pasoDisponible(n);
    li.classList.toggle("activo", n === p); li.classList.toggle("hecho", n < p); li.classList.toggle("puede", puede);
    li.tabIndex = puede ? 0 : -1; li.setAttribute("role", "button");
  });
  mascota(...MASCOTA[p]);
  const titulos = {
    1: [`¿En serio <em>eso se come</em>?`, "Eliges la cocina y la variante. Claude busca recetas raras que existen de verdad, las cocina en vídeo y tú solo pones la voz."],
    2: [`6 recetas <em>para elegir</em>`, "Todas reales, con pocos ingredientes y que se ven bien desde arriba."],
    3: [`Revisa y <em>ponle voz</em>`, "Corrige lo que quieras y sube el audio de ElevenLabs. Whisper mide cada palabra."],
    4: [`Tu vídeo <em>se está cocinando</em>`, "Claude dibuja cada escena y Remotion lo renderiza. Al terminar, el MP4 queda en Descargas."],
  }[p];
  $("#heroeTitulo").innerHTML = titulos[0]; $("#heroeBajada").textContent = titulos[1];
  $("#proyBarra").classList.toggle("oculto", !estado.id || p < 3);
  if (estado.guion) $("#proyTitulo").textContent = estado.guion.titulo;
  scrollTo({ top: 0, behavior: "smooth" });
}
const irPaso = (li) => {
  if (!li?.classList.contains("puede")) return;
  const n = +li.dataset.p, t = trabajosSrv.find((x) => x.id === estado.id);
  if (n === 4 && t?.tipo === "video" && !t.listo) return verProceso();
  ir(n);
};
$("#pasos").addEventListener("click", (e) => irPaso(e.target.closest("li")));
$("#pasos").addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); irPaso(e.target.closest("li")); } });
$$("[data-ir]").forEach((b) => b.addEventListener("click", () => ir(+b.dataset.ir)));
$("#aInicio").onclick = (e) => { e.preventDefault(); ir(1); };

// ---------- estado del sistema ----------
async function revisarEstado() {
  try {
    const e = await api("/api/estado");
    const claude = !e.claude ? '<span class="chip no">Claude Code no encontrado</span>' : e.sesion ? '<span class="chip ok">Claude conectado</span>' : '<button type="button" class="chip no" id="conectar">Conectar mi Claude →</button>';
    $("#chips").innerHTML = `${claude}<span class="chip ${e.whisper ? "ok" : "no"}">${e.whisper ? "Whisper listo" : "Falta Whisper"}</span>`;
    if (!e.claude) aviso("No encuentro Claude Code. Abre la app de Claude (pestaña Code).");
    else if (!e.sesion) { $("#conectar").onclick = conectar; aviso("Falta conectar tu Claude: pulsa «Conectar mi Claude» arriba."); }
    return e;
  } catch { $("#chips").innerHTML = '<span class="chip no">Servidor apagado</span>'; }
}
async function conectar() {
  await api("/api/conectar", { method: "POST" }).catch((e) => aviso(e.message));
  aviso("Se abrió una ventana: entra con tu cuenta de Claude. El panel se conecta solo al terminar.");
  clearInterval(conectar.t);
  conectar.t = setInterval(async () => { const e = await revisarEstado(); if (e?.sesion) { clearInterval(conectar.t); aviso("¡Claude conectado!", true); } }, 4000);
}

// ---------- 1 · cocina, variante y rareza ----------
const COCINAS = [
  { k: "Japonesa", s: "stk-plato-sushi", g: "和食", v: ["Ramen y fideos", "Arroz y onigiri", "Callejera (takoyaki, okonomiyaki)", "Desayuno japonés", "Dulces japoneses", "De konbini (tienda 24 h)"] },
  { k: "Coreana", s: "stk-kimchi", g: "한식", v: ["Callejera", "Con kimchi", "Ramyeon y fideos", "Dulces coreanos", "Virales coreanas"] },
  { k: "China", s: "stk-plato-gyozas", g: "中餐", v: ["Dumplings y bao", "Al wok", "Callejera", "De Sichuan (picante)", "Dulces chinos"] },
  { k: "Sudeste asiático", s: "stk-mango", g: "อาหาร", v: ["Tailandesa", "Vietnamita", "Filipina", "Indonesia", "Malaya"] },
  { k: "India", s: "stk-plato-curry", g: "खाना", v: ["Currys", "Panes (naan, paratha)", "Callejera (chaat)", "Dulces indios", "Del sur de India"] },
  { k: "Mexicana", s: "stk-plato-tacos", g: "antojo", v: ["Antojitos", "Tacos raros", "Salsas", "Dulces mexicanos", "Bebidas"] },
  { k: "Latinoamericana", s: "stk-maiz", g: "sabor", v: ["Peruana", "Colombiana", "Venezolana", "Argentina", "Caribeña", "Brasileña"] },
  { k: "Italiana", s: "stk-plato", g: "mangia", v: ["Pastas raras", "De la nonna", "Del sur de Italia", "Dulces italianos"] },
  { k: "Europea", s: "stk-queso", g: "bon appétit", v: ["Francesa", "Española", "Griega", "Nórdica", "Europa del Este", "Británica"] },
  { k: "Medio Oriente", s: "stk-plato-brochetas", g: "سفرة", v: ["Libanesa", "Turca", "Persa", "Marroquí", "Israelí"] },
  { k: "Africana", s: "stk-coco", g: "chakula", v: ["Etíope", "Nigeriana", "Senegalesa", "Sudafricana", "Del norte de África"] },
  { k: "Callejera del mundo", s: "stk-guindilla", g: "street", v: ["Asia", "Latinoamérica", "Europa", "Mercados nocturnos"] },
  { k: "Postres del mundo", s: "stk-plato-tarta", g: "dulce", v: ["Sin horno", "Con fruta", "Helados raros", "Dulce y salado"] },
  { k: "Virales de internet", s: "stk-tortilla", g: "viral", v: ["Combinaciones raras", "Trucos de cocina", "Con 3 ingredientes"] },
  { k: "Sorpréndeme", s: "stk-planta", g: "?", v: [] },
];
function pintarCocinas() {
  $("#cocinas").innerHTML = COCINAS.map((c, i) => `<button type="button" class="cat ${estado.cocina === c.k ? "elegida" : ""}" data-k="${esc(c.k)}" style="animation-delay:${i * 35}ms"><span class="glifo">${esc(c.g)}</span><img src="img/${c.s}.png" alt=""><b>${esc(c.k)}</b><small>${c.v.length ? `${c.v.length} variantes` : "cualquier cocina"}</small></button>`).join("");
  const c = COCINAS.find((x) => x.k === estado.cocina);
  $("#variantesCaja").classList.toggle("oculto", !c || !c.v.length);
  if (c && c.v.length) {
    $("#variantesTit").textContent = `Variante · ${c.k}`;
    $("#variantes").innerHTML = ["Cualquiera", ...c.v].map((v) => `<button type="button" class="var ${(estado.variante || "Cualquiera") === v ? "elegida" : ""}" data-v="${esc(v)}">${esc(v)}</button>`).join("");
  }
}
$("#cocinas").addEventListener("click", (e) => {
  const b = e.target.closest(".cat"); if (!b) return;
  if (estado.cocina !== b.dataset.k) estado.variante = null;
  estado.cocina = b.dataset.k; pintarCocinas(); blip("pop");
  const c = COCINAS.find((x) => x.k === estado.cocina);
  mascota(c.s, estado.cocina === "Sorpréndeme" ? "¡déjamelo a mí!" : c.g);
  if (c.v.length) setTimeout(() => $("#variantesCaja").scrollIntoView({ behavior: "smooth", block: "nearest" }), 120);
});
$("#variantes").addEventListener("click", (e) => {
  const b = e.target.closest(".var"); if (!b) return;
  estado.variante = b.dataset.v === "Cualquiera" ? null : b.dataset.v; pintarCocinas(); blip("toc");
});
$("#rarezas").addEventListener("click", (e) => {
  const b = e.target.closest(".rareza"); if (!b) return;
  estado.rareza = b.dataset.r; $$(".rareza").forEach((x) => x.classList.toggle("elegida", x === b)); blip("pop");
  mascota("stk-guindilla", { curiosa: "suave…", rara: "¿eso se come?", rarisima: "¡no puede ser!" }[estado.rareza]);
});
const DMIN = 20, DMAX = 60, RD = 96, CIRC = 2 * Math.PI * RD;
$("#dialArco").style.strokeDasharray = CIRC;
$("#marcas").innerHTML = Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * Math.PI; return `<line x1="${120 + 108 * Math.cos(a)}" y1="${120 + 108 * Math.sin(a)}" x2="${120 + 116 * Math.cos(a)}" y2="${120 + 116 * Math.sin(a)}" />`; }).join("");
function pintarDial() {
  const f = (estado.duracion - DMIN) / (DMAX - DMIN), a = f * 2 * Math.PI - Math.PI / 2;
  $("#dialArco").style.strokeDashoffset = CIRC * (1 - Math.max(0.01, f));
  $("#dialPerilla").setAttribute("cx", 120 + RD * Math.cos(a)); $("#dialPerilla").setAttribute("cy", 120 + RD * Math.sin(a));
  $("#dialSeg").textContent = estado.duracion;
  $("#dialMin").textContent = `${Math.floor(estado.duracion / 60)}:${String(estado.duracion % 60).padStart(2, "0")} min`;
  $("#dial").setAttribute("aria-valuenow", estado.duracion);
  // reparto: gancho + dato ~4 s, ingredientes ~2 s, cierre ~2,5 s; el resto, pasos
  const gan = 4, ing = 2, cie = 2.5, pas = Math.max(6, estado.duracion - gan - ing - cie), n = Math.max(4, Math.min(7, Math.round(pas / 2.6)));
  $("#reparto").innerHTML = `<div class="barra-rep"><span style="flex:${gan};background:#F3E3C7">gancho + dato</span><span style="flex:${ing};background:var(--lima-c)">ingred.</span><span style="flex:${pas};background:#fff">${n} pasos · ${Math.round(pas)} s</span><span style="flex:${cie};background:var(--lima)">¿la probarías?</span></div><p>Con ${estado.duracion} s salen unos ${n} pasos de ~${(pas / n).toFixed(1)} s cada uno.</p>`;
}
function desdePuntero(ev) {
  const r = $("#dial").getBoundingClientRect();
  let a = Math.atan2(ev.clientY - (r.top + r.height / 2), ev.clientX - (r.left + r.width / 2)) + Math.PI / 2;
  if (a < 0) a += 2 * Math.PI;
  let f = a / (2 * Math.PI);
  const prev = (estado.duracion - DMIN) / (DMAX - DMIN);
  if (prev > 0.85 && f < 0.15) f = 1; if (prev < 0.15 && f > 0.85) f = 0;
  const nuevo = Math.round(DMIN + f * (DMAX - DMIN));
  if (nuevo !== estado.duracion) { estado.duracion = nuevo; blip("toc"); pintarDial(); }
}
let arrastrando = false;
$("#dial").addEventListener("pointerdown", (e) => { arrastrando = true; $("#dial").setPointerCapture(e.pointerId); desdePuntero(e); });
$("#dial").addEventListener("pointermove", (e) => arrastrando && desdePuntero(e));
$("#dial").addEventListener("pointerup", () => (arrastrando = false));
$("#dial").addEventListener("keydown", (e) => { const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); estado.duracion = Math.min(DMAX, Math.max(DMIN, estado.duracion + d)); pintarDial(); } });

// ---------- 2 · recetas ----------
const cargando = (txt, img = "stk-olla") => { $("#cargando").classList.toggle("oculto", !txt); if (txt) { $("#cargandoTxt").textContent = txt; $("#cargandoImg").src = `img/${img}.png`; } };
async function pedirIdeas() {
  const plato = $("#plato").value.trim();
  if (!estado.cocina && !plato) return aviso("Elige una cocina o escribe un plato.");
  const cocina = !estado.cocina || estado.cocina === "Sorpréndeme" ? "de cualquier parte del mundo (elige tú, varía de país en cada idea)" : estado.cocina;
  cargando(`Claude busca recetas ${estado.rareza === "curiosa" ? "curiosas" : estado.rareza === "rarisima" ? "rarísimas" : "raras"}…`, "stk-plato-ramen");
  try {
    const { ideas } = await api("/api/ideas", { method: "POST", body: JSON.stringify({ cocina, variante: estado.variante || "cualquiera", rareza: estado.rareza, plato: plato ? `Plato pedido: ${plato} (todas las ideas son ese plato o versiones reales de él).` : "", duracion: estado.duracion, extra: $("#extra").value }) });
    estado.ideas = ideas; pintarIdeas(); ir(2);
  } catch (e) { aviso(e.message); } finally { cargando(null); }
}
$("#pedirIdeas").onclick = pedirIdeas;
$("#otrasIdeas").onclick = pedirIdeas;
function pintarIdeas() {
  $("#ideas").innerHTML = estado.ideas.map((i, k) => `
    <button type="button" class="idea" data-k="${k}" style="animation-delay:${k * 70}ms">
      <img class="platito" src="img/${platoStk(i.plato)}.png" alt="">
      <span class="num">${esc(i.origen || `RECETA ${k + 1}`)}</span>
      <strong>${esc(i.titulo)}</strong>
      <span class="raro" title="Rareza ${+i.rareza || 3} de 5">rareza ${"●".repeat(Math.max(1, Math.min(5, +i.rareza || 3)))}${"○".repeat(5 - Math.max(1, Math.min(5, +i.rareza || 3)))}</span>
      <p>${esc(i.gancho)}</p>
      ${i.dato ? `<div class="dato">«${esc(i.dato)}»</div>` : ""}
      <div class="ings">${(i.ingredientes || []).map((g) => { const s = stk(g.tipo); return `<span class="ing ${s ? "" : "sin-img"}">${s ? `<img src="${s}" alt="">` : ""}${esc(g.nombre)}</span>`; }).join("")}</div>
      <ol class="pasos-idea">${(i.pasos || []).map((p) => `<li>${esc(p)}</li>`).join("")}</ol>
      ${i.magia ? `<div class="magia"><b>el wow:</b> ${esc(i.magia)}</div>` : ""}
      ${i.nota ? `<div class="nota-idea">${esc(i.nota)}</div>` : ""}
      <span class="elegir">Cocinar esta →</span>
    </button>`).join("");
}
$("#ideas").addEventListener("pointermove", (e) => {
  const c = e.target.closest(".idea"); if (!c) return;
  const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
  c.style.transform = `rotateY(${x * 8}deg) rotateX(${-y * 8}deg) translateY(-4px)`;
});
$("#ideas").addEventListener("pointerout", (e) => { const c = e.target.closest(".idea"); if (c && !c.contains(e.relatedTarget)) c.style.transform = ""; });
$("#ideas").addEventListener("click", async (e) => {
  const c = e.target.closest(".idea"); if (!c) return;
  blip("pop"); cargando("Claude escribe tu guion…", "stk-rallador");
  try {
    const { id, guion } = await api("/api/guion", { method: "POST", body: JSON.stringify({ idea: estado.ideas[+c.dataset.k], duracion: estado.duracion, cocina: estado.cocina && estado.cocina !== "Sorpréndeme" ? estado.cocina : estado.ideas[+c.dataset.k].cocina, variante: estado.variante }) });
    abrirGuion(id, guion);
  } catch (err) { aviso(err.message); } finally { cargando(null); }
});

// ---------- 3 · guion + voz ----------
function abrirGuion(id, guion, est = {}) {
  estado.id = id; estado.guion = guion;
  $("#tituloGuion").innerHTML = `<em>${esc(guion.titulo)}</em>`;
  $("#resumen").innerHTML = [guion.origen, guion.cocina].filter(Boolean).map((x) => `<span class="tag lima">${esc(x)}</span>`).join("") +
    (guion.ingredientes || []).map((g) => `<span class="tag">${esc(g.nombre)}</span>`).join("") +
    `<span class="tag">plato: ${esc(guion.plato || "?")}</span>`;
  $("#guion").innerHTML = guion.escenas.map((e, i) => `
    <article class="escena" style="animation-delay:${i * 40}ms">
      <div class="id">${e.id.toUpperCase()}</div>
      <div>
        <h3>${esc(e.titulo)}</h3>
        ${e.accion || e.imagen ? `<p class="img">${esc(e.accion || e.imagen)}</p>` : ""}
        ${e.lineas.map((l, k) => `<div class="linea">
          <span class="quien-l t-${esc(l.tipo || "paso")}">${esc(TIPOS[l.tipo] || "Paso")}</span>
          <span class="txt" contenteditable="true" spellcheck="false" data-e="${i}" data-l="${k}">${esc(l.txt)}</span>
        </div>`).join("")}
      </div>
    </article>`).join("");
  $("#eleven").classList.add("oculto"); $("#trabajoVoz").classList.add("oculto");
  $("#crearVideo").classList.toggle("oculto", !est.voz);
  $$(".decide").forEach((d) => d.classList.remove("elegido"));
  ir(3);
}
$("#guion").addEventListener("blur", async (e) => {
  const t = e.target; if (!t.classList?.contains("txt")) return;
  const l = estado.guion.escenas[+t.dataset.e].lineas[+t.dataset.l];
  const nuevo = t.textContent.trim();
  if (nuevo === l.txt) return;
  l.txt = nuevo; delete l.tts;
  try { await api(`/api/proyecto/${estado.id}/guion`, { method: "PUT", body: JSON.stringify(estado.guion) }); $("#crearVideo").classList.add("oculto"); aviso("Guardado. Si ya tenías voz, vuelve a subirla.", true); }
  catch (err) { aviso(err.message); }
}, true);
const marcar = (s) => { $$(".decide").forEach((d) => d.classList.remove("elegido")); $(s).classList.add("elegido"); };
$("#vozKokoro").onclick = async () => {
  marcar("#vozKokoro"); $("#eleven").classList.add("oculto");
  const ok = await api(`/api/proyecto/${estado.id}/voz/kokoro`, { method: "POST" }).then(() => true).catch((e) => (aviso(e.message), false));
  if (ok) seguir("#trabajoVoz", vozLista);
};
$("#vozEleven").onclick = async () => {
  marcar("#vozEleven");
  const { archivos } = await api(`/api/proyecto/${estado.id}/audios`);
  const hay = archivos.some((a) => /^completo\./i.test(a));
  $("#subirCompleto").classList.toggle("ok", hay);
  $("#subirCompleto span").textContent = hay ? "Audio subido ✓ (cambiar)" : "Subir audio";
  $("#eleven").classList.remove("oculto");
};
$("#copiarTodo").onclick = async () => {
  const b = $("#copiarTodo"); b.disabled = true; b.textContent = "Claude pone las emociones…";
  try {
    const { texto } = await api(`/api/proyecto/${estado.id}/etiquetas`, { method: "POST" });
    await navigator.clipboard.writeText(texto).catch(() => {});
    $("#previaEtiquetas").textContent = texto; $("#previaEtiquetas").classList.remove("oculto");
    b.textContent = "Copiado ✓ · pégalo en ElevenLabs"; blip("ding");
  } catch (err) { aviso(err.message); b.textContent = "Copiar narración con emociones"; }
  finally { b.disabled = false; }
};
async function subirAudio(f) {
  if (!f) return;
  const ext = (f.name.split(".").pop() || "mp3").toLowerCase();
  if (!["mp3", "wav", "m4a", "ogg"].includes(ext)) return aviso("Usa mp3, wav, m4a u ogg");
  $("#subirCompleto span").textContent = "Subiendo…";
  try {
    const r = await fetch(`/api/proyecto/${estado.id}/audio/completo.${ext}`, { method: "POST", body: f });
    if (!r.ok) throw new Error("No se pudo subir");
    $("#subirCompleto").classList.add("ok"); $("#subirCompleto span").textContent = "Audio subido ✓"; blip("ding");
    const ok = await api(`/api/proyecto/${estado.id}/voz/subida`, { method: "POST" }).then(() => true).catch((e) => (aviso(e.message), false));
    if (ok) seguir("#trabajoVoz", vozLista);
  } catch (err) { aviso(err.message); $("#subirCompleto span").textContent = "Subir audio"; }
}
$("#subirCompleto input").addEventListener("change", (e) => subirAudio(e.target.files?.[0]));
const zona = $("#soltar");
["dragenter", "dragover"].forEach((ev) => zona.addEventListener(ev, (e) => { e.preventDefault(); zona.classList.add("encima"); }));
["dragleave", "drop"].forEach((ev) => zona.addEventListener(ev, (e) => { e.preventDefault(); zona.classList.remove("encima"); }));
zona.addEventListener("drop", (e) => subirAudio(e.dataTransfer.files?.[0]));
function vozLista(t) {
  $("#crearVideo").classList.remove("oculto");
  mascota("stk-plato-ramen", `¡${t.segundos ?? ""} segundos!`);
  if (t.segundos && t.segundos > 62) aviso(`La voz dura ${t.segundos} s: este formato funciona mejor por debajo de 60 s.`);
}
function seguir(caja, alTerminar) {
  clearInterval(estado.sondeo);
  const el = caja ? $(caja) : null;
  if (el) { el.classList.remove("oculto"); el.innerHTML = "Empezando…"; }
  estado.sondeo = setInterval(async () => {
    const t = await api(`/api/proyecto/${estado.id}/trabajo`).catch(() => null);
    if (!t) return;
    const pct = Math.round((t.progreso || 0) * 100);
    if (el) el.innerHTML = t.error ? `<div class="error">${esc(t.error)}</div>` : `<b>${esc(t.etapa)}</b> · ${pct}%<span class="barrita"><i style="width:${pct}%"></i></span>`;
    else pintarCocina(t);
    if (t.error || t.listo) { clearInterval(estado.sondeo); if (t.listo) alTerminar?.(t); }
  }, 1200);
}

// ---------- 4 · vídeo ----------
function pintarCocina(t) {
  const p = t.listo ? 1 : t.progreso || 0;
  $("#ollaAgua").style.height = `${Math.max(4, p * 92)}%`;
  $("#anilloPct").textContent = `${Math.round(p * 100)}%`;
  $("#anilloEtapa").textContent = t.error ? "Error" : t.etapa;
  $("#consola").innerHTML = (t.log || []).map((l) => `<div>› ${esc(l)}</div>`).join("") + (t.error ? `<div class="error">${esc(t.error)}</div>` : "");
  $("#consola").scrollTop = 1e9;
}
$("#crearVideo").onclick = async () => {
  try {
    await api(`/api/proyecto/${estado.id}/video`, { method: "POST", body: "{}" });
    $("#listo").classList.add("oculto"); $("#cocinando").classList.remove("oculto"); $("#renderPie").classList.remove("oculto");
    ir(4); refrescarDock(); seguir(null, mostrarVideo);
  } catch (e) { aviso(e.message); }
};
async function mostrarVideo(t) {
  const url = `/proyectos/${estado.id}/video.mp4?v=${Date.now()}`;
  $("#reproductor").src = url;
  $("#descargar").href = url; $("#descargar").setAttribute("download", `${estado.id}.mp4`);
  $("#enDescargas").innerHTML = t?.descarga ? `Ya está en tu carpeta <b>Descargas</b>:<br><code>${esc(t.descarga)}</code>` : "Descárgalo con el botón.";
  $("#listo").classList.remove("oculto"); $("#renderPie").classList.add("oculto");
  pintarCocina({ ...(t || {}), listo: true, etapa: "¡Listo!" });
  mascota("stk-plato-ramen", "¡servido!"); confeti(); blip("ding");
  cargarRecientes();
}
$("#abrirDescargas").onclick = () => api(`/api/proyecto/${estado.id}/abrir-carpeta`, { method: "POST" }).catch((e) => aviso(e.message));
$("#otraReceta").onclick = () => { nuevoProyecto(); ir(1); };

// ---------- varios a la vez: minimizar y «En el fuego» ----------
const MINI = "recetas.minimizados";
const leerMini = () => { try { return JSON.parse(localStorage.getItem(MINI)) || []; } catch { return []; } };
const guardarMini = (l) => { try { localStorage.setItem(MINI, JSON.stringify([...new Set(l)])); } catch {} };
let trabajosSrv = [], menuDock = null, titulos = {};
function nuevoProyecto() {
  clearInterval(estado.sondeo);
  Object.assign(estado, { id: null, guion: null, ideas: [], max: 1 });
  $("#listo").classList.add("oculto"); $("#consola").innerHTML = "";
}
async function verProceso() {
  if (!estado.id) return;
  const t = await api(`/api/proyecto/${estado.id}/trabajo`).catch(() => null);
  estado.max = 4; ir(4);
  $("#listo").classList.add("oculto"); $("#renderPie").classList.remove("oculto");
  if (t) pintarCocina(t);
  if (t && !t.listo && !t.error) seguir(null, mostrarVideo);
}
$("#enProceso").onclick = verProceso;
$("#minimizar2").onclick = () => $("#minimizar").click();
function pintarEnProceso() {
  const t = trabajosSrv.find((x) => x.id === estado.id);
  const activo = !!t && t.tipo === "video" && !t.listo && !t.error;
  $("#enProceso").classList.toggle("oculto", !activo || estado.paso === 4);
  if (!activo) return;
  const pct = Math.round((t.progreso || 0) * 100);
  $("#enProcesoEtapa").textContent = t.etapa; $("#enProcesoPct").textContent = `${pct}%`; $("#enProcesoBarra").style.width = `${Math.max(3, pct)}%`;
}
$("#minimizar").onclick = () => {
  if (!estado.id) return;
  titulos[estado.id] = estado.guion?.titulo || estado.id;
  guardarMini([...leerMini(), estado.id]);
  nuevoProyecto(); ir(1);
  aviso("Listo: esa receta sigue en «En el fuego». Ya puedes empezar otra.", true);
  refrescarDock();
};
async function abrirProyecto(id) {
  if (estado.id && estado.id !== id) { titulos[estado.id] = estado.guion?.titulo || estado.id; guardarMini([...leerMini(), estado.id]); }
  guardarMini(leerMini().filter((x) => x !== id));
  clearInterval(estado.sondeo);
  const p = await api(`/api/proyecto/${id}`).catch((err) => aviso(err.message));
  if (!p) return;
  const t = await api(`/api/proyecto/${id}/trabajo`).catch(() => null);
  estado.ideas = [];
  abrirGuion(p.id, p.guion, p.estado);
  const activo = t && !t.listo && !t.error;
  if (t?.tipo === "video" && (activo || t.error)) { estado.max = 4; ir(4); $("#listo").classList.add("oculto"); pintarCocina(t); if (activo) seguir(null, mostrarVideo); }
  else if (p.estado.video) { estado.max = 4; ir(4); $("#consola").innerHTML = ""; mostrarVideo(t); }
  else if (t?.tipo === "voz" && activo) seguir("#trabajoVoz", vozLista);
  refrescarDock();
}
async function cancelarProyecto(id) {
  if (!confirm("¿Cancelar este trabajo? Lo que lleve hecho se pierde.")) return;
  await api(`/api/proyecto/${id}/cancelar`, { method: "POST" }).then(() => aviso("Trabajo cancelado.", true)).catch((e) => aviso(e.message));
  refrescarDock();
}
async function refrescarDock() {
  trabajosSrv = await api("/api/trabajos").catch(() => trabajosSrv);
  for (const t of trabajosSrv) titulos[t.id] = t.titulo;
  const mini = leerMini();
  if (mini.some((id) => !titulos[id])) for (const p of await api("/api/proyectos").catch(() => [])) titulos[p.id] = p.titulo || p.id;
  const activos = trabajosSrv.filter((t) => !t.listo && !t.error).map((t) => t.id);
  const ids = [...new Set([...mini, ...activos])].filter((id) => id !== estado.id);
  pintarDock(ids.map((id) => ({ id, titulo: titulos[id] || id, t: trabajosSrv.find((x) => x.id === id) })));
  pintarEnProceso();
}
function pintarDock(items) {
  const dock = $("#dock");
  if (!items.length) { dock.hidden = true; dock.innerHTML = ""; return; }
  dock.hidden = false;
  dock.innerHTML = `<div class="dock-cab"><span>En el fuego</span><b>${items.length}</b></div>` + items.map(({ id, titulo, t }) => {
    const activo = t && !t.listo && !t.error, pct = t ? Math.round((t.listo ? 1 : t.progreso) * 100) : 0;
    const clase = !t ? "parado" : t.error ? "error" : t.listo ? "listo" : "trabaja";
    const txt = !t ? "En pausa · te toca seguir" : t.error ? (t.cancelado ? "Cancelado" : `Error: ${t.error}`) : t.listo ? (t.tipo === "video" ? "¡Vídeo listo!" : "Voz lista · te toca seguir") : t.etapa;
    return `<div class="dock-item ${clase}" style="--pct:${pct}">
      <button type="button" class="dock-abrir" data-abrir="${esc(id)}"><span class="dock-anillo"><span>${t?.error ? "!" : t?.listo ? "✓" : activo ? pct + "%" : "❚❚"}</span></span>
        <span class="dock-txt"><span class="dock-tit">${esc(titulo)}</span><span class="dock-paso">${esc(txt)}</span></span></button>
      <button type="button" class="dock-mas" data-menu="${esc(id)}" aria-label="Opciones">⋯</button>
      ${menuDock === id ? `<div class="dock-menu" role="menu"><button type="button" data-abrir="${esc(id)}">▶ Continuar</button>${activo ? `<button type="button" class="peligro" data-cancelar="${esc(id)}">✕ Cancelar</button>` : ""}<button type="button" data-quitar="${esc(id)}">Quitar de la lista</button></div>` : ""}
    </div>`;
  }).join("");
}
$("#dock").addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.menu) { menuDock = menuDock === b.dataset.menu ? null : b.dataset.menu; return refrescarDock(); }
  menuDock = null;
  if (b.dataset.abrir) abrirProyecto(b.dataset.abrir);
  else if (b.dataset.cancelar) cancelarProyecto(b.dataset.cancelar);
  else if (b.dataset.quitar) { guardarMini(leerMini().filter((x) => x !== b.dataset.quitar)); refrescarDock(); }
});
setInterval(refrescarDock, 2500);

// ---------- recetario (proyectos) ----------
async function cargarRecientes() {
  const lista = await api("/api/proyectos").catch(() => []);
  if (!lista.length) return ($("#recientes").innerHTML = "");
  $("#recientes").innerHTML = `<h3>Tu <em>recetario</em></h3><div class="recetario">${lista.slice(0, 12).map((p) => `
    <button class="ficha" data-id="${esc(p.id)}"><div class="foto" style="${p.video ? `background-image:url('/proyectos/${esc(p.id)}/foto.jpg')` : ""}">${p.video ? "" : `<img src="img/${platoStk(p.plato)}.png" alt="">`}</div>
      <span>${esc(p.titulo || p.id)}</span><small>${p.cocina ? `${esc(p.cocina)} · ` : ""}${p.video ? "▶ vídeo listo" : p.voz ? "voz lista" : "guion"} · ${p.duracionReal || p.duracion || "?"} s</small></button>`).join("")}</div>`;
}
$("#recientes").addEventListener("click", (e) => { const b = e.target.closest(".ficha"); if (b) abrirProyecto(b.dataset.id); });
function abrirModal(src, txt) { $("#modalVideo").src = src; $("#modalTxt").textContent = txt; $("#modal").classList.remove("oculto"); $("#modalVideo").play().catch(() => {}); }
const cerrarModal = () => { $("#modal").classList.add("oculto"); $("#modalVideo").pause(); };
$("#cerrarModal").onclick = cerrarModal;
$("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") cerrarModal(); });
addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarModal(); });
void abrirModal;

// ---------- arranque ----------
pintarPegatinas(); pintarCocinas(); pintarDial();
ir(1);
(async () => { revisarEstado(); cargarRecientes(); refrescarDock(); })();
