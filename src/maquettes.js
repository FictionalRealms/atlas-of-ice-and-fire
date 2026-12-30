import * as T from 'three';
import {unzlibSync} from 'three/addons/libs/fflate.module.js';
import {asset} from './realms/catalogue.js';

// The small reliefs ship independently of the map. Unpack only at close range.
export async function reliefOf(id){
 const res=await fetch(asset('geo/keeps/'+id+'.bin'));
 if(!res.ok)throw new Error('Missing relief for '+id);
 const u=unzlibSync(new Uint8Array(await res.arrayBuffer()));
 let p=0;
 function read(){
  let a=0,k=0,c;
  do{if(p>=u.length||k>28)throw new Error('Bad map mesh');c=u[p++];a|=(c&127)<<k;k+=7}while(c&128);
  return (a>>>1)^-(a&1)
 }
 const n=read(),f=read();
 if(n<3||n>250000||f<3||f>1400000||f%3)throw new Error('Invalid mesh length');
 const v=new Float32Array(n*3),c=new Uint8Array(n*3),idx=n>65535?new Uint32Array(f):new Uint16Array(f);
 for(let j=0;j<6;j++){
  const pos=j<3,out=pos?v:c;
  let q=0;
  for(let i=j%3;i<n*3;i+=3){q+=read();out[i]=pos?q/741:q}
 }
 let a=0;
 for(let i=0;i<f;i++)idx[i]=(a+=read());
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(v,3));
 g.setAttribute('color',new T.BufferAttribute(c,3,true));
 g.setIndex(new T.BufferAttribute(idx,1));
 g.computeBoundingSphere();
 return g
}

// Each architectural vertex carries a packed view of the sky and key light.
// This is inexpensive on phones and keeps recesses shaded when the map turns.
export async function shadeCarvings(entries){
 const response=await fetch(asset('geo/light.bin'));
 if(!response.ok)return;
 const light=unzlibSync(new Uint8Array(await response.arrayBuffer()));
 if(entries.reduce((n,item)=>n+item.carving.attributes.color.count,0)!==light.length)return;
 let pos=0;
 const soft=v=>v<.72?v:.72+.28*(1-Math.exp(-3.48*(v-.72)));
 for(const {carving} of entries){
  const attribute=carving.attributes.color;
  const c=attribute.array;
  for(let i=0;i<c.length;pos++,i+=3){
   const sky=(light[pos]>>4)/15,sun=(light[pos]&15)/15;
   if(c[i]>.92&&c[i+1]>.52&&c[i+2]<.46)continue;
   const amount=.496+.377*sky+.31*sun;
   const overcast=(1.-sun)*(.56+.44*sky);
   const brightness=c[i]*.248+c[i+1]*.621+c[i+2]*.131;
   const accent=carving.attributes.position.array[i+2]<.01?.13:.066;
   c[i]=soft((c[i]*(1.-accent)+brightness*accent)*amount*(1.04-.101*overcast)+.004);
   c[i+1]=soft((c[i+1]*(1.-accent)+brightness*accent)*amount*(.984+.021*overcast)+.01);
   c[i+2]=soft((c[i+2]*(1.-accent)+brightness*accent)*amount*(.91+.24*overcast)+.034*overcast);
  }
  attribute.needsUpdate=true
 }
}
