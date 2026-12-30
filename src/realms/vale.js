import {TAU,C,S,clamp,smooth,mix,N,F,frame,polar,blend,tint,lerp,M} from './mesh.js';
import {bluebellBed,weeper} from './garden.js';
import {Yard} from './craft.js';
const stone=0xe4dfd1,marble=0xf7f2e8,pale=0xc9c8c9,slate=0x3f6488,ore=0x535455;
function peak(b,x,y,w,d,h,drift,rough=.27){
 const col=b.pick([0x51585e,0x535d67,0x626363,0x484947]);
 b.pillar(x,y,-42,w,d,h+42,col,{n:58,rows:58,eroded:.19,rough,shape:.96,taper:.055,snow:.56,dx:drift});
 for(let j=0;j<26;j++){
  const a=j*TAU/26,f=b.range(.24,.98),s=b.range(.14,.37);
  b.pillar(x+w*.72*C(a),y+d*.79*S(a),-43,w*s,d*s,h*f+43,tint(col,b.range(.77,1.26)),{n:17,rows:20,taper:.035,eroded:.28,rough:.318,dx:drift*f-.63*w*f*C(a),dy:-.64*d*f*S(a),shape:.93,snow:clamp((f-.44)*.96)})
 }
}
function shoulder(b,x,y,z,base,top,colour,dx=0,dy=0){
 b.pillar(x-dx,y-dy,-12,base,base,z+12,colour,{dx,dy,n:105,rows:57,taper:top/base,shape:.54,rough:.223});
 for(let i=0;i<44;i++){
  const a=i*TAU/44,f=b.range(.58,.98),r=top+base*.57,w=b.range(7,23),u=C(a),v=S(a);
  b.pillar(x-dx+r*u,y-dy+r*v,-13,w,1.21*w,z*f+11,tint(colour,b.range(.72,1.32)),{n:17,rows:21,taper:.51,eroded:.26,rough:.26,dx:dx*f-(r-top)*u*f,dy:dy*f-(r-top)*v*f,shape:.65,snow:.19})
 }
}
function garden(b,x,y,z){
 b.drum(x,y,z-5.7,14.5,14,5.8,stone,M.stone,47);
 b.drum(x,y,z+.09,13.7,13.7,.14,0x536242,M.land,43);
 const p=frame(x,y,.02);
 for(let i=0;i<58;i++){
  let a=TAU*i/58;
  if(S(a)>.79||Math.abs(C(a))>.86)continue;
  let start=polar(x,y,13.86,a,z+.17),end=polar(x,y,13.86,a+TAU/58,z+1.09);
  b.drum(...start,.17,.137,.87,pale,M.stone,9);
  b.box(start[0],start[1],z+1.02,.42,.42,.21,marble,M.stone,a);
  b.beam([start[0],start[1],z+1.09],end,.16,stone,M.stone,.16,6)
 }
 for(let j=-11;j<=11;j++)for(let i=-1;i<=1;i++){
  b.box(x+.902*i,y+1.143*j,z+.181,.897,1.132,.141,tint(pale,.793+.051*C(3*i+14.7*j)),M.marble);
  if(Math.abs(j)>1)b.box(x+1.143*j,y+.902*i,z+.18,1.127,.892,.133,tint(pale,.794+.054*C(6*i+3*j)),M.marble)
 }
 bluebellBed(b,x,y,z);
 weeper(b,x,y,z);
 for(let i of [-1,1]){
  for(let j=0;j<3;j++)b.tree(x+i*(5.51+2.46*j),y+9.75-j*1.47,z,b.range(7.34,13.81),0,.89,true)
 }
}
export function eyrie(){
 const b=new Yard(651,{light:[-.81,-.48,.55],sun:0xffe6c1,shade:0x8395ad,air:0xc2d3dd,sky:0x4085c7,cloud:.26,fog:.0011,wind:1.13,cloudFloor:143,cast:255,center:[-23,18,275],sigil:6});
 b.stone=stone;b.trim=marble;b.cap=slate;b.standard=0x4782b1;
 let f=(x,y)=>24+64*F(x*.17,y*.17)+26*N(x*.002,y*.003)+Math.max(0,N(x*.007,y*.007))*52;
 b.floorMesh(f,1660,190,(x,y,z)=>blend(0x3f5535,0x819848,.42+F(x*.3,y*.3)),M.land,1.3);
 b.horizon(27,278,.45,[0x525f6c,0x60707b],TAU,.02,1327);
 for(let j=0;j<11;j++){
  const a=j*TAU/11,r=b.range(595,1090);
  peak(b,r*C(a),r*S(a),b.range(188,376),b.range(136,339),b.range(228,494),b.range(-156,137))
 }
 peak(b,313,388,325,327,534,37);
 peak(b,174,279,186,256,402,61);
 peak(b,-231,177,154,186,329,41);
 shoulder(b,0,0,290,145,50,0x535351,42,-19);
 shoulder(b,68,18,289,69,16,0x444851,7,-5);
 shoulder(b,-125,37,332,97,27,0x4d4e50,16,1);
 // The falls collect below the ice line, on a ledge at the edge of the precipice.
 peak(b,-145,164,159,134,390,37,.36);
 for(let j=0;j<38;j++){
  let x=-132+b.range(-28,29),y=b.range(16,49);
  const channel=Math.abs(x+132);
  if(channel<4&&y<32)continue;
  b.pillar(x,y,290,b.range(4,11),b.range(6,15),42+Math.min(channel,14)*b.range(.37,1.44)+(y-20)*.82,0x515764,{n:16,rows:12,rough:.27,eroded:.52,dy:5,taper:.26,snow:.34})
 }
 for(let i=0;i<165;i++){
  const a=b.range(0,TAU),r=b.range(42,49),x=C(a)*r,y=S(a)*r;
  b.pillar(x,y,206,b.range(4,10),b.range(4,11),b.range(49,84),b.pick([0x515258,0x646460,0x575555]),{n:13,rows:14,rough:.33,taper:.3,dx:-6*C(a),dy:-6*S(a),eroded:.23})
 }
 b.drum(0,0,242,48.3,43.5,49,0x787b7b,M.rock,64);
 b.drum(0,0,290,43.8,43.8,1.12,stone,M.stone,64);
 // The seven towers sit on the mountain's shoulder, below its summit.
 const towers=[[-29,-21,5.56,40,15],[-35,6,5.32,34,16],[-13,31,6.58,49,19],[14,29,6.62,30,16],[37,8,7.61,51,21],[14,-31,6.7,42,18],[68,18,6.12,36,17]];
 for(const [i,[x,y,r,h,s]] of towers.entries()){
  let z=i===6?288:290;
  b.tower(x,y,z-9,r,h+9,s,{win:2,flute:true,gilt:true,banner:i%2===0?b.standard:0,detail:2,torch:.215});
  b.windows(x,y,z+6,r,11,.88,5.95,2,.17);
  b.ring(x,y,z+h-7.3,r*1.12,.52,marble)
 }
 const court=[...towers.slice(0,6)].reverse();
 for(let i=0;i<court.length;i++){
  let a=court[i],c=court[(i+1)%court.length];
  const low=i===5;
  b.wall([a[0],a[1],285],[c[0],c[1],285],2.94,low?8:14,stone,{buttress:true,blocks:2.35});
  if(!low)b.arch([a[0],a[1],307],[c[0],c[1],307],3.76,8,7,marble,Math.max(3,Math.round(Math.hypot(c[0]-a[0],c[1]-a[1])*.12)))
 }
 b.hall(-1,9,292,39,17,27,11,.038,{g:4,b:true,style:2,k:5.31,p:2});
 b.hall(-21,17,292,24,13,19,9,TAU/4,{p:2,style:2,b:true});
 b.hall(15,16,292,21,15,20,7,0,{p:2,style:2,b:true});
 b.arch([37,8,311],[68,18,308],5.46,42,16,stone,1);
 b.arch([68,18,305],[108,70,297],4.31,88,26,pale,3);
 garden(b,-3,-15,292.1);
 // The little waycastle below the basket lift.
 shoulder(b,-47,-69,107,62,22,0x615f5c,6,-16);
 b.tower(-52,-67,103,7.95,18,8,{c:0xb19f89,cap:0x5d5b64,win:1});
 b.hall(-35,-69,105,21,12,12,7,.13,{c:0xb9af9c});
 b.tower(-24,-59,101,5.3,18,7,{win:1});
 for(let i=0;i<2;i++){
  const xx=-28+i*4.62;
  b.beam([xx,-32,299],[xx,-56,304],.44,0x593e28);
  b.beam([xx,-38,286],[xx,-53,303],.35,0x62472f);
  b.beam([xx,-54,303],[xx,-54,114],.121,0x2e3843,M.iron)
 }
 b.box(-25.72,-54,236,5,4,2.46,0x684733,M.timber);
 for(let j=0;j<6;j++)b.box(-25.72,-54,236+j*.42,5.1,4.1,.135,0x9a8464,M.wood);
 // The stream breaks into fine wind-blown threads in the chasm.
 for(let j=0;j<49;j++){
  const x=b.range(-137,-129),y=b.range(13,16),w=b.range(.018,.46);
  let p=null;
  for(let i=0;i<=54;i++){
   let v=i/54,z=332.44-207*v,dx=55*v*v+8*v*v*S(v*11+j*.32),dy=-58.3*Math.sqrt(v)-v*v*b.range(5,9);
   const a=[x+dx,y+dy,z],q=[x+dx+w*(.48+v*2),y+dy+.16,z];
   if(p)b.q(p[0],p[1],q,a,tint(0xbfd7e1,b.range(.8,1.16)),M.falls,[[0,v-1/54],[1,v-1/54],[1,v],[0,v]]);
   p=[a,q]
  }
 }
 for(let j=0;j<16;j++){
  const z=130+j*8;
  b.smoke(-127+(.21*(278-z)),-42,z,b.range(14,31),.72,0xf4f9fa,.57)
 }
 b.flock(8,-35,325,64,7);b.flock(-80,0,278,28,5);
 return b
}
