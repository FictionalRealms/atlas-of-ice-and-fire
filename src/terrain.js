import {clamp} from './view.js';
export const imageFile=async url=>{
 const im=new Image();im.src=url;
 if(im.decode)await im.decode();
 else await new Promise((ok,bad)=>{im.onload=ok;im.onerror=bad});
 return im;
};
function channel(img) {
 const c=document.createElement('canvas'),w=c.width=img.width,h=c.height=img.height;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
 const bytes=new Uint8Array(w*h);
 for(let y=0;y<h;y+=256){
  const a=ctx.getImageData(0,y,w,Math.min(256,h-y)).data;
  for(let i=0,j=y*w;i<a.length;i+=4)bytes[j++]=a[i];
 }
 c.width=c.height=1;
 return {bytes,w,h};
}
export class Terrain {
 async load(){
  const files=['surface.webp','relief.png','wood.png','realms.png','roads.png','eastroads.png','noise.png'];
  const [color,height,forest,areas,roads,eastRoads,noise]=await Promise.all(files.map(n=>imageFile('geo/'+n)));
  this.color=color;this.h=channel(height);this.cover=channel(forest);
  this.areas=channel(areas);this.roads=channel(roads);this.eastRoads=channel(eastRoads);this.noise=noise;
  return this
 }
 at(x,y){
  if(x<=-3||x>=157||y<=-48||y>=64)return 0;
  const u=(x+3)*24-.5,v=(64-y)*24-.5,i=Math.floor(u),j=Math.floor(v);
  let o=j*this.h.w+i,w=this.h.w,b=this.h.bytes;
  const a=u-i,t=v-j;
  return (((1-a)*b[o]+a*b[o+1])*(1-t)+((1-a)*b[o+w]+a*b[o+w+1])*t)/80||0
 }
 district(x,y) {
  if(x<-3||x>=29||y<-16||y>=64)return 0;
  return Math.round(this.areas.bytes[Math.floor((64-y)*32)*this.areas.w+Math.floor((x+3)*32)]/19)||0;
 }
 forest(x,y) {
  const {w,h,bytes}=this.cover;
  return bytes[clamp(Math.floor((64-y)*h/112),0,h-1)*w+clamp(Math.floor((x+3)*w/160),0,w-1)]/255
 }
}
