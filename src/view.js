/* One camera model for the mesh, its cartographic lettering and pointer hits.
   Chart coordinates run east, north, up. */
export const rad = Math.PI / 180;
export const fov=24, focal=2*Math.tan(fov*.5*rad);
export const clamp=(v,lo,hi)=>Math.max(lo,Math.min(v,hi));
export const mix=(a,b,t)=>a+(b-a)*t;
export const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export const angle=a=>((a+180)%360+360)%360-180;
export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const reduced=matchMedia('(prefers-reduced-motion: reduce)');
export const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
export const flatState={x:18,y:9,size:45,bearing:0,tilt:0,z:0};
export function axes(s) {
 const r=s.bearing*rad,t=s.tilt*rad;
 return {c:Math.cos(r),b:Math.sin(r),u:Math.cos(t),a:Math.sin(t),d:s.size/focal}
}
export class View {
 constructor(width,height,terrain) {
  this.w=width;this.h=height;this.terrain=terrain;this.animation=null;
  this.allow3d=true;this.moveId=0;this.set(this.home());
 }
 home(flat=false){
  const {w,h}=this,ratio=w/h,short=h<=510&&w>=540,phone=w<=720&&!short;
  const tilt=flat||!this.allow3d?0:phone?34:short?44:ratio>1.85?45:39;
  const size=Math.max((phone?Math.max(72,64+9400/h):short?65.5:60.04)*Math.cos(tilt*rad), (phone?28:35)/ratio);
  return {x:phone?17.37:short?11:ratio<1.1?16.4:19.1,y:tilt?(phone?13.6:short?5.81:8.7):short?8.4:13.1,z:0,size,tilt,bearing:0}
 }
 updateSize(w,h){this.w=w;this.h=h;this.set(this.s)}
 limit(s) {
  if(!this.allow3d)s.tilt=0;
  s.tilt=clamp(s.tilt,0,65);
  s.bearing=angle(s.bearing);
  s.size=clamp(s.size,Math.max(2.3,2.6*this.h/1000),Math.max(172,210*this.h/this.w));
  let mx=Math.min(19,s.size*.38*this.w/this.h),my=Math.min(16,s.size*.44);
  s.x=clamp(s.x,-5-mx,151+mx);s.y=clamp(s.y,-44-my-(this.w<=720?s.size*.31:0),49+my);
  if(s.size>85) {
   const f=smooth(85,150,s.size);
   if(this.w>720){
    s.x=clamp(s.x,mix(-5-mx,10,f),mix(151+mx,144,f));
    s.y=clamp(s.y,mix(-44-my,-31,f),mix(49+my,39,f))
   }
  }
  return s
 }
 set(state) {
  this.s=this.limit({...state});this.q=axes(this.s);this.ppu=this.h/this.s.size;this.moveId++;
 }
 project(x,y,z=0,s=this.s,q=this.q) {
  const dx=x-s.x,dy=y-s.y,dz=z-s.z;
  const side=dx*q.c+dy*q.b,along=dy*q.c-dx*q.b;
  const depth=q.d+q.a*along-q.u*dz;
  const k=this.h/(focal*Math.max(.001,depth));
  return [this.w*.5+side*k,this.h*.5-(along*q.u+dz*q.a)*k,k,depth];
 }
 ground(px,py,z=0,s=this.s,q=axes(s)) {
  const x=(px-this.w*.5)*focal/this.h,y=(this.h*.5-py)*focal/this.h;
  const d=(q.d*q.u+s.z-z)/Math.max(.008,q.u-q.a*y);
  const ahead=d*(q.a+q.u*y)-q.a*q.d,side=x*d;
  return [s.x+side*q.c-ahead*q.b,s.y+side*q.b+ahead*q.c]
 }
 hit(x,y){
  if(this.s.tilt<.01)return this.ground(x,y,0);
  const base=this.ground(x,y,0);
  if(this.s.size>23&&!this.terrain.at(...base))return base;
  const zScale=this.elevation();
  // March from above the tallest summit down to the first surface under the pointer.
  const top=this.ground(x,y,3.24*zScale);
  let a=1,b=0;
  const steps=96;
  const check=t=>this.terrain.at(mix(base[0],top[0],t),mix(base[1],top[1],t))>3.24*t;
  for(let i=steps-1;i>=0;i--){let t=i/steps;if(check(t)){b=t;break}a=t}
  for(let i=0;i<6;i++){const t=(a+b)/2;if(check(t))b=t;else a=t}
  return [mix(base[0],top[0],b),mix(base[1],top[1],b)]
 }
 elevation(s=this.s){return smooth(0,15,s.tilt)*.94}
 lifted(x,y,s=this.s){return this.terrain.at(x,y)*this.elevation(s)}
 stop(){this.animation=null}
 anchor(s,xy,px,py,z=0) {
  const [a,b]=this.ground(px,py,z,s);
  return this.limit({...s,x:s.x+xy[0]-a,y:s.y+xy[1]-b});
 }
 box(pad={}) {
  const x=pad.left||0,y=pad.top||0,w=this.w-x-(pad.right||0),h=this.h-y-(pad.bottom||0);
  return {x,y,w,h,cx:x+w/2,cy:y+h/2}
 }
 focus(xy,pad={},size=10,tilt=this.s.tilt,bearing=this.s.bearing) {
  const box=this.box(pad);
  const s={...this.s,x:xy[0],y:xy[1],tilt:this.allow3d?tilt:0,bearing,size:Math.max(size,size*.72*this.h/Math.max(150,box.w),size*.62*this.h/Math.max(150,box.h))};
  const z=this.lifted(...xy,s);
  s.z=z*smooth(23,9,s.size);
  return this.anchor(s,xy,box.cx,box.cy,z)
 }
 fit(points,pad={},tilt=16,bearing=0,minSize=5.4) {
  const b=this.box(pad);
  let x0=Math.min(...points.map(p=>p[0])),x1=Math.max(...points.map(p=>p[0]));
  let y0=Math.min(...points.map(p=>p[1])),y1=Math.max(...points.map(p=>p[1]));
  let center=[(x0+x1)*.5,(y0+y1)*.5];
  const s0={x:center[0],y:center[1],size:Math.max(minSize,this.h*(x1-x0)/Math.max(50,b.w),this.h*(y1-y0)/Math.max(50,b.h)),z:0,bearing,tilt:this.allow3d?tilt:0};
  let s=this.anchor(s0,center,b.cx,b.cy,0);
  for(let k=0;k<4;k++){
   let q=axes(s),projected=points.map(([x,y])=>this.project(x,y,this.lifted(x,y,s),s,q));
   const rx=projected.map(p=>p[0]),ry=projected.map(p=>p[1]);
   const left=Math.min(...rx),right=Math.max(...rx),top=Math.min(...ry),bottom=Math.max(...ry);
   const scale=Math.max((right-left)/Math.max(50,b.w),(bottom-top)/Math.max(50,b.h));
   const pos=this.ground((left+right)/2,(top+bottom)/2,0,s,q);
   s=this.anchor({...s,size:Math.max(minSize,s.size*scale)},pos,b.cx,b.cy)
  }
  return s
 }
 fly(target,millis=950,arc=true,done) {
  this.stop();const a=this.s,b=this.limit({...a,...target});
  if(reduced.matches||millis<=0){this.set(b);done?.();return}
  const span=Math.hypot(a.x-b.x,a.y-b.y);
  const rise=arc?Math.max(0,Math.min(53,span*.68-Math.min(a.size,b.size)*.45)):0;
  this.animation={a,b,ms:millis,t0:performance.now(),rise,done}
 }
 tick(now) {
  if(!this.animation)return false;
  const {a,b,t0,ms,rise,done}=this.animation;
  const t=clamp((now-t0)/ms,0,1),u=ease(t);
  this.set({x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),z:mix(a.z,b.z,u),bearing:a.bearing+angle(b.bearing-a.bearing)*u,tilt:mix(a.tilt,b.tilt,u),
     size:Math.exp(mix(Math.log(a.size),Math.log(b.size),u))+Math.sin(Math.PI*u)*rise});
  if(t>=1){this.animation=null;done?.()}
  return true
 }
 zoom(factor,px=this.w/2,py=this.h/2,dur=290) {
  const old=this.s,prior=this.animation?.isZoom?this.animation.b:old;
  const anchor=this.hit(px,py);
  const s=this.limit({...old,size:prior.size*factor});
  const z=this.lifted(...anchor,s);
  s.z=z*smooth(24,6,s.size);
  const goal=this.anchor(s,anchor,px,py,z);
  this.fly(goal,dur,false);if(this.animation)this.animation.isZoom=true;
 }
 turn(bearing,tilt,ms=500) {
  const s={...this.s,bearing,tilt};
  s.z=this.lifted(s.x,s.y,s)*smooth(24,6,s.size);
  this.fly(s,ms,false)
 }
}
