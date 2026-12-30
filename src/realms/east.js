import {TAU,C,S,clamp,smooth,mix,N,F,frame,polar,blend,tint,lerp,M} from './mesh.js';
import {Yard} from './craft.js';

const verde=0x577069,bronze=0x746648,rim=0xa48954,verdigris=0x49655c,old=0x434940,black=0x191e1f,grey=0x515357;
function titan(b){
 // A hollow coastal fort in the form of an ancient bronze colossus.
 const stud=(p,r=.38)=>b.ellipsoid(...p,r,r,r,rim,M.metal,8,5);
 const limb=(chain,col,m=M.metal)=>{
  for(let i=0;i<chain.length-1;i++){
   let [x,y,z,r]=chain[i],[a,c,d,s]=chain[i+1];
   b.beam([x,y,z],[a,c,d],r,col,m,s,19)
  }
 };
 const ring=(x,y,z,rx,ry,h,c,m=M.metal,n=40)=>{
  for(let i=0;i<n;i++){
   const a=i*TAU/n,d=(i+1)*TAU/n;
   let p=[x+rx*C(a),y+ry*S(a),z],q=[x+rx*C(d),y+ry*S(d),z];
   b.q(p,q,[q[0],q[1],z+h],[p[0],p[1],z+h],c,m)
  }
 };
 const forge=(levels,col,m=M.metal,n=42)=>{
  let prev;
  for(let [x,y,z,w,d] of levels){
   const row=Array.from({length:n},(_,i)=>[x+w*C(i*TAU/n),y+d*S(i*TAU/n),z]);
   if(prev)for(let i=0;i<n;i++){
    let j=(i+1)%n;
    b.q(prev[i],prev[j],row[j],row[i],tint(col,.87+.14*N(i*.21,z*.1)),m)
   }
   prev=row
  }
  for(let i=1;i<n-1;i++)b.tri(prev[0],prev[i],prev[i+1],col,m)
 };
 for(let s of [-1,1]){
  b.ellipsoid(31*s,-2,10,11.6,16,9,0x353e42,M.rock,34,19,.058);
  forge([[32*s,0,8,11,13],[30*s,.1,17,8.2,9.5],[28*s,.4,27,7.7,9],[25*s,-1,37,7.2,7.3],[18*s,0,48,8.4,8.8],[10*s,0,59,10,11]],grey,M.rock);
  for(let j=0;j<7;j++){
   let z=13+j*2.91;
   ring(s*(31-(z-13)*.189),.1,z,9.23-.21*j,10.81-.364*j,.45,old)
  }
  b.ellipsoid(s*25,-4.1,36,7.1,5.67,7.44,0x3c4d4e,M.rock,22,18,.025);
  // Ribs down the greaves, with arrow loops at the top.
  for(let i=-3;i<=3;i++){
   let x=i*1.51;
   limb([[s*30+x,-10+x*x*.047,15,.37],[s*27+x,-8.29+x*x*.054,29,.34],[s*24+x,-8.64+x*x*.06,35,.29]],old,M.rock);
   if(i%2)b.box(s*25+x,-9.71+x*x*.055,34,.51,.61,2.32,black,M.iron)
  }
 }
 // A pleated bronze skirt on top of the arch between the high granite legs.
 forge([[0,0,49,24,12.32],[0,0,58,19.5,12.25],[0,0,65,15.3,10.22]],old);
 for(let i=0;i<36;i++){
  const a=TAU*i/36;
  const p=(t,r,d,z)=>[C(a+t)*r,S(a+t)*d,z-.48*C(a*5.)+.72*S(a*7.)];
  const q=[p(-.082,24.25,13.2,49),p(.079,24.25,13.2,49),p(.079,15.86,11,64),p(-.082,15.86,11,64)];
  b.q(...q,tint(verde,i%3?.86:1.08),M.metal);
  b.path([q[3],q[0],q[1]],.175,bronze,M.metal);
  stud(p(0,23.34,13.34,50.81));
  if(i%3===0)b.pane(...p(0,19.95,12.72,56),.63,2.86,a+TAU/4,black,0)
 }
 forge([[0,0,62,15.4,10.83],[0,.48,70,15.79,11.62],[0,0,79,19.56,12.51],[0,0,87,21.1,13.4],[0,0,91,18.67,11.21],[0,0,94,8.51,8.68]],verde);
 ring(0,0,62,16.6,11.5,3.7,bronze);
 for(let j of [62,65.5,70,76]){
  const r=j<68?16.8:j<75?16.23:18.67;
  ring(0,0,j,r,11.96+(j>71?.6:0),.62,rim)
 }
 b.ellipsoid(0,-11.82,64,3.88,1.18,2.87,rim,M.metal,24,16);
 for(let s of [-1,1]){
  b.ellipsoid(s*8.9,-8.54,85.33,9.99,5.57,6.74,verde,M.metal,28,19);
  for(let i=0;i<7;i++){
   const x=2.46*i+.63;
   let r=x*x*.018;
   b.path([[s*x,-12.05+r,65.6],[s*x*1.11,-12.71+r,76],[s*x*1.16,-12.08+r,80]],.26,bronze,M.metal);
   stud([s*x,-11.76+r,66.31],.37);
   if(i%2===0)b.pane(s*x*1.12,-14+r*.23,83.39,.61,2.61,0,black,0)
  }
  for(let j=0;j<4;j++)b.path([[0,-13.78,84.75+j*.84],[s*8.7,-13.89,86.93+j*.84],[s*18,-10.16,91.22+j*.84],[s*23,-.24,91.1+j*.73]],.49,j===0?rim:bronze,M.metal,8);
  b.ellipsoid(s*21,.19,86.75,8.1,8.9,7.15,verde,M.metal,29,19,.016);
  for(let j=0;j<3;j++){
   let p=[s*(20+j*1.71),-.05,89-j*1.3];
   b.ellipsoid(...p,8.67,9.51,4.73, j===1?bronze:verte(j),M.metal,30,14)
  }
 }
 function verte(i){return i?0x4f6359:0x4d5850}
 // One hand braces against the ridge. The other holds a broken sword overhead.
 limb([[23,0,86,6.8],[31,0,78,6.3],[35,.8,73,4.84],[39,1,68,5.57],[47,3,58,3.97]],verde);
 limb([[37,1,70,6.13],[46,2.8,59.5,4.35]],bronze);
 limb([[38,1,69.18,6.35],[39,1.21,68,6.13]],rim);
 b.ellipsoid(48,2.6,56,5.76,5.82,4.6,verdigris,M.metal,18,12);
 for(let j=0;j<5;j++)limb([[44+j*1.8,-1.2,56,1.2],[45+j*1.89,-3.71,53.19,1.1],[45.36+j*1.87,-3.16,49.6,.96]],verde);
 limb([[-22,0,85,7.2],[-32,-.65,84,6.19],[-41,-.48,85,5.36],[-43,-1,89,5.86],[-42,-3.3,103,3.95]],verde);
 b.ellipsoid(-42,-.48,85,5.7,6.35,6.7,verde,M.metal,25,13);
 for(let j=0;j<4;j++){
  let z=90+3.53*j;
  b.drum(-42.84+.157*j,-.85-.45*j,z,6.4-.52*j,5.62-.46*j,3.3,bronze,M.metal,21);
  b.ring(-42.84+.157*j,-.85-.45*j,z,6.6-.51*j,.49,rim,21)
 }
 b.ellipsoid(-42,-3.54,106,5.26,5.31,5.08,verde,M.metal,24,15);
 for(let j=0;j<4;j++)limb([[-46,-5,103.46+j*1.91,1.14],[-42.8,-8.15,103.28+j*1.98,1.33],[-39.37,-7.71,103.36+j*1.78,.92]],verde);
 limb([[-38.17,-4.18,104.8,1.57],[-38.15,-7.4,106.84,1.52],[-42.46,-7.54,108.75,1.28]],verdigris);
 b.beam([-42,-3.79,97],[-42,-3.79,114],1.7,old,M.metal,1.82,12);
 b.ellipsoid(-42,-3.79,98,2.49,2.46,2.46,rim,M.metal,16,12);
 b.path([[-54,-3.79,111.4],[-49,-3.79,112.73],[-42,-3.79,113.72],[-35,-3.79,112.73],[-30,-3.79,111.4]],1.26,rim,M.metal,8);
 for(let s of [-1,1]){
  b.ellipsoid(-42+11.5*s,-3.79,111.54,1.82,1.82,2.2,bronze,M.metal,12,8);
  let a=[-42+s*3.2,-3.79,113.72],e=[-42+s*3.38,-3.79,121+s*2.7];
  for(let j of [-1,1])b.q(a,[-42,-3.79+j*1.46,113],[-42,-3.79+j*.89,120.41],e,j<0?0x94a69e:0x58665d,M.metal)
 }
 // A crested helm. Light shines through deep apertures above the cheek guards.
 b.drum(0,0,92,8.55,7.6,8,old,M.metal,26);
 b.ellipsoid(0,0,103.3,8.65,8.9,10.8,old,M.metal,35,27);
 b.dome(0,0,105.21,10.36,10.81,verde,M.metal,36,false);
 b.ring(0,0,104.64,10.47,1.74,bronze,36);
 b.ring(0,0,105.36,10.6,.36,rim,36);
 b.box(0,-8.92,97.66,1.83,3.16,8.76,bronze,M.metal);
 b.tri([-1.5,-10.57,105.5],[0,-12.21,94],[1.5,-10.57,105.5],rim,M.metal);
 for(let j=0;j<18;j++){
  let a=TAU*j/18;
  b.beam(polar(0,0,10.36,a,105.93),polar(0,0,7.99,a,112.32),.117,bronze,M.metal,.21,5);
  b.beam(polar(0,0,7.99,a,112.32),[0,0,116.31],.223,bronze,M.metal,.097,5);
  stud(polar(0,0,10.52,a,105.16),.26)
 }
 for(let i=0;i<4;i++){
  b.path([[-14,-9.41,76-i*1.13],[-7,-11.83,74-i*1.13],[0,-12.47,72-i*1.13],[7,-11.83,74-i*1.13],[14,-9.41,76-i*1.13]],.29,old,M.metal,7)
 }
 for(let s of [-1,1]){
  b.beam([s*1.17,-10.94,104.1],[s*9.6,-6.44,106.88],.65,bronze,M.metal,.97,9);
  b.beam([s*2.71,-10.6,100.91],[s*7.96,-7.87,102.94],.27,bronze,M.metal,.87,9);
  b.beam([s*2.71,-10.3,100.91],[s*2.83,-10.31,91.32],.47,rim,M.metal,.19,8);
  for(let i=0;i<7;i++){
   const a=i*.175;
   b.beam([s*(2.61+i*1.64),-13.47-1.62*S(i*.51),79.63+S(a*3.4)],[s*(1.9+i*2.16),-12.47-1.53*S(i*.51),84.16+S(a*2.1)],.12,bronze,M.metal,.27,7);
   stud([s*(1.9+i*2.16),-13.12-1.41*S(i*.51),84.16+S(a*2.1)],.32)
  }
  for(let j=0;j<5;j++){
   let h=88.21-j*.96;
   let x=23+1.23*j;
   b.path([[s*(x-5.6),-8.21,h-1.32],[s*x,-9.61,h],[s*(x+5.63),-7,h+.18],[s*(x+7.34),-3,h-.45]],.316,bronze,M.metal,7)
  }
 }
 // Arched murder holes face the ships passing directly beneath the armored skirt.
 b.arch([-17,0,52],[17,0,52],14,7,9.71,0x2f3636,1,false);
 for(let i=0;i<7;i++)b.box((i-3)*2.3,-7.44,49,.77,.52,2.8,black,M.iron);
 for(let s of [-1,1]){
  b.q([s*2.67,-10,91],[s*9.61,-4,95],[s*9.67,-4,106],[s*2.79,-10,101.23],verde,M.metal);
  b.tri([s*2.67,-10,91],[s*9.61,-4,95],[s*3.91,-3,91.2],old,M.metal);
  b.path([[s*2.73,-10.26,91.26],[s*2.69,-10.26,101.22],[s*8.6,-5.24,104.3]],.35,bronze,M.metal);
  b.ellipsoid(s*4,-8.01,103,3.31,1.85,1.88,black,M.iron,21,12);
  b.ellipsoid(s*4,-9.41,103.21,1.82,.68,.63,0xff5509,M.lantern,21,12);b.fires.push([s*4,-10.02,102.9,1.15]);
  for(let j=0;j<14;j++){
   let a=-.65+j*.141;
   let f=polar(0,0,9.24,a,106);f[0]*=s;
   const [x,y]=f;
   b.path([f,[x+s*.71,y+.21,101],[x+s*b.range(.83,2.01),y+1,96],[x+s*b.range(2.56,6.71),y+2,87.14]],.54,b.pick([0x395844,0x526546,0x325345]),M.wood,6)
  }
 }
 for(let j=0;j<24;j++){
  const u=-.73+1.96*j/23;
  b.beam([0,9*S(u),105+10*C(u)],[0,17*S(u),105+17.7*C(u)],1.13,tint(verdigris,.87+.26*(j%4)/4),M.metal,1.21,9)
 }
}
function barriers(b){
 for(let s of [-1,1]){
  // Forested granite islands between open water and the lagoon.
  const ht=(x,y)=>{
   x=x*s;
   let ridges=66+37*F(x*.61,y*.51)+12*N(x*.037,y*.039);
   let shore=smooth(27,68,x)*smooth(129,35,Math.abs(y-9+20*N(x*.014,3.1)));
   const hump=1+.41*C(x*.037)+.16*S(y*.029);
   return -8+shore*ridges*hump
  };
  const mid=158*s,steps=89;
  for(let j=0;j<=steps;j++)for(let k=0;k<=196;k++){
   let x=mid+s*((k/196)*310-155),y=j/steps*290-137;
   let z=ht(x,y),v=b.vert([x,y,z],tint(0x43474a,.84+.38*F(x,y)),M.rock);
   if(k&&j){b.face(v-198,v-197,v);b.face(v,v-1,v-198)}
  }
  for(let i=0;i<950;i++){
   let x=s*b.range(54,315),y=b.range(-79,110),z=ht(x,y);
   if(z>13)b.tree(x,y,z-1.84,b.range(6.4,14.76),b.r()<.48?0:1,b.range(.69,1.18))
  }
  for(let i=0;i<67;i++){
   let x=s*b.range(56,287),y=b.range(-111,-58);
   let z=ht(x,y+27);
   b.pillar(x,y,-6,b.range(6,22),b.range(8,23),Math.max(10,z+b.range(4,22)),0x3e4449,{n:16,rows:13,taper:.45,eroded:.61,dy:14,rough:.32})
  }
  b.pillar(38*s,4,-8,22,31,27,0x3f4746,{n:43,rows:22,taper:.57,rough:.26,eroded:.32});
  for(let i=0;i<9;i++)b.smoke(s*b.range(53,278),-32,b.range(8,73),16,1.21,0xdbdcd5,.41)
 }
 b.pillar(68,13,-4,27,32,58,0x333e43,{n:43,rows:26,taper:.58,eroded:.17,rough:.15,dx:-7});
 b.surf=[[-38,4,22,30],[38,4,22,30],[-134,3,108,92],[157,12,126,111]]
}
function canalHouse(b,x,y,z,a){
 b.home(x,y,z,b.range(7.6,11.31),b.range(7.66,11.39),b.range(11,18.33),a,{rich:b.r()<.21,basic:Math.abs(x)>109||y>411,size:b.range(.31,.71)});
}
function canal(b){
 b.stone=0xb1aaa1;b.trim=0xcebeaa;b.cap=0x45635e;
 b.walls=[0xbab1a2,0xbbc4bc,0x998a7e,0xc0ac95,0x8b827a,0xd7cab7];
 b.roofs=[0x885d48,0x6e443e,0x78493c,0x4c4c46,0x436063];
 for(let s of [-1,1]){
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   let x=s*(62+i*101),y=291+j*75;
   b.box(x,y,-4,78,57,8.5,0x786f60);
   b.box(x,y,3.76,78.71,57.24,.94,b.trim);
   if(i===0&&j===2&&s===1)continue;
   for(let p=0;p<6;p++)for(let q=0;q<4;q++){
    let u=x+s*((p-2.5)*11.32+1.55),v=y+(q-1.5)*12.46;
    canalHouse(b,u,v,4.74,b.range(-.08,.09));
    if(q===3&&p===3&&b.r()<.5)b.tower(u,v,5,4.94,b.range(21,39),12,{win:1,slits:false,detail:0})
   }
   if(j<3)b.arch([x,y+23,7],[x,y+59,7],5.3,6,5.91,b.stone,1);
   if(i<3)b.arch([x+s*34,y-7,8],[x+s*72,y-7,8],5.3,6,7.4,b.stone,1);
  }
  for(let i=0;i<17;i++){
   let x=s*24,y=266+i*9.3;
   b.box(x,y,4,3.1,3.14,2.48,0x8a7661);
   b.drum(x,y,6,1.24,1.14,1.78,0x998969,M.stone,10);
   b.drum(x,y,7.54,1.36,.65,3.33,verde,M.metal,9);
   b.ellipsoid(x,y,11.36,.71,.66,.81,bronze,M.metal,12,9);
   b.beam([x,y,10.2],[x-s*1.6,y,9.39],.41,verde,M.metal,.26)
  }
  for(let j=0;j<8;j++){
   const north=[241,270,308,327,347,386,404,421][j];
   b.ship(s*b.range(7,16),north+b.range(-1,1),b.range(.429,.584),TAU/4+.13*S(j),b.pick(b.roofs),j===2||j===6?1:0)
  }
 }
 for(let j=0;j<3;j++)b.arch([-25,291+j*76,13],[25,291+j*76,13],7,6,12,b.stone,1);
 // Isle of the Gods and the silver dome of the Moonsingers.
 let x=57,y=437;
 for(let i=0;i<9;i++)b.drum(x,y,4.7+i*.28,31-i*.56,30.8-i*.56,.31,0xcbbfaf,M.stone,38);
 b.drum(x,y,7,23,23,28,0xe8e4d6,M.stone,48);
 b.windows(x,y,19,23,24,2.57,11.37,2,.26);
 for(let j=0;j<24;j++)b.drum(...polar(x,y,23,TAU*j/24,6),1.22,1.1,28.64,0xede5d5,M.stone,12);
 b.ring(x,y,34.42,24,1.49,0xf2ede5);
 b.dome(x,y,35.88,23.7,19,0xb6c6d3,M.metal,48);
 for(let j=0;j<3;j++)b.arch([-135,493,18+j*11.31],[236,493,18+j*11.31],5.5,7,9.43,grey,16);
 // Arsenal sheds just inside the lagoon.
 for(let s of [-1,1]){
  b.box(s*102,199,-5,99,45,9.32,grey);
  for(let j=0;j<5;j++){
   let x=s*(64+j*18.43);
   b.hall(x,202,4,35,17,11,6,TAU/4,{c:0xb4987c,p:1,b:1});
   b.gate(x,184.1,4,9,10,0,0x8e765e);
   b.pier(x,172,24,3.2,TAU/4);
   b.ship(x+5,163,.88,TAU/4,j%2?0xd1be9b:0xb56444,0)
  }
  b.tower(s*55,219,4,7.1,31,7,{win:2});
  b.tower(s*139,181,4,5.72,23,7,{win:1})
 }
}
export function braavos(){
 const b=new Yard(879,{light:[-.87,-.28,.37],sun:0xffd398,air:0xc0c9ca,sky:0x567b96,shade:0x8899a7,cloud:.57,wind:.96,fog:.00161,ocean:0x113b42,chop:.81,cast:344,center:[0,158,27]});
 b.water=true;
 barriers(b);b.reliefStart=b.t;titan(b);b.reliefEnd=b.t;canal(b);
 b.horizon(-11,93,.13,[0x475b5a,0x4e6566],TAU*.745,-.74,1103);
 b.ship(-7,-61,.88,1.32,0xcea16b,2);
 b.ship(8,33,.86,1.96,0xe1d9bd,1);
 b.ship(0,98,.78,1.54,0xbd6538,2);
 for(let i=0;i<11;i++)b.ship(b.range(-128,87),b.range(-279,-113),b.range(.74,1.29),b.range(-1.66,1.8),b.pick([0xe8ddbe,0xa65933,0x734423,0xc68f46]),b.pick([1,1,2]));
 b.flock(-22,6,113,32,21);b.flock(27,-35,71,47,14);b.flock(-39,229,47,68,18);
 return b
}

