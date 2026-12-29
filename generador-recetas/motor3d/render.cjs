// Renderiza la escena 3D a MP4 1080x1920 con voz y subtítulos.
// uso: node motor3d/render.cjs <carpetaEscena> <voz.wav> <salida.mp4> [hilos]
const http = require('http'), fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const [dir, voz, salida, hilosArg] = process.argv.slice(2).map((a, i) => (i < 3 ? path.resolve(a) : a));
const HILOS = +(hilosArg || 4), FPS = 30, W = 1080;
const D = JSON.parse(fs.readFileSync(path.join(dir, 'datos.json'), 'utf8'));
const N = Math.round(D.total * FPS);
const tmp = fs.mkdtempSync(path.join(require('os').tmpdir(), 'r3d-'));
const tipos = { '.js': 'text/javascript', '.html': 'text/html', '.jpg': 'image/jpeg', '.glb': 'model/gltf-binary', '.json': 'application/json' };

// ---- subtítulos ASS
function ass() {
  const t2 = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = (s % 60).toFixed(2).padStart(5, '0'); return `${h}:${String(m).padStart(2, '0')}:${x}`; };
  let out = `[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\n`;
  out += `Style: S,Inter ExtraBold,84,&H00FFFFFF,&H00FFFFFF,&H00141414,&H64000000,0,0,0,0,100,100,0,0,1,7,3,5,60,60,0,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n`;
  const ids = Object.keys(D.pal);
  const trozos = [];
  for (const id of ids) {
    const pal = D.txt[id].split(/\s+/).filter(Boolean), tm = D.pal[id];
    let cur = [];
    const cierra = () => { if (cur.length) trozos.push(cur); cur = []; };
    const letras = xs => xs.map(x => x.w.replace(/\*/g, '')).join(' ').length;
    pal.forEach((w, i) => {
      if (cur.length && letras([...cur, { w }]) > 18) cierra();
      cur.push({ w, s: tm[i][0], e: tm[i][1] });
      const largo = cur.map(x => x.w.replace(/\*/g, '')).join(' ').length;
      if (/[.,;:?!¿¡]$/.test(w.replace(/\*/g, '')) || cur.length >= 3 || largo >= 15) cierra();
    });
    cierra();
  }
  trozos.forEach((tr, k) => {
    const s = tr[0].s, sig = trozos[k + 1], e = Math.min(sig ? sig[0].s : tr[tr.length - 1].e + 0.4, tr[tr.length - 1].e + 0.6);
    const txt = tr.map(x => { const clave = x.w.includes('*'), w = x.w.replace(/\*/g, '').toUpperCase(); return clave ? `{\\c&H0060F5C8&\\i1}${w}{\\c&H00FFFFFF&\\i0}` : w; }).join(' ');
    out += `Dialogue: 0,${t2(s)},${t2(Math.max(e, s + 0.25))},S,,0,0,0,,{\\pos(540,1290)\\fad(40,0)\\t(0,90,\\fscx108\\fscy108)\\t(90,180,\\fscx100\\fscy100)}${txt}\n`;
  });
  return out;
}

const srv = http.createServer((q, r) => {
  let u = decodeURIComponent(q.url.split('?')[0]); if (u === '/') u = '/index.html';
  const f = path.join(dir, u); if (!f.startsWith(dir) || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); }
  r.setHeader('Content-Type', tipos[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r);
}).listen(0, async () => {
  const port = srv.address().port, t0 = Date.now();
  let hechos = 0;
  const hilo = async k => {
    const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
    p.on('pageerror', e => console.error('error', String(e)));
    await p.route('**/*', r => r.request().url().startsWith(`http://127.0.0.1:${port}/`) ? r.continue() : r.abort());
    await p.goto(`http://127.0.0.1:${port}/?w=${W}`);
    await p.waitForFunction('window.ready===true', null, { timeout: 180000 });
    // cada hilo hace un tramo seguido (los objetos siguen a la mano sin saltos)
    const a = Math.floor(N * k / HILOS), z = Math.floor(N * (k + 1) / HILOS);
    for (let i = a; i < z; i++) {
      const d = await p.evaluate(t => window.frame(t), i / FPS);
      fs.writeFileSync(path.join(tmp, `f${String(i).padStart(5, '0')}.jpg`), Buffer.from(d, 'base64'));
      if (++hechos % 60 === 0) console.log(`${hechos}/${N} fotogramas, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    }
    await b.close();
  };
  await Promise.all([...Array(HILOS)].map((_, k) => hilo(k)));
  srv.close();
  fs.writeFileSync(path.join(tmp, 'subs.ass'), ass());
  execFileSync('/usr/bin/ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(tmp, 'f%05d.jpg'), '-i', voz,
    '-vf', `scale=1080:1920:flags=lanczos,ass=${path.join(tmp, 'subs.ass')}`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', salida], { stdio: 'inherit' });
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log('listo', salida, `${((Date.now() - t0) / 1000).toFixed(0)} s`);
});
