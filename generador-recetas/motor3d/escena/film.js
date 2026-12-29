// Escena 3D de una receta: cocina, presentador que prepara, y cuerpo en rayos X para los beneficios.
// window.frame(t) dibuja el segundo t (absoluto) y devuelve un JPEG en base64.
import * as T from './lib/three.js'
import {GLTFLoader} from './lib/loaders/GLTFLoader.js'

const QS=new URLSearchParams(location.search), W=+(QS.get('w')||720), H=Math.round(W*16/9/2)*2
const D=await (await fetch('datos.json')).json()
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
R.setPixelRatio(1);R.setSize(W,H);document.body.append(R.domElement)
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap
R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.outputColorSpace=T.SRGBColorSpace
const S=new T.Scene(),C=new T.PerspectiveCamera(38,9/16,.02,60)
const V=(...a)=>new T.Vector3(...a),pi=Math.PI,{sin,cos,abs,min,max}=Math
const cl=x=>max(0,min(1,x)),ease=x=>{x=cl(x);return x*x*(3-2*x)},mix=(a,b,u)=>a+(b-a)*u
const e=(t,a,b)=>ease((t-a)/(b-a)),f=(t,a,b)=>cl((t-a)/(b-a))
const back=x=>{x=cl(x);const c=1.7;return 1+(c+1)*(x-1)**3+c*(x-1)**2}
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647
const VZ=id=>D.voz[id],PW=(id,i)=>D.pal[id][min(i,D.pal[id].length-1)][0]
const TOP=.93

// ---------- texturas dibujadas ----------
function lienzo(w,h,dib,rep=[1,1],color=true){const c=document.createElement('canvas');c.width=w;c.height=h;dib(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep);if(color)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const azulejo=lienzo(512,512,(g,w,h)=>{g.fillStyle='#d9d4c7';g.fillRect(0,0,w,h)
 for(let y=0;y<8;y++)for(let x=-1;x<5;x++){const ox=(y%2)*64,X=x*128+ox,Y=y*64;const v=210+rnd()*22
  g.fillStyle=`rgb(${v-30},${v-8},${v-22})`;g.fillRect(X+3,Y+3,122,58);g.fillStyle='rgba(255,255,255,.18)';g.fillRect(X+5,Y+5,118,10)}},[3,3])
const azulejoBump=lienzo(512,512,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff'
 for(let y=0;y<8;y++)for(let x=-1;x<5;x++)g.fillRect(x*128+(y%2)*64+4,y*64+4,120,56)},[3,3],false)
const panel=lienzo(256,512,(g,w,h)=>{g.fillStyle='#6f8f74';g.fillRect(0,0,w,h);g.strokeStyle='#5d7b62';g.lineWidth=14;g.strokeRect(24,24,w-48,h-48)
 g.strokeStyle='rgba(255,255,255,.12)';g.lineWidth=4;g.strokeRect(34,34,w-68,h-68);g.fillStyle='#c9b27a';g.fillRect(w/2-40,46,80,12)})
const avenaTex=lienzo(256,256,(g,w,h)=>{g.fillStyle='#d9c08e';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){const v=170+rnd()*70;g.fillStyle=`rgb(${v+20},${v},${v-50})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,6+rnd()*6,3+rnd()*4,rnd()*3,0,7);g.fill()}})
const sesamoTex=lienzo(256,256,(g,w,h)=>{g.fillStyle='#e3d3a4';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){const v=200+rnd()*50;g.fillStyle=`rgb(${v+10},${v},${v-50})`;g.beginPath();g.ellipse(rnd()*w,rnd()*h,4,2.2,rnd()*3,0,7);g.fill()}})
const fibras=lienzo(256,256,(g,w,h)=>{g.fillStyle='#b5332f';g.fillRect(0,0,w,h);for(let x=0;x<w;x+=6){g.fillStyle=`rgba(255,${120+rnd()*60},${110+rnd()*40},${.15+rnd()*.2})`;g.fillRect(x,0,3,h)}})
const carton=lienzo(256,512,(g,w,h)=>{g.fillStyle='#f4f1e8';g.fillRect(0,0,w,h);g.fillStyle='#7fb069';g.fillRect(0,300,w,90);g.fillStyle='#fff';g.beginPath();g.ellipse(w/2,250,40,62,.5,0,7);g.fill();g.fillStyle='#5c9a4a';g.beginPath();g.ellipse(w/2,250,30,52,.5,0,7);g.fill()})
const cielo=lienzo(64,256,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#bfe3ff');gr.addColorStop(.7,'#fff4dc');gr.addColorStop(1,'#ffe2b0');g.fillStyle=gr;g.fillRect(0,0,w,h)})
const labFondo=lienzo(64,512,(g,w,h)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#04122e');gr.addColorStop(.55,'#0b2b5e');gr.addColorStop(1,'#061733');g.fillStyle=gr;g.fillRect(0,0,w,h)})
const texM=async(n,x=1,y=1)=>{const a=await new T.TextureLoader().loadAsync(n);a.wrapS=a.wrapT=T.RepeatWrapping;a.repeat.set(x,y);a.colorSpace=T.SRGBColorSpace;a.anisotropy=8;return a}
const madera=await texM('assets/wood_table_001.jpg',2,1)

// ---------- ayudas de geometría ----------
const mat=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.6,...o})
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const grupo=(p,x,y,z)=>put(p,new T.Group(),x,y,z)
function malla(p,g,m,x,y,z){const o=put(p,new T.Mesh(g,m.isMaterial?m:mat(m)),x,y,z);o.castShadow=o.receiveShadow=true;return o}
const caja=(p,m,x,y,z,a,b,c)=>malla(p,new T.BoxGeometry(a,b,c),m,x,y,z)
const torno=(p,m,pts,x,y,z,n=48)=>malla(p,new T.LatheGeometry(pts.map(([a,b])=>new T.Vector2(a,b)),n),m,x,y,z)
function barra(p,m,a,b,r,r2=r,n=16){const A=V(...a),d=V(...b).sub(A),o=malla(p,new T.CylinderGeometry(r2,r,d.length(),n),m,...A.clone().addScaledVector(d,.5).toArray());o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
const esfera=new T.SphereGeometry(1,24,16)
const bola=(p,m,x,y,z,a,b=a,c=a)=>{const o=malla(p,esfera,m,x,y,z);o.scale.set(a,b,c);return o}
const vidrio=new T.MeshStandardMaterial({color:0xf2f8fa,roughness:.05,metalness:0,transparent:true,opacity:.2,depthWrite:false,side:T.DoubleSide,envMapIntensity:2})
vidrio.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
float frv=pow(1.-abs(normal.z),1.8);gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.93,.97,1.),.25+frv*.45);gl_FragColor.a=.13+.8*frv;`)}

// entorno para reflejos
{const env=new T.Scene(),pm=new T.PMREMGenerator(R);const hab=new T.Mesh(new T.BoxGeometry(10,6,10),new T.MeshBasicMaterial({color:0x8c7a64,side:T.BackSide}));env.add(hab)
 const luz=(c,x,y,z,a,b)=>{const m=new T.Mesh(new T.PlaneGeometry(a,b),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)}
 luz(0xfff3dc,-4.9,1.5,0,3,2.5);luz(0xffffff,0,2.9,0,4,4);luz(0xdfe9ff,4.9,1,1,2,2)
 S.environment=pm.fromScene(env,.04).texture}

