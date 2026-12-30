import assert from 'node:assert/strict';
import {readFileSync, statSync, readdirSync} from 'node:fs';
import {places,wall,journeys} from './src/geography.js';
import {tiles} from './src/tiles.js';
import {houses,favorites} from './src/lore.js';

const all=new Set(places.map(p=>p.id)),names=new Set(places.map(p=>p.name));
assert.equal(places.length,all.size);
assert.equal(places.length,names.size);
const data=file=>readFileSync(file,'utf8');
const need=file=>{assert.ok(statSync('dist/'+file).size>0,file);};
const bounds=pt=>assert.ok(pt.length===2&&pt[0]>=-5&&pt[0]<=157&&pt[1]>=-48&&pt[1]<=64,JSON.stringify(pt));
assert.ok(statSync('dist/.nojekyll').isFile(), 'GitHub Pages should serve the static files directly');
for(const file of ['index.html','atlas.js','app.css','art/dragon.webp','art/houses.webp','three-license.txt','map-license.txt'])need(file);
for(const m of data('dist/index.html').matchAll(/(?:src|href)="([^"]+)"/g))need(m[1]);
for(const m of data('dist/app.css').matchAll(/url\((fonts\/[^)]+)\)/g))need(m[1]);
for(const file of ['relief.png','surface.webp','wood.png','realms.png','roads.png','eastroads.png','noise.png'])need('geo/'+file);
for(const [i,j] of tiles)need('geo/detail/'+i+j+'.webp');
for(const p of places){
 bounds(p.xy);assert.ok(p.desc.length>40&&p.region&&p.wiki&&p.type,p.name);
 if(p.art!=null)need('art/'+(p.art<4?1:2+Math.floor((p.art-4)/9))+'.webp');
 assert.ok(/^[a-z0-9-]+$/.test(p.id),p.id)
}
for(const p of wall)bounds(p);
for(const name of favorites)assert.ok(places.some(p=>p.name===name&&p.art!=null),name);
for(const h of houses)for(const n of [h.region,h.seat,...h.spots])if(n!=='Ancestral seat')assert.ok(names.has(n),n);
const chapters=[0,72,69,81,45,72];
for(const j of journeys){
 let last=0;
 for(const s of j.stops){
  if(s.id)assert.ok(all.has(s.id),s.id);else bounds(s.xy);
  assert.ok(s.note&&s.book>=1&&s.book<=5);
  assert.ok(s.chapter>=0&&s.chapter<=chapters[s.book]);
  const seq=s.book*100+s.chapter;
  assert.ok(seq>=last,j.name);last=seq;
  for(const p of s.via||[])bounds(p);
 }
 for(let b=1;b<=5;b++)for(let c=0;c<=chapters[b];c++){
  const prefix=j.stops.filter(s=>s.book<b||(s.book===b&&s.chapter<=c));
  assert.deepEqual(prefix,j.stops.slice(0,prefix.length))
 }
}
globalThis.matchMedia=()=>({matches:false});
const {View,distance}=await import('./src/view.js');
for(const [w,h] of [[320,568],[390,844],[768,1024],[1280,720],[1440,900],[2560,1440]]){
 const v=new View(w,h,{at:()=>0});
 for(const angle of [0,13,-64,177])for(const tilt of [0,23,39,65]){
  v.set({...v.s,bearing:angle,tilt});
  for(const [x,y] of [[0,0],[w/2,h/2],[w,h],[w*.29,h*.65]]){
   const a=v.ground(x,y,0),b=v.project(...a,0);
   assert.ok(distance(b,[x,y])<.001,'projection round trip')
  }
 }
}
console.log(places.length+' places, '+places.filter(p=>p.model).length+' miniatures, '+houses.length+' houses, '+tiles.length+' terrain tiles, '+journeys.length+' journeys, '+journeys.flatMap(j=>j.stops).length+' stops. All asset, reference, chapter and camera checks passed.');

