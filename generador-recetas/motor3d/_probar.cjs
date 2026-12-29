const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
const dir=process.argv[2],out=process.argv[3];
const types={'.js':'text/javascript','.html':'text/html','.jpg':'image/jpeg','.glb':'model/gltf-binary'};
const srv=http.createServer((q,r)=>{const f=path.join(dir,decodeURIComponent(q.url.split('?')[0]==='/'?'/index.html':q.url.split('?')[0]));if(!f.startsWith(dir)||!fs.existsSync(f)){r.statusCode=404;return r.end();}r.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r);}).listen(0,async()=>{
 const port=srv.address().port;
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const W=process.env.W||720;const p=await b.newPage({viewport:{width:1080,height:1920}});const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.route('**/*',r=>r.request().url().startsWith('http://127.0.0.1:'+port+'/')?r.continue():r.abort());
 let t0=Date.now();await p.goto('http://127.0.0.1:'+port+'/?w='+W);
 try{await p.waitForFunction("window.ready===true && typeof window.frame==='function'",null,{timeout:120000});}catch(e){console.log('no listo',errs);process.exit(1)}
 console.log('carga',Date.now()-t0,'ms');
 for(const t of (process.env.TS||'1,6,12,20,27').split(',').map(Number)){t0=Date.now();const d=await p.evaluate(t=>window.frame(t),t);fs.writeFileSync(out+'/f'+t+'.jpg',Buffer.from(d,'base64'));console.log('t',t,Date.now()-t0,'ms');}
 console.log(errs.slice(0,3));await b.close();srv.close();});
