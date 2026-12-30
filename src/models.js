import {visits} from './realms/index.js';
import {reliefOf,shadeCarvings} from './maquettes.js';
import {carve} from './carvings.js';
import {imageFile} from './terrain.js';
import * as T from 'three';
import {clamp,mix,smooth} from './view.js';
const tau=Math.PI*2;
function random(seed){return ()=>{seed=(Math.imul(1664525,seed)+1013904223)|0;return (seed>>>0)/4294967296}}
function rgb(col,light=1){
 return [((col>>16)&255)*light/255,((col>>8)&255)*light/255,(col&255)*light/255]
}
const brass=0xf4bf62,shadow=0x2a2320,ice=0xcdeef2,slate=0x3a5265;
class Carver {
 constructor(seed=7){this.xyz=[];this.rgb=[];this.r=random(seed)}
 tri(a,b,c,col,L=1){
  this.xyz.push(...a,...b,...c);
  const t=rgb(col,L);this.rgb.push(...t,...t,...t)
 }
 quad(a,b,c,d,col,L=1){
  this.tri(a,b,c,col,L);this.tri(c,d,a,col,L)
 }
 // Tapered polygonal towers, platforms and rooftops, with individually lit faces.
 drum(x,y,z,rb,rt,h,col,n=9,phase=0,top=true,lum=1){
  let v=[x,y,z+h];
  for(let i=0;i<n;i++){
   let a=phase+i*tau/n,b=phase+(i+1)*tau/n,mid=(a+b)/2;
   const dot=-.86*Math.cos(mid)-.51*Math.sin(mid);
   const face=.6+.58*Math.max(0,dot)+Math.min(0,dot)*.18;
   const u=[x+rb*Math.cos(a),y+rb*Math.sin(a),z],w=[x+rb*Math.cos(b),y+rb*Math.sin(b),z];
   const r=[x+rt*Math.cos(b),y+rt*Math.sin(b),z+h],s=[x+rt*Math.cos(a),y+rt*Math.sin(a),z+h];
   this.quad(u,w,r,s,col,lum*face);
   if(top)this.tri(s,r,v,col,1.04*lum);
  }
 }
 box(x,y,z,w,d,h,col,rot=0,grade=1){
  let q=[],s=[];
  for(let i=0;i<4;i++){
   const a=(i===0||i===3?-.5:.5)*w,b=i<2?-.5*d:.5*d;
   const p=[x+a*Math.cos(rot)-b*Math.sin(rot),y+a*Math.sin(rot)+b*Math.cos(rot)];
   q.push([...p,z]);s.push([...p,z+h])
  }
  for(let i=0;i<4;i++){
   const a=rot+Math.PI/2*(i-1),dot=-.8*Math.cos(a)-.6*Math.sin(a),j=(i+1)%4;
   this.quad(q[i],q[j],s[j],s[i],col,grade*(.59+.58*Math.max(0,dot)+.21*Math.min(0,dot)))
  }
  this.quad(...s,col,grade*1.13)
 }
 rod(x,y,z,u,v,t,w,col){
  const dx=u-x,dy=v-y,len=Math.hypot(dx,dy);
  const wx=len?-.5*w*dy/len:w*.5,wy=len?.5*w*dx/len:0;
  this.quad([x-wx,y-wy,z],[x+wx,y+wy,z],[u+wx,v+wy,t],[u-wx,v-wy,t],col,1);
  this.quad([x,y,z-w*.5],[x,y,z+w*.5],[u,v,t+w*.5],[u,v,t-w*.5],col,.82)
 }
 flag(x,y,z,col=0xad2a26,k=1){
  this.drum(x,y,z,.013*k,.009*k,.63*k,brass,5);
  this.drum(x,y,z+.585*k,.032*k,.002,.11*k,0xffdf85,6);
  let a=[x,y,z+.56*k],b=[x,y,z+.34*k];
  for(let i=1;i<=6;i++){
   let u=i/6,xx=x+u*.58*k,yy=y+.04*k*Math.sin(u*7.6),zz=z+u*.038*k+.042*k*Math.sin(u*5.5);
   let c=[xx,yy,zz+(.56-u*.049)*k],d=[xx,yy,zz+(.34+u*.078)*k];
   this.quad(a,c,d,b,col,[.62,1.24,1.12,.75,.89,1.23][i-1]);
   this.rod(...a,...c,.012*k,0xffcf69);
   a=c;b=d;
  }
 }
 crown(x,y,z,r,col,n=10){
  for(let i=0;i<n;i++){
   const t=i*tau/n;
   this.box(x+.93*r*Math.cos(t),y+.93*r*Math.sin(t),z,.22*r,.3*r,.32*r,col,t)
  }
 }
 windows(x,y,z,r,n,h){
  for(let i=0;i<n;i++){
   let a=(i+.5)*tau/n,d=Math.cos(Math.PI/n)*r+.003;
   const s=Math.sin(a),c=Math.cos(a),k=r*.096;
   const p=[x+c*d-s*k,y+s*d+c*k],q=[x+c*d+s*k,y+s*d-c*k];
   this.quad([...p,z],[...q,z],[...q,z+h],[...p,z+h],this.r()<.24?0xffc961:0x261f21)
  }
 }
 tower(x,y,z,r,h,roof,col=this.wall,n=8,cap=this.cap){
  const top=z+h;
  this.drum(x,y,z,r*1.14,r*.96,h,col,n);
  this.drum(x,y,top-.089,r*.97,r*1.17,.059,col,n,0,true,.73);
  this.drum(x,y,top-.037,r*1.17,r*1.17,.052,col,n,0,true,1.12);
  if(r>.103) {
   this.windows(x,y,top-.216,r,n,.09);
   if(h>.69)this.windows(x,y,top-.445,r*1.04,n,.13);
   this.drum(x,y,z+h*.38,r*1.1,r*1.07,.024,col,n,0,true,.81)
  }
  if(roof>0){
   this.drum(x,y,top+.02,r*1.31,r*1.31,.03,shadow,n);
   this.drum(x,y,top+.05,r*1.3,.009,roof,cap,n);
   this.drum(x,y,top+.05+roof,.026,.002,.092,brass,5)
  }else if(roof===0)this.crown(x,y,top+.014,r*1.12,col,n);
  return top+.05+Math.max(roof,0)
 }
 gate(y,z,w,h) {
  this.box(0,y,z,w,.11,h,this.wall);
  this.box(0,y-.06,z,w*.45,.012,h*.62,0x201a19);
  this.tri([-w*.226,y-.066,z+h*.62],[w*.226,y-.066,z+h*.62],[0,y-.066,z+h*.81],0x201a19);
  this.box(0,y-.08,z+h*.92,w*1.06,.18,.048,brass)
 }
 rock(x,y,z,rx,ry,h,col,n=11){
  const r=this.r;
  let arr=Array.from({length:n},(_,i)=>{
   const a=tau*i/n,b=.91+r()*.19,c=.55+.32*r();
   return [[x+rx*b*Math.cos(a),y+ry*b*Math.sin(a),z],[x+rx*c*Math.cos(a),y+ry*c*Math.sin(a),z+h*(.87+.13*r())]]
  })
  for(let i=0;i<n;i++){
   let [a,b]=arr[i],[c,d]=arr[(i+1)%n];
   let light=.815-.225*Math.cos((i+.5)*tau/n+.2);
   this.tri(a,c,b,col,light);this.tri(b,c,d,col,light*(.8+.42*r()));this.tri(b,d,[x,y,z+h],col,light+.28)
  }
 }
 cottage(x,y,z,s,col){
  let h=s*(.9+this.r()*.7);
  this.box(x,y,z,s,s*.74,h,col,0,.81+this.r()*.36);
  this.drum(x,y,z+h,.73*s,.07*s,.62*s,this.cap,4,Math.PI/4)
 }
 done(){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3));
  g.setAttribute('color',new T.Float32BufferAttribute(this.rgb,3));
  g.computeBoundingSphere();
  return g
 }
}
const colors={
 winter:[0xc1b9a4,0x486070,0xf0e8d6],watch:[0x988f81,0x303a42,0x242728],
 capital:[0xcc8a69,0xc05132,0xe9a62b],rock:[0xe7b876,0x983c29,0xe63625],red:[0xc17958,0x42628b,0xd0282f],
 drum:[0xc7ac82,0x756f62,0xf9bc34],isles:[0xada99d,0x415466,0xe2a42d],
 garden:[0xddcfad,0x5b9981,0x4faf66],peak:[0xded8c5,0x6a98ac,0x5085d4],
 volcano:[0x858589,0x3b3d49,0xe74629],doom:[0x6b6464,0x443c36,0xa03923],
 tower:[0xe5cdaa,0xa86545,0xe0c682],gate:[0xb68957,0x91553d,0xe29937],
 port:[0xdab992,0x527c83,0xa82b51],eastern:[0xe5b67d,0xea973c,0xd9542e],
 ruins:[0x938a7b,0x443d39,0x604c45],twins:[0xb6ad96,0x456580,0x8da7c9],
 jade:[0xe0a764,0x286956,0xdd4b23],obsidian:[0x606071,0x2a3144,0xb72f24],five:[0x655455,0x462f2f,0xce4934],
 pyramid:[0xdc9452,0xfadb82,0xdf6227],fort:[0xb49982,0x693840,0xb73143]
};
export function buildTown(place,seed) {
 const b=new Carver(seed),m=place.model;
 [b.wall,b.cap,b.banner]=colors[m]||[0xd4b890,0x48516e,0xf5cb66];
 const col=b.wall,r=b.r;
 let base=.08,rad=m==='capital'||m==='winter'?1.05:.92;
 if(carve(place,b))return b.done();
 if(m==='peak'||m==='rock'||m==='volcano'||m==='doom'){
  base=m==='peak'?.61:.42;
  b.rock(0,0,-.22,rad*1.05,rad,base+.24,m==='rock'?0xa6724c:0x696565);
  if(m==='peak')rad*=.82;
  for(let j=0;j<14;j++){
   let a=tau*j/14;
   b.rock(rad*.72*Math.sin(a),rad*.69*Math.cos(a),-.21,.28,.22,.35+r()*.46,m==='rock'?0xc78752:0x8c8981,5)
  }
 }else {
  b.rock(0,0,-.29,rad*1.03,rad*.89,.38,0x776951,14)
 }
 if(m==='jade'){
  // Tiled eaves with raised, gilded corners around a succession of smaller halls.
  function pagoda(x,y,floors,k){
   for(let j=0;j<floors;j++){
    const a=k*(1-.109*j),w=a*.41,z=base+j*.311*k;
    b.drum(x,y,z,w*.77,w*.74,.267*k,0xcc5840,6);
    b.windows(x,y,z+.053*k,w*.764,6,.143*k);
    b.drum(x,y,z+.203*k,w*.82,w*1.23,.029*k,0xd79e56,6);
    b.drum(x,y,z+.227*k,w*1.27,w*.53,.125*k,b.cap,6);
    for(let i=0;i<6;i++){
     const dx=w*Math.cos(tau*i/6),dy=w*Math.sin(tau*i/6);
     b.rod(x+dx*1.45,y+dy*1.45,z+.314*k,x+dx*1.14,y+dy*1.14,z+.232*k,.027*k,brass);
     b.rod(x+dx*1.14,y+dy*1.14,z+.25*k,x+dx*.47,y+dy*.47,z+.357*k,.023*k,brass)
    }
   }
   const h=base+floors*.311*k;
   b.drum(x,y,h,.23*k,.015*k,.235*k,b.cap,6);
   b.drum(x,y,h+.15*k,.04*k,.001,.24*k,brass,6)
  }
  b.drum(0,0,base,.89,.826,.126,0xe2ab71,10);
  for(let i=0;i<5;i++){
   const t=i*tau/5;pagoda(.66*Math.cos(t),.56*Math.sin(t),2+i%2,.51)
  }
  pagoda(.02,.09,5,1.05)
 }else if(m==='obsidian'){
  b.drum(0,0,base,.9,.79,.14,0x4a4551,8);
  for(let i=0;i<32;i++){
   const a=i*tau/32,rad=.59+r()*.23,w=.07+r()*.08,h=.13+r()*.37;
   b.box(rad*Math.cos(a),rad*Math.sin(a),base,w,w,h,col,a,.97+r()*.36)
  }
  for(const [x,y,h,w] of [[-.15,.07,1.55,.28],[.31,.26,1.03,.21],[.47,-.22,.66,.16],[-.43,-.22,.89,.16],[-.17,-.45,.67,.105],[.17,-.45,.67,.105]]){
    b.drum(x,y,base,w*1.23,w*.67,h,col,4);
    b.drum(x,y,base+h,w*.68,.008,.25,b.cap,4);
    for(let k=0;k<4;k++){
     let z=base+h*.24+.091*k;
     b.windows(x,y,z,w*(1.1-(z-base)/h*.47+.118),4,.057)
    }
    b.drum(x,y,base+h*.79,w*.83,w*.83,.025,0xc5975f,4)
  }
 }else if(m==='five'){
  b.box(0,0,base,2.12,.26,.46,col,-.26);
  for(let i=-2;i<=2;i++){
   const x=i*.49,y=i*-.14,h=.88-.09*Math.abs(i);
   b.drum(x,y,base,.32,.23,h,0x625d60,4,.785);
   b.box(x,y,h+.045,.39,.39,.08,0x958472);
   for(let side of [-1,1]){
    b.box(x+side*.119,y-.198,base,.047,.13,h*.81,col);
    b.box(x+side*.138,y,h+.107,.075,.317,.071,col)
   }
   b.box(x,y-.212,base,.091,.04,.217,0x241922)
  }
 }else if(m==='ruins'||m==='doom') {
  for(let i=0;i<5;i++){
   const x=(i-2)*.296,y=(i%2?.23:-.15),h=.65+r()*.92;
   b.tower(x,y,base,.164,h,-1,col,7)
   for(let k=0;k<6;k++){
    const a=k*tau/6;
    b.drum(x+Math.cos(a)*.116,y+Math.sin(a)*.116,h+base,.08,.015,.08+r()*.36,0x716a64,5)
   }
  }
 }else{
  const city=m==='capital'||m==='port'||m==='eastern',tall=m==='peak'||m==='volcano';
  if(city){
   for(let i=0;i<28;i++){
    const a=tau*i/28,range=rad*(.64+r()*.26);
    b.cottage(Math.cos(a)*range,Math.sin(a)*range*.76,base,.11+r()*.075,col)
   }
  }
  let ring=rad*(city?.604:.81);
  if(!tall){
   b.drum(0,0,base,ring,ring*.97,.265,col,14);
   b.drum(0,0,base+.257,ring*1.02,ring*1.02,.056,col,14);
   for(let i=0;i<24;i++){
    const t=i*tau/24;
    b.box(Math.cos(t)*ring,Math.sin(t)*ring,base+.299,.083,.12,.069,col,t)
   }
  }
  const towers=tall?6:m==='winter'?8:5;
  for(let i=0;i<towers;i++){
   const a=tau*i/towers+.16,x=Math.cos(a)*ring*.88,y=Math.sin(a)*ring*.88;
   let ht=tall?.61+r()*.71:.47+r()*.32+.16*Math.sin(a);
   let roof=m==='watch'||m==='red'||(i%3===1&&!tall)?.0:(tall?.47:.22)+r()*.12;
   b.tower(x,y,base,.115+r()*.045,ht,roof,col,7);
  }
  if(!tall)b.gate(-ring,base,.31,.38);
  if(m==='eastern'||m==='port'||m==='garden'){
   b.tower(0,.06,base,.322,.81,-1);
   for(let j=0;j<5;j++){
    const a=j*Math.PI/10;
    b.drum(0,.06,base+.81+.3*Math.sin(a),.355*Math.cos(a),.355*Math.cos(a+Math.PI/10),.3*(Math.sin(a+Math.PI/10)-Math.sin(a)),m==='garden'?0xb4ddab:brass,12)
   }
   const top=b.tower(-.33,.24,base,.147,1.29,.32);
   b.flag(-.33,.24,top,b.banner,.71)
  }else{
   const width=m==='capital'?.258:.234;
   b.box(0,0,base,.59,.54,.78,col,.09);
   b.tower(.216,-.1,base+.15,width*.69,.84,tall?.52:.27);
   b.tower(.362,.26,base,.145,m==='winter'?.91:1.19,tall?.52:.23);
   const h=b.tower(-.103,.073,base,width,m==='watch'?1.02:1.28,m==='winter'||m==='red'||m==='watch'?0:.386,col,m==='capital'?4:8);
   b.flag(-.103,.073,h,b.banner,m==='peak'?.87:1.08);
   if(m==='winter') {
    b.rod(-.49,-.28,.28,-.49,-.28,.88,.057,0x623324);
    for(let k=0;k<14;k++){
     const a=tau*k/14,dx=.151*Math.cos(a),dy=.15*Math.sin(a),z=.71+r()*.16;
     b.rod(-.49,-.28,.47,-.49+dx,-.28+dy,z,.019,0xd4c4a3);
     b.rock(-.49+dx,-.28+dy,z-.057,.105,.098,.09+r()*.107,k%4?0xaf2e1e:0xdc522b,7)
    }
    b.rock(-.49,-.28,.76,.189,.185,.254,0xbc3321,9)
   }
  }
 }
 return b.done()
}
function buildWall(coords,terrain){
 const b=new Carver(8),chain=[];
 for(let i=1;i<coords.length;i++){
  let [x,y]=coords[i-1],[xx,yy]=coords[i],n=Math.ceil(Math.hypot(xx-x,yy-y)*24);
  for(let j=0;j<=n;j++){
   if(i>1&&j===0)continue;
   const u=mix(x,xx,j/n),v=mix(y,yy,j/n),z=terrain.at(u,v)*.94;
   chain.push([u,v,z]);
  }
 }
 const upper=chain.map((p,i)=>Math.max(...chain.slice(Math.max(0,i-6),i+7).map(c=>c[2]))+.42);
 for(let i=1;i<chain.length;i++){
  const [x,y]=chain[i-1],[xx,yy]=chain[i],h=upper[i-1],t=upper[i],dep=.051;
  const base=b.r()*.18+.8;
  for(let sign of [-1,1]){
   b.quad([x,y+dep*1.61*sign,-.05],[xx,yy+dep*1.61*sign,-.05],[xx,yy+dep*sign,t],[x,y+dep*sign,h],0x96cce4,base);
   b.quad([x,y+dep*sign*1.046,h-.059],[xx,yy+dep*sign*1.046,t-.059],[xx,yy+dep*sign,t],[x,y+dep*sign,h],0xebfbff,.934+b.r()*.09);
   if(i%4===1)b.drum(x,y+sign*.05,h-.23,.019,.023,.205,0xc1e3ef,5);
  }
  b.quad([x,y-dep,h],[x,y+dep,h],[xx,yy+dep,t],[xx,yy-dep,t],0xe8ffff);
  b.rod(x,y+.045,h+.02,xx,yy+.045,t+.02,.028,0xfeffff)
 }
 return b.done()
}
function shipGeometry(seed,accent){
 const b=new Carver(seed),wood=0x7d4826,deck=0xc68540;
 for(let i=0;i<13;i++){
   const a=i/13,t=(i+1)/13;
   const side=(x,sign,z)=>[(x-.5)*(2.18+z),sign*Math.pow(Math.max(.0,Math.sin(Math.PI*x)),.68)*(.27+z*.46),.03+z+.17*Math.pow(x*2-1,4)];
   for(let sign of [1,-1]){
    b.quad(side(a,sign,0),side(t,sign,0),side(t,sign,.245),side(a,sign,.245),wood,.77+.24*b.r());
    b.rod(...side(a,sign,.198),...side(t,sign,.198),.038,brass);
   }
   b.quad(side(a,-1,.248),side(a,1,.248),side(t,1,.248),side(t,-1,.248),deck);
 }
 b.box(-.75,0,.286,.38,.48,.148,wood);
 b.rod(.91,0,.32,1.53,0,.6,.05,brass);
 for(const [j,x] of [-.59,0,.59].entries()){
  const high=[1.36,1.86,1.59][j];
  b.drum(x,0,.22,.036,.017,high-.18,wood,7);
  b.flag(x,0,high-.12,accent,.57);
  b.rod(x,0,high,-1,0,.34,.012,deck);b.rod(x,0,high,1.38,0,.57,.012,deck);
  let parts=j===1?3:2;
  for(let k=0;k<parts;k++){
   const z=high-.088-k*(high-.48)/parts,h=(high-.52)/parts,w=.22+.043*k;
   const pt=(t,side)=>[x+Math.sin(t*Math.PI)*.16+side*(w+t*.038),side*.18-t*.07,z-t*h];
   b.rod(...pt(0,-1),...pt(0,1),.044,wood);
   for(let q=0;q<4;q++)b.quad(pt(q/4,-1),pt(q/4,1),pt((q+1)/4,1),pt((q+1)/4,-1),0xf6e2b5,1.02-.092*q);
  }
 }
 return b.done()
}
function modelMaterial(uniforms,lifelike=false){
 return new T.ShaderMaterial({
  uniforms,vertexColors:true,side:T.DoubleSide,defines:lifelike?{SURVEY:1}:{},
  vertexShader:`varying vec3 color0; varying vec3 local; void main(){color0=color;local=position;
  vec4 world=modelMatrix*vec4(position,1.);
  #ifdef SURVEY
   if(position.z<-.205)world.z=mix(world.z,min(world.z,-.015),smoothstep(.205,.23,-position.z));
  #else
   if(position.z<-.151)world.z=mix(world.z,min(world.z,-.025),smoothstep(.15,.22,-position.z));
  #endif
  gl_Position=projectionMatrix*viewMatrix*world;}`,
  fragmentShader:`uniform float dusk;varying vec3 color0; varying vec3 local;
  float hash(vec3 a){a=fract(a*.1031);a+=dot(a,a.yxz+33.33);return fract((a.x+a.y)*a.z);}
  void main(){
   vec3 c=color0*(1.-dusk*.39)+vec3(.024,.028,.042);
   float warm=smoothstep(.72,.93,color0.r)*(1.-smoothstep(.2,.59,color0.b));
   float k=length(fwidth(local));
   float hero=1.-smoothstep(.017,.11,k);
   if(k<.16){
     float stone=smoothstep(.04,.19,color0.r)*(1.-warm);
     vec3 tile=local*vec3(9.,9.,16.5);
     tile.xy+=mod(floor(tile.z),2.)*.49;
     float age=hash(floor(tile))-.5;
     float course=min(fract(tile.z),1.-fract(tile.z));
     float side=min(fract(tile.x),fract(tile.y));
     float seam=(1.-smoothstep(.009,.112,course))*.89+.56*(1.-smoothstep(.018,.09,side));
     float fleck=hash(floor(local*119.))-.5;
     c*=1.+stone*(.166*age-.116*seam+.122*fleck)*hero;
     float old=hash(floor(local*vec3(33.,33.,58.)+vec3(step(.55,fract(local.z*29.))*.5,0.,0.)));
     c*=1.+hero*(old-.5)*.107;
     c=mix(c,vec3(dot(c,vec3(.27,.61,.12)))*vec3(1.,.98,.93),.101);
     c=c*vec3(1.015,.983,.973)+vec3(-.007,.004,.019)*hero;
     c*=.84+.16*smoothstep(-.12,.7,local.z);
     c+=vec3(.039,.034,.024)*smoothstep(.15,1.16,local.z);
   }
   #ifdef SURVEY
    vec3 cross0=cross(dFdx(local),dFdy(local));
    vec3 n=cross0/max(length(cross0),1e-10);
    float nl=dot(n,normalize(vec3(-.66,-.36,.74)));
    float light=smoothstep(-.65,.82,nl);
    float glow=smoothstep(.912,.993,color0.r)*smoothstep(.39,.64,color0.g)*(1.-smoothstep(.37,.51,color0.b));
    vec3 shade=vec3(.66,.699,.738)+vec3(.496,.427,.339)*light;
    shade+=vec3(.105,.114,.134)*max(n.z,0.);
    vec3 sunlit=mix(c*shade*.73+color0*.27*shade,c,glow);
    vec3 night=c*vec3(.46,.584,.79)+.068*vec3(.24,.29,.39);
    c=mix(sunlit,night,dusk);
    c=mix(c,vec3(1.,.71,.326)*(1.+dusk*.47),glow*.83);
   #else
    c=mix(c,vec3(dot(c,vec3(.27,.61,.12)))*vec3(1.,1.01,1.058),.081+.06*hero);
    c=(c-vec3(.24))*.96+vec3(.242,.244,.242);
    c+=vec3(.34,.21,.029)*warm*dusk;
   #endif
   gl_FragColor=vec4(c,1.);
  }`
 })
}
export function markerPixels(p,scale,active=false) {
 const main=p.rank===1,embolden=active?1.13:1;
 let w=main?clamp(31+scale*.65,35,211):clamp(18+scale*.41,23,138);
 if(p.model==='capital'||p.model==='winter')w*=1.22;
 return w*embolden*smooth(main?5.6:21,main?13.85:43,scale);
}
// Terrain-following shadow directly under a carved city. It also covers slopes and beaches.
function cityShadow(u) {
 return new T.ShaderMaterial({
  uniforms:{elevation:u.elevation,lift:u.lift},
  vertexShader:`uniform sampler2D elevation;uniform float lift;varying vec2 v;
    void main(){
      v=uv;
      vec4 p=modelMatrix*vec4(position,1.);
      p.z=texture2D(elevation,(vec2(p.x,-p.y)+vec2(3.,64.))/vec2(160.,112.)).r*3.1875*lift+.011;
      gl_Position=projectionMatrix*viewMatrix*p;
    }`,
  fragmentShader:`varying vec2 v;
    void main(){
      vec2 a=v-vec2(.47,.551),b=v-vec2(.566,.446);
      b=mat2(.94,.33,-.33,.94)*b;
      float thick=1.-smoothstep(.112,.319,length(a));
      float soft=1.-smoothstep(.08,.45,length(b*vec2(.99,1.26)));
      gl_FragColor=vec4(.015,.038,.058,.42*thick+.285*soft);
    }`,
   transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
 })
}
function makeContact(){
 const n=128,arr=new Uint8Array(n*n*4);
 for(let i=0;i<n;i++)for(let j=0;j<n;j++){
  const x=(i+.5)/n-.5,y=(j+.5)/n-.5,o=4*(i+n*j);
  arr[o]=6;arr[o+1]=10;arr[o+2]=16;arr[o+3]=Math.round(225*Math.exp(-21*(x*x+y*y)))
 }
 const t=new T.DataTexture(arr,n,n,T.RGBAFormat);
 t.magFilter=T.LinearFilter;t.needsUpdate=true;
 return new T.MeshBasicMaterial({map:t,depthWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:-2})
}
const ships=[[-1.13,18.6,2.6,0xac4432],[28.4,25,-.54,0x4f7983],[28.26,1.51,.85,0xc44428],[37.3,-14.5,-.16,0xfdd179],[60.6,-10.3,1.79,0x8a2120],[19.3,-18.7,2.3,0xbe5c37],[51.3,16.6,-.6,0xdaa93d],[.05,-2.76,-.8,0x4a6c7b],
 [99.74,-15.1,1.03,0x198789],[115.8,-10.6,-.7,0xb44b2f],[126.1,-21.7,2.15,0xe6aa4b],[79.36,-15.4,-.39,0xb8743d],[91.44,32,.52,0x1e5489],[65.25,-13.9,2.13,0xab7b28]];
