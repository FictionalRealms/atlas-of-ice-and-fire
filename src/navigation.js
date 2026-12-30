import {angle,clamp,distance,rad,smooth} from './view.js';
export function bindNavigation(el,view,callbacks){
 const pts=new Map();let gesture=null,lastClick=null,timer=0,open=false;
 const update=()=>{callbacks.redraw();callbacks.dragged?.()};
 function start(){
  const [a,b]=pts.values();if(!a){gesture=null;return}
  view.stop();
  const s=view.s;
  if(!b)gesture={s,a,xy:view.ground(...a.xy,s.z),start:performance.now(),moving:false,last:a.xy,dx:0,dy:0,stamp:performance.now()};
  else{
   const mid=[(a.xy[0]+b.xy[0])/2,(a.xy[1]+b.xy[1])/2];
   gesture={s,a,b,mid,xy:view.ground(...mid,s.z),len:distance(a.xy,b.xy),rotation:Math.atan2(b.xy[1]-a.xy[1],b.xy[0]-a.xy[0]),moving:true}
  }
 }
 el.addEventListener('contextmenu',e=>e.preventDefault());
 el.addEventListener('pointerdown',e=>{
  if(e.button===1)e.preventDefault();
  if(pts.size>=2)return;
  callbacks.dismiss();
  el.setPointerCapture(e.pointerId);
  pts.set(e.pointerId,{xy:[e.clientX,e.clientY],rotate:e.button!==0||e.shiftKey||e.altKey});
  start();
  if(pts.size===2)open=true;
 });
 el.addEventListener('pointermove',e=>{
  if(!pts.has(e.pointerId)){if(e.pointerType==='mouse')callbacks.hover(e.clientX,e.clientY);return}
  const g=gesture,r=pts.get(e.pointerId),now=performance.now(),xy=[e.clientX,e.clientY];
  const dx=xy[0]-g.a.xy[0],dy=xy[1]-g.a.xy[1];
  if(!g.moving&&Math.hypot(dx,dy)<(e.pointerType==='touch'?6:3))return;
  e.preventDefault();g.moving=true;open=true;el.classList.add('dragging');
  pts.set(e.pointerId,{...r,xy});
  if(pts.size===1){
    if(r.rotate){
      const tilt=clamp(g.s.tilt-dy*.34,0,65);
      view.set({...g.s,bearing:g.s.bearing+dx*.33,tilt,z:view.lifted(g.s.x,g.s.y,{...g.s,tilt})*smooth(24,6,g.s.size)})
    }else{
      const s=view.anchor(g.s,g.xy,xy[0],xy[1],g.s.z);
      const state={...s,z:view.terrain.at(s.x,s.y)*view.elevation(g.s)*smooth(24,6,g.s.size)};
      view.set(state);
      const dt=Math.max(6,now-g.stamp);
      g.dx=.43*g.dx+.57*(xy[0]-g.last[0])/dt;g.dy=.43*g.dy+.57*(xy[1]-g.last[1])/dt;
      g.last=xy;g.stamp=now
    }
  }else{
   const [a,b]=pts.values(),rot=Math.atan2(b.xy[1]-a.xy[1],b.xy[0]-a.xy[0]);
   const mid=[(a.xy[0]+b.xy[0])/2,(a.xy[1]+b.xy[1])/2];
   const tiltEligible=Math.abs(distance(a.xy,b.xy)-g.len)<21&&Math.abs(angle((rot-g.rotation)/rad))<9;
   const dy=mid[1]-g.mid[1];
   if(!g.pinch&&!g.tilt&&(Math.abs(dy)>7||!tiltEligible)){if(tiltEligible)g.tilt=true;else g.pinch=true}
   if(g.tilt)view.set({...g.s,tilt:g.s.tilt-dy*.39});
   else{
    const s=view.limit({...g.s,size:g.s.size*g.len/Math.max(8,distance(a.xy,b.xy)),bearing:g.s.bearing+angle((rot-g.rotation)/rad)});
    s.z=view.lifted(...g.xy,s)*smooth(24,6,s.size);
    view.set(view.anchor(s,g.xy,...mid,s.z));
    const zz=g.s.size*g.len/Math.max(8,distance(a.xy,b.xy));
    if(zz<s.size*.71)g.enterAt=mid;else g.enterAt=null;
   }
  }
  update();
 });
 function end(e,cancelled){
  if(!pts.has(e.pointerId))return;
  const g=gesture;pts.delete(e.pointerId);
  if(!cancelled&&g.enterAt){const at=g.enterAt;pts.clear();gesture=null;open=false;el.classList.remove('dragging');callbacks.deep(.51,...at);return}
  if(pts.size){start();gesture.moving=true;return}
  el.classList.remove('dragging');
  if(!cancelled&&!open&&!g.moving&&!g.a.rotate&&performance.now()-g.start<650){
   const p=g.a.xy;
   const double=lastClick&&performance.now()-lastClick.t<325&&distance(lastClick.p,p)<15;
   if(double&&!callbacks.measuring()){
    clearTimeout(timer);if(!callbacks.deep(.56,...p))view.zoom(.56,...p,330);lastClick=null;
   }else{
    lastClick={p,t:performance.now()};
    const matched=callbacks.tap(...p);
    if(matched)lastClick=null;
   }
  }else if(!cancelled&&g.moving&&!g.a.rotate&&g.stamp&&performance.now()-g.stamp<50&&Math.hypot(g.dx,g.dy)>.34){
    const s=view.s;view.fly(view.anchor(s,[s.x,s.y],view.w/2+clamp(g.dx*48,-95,95),view.h/2+clamp(g.dy*48,-95,95),s.z),220,false);
  }
  gesture=null;open=false;callbacks.redraw()
 }
 el.addEventListener('pointerup',e=>end(e,false));
 el.addEventListener('pointercancel',e=>end(e,true));
 el.addEventListener('pointerleave',()=>callbacks.hover(-400,-400));
 el.addEventListener('wheel',e=>{
   e.preventDefault();
   callbacks.dismiss();
   if(e.shiftKey&&!e.ctrlKey){
    const delta=clamp(e.deltaX||e.deltaY,-80,80);
    view.turn(view.s.bearing+delta*.17,view.s.tilt,0)
   }else {
    let dy=e.deltaY*(e.deltaMode===1?14:e.deltaMode===2?160:1);
    const factor=Math.exp(clamp(dy*(e.ctrlKey?.0105:.00225),-.43,.43));
    if(!callbacks.deep(factor,e.clientX,e.clientY))view.zoom(factor,e.clientX,e.clientY,e.ctrlKey||Math.abs(dy)<35?0:240)
   }
   update();
 },{passive:false});
 for(let evt of ['gesturestart','gesturechange','gestureend'])el.addEventListener(evt,e=>e.preventDefault());
 const compass=document.getElementById('compass');
 let rotate=null;
 compass.addEventListener('pointerdown',e=>{
  e.preventDefault();compass.setPointerCapture(e.pointerId);
  const b=compass.getBoundingClientRect();const x=b.left+b.width*.5,y=b.top+b.height*.5;
  rotate={x,y,b:view.s.bearing,r:Math.atan2(e.clientY-y,e.clientX-x),p:[e.clientX,e.clientY],moving:false};
  view.stop();
 });
 compass.addEventListener('pointermove',e=>{
   if(!rotate)return;
   const g=rotate;if(distance(g.p,[e.clientX,e.clientY])>4)g.moving=true;
   if(g.moving){view.set({...view.s,bearing:g.b+(Math.atan2(e.clientY-g.y,e.clientX-g.x)-g.r)/rad});update()}
 });
 compass.addEventListener('click',e=>{if(rotate?.moving){e.stopPropagation();e.preventDefault()}rotate=null});
 compass.addEventListener('pointercancel',()=>{rotate=null});
 return ()=>pts.size>0
}
