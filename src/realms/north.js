import {TAU,C,S,clamp,smooth,mix,N,F,frame,polar,blend,tint,lerp,random,M} from './mesh.js';
import {heartTree} from './weirwood.js';
import {Yard} from './craft.js';
const snow=0xdfe4e6;
const north=[0x685044,0x71685e,0x887967,0x655951,0x857765,0x50443c];
const shale=[0x778798,0x49565c,0x747980,0x555f68,0x464a50];
function crag(b,x,y,z,r,w,h,c) {
 b.pillar(x,y,z,r,w,h,c,{rows:5,n:13,taper:.48,rough:.3,snow:.66})
}
function copses(b,n,d,f,avoid,height=1){
 for(let i=0;i<n;i++){
  let angle=b.r()*TAU,r=d+b.r()*(f-d),x=r*C(angle),y=r*S(angle);
  let z=b.floor(x,y);
  if(z<.3||avoid(x,y)||N(x/72,y/68)<-.38&&b.r()<.91)continue;
  b.tree(x,y,z-1.35,height*b.range(9,22),b.r()>.89?1:0,b.range(.69,1.13))
 }
}
function bough(b,x,y,z,w,a,tilt,red=0){
 const span=w*.48,dx=C(a)*span,dy=S(a)*span;
 const l=red?-.003:-.504,r=red?-.49:-.994;
 let pos=(u,v)=>[x+u*dx+dy*C(tilt)*v,y+u*dy-dx*C(tilt)*v,z+v*span*S(tilt)];
 const color=tint(red?0xffe2df:0xb4cbc1,b.range(.71,1.18));
 b.canopy.q(pos(-1,0),pos(1,0),pos(1,2),pos(-1,2),color,M.leaf,[[l,-.01],[r,-.01],[r,-.99],[l,-.99]])
}
function ward(b,ring,rx,ry,z,h,col){
 const inner=ring===1;let loc=[];
 for(let i=0;i<20;i++){
  let a=-TAU*.25+(i+.5)*TAU/20,u=C(a),v=S(a);
  loc.push([rx*u*(1+.19*v*v),ry*v*(1+.24*u*u)+S(3*a)*3,z])
 }
 for(let i=0;i<20;i++){
  let v=loc[i];if(i!==19)b.wall(v,loc[(i+1)%20],inner?5.8:4.85,h,col,{buttress:true});
  if(i===19||i===0||i%2===1||i===4||i===16){
   const r=inner?5.84:4.45,spire=i%3===1||i===0||i===19?r*1.19:0;
   b.tower(...v,r,h+b.range(2.8,6),spire,{c:col,banner:i%4===0?0xdedfd6:0,win:1,slits:false,detail:0})
  }
 }
 const w=loc[0][0]*2,y=loc[0][1];
 b.hall(0,y,2,w-1,11,h+2,inner?5.4:5.2,0,{p:2,c:col,g:8,k:1.6,b:1,style:2});
 for(let sign of [-1,1]){
  b.tower(sign*6.4,y-6,z,3.45,h+4,5.2,{slits:false});
  b.pennant(sign*5.98,y-9.46,z+h,0,2.28,7,0xa8adad)
 }
}
export function winterfell(){
 const b=new Yard(12,{sigil:0,light:[-.84,-.21,.37],shade:0x7589a7,air:0xb1c5d7,sun:0xffba71,cloud:.42,sky:0x627f9b,fog:.00107,wind:.94,snow:.46,cast:240,ocean:0x142d34,chop:.18});
 b.stone=0x999895;b.trim=0xbeb8ae;b.cap=0x303e4a;b.standard=0xe6e3d5;
 b.roofs=shale;b.walls=north;b.water=true;
 const moat=(x,y)=>(Math.abs(x)/134)**2.6+(Math.abs(y)/108)**2.6;
 const f=(x,y)=>{
  const d=moat(x,y);
  let grove=((x-49)/15)**2+((y-10)/10)**2;
  const pool=1-smooth(.67,1.32,grove+.24*F(x*4,y*3));
  const r=Math.hypot(x,y);
  const open=smooth(137,290,r);
  const path=(1-smooth(3.4,9.6,Math.abs(x-6*S(y/28))))*smooth(-102,-132,y);
  const high=26*open+smooth(303,690,r)*(47+31*N(x*.009,y*.009));
  const g=F(x,y);
  let z=2.7+g*.97+high*(.46*N(x*.008,y*.009)+.43+.14*g)*(1-path*.8)-pool*6.1;
  if(d>.35&&d<1.36)z-=6.8*smooth(.43,.593,d)*(1.-smooth(.83,1.1,d));
  return z
 };
 b.floorMesh(f,830,338,(x,y,h)=>{
  let k=F(x,y),r=moat(x,y),open=smooth(1,3,r);
  let path=(1-smooth(3.4,8.5,Math.abs(x-6*S(y/28))))*smooth(-100,-117,y);
  let col=blend(0x74695d,0xdadcd6,.58+F(x*3,y*3)*.8+k*.63+open*.36-path);
  if(r>.53&&r<1.21)col=0x676957;
  return col
 });
 b.horizon(-12,106,.62,[0x66717b,0x77818b],TAU,0,1189);
 copses(b,11000,149,702,floorCut);
 function floorCut(x,y){return (Math.abs(x)<101&&y<-112&&y>-227)||(Math.abs(x-6*S(y/28))<8&&y<0)}
 for(let i=-7;i<=7;i++)for(let j=0;j<9;j++){
  if(!i||b.r()<.28)continue;
  const y=-131-j*12+b.range(-3.6,3.2),x=i*13.51+3.2*S(y*.04)+b.range(-2.41,2.23);
  b.home(x,y,f(x,y)-1.54,b.range(7,11.54),b.range(5.3,9.16),b.range(4.9,10.35),b.range(-.39,.31),{rich:Math.abs(i)<4,basic:Math.abs(i)>4,stack:b.r()<.115})
 }
 b.arch([0,-113,3.14],[0,-78,3.14],9.13,2.8,3,b.stone,4);
 ward(b,0,134,108,-5,31,0x98948b);
 ward(b,1,103,81,-5,37,0xaba9a2);
 const white=0xbac2c3;
 // Timber fences, carts and stacked fuel follow the road into town.
 for(let s of [-1,1])for(let j=0;j<70;j++){
  let y=-119-j*1.81,x=s*6+3.2*S(y*.04),z=f(x,y)-.12;
  if(j%9>6)continue;
  b.drum(x,y,z,.106,.096,1.5,0x645343,M.wood,6);
  for(let t of [.42,1.1])b.beam([x,y,z+t],[s*6+3.2*S((y-1.8)*.04),y-1.88,z+t],.079,0x5b4c3f,M.wood);
 }
 for(let j=0;j<58;j++){
  let x=(j%2?1:-1)*b.range(13,86),y=-119-b.range(0,3),z=f(x,y);
  b.drum(x,y,z-.2,.53,.51,1.48,0x70513c,M.wood,11)
 }
 for(let i=0;i<41;i++){
  let v=b.range(-96,98),z=f(v,-110);
  if(Math.abs(v)<9)continue;
  b.tree(v,-115-b.range(0,4),z-.82,b.range(4.3,12.8),0,1.07);
 }
 for(let d of [-1,1]){
  for(let y of [-119,-141,-168]){
   let x=d*6+2.9*S(y/28),z=f(x,y);
   b.drum(x,y,z-.6,.22,.18,4.1,0x5a4037,M.wood,8);
   b.drum(x,y,z+3.43,.29,.68,.66,0x332428,M.iron,10);
   b.flame(x,y,z+4.12,.69)
  }
 }

 b.hall(-18,12,1,45,34,48,10,.08,{b:1,p:5,g:7,k:6,style:2});
 for(let s of [-1,1])for(let t of [-1,1]){
  const r=t<0?7.4:8.2;
  b.tower(-18+21.4*s,12+15.8*t,1.41,r,t<0?54:61,s*t===1?14:0,{banner:t===1?white:0,win:2,detail:2})
 }
 b.tower(-23,19,47,10.2,25,2,{win:2,banner:white});
 b.tower(-8,14,50,5.6,19,11,{win:1});
 // The enclosed bridge crosses high above the ward.
 b.arch([-40,10,25],[-68,10,25],4.37,14,10,b.stone,2);
 b.hall(-56,10,25,29,5.22,5.9,2.14,0,{p:1,style:1,mat:M.wood});
 b.hall(-74,8,1,17,34,26,6,0,{g:5,p:3});
 b.hall(-37,-40,1.5,49,17,20,9,.1,{p:1,g:6,k:2,style:2,b:1});
 b.banner(-54,-42,31,9.47,white);
 b.tower(-61,-28,1,7,28,7,{banner:white});
 b.tower(-64,34,1.3,11.3,27,0,{win:2,detail:1});
 b.tower(-52,49,1.4,7.3,36,0,{c:0x75726b,broken:.61});
 for(let i=0;i<11;i++)b.drum(...polar(-52,49,5,i*.23,37),1.41,1,7*b.r(),0x777777,M.stone,6);
 b.hall(-15,54,1.65,33,14,22,6,.05,{p:2,style:1,k:1});
 b.hall(28,58,2,28,13,20,5,-.12,{p:3,g:3});
 b.hall(65,47,1,24,13,21,6,-.32,{g:4});
 b.tower(63,-36,.92,6.6,37,11,{banner:white});
 b.hall(41,-43,1,28,12,12,6,.14,{p:2,cap:0x354450});
 for(let i=0;i<4;i++){
  b.hall(35+i*10,-60,2.3,9.14,13.62,5.94,3,0,{p:1,c:0x8b9468,cap:0xa8b78b,mat:M.glass});
  for(let j=0;j<9;j++)b.box(31+i*10+j,-60,9.5,.12,12,.12,0x655444,M.iron)
 }
 b.hall(-34,-61,1,32,11,10,4.2,.02,{p:1,g:4,k:2});
 for(let i=0;i<11;i++){
  const x=i*3-45,z=b.range(17.2,18.4);
  b.box(x,-40,28,1.41,1.61,5,0x635851,M.stone);
  if(i%3===0)b.smoke(x,-40,33,3.5,.94,0xc2c4c4,.32)
 }
 for(let j=0;j<190;j++){
  const x=b.range(16,86),y=b.range(-17,44),z=f(x,y);
  if(z<1||((x-49)/20)**2+((y-12)/15)**2<1||Math.abs(x-49)<16.46&&y<23)continue;
  let nearest=Math.hypot(x-49,y-4);
  b.tree(x,y,z-.5,b.range(8.13,21.8)*smooth(3,27,nearest),b.pick([0,0,1,1,2]),b.range(.71,1.06))
 }
 heartTree(b,49,21,2.4,30,bough);
 for(let i=0;i<470;i++){
  const a=b.r()*TAU,r=b.range(1.06,1.86),x=49+r*15.4*C(a),y=10+r*10.5*S(a);
  let z=b.floor(x,y);
  if(Math.abs(x-49)<6&&y<9||z<1.4)continue;
  bough(b,x,y,z-.3,b.range(.65,3.87),b.r()*TAU,b.range(.46,1.89));
 }
 for(let i=0;i<570;i++){
  const x=49+b.range(-19,18),y=16+b.range(-14,10),z=Math.max(.076,b.floor(x,y)+.16);
  b.tri([x-.09,y,z],[x+.17,y+.192,z+.029],[x+.09,y+.19,z],b.pick([0xbf2214,0xd12c1e,0x901614]))
 }

 for(let i=0;i<3;i++){
  const x=34+11*i;
  b.drum(x,37,3,4.9,4.3,.55,0x426f79,M.glass,17);
  b.smoke(x,37,3.6,4.13,.54,0xe0e5e1,.62)
 }
 for(let i=0;i<27;i++){
  let x=b.r()*TAU,r=b.range(1.17,1.35),y=10+S(x)*r*10;x=49+15*C(x)*r;
  crag(b,x,y,1.6,b.range(.92,2.3),1.56,b.range(1,2.3),0x858786)
 }
 b.flock(-50,-5,83,36,11);b.flock(71,12,48,17,5);
 return b
}


