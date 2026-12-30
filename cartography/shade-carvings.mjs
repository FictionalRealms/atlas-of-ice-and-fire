// Bake small-scale light maps for the individually modelled town markers.
// Each vertex uses two 4-bit coefficients, one for sky and one for sun.
import {writeFileSync} from 'node:fs';
import {deflateSync} from 'node:zlib';
import {illumination} from './illumination.mjs';
import {places} from '../src/geography.js';
globalThis.matchMedia=()=>({matches:false});
const {buildTown}=await import('../src/models.js');
const towns=places.filter(p=>p.model);
const all=[];
for(const [i,p] of towns.entries()){
 const geometry=buildTown(p,i+311);
 const {count,array:xyz}=geometry.attributes.position;
 const index=Uint32Array.from({length:count},(_,i)=>i);
 const {ao,keySun}=illumination(xyz,index,.692);
 const values=new Uint8Array(count);
 for(let j=0;j<count;j++){
  if(!Number.isFinite(ao[j]+keySun[j]))throw Error('Invalid sky sample at '+p.id);
  values[j]=(Math.round(15*ao[j])<<4)|Math.round(15*keySun[j])
 }
 all.push(values)
}
const samples=Buffer.concat(all);
const packed=deflateSync(samples,{level:9});
writeFileSync(new URL('../dist/geo/light.bin',import.meta.url),packed);
console.log(towns.length+' carvings, '+samples.length+' light probes, '+packed.length+' compressed bytes.');