// ---------- cocina ----------
const K=grupo(S)
const pared=malla(K,new T.PlaneGeometry(7,4.2),mat(0xffffff,{map:azulejo,bumpMap:azulejoBump,bumpScale:1.2,roughness:.35}),0,2,-.95);pared.castShadow=false
const maderaM=mat(0xffffff,{map:madera,roughness:.5}),maderaOsc=mat(0x9a6a44,{map:madera,roughness:.55})
// encimera del fondo con cosas
caja(K,mat(0x6f8f74,{map:panel}),0,.45,-.62,3.6,.9,.62)
caja(K,maderaM,0,.92,-.6,3.7,.05,.68)
{const tetera=grupo(K,-.95,.945,-.62),acero=mat(0xc9ccd0,{metalness:.9,roughness:.25})
 torno(tetera,acero,[[0,0],[.11,0],[.13,.06],[.12,.15],[.07,.2],[.02,.22],[0,.23]],0,0,0);barra(tetera,acero,[.1,.06,0],[.2,.17,0],.012,.008);bola(tetera,mat(0x222222),0,.235,0,.02)
 const tabla=grupo(K,.85,.945,-.6);caja(tabla,maderaOsc,0,.012,0,.42,.024,.26).rotation.y=.2
 const frutero=grupo(K,.35,.945,-.62);torno(frutero,mat(0xf2efe6,{roughness:.3}),[[0,0],[.06,0],[.16,.06],[.18,.1],[.17,.1],[.15,.065],[.05,.012],[0,.012]],0,0,0)
 for(let i=0;i<5;i++)bola(frutero,mat(i%2?0xf1c232:0xe8862a,{roughness:.45}),cos(i*1.3)*.08,.07+.012*(i%2),sin(i*1.3)*.06,.042,.04,.042)
 for(let i=0;i<4;i++){const fr=grupo(K,-.5+i*.13,.945,-.78),h=.12+.04*(i%2);torno(fr,vidrio,[[0,0],[.045,0],[.045,h],[0,h]],0,0,0);malla(fr,new T.CylinderGeometry(.04,.04,h*.75,20),[0xc58b45,0xe9d9a0,0x9c3b2f,0x7a9a52][i],0,h*.38,0);malla(fr,new T.CylinderGeometry(.047,.047,.02,20),maderaOsc,0,h+.01,0)}
 const maceta=grupo(K,1.35,.945,-.66);torno(maceta,mat(0xb5653d,{roughness:.8}),[[0,0],[.07,0],[.09,.14],[0,.14]],0,0,0)
 for(let i=0;i<14;i++){const h=.12+rnd()*.18,a=rnd()*6.28;const hoja=bola(maceta,mat(0x4f7d3a,{roughness:.7}),cos(a)*.05,.14+h*.6,sin(a)*.05,.025,h*.5,.012);hoja.rotation.set((rnd()-.5)*.9,a,(rnd()-.5)*.9)}}
// repisas
for(const y of [1.55,1.95]){caja(K,maderaOsc,0,y,-.82,2.6,.035,.24)
 for(let i=0;i<7;i++){const x=-1.1+i*.36+(rnd()-.5)*.06;if(rnd()<.5){const h=.1+rnd()*.08,fr=grupo(K,x,y+.018,-.82);torno(fr,vidrio,[[0,0],[.05,0],[.05,h],[0,h]],0,0,0);malla(fr,new T.CylinderGeometry(.045,.045,h*.7,20),[0xd9b35b,0x8a5a3c,0xe5d6b0,0xb84a32,0x6d8f45][i%5],0,h*.35,0);malla(fr,new T.CylinderGeometry(.052,.052,.02,20),mat(0x333333),0,h+.01,0)}
  else{for(let k=0;k<3;k++)malla(K,new T.CylinderGeometry(.09,.085,.012,32),mat(0xf3f0e8,{roughness:.25}),x,y+.025+k*.013,-.82).rotation.x=-.05}}}
// ventana
{const v=grupo(K,-1.45,1.7,-.94);const vent=malla(v,new T.PlaneGeometry(.9,1.05),new T.MeshBasicMaterial({map:cielo,toneMapped:false}),0,0,.001);vent.castShadow=false
 for(const [x,y,a,b] of [[0,.55,1,.06],[0,-.55,1,.06],[-.47,0,.06,1.16],[.47,0,.06,1.16],[0,0,.04,1.1],[0,0,.92,.04]])caja(v,mat(0xf4f1ea),x,y,.02,a,b,.05)}
// isla delantera
const ISLA=grupo(S,0,0,.42)
caja(ISLA,mat(0x6f8f74,{map:panel}),0,.45,0,1.9,.9,.62)
const tope=caja(ISLA,maderaM,0,TOP-.025,0,2.0,.05,.72)
// luces
const sol=put(S,new T.DirectionalLight(0xfff0d8,2.6),-2.6,3.2,2.4);S.add(sol.target);sol.target.position.set(0,1,0)
sol.castShadow=true;Object.assign(sol.shadow.camera,{left:-2,right:2,bottom:-1,top:3,near:.5,far:9});sol.shadow.mapSize.set(2048,2048);sol.shadow.bias=-.0004;sol.shadow.normalBias=.02;sol.shadow.radius=3
const cielo2=put(S,new T.HemisphereLight(0xeaf2ff,0x8a6b4f,1.15))
const lampara=put(S,new T.PointLight(0xffd9a8,3.2,4,1.6),.2,2.1,.7)

// ---------- presentador ----------
const gltf=new GLTFLoader()
async function persona(){const g=(await gltf.loadAsync('assets/sailor.glb')).scene;const b={},r={};let piel=null
 g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false;o.material.metalness=0;piel=o}if(o.isBone){b[o.name]=o;r[o.name]=o.quaternion.clone()}})
 return {g,b,r,piel}}
const P=await persona(),HOMBRE=grupo(S,0,0,-.1);HOMBRE.add(P.g)
P.piel.material.onBeforeCompile=sh=>{sh.vertexShader='varying vec3 op;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nop=position;')
 sh.fragmentShader='varying vec3 op;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
