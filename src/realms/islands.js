import {TAU,C,S,clamp,smooth,mix,N,F,frame,polar,blend,tint,lerp,M} from './mesh.js';
import {Yard} from './craft.js';
function stack(b,x,y,r,d,h,dx=0,shade=0x4b5151,f=1){
 const rock=(x0,y0,w,v,z,shift,c,n=42)=>b.pillar(x0,y0,-11,w,v,z+11,c,{n,rows:25,taper:.57,rough:.173,dx:shift,shape:.56});
 rock(x-dx,y,r,d,h,dx,shade,68);
 for(let i=0;i<27;i++){
  const a=TAU*i/27,rad=b.range(.78,1),w=r*b.range(.094,.31),v=d*b.range(.12,.36),k=b.range(.2,.981);
  const shift=b.range(.09,.33),col=tint(shade,b.range(.72,1.32));
  let px=x+C(a)*r*rad,py=y+S(a)*d*rad;
  b.pillar(px-dx,py,-4,w,v,h*k+4,col,{n:11,rows:11,taper:b.range(.2,.73),rough:.286,eroded:true,dx:dx*k-C(a)*r*shift,dy:-S(a)*d*shift,shape:.71});
 }
 b.ring(x,y,h-.42,Math.min(r,d)*.52,.54,tint(shade,1.18),23)
}
function offshore(b,n,r1,r2,col=0x454847){
 for(let j=0;j<n;j++){
  const r=b.range(r1,r2),a=TAU*b.r(),x=r*C(a),y=r*S(a),w=b.range(3,27),h=w*b.range(.3,1.8);
  if(y<0&&r<260&&Math.abs(x)<130)continue;
  b.pillar(x,y,-5,w,b.range(.6,1.4)*w,h+5,tint(col,b.range(.82,1.18)),{n:18,rows:12,dx:w*.29,taper:b.range(.23,.48),rough:.48,eroded:true});
 }
}
export function pyke(){
 const b=new Yard(407,{light:[.84,-.21,.41],sun:0xffca91,air:0x9baeba,shade:0x778ea9,sky:0x345773,cloud:.72,wind:1.7,fog:.00119,ocean:0x113d4d,chop:1.56,sigil:4,cast:221,center:[0,0,35]});
 b.water=true;
 b.stone=0x817e70;b.trim=0x948f7d;b.cap=0x363a3b;b.standard=0x29282a;
 const amber=0xd8a135;
 const bg=0x393c38;
 // The land gate is on a crescent headland, separate from the Great Keep.
 stack(b,-168,36,79,84,46,1);
 stack(b,-66,3,48,47,55,3);
 stack(b,3,7,25,29,53,0);
 stack(b,49,-6,14,14,58,-3);
 stack(b,107,-2,21,19,49,8);
 stack(b,-10,67,29,23,55,-4);
 stack(b,-47,92,11,17,17,4,0x4f4d46);
 stack(b,146,58,9,11,34,1,0x3c4744);
 b.surf=[[-168,36,74,81],[-69,3,48,46],[3,7,26,29],[51,-6,15,14],[101,-2,22,19],[-10,67,29,23],[-47,92,12,16],[146,58,11,11]];
 for(let [x,y,rx,ry] of b.surf.slice()){
  for(let j=0;j<21;j++){
   const a=TAU*b.r(),w=b.range(1.3,4.8);
   const u=x+rx*C(a),v=y+ry*S(a);
   b.pillar(u,v,-3,w*2.13,w*2,w*2.71,0x383f40,{n:15,rows:7,dx:C(a)*-1.3,taper:.41,rough:.42,eroded:true});
   if(j%5===0)b.smoke(u,v,.05,b.range(1.74,3.5),1.17,0xb4d0d7,.32)
  }
 }
 for(let j=0;j<7;j++){
  const r=b.range(4,8);
  b.pillar(b.range(-140,121),b.range(-71,-46),-4,r,r*1.25,b.range(9,18),0x414444,{n:28,rows:17,taper:.4,dx:2.33});
 }
 offshore(b,53,166,425);
 for(let j=0;j<19;j++){
  let r=b.range(112,260);
  b.pillar(j*65-550,738+b.range(-205,153),-15,r,r*.69,b.range(14,75),0x334043,{n:86,rows:43,taper:.16,eroded:true,dx:12,rough:.33,snow:.05})
 }
 for(let i=0;i<9;i++){
  const p=[-196+9*i,9+(.18*(i-4)**2),43],q=[-196+9*(i+1),9+(.18*(i-3)**2),43];
  b.wall(p,q,4,14,b.stone,{buttress:true});
  if(i%3===0)b.tower(...p,4.85,22,0,{win:1,slits:false,broken:.2})
 }
 b.tower(-130,22,44,7.5,27,0,{win:1,banner:bg});
 b.tower(-165,31,43,11,35,7,{win:2,banner:bg,detail:2});
 b.arch([-129,18,53],[-85,3,55],7.8,19,29,b.stone,1);
 b.hall(-74,4,54,32,22,24,8,-.23,{g:6,p:3,b:1,k:2,style:2});
 b.hall(-58,-7,54,20,14,25,6,-.08,{g:4,p:2,b:1,k:4,style:2});
 b.tower(-80,-8,54,7.2,31,0,{broken:.24,win:2,banner:bg});
 b.tower(-47,-8,54,7,35,0,{win:2,broken:.23,flute:true});
 b.tower(-58,11,54,11.42,45,0,{c:0x736d63,win:2,broken:.072,banner:bg});
 b.tower(-73,17,54,5.61,33,6,{banner:amber});
 b.hall(-65,4,79,16,10,12,6,0,{p:1});
 b.gate(99.6,-2.55,61.33,2.75,4.3,-1.47,0xada590);b.pennant(-58,-14.11,76,-.08,3.5,10,bg);
 b.pennant(-47,-15.21,83,0,3.26,10,bg);
 for(let i=0;i<5;i++)b.smoke(-70+b.range(-5,12),b.range(4,15),84,2.17,1.28,0xadb3b3,.28);
 // From the Great Keep to the final stack, the width of each bridge diminishes.
 b.arch([-47,6,62],[-5,8,61],5.47,4,20,0x827969,1);
 b.hall(-26,7,62,43,5.8,6.08,2.5,.044,{c:0x70695b,p:1,style:1});
 b.hall(2,7,52,20,13,21,6.9,.08,{p:2,b:1,k:2.4,g:4,style:2});
 b.tower(-3,13,51,6.45,29,0,{broken:.13});
 b.tower(10,5,51,4.65,25,0,{broken:.22,banner:bg});
 b.tower(-3,-2,51,4.65,22,0,{win:2});
 b.rope([10,4,63],[49,-6,62.3],3.4,1.93);
 b.tower(49,-6,56,5.8,12,0,{slits:false,win:1,broken:.27});
 b.rope([53,-6,63],[101,-2,62],2.18,5.7);
 b.rope([-4,15,62],[-10,66,59],2.96,3.2);
 b.hall(-10,67,53,22,13,17,5,0,{b:1,g:5});
 b.tower(-15,73,53,6.59,26,0,{broken:.24});
 b.smoke(-5,67,76,4.35,1.23,0x909293,.7);
 // The salt-bleached foot gives way to green lichen and a sooty, broken parapet.
 b.drum(107,-2,46,10.14,8.3,18,0xb9b4a0,M.stone,42);
 b.tower(107,-2,61,7.63,35,0,{c:0x767d67,trim:0x979986,win:2,broken:.28,detail:2,flute:true});
 b.drum(107,-2,92,7.61,8.96,4.42,0x45423c,M.stone,32);
 b.crown(107,-2,96.37,8.9,bg,18,1.07,1.8,.21);
 b.pennant(107,-9.97,89,0,3.41,11.3,bg);b.banner(107,-2,96,16,bg,.18);
 b.flock(39,-13,89,22,9);b.flock(74,4,37,26,14);b.flock(-95,-60,95,26,7);
 return b
}