const onyx=0x252531,ash=0x393442,silk=0x171822,vein=0x594e52,copper=0x795741;
function obelisk(b,x,y,z,h,s=1){
 const d=h*.063*s;
 b.box(x,y,z-2,3.67*d,3.67*d,h*.109,onyx);
 b.box(x,y,z+h*.107-2,3.86*d,3.86*d,h*.028,vein);
 b.drum(x,y,z,h*.094*s,h*.048*s,h*.87,ash,M.metal,4,TAU/8);
 b.drum(x,y,z+h*.868,h*.051*s,0,.135*h,silk,M.metal,4,TAU/8);
 b.drum(x,y,z+h*.855,h*.05*s,h*.05*s,.94,copper,M.metal,4,TAU/8);
 for(let j=0;j<5;j++)b.drum(x,y,z+h*(.158+.02*j),h*.088*s,h*.088*s,.32,vein,M.metal,4,TAU/8)
}
function shadowRoof(b,x,y,z,w,d,h){
 for(let j=0;j<4;j++){
  const p=frame(x,y,TAU*j/4);
  const a=j%2?d:w,v=j%2?w:d;
  let old=null;
  for(let i=0;i<=24;i++){
   let u=i/12-1,lift=Math.pow(Math.abs(u),4.73),k=.4*lift;
   let q=[p(u*a,-v,z+h*k),p(u*a*.77,-v*.77,z+h*(.14+k*.61)),p(u*a*.21,-v*.21,z+h*(.984+k*.21))];
   if(old){
    b.q(old[0],q[0],q[1],old[1],silk,M.metal);b.q(old[1],q[1],q[2],old[2],onyx,M.roof);
    b.beam(old[0],q[0],.22,copper,M.metal,.22,5)
   }
   if(i%4===0)b.path(q,.21,vein,M.metal);
   if(i===0)b.beam(q[0],p(-a*1.14,-v*1.14,z+h*1.09),.48,ash,M.metal,.01);
   old=q
  }
 }
 b.drum(x,y,z+h*.97,.24*w,.07*w,h*.34,onyx,M.metal,4,TAU/8);
 b.drum(x,y,z+h*1.28,.1*w,0,h*.85,copper,M.metal,8)
}
function shrine(b,x,y,z,w,levels,lit=false){
 const h=w*.43;
 b.box(x,y,z-h*.52,w*2.11,w*1.96,h*1.32,onyx);
 for(let j=0;j<levels;j++){
  let a=w*(1-j*.172),e=z+h*(j*1.66+.32);
  b.box(x,y,e,a*1.67,a*1.67,h*1.42,ash);
  b.box(x,y,e,a*1.94,a*1.94,h*.13,vein);
  for(let k=0;k<4;k++){
   const at=frame(x,y,TAU*k/4);
   for(let c=-3;c<=3;c++){
    b.drum(...at(c*a*.29,-a*.91,e),a*.041,a*.028,h*1.13,onyx,M.metal,7);
    let shine=lit&&Math.abs(c)<2;
    b.pane(...at(c*a*.24,-a*.842,e+.86),a*.091,h*.64,TAU*k/4,shine?0xff9632:black,0,shine)
   }
  }
  shadowRoof(b,x,y,e+h,a*1.26,a*1.26,h*.68)
 }
}
function stepPyramid(b,x,y,z,w,n){
 const h=w*1.91;
 for(let i=0;i<n;i++){
  const t=i/n,d=w*(1-.85*t),e=z+h*t;
  b.drum(x,y,e,d*1.41,(d-w*.85/n)*1.44,h/n,onyx,M.metal,4,TAU/8);
  b.drum(x,y,e,d*1.43,d*1.43,1.52,ash,M.stone,4,TAU/8);
  if(i%5===0)for(let k=-3;k<=3;k++)b.pane(x+k*d*.22,y-d-.32,e+1.08,1.21,3.22,0,silk)
 }
 b.box(x,y,z+h,w*.34,w*.34,5.31,ash);
 b.drum(x,y,z+h+5.3,w*.26,0,w*.41,silk,M.metal,4,TAU/8);
 for(let s of [-1,1])b.beam([x+6*s,y-w*1.06,z],[x+6*s,y-.15*w,z+h],1.22,vein,M.metal,1.01)
}
function assHouse(b,x,y,z){
 const w=b.range(9.3,18.71),d=b.range(9,17.21),h=b.range(8,31),style=b.r();
 let c=b.pick([0x242128,0x252837,0x323337,0x302e34,0x262832]);
 b.box(x,y,z-1.61,w,d,h,c);
 b.box(x,y,z+h-2.13,w+1,d+1,2,tint(c,1.14));
 if(style<.18)b.drum(x,y,z+h-.4,w*.58,.13,w*.89,silk,M.metal,4,TAU/8);
 else if(style<.24)b.dome(x,y,z+h-.19,w*.41,w*.72,onyx,M.metal,13,false);
 const lit=b.r()<.08;
 for(let k=-1;k<=1;k++)b.pane(x+k*w*.251,y-d/2,z+h*.5,w*.087,h*.27,0,lit?0xff9f33:silk,0,lit)
}
export function asshai(){
 const b=new Yard(4136,{light:[.67,-.27,.4],sun:0xab9cac,air:0x516479,shade:0x57849b,sky:0x413858,cloud:.8,wind:.51,fog:.00179,ocean:0x08272a,chop:.62,cast:380,center:[-17,45,42],river:1,exposure:1.1});
 b.stone=ash;b.trim=vein;b.cap=silk;b.water=true;
 b.horizon(-11,171,.01,[0x202433,0x303343],TAU*.7,-.61,1150);
 const shore=y=>58+168*smooth(-114,-318,y)+11*S(y*.013);
 for(let side of [-1,1]){
  for(let i=0;i<27;i++){
   const x=side*b.range(383,831),y=i*40-241;
   b.pillar(x,y,-15,b.range(114,233),b.range(142,273),b.range(130,364),0x242730,{n:37,rows:31,rough:.36,eroded:.57,taper:.17,shape:.78,dx:b.range(-55,55)})
  }
  for(let j=0;j<32;j++){
   const y=-179+21*j,x=side*shore(y);
   b.box(x+265*side,y,-6,531,23.5,13.96,onyx);
   b.box(x+269*side,y,6.82,521,24,3.16,ash);
   b.box(x+side*3.6,y,7.29,9.43,24,.89,vein);
   b.box(x+side*24,y,8,6,24,11.78,onyx);
   if(j%4===0){
    b.box(x+side*21,y,7.74,10.2,13,19.15,ash);
    b.gate(x+side*15.82,y,9,7.68,14,-side*TAU/4,vein,silk);
    b.drum(x+side*21,y,26.89,10.22,0,8,onyx,M.metal,4,TAU/8)
   }
   for(let i=-1;i<=1;i++){
    const v=y+i*6;
    b.arch([x+side*21,v-3,20],[x+side*21,v+3,20],2,7,5,ash,1,false);
    b.drum(x+side*21,v,19,1.2,.04,4.59,ash,M.rock,6)
   }
   if(j%5===1){
    for(let i=0;i<17;i++)b.box(x-side*6.3+side*.58*i,y,-1,1.4,11,1+i*.48,0x49434a)
   }
   if(j%3===1)b.pier(x-side*14,y,33,4.6);
   if(j%5===2)obelisk(b,x+side*8,y,8.37,b.range(32,57),.94);
   for(let i=0;i<17;i++){
    let q=x+side*(39+i*20.42+b.range(-1,1));
    if(Math.hypot(q-side*196,y-149)<102||Math.hypot(q-side*112,y+46)<74||Math.hypot(q-side*124,y-211)<53||j%9===8)continue;
    assHouse(b,q,y+b.range(-1,1),10)
   }
  }
  for(let j=0;j<13;j++){
   let y=-142+j*36;
   b.wall([side*343,y,5],[side*343,y+36,5],13,49,onyx,{blocks:6.5});
   if(j%2===0)b.tower(side*344,y,6,12,54,9,{win:1,torch:.021,n:14,detail:0,slits:false})
  }
  for(let j of [-81,23,134,247,355]){
   let x=side*(shore(j)+2.04);
   b.drum(x,j,7.84,2.12,1.56,4.32,ash,M.metal,10);
   b.drum(x,j,11.91,1.57,2.72,1.36,copper,M.metal,12);
   b.flame(x,j,13.2,2.37)
  }
  for(let j=0;j<15;j++){
   const y=b.range(-180,269);
   b.smoke((shore(y)-19)*side,y,0,b.range(9.8,21),.79,0x728d89,.34)
  }
  stepPyramid(b,side*196,149,10,side>0?64:77,18);
  shrine(b,side*112,-46,10,27.77,3,side===-1);
  shrine(b,side*124,211,10,27,3,false);
  for(let j=0;j<4;j++)obelisk(b,side*(118+j*24),46,9,b.range(60,106));
  b.ship((shore(-126)-13)*side,-126,1.36,1.46,side===1?0x7d372a:0x8b744e,2)
 }
 b.arch([-79,115,32],[85,115,32],10,13,27,grey);
 b.arch([-56,293,26],[64,293,26],8,8,22,grey,3);
 for(let i=0;i<12;i++){
  let x=-585+i*106;if(Math.abs(x)<125)continue;
  b.pillar(x,790,-21,187,211,b.range(175,254),0x2e3441,{n:53,rows:29,taper:.18,rough:.45,eroded:.45,shape:.81,dx:.07*x})
 }
 for(let i=0;i<12;i++)b.smoke(b.range(-77,68),b.range(177,540),2.43,b.range(35,65),.34,0x6c8c98,.44);
 b.ship(32,-181,1.26,2,0x82402d,2);b.ship(-25,-273,1.26,1.44,0x884837,2);
 return b
}