vec3 dc=diffuseColor.rgb;float camisa=(1.-smoothstep(.14,.32,abs(dc.r-dc.b)/(.04+dc.g)))*smoothstep(.815,.912,op.y)*(1.-smoothstep(1.48,1.54,op.y));
diffuseColor.rgb=mix(dc,vec3(.95,.97,1.)*pow(dc.g,.8)*4.1,camisa);`)}
const Qn=()=>new T.Quaternion(),pos=o=>o.getWorldPosition(V())
function rigger(p,raiz){const loc=o=>raiz.worldToLocal(pos(o))
 const giro=(n,eje,a)=>{const o=p.b[n],q=o.parent.getWorldQuaternion(Qn()),r=raiz.getWorldQuaternion(Qn());o.quaternion.premultiply(q.clone().invert().multiply(Qn().setFromAxisAngle(eje.clone().applyQuaternion(r),a)).multiply(q))}
 const apunta=(n,hijo,dest)=>{const o=p.b[n],d=loc(p.b[hijo]).sub(loc(o)).normalize(),to=dest.clone().normalize(),eje=d.clone().cross(to);if(eje.length()>1e-4)giro(n,eje.normalize(),d.angleTo(to))}
 const reposo=()=>{for(const n in p.b)p.b[n].quaternion.copy(p.r[n]);raiz.updateWorldMatrix(true,true)}
 // brazo: j=+1 izquierdo (x+), j=-1 derecho. objetivo en coordenadas del mundo
 const brazo=(j,objW,codo=V(j*.55,-1,-.35))=>{const k=j>0?'Left':'Right',A=k+'Arm',B=k+'ForeArm',M=k+'Hand'
  const a=loc(p.b[A]),c=raiz.worldToLocal(objW.clone());let d=c.clone().sub(a);const len=min(.505,d.length());d.normalize()
  const pp=codo.clone();pp.addScaledVector(d,-pp.dot(d)).normalize()
  const mid=d.clone().multiplyScalar(len*.5).addScaledVector(pp,Math.sqrt(max(0,.258**2-len*len*.25)))
  apunta(A,B,mid);const fin=a.clone().addScaledVector(d,len);apunta(B,M,fin.clone().sub(loc(p.b[B])))}
 const mira=objW=>{const h=loc(p.b.Head),o=raiz.worldToLocal(objW.clone()).sub(h);const yaw=Math.atan2(o.x,o.z),pit=Math.atan2(-o.y,Math.hypot(o.x,o.z))
  giro('neck',V(0,1,0),yaw*.45);giro('neck',V(1,0,0),pit*.4);raiz.updateWorldMatrix(true,true);giro('Head',V(0,1,0),yaw*.5);giro('Head',V(1,0,0),pit*.55)}
 return {giro,apunta,reposo,brazo,mira,loc}}
const RG=rigger(P,HOMBRE)
const mano=j=>pos(P.b[j>0?'LeftHand':'RightHand'])
// palma: un poco más allá de la muñeca, en la dirección del antebrazo
const palma=j=>{const k=j>0?'Left':'Right',h=pos(P.b[k+'Hand']),c=pos(P.b[k+'ForeArm']);return h.clone().addScaledVector(h.clone().sub(c).normalize(),.07)}
// agarra: coloca obj para que su punto local 'g' quede en la palma (con el giro dado)
function agarra(obj,j,g,rx=0,ry=0,rz=0){obj.rotation.set(rx,ry,rz);obj.updateMatrix();const off=g.clone().applyEuler(obj.rotation);obj.position.copy(palma(j)).sub(off)}
// obstáculos (cilindros) que los dedos no pueden atravesar
const puntaReal=j=>{const k=j>0?'Left':'Right',h=pos(P.b[k+'Hand']),c=pos(P.b[k+'ForeArm']);const d=h.clone().sub(c);d.y=0;return h.clone().addScaledVector(d.normalize(),.05).add(V(0,-.13,0))}
function fuera(w,j,libres=[],punta){const hombro=V(j*.2,1.37,-.15),dir=w.clone().sub(hombro).normalize();const dh=dir.clone();dh.y=0;punta=punta||w.clone().addScaledVector(dh.normalize(),.05).add(V(0,-.13,0))
 const obs=[{k:'lic',c:SITIO.lic,r:.15,top:TOP+.15+.33},{k:'frasco',c:SITIO.frasco,r:.07,top:TOP+.15},{k:'avena',c:SITIO.avena,r:.13,top:TOP+.1},{k:'bol',c:SITIO.bolA,r:.12,top:TOP+.09},{k:'vaso',c:SITIO.vaso,r:.07,top:TOP+.2}]
 let d=V()
 for(const o of obs){if(libres.includes(o.k))continue;const q=punta.clone().add(d),dx=q.x-o.c.x,dz=q.z-o.c.z,r=Math.hypot(dx,dz)
  if(r<o.r&&q.y<o.top+.02){if(o.top+.02-q.y<.08||r<.02)d.y+=o.top+.03-q.y;else{d.x+=dx/r*(o.r-r);d.z+=dz/r*(o.r-r)}}}
 const q=punta.clone().add(d);if(q.y<TOP+.02&&q.z>.02&&q.z<.82&&abs(q.x)<1.02)d.y+=TOP+.02-q.y
 return w.clone().add(d)}

// ---------- utensilios e ingredientes ----------
const SITIO={vaso:V(-.42,TOP,.44),lic:V(.02,TOP,.4),bolA:V(.36,TOP,.42),frasco:V(.5,TOP,.3),platano:V(-.33,TOP,.43),avena:V(-.56,TOP,.36),leche:V(.62,TOP,.44),cuchara:V(.44,TOP,.48)}
// licuadora
const LIC=grupo(S,...SITIO.lic.toArray())
const negro=mat(0x2b2d30,{roughness:.35,metalness:.2}),acero=mat(0xd4d6d9,{metalness:.95,roughness:.2})
torno(LIC,negro,[[0,0],[.1,0],[.105,.02],[.095,.13],[.08,.15],[0,.15]],0,0,0)
const boton=malla(LIC,new T.CylinderGeometry(.018,.018,.012,24),mat(0x9fd26b,{emissive:0x000000}),0,.08,.098);boton.rotation.x=pi/2
const JARRA=grupo(LIC,0,.15,0),JR=y=>.062+.026*(y/.3)
torno(JARRA,vidrio,[[0,0],[.066,0],[.068,.01],[.09,.3],[.096,.31],[.093,.312]],0,0,0)
barra(JARRA,vidrio,[.09,.27,0],[.13,.24,0],.012);barra(JARRA,vidrio,[.13,.24,0],[.12,.05,0],.012);barra(JARRA,vidrio,[.12,.05,0],[.068,.03,0],.012)
const cuchillas=grupo(JARRA,0,.02,0);for(let i=0;i<4;i++){const c=caja(cuchillas,acero,0,0,0,.08,.003,.014);c.rotation.y=i*pi/2;c.rotation.z=i%2?.25:-.25}
const TAPA=grupo(S);torno(TAPA,negro,[[0,0],[.097,0],[.097,.018],[.03,.022],[.03,.045],[0,.045]],0,0,0)
let liquido=null;const liqMat=mat(0xf4f1ea,{roughness:.25,transparent:true,opacity:.9})
function nivel(h){if(liquido){JARRA.remove(liquido);liquido.geometry.dispose()}if(h<.004){liquido=null;return}
 liquido=torno(JARRA,liqMat,[[0,.004],[.063,.004],[JR(h)-.004,h],[0,h]],0,0,0,40);liquido.castShadow=false}
// dentro de la jarra: rodajas, sésamo y avena que caen y se quedan
const rodGeo=new T.CylinderGeometry(.017,.017,.008,18),rodMat=mat(0xf3e7b8,{roughness:.55})
const RODAJAS=[];for(let i=0;i<9;i++){const m=malla(JARRA,rodGeo,rodMat,0,0,0);m.visible=false;RODAJAS.push({m,dx:(rnd()-.5)*.07,dz:(rnd()-.5)*.07,h:.012+i*.006,rx:rnd()*3,rz:rnd()*3})}
const granoGeo=new T.SphereGeometry(1,8,6)
function granos(p,n,color,tam){const im=new T.InstancedMesh(granoGeo,mat(color,{roughness:.6}),n);im.castShadow=true;p.add(im);im.userData.n=n;im.userData.s=tam;im.userData.q=[...Array(n)].map(()=>[rnd(),rnd(),rnd(),rnd()]);im.frustumCulled=false;return im}
const SES_J=granos(JARRA,90,0xe8d9a8,.0035),AVE_J=granos(JARRA,70,0xd6bd8a,.007)
const tmp=new T.Object3D()
// bol de vidrio con agua y sésamo en remojo
const BOLA=grupo(S,...SITIO.bolA.toArray())
torno(BOLA,vidrio,[[0,0],[.05,0],[.085,.03],[.1,.07],[.098,.072]],0,0,0)
{const aro=malla(BOLA,new T.TorusGeometry(.099,.0035,8,48),mat(0xeef4f6,{roughness:.15,metalness:.1}),0,.071,0);aro.rotation.x=pi/2}
const agua=torno(BOLA,mat(0xbfe3ee,{transparent:true,opacity:.35,roughness:.05}),[[0,.004],[.052,.004],[.088,.05],[0,.05]],0,0,0);agua.castShadow=false
const SES_B=granos(BOLA,80,0xeadcae,.0035)
// frasco de sésamo y cuchara
const FRASCO=grupo(S,...SITIO.frasco.toArray());torno(FRASCO,vidrio,[[0,0],[.045,0],[.047,.12],[.04,.13],[0,.13]],0,0,0)
malla(FRASCO,new T.CylinderGeometry(.043,.043,.09,24),mat(0xffffff,{map:sesamoTex}),0,.046,0)
const CUCHARA=grupo(S);barra(CUCHARA,acero,[0,0,0],[0,.16,0],.005,.004);{const c=bola(CUCHARA,acero,0,-.015,0,.018,.022,.008)}
const CUCH_SES=bola(CUCHARA,mat(0xe8d9a8),0,-.012,.004,.014,.016,.005),CUCH_AVE=bola(CUCHARA,mat(0xffffff,{map:avenaTex}),0,-.012,.004,.016,.018,.007)
// plátano
function platanoGeo(largo=1){const curva=new T.QuadraticBezierCurve3(V(-.09,0,0),V(0,-.045,0),V(.09,0,0));const g=new T.TubeGeometry(curva,40,.019,14,false)
 const p=g.attributes.position,cols=[];for(let i=0;i<=40;i++){const u=i/40,c=curva.getPointAt(u),pr=Math.pow(sin(pi*cl(u*1.02)),.45)
  for(let k=0;k<=14;k++){const idx=i*15+k,v=V(p.getX(idx),p.getY(idx),p.getZ(idx)).sub(c).multiplyScalar(max(.15,pr)).add(c);p.setXYZ(idx,v.x,v.y,v.z)
   const marron=u<.06||u>.94;cols.push(...(marron?[.35,.25,.1]:[.97,.82,.22]))}}
 g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.computeVertexNormals();return g}
const PLATANO=grupo(S);const platMalla=malla(PLATANO,platanoGeo(),mat(0xffffff,{vertexColors:true,roughness:.5}),0,.02,0)
// bol de avena (cerámica)
const AVENA=grupo(S,...SITIO.avena.toArray());torno(AVENA,mat(0xf1ebe0,{roughness:.3}),[[0,0],[.05,0],[.1,.05],[.11,.08],[.1,.08],[.09,.05],[.04,.012],[0,.012]],0,0,0)
const montonAv=bola(AVENA,mat(0xffffff,{map:avenaTex,roughness:.8}),0,.055,0,.085,.03,.085)
// cartón de leche vegetal
const LECHE=grupo(S);caja(LECHE,mat(0xffffff,{map:carton}),0,.1,0,.075,.2,.075);{const tejado=malla(LECHE,new T.CylinderGeometry(.053,.053,.075,3,1),mat(0xf4f1e8),0,.212,0);tejado.rotation.set(0,0,pi/2);tejado.scale.set(1,1,.6);tejado.rotation.y=pi/2}
malla(LECHE,new T.CylinderGeometry(.01,.01,.012,16),mat(0x7fb069),.02,.23,.018)
// vaso final de batido
const VASO=grupo(S);torno(VASO,vidrio,[[0,0],[.038,0],[.04,.005],[.048,.17],[.046,.172]],0,0,0)
const VLIQ=torno(VASO,mat(0xeadbb0,{roughness:.35}),[[0,.006],[.037,.006],[.045,.15],[0,.15]],0,0,0)
bola(VASO,mat(0xf6efdc,{roughness:.6}),0,.15,0,.044,.008,.044)
barra(VASO,mat(0x7fb069),[.01,.1,0],[.035,.24,-.01],.005);barra(VASO,mat(0xfaf7ee),[.035,.24,-.01],[.039,.26,-.012],.0051)
{const r=malla(VASO,rodGeo,rodMat,-.036,.16,.012);r.rotation.set(.3,0,1.2)}
for(let i=0;i<14;i++)bola(VASO,mat(0xe8d9a8),(rnd()-.5)*.06,.159,(rnd()-.5)*.06,.003,.0015,.002)

// ---------- cuerpo en rayos X (laboratorio) ----------
const LAB=grupo(S,0,0,0)
const P2=await persona();const RX=grupo(LAB,0,0,0);RX.add(P2.g)
P2.piel.material=new T.MeshStandardMaterial({color:0x3a7bd5,transparent:true,depthWrite:false,roughness:.4})
P2.piel.castShadow=false;P2.piel.renderOrder=5
P2.piel.material.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>',`#include <dithering_fragment>
float fr=pow(1.-abs(normal.z),2.);gl_FragColor=vec4(mix(vec3(.08,.3,.7),vec3(.55,.85,1.),fr),.05+.62*fr);`)}
const RG2=rigger(P2,RX)
const hueso=mat(0xf3efe2,{roughness:.45,emissive:0x2a2410}),musculo=mat(0xffffff,{map:fibras,roughness:.45,emissive:0x330808,side:T.DoubleSide})
const HUESOS=[],MUSCULOS=[]
function pegar(p,obj,bone){RX.updateWorldMatrix(true,true);LAB.add(obj);p.b[bone].attach(obj);return obj}
function capsula(a,b,r,m){const A=pos(P2.b[a]),B=pos(P2.b[b]),d=B.clone().sub(A),o=new T.Mesh(new T.CapsuleGeometry(r,max(.01,d.length()-2*r),6,14),m);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o}
{RX.updateWorldMatrix(true,true)
 for(const [a,b,r] of [['LeftUpLeg','LeftLeg',.022],['RightUpLeg','RightLeg',.022],['LeftLeg','LeftFoot',.018],['RightLeg','RightFoot',.018],['LeftArm','LeftForeArm',.017],['RightArm','RightForeArm',.017],['LeftForeArm','LeftHand',.012],['RightForeArm','RightHand',.012]]){const o=capsula(a,b,r,hueso);LAB.add(o);P2.b[a].attach(o);HUESOS.push(o)}
 for(const k of ['LeftLeg','RightLeg']){const o=new T.Mesh(esfera,hueso);o.scale.set(.028,.03,.02);o.position.copy(pos(P2.b[k])).add(V(0,0,.035));LAB.add(o);P2.b[k].attach(o);HUESOS.push(o)}
 const col=[];for(let i=0;i<16;i++){const y=1.0+i*.028,o=new T.Mesh(new T.CylinderGeometry(.016,.016,.018,14),hueso);o.position.set(0,y,-.085);LAB.add(o);(y<1.2?P2.b.Spine02:y<1.33?P2.b.Spine01:P2.b.Spine).attach(o);HUESOS.push(o)}
 for(let i=0;i<7;i++){const y=1.18+i*.032,o=new T.Mesh(new T.TorusGeometry(.105-.004*abs(i-3),.007,8,40,pi*1.55),hueso);o.rotation.set(pi/2,0,-pi*.27);o.position.set(0,y,-.04);o.scale.set(1,.72,1);LAB.add(o);P2.b.Spine01.attach(o);HUESOS.push(o)}
 const pel=new T.Mesh(new T.TorusGeometry(.085,.022,10,32),hueso);pel.rotation.x=pi/2.4;pel.position.set(0,.93,-.04);LAB.add(pel);P2.b.Hips.attach(pel);HUESOS.push(pel)
 // músculos: bíceps y cuádriceps (huso), gemelos
 const huso=(l,r)=>new T.LatheGeometry([...Array(13)].map((_,i)=>new T.Vector2(r*Math.pow(sin(pi*i/12),.8)+.002,l*(i/12-.5))),24)
 for(const [a,b,l,r,dz] of [['RightArm','RightForeArm',.2,.036,.02],['LeftArm','LeftForeArm',.2,.036,.02],['LeftUpLeg','LeftLeg',.3,.055,.035],['RightUpLeg','RightLeg',.3,.055,.035],['LeftLeg','LeftFoot',.22,.04,-.03],['RightLeg','RightFoot',.22,.04,-.03]]){
  const A=pos(P2.b[a]),B=pos(P2.b[b]),d=B.clone().sub(A),o=new T.Mesh(huso(l,r),musculo.clone());o.position.copy(A).addScaledVector(d,.5).add(V(0,0,dz));o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());o.renderOrder=2;LAB.add(o);P2.b[a].attach(o);o.userData.s0=o.scale.clone();MUSCULOS.push(o)}
 const masa=(bone,x,y,z,sx,sy,sz,rx=0,rz=0)=>{const o=new T.Mesh(esfera,musculo.clone());o.scale.set(sx,sy,sz);o.rotation.set(rx,0,rz);o.position.set(x,y,z);o.renderOrder=2;LAB.add(o);P2.b[bone].attach(o);o.userData.s0=o.scale.clone();MUSCULOS.push(o)}
 for(const j of [-1,1]){masa('Spine',j*.075,1.315,.045,.075,.055,.028,0,j*.25);masa('Spine',j*.185,1.345,-.06,.05,.065,.052,0,j*.35)
  for(let k=0;k<3;k++)masa('Spine02',j*.032,1.08+k*.055,.06,.027,.024,.014)}}
LAB.position.x=30
// suelo con rejilla y polvo de luz
{const rej=new T.GridHelper(8,40,0x2d6fd6,0x163f80);rej.material.transparent=true;rej.material.opacity=.45;LAB.add(rej)}
const POLVO=new T.Group();LAB.add(POLVO);for(let i=0;i<70;i++){const o=new T.Mesh(esfera,new T.MeshBasicMaterial({color:0x7fc4ff,transparent:true,opacity:.5}));o.scale.setScalar(.004+rnd()*.006);o.position.set((rnd()-.5)*3,rnd()*2.4,(rnd()-.5)*2-.5);POLVO.add(o)}
const VASO_LAB=VASO.clone();LAB.add(VASO_LAB);VASO_LAB.position.set(-.55,1.15,.2);VASO_LAB.scale.setScalar(1.6)
const PART=[];for(let i=0;i<40;i++){const o=new T.Mesh(esfera,new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}));o.scale.setScalar(.009);LAB.add(o);PART.push(o)}
const luzLab=put(LAB,new T.PointLight(0x9fd0ff,6,6,1.5),.6,1.8,1.6),luzLab2=put(LAB,new T.DirectionalLight(0xffffff,1.2),1,3,2)

// ---------- capa de etiquetas (HUD) ----------
const HUD=new T.Scene(),HC=new T.OrthographicCamera(0,1080,1920,0,-10,10)
function chipTex(txt,{bg='rgba(20,22,26,.92)',fg='#ffffff',borde='#c8f560',tam=58}={}){const c=document.createElement('canvas'),g=c.getContext('2d');g.font=`800 ${tam}px Inter`;const w=Math.ceil(g.measureText(txt).width)+tam*1.3,h=Math.round(tam*1.75);c.width=w;c.height=h
 g.font=`800 ${tam}px Inter`;g.fillStyle=bg;g.beginPath();g.roundRect(3,3,w-6,h-6,h/2);g.fill();g.lineWidth=5;g.strokeStyle=borde;g.stroke();g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';g.fillText(txt,w/2,h/2+3)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return {t,w,h}}
function chip(txt,x,y,opt){const {t,w,h}=chipTex(txt,opt),m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthTest:false}));m.position.set(x,1920-y,0);HUD.add(m);m.visible=false;return m}
function icono(dib,x,y,tam=150){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');dib(g);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(tam,tam),new T.MeshBasicMaterial({map:t,transparent:true,toneMapped:false,depthTest:false}));m.position.set(x,1920-y,0);HUD.add(m);m.visible=false;return m}
const circulo=(g,col)=>{g.fillStyle=col;g.beginPath();g.arc(128,128,118,0,7);g.fill();g.lineWidth=10;g.strokeStyle='#fff';g.stroke()}
const icGuardar=icono(g=>{circulo(g,'#c8f560');g.fillStyle='#14161a';g.beginPath();g.moveTo(82,62);g.lineTo(174,62);g.lineTo(174,196);g.lineTo(128,160);g.lineTo(82,196);g.closePath();g.fill()},380,1650)
const icEnviar=icono(g=>{circulo(g,'#ffffff');g.fillStyle='#14161a';g.beginPath();g.moveTo(58,128);g.lineTo(200,66);g.lineTo(150,196);g.lineTo(124,140);g.closePath();g.fill()},700,1650)
const txGuardar=chip('GUÁRDALO',380,1530,{tam:40}),txEnviar=chip('MÁNDASELO',700,1530,{tam:40})
const opA=chip('FRÍO',330,1650,{tam:64,bg:'#c8f560',fg:'#14161a',borde:'#ffffff'}),opB=chip('TIBIO',750,1650,{tam:64,bg:'#ffffff',fg:'#14161a',borde:'#c8f560'})
const CH={}
const addChip=(k,txt,x=540,y=1560,o)=>CH[k]=chip(txt,x,y,o)
addChip('platano','PLÁTANO',540,1560);addChip('ajonjoli','AJONJOLÍ',540,1560);addChip('avena','AVENA',540,1560);addChip('leche','LECHE VEGETAL',540,1560)
addChip('2ses','2 CDAS DE AJONJOLÍ');addChip('hora','1 HORA EN REMOJO',540,1560);addChip('1plat','1 PLÁTANO');addChip('sesrem','AJONJOLÍ REMOJADO');addChip('2ave','2 CDAS DE AVENA');addChip('vaso','1 VASO DE LECHE VEGETAL');addChip('min','1 MINUTO',540,1560)
addChip('calcio','CALCIO',300,300,{bg:'#ffffff',fg:'#14161a',borde:'#7fc4ff'});addChip('huesos','HUESOS',780,300,{bg:'#f6d55c',fg:'#14161a',borde:'#ffffff'})
addChip('energia','ENERGÍA',540,300,{bg:'#f6d55c',fg:'#14161a',borde:'#ffffff'})
addChip('potasio','POTASIO',300,300,{bg:'#b69cff',fg:'#14161a',borde:'#ffffff'});addChip('musculos','MÚSCULOS',780,300,{bg:'#ff8a7a',fg:'#14161a',borde:'#ffffff'});addChip('decima','1/10 DEL POTASIO DEL DÍA',540,1560,{tam:46})
const barra2=new T.Mesh(new T.PlaneGeometry(1,16),new T.MeshBasicMaterial({color:0xc8f560,toneMapped:false,depthTest:false}));HUD.add(barra2);barra2.visible=false
function muestra(m,t,a,b=1e9,x,y){const v=t>=a&&t<b;m.visible=v;if(!v)return;const s=back(f(t,a,a+.35))*(1-e(t,b-.2,b));m.scale.setScalar(max(.001,s));if(x!=null)m.position.x=x;if(y!=null)m.position.y=1920-y}

// ---------- tiempo ----------
const t1=VZ('s02a').s,ses1=PW('s02a',1),hora=VZ('s03a').s
const tPlat=VZ('s04a').s,tSes=VZ('s04b').s,tAve=VZ('s05a').s,tLec=PW('s05b',2),tLic=VZ('s06a').s,fLic=VZ('s06a').e
const bS=D.escenas.find(x=>x.id==='s07').s,bE=D.escenas.find(x=>x.id==='s09').e,s08=D.escenas.find(x=>x.id==='s08').s,s09=D.escenas.find(x=>x.id==='s09').s
const cierre=D.escenas.find(x=>x.id==='s10').s

// posiciones de caída (fijas)
const caerJ=(im,n0,n1,t,ta,tb,radio,base,alto)=>{let k=0;for(let i=0;i<im.userData.n;i++){const tt=mix(ta,tb,i/im.userData.n),u=f(t,tt,tt+.35)
  if(i<n0||i>=n1||t<tt){tmp.scale.setScalar(0)}else{const q=im.userData.q[i],a=q[0]*6.283,r=radio*Math.sqrt(q[1]),fx=cos(a)*r,fz=sin(a)*r;tmp.position.set(fx*u+(q[3]-.5)*.02*(1-u),mix(.42,base+alto*q[2]*(1-.6*q[1]),u*u),fz*u);tmp.scale.set(im.userData.s,im.userData.s*.4,im.userData.s*.75);tmp.rotation.set(q[2]*6,q[0]*6,q[3]*.6)}
  tmp.updateMatrix();im.setMatrixAt(i,tmp.matrix)}im.instanceMatrix.needsUpdate=true}

const panX=t=>{const u=f(t,t1-3.3,t1-.1),K=[[0,-.6],[.2,-.56],[.32,-.36],[.5,-.33],[.6,.48],[.78,.5],[.88,.62],[1,.64]];for(let i=1;i<K.length;i++)if(u<=K[i][0]){const [a,x0]=K[i-1],[b,x1]=K[i];return mix(x0,x1,ease((u-a)/(b-a)))}return .66}
window.frame=t=>{
 const lab=t>=bS&&t<bE
 K.visible=ISLA.visible=HOMBRE.visible=!lab;LAB.visible=lab
 for(const o of [LIC,TAPA,BOLA,FRASCO,CUCHARA,PLATANO,AVENA,LECHE,VASO])o.visible=!lab
 S.background=lab?labFondo:null;S.fog=lab?null:null;sol.visible=cielo2.visible=lampara.visible=!lab
 if(!lab)S.background=new T.Color(0x2a2622)
 const poseYObjetos=(segunda)=>{
 // ---- pose base del presentador
 if(!segunda)RG.reposo();if(!segunda)RG.giro('Spine02',V(1,0,0),.13+.02*sin(t*1.3));if(!segunda)RG.giro('Spine01',V(0,0,1),.015*sin(t*.9))
 const reposoI=V(.29,.86,-.06),reposoD=V(-.29,.86,-.06)
 let mI=reposoI.clone(),mD=reposoD.clone(),mirar=V(0,1.45,3)
 const lerpV=(a,b,u)=>a.clone().lerp(b,ease(u))
 // estado por defecto de objetos
 VASO.position.copy(SITIO.vaso);VASO.rotation.set(0,0,0);VASO.visible=t<t1-3.3||t>=cierre
 PLATANO.position.copy(SITIO.platano);PLATANO.rotation.set(0,.3,0);PLATANO.scale.set(1,1,1)
 LECHE.position.copy(SITIO.leche);LECHE.rotation.set(0,-.3,0)
 CUCHARA.position.copy(SITIO.cuchara).add(V(0,.01,0));CUCHARA.rotation.set(pi/2-.1,0,.4);CUCH_SES.visible=false;CUCH_AVE.visible=false
 BOLA.position.copy(SITIO.bolA);BOLA.rotation.set(0,0,0)
 TAPA.position.copy(SITIO.lic).add(V(-.17,0,-.19));TAPA.rotation.set(0,0,0)
 let hablando=0,vasoMano=false,libresI=[],libresD=[]
 // gancho: levanta el vaso y lo enseña
 if(t<t1){hablando=1;const sube=e(t,.15,.8)*(1-e(t,3.6,4.2));const pv=SITIO.vaso.clone().lerp(V(-.17,1.2,.56),sube)
  mD=lerpV(reposoD,SITIO.vaso.clone().add(V(-.13,.08,0)),f(t,0,.15)*(1-f(t,4.25,4.8)));if(sube>0)mD=pv.clone().add(V(-.13,.08,0));if(sube>0&&segunda)agarra(VASO,-1,V(-.05,.085,0),0,0,-.05*sube);vasoMano=sube>0
  mI=lerpV(reposoI,V(.34,1.12,.3),e(t,.9,1.4)*(1-e(t,2.6,3)));mirar=V(0,1.45,3)}
 // remojo: cuchara del frasco al bol, dos veces
 else if(t<hora+.9){mirar=SITIO.bolA.clone().add(V(0,0,0))
  const ciclo=(ta)=>{const u1=f(t,ta,ta+.45),u2=f(t,ta+.45,ta+.9),u3=f(t,ta+.9,ta+1.25),inc=e(t,ta+.95,ta+1.2)
   const sobreFr=SITIO.frasco.clone().add(V(0,.29,0)),sobreBol=SITIO.bolA.clone().add(V(0,.27,0))
   if(t<ta)return null;if(u1<1)return {m:lerpV(reposoI,sobreFr,u1),llena:u1>.8,inc:0};if(u2<1)return {m:lerpV(sobreFr,sobreBol,u2),llena:true,inc:0}
   return {m:sobreBol,llena:u3<.5,inc}}
  const c=t<ses1+1.3?ciclo(ses1-.55):ciclo(ses1+1.3)
  if(c){mI=c.m.clone();if(segunda){CUCHARA.rotation.set(-.2,0,-.15-1.3*c.inc);CUCHARA.position.copy(palma(1));CUCHARA.translateY(-.135)}CUCH_SES.visible=c.llena}
  if(t>hora+.2)mI=lerpV(mI,reposoI,f(t,hora+.2,hora+.6))}
 // plátano en rodajas a la licuadora
 const boca=SITIO.lic.clone().add(V(0,.47,0))
 const tramo=(a,b)=>t>=a&&t<b
 if(tramo(tPlat-.6,tSes-.4)){mirar=boca.clone();const u=f(t,tPlat-.6,tPlat),v=f(t,tPlat+1.6,tSes-.4)
  mD=lerpV(reposoD,SITIO.platano.clone().add(V(-.1,.08,0)),u);if(u>=1)mD=lerpV(SITIO.platano.clone().add(V(-.1,.08,0)),boca.clone().add(V(-.27,.03,.03)),f(t,tPlat,tPlat+.5))
  if(t>=tPlat&&segunda){agarra(PLATANO,-1,V(-.06,.035,0),0,0,-.9)}if(t>=tPlat){PLATANO.scale.set(max(.05,1-f(t,tPlat+.5,tPlat+1.6)*.95),1,1)}
  if(v>0)mD=lerpV(mD,reposoD,v)}
 if(t>=tSes-.4)PLATANO.visible=false;else PLATANO.visible=!lab
 // sésamo remojado: el bol se vacía en la licuadora
 if(tramo(tSes-.5,tAve-.3)){mirar=boca.clone();const u=f(t,tSes-.5,tSes),inc=e(t,tSes+.1,tSes+.5)*(1-e(t,tSes+.8,tSes+1))
  libresI=['bol'];const agarreB=SITIO.bolA.clone().add(V(.16,.1,0)),sobreJ=boca.clone().add(V(.29,.02,0)),ida=f(t,tSes-.5,tSes-.25),va=f(t,tSes-.25,tSes),vuelta=f(t,tSes+1,tAve-.3)
  mI=lerpV(reposoI,agarreB,ida);if(va>0)mI=lerpV(agarreB,sobreJ,va);if(vuelta>0)mI=lerpV(sobreJ,agarreB,min(1,vuelta*1.6));if(vuelta>.62)mI=lerpV(agarreB,reposoI,(vuelta-.62)/.38)
  if(segunda&&ida>=1&&vuelta<.62)agarra(BOLA,1,V(.1,.07,0),0,0,1.4*inc)}
 // avena con la cuchara
 if(tramo(tAve-.4,tLec-.3)){mirar=boca.clone();const u=f(t,tAve-.4,tAve+.1),w=f(t,tAve+.1,tAve+.5),inc=e(t,tAve+.55,tAve+.8)
  const sobreAv=SITIO.avena.clone().add(V(0,.2,0));mD=lerpV(reposoD,sobreAv,u);if(w>0)mD=lerpV(sobreAv,boca.clone().add(V(-.2,.08,0)),w)
  if(segunda){CUCHARA.rotation.set(-.2,0,.15+1.3*inc);CUCHARA.position.copy(palma(-1));CUCHARA.translateY(-.135)}CUCH_AVE.visible=inc<.5;if(t>tAve+.9)mD=lerpV(mD,reposoD,f(t,tAve+.9,tLec-.3))}
 // leche: inclinar el cartón
 if(tramo(tLec-.9,tLic-.1)){mirar=boca.clone();const u=f(t,tLec-.9,tLec-.3),inc=e(t,tLec-.3,tLec+.1)*(1-e(t,tLec+1.3,tLec+1.6))
  const agarreL=SITIO.leche.clone().add(V(.1,.12,0)),sobre=boca.clone().add(V(.25,.04,.03)),ida=f(t,tLec-.9,tLec-.65),va=f(t,tLec-.65,tLec-.3),vuelta=f(t,tLec+1.6,tLic-.1)
  mI=lerpV(reposoI,agarreL,ida);if(va>0)mI=lerpV(agarreL,sobre,va);if(vuelta>0)mI=lerpV(sobre,agarreL,min(1,vuelta*1.6));if(vuelta>.62)mI=lerpV(agarreL,reposoI,(vuelta-.62)/.38)
  if(segunda&&ida>=1&&vuelta<.62)agarra(LECHE,1,V(.04,.11,0),0,0,1.6*inc)}
 // licuar: tapa y botón
 const tapada=e(t,tLic-.35,tLic)
 if(t>=tLic-.6&&t<cierre){TAPA.position.lerpVectors(SITIO.lic.clone().add(V(-.17,0,-.19)),SITIO.lic.clone().add(V(0,.461,0)),tapada)
  if(t<tLic+.3)mI=lerpV(reposoI,TAPA.position.clone().add(V(.03,.12,.02)),f(t,tLic-.6,tLic-.3)*(1-f(t,tLic,tLic+.3)))
  if(t>=tLic-.1&&t<tLic+.4)mD=lerpV(reposoD,SITIO.lic.clone().add(V(-.02,.12,.24)),f(t,tLic-.1,tLic+.1)*(1-f(t,tLic+.2,tLic+.4)));mirar=SITIO.lic.clone().add(V(0,.3,0))}
 // cierre: enseña el vaso
 if(t>=cierre){hablando=1;const sube=e(t,cierre+.2,cierre+.9);const pv=SITIO.vaso.clone().lerp(V(-.17,1.2,.56),sube);mD=lerpV(reposoD,pv.clone().add(V(-.13,.08,0)),min(1,f(t,cierre,cierre+.2)+sube));if(sube>0&&segunda)agarra(VASO,-1,V(-.05,.085,0));vasoMano=sube>0
  mI=lerpV(reposoI,V(.34,1.12,.3),e(t,cierre+1.2,cierre+1.7)*(1-e(t,cierre+4,cierre+4.5)));mirar=V(0,1.45,3);LIC.visible=true}
 if(vasoMano)libresD.push('vaso');mI=fuera(mI,1,libresI);mD=fuera(mD,-1,libresD)
 if(!lab&&!segunda){RG.brazo(1,mI);RG.brazo(-1,mD,V(-.55,-1,-.35));HOMBRE.updateWorldMatrix(true,true)
  for(let it=0;it<3;it++){const a=fuera(mI,1,libresI,puntaReal(1)),b=fuera(mD,-1,libresD,puntaReal(-1));if(a.distanceTo(mI)+b.distanceTo(mD)<.003)break;mI=a;mD=b;RG.brazo(1,mI);RG.brazo(-1,mD,V(-.55,-1,-.35));HOMBRE.updateWorldMatrix(true,true)}HOMBRE.updateWorldMatrix(true,true);RG.mira(mirar);if(hablando){RG.giro('Head',V(1,0,0),.03*sin(t*7.3)*sin(t*2.1));RG.giro('Head',V(0,0,1),.02*sin(t*3.1))}}
 window._foco=(mI.distanceTo(reposoI)>mD.distanceTo(reposoD)?mI:mD).clone();window._actividad=max(mI.distanceTo(reposoI),mD.distanceTo(reposoD))
 return lv0}
 let lv0=0;poseYObjetos(false);if(!lab){HOMBRE.updateWorldMatrix(true,true);poseYObjetos(true)}
 // ---- contenido de la licuadora
 const enJarra=t>=tPlat+.5
 RODAJAS.forEach((r,i)=>{const tt=tPlat+.55+i*.11,u=f(t,tt,tt+.3);r.m.visible=t>=tt&&!lab&&t<fLic;if(!r.m.visible)return
  r.m.position.set(r.dx*u,mix(.45,r.h,u*u),r.dz*u);r.m.rotation.set(r.rx*u,0,r.rz*u)})
 caerJ(SES_J,0,90,t,tSes+.2,tSes+.75,.045,.03,.03);caerJ(AVE_J,0,70,t,tAve+.6,tAve+.95,.05,.04,.03)
 const disolver=1-e(t,tLic+.1,fLic-.1);SES_J.visible=AVE_J.visible=t<fLic&&!lab;SES_J.scale.setScalar(disolver);AVE_J.scale.setScalar(disolver)
 const lv=.03*e(t,tSes+.3,tSes+.8)+.13*e(t,tLec-.1,tLec+1.4)+.03*e(t,tLic,fLic)
 nivel(t>=cierre?0:lv);liqMat.color.set(0xf4f1ea).lerp(new T.Color(0xead7a4),e(t,tLic+.1,fLic));liqMat.opacity=t<tLec?.45:mix(.55,.97,e(t,tLic,fLic))
 const lic=t>=tLic&&t<fLic;JARRA.position.set(lic?.003*sin(t*90):0,.15+(lic?.002*sin(t*70):0),lic?.003*cos(t*80):0);cuchillas.rotation.y=lic?t*80:0;boton.material.emissive.set(lic?0x5fa030:0x000000)
 TAPA.position.x+=lic?JARRA.position.x:0
 // sésamo en el bol de remojo
 {let k=0;const n=SES_B.userData.n;for(let i=0;i<n;i++){const ta=i<n/2?ses1-.55+1.0:ses1+1.3+1.0,tt=ta+(i%40)*.006,u=f(t,tt,tt+.3),vac=t>=tSes+.4
   if(t<tt||vac)tmp.scale.setScalar(0);else{const q=SES_B.userData.q[i],a=q[0]*6.283,r=.06*Math.sqrt(q[1]);tmp.position.set(cos(a)*r*u,mix(.16,.007+.004*q[2],u*u),sin(a)*r*u);tmp.scale.set(.0042,.0018,.0028);tmp.rotation.set(0,q[3]*6,0)}
   tmp.updateMatrix();SES_B.setMatrixAt(i,tmp.matrix)}SES_B.instanceMatrix.needsUpdate=true;agua.visible=t<tSes+.6}
 // chorro de leche
 if(!window._chorro){window._chorro=malla(S,new T.CylinderGeometry(.006,.009,1,12),mat(0xf6f3ea,{roughness:.2}),0,0,0);window._chorro.castShadow=false}
 {const ch=window._chorro,on=t>tLec-.05&&t<tLec+1.4&&!lab;ch.visible=on;if(on){const top=LECHE.localToWorld(V(-.04,.2,0)),bot=SITIO.lic.clone().add(V(.02,.15+.05+lv,0));const d=bot.clone().sub(top);ch.position.copy(top).addScaledVector(d,.5);ch.scale.set(1,d.length(),1);ch.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}}
 // ---- luz de ventana: pasa una hora
 sol.intensity=2.6*(1-.45*sin(pi*f(t,hora,hora+.9)));sol.position.x=-2.6+1.5*sin(pi*f(t,hora,hora+.9))
 // ---- cámara de la cocina
 const cam=(p,l)=>{C.position.copy(p);C.lookAt(l)}
 const fx=(a,b,u)=>a.clone().lerp(b,ease(u))
 if(!lab){C.fov=38
  if(t<t1-3.3)cam(fx(V(.1,1.42,2.35),V(.05,1.36,1.85),f(t,0,t1-3.3)),V(0,1.22,.2))
  else if(t<t1-.1){const X=panX(t);cam(V(X*1.1,1.13,1.02),V(X,TOP+.08,.38))}
  else if(t<hora)cam(fx(V(.62,1.22,1.1),V(.55,1.18,.95),f(t,t1,hora)),V(.42,TOP+.1,.38))
  else if(t<tPlat-.6)cam(V(.45,1.25,1.3),V(.3,1.05,.3))
  else if(t<tLic+.45){const u=f(t,tPlat-.6,tLic+.45),act=cl(window._actividad/.25),X=mix(.02,mix(.02,window._foco.x,.35),act);cam(V(X+mix(-.15,.15,u),1.8,mix(2.45,2.3,u)),V(X,1.1,.38))}
  else if(t<fLic+.1)cam(fx(V(.14,1.2,1.3),V(.06,1.18,1.12),f(t,tLic+.45,fLic)),V(.02,1.06,.4))
  else cam(fx(V(-.05,1.42,2.1),V(0,1.37,1.75),f(t,cierre,D.total)),V(0,1.22,.2))}
 // ---- laboratorio
 if(lab){RG2.reposo();const flex=e(t,s09+.4,s09+1.2)*(1-e(t,bE-.6,bE))*(.75+.25*sin((t-s09)*2.2))
  RG2.brazo(1,RX.localToWorld(V(.25,.95,.08)));RG2.brazo(-1,RX.localToWorld(V(mix(-.25,-.3,flex),mix(.95,1.36,flex),mix(.08,.18,flex))),V(-.4,-1,-.6))
  const ph=t<s08?0:t<s09?1:2,brilloH=ph===0?.5+.5*sin(t*6):0,brilloM=ph===2?.6+.4*sin(t*5):0
  hueso.emissive.set(0x2a2410).lerp(new T.Color(0xfff2b0),ph===0?.35+.3*brilloH:ph===1?.15:.05)
  MUSCULOS.forEach((m,i)=>{const esBrazo=i<2,act=ph===2&&esBrazo;m.material.emissive.set(0x330808).lerp(new T.Color(0xff5a3c),act?.3+.4*brilloM:ph===1?.2+.2*sin(t*8+i):.05);const k=i===0?1+.35*flex:1;m.scale.copy(m.userData.s0);m.scale.x*=k;m.scale.z*=k;m.material.transparent=ph===0;m.material.opacity=ph===0?.22:1;m.material.depthWrite=ph!==0})
  P2.piel.material.emissive=new T.Color(ph===1?0x1a3a66:0x000000).multiplyScalar(ph===1?.5+.5*sin(t*6):1)
  // partículas del vaso al objetivo
  const obj=ph===0?pos(P2.b.LeftLeg).add(V(0,0,.03)):ph===1?pos(P2.b.Spine01):pos(HUESOS[5]||P2.b.RightArm);if(ph===2)obj.copy(pos(P2.b.RightArm).lerp(pos(P2.b.RightForeArm),.5))
  const org=VASO_LAB.getWorldPosition(V()).add(V(0,.25,0)),colP=[0xffffff,0xf6d55c,0xb69cff][ph]
  PART.forEach((o,i)=>{const u=((t*.55+i/PART.length)%1),ctrl=org.clone().lerp(obj,.5).add(V(0,.45,.3));const a=org.clone().lerp(ctrl,u),b=ctrl.clone().lerp(obj,u);o.position.copy(a.lerp(b,u));o.material.color.set(colP);o.scale.setScalar(.008*(1-.5*u)*(ph===1&&i%2?1.4:1))})
  VASO_LAB.rotation.y=t*.6;POLVO.rotation.y=t*.05
  const cuerpo=RX.position;C.fov=36
  let p,l
  if(ph===0){const u=f(t,bS,bS+1.6);p=V(.4,1.1,2.9).lerp(V(.42,.62,1.05),ease(f(t,bS+1,s08)));l=V(0,1.0,0).lerp(V(.12,.52,0),ease(f(t,bS+1,s08)))}
  else if(ph===1){const a=(t-s08)*.18;p=V(sin(a)*2.9+.2,1.15,cos(a)*2.9);l=V(0,.95,0)}
  else{const u=ease(f(t,s09,s09+2));p=V(.3,1.25,2.6).lerp(V(-.55,1.33,.95),u);l=V(0,1.0,0).lerp(V(-.27,1.22,.05),u)}
  C.position.copy(LAB.localToWorld(p));C.lookAt(LAB.localToWorld(l))}
 C.updateProjectionMatrix()
 // ---- etiquetas
 for(const k in CH)CH[k].visible=false;barra2.visible=false;[icGuardar,icEnviar,txGuardar,txEnviar,opA,opB].forEach(m=>m.visible=false)
 const pres=[0,.3,.6,.84].map(u=>t1-3.3+u*3.2);['avena','platano','ajonjoli','leche'].forEach((k,i)=>muestra(CH[k],t,pres[i],i<3?pres[i+1]:t1-.1))
 muestra(CH['2ses'],t,ses1,hora);muestra(CH.hora,t,hora,tPlat-.5);if(t>=hora&&t<tPlat-.5){barra2.visible=true;const w=520*f(t,hora,hora+.85);barra2.scale.x=max(1,w);barra2.position.set(540-260+w/2,1920-1630,0)}
 muestra(CH['1plat'],t,PW('s04a',5),tSes-.3);muestra(CH.sesrem,t,tSes,tAve-.2);muestra(CH['2ave'],t,tAve,tLec-.4);muestra(CH.vaso,t,tLec-.3,tLic-.2)
 muestra(CH.min,t,tLic,fLic+.1);if(t>=tLic&&t<fLic+.1){barra2.visible=true;const w=520*f(t,tLic,fLic);barra2.scale.x=max(1,w);barra2.position.set(540-260+w/2,1920-1630,0)}
 muestra(CH.calcio,t,PW('s07a',5),s08);muestra(CH.huesos,t,PW('s07b',8),s08)
 muestra(CH.energia,t,PW('s08b',3),s09)
 muestra(CH.potasio,t,PW('s09a',4),bE);muestra(CH.musculos,t,PW('s09a',7),bE);muestra(CH.decima,t,PW('s09b',6),VZ('s09c').s)
 const gu=PW('s10b',0),ma=PW('s10b',2);muestra(icGuardar,t,gu,VZ('s10c').s);muestra(txGuardar,t,gu,VZ('s10c').s);muestra(icEnviar,t,ma,VZ('s10c').s);muestra(txEnviar,t,ma,VZ('s10c').s)
 if(t>=gu&&t<VZ('s10c').s)icGuardar.material.color.setScalar(1);muestra(opA,t,PW('s10c',3),1e9);muestra(opB,t,PW('s10c',5),1e9)
 // ---- dibujar
 R.autoClear=true;R.render(S,C);R.autoClear=false;R.clearDepth();R.render(HUD,HC);R.autoClear=true
 return R.domElement.toDataURL('image/jpeg',.93).split(',')[1]}
window.ready=true
