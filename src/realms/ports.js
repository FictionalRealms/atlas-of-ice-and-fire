import {TAU,C,S,clamp,smooth,mix,N,F,frame,polar,blend,tint,lerp,M,valley} from './mesh.js';
import {Yard} from './craft.js';
const white=0xe6ddd0,jade=0x509690,teal=0x397476,crystal=0xadcbd6,amber=0xd99f51;
export function church(b,x,y,z,r,paint=white,dome=0x93a3a8,sept=false){
 const m=sept?7:8;
 b.drum(x,y,z-6,r*1.56,r*1.56,6.14,paint,M.stone,34);
 for(let k=0;k<5;k++)b.drum(x,y,z+k*.37,r*1.19-k*.49,r*1.19-k*.49,.41,paint,M.stone,41);
 b.drum(x,y,z+1.7,r,r,r*1.27,paint,M.stone,42);
 b.windows(x,y,z+r*.53,r,24,r*.129,r*.46,2,.31);
 b.drum(x,y,z+r*1.31,r*1.05,r*1.05,1.9,paint,M.stone,42);
 b.ring(x,y,z+r*1.29,r*1.047,.73,amber);
 b.dome(x,y,z+r*1.36,r*1.01,r*.85,dome,M.metal,48);
 for(let j=0;j<m;j++){
  let a=TAU*j/m+.22,l=r*1.22;
  const q=polar(x,y,l,a,z);
  b.tower(...q,r*.159,r*(sept?2.14:1.52),r*.71,{win:1,c:paint,trim:white,cap:sept?crystal:teal,flute:true,gilt:true,n:14,slits:false,detail:0});
  b.drum(...q,r*.185,r*.183,r*.73,paint,M.stone,16)
 }
 b.gate(x,y-r,z+1.2,r*.44,r*.76,0,0xcdb891)
}
function district(b,x,y,z,city){
 const low=b.range(4.81,13.7)+3*N(x*.08,y*.08),w=b.range(6.2,11.54),d=b.range(5.72,10.74);
 if(b.r()<.071){
  b.tree(x,y,z-.49,b.range(9.28,16.97),b.pick([1,2,2]),b.range(.71,1.04));return
 }
 const painted=city?y<36||Math.hypot(x-42,y-25)<207:y<122||Math.abs(x)<165;
 let angle=N(x/56,y/58)*.73+b.range(-.19,.19)+(b.r()<.24?TAU/4:0);
 let dz=2+Math.abs(z-b.floor(x+3.1,y+3.1))*.78;
 const s=b.r();
 b.home(x,y,z-dz,w,d,low+dz,angle,{basic:!painted,rich:painted&&b.r()<.33,stack:b.r()<.019,size:b.range(.25,.75),shape:s<.045?1:0});
 if(s>.82){
  const loc=frame(x,y,angle)(w*.46,-d*.35,z-4);
  b.home(...loc,w*.71,d*.76,low+3.55,angle+TAU/4,{basic:true,size:b.range(.31,.67)})
 }
 if(b.r()<.012)b.tower(x+4,y,z,3.2,low+11,b.range(4,9),{c:b.pick(b.walls),cap:b.pick(b.roofs),win:1,slits:false,detail:0,n:14})
}
function ports(b,x,y,w=1){
 const s=b.pick([0xd6b170,0x8f4436,0xdae9c6,0x435b63]);
 b.pier(x,y,w*26,4.3,TAU/4);
 for(let i=0;i<6;i++){
  const a=b.range(.78,2.3);
  b.box(x+b.range(-1.5,1),y+b.range(-10,10),1.92,a,a,a*.71,0x976248,M.wood,b.r()*.4)
 }
 b.ship(x+6,y-4,w*.79,TAU/4,s,1);
 b.ship(x-6,y-2,w*.7,TAU/4,b.pick([s,0xb49f77]),b.pick([0,1,2]))
}
function courtyard(b,x,y,z,r,c){
 b.drum(x,y,z-15,r,r,15,c,M.stone,64);
 for(let i=0;i<41;i++){
  let a=TAU*i/41;
  if(Math.abs(C(a))<.134)continue;
  b.tree(...polar(x,y,r*b.range(.73,.96),a,z),b.range(7.82,14.38),i%3===2?2:0,b.range(.89,1.17))
 }
}
function garden(b,n,x0,x1,y0,y1){
 for(let i=0;i<n;i++){
  let x=b.range(x0,x1),y=b.range(y0,y1),z=b.floor(x,y);
  if(z<1.4)continue;
  b.tree(x,y,z-1.2,b.range(7,17),b.pick([1,0,2,2]),b.range(.686,1.11))
 }
}
export function landing(){
 const b=new Yard(867,{light:[-.93,-.39,.363],sun:0xffcc90,shade:0x7988a2,air:0xbfcacc,sky:0x679bc5,cloud:.24,fog:.00081,ocean:0x144858,chop:.74,cast:405,center:[-51,88,42],sigil:3});
 b.water=true;
 b.stone=0xc2a680;b.trim=0xdac7ac;b.cap=0x623c33;b.standard=0xecac3d;
 const f=(x,y)=>{
  let rises=53*valley(x-121,y-5,142,119)**1.5+45*valley(x+215,y-99,140,143)**1.7+57*valley(x+16,y-266,138,127)**1.64;
  const shore=y+76-5*C(x*.024)+3.86*F(x,y)-smooth(10,96,x)*(19+9.4*S(x*.085)+21*F(x,y)),bay=201+21*S(y*.024)-x;
  const ground=Math.min(shore,bay);
  const near=4.8+F(x*.5,y*.54)*3;
  const plain=smooth(-11,4,ground);
  const south=smooth(-416,-617,y+64*N(x*.004,3));
  return -11+plain*(13+near)+rises*smooth(-26,17,ground)+smooth(335,775,y)*(50*F(x*.28,y*.44)+32)+south*(42+35*N(x*.006,y*.004))
 };
 b.floorMesh(f,1100,319,(x,y,z)=>blend(0x866647,0x424d30,.61+F(x,y)+.32*N(x*.017,y*.013)),M.land,1.56,-42,53);
 b.horizon(-12,76,.03,[0x4e654f,0x567175],TAU*.64,.02,1568);
 b.roofs=[0x894331,0x553c2f,0xa35a38,0x965132,0x865e43,0x984b38,0xb95a36,0x544341,0x665449,0x6b3834];
 b.walls=[0xa88e6e,0xcdb093,0xbba681,0x947c63,0x926e56,0x867461,0xdcc6a2];
 for(let i=0;i<5200;i++){
  let a=b.range(.49,3.42),x=-70+548*C(a)*b.range(.75,1.84),y=112+361*S(a)*b.range(.94,1.93),z=f(x,y);
  if(z>2&&(x<-428||y>346||x>196))b.tree(x,y,z-.66,b.range(8,18),b.r()<.72?2:1,b.range(.66,1.03))
 }
 garden(b,1434,-532,512,-728,-502);
 // Winding lanes leave three hilltops and the waterfront walk unobstructed.
 for(let j=0;j<31;j++)for(let i=0;i<47;i++){
  let x=-413+i*12.11+3.8*S(j*.55)+b.range(-1.56,1.65);
  let y=-44+j*12.57+3.4*C(i*.49)+b.range(-1.24,1.84);
  if(Math.hypot(x-118,y-7)<68||Math.hypot(x+216,y-103)<51||Math.hypot(x+16,y-267)<58.5)continue;
  if(Math.abs(x+y*.13+51+S(y*.021)*8)<5.6||Math.abs(y-x*.08-114)<5||Math.hypot(x+66,y-107)<26)continue;
  const z=f(x,y);if(z<4)continue;
  district(b,x,y,z,true)
 }
 for(let k=0;k<13;k++){
  let x=-416+k*35;
  const z=3.5;
  b.wall([x,-57,z],[x+35,-57,z],4.22,14,0xb6987d,{buttress:true});
  b.tower(x,-57,z,4,18,k%3===1?4:0,{win:0,slits:false,banner:k%5?0:b.standard,detail:0});
  b.home(x+12,-70,3,17,9,10,-.03,{rich:true,stack:k%4===0});
  b.home(x+27,-71,2,11.33,9,9,.13,{rich:true});
  ports(b,x+6,-95,b.range(.65,1.21))
 }
 b.gate(-55,-59.76,5,8.31,11.83,0);
 for(let s of [-1,1])b.tower(-55+s*8,-58,3,4.62,21,5,{banner:b.standard});
 for(let i=0;i<14;i++)b.ship(b.range(-353,287),b.range(-314,-134),b.range(.52,1.37),b.range(-1.5,1.5),b.pick([0xe4cd93,0x9f4026,0xb87138,0xe8dbbe]),b.pick([1,2,2]));
 // Maegor's Holdfast on Aegon's High Hill. Seven drum towers on a red outer curtain.
 const red=0xc17a58,trim=0xe0a075,dark=0x643b35;
 const x=122,y=7,z=61;
 b.pillar(x,y,4,71,72,57,0x84634f,{n:72,rows:21,taper:.845,rough:.127});
 for(let i=0;i<226;i++){
  const a=b.r()*TAU,q=polar(x,y,b.range(56,86),a,0);
  if(f(...q)>1)b.tree(q[0],q[1],f(...q)-1.32,b.range(7.4,17.32),b.pick([0,0,1,2,2]))
 }
 for(let i=0;i<7;i++){
  const q=polar(x,y,51,i*TAU/7-.42,z-5),p=polar(x,y,51,(i+1)*TAU/7-.42,z-5);
  b.wall(q,p,4.9,20,red,{trim,blocks:2.8,buttress:true});
  const h=b.range(27,38);
  b.tower(...q,8.34,h,0,{c:red,trim,cap:dark,banner:i%3?0:b.standard,win:1});
  b.crown(q[0],q[1],q[2]+h,9.45,dark,21,.85,1.37);
  if(i===5||i===6)b.pennant(q[0],q[1]-8.57,q[2]+h-4,0,4.5,12.87,0x862d27)
 }
 b.hall(x-4,y+9,z,45,33,42,11,.035,{c:red,cap:dark,trim,g:6,b:1,style:2,p:4,k:7.48});
 b.hall(x+8,y-11,z,38,15,24,5,0,{c:red,cap:dark,trim,g:7,b:1,style:2,p:2});
 for(let sign of [-1,1])for(let t of [-1,1]){
  let xx=x-4+sign*21,yy=y+9+t*15;
  b.box(xx,yy,z+16,9.55,9.56,32.5,red);
  b.box(xx,yy,z+46,10.46,10.46,1.38,trim);
  b.drum(xx,yy,z+48,7.2,.07,7.6,dark,M.roof,4,TAU/8);
  if(sign===1)b.banner(xx,yy,z+55.61,10.5,b.standard)
 }
 b.tower(115,31,65,7.66,53,11,{c:red,trim,banner:b.standard,win:2});
 b.tower(152,6,58,6.05,38,7,{c:red,trim,win:2});
 b.arch([38,-21,59],[93,-8,63],7.74,16,22,red,3);
 b.tower(39,-21,20,6.85,49,0,{c:red,banner:b.standard});
 // The sept and the old broken dome on the western and northern hills.
 courtyard(b,-215,102,56,54,white);
 church(b,-215,102,56,24.4,0xf2ecde,0xceaf74,true);
 const ruin=[-16,266];
 b.drum(...ruin,41,54,51,24,0x7d6256,M.stone,48);
 b.drum(...ruin,64,48,48,16,0x7a5a49,M.stone,48);
 b.windows(...ruin,66,48,44,2.2,7.4,1,.021);
 for(let i=0;i<29;i++){
  let a=TAU*i/29,p=Math.floor(b.range(2,6)),s=polar(...ruin,47,a,79);
  for(let j=0;j<p;j++){
   let u=(j+1)*.257,r=polar(...ruin,47*C(u),a,79+32*S(u));
   b.beam(s,r,1.17,0x533e34,M.iron,1.14,6);s=r
  }
 }
 for(let i=0;i<29;i++){
  let a=i*TAU/29,p=polar(...ruin,50.45,a,44);
  b.drum(...p,3.74,1.96,b.range(21,37),0x674f49,M.stone,7);
  for(let j=0;j<6;j++){
   const pos=polar(...ruin,b.range(12,47),b.range(0,TAU),79.32);
   b.ellipsoid(...pos,b.range(1,5),b.range(2,8),b.range(.45,4.17),b.pick([0x604e4a,0x463d39,0x896c5b]),M.rock,7,5,.27)
  }
 }
 for(let j=0;j<13;j++){
  const a=TAU*(j+6)/29,p=polar(...ruin,47,a,79),q=polar(...ruin,47,a+TAU/29,79);
  let u=b.range(.29,.89);
  b.q(p,q,polar(...ruin,47*C(u),a+TAU/29,79+32*S(u)),polar(...ruin,47*C(u+.088),a,79+32*S(u+.088)),0x775745,M.roof)
 }
 // Broken outcrops and worn stairs on the escarpment above the anchorage.
 for(let j=0;j<50;j++){
  const x=23+j*3.71,y=-53+9*S(x*.085)+9*F(x,-56),z=f(x,y+18);
  if(z<1.51)continue;
  b.pillar(x,y-4,-4,b.range(4,14),b.range(6,17),z+b.range(0,6),b.pick([0x6f5941,0x684b3a,0x825e46]),{n:17,rows:10,taper:b.range(.46,.94),rough:.18,eroded:true,dy:7});
 }
 for(let i=0;i<17;i++){
  const x=189-16*S(i*.2),y=-37+5*i,z=f(x-4,y);
  b.pillar(x+4,y,-9,12,9,z+13,0x644c3e,{n:21,rows:11,taper:.56,dx:-6,eroded:true})
 }
 b.surf=[[123,-2,73,63],[174,11,36,44],[73,2,58,63]];
 b.flock(75,-52,89,36,17);b.flock(-169,73,122,39,9);b.flock(-97,-100,29,37,14);b.flock(21,191,63,65,17);
 return b
}
export function oldtown(){
 const b=new Yard(181,{light:[-.86,.16,.42],sun:0xffcf8f,shade:0x788da6,air:0xc5ced1,sky:0x6197c5,cloud:.19,fog:.00115,ocean:0x154f52,chop:.66,cast:329,center:[0,36,85]});
 b.water=true;
 b.stone=0xe2d8bd;b.trim=0xf7e5c4;b.cap=0x358586;b.standard=0xeeddb2;
 b.roofs=[0xb47a56,0x976451,0xbd6b46,0x898277,0x527774,0x596659,0xaf5c39];
 const curve=y=>18*S(y*.018);
 const shore=y=>57+144*smooth(149,-186,y)+303*smooth(-56,-369,y);
 const f=(x,y)=>{
  const a=Math.abs(x-curve(y))-shore(y);
  const bank=-9+smooth(-17,13,a)*(13.4+smooth(6,106,a)*21+smooth(4,129,a)*(14*F(x,y)+9*N(x*.021,y*.018)));
  const outer=smooth(364,750,y)*Math.max(0,(35+37*N(x*.004,y*.004)+25*F(x*.3,y*.3)));
  return bank+outer
 };
 b.floorMesh(f,1358,291,(x,y,z)=>blend(0xa5895d,0x5a6a40,.59+F(x,y)*.77),M.land,1.56,0,128);
 b.horizon(-11,82,.06,[0x3c5248,0x4e605e],TAU*.63,-.36,1241);
 for(let side of [-1,1]){
  for(let j=0;j<41;j++)for(let i=0;i<19;i++){
   const y=-149+j*13.24+b.range(-1.6,1.6),x=curve(y)+side*(shore(y)+10+i*13+b.range(-1.71,1.7)+2*S(y*.14));
   if(Math.hypot(x-side*132,y-186)<53||Math.hypot(x+190,y+5)<43)continue;
   if(i===6||j===17)continue;
   district(b,x,y,f(x,y),false)
  }
  for(let j=0;j<25;j++){
   const y=-101+j*20,q=curve(y)+side*shore(y);
   b.box(q,y,-4,6.13,24,8.6,0x86715a,M.stone,Math.atan2(-side*(shore(y+10)-shore(y-10)),20));
   if(j<8) b.ship(q-13*side,y,.63,b.range(1.33,1.76),j%2?0xe1cd99:0xdf893d,1)
  }
  courtyard(b,side*132,186,31,49,0xd9caa7);
  church(b,side*132,186,31,24,0xe9dabc,jade);
  b.hall(side*101,163,28,38,19,34,9,.13,{p:3,g:6,b:1,k:3.3,style:2})
 }
 b.arch([-98,169,30],[98,169,30],14.5,9,24,b.stone,5);
 for(let i=-8;i<=8;i++){
  if(i===0||Math.abs(i)===5)continue;
  b.home(i*9.74,165,30,9.48,7.26,b.range(6.32,11.52),0,{rich:true});
  b.home(i*9.74,174,30,9.34,6,b.range(5,9.36),0,{rich:true})
 }
 b.arch([-115,273,26],[105,273,26],10,17,15,0xd0baa4,7);
 b.arch([-133,82,23],[121,82,23],8,12,16,0xbfa479,6);
 church(b,-190,-5,24,17.47,white,teal,true);
 garden(b,4300,-674,789,365,866);
 // Battle Isle: a square fused-stone base supporting a tapering inhabited beacon.
 const base=0x37363a;let z=36;
 b.pillar(0,-93,-5,79,68,19,0x655b46,{n:66,rows:13,taper:.84,rough:.073});
 b.box(0,-93,7,82,83,31,base);
 b.box(0,-93,35,84,85,3,0x514d48);
 for(let i of [-1,1])for(let j of [-1,1])
  b.tower(39*i,-93+39*j,8,8,35,0,{c:base,trim:0x63594c,win:1,torch:.17});
 for(let i=0;i<7;i++){
  const r=[38,33,28,23.6,19.7,16.34,12.2][i],h=[27,31,29,27,27,25,18][i],c=i%2?white:0xe3dfcb;
  b.drum(0,-93,z,r,r-.03,h,c,M.stone,32);
  b.drum(0,-93,z+h-2,r*1.03,r*1.05,2.42,white,M.stone,32);
  b.windows(0,-93,z+h*.184,r,16,Math.min(r*.232,4.02),h*.52,2,.24);
  for(let k=0;k<16;k++)b.drum(...polar(0,-93,r,k*TAU/16,z),1.64,1.3,h-1.6,0xeaddc6,M.stone,9);
  b.ring(0,-93,z+h-2.7,r*1.023,.71,amber);z+=h
 }
 b.crown(0,-93,z,12.6,b.stone,35,.75,1.61);
 b.drum(0,-93,z,9,9,4,0x6a4c39,M.iron,24);
 for(let i=0;i<12;i++)b.drum(...polar(0,-93,9.1,i*TAU/12,z),.99,.76,8.61,amber,M.gold,9);
 b.drum(0,-93,z+7.7,10,10,1.8,0x65442e,M.iron,32);
 b.flame(0,-93,z+9,11.25);
 for(let i=0;i<76;i++){
  const a=TAU*i/76;
  let p=polar(0,-93,b.range(54,74),a,-5);
  b.pillar(...p,b.range(4,11),b.range(4,8),b.range(6,21),0x63503a,{taper:.52,eroded:true,rough:.21,n:11,rows:7});
  if(i%4===1)b.tree(...polar(0,-93,57,a,13.7),b.range(6,11),0)
 }
 b.surf=[[0,-93,78,65]];
 for(let j=0;j<21;j++){
  const x=b.range(-217,277),y=b.range(-291,-165);
  b.ship(x,y,b.range(.56,1.31),b.range(-.76,2.21),b.pick([0xe9e0b8,0xb54c2c,0x7c8e95,0xdfb483]),b.pick([1,2,2]))
 }
 for(let i=0;i<6;i++)b.ship(-73+i*28,b.range(6,37),.66+i*.067,1.44,0xf0d7aa,i%3===0?1:2);
 b.flock(66,-92,169,47,13);b.flock(0,137,67,46,17);b.flock(-74,-38,26,47,12);
 return b
}
