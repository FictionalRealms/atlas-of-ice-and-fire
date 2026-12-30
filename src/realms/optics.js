import {clamp,lerp,rad,S,C,mix} from './mesh.js';
import {heightSurvey,clearance,liftCamera} from './clearance.js';
import {LocalView,readPlates,lookAt} from './lens.js';
import {pointLabels} from './pins.js';
import {visits,workshops} from './index.js';
import {colourNotes} from './catalogue.js';
import {angle,reduced,View} from '../view.js';

const between=(arr,b)=>Math.hypot(arr[0]-b[0],arr[1]-b[1],arr[2]-b[2]);
const ease=t=>t*t*(3-2*t);
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const centre=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const clock=()=>performance.now();
const frames=()=>new Promise(r=>requestAnimationFrame(r));
// The atlas and the architectural model share the same graphics context.
// Only the visible world is drawn. The atlas camera is left where the reader put it.
export function optics(c,host,pan,announce){
 const {get,opt,redraw}=c;
 const pins=pointLabels(get('scene-pins'));
 let lens,current='',mode='',idx=0,loaded='',ticket=0,displayed=false;
 let target,pose,move,lastDraw=0,tempo=3,night=opt.night,dusk=0,resizeNeeded=false,dirty=true,swapped=false,frame=0;
 let px=0,py=0,pz=1,fit=false,xMax=0,yMax=0,xScale=1,yScale=1;
 let wheelGuard=0,survey=null,shown=null,anchor=null;
 let down=new Map(),drag=null,lastTap=null;
 const motion=()=>!reduced.matches&&!opt.lowPower&&opt.motion;
 const size=()=>[host.clientWidth||innerWidth,host.clientHeight||innerHeight];
 function station(){
  const p=visits[current].stops[idx][2].slice(),ratio=innerWidth/innerHeight;
  if(ratio<1.38){
   const f=clamp(1.38/ratio,1,2.66);
   const compound=f**.62;
   p[6]=Math.min(72,2*Math.atan(Math.tan(rad*p[6]/2)*compound)/rad);
   p[5]*=Math.pow(f,.18);
   if(current==='winterfell'&&idx===2){p[5]=53;p[4]=10}
   if(current==='the-eyrie'&&idx===2)p[5]=14;
   if(current==='dragonstone'&&idx===2)p[5]=36;
   if(current==='braavos'&&idx===2)p[5]=141;
   if(current==='castle-black'&&idx===3){p[2]=47;p[4]=22;p[5]=198}
  }
  return p
 }
 function shiftNight(value=night){night=value;dirty=true}
 const valueOfNight=()=>night?1:current==='asshai'?.27:0;
 function panorama(reset=false){
  if(mode!=='panorama'||!pan.naturalWidth)return;
  const [w,h]=size();const ratio=pan.naturalWidth/pan.naturalHeight;
  const u=Math.min(w/ratio,h),v=Math.max(w/ratio,h);
  if(reset){pz=1;fit=false;py=0;px=0}
  pz=clamp(pz,1,3.6);
  let height=fit?Math.min(u,(h-130)*.96):v*pz,width=height*ratio;
  xMax=Math.max(0,(width-w)/2);yMax=Math.max(0,(height-h)/2);
  xScale=width;yScale=height;
  if(reset)px=(.5-colourNotes[current][4])*width;
  px=clamp(px,-xMax,xMax);py=clamp(py,-yMax,yMax);
  pan.style.width=width+'px';pan.style.height=height+'px';
  pan.style.transform='translate3d('+((w-width)/2+px)+'px,'+((h-height)/2+py)+'px,0)';
  const rect=get('pan-range');
  if(rect){
   rect.style.width=Math.min(100,w/width*100)+'%';
   rect.style.height=Math.min(100,h/height*100)+'%';
   rect.style.left=Math.max(0,(-px+xMax)/width*100)+'%';
   rect.style.top=Math.max(0,(-py+yMax)/height*100)+'%'
  }
  const button=get('pan-fit');
  if(button){
   button.setAttribute('aria-pressed',String(fit));
   button.setAttribute('aria-label',fit?'Fill screen':'Show entire panorama');
   button.title=button.getAttribute('aria-label')
  }
 }
 function upsize(){
  if(!lens||!swapped)return;
  const r=lens.gpu,canvas=r.domElement;
  const cap=opt.lowPower?1040000:lens.lightweight?2390000:4950000;
  const f=Math.min(1,Math.sqrt(cap/(canvas.width*canvas.height)));
  lens.size(Math.max(4,Math.ceil(canvas.width*f)),Math.max(4,Math.ceil(canvas.height*f)));
  resizeNeeded=false
 }
 function onArc(m,goal,a){
  let step=lerp(m.from,goal,a);
  const lift=4*a*(1-a);
  step[5]+=lift*m.wide;
  step[4]=Math.min(81,step[4]+lift*m.rise);
  return m.vault?liftCamera(step,lift*m.vault):step
 }
 // Sample the planned route before moving, so the arc crests above the Wall
 // or a tower smoothly instead of snapping up when the camera reaches its face.
 function plan(m,goal){
  const d=between(m.from,goal);
  let extra=0;
  for(let i=1;i<56;i++){
   const u=i/56,p=onArc(m,goal,u);
   const lift=clearance(p,survey,clamp(d*.018,1.5,7));
   if(lift>0)extra=Math.max(extra,(lift+3.4)/(4*u*(1-u)))
  }
  if(extra>0){
   m.vault=Math.min(374,extra);m.duration+=Math.min(670,extra*2.55)
  }
  return m
 }
 function paint(t){
  if(mode!=='scene'||!lens||!swapped||document.hidden||!displayed)return;
  const dt=clamp((t-lastDraw)*.001,.001,.085);
  const playing=motion();
  if(move){
   const k=clamp((t-move.time)/move.duration,0,1);
   const a=ease(k);
   pose=onArc(move,target,a);
   if(k>=1){move=null;pose=target.slice()}
   dirty=true
  }else if(pose.some((x,i)=>Math.abs(x-target[i])>.00045)){
   pose=lerp(pose,target,playing?1-Math.exp(-dt*17):1);
   dirty=true
  }
  const nightTarget=valueOfNight();
  if(Math.abs(nightTarget-dusk)>.001){
   dusk=mix(dusk,nightTarget,playing?1-Math.exp(-dt*4.46):1);dirty=true
  }
  if(!dirty&&(!playing||t-lastDraw<(opt.lowPower?110:32)))return;
  if(playing)tempo+=dt;
  if(resizeNeeded)upsize();
  const margin=clamp(pose[5]*.093,2,23);
  shown=liftCamera(pose,clearance(pose,survey,margin));
  lens.draw(shown,tempo,dusk);lastDraw=t;dirty=false;
  pins.draw(lens.camera,current,idx,survey)
 }
 function cycle(t){
  if(!displayed||mode!=='scene')return;
  try{paint(t)}catch(e){announce('error',e);return}
  frame=requestAnimationFrame(cycle)
 }
 function release(keep=false){
  pins.reset();displayed=false;down.clear();drag=null;lastTap=null;move=null;
  cancelAnimationFrame(frame);
  if(swapped){
   get('map').prepend(lens.gpu.domElement);swapped=false;
   redraw()
  }
  if(!keep){lens?.dispose();lens=null;loaded='';survey=null;shown=null;anchor=null}
 }
 function setPose(index,fly=true,first=false){
  idx=index;anchor=null;
  const p=station();
  if(first){
   pose=p.slice();
   if(motion()&&idx===0){
    pose[5]*=1.28;pose[4]+=5;pose[3]-=7
   }
  }
  target=p;
  if(fly&&pose&&motion()){
   const d=between(pose,p);
   const turn=angle(p[3]-pose[3]);
   target[3]=pose[3]+turn;
   move=plan({from:pose.slice(),time:clock(),duration:first?1530:clamp(770+d*2+Math.abs(turn)*1.72,720,1550),wide:first?0:Math.min(113,d*.33),rise:first?0:Math.min(29,d*.26)},target);
  }else{pose=p.slice();move=null}
  dirty=true
 }
 function stop(){
  if(move){target=pose.slice();move=null}
 }
 // Hand the same camera from the map to the survey with a short descent.
 // An independent View leaves all of the reader's map settings intact.
 async function descend(renderer,key,id){
  const {view,byId,terrain,drawApproach}=c;
  const p=byId.get(id),snapshot=get('approach'),veil=get('veil');
  if(!p||!motion()||view.s.size>13.6||view.s.tilt<6||!opt.buildings)return;
  const z=view.lifted(...p.xy);
  const [cx,cy,,d]=view.project(...p.xy,z);
  if(cx<0||cy<0||cx>view.w||cy>view.h||d<=0)return;
  const approach=new View(view.w,view.h,terrain),a=view.s;
  const tilt=Math.min(64,Math.max(58,a.tilt+8));
  const goal=approach.anchor({...a,x:p.xy[0],y:p.xy[1],z,size:2.31,tilt},p.xy,view.w*.5,view.h*.618,z);
  const pen=snapshot.getContext('2d',{alpha:false});
  const mult=Math.min(renderer.domElement.width/view.w,1.47);
  snapshot.width=Math.round(view.w*mult);snapshot.height=Math.round(view.h*mult);
  const config={...opt,hot:null,active:id,political:false,grid:false,territory:0,flight:{place:p,weight:0}};
  const start=clock(),span=a.size>5?694:511;
  for(;;){
   if(ticket!==key)return;
   const t=clock(),u=clamp((t-start)/span),f=ease(u);
   approach.set({...a,x:mix(a.x,goal.x,f),y:mix(a.y,goal.y,f),z:mix(a.z,goal.z,f),tilt:mix(a.tilt,tilt,f),
     size:Math.exp(mix(Math.log(a.size),Math.log(goal.size),f))});
   config.flight.weight=f;
   drawApproach(approach,config,t);
   if(u===0||!veil.classList.contains('descending')||u===1)pen.drawImage(renderer.domElement,0,0,snapshot.width,snapshot.height);
   veil.classList.add('descending');
   if(u>=1){
    veil.classList.add('approached');
    break
   }
   await frames()
  }
 }
 // A link can record a handheld framing as well as one of the fixed stations.
 function framing(){
  const pack=values=>values.map(v=>+v.toFixed(5)).join(',');
  if(mode==='panorama'&&xScale&&yScale)return pack([px/xScale,py/yScale,fit?0:pz]);
  if(mode!=='scene'||!displayed||!pose)return '';
  return pack([...pose.slice(0,3),angle(pose[3]),...pose.slice(4),Number(night)])
 }
 function recover(encoded,dim){
  if(typeof encoded!=='string'||!encoded||encoded.length>128||!/^[\d.,-]+$/.test(encoded))return null;
  const point=encoded.split(',').map(Number);
  return point.length===dim&&point.every(Number.isFinite)?point:null
 }
 function photograph(){
  if(!shown||mode!=='scene'||!lens||!displayed)throw Error('View is loading');
  return lens.photograph(shown,tempo,dusk,opt.lowPower)
 }
 async function show(which,id,n=0,entering=false,stamp=''){
  const key=++ticket;
  release(which==='scene'&&id===loaded);
  mode=which;current=id;idx=n;
  if(which==='panorama'){
   fit=false;
   try{await pan.decode()}catch{}
   if(ticket!==key)return;
   panorama(true);
   const saved=recover(stamp,3);
   if(saved){
    fit=saved[2]===0;pz=clamp(saved[2],1,3.6);panorama();
    px=clamp(saved[0],-.5,.5)*xScale;py=clamp(saved[1],-.5,.5)*yScale;panorama()
   }
   announce('ready');return
  }
  if(which!=='scene')return;
  try{
   const renderer=c.renderer();if(!renderer)throw new Error('3D unavailable');
   if(!lens){
    if(entering){host.append(renderer.domElement);swapped=true}
    const [plates]=await Promise.all([readPlates(),entering?descend(renderer,key,id):null]);if(ticket!==key)return;
    await frames();if(ticket!==key)return;
    lens=new LocalView(renderer,plates,{lightweight:opt.lowPower||innerWidth<760||innerHeight<530||navigator.deviceMemory<=4});
   }
   host.append(renderer.domElement);swapped=true;upsize();
   if(loaded!==current){
    const world=workshops[current]();
    survey=heightSurvey(world);
    lens.focus(world);
    loaded=current
   }
   if(key!==ticket)return;
   const saved=recover(stamp,8);
   if(saved)night=!!saved[7];
   dusk=valueOfNight();tempo=3.7;
   if(saved){
    const [x,y,z,bearing,elev,radius,fov]=saved;
    pose=[clamp(x,-1360,1360),clamp(y,-1360,1360),clamp(z,0,580),angle(bearing),clamp(elev,-14,81),clamp(radius,2.7,1480),clamp(fov,8,76)];
    move=null;target=pose.slice();anchor=pose.slice()
   }else setPose(n,true,true);
   displayed=true;
   lastDraw=clock();wheelGuard=lastDraw+(entering?290:0);
   paint(lastDraw);
   if(renderer.getContext().isContextLost())throw new Error('3D was interrupted');
   if(key!==ticket)return;
   announce('ready');
   frame=requestAnimationFrame(cycle)
  }catch(e){if(ticket===key)announce('error',e)}
 }
 function reset(){
  if(mode==='scene'&&displayed)setPose(idx);
  if(mode==='panorama')panorama(true)
 }
 function zoom(factor,x=innerWidth/2,y=innerHeight/2){
  if(mode==='panorama'){
   if(factor>1&&pz<=1){fit=true;panorama();return}
   if(fit){fit=false;pz=1;panorama();return}
   let z=clamp(pz*factor**-1,1,3.6);
   const a=x-innerWidth/2,b=y-innerHeight/2;
   px=a-(a-px)*z/pz;py=b-(b-py)*z/pz;pz=z;panorama();
  }else if(mode==='scene'&&displayed){
   stop();
   let d=target[5],v=anchor||station();
   const f=v[6];
   const wt=Math.tan(rad*target[6]*.5)*d*factor;
   const q=Math.tan(rad*f*.5);
   const dist=clamp(Math.sqrt(Math.max(.001,wt/(q*v[5])))*v[5],Math.max(2.7,v[5]*.244),Math.min(1040,Math.max(station()[5],v[5])*1.94+48));
   const fov=clamp(2*Math.atan(wt/dist)/rad,17,74);
   let a=dist*Math.tan(fov*rad*.5)/(d*Math.tan(target[6]*rad*.5));
   if(a<1){
    translate((x-innerWidth/2)*(a-1),(y-innerHeight/2)*(a-1));
   }
   target[5]=dist;target[6]=fov;dirty=true
  }
 }
 function translate(dx,dy){
  if(mode==='panorama'){px+=dx;py+=dy;panorama();return}
  if(!target)return;
  const k=target[5]*2*Math.tan(rad*target[6]*.5)/innerHeight;
  const a=target[3]*rad,b=target[4]*rad;
  target[0]+=k*(-dx*C(a)-dy*S(a)*S(b));
  target[1]+=k*(-dx*S(a)+dy*C(a)*S(b));
  target[2]+=k*dy*C(b);
  const [x,y,z]=anchor||station();
  target[0]=clamp(target[0],x-359,x+359);target[1]=clamp(target[1],y-366,y+366);
  target[2]=clamp(target[2],3,Math.max(z+132,271));dirty=true
 }
 function orbit(dx,dy){
  if(mode==='panorama'){translate(dx,dy);return}
  if(!displayed)return;
  stop();
  target[3]-=dx*clamp(186/innerWidth,.15,.33);
  target[4]=clamp(target[4]+dy*.178,Math.max(-8,-Math.atan((target[2]-3)/target[5])/rad),80);
  dirty=true
 }
 function approach(x,y){
  if(mode==='panorama'){if(pz>1.25)panorama(true);else zoom(.52,x,y);return}
  if(!displayed)return;
  stop();
  const hit=lens.pick(x/innerWidth,y/innerHeight);
  if(!hit||hit[2]<.5||hit[2]>435){zoom(.62,x,y);return}
  const {eye}=lookAt(shown||pose);
  const d=between(hit,eye);
  const yaw=Math.atan2(eye[0]-hit[0],hit[1]-eye[1])/rad;
  const elevation=Math.asin(clamp((eye[2]-hit[2])/d,-1,1))/rad;
  target=[...hit,pose[3]+angle(yaw-pose[3]),clamp(elevation,-14,79),clamp(d*.62,4,750),clamp(pose[6],23,65)];
  anchor=target.slice();
  if(motion())move=plan({from:pose.slice(),time:clock(),duration:760,wide:0,rise:0},target);
  dirty=true
 }
 const active=()=>mode==='panorama'||mode==='scene'&&displayed;
 function begin(){
  const [a,b]=down.values();
  drag=b?{dist:distance(a,b),mid:centre(a,b),moved:true}:a?{...a,startX:a.x,startY:a.y}:null;
 }
 host.addEventListener('pointerdown',e=>{
  if(!active()||down.size>=2)return;
  e.preventDefault();host.setPointerCapture(e.pointerId);host.focus({preventScroll:true});
  down.set(e.pointerId,{x:e.clientX,y:e.clientY,pan:e.button!==0||e.shiftKey});
  if(mode==='scene')stop();
  begin();host.classList.add('holding');announce('use')
 });
 host.addEventListener('pointermove',e=>{
  if(!drag||!down.has(e.pointerId))return;
  const p=down.get(e.pointerId);
  if(!drag.moved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)<3.5)return;
  drag.moved=true;
  let dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;
  if(down.size===2){
   const [a,b]=down.values(),d=distance(a,b),m=centre(a,b);
   zoom(Math.max(drag.dist,8)/Math.max(d,8),m.x,m.y);
   translate(m.x-drag.mid.x,m.y-drag.mid.y);
   drag.dist=d;drag.mid=m
  }else if(p.pan)translate(dx,dy);else orbit(dx,dy)
 });
 function end(e){
  if(!drag||!down.has(e.pointerId))return;
  if(!drag.moved&&e.type==='pointerup'){
   let p=down.get(e.pointerId);
   if(lastTap&&clock()-lastTap.t<353&&distance(lastTap,p)<25){approach(p.x,p.y);lastTap=null}
   else lastTap={...p,t:clock()}
  }
  down.delete(e.pointerId);begin();
  if(drag)drag.moved=true;else host.classList.remove('holding')
 }
 for(let key of ['pointerup','pointercancel','lostpointercapture'])host.addEventListener(key,end);
 for(let key of ['contextmenu','gesturestart','gesturechange','gestureend'])host.addEventListener(key,e=>e.preventDefault());
 host.addEventListener('wheel',e=>{
  if(!active())return;
  e.preventDefault();
  if(clock()<wheelGuard)return;
  announce('use');
  if(mode==='panorama'&&Math.abs(e.deltaX)>Math.abs(e.deltaY))translate(-e.deltaX,0);
  else zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?14:1)*(e.ctrlKey?.0105:.0028),-.37,.37)),e.clientX,e.clientY)
 },{passive:false});
 function resize(){
  if(mode==='panorama')panorama();
  if(mode==='scene'&&lens&&swapped){resizeNeeded=true;dirty=true}
 }
 function close(){
  ticket++;mode='';current='';release();night=opt.night
 }
 function range(x,y){
  if(mode!=='panorama')return;
  if(fit){fit=false;panorama()}
  px=(.5-x)*xScale;py=(.5-y)*yScale;panorama()
 }
 function togglePins(){
  const on=pins.set(!pins.enabled());
  if(on&&lens&&displayed&&!pins.draw(lens.camera,current,idx,survey))announce('outside');
  return on
 }
 return {show,close,reset,resize,range,zoom,orbit,framing,photograph,hasPins:pins.enabled,togglePins,toggleFit:()=>{fit=!fit;panorama()},station:setPose,toggle:()=>shiftNight(!night),isNight:()=>night}
}