function grove(b){
 const r=random(12);
 const x0=72,y0=351;
 for(let i=0;i<7600;i++){
  const a=r()*TAU,d=52+410*Math.sqrt(r()),x=x0+C(a)*d,y=y0+S(a)*d;
  if(y<174||d<70&&r()>.47||Math.abs(x-5*S(y/41))<4.75)continue;
  const cluster=N(x*.018,y*.012)+N(x*.007,y*.007)*.344;
  if(cluster<-.329&&r()>.16)continue;
  const h=9.19+18.51*r()+5*cluster;
  b.tree(x,y,b.floor(x,y)-2.3,h,r()>.84?1:0,.59+.48*r(),d<108)
 }
 // Nine old trees on rising ground, separated by an open snowy center.
 for(let j=0;j<9;j++){
  const a=j*TAU/9+.96+r()*.15,x=x0+(31+6*r())*C(a),y=y0+(34+6*r())*S(a),z=b.floor(x,y)-3.51,h=23+r()*7;
  const p=(x0,y0,z0)=>[x+x0*h,y+y0*h,z+z0*h];
  const wood=0xd3cbba;
  b.beam(p(0,0,-.22),p(.028,.01,.46),h*.087,wood,M.bark,h*.061,11);
  b.beam(p(.028,.01,.46),p(-.016,.04,.78),h*.065,wood,M.bark,h*.024,11);
  for(let i=0;i<14;i++){
   let v=i*2.399+2.3*r(),k=.184+r()*.27,m=.69+.31*r()-k*.34;
   let mid=p(.56*k*C(v-.31),.61*k*S(v-.31),m*.744),tip=p(k*C(v),k*S(v),m);
   b.beam(p(.026,.01,m*.51),mid,h*.032,wood,M.bark,h*.021,7);
   b.beam(mid,tip,h*.022,wood,M.bark,h*.005,6);
   b.beam(p(0,0,.23),p(.18*C(v),.17*S(v),-.09),h*.034,wood,M.bark,h*.006,7);
   for(let q=0;q<6;q++){
    const t=r()*TAU;
    bough(b,tip[0]+C(t)*2,tip[1]+S(t)*2,tip[2]-r()*2.82,h*(.249+r()*.17),t,.48+r(),1)
   }
  }
  for(let i=0;i<36;i++){
   let v=r()*TAU,dx=x+15*C(v)*r(),dy=y+15*S(v)*r(),t=b.floor(dx,dy);
   b.tri([dx-.29,dy,t+.14],[dx+.23,dy+.16,t+.18],[dx-.16,dy+.3,t+.27],0x9c2118)
  }
 }
}
export function castleBlack(){
 const b=new Yard(201,{light:[.8,-.31,.29],shade:0x7c99bc,sky:0x6d8bab,sun:0xffb780,air:0xb8d0e1,cloud:.37,wind:1.32,fog:.00098,snow:.87,cast:345,center:[0,21,76]});
 b.stone=0x847e77;b.trim=0x94908e;b.cap=0x374656;b.standard=0x1a2329;
 b.walls=north;b.roofs=shale;
 const valley=(x,y)=>{
  const z=smooth(94,560,Math.hypot(x,y-25));
  const road=1-smooth(1.9,9.3,Math.abs(x-4*S(y/41)));
  return 3+1.37*F(x,y)+z*(19+Math.abs(N(x*.005,y*.004))*48+23*F(x*.42,y*.42)+5.23*F(x,y))*(1-.39*road)
 };
 b.floorMesh(valley,1530,327,(x,y,z)=>blend(0xa1abaf,0xd2e3ed,.74+.49*F(x*2,y*2)-.5*(1-smooth(2,6,Math.abs(x-4*S(y/41))))),M.snow,1.8,0,70);
 b.horizon(-27,267,.9,[0xb8c6d6,0xb3c3cd],TAU,0,1690);
 copses(b,16800,70,974,(x,y)=>Math.hypot(x-72,y-351)<57||y<174&&y>-64||Math.abs(x-4*S(y/41))<7||y<53&&Math.abs(x)<163&&y>-124,.978);
 grove(b);
 const lift=x=>213+3*N(x*.018,2)+42*smooth(261,1120,Math.abs(x))*(.78+.6*N(x*.005,1.34));
 const steps=726;
 function edge(x,z,north=0){
  let depth=1-z/215;
  let spine=8*N(x*.009,5)*smooth(61,204,Math.abs(x))+N(x*.033,.027*z)*1.4;
  let sharp=1.21*N(x*.126+.013*z,3+z*.041)+.36*N(x*.56,z*.097);
  const bend=smooth(-338,-1490,x)*271-111*smooth(247,1285,x);
  return 52+spine+sharp+bend+(north?84+9*depth:-15*depth)
 }
 const X=i=>{let t=(2*i/steps-1);return Math.sign(t)*1750*Math.abs(t)**1.82};
 const rows=67;
 for(let side of [0,1]){
  for(let j=0;j<=rows;j++)for(let i=0;i<=steps;i++){
   const x=X(i),t=j/rows,z=-8+(lift(x)+8)*t,y=edge(x,z,side);
   const stripe=.16*N(x*.041,z*.019)+.13*N(x*.15+.011*z,.007*z)+.1*N(x*.38,.07*z);
   let col=blend(0x497a9f,0xbfe1f3,.32+t*.47+stripe);
   col=blend(col,0xe5edf2,smooth(.66,1.03,t+.049*stripe+N(x*.25,.021*z)*.073));
   const v=b.vert([x,y,z],col,M.ice);
   if(i&&j){let q=v-steps-1;b.face(q-1,q,v);b.face(v,v-1,q-1)}
  }
 }
 for(let i=0;i<steps;i++){
  const x=X(i),u=X(i+1),z=lift(x),w=lift(u);
  b.q([x,edge(x,z),z],[u,edge(u,w),w],[u,edge(u,w,1),w],[x,edge(x,z,1),z],0xdce8ee,M.snow);
  if(Math.abs(x)<331){
   let n=Math.floor((u-x)*.5+1);
   for(let j=0;j<n;j++){
    const a=b.range(x,u),t=lift(a);
    let y=edge(a,t);
    b.drum(a,y,t-7.3,.07,b.range(.54,1.54),7.51,0xc1e1ed,M.ice,7)
   }
  }
 }
 // A winch and its iron cage rise beside the end of the kingsroad.
 const black=0x322b27,brown=0x594739;
 b.gate(0,34.59,2.1,5.8,10,0,0x90b5c6,0x1c2933);
 for(let i=0;i<9;++i)b.box(i*.65-2.62,33.76,3,.19,.19,8.37,0x151615,M.iron);
 b.hall(-13,67,lift(-13)-.8,15.5,9.76,6,5,-.08,{g:3.01,mat:M.wood,p:1});
 b.smoke(-13,65,224,3.83,1.24,0xdbe0dd,.44);
 b.box(10,53,211,7.7,31,2.16,brown,M.wood);
 for(let d of [-1,1]){
  b.beam([10+d*2.94,58,211],[10+d*2.94,58,228],.38,black,M.wood);
  b.beam([10+d*2.94,62,211],[10+d*2.94,35,227],.29,brown,M.wood);
  b.beam([10+d*2.94,36,226],[10+d*2.94,63,226],.51,black,M.wood)
 }
 b.beam([6.5,35,227],[13.5,35,227],.71,black,M.iron);
 b.beam([10,35,227],[10,29,126],.157,0x151719,M.iron,.13,7);
 for(let j=0;j<2;j++)b.box(10,29,120+j*5.96,5.88,5.88,.35,black,M.iron);
 for(let a of [-1,1])for(let i=-3;i<=3;i++){
  b.box(10+a*2.7,29+i*.83,120,.157,.157,5.99,black,M.iron);
  b.box(10+i*.83,29+a*2.7,120,.157,.157,5.99,black,M.iron)
 }
 // Timber switchbacks on braces, with rails and individual treads.
 for(let j=0;j<7;j++){
  const left=j%2===0,x=left?-104:-29,dx=left?75:-75,z=3+j*30;
  const wallY=f=>edge(x+f*dx,z+f*30)-7;
  const at=(f,t,v)=>[x+f*dx,wallY(f)+t,z+f*30+v];
  for(let k=0;k<105;k++){
   const f=k/105,u=(k+1)/105;
   b.box(...at(f,0,-.32),.84,4.7,.48,tint(brown,b.range(.76,1.2)),M.wood);
   for(let d of [-1,1]){
    if(k%4===0)b.beam(at(f,d*2.06,-.52),at(f,d*2.06,1.61),.109,black);
    b.beam(at(f,d*2.06,1.43),at(u,d*2.06,1.43),.142,brown,M.wood,.14,4)
   }
   if(k%13===0){
    b.beam(at(f,-2.7,-.53),at(f,10,-.53),.38,black);
    b.beam(at(f,-2.6,-.6),at(f,11,-12.7),.34,brown)
   }
  }
  b.box(...at(1,.3,-.85),7.12,7.25,.99,brown,M.wood)
 }
 b.hall(-43,-5,1.5,31,13,15,8,.19,{p:2,g:5,b:1,mat:M.wood});
 b.hall(34,-25,1.5,27,17,12,7.8,-.13,{p:2,g:5,b:1});
 b.tower(-17,6,1.2,5.23,61.3,9.1,{c:0x665f56,banner:b.standard,win:1});
 b.tower(43,6,1.5,8.51,37,5.1,{c:0x716e67,win:2,banner:b.standard});
 b.tower(61,15,1.5,5.4,28,0,{c:0x585550,win:1,broken:.49});
 b.tower(-64,9,1,8.41,36,0,{broken:.48,c:0x595450});
 b.tower(-27,-48,1,8.7,28,9.2,{banner:b.standard});
 b.tower(84,-47,1,7.1,31,14.3,{banner:b.standard});
 for(let i=0;i<153;i++){
  const x=b.range(-131,133),y=b.range(-94,12);
  if(Math.abs(x)<10||x*x+y*y<1900||y<-70&&b.r()<.61)continue;
  if(i%3===1)b.tree(x,y,valley(x,y)-1.4,b.range(8,19),0,1.06);
  else b.home(x,y,valley(x,y)-1,b.range(6.7,13.8),b.range(5,8.14),b.range(4,9.4),b.range(-.35,.35),{rich:i%2===1,stack:i%6===0})
 }
 for(let i=0;i<9;i++){
  const y=29-7*i,x=i%2?6:-6;
  b.drum(x,y,2.1,.28,.23,4,black,M.iron,6);
  b.drum(x,y,6,.4,.87,.68,black,M.iron,8);
  b.flame(x,y,6.58,.93)
 }
 b.flock(-36,-4,108,61,16);b.flock(76,7,57,22,7);b.flock(25,168,199,28,8);
 return b
}
