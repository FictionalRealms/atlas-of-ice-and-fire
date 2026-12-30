import {createInset} from './inset.js';
import {View,clamp,reduced,angle,distance} from './view.js';
import {Terrain} from './terrain.js';
import {Relief} from './renderer.js';
import {FlatMap} from './flat.js';
import {Lettering} from './lettering.js';
import {places,journeys,wall} from './geography.js';
import {bindNavigation} from './navigation.js';
import {tool,icon,compass,escape,nice} from './icons.js';
import {createPanels} from './panels.js';
const get=id=>document.getElementById(id);
const map=get('map'),canvas=get('relief'),query=get('query'),pane=get('pane'),modal=get('modal'),tips=get('tooltip'),rose=get('compass');
const mobile=()=>innerWidth<=720&&!(innerWidth>=540&&innerHeight<=510);
const load=(key,dflt)=>{try{return JSON.parse(localStorage.getItem('knownWorld.'+key))??dflt}catch{return dflt}};
const save=(key,v)=>{try{localStorage.setItem('knownWorld.'+key,JSON.stringify(v))}catch{}};
const byId=new Map(places.map(p=>[p.id,p]));
const names=new Map(places.map(p=>[p.name,p]));
const baseOptions={inset:false,motion:!reduced.matches,political:false,night:false,grid:true,ships:true,buildings:true,roads:true,labels:true,places:true,regions:true,heraldry:false,bookmarks:true};
const opt={...baseOptions,...load('layers',{}),active:null,hot:null,saved:load('saved',[]),unit:load('unit','mi'),lowPower:false,journey:null,ruler:null};
const wallLength=wall.slice(1).reduce((n,point,i)=>n+distance(wall[i],point),0);
const miles=300/wallLength;
function format(d){const n=d*miles*(opt.unit==='km'?1.609344:1);return Math.round(n).toLocaleString('en-US')+' '+opt.unit}
let noticeTimer;
function notify(msg,ms=2700){
 const el=get('message');el.textContent=msg;el.hidden=false;
 clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.hidden=true,ms)
}
function controls(){
 get('magnify').innerHTML=icon('search',21,1.7);
 get('cancelSearch').innerHTML=icon('close',20);
 get('dock').innerHTML=['Places','Houses','Journeys','Layers','Measure'].map(n=>'<button data-do="'+n.toLowerCase()+'" aria-controls="pane" aria-expanded="false">'+icon(n.toLowerCase(),22,1.55)+'<span>'+n+'</span></button>').join('');
 get('top').innerHTML=tool('saved','Saved places','saved')+tool('night',opt.night?'Daylight':'Moonlight',opt.night?'sun':'moon','wide')+tool('fullscreen','Full screen','expand','wide')+tool('about','About the atlas','info');
 get('zoom').innerHTML=tool('in','Zoom in  +','plus','',23)+tool('out','Zoom out  −','minus','',23);
 get('view').innerHTML='<button class="tool mode" data-do="dimension" data-tip="Switch to overhead view" aria-label="Switch to overhead view">3D</button>'+tool('home','Reset view  H','target','',22);
 rose.innerHTML=compass();
 get('keyTip').innerHTML=icon('info',16)+'<span>Controls</span>';
}
function tooltip(){
 let current=null;
 const hide=()=>{tips.hidden=true;current=null};
 document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse')return;
  const b=e.target.closest('[data-tip]');if(!b){hide();return}
  if(b===current)return;
  current=b;tips.textContent=b.dataset.tip;tips.hidden=false;
  const r=b.getBoundingClientRect(),v=tips.getBoundingClientRect();
  const y=r.top<70?r.bottom+9:r.top-v.height-9;
  tips.style.left=clamp(r.left+(r.width-v.width)/2,8,innerWidth-v.width-8)+'px';
  tips.style.top=y+'px'
 });
 document.addEventListener('pointerout',e=>{if(!e.relatedTarget)hide()});
 document.addEventListener('pointerdown',hide,true);document.addEventListener('keydown',hide);
 window.addEventListener('blur',hide)
}
async function init(){
 controls();tooltip();
 const terrain=await new Terrain().load();
 await Promise.allSettled(['500 20px Garamond','600 18px Garamond','italic 500 20px Garamond','600 20px Cinzel','500 20px Cinzel','400 16px AtlasSans'].map(f=>document.fonts.load(f)));
 const view=new View(innerWidth,innerHeight,terrain);
 let ink=new Lettering(get('ink'),places,wall),map3,dirty=true,ui=null;
 const redraw=()=>{dirty=true};
 function fallback(err){
  console.warn('Using the overhead relief map',err?.message||err);
  const c=document.createElement('canvas');c.id='relief';get('relief').replaceWith(c);
  map3=new FlatMap(c,terrain,redraw);view.allow3d=false;
  view.set(view.home(true));map3.resize(innerWidth,innerHeight,devicePixelRatio);
  document.querySelector('[data-do=dimension]').hidden=true;redraw()
 }
 try{map3=new Relief(canvas,terrain,places,wall,redraw);opt.lowPower=!!map3.software;if(map3.software)opt.motion=false}
 catch(err){fallback(err)}
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(view.allow3d){fallback('WebGL context lost');notify('Switched to overhead view. Reload to try 3D again.',4600)}});
 function resize(){
  const home=view.home(),onHome=Math.abs(view.s.size-home.size)<.02&&Math.abs(view.s.x-home.x)<.02;
  view.updateSize(innerWidth,innerHeight);if(onHome)view.set(view.home());
  map3.resize(innerWidth,innerHeight,devicePixelRatio);ink.resize(innerWidth,innerHeight,devicePixelRatio);
  ui?.resize?.();redraw()
 }
 window.addEventListener('resize',resize);resize();
 const visible=()=>document.documentElement.style.setProperty('--visible',(window.visualViewport?.height||innerHeight)+'px');
 window.visualViewport?.addEventListener('resize',visible);visible();
 function home(){
  ui?.reset();view.fly(view.home(),960);redraw()
 }
 const dimension=document.querySelector('[data-do=dimension]');
 function flat(){
  if(!view.allow3d)return;
  const top=view.s.tilt<2;
  const a=view.s,from=view.home(!top?false:true),to=view.home(!top);
  if(Math.abs(a.size-from.size)<.1&&Math.abs(a.x-from.x)<.2&&Math.abs(a.y-from.y)<.25){
   view.fly(to,700,false)
  }else{
   const tilt=top?39:0;
   const size=clamp(a.size*Math.cos(tilt*Math.PI/180)/Math.cos(a.tilt*Math.PI/180),2.8,Math.max(a.size*1.38,10));
   const z=top?.94*terrain.at(a.x,a.y):0;
   view.fly({...a,tilt,size,z:z*clamp((24-size)/17,0,1)},700,false)
  }
  redraw()
 }
 function night(){
  opt.night=!opt.night;ui.saveOptions();redraw()
 }
 function updateMode(){
  const text=view.s.tilt>=2?'3D':'2D';
  if(dimension.textContent!==text){
    dimension.textContent=text;
    dimension.dataset.tip=text==='3D'?'Switch to overhead view':'Switch to 3D relief';
    dimension.setAttribute('aria-label',dimension.dataset.tip)
  }
  const n=document.querySelector('[data-do=night]'),title=opt.night?'Daylight':'Moonlight';
  if(n.dataset.tip!==title){n.dataset.tip=title;n.setAttribute('aria-label',title);n.innerHTML=icon(opt.night?'sun':'moon',21)}
 }
 function units(){
  opt.unit=opt.unit==='mi'?'km':'mi';save('unit',opt.unit);ui.updateUnits?.();redraw()
 }
 const ctx={get,view,opt,terrain,redraw,drawApproach:(approach,config,t)=>map3.draw(approach,config,t,true),places,journeys,byId,names,load,save,format,miles,notify,query,modal,pane,mobile,home,flat,night,units,baseOptions,full,renderer:()=>map3.renderer};
 ui=createPanels(ctx);
 const inset=createInset(ctx,()=>ui.onMove());
 let drag=bindNavigation(map,view,{
  redraw,deep:(...a)=>ui.deep(...a),measuring:()=>!!opt.ruler,dismiss:()=>ui.dismiss(),dragged:()=>{opt.hot=null;ui.onMove()},
  hover(x,y){
   if(opt.ruler){opt.ruler.trace=x<0?null:view.hit(x,y);redraw()}
   const p=ink.hit(x,y);let key=p?.id||null;
   if(key!==opt.hot){opt.hot=key;redraw()}
   map.classList.toggle('hot',!!p)
  },
  tap(x,y){const p=ink.hit(x,y);return ui.tap(p,view.hit(x,y))}
 });
 async function full(){
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
   else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();
   else document.body.classList.toggle('clean')
  }catch{document.body.classList.toggle('clean')}
 }
 document.addEventListener('fullscreenchange',()=>{
   const b=document.querySelector('[data-do=fullscreen]'),active=document.fullscreenElement;
   b.innerHTML=icon(active?'collapse':'expand',21);b.dataset.tip=active?'Exit full screen':'Full screen';b.setAttribute('aria-label',b.dataset.tip)
 });
 const closer=f=>{
  if(ui.deep(f))return;
  const p=byId.get(opt.active);
  if(p&&!opt.journey&&!opt.ruler&&view.s.size<16){
   const [x,y]=view.project(...p.xy,view.lifted(...p.xy));
   if(x>0&&y>0&&x<view.w&&y<view.h){view.zoom(f,x,y);return}
  }
  view.zoom(f)
 };
 const cmds={in:()=>closer(.69),out:()=>view.zoom(1/.69),north:()=>view.turn(0,view.s.tilt),home,dimension:flat,fullscreen:full,night,units};
 document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');
  if(!b||b.disabled)return;
  const cmd=b.dataset.do;
  if(Object.hasOwn(cmds,cmd))cmds[cmd]();
  else ui.command(cmd,b);
  redraw()
 });
 window.addEventListener('keydown',e=>{
   if(e.metaKey||e.ctrlKey||e.altKey||e.defaultPrevented||modal.open||ui.visiting())return;
   if(e.key==='Escape'&&document.body.classList.contains('clean')){document.body.classList.remove('clean');return}
   if(ui.key(e)){e.preventDefault();redraw();return}
   if(/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
   const s=view.s,k=e.key.toLowerCase();
   if(k==='+'||k==='=')closer(.73);
   else if(k==='-'||k==='_')view.zoom(1/.73);
   else if(k==='h'||e.key==='Home')home();
   else if(k==='q'||k==='e')view.turn(s.bearing+(k==='q'?-16:16),s.tilt,225);
   else if(k==='w'||k==='s')view.turn(s.bearing,clamp(s.tilt+(k==='w'?9:-9),0,65),225);
   else if(k==='n')view.turn(0,s.tilt);
   else if(k==='3')flat();
   else if(k==='m'&&!opt.flight)ui.command('layer.inset',map);
   else if(k==='f')full();
   else if(k.startsWith('arrow')){
    const dx=k==='arrowleft'?1:k==='arrowright'?-1:0,dy=k==='arrowup'?1:k==='arrowdown'?-1:0;
    view.fly(view.anchor(s,[s.x,s.y],view.w/2+dx*105,view.h/2+dy*105,s.z),185,false)
   }else return;
   e.preventDefault();redraw()
 });
 function hud(){
  rose.firstElementChild.style.transform='rotate('+view.s.bearing+'deg)';
  const want=(mobile()?72:115)*miles*(opt.unit==='km'?1.609344:1)/view.ppu;
  const power=Math.pow(10,Math.floor(Math.log10(want))),val=[1,1.5,2,2.5,3,4,5,6,8,10].map(x=>x*power).sort((a,b)=>Math.abs(a-want)-Math.abs(b-want))[0];
  get('rule').style.width=(mobile()?72:115)*val/want+'px';get('unitLabel').textContent=val.toLocaleString('en-US')+' '+opt.unit;
  updateMode()
 }
 let lastDraw=0,lastMove=-1,start=true,lastAct=0,lost=false;
 function render(now){
  if(document.hidden||ui.visiting()&&!start){requestAnimationFrame(render);return}
  const flying=view.tick(now);ui.frame(now);
  if(lastMove!==view.moveId)lastAct=now;
  const moving=flying||drag()||now-lastAct<140;
  const need=dirty||lastMove!==view.moveId;
  if(need||opt.motion&&now-lastDraw>60||lost&&!moving){
    dirty=false;lost=moving;lastDraw=now;lastMove=view.moveId;
    const config=opt.flight?{...opt,buildings:true,political:false,territory:0,grid:false,roads:false,active:opt.flight.place.id}:opt;
    try{map3.draw(view,config,now,moving)}catch(err){if(view.allow3d)fallback(err);else throw err}
    inset();ui.cue();ink.draw(view,opt,now);hud();
    if(start){
     start=false;
     requestAnimationFrame(()=>{
      get('loading').classList.add('loaded');setTimeout(()=>get('loading').hidden=true,480);
     })
    }
  }
  requestAnimationFrame(render)
 }
 ui.ready();
 requestAnimationFrame(render)
}
init().catch(e=>{
 console.error(e);
 get('loadState').innerHTML='<p>The map could not finish loading.</p><button class="primary">Try again</button>';
 get('loadState').querySelector('button').onclick=()=>location.reload()
})
