import {imageFile} from './terrain.js';
import {tiles} from './tiles.js';
const tints=['','#40596e','#385b99','#93bacc','#607d8b','#a4c5d9','#846b3c','#d98127','#deb34b','#62b3cd','#be4737','#9165a6','#639350'];
export class FlatMap{
 constructor(canvas,terrain,redraw){
  this.canvas=canvas;this.context=canvas.getContext('2d');this.terrain=terrain;this.details=new Map();this.redraw=redraw;
 }
 resize(w,h,dpr){
  this.dpr=Math.min(2,dpr);this.canvas.width=w*this.dpr;this.canvas.height=h*this.dpr;
 }
 tint(highlight){
  const {w,h,bytes}=this.terrain.areas;
  const c=document.createElement('canvas');c.width=w;c.height=h;
  const ctx=c.getContext('2d'),raw=ctx.createImageData(w,h);
  const colors=tints.map(n=>n?parseInt(n.slice(1),16):0);
  for(let i=0;i<bytes.length;i++) {
   const id=Math.round(bytes[i]/19);
   if(!id)continue;
   const tint=colors[id];
   raw.data.set([tint>>16,(tint>>8)&255,tint&255,highlight?(id===highlight?175:43):125],i*4);
  }
  ctx.putImageData(raw,0,0);this.political=c;this.selected=highlight
 }
 draw(view,opt){
  const ctx=this.context,k=view.ppu,s=view.s;
  ctx.setTransform(this.dpr,0,0,this.dpr,0,0);ctx.fillStyle='#0c2437';ctx.fillRect(0,0,view.w,view.h);
  ctx.save();ctx.translate(view.w/2,view.h/2);ctx.rotate(s.bearing*Math.PI/180);
  ctx.scale(k,k);ctx.translate(-s.x,s.y);
  ctx.drawImage(this.terrain.color,-3,-64,160,112);
  if(k>32)for(let [a,b] of tiles){
    const key=a+'-'+b,x=-3+16*a,y=-64+16*b;
    if(Math.hypot(x+8-s.x,y+8+s.y)>Math.hypot(view.w,view.h)/k*.5+12)continue;
    if(!this.details.has(key)){
     this.details.set(key,null);
     imageFile('geo/detail/'+a+b+'.webp').then(img=>{this.details.set(key,img);this.redraw()}).catch(()=>{})
    }
    const im=this.details.get(key);
    if(im)ctx.drawImage(im,x,y,16.008,16.008)
  }
  if(opt.political||opt.territory){
    if(!this.political||this.selected!==opt.territory)this.tint(opt.territory);
    ctx.drawImage(this.political,-3,-64,32,80)
  }
  ctx.restore();
  if(opt.night){ctx.fillStyle='rgba(0,14,44,.5)';ctx.fillRect(0,0,view.w,view.h)}
 }
}
