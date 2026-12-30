import {tool} from './icons.js';
import {clamp} from './view.js';
export function createInset(ctx,onPan){
 const {view,opt,terrain,get,redraw}=ctx;
 const inset=document.createElement('div');
 inset.id='inset';inset.className='glass';inset.hidden=true;
 inset.innerHTML='<canvas width="480" height="336" role="img" aria-label="Overview of the Known World. Select a point or drag to pan the map."></canvas>'+tool('layer.inset','Close inset map','close','quiet',16);
 get('interface').appendChild(inset);
 const canvas=inset.querySelector('canvas'),draw=canvas.getContext('2d');
 const base=document.createElement('canvas');base.width=480;base.height=336;
 base.getContext('2d').drawImage(terrain.color,0,0,480,336);
 const position=([x,y])=>[(x+3)*3,(64-y)*3];
 let active=null,last=-1;
 function pan(e,instant){
   const box=canvas.getBoundingClientRect(),u=clamp((e.clientX-box.x)/box.width,0,1),v=clamp((e.clientY-box.y)/box.height,0,1);
   const x=u*160-3,y=64-v*112;
   const size=Math.min(view.s.size,Math.max(24,Math.min(view.h/view.w*22,50)));
   onPan();
   view.fly({...view.s,x,y,z:view.lifted(x,y)*clamp((24-size)/16,0,1),size},instant?0:813,!instant);
   redraw()
 }
 canvas.addEventListener('pointerdown',e=>{
   e.preventDefault();e.stopPropagation();
   active=e.pointerId;canvas.setPointerCapture(e.pointerId);pan(e,false)
 });
 canvas.addEventListener('pointermove',e=>{if(active===e.pointerId)pan(e,true)});
 canvas.addEventListener('lostpointercapture',()=>{active=null});
 return ()=>{
  inset.hidden=!opt.inset||!!opt.flight;
  if(inset.hidden||last===view.moveId)return;
  last=view.moveId;
  const {w,h,s}=view;
  const corners=[[0,0],[w,0],[w,h],[0,h]].map(([a,b])=>position(view.ground(a,b,0)));
  draw.drawImage(base,0,0);
  draw.fillStyle='rgba(4,16,25,.27)';draw.fillRect(0,0,480,336);
  draw.beginPath();corners.forEach(([x,y],i)=>i?draw.lineTo(x,y):draw.moveTo(x,y));draw.closePath();
  draw.fillStyle='rgba(254,212,125,.22)';draw.fill();
  draw.lineWidth=8;draw.strokeStyle='#151d21ae';draw.stroke();draw.lineWidth=4;draw.strokeStyle='#ffe1a3';draw.stroke();
  const [x,y]=position([s.x,s.y]);draw.beginPath();draw.arc(x,y,6.2,0,Math.PI*2);draw.fillStyle='#ffdb8c';draw.strokeStyle='#172431';draw.stroke();draw.fill()
 }
}
