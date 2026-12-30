// Map-scale reductions of the nine site surveys. Bake sky occlusion + key light from
// seventeen orthographic depth passes. Quantize, share vertices and pack by channel.
import {illumination} from './illumination.mjs';
import fs from 'node:fs';
import {deflateSync} from 'node:zlib';
import {workshops} from '../src/realms/index.js';
import {M,TAU,C,S,random,clamp,tint} from '../src/realms/mesh.js';
const settings={
 winterfell:     [0,0,1,136,1.73,146,1.045],
 'kings-landing':[122,7,46,65,1.13,74,.986],
 pyke:           [-3,10,1,116,1.45,136,1.18],
 'castle-black': [0,-9,1,96,1.39,99,1.17],
 oldtown:        [0,-93,0,80,.74,83,.963],
 'the-eyrie':    [8,0,255,71,1.065,80,.98],
 dragonstone:    [1,8,27,106,1.26,123,1.54],
 braavos:        [0,0,0,63,1.08,67,1.424],
 asshai:         [0,21,2,218,1.72,244,1.53]
};
const root=new URL('../dist/geo/keeps/',import.meta.url);fs.mkdirSync(root,{recursive:true});
for(const [id,[ox,oy,oz,w,rise,radius,exposure]] of Object.entries(settings)){
 if(process.argv.length>2&&!process.argv.includes(id))continue;
 const b=workshops[id](),r=random(19);
 if(id==='braavos'){
  b.reliefEnd=null;
  for(let side of [-1,1])b.drum(31*side,-2,-13.43,18,11,26.6,0x515456,M.rock,15)
 }
 if(id==='winterfell'){
  for(let i=0;i<19;i++){
   const a=i*2.399,x=49+Math.cos(a)*Math.sqrt(i)*3.21,y=21+Math.sin(a)*Math.sqrt(i)*2.88;
   b.ellipsoid(x,y,33-i*.48+2*r(),9+r()*3,8,9,tint(0xae2025,.76+.49*r()),M.plain,12,6,.202)
  }
  b.drum(0,0,-18,128,117,19.58,0xb3afa4,M.rock,48);
 }
 if(id==='castle-black')b.drum(0,-10,-18,93,83,19,0xb0b6b4,M.rock,25);
 if(id==='oldtown')b.ellipsoid(0,-93,239,5.6,6.66,12,0xffb141,M.light,16,6,.40);
 const xyz=[],color=[],mat=[],faces=[],linked=new Int32Array(b.n).fill(-1);
 const min=-.23;
 function key(v){
  if(linked[v]!==-1)return linked[v];
  const k=v*3,x=(b.v[k]-ox)/w,y=(b.v[k+1]-oy)/w,z=(b.v[k+2]-oz)/w*rise;
  const n=mat.length;
  xyz.push(x,y,Math.max(min,z));color.push(b.c[k],b.c[k+1],b.c[k+2]);mat.push(b.u[k+2]);
  return linked[v]=n
 }
 function fit(a,c,d){
  const kind=b.u[a+2];
  if(kind>22||kind===M.ice||kind===M.falls||kind===M.land||kind===M.snow||kind===M.sail)return false;
  const x=(b.v[a]+b.v[c]+b.v[d])/3-ox,y=(b.v[a+1]+b.v[c+1]+b.v[d+1])/3-oy,z=(b.v[a+2]+b.v[c+2]+b.v[d+2])/3-oz;
  if(x*x+y*y>radius*radius||z*rise/w<-.27||z*rise/w>2.23)return false;
  if(id==='castle-black'&&(y>43||z>78))return false;
  if(id==='winterfell'&&Math.abs(y)>125||id==='pyke'&&x<-111&&y>36)return false;
  if(id==='kings-landing'&&z<9&&kind!==M.rock)return false;
  if(id==='the-eyrie'&&(x< -73||y< -68))return false;
  if(id==='asshai'&&kind===M.rock)return false;
  for(const i of [a,c,d]){
   if(Math.abs(b.v[i]-ox)>radius*1.093||Math.abs(b.v[i+1]-oy)>radius*1.093||b.v[i+2]-oz>2.23*w/rise)return false
  }
  const A=b.v[c]-b.v[a],B=b.v[c+1]-b.v[a+1],D=b.v[c+2]-b.v[a+2],E=b.v[d]-b.v[a],G=b.v[d+1]-b.v[a+1],H=b.v[d+2]-b.v[a+2];
  const area=(B*H-D*G)**2+(D*E-A*H)**2+(A*G-B*E)**2;
  return area>(w*(kind===M.rock?.005:kind===M.light||kind===M.lantern?.0018:.0038))**4
 }
 for(let i=b.reliefStart||0;i<(b.reliefEnd||b.t);i+=3){
  const [a,c,d]=[b.i[i],b.i[i+1],b.i[i+2]];
  if(fit(a*3,c*3,d*3))faces.push(key(a),key(c),key(d))
 }
 const {ao,keySun}=illumination(xyz,faces);
 const points=[],dict=new Map(),index=[];
 const turn=id==='braavos'?-.18:id==='winterfell'?-.25:id==='pyke'?.19:id==='kings-landing'?-.19:.11;
 function pack(i){
  let x=xyz[i*3],y=xyz[3*i+1],z=xyz[3*i+2],k=mat[i];
  let s=ao[i],sun=keySun[i];
  let a=exposure*(.558+.455*s+.309*sun)*(.90+.15*clamp(z*1.71));
  if(k===M.rock)a*=.98;
  let c=[0,1,2].map(j=>Math.round(clamp(color[i*3+j]*a*(j===0?.984+sun*.053:j===1?1.:1.086-.121*sun)+[4,6,11][j],0,255)));
  c=c.map(v=>Math.round(v<=170?v:170+62*(1-Math.exp(-(v-170)/68))));
  if([M.flame,M.light,M.lantern].includes(k)||(k===M.window&&color[i*3]>189))c=[255,191,87];
  const item=[Math.round(741*(x*C(turn)-y*S(turn))),Math.round(741*(y*C(turn)+x*S(turn))),Math.round(741*z),...c];
  const key=item.join('.');let out=dict.get(key);
  if(out===undefined){out=points.length;dict.set(key,out);points.push(item)}
  return out;
 }
 const outIdx=mat.map((_,i)=>pack(i));
 for(let j=0;j<faces.length;j+=3){
  const a=outIdx[faces[j]],b=outIdx[faces[j+1]],c=outIdx[faces[j+2]];
  if(a!==b&&a!==c&&b!==c)index.push(a,b,c)
 }
 const out=[];
 function put(a){let v=a<<1^a>>31;while(v>127){out.push(128|(v&127));v>>>=7}out.push(v)}
 put(points.length);put(index.length);
 for(let j=0;j<6;j++){let old=0;for(const p of points){put(p[j]-old);old=p[j]}}
 let old=0;for(const i of index){put(i-old);old=i}
 const data=deflateSync(Buffer.from(out),{level:9});
 fs.writeFileSync(new URL(id+'.bin',root),data);
 console.log(id,points.length,'vertices',index.length/3,'faces',Math.round(data.length/1024)+'KiB')
}