const coal=0x383239,soot=0x221e22,graphite=0x49454a,ox=0x64554d;
function barb(b,p,h,r,c=graphite,dir=0){
 const at=frame(p[0],p[1],dir);
 let u=p,v=at(r*.2,0,p[2]+h*.48),w=at(r*1.05,0,p[2]+h);
 b.beam(u,v,r,c,M.rock,r*.47,9);b.beam(v,w,r*.47,c,M.rock,.005,9)
}
function throat(b,x,y,z,w=1,dir=0,gate=false){
 const point=frame(x,y,dir),at=(u,v,k)=>point(u*w,v*w,z+k*w);
 const plate=(u,v,t,rx,ry,rz,col=coal,m=M.rock,rough=.042)=>b.ellipsoid(...at(u,v,t),rx*w,ry*w,rz*w,col,m,22,14,rough);
 const rib=(u,v,r,r2,c=graphite)=>b.beam(at(...u),at(...v),r*w,c,M.rock,r2*w,10);
 if(gate){
  b.box(...at(0,2,-1),21*w,9*w,14*w,soot,M.rock,dir);
  b.gate(...at(0,-2.67,0),9*w,12.1*w,dir,soot,0x791818);
  for(let s of [-1,1]){
   b.drum(...at(s*1.2,-3.3,4.31),.22,.21,.61,0xb97b43,M.gold,12);
   for(let row=0;row<3;row++)for(let j=0;j<6;j++)plate(s*(.48+j*.65),-3.01,1.6+row*3,.08,.2,.08,0xd29754,M.gold,.1)
  }
 }
 // The ribbed muzzle and mandibles of a stone dragon, with the gate inside its mouth.
 plate(0,2,13.26,9.26,6.5,4.8);plate(0,-3.07,12.21,5.34,5,2.13,graphite);
 for(let s of [-1,1]){
  plate(6.71*s,.71,6.11,2.4,5.13,6.91,coal);
  plate(5.64*s,-1.36,13.55,3.36,4.65,3.7,coal);
  plate(3.42*s,-5.67,12.01,2.34,3.04,2.32);
  plate(3.42*s,-8.39,12.41,.88,.44,.55,soot);
  plate(4.98*s,-5.64,14.58,1.41,.47,.65,soot);
  plate(4.84*s,-6.01,14.47,.58,.16,.24,0xfa5a18,M.light);
  rib([2.18*s,-5.67,14],[7.71*s,-3.31,17.62],.48,1.32);
  rib([7.25*s,-3.22,17.2],[10.86*s,2.73,20.57],1.33,.09);
  rib([6.1*s,1.42,14],[9.8*s,3.41,20.91],1.93,.98);
  rib([9.8*s,3.41,20.91],[12.43*s,7.54,24.32],1.01,.02);
  for(let j=0;j<5;j++){
   let i=j*.91;
   rib([7.3*s,-1.23,6.75+i*1.76],[(12.5+j*.5)*s,3.32,6.99+i*2.31],1.61,.04);
   rib([(1.21+j*.796)*s,-5.3,11.51],[(.91+j*.82)*s,-5.97,10.44-i*.22],.38,.04,0xafa591)
  }
  rib([4.65*s,-4.97,10.31],[3.84*s,-5.35,6.84],.69,.03,0xc3ad93);
  if(gate){
   b.flame(...at(8.84*s,-5.06,3.13),2.45*w);
   b.drum(...at(8.84*s,-5.06,0),1.28*w,.94*w,3.11*w,graphite,M.stone,8);
   b.drum(...at(8.84*s,-5.06,2.8),.88*w,1.67*w,.61*w,soot,M.iron,10)
  }
 }
 for(let i=0;i<5;i++)barb(b,at(0,1.65*i-4,13.14+.55*i),w*(2+.66*i),w*(.61+.19*i),graphite,TAU/4)
}
function wings(b,x,y,z,r,depth,a=0){
 const p=frame(x,y,a),at=(u,v,h)=>p(r*u,depth*v,z+h*r);
 for(let s of [-1,1]){
  let last=null;
  for(let j=0;j<=7;j++){
   let t=j/7,Y=.49-t,R=.796+.36*S(t*2.8),d=1.63-.88*t;
   const q=[at(s*.12,Y,.29),at(s*.49,Y-.05,.89-.47*t),at(s*R,Y+.073,d),at(s*(R+.35),Y+.19,d+.095-.61*t)];
   if(last)for(let k=0;k<3;k++)b.q(last[k],q[k],q[k+1],last[k+1],0x4c3133,M.rock);
   for(let k=0;k<3;k++)b.beam(q[k],q[k+1],r*(.081-.017*k),coal,M.rock,r*(.064-.017*k),7);
   b.beam(q[3],at(s*(R+.62),Y+.24,d+.29-.61*t),r*.036,graphite,M.rock,0,8);
   last=q
  }
 }
}
function volcano(b){
 b.pillar(-56,391,-16,349,345,349,0x444043,{n:162,rows:93,taper:.185,rough:.38,eroded:.32,shape:.67,dx:-8});
 for(let i=0;i<92;i++){
  const t=TAU*i/92+1.57,a=b.range(.45,.89),r=b.range(247,388);
  b.pillar(-46+C(t)*r,388+S(t)*r,-11,b.range(23,82),b.range(44,98),331*a,0x504c46,{n:27,rows:32,taper:.37,rough:.48,eroded:.68,shape:.86,dx:-r*C(t)*a,dy:-r*S(t)*a})
 }
 for(let i=0;i<156;i++){
  let x=b.range(-312,291),y=b.range(175,346),r=Math.hypot(x+56,y-391);
  const z=335*Math.pow(clamp(1-r/413),1.16)+b.range(-17,55);
  b.pillar(x,y,0,b.range(19,36),b.range(11,44),z,tint(0x3b3836,b.range(.86,1.21)),{n:17,rows:17,taper:b.range(.22,.66),rough:.47,eroded:.66,dx:b.range(-22,14),dy:b.range(23,65)})
 }
 for(let i=0;i<23;i++){
  b.smoke(-75+b.range(-51,41),384+b.range(-37,19),316,b.range(41,85),1.1,0x4c4546,.86)
 }
 for(let i=0;i<22;i++)b.smoke(-44+b.range(-136,207),249,99+b.range(3,65),b.range(22,56),1.16,0xc2bab1,.55)
}
function drakeTower(b,x,y,z,r,h,standard=false){
 let top=b.tower(x,y,z,r,h,-1,{win:1,detail:0,torch:.56,n:16,flute:true});
 for(let i=0;i<11;i++){
  const a=i*TAU/11;
  let v=polar(x,y,r*.99,a,top-1);
  barb(b,v,r*b.range(.85,2.11),r*.184,graphite,a)
 }
 if(standard)b.banner(x,y,top,15,0x31303a,.2,true);
 b.pennant(x,y-r*1.12,z+h-r*.44,.01,r*.73,r*2.93,0x962226)
}
export function dragonstone(){
 const b=new Yard(972,{light:[-.88,-.58,.341],sun:0xffc28c,air:0x959aa1,sky:0x34455b,shade:0x93a2b7,cloud:.79,wind:1.69,fog:.00138,ocean:0x113041,chop:1.49,cast:226,sigil:3,center:[0,7,61]});
 b.water=true;b.stone=coal;b.cap=soot;b.trim=graphite;b.standard=0x332430;
 volcano(b);b.reliefStart=b.t;
 stack(b,0,4,109,105,59,6,0x423d3d);stack(b,94,22,51,49,50,0,0x3d3a39);
 stack(b,-99,53,63,71,42,0,0x393537);
 b.pillar(-127,33,-8,89,91,21,0x464036,{n:57,rows:17,taper:.73,rough:.14});
 for(let i=0;i<146;i++){
  const a=TAU*b.r(),r=b.range(85,131),x=C(a)*r,y=18+r*S(a);
  if(x<-68&&y<30)continue;
  b.pillar(x,y,-6,b.range(4,22),b.range(8,26),b.range(9,47),0x3b3836,{n:18,rows:14,taper:.49,rough:.37,eroded:true,dx:-18*C(a),dy:-19*S(a)});
  if(i%13===0)b.smoke(x,y,0,4.6,1,0xc7c7c6,.54)
 }
 offshore(b,50,184,520,0x383739);
 for(let i=0;i<47;i++){
  const x=b.range(-187,-101),y=b.range(-16,46);
  b.home(x,y,11,b.range(4.6,11.28),b.range(6.89,12.63),b.range(4,12),b.range(-.54,.61),{c:b.pick([0x866c59,0x685548,0xb4a089]),cap:b.pick([0x6e4535,0x3e3c3a]),stack:i%8===0,rich:true})
 }
 for(let j=0;j<5;j++){
  b.pier(-153-j*9,-39+j*4,41,3.7,-1.64,2.5);b.ship(-155-j*11,-51+j*4,.61,1.46,j%2?0x9a3321:0xc4ab87,1)
 }
 b.surf=[[1,8,100,106],[92,23,59,49],[-103,37,65,74],[-134,28,72,86]];
 // Three lines of dark fused stone. Winged figures take the place of merlons.
 for(let ring=0;ring<3;ring++){
  let r=48+ring*12.1;
  for(let j=0;j<13;j++){
   const a=TAU*j/13-.13;
   const h=24-ring*4,z=54-ring*9;
   let v=polar(0,6,r,a,z),q=polar(0,6,r,a+TAU/13,z);
   if((j===11||j===10||j===9)&&ring<2)continue;
   b.wall(v,q,4,h,coal,{merlons:false});
   if(j%3===0&&ring!==1)drakeTower(b,...v,5.38,h+b.range(6,17),j%2===0);
   for(let k=0;k<9;k++){
    let p=lerp(v,q,k/9);p[2]+=h-.23;
    b.drum(...p,.87,.94,1.86,graphite,M.rock,7);
    const head=[p[0]+C(a)*1.46,p[1]+S(a)*1.46,p[2]+2.47];
    b.beam(p,head,.97,coal,M.rock,.49,6);
    for(let s of [-1,1])b.beam([p[0],p[1],p[2]+1],polar(p[0],p[1],1.78,a+2*s,p[2]+b.range(2.31,3.2)),.46,graphite,M.rock,.018,5)
   }
  }
 }
 // The Stone Drum, upper chamber and roofed crossing towards the dungeons.
 b.tower(-12,18,55,26,53,-1,{win:2,torch:.56,flute:true});
 b.drum(-12,18,104,27.56,27.74,10.5,coal,M.rock,56);
 b.windows(-12,18,106.77,27.75,35,1.42,5.44,1,.64);
 b.ring(-12,18,113.14,28.4,1.58,graphite,56);
 b.crown(-12,18,114.7,28.54,graphite,52,1.36,2.39);
 b.dome(-12,18,113.85,21.54,7,soot,M.metal,44,false);
 for(let i=0;i<8;i++){
  let a=i*TAU/8;
  drakeTower(b,...polar(-12,18,26.7,a,76),3.65,b.range(43,52),i%3===0)
 }
 b.arch([10,20,85],[96,25,80],9,36,32,graphite,2);
 b.hall(53,22,82,87,8,7,4,.061,{p:1,b:1,style:1});
 drakeTower(b,97,26,49,13,48,true);drakeTower(b,114,14,40,6,41);
 drakeTower(b,-95,54,41,13,36,true);
 b.hall(-51,11,57,21,46,14,5,-.15,{g:6,p:2,style:2});
 wings(b,-51,11,69,11,43,-.15);
 b.hall(18,-19,58,28,39,20,4,0,{style:1,p:2});
 wings(b,18,-18,76,13.2,29);
 b.box(18,-49,44,27,33,15.26,graphite);
 b.box(18,-49,59.22,27.39,33.24,.44,ox);
 throat(b,18,-38,59.66,.951,0,true);
 for(let s of [-1,1])for(let j=0;j<6;j++){
  let x=18+11.3*s,y=-37-j*5.17;
  b.box(x,y,59.52,1.71,6.7,1.44,coal);
  b.drum(x,y,60,1.54,.96,2.37,coal,M.rock,8);
  if(j%2===0)b.flame(x,y,62.6,1.96);
  else barb(b,[x,y,62],2.1,.83)
 }
 b.hall(-39,50,56,20,27,12,4,0,{p:2,b:1});
 throat(b,-42,39,66,.46);
 for(let s of [-1,1])b.smoke(-42+s*1.65,34,72.12,4.76,.7,0xb3a9a0,.81);
 b.flock(24,-17,134,49,22);b.flock(-99,-24,42,47,13);
 return b
}
