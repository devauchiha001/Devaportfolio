import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
const canvas=document.querySelector('canvas'), btn=document.querySelector('#reset'), still=document.querySelector('.object img'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
const pause=document.querySelector('#pause'),orb=document.querySelector('.orb');
let paused=reduce.matches,angle=0;
const quiet=()=>paused;
function motion(){
 document.documentElement.classList.toggle('paused',paused);
 pause.textContent=paused?'Resume motion':'Pause motion';
 pause.setAttribute('aria-pressed',String(paused));
 window.dispatchEvent(new Event('scroll'));
}
pause.onclick=()=>{paused=!paused;motion()};
reduce.addEventListener('change',()=>{paused=reduce.matches;motion()});
motion();
function spin(){
 const r=orb.getBoundingClientRect();
 const theta=angle+(quiet()?0:Math.max(-35,Math.min(35,(innerHeight/2-r.top-r.height/2)*.09)));
 orb.style.setProperty('--angle',theta+'deg');
 document.querySelector('.roller').style.transform='translateY('+(-100*Math.min(2,Math.floor(scrollY/(innerHeight*.17+1)))*(quiet()?0:1))+'%)';
}
document.querySelector('#turn').onclick=()=>{angle+=45;orb.style.transform='perspective(900px) rotateY('+ (angle%90?8:-8)+'deg)';spin()};
window.addEventListener('scroll',spin,{passive:true});spin();
const pictures=document.querySelectorAll('.visual img');
function fallback(){canvas.hidden=true;still.hidden=false;btn.hidden=true;document.querySelector('.hint').hidden=true}
function start(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 const world=new T.Scene(),camera=new T.OrthographicCamera(-3,3,3,-3,.1,60);
 camera.position.z=10;
 const group=new T.Group();world.add(group);
 const env=document.createElement('canvas');env.width=1024;env.height=512;
 const ctx=env.getContext('2d'),g=ctx.createLinearGradient(0,0,150,512);
 [ [0,'#fff'],[.26,'#eee'],[.32,'#343438'],[.42,'#090910'],[.5,'#aaa'],[.62,'#eee'],[.8,'#353538'],[1,'#ddd'] ].forEach(([i,c])=>g.addColorStop(i,c));
 ctx.fillStyle=g;ctx.fillRect(0,0,1024,512);
 for(const x of [88,260,610,811]){ctx.fillStyle='#fff';ctx.fillRect(x,0,55,410);ctx.fillStyle='#111';ctx.fillRect(x+55,0,72,490)}
 const map=new T.CanvasTexture(env);map.mapping=T.EquirectangularReflectionMapping;map.colorSpace=T.SRGBColorSpace;world.environment=map;
 const silver=new T.MeshStandardMaterial({color:0xe0e0de,roughness:.24,metalness:.91});
 const orange=new T.MeshStandardMaterial({color:0xff4804,roughness:.26,metalness:.22});
 const geo=new RoundedBoxGeometry(3.18,.133,3.18,3,.062);
 const plates=Array.from({length:17},(_,i)=>{const m=new T.Mesh(geo,i>=6&&i<=8?orange:silver);group.add(m);return m});
 const light=new T.DirectionalLight(0xffffff,2.2);light.position.set(-2,6,4);world.add(light);
 let yaw=0,pitch=0,x=0,y=0,drag=null,raf=0;
 function draw(){
  raf=0;
  const p=quiet()?0:Math.min(1,scrollY/innerHeight);
  for(const el of pictures){const r=el.getBoundingClientRect();el.style.setProperty('--dy',quiet()?'0px':Math.max(-14,Math.min(14,(innerHeight/2-r.top-r.height/2)*.055))+'px')}
  if(canvas.getBoundingClientRect().bottom<0)return;
  plates.forEach((m,i)=>{m.position.y=(i-8)*(.177+p*.19);m.rotation.y=(i-8)*(.084+.09*p)});
  group.scale.setScalar(1-.26*p);group.rotation.set(.51+pitch+y,.53+yaw+x+p*1.7,-.29+p*.35,'ZXY');
  renderer.render(world,camera);still.hidden=true
 }
 function queue(){if(!raf)raf=requestAnimationFrame(draw)}
 function size(){const n=Math.min(1400,Math.ceil(canvas.clientWidth*Math.min(devicePixelRatio,2)));renderer.setSize(n,n,false);queue()}
 canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]});
 canvas.addEventListener('lostpointercapture',()=>drag=null);
 window.addEventListener('pointermove',e=>{
 if(drag){yaw=drag[2]+(e.clientX-drag[0])*.012;pitch=drag[3]+(e.clientY-drag[1])*.009;btn.hidden=false}
 else if(!quiet()&&e.pointerType==='mouse'){x=(e.clientX/innerWidth-.5)*.32;y=(e.clientY/innerHeight-.5)*.23}
 else return;
 queue()});
 function reset(){yaw=pitch=x=y=0;btn.hidden=true;queue()}
 canvas.onkeydown=e=>{if(e.key==='Home'){e.preventDefault();reset();return}
 if(!e.key.startsWith('Arrow'))return;e.preventDefault();yaw+=.25*((e.key==='ArrowRight')-(e.key==='ArrowLeft'));pitch+=.25*((e.key==='ArrowDown')-(e.key==='ArrowUp'));btn.hidden=false;queue()};
 btn.onclick=reset;window.addEventListener('resize',size);window.addEventListener('scroll',queue,{passive:true});reduce.addEventListener('change',reset);
 canvas.addEventListener('webglcontextlost',fallback);size();draw()
}
try{start()}catch(e){console.error(e);fallback()}