export class Landmarks {
 constructor(scene,terrain,places,wall,uniforms,redraw){
  this.redraw=redraw;
  this.scene=scene;this.terrain=terrain;this.entries=[];this.ships=[];
  const m=this.m=modelMaterial(uniforms),shadow=makeContact(),plane=new T.PlaneGeometry(1,1);
  this.survey=modelMaterial(uniforms,true);
  const carpet=new T.PlaneGeometry(1,1,32,32),occlusion=cityShadow(uniforms);
  for(const [i,p] of places.filter(p=>p.model).entries()){
   const building=new T.Mesh(buildTown(p,i+311),m);
   const foot=new T.Mesh(carpet,occlusion);
   scene.add(building,foot);
   this.entries.push({building,foot,p,carving:building.geometry})
  }
  shadeCarvings(this.entries).then(redraw).catch(()=>{});
  this.wall=new T.Mesh(buildWall(wall,terrain),m);
  scene.add(this.wall);
  for(let j=0;j<ships.length;j++){
   const [x,y,dir,accent]=ships[j];
   if(terrain.at(x,y)>.003)continue;
   const boat=new T.Mesh(shipGeometry(j+25,accent),m);
   const foot=new T.Mesh(plane,shadow);
   scene.add(boat,foot);this.ships.push({boat,foot,x,y,dir,j})
  }
  this.forest=plantTrees(scene,terrain,uniforms,redraw,this.entries)
 }
 update(view,options,secs){
  const {w,h}=view;
  const lift=view.elevation()/.94;
  const show=options.buildings&&lift>.1;
  this.wall.visible=lift>.1;
  this.wall.scale.z=lift;
  for(const ent of this.entries){
   const {building,foot,p}=ent;
   const [x,y]=p.xy,z=view.lifted(x,y);
   const [u,v,s,depth]=view.project(x,y,z);
   let width=markerPixels(p,s,options.active===p.id);
   if(options.flight&&p.id===options.active){
    const frame=Math.min(w*.47,h*.327,355);
    width=mix(width,frame,options.flight.weight)
   }
   building.visible=foot.visible=show&&depth>.1&&u>-100&&v>-60&&u<w+100&&v<h+200&&width>4;
   if(!building.visible)continue;
   if(visits[p.id]&&s>0){
    if(!ent.started&&width>48&&(!options.lowPower||options.active===p.id)){
     ent.started=true;
     reliefOf(p.id).then(g=>{ent.relief=g;this.redraw()}).catch(()=>{ent.started=false;ent.failures=(ent.failures||0)+1;if(ent.failures>1)ent.started=true})
    }
    const fine=ent.relief&&width>(building.geometry===ent.relief?48:55);
    building.geometry=fine?ent.relief:ent.carving;
    building.material=fine?this.survey:this.m
   }
   const amp=width/s*.45*lift;
   const rise=p.id==='the-eyrie'?.28:p.id==='braavos'?.056:0;
   building.position.set(x,y,z+.014+amp*rise);
   building.scale.setScalar(amp);
   foot.position.set(x+.192*amp,y-.168*amp,z+.018);
   foot.scale.set(4.91*amp,4.29*amp,1)
  }
  for(const {boat,foot,x,y,dir,j} of this.ships){
   const [u,v,k,d]=view.project(x,y);
   const amp=clamp(12/k+.38,.16,1.34)*smooth(7,15,k)*(1-smooth(110,194,k))*lift;
   boat.visible=foot.visible=show&&options.ships&&amp>.012&&d>0&&u>-80&&u<w+80&&v>-80&&v<h+80;
   if(!boat.visible)continue;
   const wave=options.motion?Math.sin(.17*secs+j)*.223:0;
   const cx=x+Math.cos(dir)*wave,cy=y+Math.sin(dir)*wave;
   boat.position.set(cx,cy,.016);boat.rotation.set(options.motion?.052*Math.sin(1.21*secs+j):0,0,dir);
   boat.scale.setScalar(amp);
   foot.position.set(cx+.04,cy-.03,.006);foot.scale.set(4.55*amp,1.82*amp,1);foot.rotation.z=dir
  }
  this.forest.visible=this.forest.userData.ready&&lift>.35&&view.ppu>26&&!options.lowPower;
  if(this.forest.visible){
   this.forest.userData.material.uniforms.grow.value=lift*smooth(26,59,view.ppu);
   this.forest.userData.material.uniforms.liftTree.value=lift
  }
 }
}
function plantTrees(scene,terrain,uniforms,redraw,entries) {
 const clearances=entries.map(({p})=>[p.xy[0],p.xy[1],p.rank===1?.207:.091]);
 const r=random(78);
 const coords=[],uv=[];
 for(let i=0;i<3;i++){
  const a=i*Math.PI/3;
  for(let [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   const q=(u-.5)*(1.-i*.018);
   coords.push(Math.cos(a)*q,Math.sin(a)*q,v*(1.01-i*.04));uv.push(u,v)
  }
 }
 const groves=new Map();
 for(let j=0;j<113000;j++){
  let x=r()*151+1,y=r()*88-45;
  if(j<45000){x=r()*23.5+4;y=r()*50-7}
  if(terrain.forest(x,y)<.27+r()*.45)continue;
  for(let i=0;i<3;i++){
   let tx=x+(r()-.5)*.34,ty=y+(r()-.5)*.34,z=terrain.at(tx,ty);
   if(z<.08||z>1.2||terrain.forest(tx,ty)<.24)continue;
   if(clearances.some(([cx,cy,area])=>(tx-cx)**2+(ty-cy)**2<area))continue;
   const area=Math.floor(tx/7)+Math.floor(ty/7)*48;
   if(!groves.has(area))groves.set(area,[]);
   groves.get(area).push(tx,ty,z*.94,.057+.095*r())
  }
 }
 const mat=new T.ShaderMaterial({
  uniforms:{grow:{value:.5},liftTree:{value:1},dusk:uniforms.dusk,silva:{value:null},seconds:uniforms.seconds},side:T.DoubleSide,alphaToCoverage:true,
  vertexShader:`attribute vec4 origin;
    varying vec2 at;
    varying vec4 leaf;
    uniform float grow,liftTree,seconds;
    void main(){
     float a=fract(origin.x*174.1003+origin.y*118.6);
     float pole=origin.y+.38*origin.x;
     bool broad=(origin.y<17.5&&origin.x>12.||origin.x>32.5)&&a>.36;
     vec2 slice=broad?vec2(.404,.693):a>.41?vec2(.161,.4):vec2(.017,.157);
     at=vec2(mix(slice.x,slice.y,uv.x),.019+.969*uv.y);
     float rot=987.*a+origin.x;
     mat2 turn=mat2(cos(rot),sin(rot),-sin(rot),cos(rot));
     vec3 local=vec3((turn*position.xy)*(broad?1.16:a>.41?.93:.69),position.z);
     local.x+=.019*uv.y*uv.y*sin(pole+seconds*.93);
     vec3 v=vec3(origin.xy,origin.z*liftTree)+(local-vec3(.0,.0,.16))*origin.w*grow;
     float rim=pow(1.-uv.x,1.51)*.29;
     leaf=vec4(.63+.48*uv.y+rim+.18*a,smoothstep(32.,39.,origin.y)*uv.y,broad?1.:a,uv.y);
     gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
    }`,
  fragmentShader:`uniform sampler2D silva;
   uniform float dusk;
   varying vec2 at;
   varying vec4 leaf;
   void main(){
    vec4 v=texture2D(silva,at);
    if(v.a<.18)discard;
    float light=dot(v.rgb,vec3(.18,.72,.1));
    vec3 col=mix(vec3(.066,.146,.137),v.rgb*vec3(.93,.96,.94),.89);
    col+=vec3(.028,.053,.052);
    col=mix(col,vec3(light*.67,light*.86,light*.88),.157);
    col=mix(col,vec3(.73,.83,.84),leaf.y*clamp(1.35*light+.35,0.,.87));
    col=col*leaf.x*(1.-.56*dusk);
    gl_FragColor=vec4(col,smoothstep(.18,.52,v.a));
   }`
 });
 const group=new T.Group();group.userData.material=mat;
 group.userData.ready=false;
 imageFile('lens/grove.webp').then(img=>{
  const tex=new T.Texture(img);tex.anisotropy=4;tex.needsUpdate=true;
  mat.uniforms.silva.value=tex;group.userData.ready=true;redraw()
 }).catch(()=>{});
 for(const [key,positions] of groves){
  const geo=new T.InstancedBufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setAttribute('origin',new T.InstancedBufferAttribute(new Float32Array(positions),4));
  geo.instanceCount=positions.length/4;
  const x=7*(Math.floor(positions[0]/7)+.5),y=7*(Math.floor(positions[1]/7)+.5);
  geo.boundingSphere=new T.Sphere(new T.Vector3(x,y,.6),5.32);
  group.add(new T.Mesh(geo,mat))
 }
 scene.add(group);return group;
}
