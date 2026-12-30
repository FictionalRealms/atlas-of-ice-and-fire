import * as T from 'three';
// The local survey grid uses metres. X runs east, Y north and Z up.
export const TAU=2*Math.PI,rad=Math.PI/180,C=Math.cos,S=Math.sin,abs=Math.abs,clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),mix=(a,b,u)=>a+(b-a)*u;
export function smooth(a,b,v){const u=clamp((v-a)/(b-a));return u*u*(3-2*u)}
export function random(seed=4){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)|0;return (seed>>>0)/4294967296}}
const rnd=random(0x721B),noise=new Float32Array(65536);
for(let i=0;i<noise.length;i++)noise[i]=rnd()*2-1;
export function N(x,y){
 let u=Math.floor(x),v=Math.floor(y),s=x-u,t=y-v;
 s*=s*(3-2*s);t*=t*(3-2*t);const a=(u&255),b=(u+1)&255,i=(v&255)*256,j=((v+1)&255)*256;
 return mix(mix(noise[i+a],noise[i+b],s),mix(noise[j+a],noise[j+b],s),t)
}
export const F=(x,y)=>N(.022*x,.021*y)*.61+N(.056*x+2,.053*y)*.28+N(.154*x,.178*y)*.112+N(.52*x,.47*y)*.056+N(x*1.4,y*1.6)*.025;
export const valley=(x,y,w=1,h=w)=>Math.max(0,1-(x/w)**2-(y/h)**2);
export const polar=(x,y,r,a,z)=>[x+r*C(a),y+r*S(a),z];
export const frame=(x,y,a=0)=>(u,v,h)=>[x+u*C(a)-v*S(a),y+u*S(a)+v*C(a),h];
export function tint(col,l){
 const r=Math.min(255,(col>>16&255)*l)|0,g=Math.min(255,(col>>8&255)*l)|0,b=Math.min(255,(col&255)*l)|0;
 return (r<<16)|(g<<8)|b
}
export function blend(a,b,n){
 n=clamp(n);
 return ((mix(a>>16,b>>16,n)|0)<<16)|((mix(a>>8&255,b>>8&255,n)|0)<<8)|(mix(a&255,b&255,n)|0)
}
export function lerp(a,b,f){return a.map((a,i)=>mix(a,b[i],f))}
export const M={plain:0,stone:1,roof:2,rock:3,wood:4,land:5,iron:6,light:7,glass:8,ice:9,flag:10,gold:11,leaf:12,flame:13,falls:14,lava:15,snow:16,metal:17,timber:18,sail:19,lantern:20,bark:21,window:22,marble:23};
const {stone,plain,wood,rock}=M;
const UV=[[0,0],[1,0],[1,1],[0,1]];
// Indexed material batches keep draw calls independent of the number of buildings.
export class Batch {
 constructor(n=16384){this.n=0;this.t=0;this.alloc(n)}
 alloc(count){
  const resize=(old,kind,size)=>{let a=new kind(size);if(old)a.set(old);return a};
  this.v=resize(this.v,Float32Array,count*3);this.u=resize(this.u,Float32Array,count*3);
  this.c=resize(this.c,Uint8Array,count*3);this.i=resize(this.i,Uint32Array,count*6);
  this.count=count;
 }
 vert(p,col,m=plain,x=0,y=0){
  if(this.n===this.count)this.alloc(this.count*2);
  let j=3*this.n;
  this.v[j]=p[0];this.v[j+1]=p[1];this.v[j+2]=p[2];
  this.c[j]=col>>16;this.c[j+1]=(col>>8)&255;this.c[j+2]=col&255;
  this.u[j]=x;this.u[j+1]=y;this.u[j+2]=m;
  return this.n++
 }
 face(a,b,c){
  const i=this.i;let j=this.t;i[j]=a;i[j+1]=b;i[j+2]=c;this.t+=3
 }
 tri(a,b,c,col,m=plain){
  this.face(this.vert(a,col,m),this.vert(b,col,m,1,0),this.vert(c,col,m,.5,1))
 }
 q(a,b,c,d,col,m=plain,uv=UV){
  const i=this.n;
  this.vert(a,col,m,...uv[0]);this.vert(b,col,m,...uv[1]);this.vert(c,col,m,...uv[2]);this.vert(d,col,m,...uv[3]);
  this.face(i,i+1,i+2);this.face(i+2,i+3,i)
 }
 box(x,y,z,w,d,h,col,m=stone,angle=0,top=true){
  let s=S(angle),c=C(angle),wx=c*w*.5,wy=s*w*.5,dx=-s*d*.5,dy=c*d*.5;
  const a=[x-wx-dx,y-wy-dy,z],b=[x+wx-dx,y+wy-dy,z],e=[x+wx+dx,y+wy+dy,z],f=[x-wx+dx,y-wy+dy,z];
  const A=[a[0],a[1],z+h],B=[b[0],b[1],z+h],E=[e[0],e[1],z+h],D=[f[0],f[1],z+h];
  this.q(a,b,B,A,col,m);this.q(b,e,E,B,col,m);this.q(e,f,D,E,col,m);this.q(f,a,A,D,col,m);
  if(top)this.q(A,B,E,D,col,m);
  if(z>0)this.q(a,f,e,b,tint(col,.75),m)
 }
 drum(x,y,z,r,t,h,col,m=stone,n=32,phase=0,cap=true){
  const center=[x,y,z+h],step=TAU/n;
  const end=polar(x,y,r,phase,z),last=polar(x,y,t,phase,z+h);
  let a=end,b=last;
  for(let i=1;i<=n;i++){
   const v=phase+step*i,d=polar(x,y,r,v,z),e=polar(x,y,t,v,z+h);
   if(t>.001){this.q(a,d,e,b,col,m);if(cap)this.tri(b,e,center,col,m)}
   else this.tri(a,d,center,col,m);
   a=d;b=e
  }
 }
 ellipsoid(x,y,z,rx,ry,rz,col,m=plain,n=24,rows=12,rough=0){
  const start=this.n;
  for(let j=0;j<=rows;j++){
   const p=(j/rows-.5)*Math.PI;
   for(let i=0;i<n;i++){
    let a=i*TAU/n,w=1+rough*N(3*C(a)+z,3*S(a)+j);
    const v=this.vert([x+C(p)*rx*C(a)*w,y+C(p)*ry*S(a)*w,z+S(p)*rz*w],col,m);
    if(j){
     const prev=i===0?v+n-1:v-1;
     this.face(prev-n,v-n,prev);this.face(v-n,v,prev)
    }
   }
  }
 }
 beam(a,b,r,col,m=wood,t=r,n=6){
  const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dy),l=Math.hypot(d,dz);
  if(l<.0001)return;
  const i=d?dy/d:1,j=d?-dx/d:0;
  const side=(p,a,u)=>[p[0]+u*(i*C(a)-j*S(a)*dz/l),p[1]+u*(j*C(a)+i*S(a)*dz/l),p[2]-u*S(a)*d/l];
  let q=side(a,0,r),s=side(b,0,t);
  for(let k=1;k<=n;k++){
   const v=side(a,k*TAU/n,r),w=side(b,k*TAU/n,t);
   this.q(q,v,w,s,col,m);
   q=v;s=w
  }
 }
 path(pts,r,col,m=wood,n=5){
  for(let i=1;i<pts.length;i++)this.beam(pts[i-1],pts[i],r,col,m,r,n)
 }
 geometry(){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(this.v.slice(0,3*this.n),3));
  geo.setAttribute('color',new T.BufferAttribute(this.c.slice(0,3*this.n),3,true));
  geo.setAttribute('survey',new T.BufferAttribute(this.u.slice(0,3*this.n),3));
  geo.setIndex(new T.BufferAttribute(this.i.slice(0,this.t),1));
  geo.computeBoundingSphere();this.v=this.c=this.i=this.u=null;return geo
 }
}
export class Realm extends Batch{
 constructor(seed,weather={}){
  super(65536);
  this.r=random(seed);this.canopy=new Batch();this.vapour=[];this.fires=[];this.rocks=[];this.surf=[];this.water=false;this.birds=[];this.particles=[];
  this.weather={light:[-.82,-.42,.63],sun:0xffdcaa,air:0xc4d3da,sky:0x7189a0,shade:0x8496ad,fog:.00165,cloud:.48,wind:1,snow:0,cast:280,center:[0,0,26],ocean:0x174556,...weather};
  this.floor=()=>0
 }
 pick(a){return a[Math.floor(this.r()*a.length)]}
 range(a,b){return mix(a,b,this.r())}
 floorMesh(fn,size,steps,paint,material=M.land,curve=1.65,x0=0,y0=0){
  this.floor=fn;
  const start=this.n;
  const coords=Array.from({length:steps+1},(_,i)=>{
   let t=i/steps*2-1;return Math.sign(t)*size*Math.pow(abs(t),curve)
  });
  for(let j=0;j<=steps;j++){
   const y=coords[j]+y0;
   for(let i=0;i<=steps;i++){
    const x=coords[i]+x0,h=fn(x,y);
    let col=typeof paint==='number'?paint:paint(x,y,h);
    const v=this.vert([x,y,h],col,material);
    if(i&&j){const k=v-steps-1;this.face(k-1,k,v);this.face(v,v-1,k-1)}
   }
  }
  // Preserve smooth slopes of the continuous terrain without rounding any masonry.
  for(let j=0;j<=steps;j++)for(let i=0;i<=steps;i++){
   const k=(start+j*(steps+1)+i)*3;
   const left=i?k-3:k,right=i<steps?k+3:k,bottom=j?k-3*(steps+1):k,top=j<steps?k+3*(steps+1):k;
   const x=(this.v[left+2]-this.v[right+2])/Math.max(.2,this.v[right]-this.v[left]);
   const y=(this.v[bottom+2]-this.v[top+2])/Math.max(.2,this.v[top+1]-this.v[bottom+1]);
   const d=Math.sqrt(1+x*x+y*y);
   this.u[k]=x/d+5;this.u[k+1]=y/d
  }
 }
 // Layered cliffs, shaped by a vertical profile with a continuous ridgeline.
 pillar(x,y,z,rx,ry,h,col,opts={}){
  let {n=57,rows=26,rough=.17,taper=.7,dx=0,dy=0,snow=0,material=rock,cap=true,shape=1,eroded=false}=opts;
  const off=this.r()*170;
  for(let j=0;j<=rows;j++){
   let f=j/rows;
   for(let i=0;i<n;i++){
    let a=i*TAU/n,u=C(a),v=S(a);
    let far=N(2.3*u+off,2.3*v+f*1.42),ridge=N(u*10+off+f*1.14,v*10+f*1.83);
    let broken=N(u*17-f*3.6,v*21+8.3*f)+.6*N(u*39+f*7+off,v*35-f*12);
    const r=mix(1,taper,Math.pow(f,shape))*(1+rough*(far+.59*ridge+.34*broken));
    const ht=z+h*f+(eroded?h*(.128*far+.09*broken+.055*ridge)*f**2*(typeof eroded==='number'?eroded:1):0)+(j===rows||j===0?0:(2.4*far+.89*broken)*Math.min(1,h/22));
    const px=x+rx*r*u+dx*f,py=y+ry*r*v+dy*f;
    let c=tint(col,clamp(1+ridge*.18+broken*.116+far*.12+.06*N(ht*.4,off),.53,1.32)*(.7+.3*smooth(0,.26,f)));
    if(snow>0)c=blend(c,0xdbe4eb,smooth(1-snow,1.1,f+ridge*.13));
    const idx=this.vert([px,py,ht],c,material);
    if(j){
     let k=i===0?idx+n-1:idx-1;
     this.face(k-n,idx-n,k);this.face(k,idx-n,idx)
    }
   }
  }
  if(cap){
   const top=this.vert([x+dx,y+dy,z+h],tint(col,1.15),material);
   for(let i=0;i<n;i++)this.face(top-n+i,top-n+(i+1)%n,top)
  }
  if(z<1&&z+h>0){this.surf.push([x,y,rx,ry])}
 }
 horizon(base=0,height=150,snow=.52,cols=[0x746e64,0x8c8c88],arc=TAU,start=0,dist=730){
  for(let row=0;row<2;row++){
   const n=Math.round(520*arc/TAU),rows=49,offset=this.r()*20;
   for(let j=0;j<=rows;j++){
    for(let i=0;i<=n;i++){
     const u=i/n,t=j/rows,a=start+arc*u,q=C(a),v=S(a);
     const ridges=N(4*q+offset,5*v)*.45+N(10*q,10*v+row*4)*.24+N(20*q,22*v+offset)*.16;
     const detail=.11*N(q*29+t*3+row*22,v*29+t*2)+.057*N(q*64+t*6,v*64+t*6)+.024*N(q*103+t*9,v*122+row);
     const wave=ridges+detail,scale=dist*(.45+row*.3+.46*t+wave*.12);
     const z=base-24+height*(row*.65+.85)*(t+.18*Math.sin(t*2))*(.79+wave);
     const col=blend(tint(cols[row],.87+.21*wave+.8*detail),0xe9f5fa,smooth(.8-snow*.56,1.1,(z-base)/(height*(row*.65+.85))+.7*detail+N(56*q+4*t,56*v)*.19)*clamp(snow*3));
     const k=this.vert([scale*q,scale*v,z],col,rock);
     if(i&&j){const h=k-n-1;this.face(h-1,h,k);this.face(k,k-1,h-1)}
    }
   }
  }
 }
 tree(x,y,z,h,type=0,shade=.94,dense=false){
  const a=this.r()*Math.PI,r=.5*h*[.437,.743,.95,.96][type],count=dense?4:2;
  const region=[[.017,.157],[.161,.4],[.404,.693],[.698,.994]][type];
  for(let i=0;i<count;i++){
   const b=a+i*Math.PI/count,dx=C(b)*r,dy=S(b)*r,w=h*(1-.03*i);
   const [l,u]=region,k=tint(0xeeeeee,shade*(1-.05*i));
   this.canopy.q([x-dx,y-dy,z],[x+dx,y+dy,z],[x+dx*.91,y+dy*.91,z+w],[x-dx*.91,y-dy*.91,z+w],k,M.leaf,[[l,.018],[u,.018],[u,.997],[l,.997]]);
  }
 }
 smoke(x,y,z,size,drift=1,tone=0xadb1b3,density=.4){this.vapour.push([x,y,z,size,drift,tone,density])}
 flame(x,y,z,size){
  this.fires.push([x,y,z,size]);
  for(let i=0;i<13;i++){
   let w=this.r()*size*.4,t=this.r()*TAU;
   const s=polar(x,y,w,t,z);
   this.drum(...s,size*.116,size*.097,size*this.range(.026,.152),i%3?0x683423:0xb83d11,M.lava,7)
  }
  this.smoke(x,y,z+size*.7,size*2.6,.7,0x555256,.52)
 }
 flock(x,y,z,r,n=9,type=0){this.birds.push([x,y,z,r,n,type])}
}
