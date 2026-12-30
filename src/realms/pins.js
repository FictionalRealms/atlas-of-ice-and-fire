import {Vector3} from 'three';
import {visits} from './index.js';
import {clamp} from './mesh.js';

// Surveyed features in the local east / north / height coordinate system.
export const marks={
 winterfell:[[0,-111,30],[-24,18,74],[49,19,28],[-40,-142,14]],
 'castle-black':[[-131,39,168],[0,-37,5],[10,29,126],[66,329,68]],
 'kings-landing':[[-132,-132,2],[123,6,119],[-215,102,112],[-16,266,109]],
 'the-eyrie':[[-1,0,270],[68,18,341],[-3,-15,296],[-122,30,307]],
 pyke:[[-40,-22,12],[-64,9,93],[77,-3,58],[107,-2,95]],
 dragonstone:[[-62,355,286],[-11,16,119],[18,-41,76],[53,22,88]],
 oldtown:[[0,-118,21],[0,-93,235],[15,169,44],[-61,25,3]],
 braavos:[[0,1,51],[0,-12,107],[56,186,16],[7,366,16]],
 asshai:[[-63,-113,11],[1,44,1],[-112,-46,70],[20,384,124]]
};
const v=new Vector3();

export function pointLabels(container){
 let id='',pressed=false,labels=[],last='',measure='',count=0;
 function fill(place){
  id=place;last=measure='';
  container.replaceChildren();
  labels=marks[id].map((position,i)=>{
   const label=visits[id].stops[i][0];
   const btn=document.createElement('button');
   btn.type='button';btn.className='vista-locus';btn.dataset.trip='stop.'+i;
   btn.textContent=label;btn.setAttribute('aria-label','Go to '+label);
   container.append(btn);
   return {btn,position,i,w:0}
  })
 }
 function set(on){
  pressed=on;last='';count=0;container.hidden=!on;
  return on
 }
 function draw(camera,place,idx,survey){
  if(!pressed)return 0;
  if(place!==id)fill(place);
  const w=innerWidth,h=innerHeight,small=w<704;
  const key=[w,h,...camera.position.toArray(),...camera.quaternion.toArray(),camera.fov,idx].join(',');
  if(last===key)return count;
  last=key;
  // Read all four label widths together, outside the orbit animation.
  const sizeKey=w+':'+document.fonts.status;
  if(measure!==sizeKey){
   for(const row of labels)row.btn.hidden=false;
   for(const row of labels)row.w=row.btn.offsetWidth;
   measure=sizeKey
  }
  const used=[];
  const top=small&&h>500?132:h<515?66:86;
  const bottom=small&&h>500?194:h<515?72:131;
  const right=small?61:90;
  const eye=camera.position;
  for(const {btn,position,i,w:width} of labels){
   v.set(...position).project(camera);
   const x=(1+v.x)*.5*w,y=(1-v.y)*.5*h;
   let hide=i===idx||v.z>=1||v.z<=-1||x<15||y<top+16||x>w-right+19||y>h-bottom+35;
   if(!hide&&survey){
    // Do not label distant points through a wall, mountain or nearer tower.
    for(let j=1;j<19&&!hide;j++){
     const t=j/20;
     const a=eye.x+t*(position[0]-eye.x),b=eye.y+t*(position[1]-eye.y);
     if(survey(a,b,1)>eye.z+t*(position[2]-eye.z)+13)hide=true
    }
   }
   if(hide){if(!btn.hidden)btn.hidden=true;continue}
   const cx=clamp(x,width/2+9,w-right-width/2);
   let found=false;
   for(let shift of [27,61,96]){
    let cy=y-shift;
    if(cy<top||cy>h-bottom)continue;
    if(used.some(r=>Math.abs(r.x-cx)<(r.w+width)*.5+9&&Math.abs(r.y-cy)<39))continue;
    btn.style.transform='translate3d('+Math.round(cx-width/2)+'px,'+Math.round(cy-29)+'px,0)';
    btn.style.setProperty('--stem',shift+'px');
    btn.style.setProperty('--dot',clamp(x-cx+width/2,12,width-12)+'px');
    used.push({x:cx,y:cy,w:width});found=true;break
   }
   if(btn.hidden===found)btn.hidden=!found
  }
  count=used.length;
  return count
 }
 return {draw,set,enabled:()=>pressed,reset:()=>{last='';set(false)}}
}