import {sequence,cuts,colourNotes,filmsFor,locationFor} from './src/realms/catalogue.js';
import {visits,workshops} from './src/realms/index.js';
import {inflateSync} from 'node:zlib';
const same=(a,b)=>assert.deepEqual([...a].sort(),[...b].sort());
same(sequence,Object.keys(visits));
same(sequence,Object.keys(workshops));
same(sequence,Object.keys(colourNotes));
same(sequence,Object.keys(cuts));
for(const f of ['visits.css','geo/ground.webp','lens/grove.webp','lens/leaves.webp','lens/horizon.webp','lens/glacier.webp','lens/stone.webp'])need(f);
for(const [i,j] of tiles)need('geo/ridges/'+i+j+'.webp');
const links=new Set();let stations=0,sites=0;
for(const {id} of places){
 const visit=locationFor(id);
 if(visit){
  assert.ok(visits[visit[0]].stops[visit[1]],id);sites++;
 }
 for(const [name,channel,code,duration,likes] of filmsFor(id)){
  assert.ok(name&&channel&&/^[\w-]{11}$/.test(code)&&/^\d+:\d\d$/.test(duration)&&likes,code);
  links.add(code)
 }
}
for(const id of sequence){
 assert.ok(all.has(id));same(cuts[id],[0,1,2,3]);
 const place=visits[id];
 assert.equal(place.stops.length,4);
 const b=workshops[id]();
 for(const batch of [b,b.canopy]){
  for(let i=0;i<batch.t;i++)if(batch.i[i]>=batch.n)throw Error('Invalid face '+id);
  for(let i=0;i<batch.n*3;i++){
   if(!Number.isFinite(batch.v[i])||!Number.isFinite(batch.u[i]))throw Error('Non-finite vertex in '+id+' at '+i)
  }
 }
 for(const [j,[title,story,p]] of place.stops.entries()){
  assert.ok(title&&story&&p.length===7&&p.every(Number.isFinite)&&p[5]>.2&&p[6]>8&&p[6]<100,id+' '+j);
  need('film/stills/'+id+'-'+j+'.webp');stations++
 }
 for(const ext of ['webp','m4a','mp4'])need('film/'+id+'.'+ext);
 need('scenes/'+id+'.webp');
 assert.ok(inflateSync(readFileSync('dist/geo/keeps/'+id+'.bin')).length>2000);
 for(const ext of ['m4a','mp4']){
  const m=readFileSync('dist/film/'+id+'.'+ext);
  assert.ok(m.readUInt32BE(0)>0&&m.toString('ascii',4,8)==='ftyp');
  assert.ok(m.indexOf('moov')>0&&m.indexOf('moov')<m.indexOf('mdat'),id+' fast start');
  assert.ok(m.includes('mp4a'),id+' audio');
  if(ext==='mp4')assert.ok(m.includes('avc1')&&m.length>1e6,id+' picture')
 }
}
console.log(sequence.length+' 3D scenes, '+stations+' viewpoints, '+sites+' map entries, '+links.size+' distinct further viewing links. Geometry and media checks passed.');
const {buildTown}=await import('./src/models.js');
const probes=inflateSync(readFileSync('dist/geo/light.bin'));
const expected=places.filter(p=>p.model).reduce((n,p,i)=>n+buildTown(p,311+i).attributes.position.count,0);
assert.equal(probes.length,expected);
console.log(expected+' miniature lighting samples verified.');
const {cuesFor}=await import('./src/realms/captions.js');
for(const id of sequence){
 const cues=cuesFor(id);
 assert.equal(cues.length,4);
 for(const [i,cue] of cues.entries()){
  assert.ok(!cue.text.includes('undefined')&&cue.text.includes('[')&&cue.start>=i*5&&cue.end<=(i+1)*5);
 }
}
const {frameAt}=await import('./cartography/camera-paths.mjs');
for(const id of sequence)for(let i=0;i<480;i++){
 const {pose,clock,dusk,shot}=frameAt(id,i/24);
 assert.equal(shot,Math.floor(i/120));
 assert.ok(pose.length===7&&[...pose,clock,dusk].every(Number.isFinite));
}
console.log('Verified 4,320 camera samples and 36 sets of closed captions.');
