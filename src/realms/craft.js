import {TAU,rad,C,S,abs,clamp,smooth,mix,random,N,F,frame,polar,blend,tint,lerp,M,Realm} from './mesh.js';
const {plain,stone,wood,roof,iron,light,glass,gold,timber}=M;
const brass=0xd09c50,tar=0x413534,oak=0x6a4b3b,dark=0x161e23,granite=0xb3aea0;
export class Yard extends Realm{
 constructor(seed,weather){
  super(seed,weather);
  this.stone=0xadaba5;this.cap=0x485c6b;this.trim=0xc9c3b6;this.standard=0x822e27;
  this.walls=[0xdcc8a5,0xd2bd9e,0xe1ccae,0xb4a998,0xbc9567,0xa78168];
  this.roofs=[0xaf6142,0x934936,0xb7603c,0x67352a,0xa85b3a,0x824534,0x824231,0xa4634a]
 }
 ring(x,y,z,r,h,c=this.trim,n=36){this.drum(x,y,z,r,r,h,c,stone,n)}
 crown(x,y,z,r,c=this.stone,n=Math.round(r*2.45),depth=.7,ht=1.4,odd=0){
  this.ring(x,y,z-.28,r+.02,.88,c,Math.max(n*2,20));
  for(let i=0;i<n;++i){
   const a=TAU*i/n;
   if(odd&&this.r()<odd)continue;
   let pos=polar(x,y,r-depth*.43,a,z+.55);
   this.box(...pos,depth,r*3.34/n,ht*this.range(.89,1.06),tint(c,this.range(.94,1.05)),stone,a)
  }
 }
 pane(x,y,z,w,h,a,c=dark,style=0,lit=false){
  const at=frame(x,y,a);
  const mat=M.window;
  this.q(at(-w/2,-.06,z),at(w/2,-.06,z),at(w/2,-.06,z+h),at(-w/2,-.06,z+h),c,mat);
  if(style===0)return;
  const brow=z+h+w*.59;
  this.face(this.vert(at(-w/2,-.06,z+h-.005),c,mat,0,1),this.vert(at(w/2,-.06,z+h-.005),c,mat,1,1),this.vert(at(0,-.06,brow),c,mat,.5,1+w*.59/h));
  const cor=style===2?this.trim:tint(this.stone,1.1);
  this.q(at(-.76*w,-.14,z-.15*w),at(.76*w,-.14,z-.15*w),at(.76*w,-.14,z+.04*w),at(-.76*w,-.14,z+.04*w),cor,stone);
  if(style===1){
   // Splayed jambs, lintel, and a shallow projecting sill catch low sunlight.
   const depth=.103+.14*w,outer=tint(cor,.93),inside=tint(cor,.61);
   for(let s of [-1,1]){
    const l=s*.5*w,r=s*.552*w;
    this.q(at(l,-.059,z),at(r,-depth,z),at(r,-depth,z+h),at(l,-.059,z+h),inside,stone);
    this.q(at(l,-.059,z+h),at(r,-depth,z+h),at(0,-depth,brow+.061*w),at(0,-.059,brow),inside,stone);
    this.q(at(r,-depth,z),at(s*.681*w,-depth+.066,z),at(s*.681*w,-depth+.066,z+h),at(r,-depth,z+h),outer,stone);
    this.q(at(r,-depth,z+h),at(s*.681*w,-depth+.066,z+h),at(0,-depth+.066,brow+.25*w),at(0,-depth,brow+.061*w),outer,stone)
   }
   this.q(at(-w*.741,-.014,z+.043*w),at(w*.741,-.014,z+.043*w),at(w*.741,-depth-.13,z+.026*w),at(-w*.741,-depth-.13,z+.026*w),outer,stone);
   return
  }
  for(const d of [-1,1]){
   this.box(...at(d*w*.576,0,z),.128*w,.36*w,h,cor,stone,a);
   this.beam(at(.55*w*d,-.09,z+h),at(0,-.09,z+h+w*.61),w*.126,cor,stone);
  }
  this.box(...at(0,-.12,z),.073*w,.13*w,h+.55*w,tar,iron,a);
  this.box(...at(0,-.13,z+.72*h),w,.13*w,.073*w,tar,iron,a)
 }
 windows(x,y,z,r,n,w,h,style=0,part=.3,phase=0){
  for(let i=0;i<n;i++){
   let a=(i+.5)*TAU/n+phase,glow=this.r()<part;
   this.pane(...polar(x,y,r+.018,a,z),w,h,a+TAU/4,glow?0xffb653:dark,style,glow)
  }
 }
 banner(x,y,z,h=8,c=this.standard,dir=.03,split=false){
  const v=h/8;
  this.beam([x,y,z],[x,y,z+h],.105*v,tar,iron,.071*v);
  this.drum(x,y,z+h-.15*v,.223*v,.01,.72*v,brass,gold,7);
  let last=null;
  const offset=this.range(0,3);
  for(let j=0;j<=18;j++){
   let u=j/18,b=Math.sin(u*7+offset)*u*.12;
   let q=frame(x,y,dir)(h*.78*u,h*b,z+h*(.937-.041*u+.016*Math.sin(u*12)));
   let w=h*(.341-u*.082)*(split?1-.18*u:1),end=[q[0],q[1],q[2]-w];
   let lower=[q[0],q[1],q[2]-.958*w];
   if(last){
    const t=(j-1)/18;
    this.q(last[0],q,lower,last[1],c,M.flag,[[t,0],[u,0],[u,1],[t,1]]);
    this.q(last[1],lower,end,last[2],0xd5bd82,M.flag,[[t,1],[u,1],[u,1],[t,1]])
   }
   last=[q,lower,end]
  }
 }
 pennant(x,y,z,a,w,h,c=this.standard){
  const at=frame(x,y,a);
  this.beam(at(-w*.72,-.13,z),at(w*.72,-.13,z),.12,brass,iron);
  this.q(at(-w/2,-.23,z),at(w/2,-.23,z),at(w/2,-.3,z-h),at(-w/2,-.3,z-h),c);
  this.tri(at(-w/2,-.3,z-h),at(w/2,-.3,z-h),at(0,-.32,z-h-w*.44),c);
  for(let i of [-1,1])this.q(at(i*w*.41,-.31,z),at(i*w*.45,-.31,z),at(i*w*.45,-.37,z-h),at(i*w*.41,-.37,z-h),0xe6c483);
  this.q(at(0,-.34,z-h*.25),at(w*.26,-.34,z-h*.46),at(0,-.34,z-h*.65),at(-w*.26,-.34,z-h*.46),0xe3c891)
 }
 dome(x,y,z,r,h,c,mat=M.metal,n=32,spine=true){
  let last=0;
  for(let i=0;i<11;i++){
   const a=i*TAU/44,b=(i+1)*TAU/44;
   this.drum(x,y,z+h*S(a),r*C(a),Math.max(.001,r*C(b)),h*(S(b)-S(a)),c,mat,n,0,false)
  }
  if(spine){
   for(let i=0;i<16;i++){
    let pts=Array.from({length:9},(_,j)=>polar(x,y,(r+.06)*C(j*TAU/32),i*TAU/16,z+h*S(j*TAU/32)+.06));
    this.path(pts,r*.011,brass,gold,4)
   }
   this.drum(x,y,z+h-.3,r*.115,r*.08,r*.17,c,mat,15);
   this.drum(x,y,z+h+r*.12,r*.08,0,r*.35,brass,gold,10)
  }
 }
 tower(x,y,z,r,h,spire=0,opts={}){
  const {c=this.stone,trim=this.trim,cap=this.cap,n=r<4?16:32,banner=0,band=true,win=1,gilt=false,broken=0,slits=true,torch=.23,flute=false,detail=1}=opts;
  const peak=z+h,cast=peak-.135*r;
  this.drum(x,y,z,r*1.21,r,h*.22,tint(c,.86),stone,n,0,false);
  this.drum(x,y,z+h*.22,r,r,h*.78,c,stone,n,0,false);
  if(band){
   this.ring(x,y,z+h*.221,r*1.04,Math.min(.58,h*.022),trim,n);
   this.ring(x,y,peak-r*.93,r*1.027,.32,trim,n);
   if(h>r*3.6)this.ring(x,y,z+h*.55,r*1.024,.45,tint(trim,.92),n);
  }
  const count=Math.max(5,Math.round(r*1.64));
  if(win>0){
   const w=clamp(r*.146,.48,2.35),wh=Math.min(w*2.4,h*.175);
   this.windows(x,y,peak-.55*r-wh,r,count,w,wh,win,torch);
   if(h>r*2.34&&slits){
    let levels=Math.min(7,Math.floor((h-r*1.14)/(4.8+w)));
    for(let i=0;i<levels;i++){
     const p=z+h*.27+i*(h*.64-r*.94)/Math.max(levels,1);
     this.windows(x,y,p,r,Math.max(5,Math.round(count*.8)),w*.64,wh*.67,i===levels-1?1:0,torch*.6,i%2?.33:0)
    }
   }
  }
  if(flute){
   for(let i=0;i<count;i++){
    let a=i*TAU/count;
    this.drum(...polar(x,y,r,a,z),r*.185,r*.066,h,trim,stone,7)
   }
  }
  if(detail>0){
   for(let i=0;i<count*2;i++){
    const a=i*TAU/(count*2);
    this.box(...polar(x,y,r*1.029,a,peak-r*.32),r*.136,.35,r*.207,tint(c,.9),stone,a)
   }
  }
  this.drum(x,y,cast-.084*r,r,r*1.132,r*.126,trim,stone,n);
  this.ring(x,y,cast+.036*r,r*1.134,.11*r,c,n);
  if(spire>0){
   this.drum(x,y,peak,r*1.215,r*1.22,.23,tar,iron,n);
   this.drum(x,y,peak+.2,r*1.22,r*.89,spire*.14,cap,roof,n,0,false);
   this.drum(x,y,peak+.2+spire*.14,r*.89,.045,spire*.86,cap,roof,n);
   if(gilt||detail===2){
    for(let j=0;j<8;j++){
     const a=TAU*j/8;
     this.path([polar(x,y,r*1.22,a,peak+.2),polar(x,y,r*.896,a,peak+.2+spire*.14),[x,y,peak+spire+.2]],Math.max(.05,r*.018),gilt?brass:tint(cap,.54),gilt?gold:iron,4)
    }
   }
   this.drum(x,y,peak+spire-.22,r*.065,.003,r*.37,brass,gold,9)
  }else if(spire===0)this.crown(x,y,peak,r*1.13,c,Math.round(r*2.26+3),Math.min(1,r*.15),Math.min(1.49,r*.265),broken);
  if(banner)this.banner(x,y,peak+Math.max(0,spire),Math.max(6,r*1.52),banner);
  return peak+Math.max(0,spire)
 }
 wall(a,b,wide,h,c=this.stone,opts={}){
  const {trim=this.trim,merlons=true,blocks=3.1,buttress=false}=opts;
  const dx=b[0]-a[0],dy=b[1]-a[1],angle=Math.atan2(dy,dx),w=Math.hypot(dx,dy);
  const q=frame(a[0],a[1],angle),z=a[2],dz=b[2]-z,y=q(w*.5,0,0);
  const slope=(u,v,e)=>q(u,v,z+e+dz*u/w);
  function side(low,up,d,e,col){
   for(const s of [-1,1])this.q(slope(0,s*d,low),slope(w,s*d,low),slope(w,s*e,up),slope(0,s*e,up),col,stone)
  }
  side.call(this,0,h*.81,wide*.625,wide*.5,c);
  side.call(this,h*.805,h-.64,wide*.5,wide*.53,c);
  side.call(this,h-.65,h,wide*.588,wide*.588,trim);
  this.q(slope(0,-wide*.58,h),slope(w,-wide*.58,h),slope(w,wide*.58,h),slope(0,wide*.58,h),tint(c,.76),stone);
  for(const u of [0,w])this.q(slope(u,-wide*.56,0),slope(u,wide*.56,0),slope(u,wide*.56,h),slope(u,-wide*.56,h),c,stone);
  if(merlons){
   const n=Math.max(1,Math.round(w/blocks));
   for(let i=0;i<n;i++){
    const u=(i+.52)*w/n;
    this.box(...slope(u,-wide*.474,h-.052),w/n*.52,Math.min(.92,wide*.31),1.38,tint(c,this.range(.9,1.05)),stone,angle);
    if(buttress&&i%4===1)this.box(...slope(u,-wide*.556,.05),1.52,1.84,h*.915,trim,stone,angle)
   }
  }
 }
 gate(x,y,z,w,h,a=0,c=this.trim,panel=tar,frameOnly=false){
  const at=frame(x,y,a),r=w*.5,wide=w*.139,base=z+h-r;
  const cc=tint(panel,.67);
  for(const d of [-1,1]){
   this.box(...at((r+wide*.5)*d,-.14,z),wide,.85,base-z,c,stone,a);
   this.box(...at((r+wide*.5)*d,-.14,base-.18),wide*1.26,1.1,.32,brass,stone,a)
  }
  let from=null;
  for(let j=0;j<=18;j++){
   const angle=j*TAU/36,edge=at(r*C(angle),-.51,base+r*S(angle)),outer=at((r+wide)*C(angle),-.51,base+(r+wide)*S(angle));
   if(from){
    this.q(from[0],edge,outer,from[1],tint(c,.96+.075*(j%2)),stone);
    if(!frameOnly)this.tri(at(0,-.11,base),at(r*C(angle),-.11,base+r*S(angle)),at(r*C(angle-TAU/36),-.11,base+r*S(angle-TAU/36)),panel,wood);
   }
   from=[edge,outer]
  }
  if(frameOnly)return;
  this.q(at(-r,-.11,z),at(r,-.11,z),at(r,-.11,base+.014),at(-r,-.11,base+.014),panel,wood);
  this.box(...at(0,-.175,z),.106,.106,h,cc,iron,a);
  for(let i=0;i<3;i++)this.box(...at(0,-.188,z+(base-z)*(.12+.37*i)),w,.12,.124,0x292326,iron,a)
 }
 arch(a,b,width,spring,h,c=this.stone,count=1,railing=true){
  const d=Math.hypot(b[1]-a[1],b[0]-a[0]),rot=Math.atan2(b[1]-a[1],b[0]-a[0]),p=frame(a[0],a[1],rot);
  const at=(u,v,w)=>p(u,v,a[2]+(b[2]-a[2])*u/d+w);
  for(let k=0;k<count;k++){
   const l=k*d/count,r=(k+1)*d/count,mid=(l+r)/2,rad=(r-l)*.442;
   let old;
   for(let j=0;j<=18;j++){
    const angle=j*TAU/36,x=mid-rad*C(angle),y=-(h+.01)+S(angle)*(h-1.33),side=width*.5;
    let A=[at(x,-side,y),at(x,-side,0),at(x,side,0),at(x,side,y)];
    if(old){
     for(let i=0;i<4;i++)this.q(old[i],old[(i+1)%4],A[(i+1)%4],A[i],i===0||i===2?c:tint(c,.8),stone);
     for(let i of [-1,1]){
      let e=side*i+i*.038;
      this.q(at(old.x,e,old.y),at(x,e,y),at(x,e,y+.72),at(old.x,e,old.y+.72),tint(this.trim,.84+.14*(j%2)),stone)
     }
    }
    A.x=x;A.y=y;old=A
   }
  }
  for(let k=0;k<=count;k++){
   const x=k*d/count,dh=h+spring;
   this.box(...at(x,0,-dh),d/count*.13,width*1.13,dh,c,stone,rot);
   this.box(...at(x,0,-h-.62),d/count*.16,width*1.19,.9,this.trim,stone,rot)
  }
  if(railing)for(let v of [-1,1]){
   const w=v*width*.49;
   this.q(at(0,w,-.22),at(d,w,-.22),at(d,w,1.35),at(0,w,1.35),c,stone);
   this.beam(at(0,w,1.29),at(d,w,1.29),.22,this.trim,stone,.22,4)
  }
 }
 rope(a,b,w,sag=3.6){
  const start=this.n;
  const ang=Math.atan2(b[1]-a[1],b[0]-a[0]),dx=Math.hypot(b[1]-a[1],b[0]-a[0]),n=Math.ceil(dx/.71),at=frame(a[0],a[1],ang);
  const pos=(t,y,d)=>at(t*dx,y,mix(a[2],b[2],t)-sag*4*t*(1-t)+d);
  for(let k=0;k<=n;k++){
   const t=k/n;
   this.box(...pos(t,0,-.14),dx/n*.98,w,.26,tint(oak,this.range(.78,1.24)),wood,ang);
   for(let v of [-1,1]){
    let y=w*.467*v;
    if(k%4===0||k===n)this.beam(pos(t,y,-.24),pos(t,y,1.86),.082,oak,wood);
    if(!k)continue;
    for(let h of [.02,.85,1.73])this.beam(pos(t-1/n,y,h),pos(t,y,h),h===.85?.049:.088,0x977751,wood,.065,5)
   }
  }
  for(let i=start;i<this.n;i++)this.u[i*3+2]+=64;
 }
 pitched(x,y,z,w,d,h,c=this.cap,a=0,base=this.stone,hip=0){
  const at=frame(x,y,a),e=.38,r=w/2+e,v=d/2+e;
  const left=at(-r+hip,0,z+h),right=at(r-hip,0,z+h);
  for(let f of [-1,1]){
   this.q(at(-r,v*f,z),at(r,v*f,z),right,left,c,roof);
   const side=at((r-hip)*f,0,z+h);
   this.tri(at(r*f,-v,z),at(r*f,v,z),side,hip>0?c:base,hip>0?roof:stone)
  }
  this.beam(left,right,.16,tint(c,.77),iron,.16,4)
 }
 hall(x,y,z,w,d,h,spire=5,a=0,opts={}){
  const {c=this.stone,trim=this.trim,cap=this.cap,p=2,style=1,g=0,k=0,b=0,mat=stone}=opts;
  const at=frame(x,y,a);
  this.box(x,y,z,w,d,h,c,mat,a);
  this.box(x,y,z+h*.122,w+.46,d+.46,.57,tint(trim,.8),stone,a);
  this.box(x,y,z+h-.83,w+.49,d+.49,.79,trim,stone,a);
  if(spire>0)this.pitched(x,y,z+h,w,d,spire,cap,a,c,k);
  let n=Math.max(3,Math.round(w/4.4));
  for(let dir of [-1,1]){
   for(let i=0;i<n;++i){
    let u=w*((i+.5)/n-.5);
    for(let j=0;j<p;j++){
     let h0=z+h*(.22+j*.69/p),ww=Math.min(1.48,h*.212/p);
     if(dir<0&&g&&Math.abs(u)<g*.52+1&&h0<z+g*1.7)continue;
     let glowing=this.r()<.42;
     this.pane(...at(u,dir*d/2,h0),ww,Math.min(ww*2,h/p*.55),a+(dir>0?Math.PI:0),glowing?0xffc052:dark,style,glowing);
    }
    if(b&&i>0)this.box(...at(u-w/n*.5,dir*d/2,z),.9,1.58,h*.903,trim,stone,a)
   }
   let count=Math.max(1,Math.round(d/4.6));
   for(let j=0;j<count;j++){
    const v=d*((j+.5)/count-.5);
    this.pane(...at(dir*w/2,v,z+h*.6),1.1,h*.22,a+dir*TAU/4,dark,1)
   }
  }
  if(g)this.gate(...at(0,-d/2,z+.02),g,Math.min(h*.7,g*1.48),a,trim);
 }
 home(x,y,z,w,d,h,a=0,opts={}){
  const {c=this.pick(this.walls),cap=this.pick(this.roofs),size=.58,basic=false,rich=false,shape=0,lights=.22,stack=false}=opts;
  const at=frame(x,y,a),e=z+h,hh=d*size;
  this.box(x,y,z-1.95,w,d,h+1.95,c,stone,a);
  if(!shape)this.pitched(x,y,e,w,d,hh,cap,a,c,rich?d*.23:0);
  else{
   this.box(x,y,e-.13,w+.3,d+.3,.52,cap,stone,a);
   if(shape===2)this.drum(x,y,e+.36,d*.47,.18,hh,cap,roof,8)
  }
  if(basic){
   for(let dir of [-1,1])for(let j of [-.21,.21]){
    const glow=this.r()<lights;this.pane(...at(w*j,dir*d/2,e-2.6),.858,1.65,a+(dir>0?Math.PI:0),glow?0xffb643:dark,0,glow)
   }
   return
  }
  const rows=clamp(Math.round(h/3.61),1,4),cols=Math.max(2,Math.floor(w/3.34));
  for(let r=0;r<rows;r++){
   const t=e-2.91-r*h/rows;
   if(r>0)this.box(x,y,t+2.23,w+.2,d+.2,.22,rich?tar:tint(c,.67),wood,a);
   for(const s of [-1,1]){
    for(let i=0;i<cols;i++){
     const lit=this.r()<lights;
     this.pane(...at(w*((i+.5)/cols-.5),s*d/2,t),.92,1.56,a+(s>0?Math.PI:0),lit?0xffaf43:dark,rich?1:0,lit);
    }
    this.pane(...at(s*w/2,0,t),1,1.74,a+s*TAU/4,dark,0)
   }
  }
  if(!shape&&this.r()<.57||stack){
   const chimney=at(w*.286,d*.119,e);
   this.box(...chimney,1,1,hh+.72,tint(c,.78),stone,a);
   if(stack)this.smoke(chimney[0],chimney[1],e+hh+.72,2.3,.82)
  }
  if(rich){
   for(let u of [-1,1])this.box(...at(u*(w/2-.04),-d/2,z),.31,.37,h,tar,wood,a);
   this.box(...at(0,-d/2,z),1.81,.24,2.86,tar,wood,a)
  }
 }
 pier(x,y,w,d,a=0,height=1.9){
  const at=frame(x,y,a);
  this.box(x,y,height-.6,w,d,.6,0x81705b,timber,a);
  const n=Math.round(w/3);
  for(let i=0;i<=n;i++)for(let j of [-1,1]){
   this.drum(...at((i/n-.5)*w,j*d*.5,-1),.29,.27,height+2,oak,wood,7)
  }
 }
 ship(x,y,k,a=0,hue=0xe7d6af,rig=2){
  const start=this.n;
  const at=frame(x,y,a),p=(u,v,h)=>at(k*u,k*v,k*h);
  const outline=(t,d,h)=>p((t-.5)*(27+1.75*h),Math.sin(t*Math.PI)**.63*d*(2.97+h*.35),h+1.74*(t*2-1)**4);
  for(let j=0;j<18;j++){
   let u=j/18,t=(j+1)/18;
   for(let dir of [-1,1]){
    this.q(outline(u,dir,-.6),outline(t,dir,-.6),outline(t,dir,2.8),outline(u,dir,2.8),0x693f2a,wood);
    this.beam(outline(u,dir,2.75),outline(t,dir,2.75),k*.175,0xc89b53,wood,k*.17,4)
   }
   this.q(outline(u,-1,2.74),outline(u,1,2.74),outline(t,1,2.74),outline(t,-1,2.74),0x946f47,wood)
  }
  this.box(...p(-9,0,3),6*k,4.9*k,1.95*k,oak,wood,a);
  this.beam(p(11,0,3),p(23,0,8),.256*k,oak,wood,.16*k);
  if(!rig){for(let i=start;i<this.n;i++)this.u[i*3+2]+=32;return}
  for(let i=0;i<rig;i++){
   const u=rig===1?0:4-10*i,h=i===0?24:18;
   this.beam(p(u,0,2),p(u,0,h),.323*k,tar,wood,.171*k);
   for(const r of [-1,1]){
    this.beam(p(u-r*.32,0,h-2),p(u-1,r*3.42,2.5),.038*k,tar,iron,.037*k,4);
    this.beam(p(u,0,h-4),p(r*14,0,4),.044*k,tar,iron,.042*k,4)
   }
   this.beam(p(u,0,h-1),p(18,0,6),.04*k,tar,iron,.04*k,4);
   for(let j=0;j<2;j++){
    const sh=h-2.1-j*(h-6)*.46,hh=(h-6)*.438,w=(j?6.44:5.42)*(1-i*.19);
    const pt=(t,q)=>p(u+.18*w*q+2.13*S(t*Math.PI),q*w*(1+.09*t),sh-hh*t+.42*q*q);
    this.beam(pt(0,-1.14),pt(0,1.14),.15*k,tar,wood,.15*k);
    for(let v=0;v<6;v++)for(let l=-3;l<3;l++){
     let t=v/6,b=t+1/6;
     this.q(pt(t,l/3),pt(b,l/3),pt(b,(l+1)/3),pt(t,(l+1)/3),tint(hue,l%2?.95:1),M.sail)
    }
   }
   this.banner(...p(u,0,h-1),k*3.2,this.standard)
  }
  for(let i=start;i<this.n;i++)this.u[i*3+2]+=32;
 }
}
