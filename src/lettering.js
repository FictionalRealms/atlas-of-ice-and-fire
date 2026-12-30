import {clamp,mix,smooth,distance} from './view.js';
import {markerPixels} from './models.js';
const PI=Math.PI;
const print=s=>s.replaceAll("'","’");
const seas=new Set(['Sea','Bay','Gulf','Strait','Lake','River']);
const majorSeas=['The Jade Sea','The Sunset Sea','The Summer Sea','The Shivering Sea','The Narrow Sea'];
const shields=['Stark','Lannister','Targaryen','Baratheon','Greyjoy','Tully','Arryn','Tyrell','Martell'];
const positions={
 'The Wall':[18.42,38.55,5.8,0],
 'The North':[15,24.41,11.2,-.048],
 'Beyond the Wall':[13.52,42.75,14,.12],
 'The Riverlands':[14.41,11.94,7,-.15],
 'The Vale':[22,14.72,5,.12],
 'The Westerlands':[10.07,7.57,6.85,-.34],
 'The Iron Islands':[7.78,13.21,6.95,-.035],
 'The Crownlands':[20.23,6.22,6.11,-.15],
 'The Stormlands':[20.1,-2.25,6.6,.13],
 'The Reach':[11.35,.64,7.65,-.18],
 'Dorne':[17.88,-8.4,7.26,.04],
 'The Narrow Sea':[27.14,10.7,9.4,-1.316],
 'The Shivering Sea':[38.3,26.2,19.8,-.034],
 'The Sunset Sea':[-4.56,8.37,14.3,-.23],
 'The Summer Sea':[27.8,-18.25,19.65,.12],
 'The Free Cities':[39.49,1.17,12.1,.04],
 'The Dothraki Sea':[67.74,9.51,19,.05],
 'The Red Waste':[80.95,-1.11,13.91,.18],
 'The Summer Isles':[12.29,-22.99,11,.08],
 'The Stepstones':[27.86,-7.11,5.53,.58],
 'Sothoryos':[62.58,-31.59,16,.06],
 'The Smoking Sea':[54.42,-10.5,6.76,-.12],
 "Slaver's Bay":[62.32,.59,6.32,-1.16],
 'The Bite':[18.15,18.62,4.7,-.08],
 'Westeros':[15.85,20.45,18,-.01],
 'Essos':[79.19,6.81,28,0],
 'The Jade Sea':[107.98,-13.15,18,-.06],
 'The Shadow Lands':[136.53,-13.96,13,-.29],
 'Sarnor':[62.58,14.58,7.6,.32],
 'Yi Ti':[113.71,2.24,11.9,-.03],
 'Plains of the Jogos Nhai':[110.81,14.22,17,.025],
 'The Thousand Islands':[120.14,32.17,20,-.27],
 'The Grey Waste':[140.18,10.62,14,.03],
 'The Bone Mountains':[90.59,11.34,17.43,-1.45],
 'Ulthos':[139.39,-34.53,17,.21]
};
const weights=["Winterfell","King's Landing","The Wall","Castle Black","Dragonstone","The Eyrie","Riverrun","Casterly Rock","Highgarden","Storm's End","Sunspear","Pyke","Oldtown","Braavos","Pentos","Meereen","Volantis","Valyria","Qarth","Vaes Dothrak","Asshai","Yin","The North","Dorne","The Narrow Sea","The Shivering Sea","The Sunset Sea","The Reach","The Vale","The Twins","Harrenhal","White Harbor","The Dreadfort","Moat Cailin"];
const rank=p=>weights.includes(p.name)?weights.indexOf(p.name):p.area===3?45:p.area===1?49:p.rank*26;
const reserveOrder=(a,b)=>rank(a)-rank(b)||a.name.localeCompare(b.name);
const intersects=(r,q,gap)=>r[0]<q[2]+gap&&r[2]>q[0]-gap&&r[1]<q[3]+gap&&r[3]>q[1]-gap;
const rect=(x,y,w,h)=>[x-w*.5,y-h*.5,x+w*.5,y+h*.5];
export function dot(c,x,y,r,col){
 c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()
}
export function path(c,ps,thick,color,dash=[]){
 if(!ps.length)return;
 c.lineWidth=thick;c.strokeStyle=color;c.setLineDash(dash);c.beginPath();
 for(let i=0;i<ps.length;i++)i?c.lineTo(...ps[i]):c.moveTo(...ps[i]);
 c.stroke();c.setLineDash([])
}
function font(c,size,kind='major',tracking=0){
 let face=kind==='region'?'600 '+size+'px Cinzel':kind==='sea'?'italic 500 '+size+'px Garamond':kind==='ui'?'600 '+size+'px AtlasSans':(kind==='major'?'600 ':'500 ')+size+'px Garamond';
 c.font=face+', serif';c.letterSpacing=tracking+'px';c.textAlign='center';c.textBaseline='middle'
}
function caption(c,str,x,y,col='#fff1d4',width=3,outline='rgba(12,20,23,.88)',blur=4){
 c.lineJoin='round';c.strokeStyle=outline;c.lineWidth=width;c.fillStyle=col;
 c.shadowColor='#070f15';c.shadowBlur=blur;c.shadowOffsetY=1;
 if(width>0)c.strokeText(str,x,y);c.shadowBlur=0;c.shadowOffsetY=0;c.fillText(str,x,y)
}
function diamond(c,x,y,r,col,stroke='#302618',width=1){
 c.beginPath();c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath();
 c.fillStyle=col;c.fill();if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function locator(c,x,y,r,tilt,now,animate){
 c.save();c.translate(x,y);c.scale(1,Math.max(.4,Math.cos(tilt*Math.PI/180)));
 const off=animate?Math.sin(now/700):0;
 c.strokeStyle='#ffe29b';c.lineWidth=1.4;c.shadowBlur=5;c.shadowColor='#c88829';
 c.beginPath();c.arc(0,0,r,0,2*PI);c.stroke();c.globalAlpha=.54+off*.23;
 c.beginPath();c.arc(0,0,r+4+off*2,0,2*PI);c.stroke();c.globalAlpha=1;
 for(let i=0;i<4;i++){c.rotate(PI/2);diamond(c,r,0,3.56,'#ffdc91','#624320',.8)}
 c.restore()
}
function plaque(c,text,x,y){
 c.save();font(c,14,'ui',.2);const w=c.measureText(text).width+23;
 c.beginPath();c.roundRect(x-w/2,y-14,w,28,6);c.fillStyle='rgba(8,23,33,.96)';c.fill();
 c.strokeStyle='#cfa96d';c.lineWidth=1;c.stroke();c.fillStyle='#ffebc0';c.fillText(text,x,y+1);c.restore();
 return rect(x,y,w,29)
}
function tinyKeep(c,x,y,active,major){
 c.save();c.translate(x,y);const r=major?10:6;
 c.shadowColor='rgba(1,7,11,.84)';c.shadowBlur=4;
 dot(c,0,0,r+2,'#151e24');dot(c,0,0,r+1,active?'#fff4b7':'#cfad71');dot(c,0,0,r,'#222b2b');
 c.fillStyle=active?'#fff5da':'#f4d99e';c.shadowBlur=0;
 if(major){
  c.fillRect(-5,-4,10,9);c.fillRect(-6,-6,3,3);c.fillRect(-1.5,-6,3,3);c.fillRect(3,-6,3,3);
  c.fillStyle='#243036';c.fillRect(-1.5,1,3,5)
 }else diamond(c,0,0,4,'#ffdf9c',null);
 c.restore();
}
function letterArc(c,str,tracking,k){
 const letters=[...str];c.letterSpacing='0px';
 const lengths=letters.map(ch=>c.measureText(ch).width+tracking);
 const total=lengths.reduce((sum,b)=>sum+b,0);
 let x=-total*.5;
 letters.forEach((ch,i)=>{
  const v=x+lengths[i]*.5,y=k*v*v/total;
  c.save();c.translate(v,y);c.rotate(Math.atan(2*k*v/total));
  caption(c,ch,0,0,'#c4dde0',1,'rgba(3,27,40,.35)',2);c.restore();x+=lengths[i]
 })
}
function arrangeSeals(pts,current,w,h,mask){
 const result=pts.map(()=>null);
 const taken=[];
 const indexes=pts.map((p,i)=>i).sort((a,b)=>Number(b===current)-Number(a===current)||Number(b===pts.length-1)-Number(a===pts.length-1)||a-b);
 for(const i of indexes){
   const [x,y]=pts[i];
   if(x<0||x>w||y<0||y>h)continue;
   const rad=i===current?16:11.5;
   const fits=p=>p[0]>=rad+1&&p[0]<=w-rad-1&&p[1]>rad&&p[1]<h-rad&&!mask.some(r=>intersects(rect(...p,rad*2,rad*2),r,1))&&!taken.some(t=>distance(t,p)<rad+t[2]);
   let pos=[x,y];
   if(!fits(pos)){
    pos=null;
    for(let radius of [10,17,24,29,37,46]){
      for(let j=0;j<12;j++){
        let a=(i*.36+j/6)*PI;
        const q=[x+Math.sin(a)*radius,y+Math.cos(a)*radius];
        if(fits(q)){pos=q;break}
      }
      if(pos)break
    }
   }
   if(pos){result[i]=pos;taken.push([...pos,rad])}
 }
 return result;
}
export class Lettering {
 constructor(canvas,places,wall) {
  this.canvas=canvas;this.ctx=canvas.getContext('2d');this.places=[...places].sort(reserveOrder);this.hits=[];this.wall=wall;
  this.coats=new Image();this.coats.src='art/houses.webp';
 }
 resize(w,h,dpr){
  this.dpr=Math.min(3,Math.max(1.5,dpr),Math.sqrt(11500000/(w*h)));
  this.canvas.width=w*this.dpr;this.canvas.height=h*this.dpr;
 }
 hit(x,y) {
  const tolerance=matchMedia('(pointer:coarse)').matches?8:3;
  for(let k=this.hits.length-1;k>=0;k--){
   const {box,value}=this.hits[k];if(x>=box[0]-tolerance&&y>=box[1]-tolerance&&x<=box[2]+tolerance&&y<=box[3]+tolerance)return value;
  }
 }
 draw(view,opt,now){
  const c=this.ctx,{w,h,ppu}=view,phone=w<=720&&!(w>=540&&h<=510);
  c.setTransform(this.dpr,0,0,this.dpr,0,0);c.clearRect(0,0,w,h);c.lineCap='round';c.lineJoin='round';
  if(opt.flight){this.hits=[];return}
  // Reserve the UI and the viewport edges before assigning any ink to the chart.
  const reserved=[];
  for(const id of ['find','top','zoom','view','compass','distance','pane','dock','inset','visit-world','enter-here']){
    const e=document.getElementById(id);
    if(e.hidden)continue;
    const b=e.getBoundingClientRect();
    if(b.width&&b.height)reserved.push([b.left-4,b.top-4,b.right+4,b.bottom+4]);
  }
  const mast=document.querySelector('.masthead').getBoundingClientRect();
  if(mast.width&&mast.height)reserved.push([0,0,mast.right+6,mast.bottom+8]);
  const boxes=reserved.slice(),hits=this.hits=[];
  const allowed=(box,pad=2)=>box[0]>3&&box[1]>6&&box[2]<w-3&&box[3]<h-6&&!reserved.some(q=>intersects(q,box,pad));
  const route=opt.journey;
  if(route){
    const raw=route.points.map(p=>view.project(p[0],p[1],view.lifted(...p)));
    route.seals=arrangeSeals(raw,route.index,w,h,reserved);
    for(const [i,seal] of route.seals.entries())if(seal){
      const n=i===route.index?33:23;
      boxes.push(rect(seal[0],seal[1],n,n))
    }
  }
  const free=(box,pad=3)=>!boxes.some(q=>intersects(q,box,pad));
  const register=(box,value,solid=true)=>{if(solid)boxes.push(box);if(value)hits.push({box,value})};
  const xy=([x,y],extra=0)=>view.project(x,y,view.lifted(x,y)+extra);
  if(!view.allow3d||view.s.tilt<3){
   const wall=this.wall.map(p=>xy(p));
   path(c,wall,5,'#46748c');path(c,wall,3,'#daffff');
  }
  const active=opt.active,hot=opt.hot;
  const all=[],districts=[];
  const hasModels=opt.buildings&&view.allow3d&&view.s.tilt>4;
  for(const p of this.places){
   const selected=active===p.id,hover=hot===p.id,saved=opt.bookmarks&&opt.saved.includes(p.id);
   const region=p.area&&!selected;
   const pos=region&&positions[p.name]?positions[p.name]:p.xy;
   let [x,y,scale,d]=xy(pos);
   if(d<.1||x< -138||y< -55||x>w+135||y>h+130)continue;
   const model=hasModels&&p.model?markerPixels(p,scale,selected)*(view.elevation()/.94):0;
   const drawModel=model>4;
   const extra=selected||saved||hover;
   if(region&&!selected&&!saved){
    if(opt.regions&&opt.labels&&(!opt.journey||ppu>14))districts.push({p,x,y,scale,pos});continue;
   }
   if(!extra){
    const minima=phone?[0,8.6,30,50,93,151]:[0,6.2,20.7,37,66,120];
    if(opt.heraldry&&p.rank===1)minima[1]=5.1;
    if(w>850&&scale>=4.5&&scale<6.23&&['Winterfell',"King's Landing",'Braavos','Volantis','Qarth','Yin','Asshai','Meereen'].includes(p.name))minima[1]=4.5;
    if(route&&route.stops.some(x=>x.id===p.id)&&route.index>=0&&ppu<15)continue;
    if(scale<minima[p.rank]&&!drawModel)continue;
    if(!opt.places&&!extra)continue;
   }
   const box=drawModel?[x-model*.47,y-model*1.02,x+model*.47,y+model*.32]:rect(x,y,p.rank===1?21:10,p.rank===1?21:10);
   if(!extra&&!drawModel&&!free(box,1))continue;
   if(!drawModel&&!selected&&!allowed(box,0))continue;
   if(!drawModel&&p.rank===1&&opt.heraldry&&scale<11)continue;
   if(p.rank<=2||extra||drawModel)boxes.push(box);
   all.push({p,x,y,scale,selected,hover,saved,model,drawModel,box})
  }
  // Label candidates in the surrounding cardinal directions keep names attached to their markers.
  const labels=[];
  for(let marker of all.sort((a,b)=>Number(b.selected)-Number(a.selected)||Number(b.saved)-Number(a.saved)||reserveOrder(a.p,b.p))){
   const {p,x,y,scale,selected,hover,saved,model,drawModel,box}=marker;
   const main=p.rank===1;
   if(!opt.labels&&!selected&&!hover)continue;
   if(scale<6.21&&!selected&&!saved&&!hover&&!['Winterfell',"King's Landing",'Braavos','Volantis','Qarth','Yin','Asshai','Meereen'].includes(p.name))continue;
   let size=(main?clamp(16.8+.109*scale,17,23):p.rank===2?clamp(14.6+.056*scale,15,19):clamp(13.5+.023*scale,14,18))-(phone?1:0);
   if(scale<7||h<510)size=14.5;
   if(selected)size=Math.max(19,size);
   const face=main||selected?'major':'minor';
   font(c,size,face);const name=print(p.name);
   let textW=c.measureText(name).width;
   const half=textW/2,descent=drawModel?.32*model:main?10:4;
   const drop=descent+size*.59+2;
   const beside=(drawModel?.48*model:main?10:5)+half+5;
   const upper=(drawModel?model*.96:main?10:6)+size*.65+1;
   let offsets=drawModel||main||selected?[[0,drop],[-beside,0],[beside,0],[0,-upper]]:[[beside,0],[-beside,0],[0,drop],[0,-upper]];
   if(p.name==="Castle Black")offsets=[[0,drop],[beside,0],[-beside,0]];
   if(p.name==="The Wall")offsets=[[0,-upper],[-beside,0],[beside,0]];
   const fit=(ox,oy)=>rect(x+ox,y+oy,textW+4,size);
   let offset=offsets.find(([a,b])=>{
    const r=fit(a,b);return allowed(r)&&!boxes.some(q=>q!==box&&intersects(r,q,phone?4:3))
   });
   if(!offset&&main&&!route){
    const extraOffsets=[[0,drop+size*.7],[0,-upper-3],[beside,drop*.73],[-beside,drop*.73],[beside,-size*.86],[-beside,-size*.86]];
    offset=extraOffsets.find(([a,b])=>allowed(fit(a,b))&&!boxes.some(q=>q!==box&&intersects(fit(a,b),q,2)))
   }
   if(!offset&&(selected||hover))offset=offsets.find(a=>allowed(fit(...a)));
   if(offset){
     const [ox,oy]=offset,r=fit(ox,oy);
     labels.push({p,name,face,size,x:x+ox,y:y+oy,selected,hover,box:r});
     boxes.push(r)
   }
  }
  for(const {p,x,y,scale,pos} of districts){
   const sea=seas.has(p.type),main=majorSeas.includes(p.name),title=p.area===3;
   const large=title||['Sothoryos','Ulthos'].includes(p.name);
   if(title&&ppu>11||!large&&ppu<9.7&&!main)continue;
   if(ppu<7&&!large)continue;
   if(p.area===2&&scale<39)continue;
   if(!main&&!title&&scale>78&&p.area===1||scale>113&&p.area===2)continue;
   const special=p.name==='The Wall';
   const span=(pos[2]||6)*scale;
   const angle=(pos[3]||0)+view.s.bearing*Math.PI/180;
   let str=print(p.name).replace(/^The /,'');
   if(!sea&&!['Dorne','Beyond the Wall','Sothoryos','Essos','Westeros','The Wall'].includes(p.name))str=print(p.name);
   if(special)str='The Wall';
   str=sea?str:str.toUpperCase();
   const kind=sea?'sea':'region';
   const max=title?32:sea?(main?27:20):p.name==='The North'?22:18;
   let size=clamp(span/(str.length*(sea?.66:.935)),title?19:sea?15:12.5,max);
   if(main)size=Math.max(16,size);
   if(p.name==='The Narrow Sea')size=clamp(scale*.85,14,22);
   if(title&&ppu<8)size=clamp(span/7,14,23);
   let track=sea?size*.18:size*(title?.27:.186);
   font(c,size,kind,track);
   let width=c.measureText(str).width;
   if(!main&&!large&&width>span*1.25&&scale<30&&!special)continue;
   const cos=Math.abs(Math.cos(angle)),sin=Math.abs(Math.sin(angle));
   let delta=[0,-.61,.57,-1.06,1.18].map(q=>q*Math.min(28,scale*.93));
   if(special)delta=[0,-12,-23,-30,-34,-37,-42,-50,-58];
   if(p.name==='The Narrow Sea')delta=[0,-16,-32,-57,20];
   const shipWidth=width*(sea?1.025:1);
   let off=delta.find(a=>{
     const r=rect(x,y+a,cos*shipWidth+sin*size,sin*shipWidth+cos*size);
     if(!allowed(r))return false;
     if(!sea)return free(r,3);
     for(let i=-4;i<=4;i++){
       const dx=shipWidth*i/9,dy=.14*dx*dx/width;
       if(!free(rect(x+Math.cos(angle)*dx-Math.sin(angle)*dy,y+a+Math.sin(angle)*dx+Math.cos(angle)*dy,shipWidth/10+2,size*.89),1))return false;
     }
     return true
   });
   let xshift=0;
   if(off===undefined&&special&&scale>9&&scale<29){
    for(const q of [-1,1]){
     const dx=q*(.5*width+31),r=rect(x+dx,y,width+4,size);
     if(allowed(r)&&free(r,2)){xshift=dx;off=0;break}
    }
   }
   if(off===undefined)continue;
   const yy=y+off;
   c.save();c.translate(x+xshift,yy);let rot=angle;if(Math.cos(rot)<0)rot+=Math.PI;c.rotate(rot);
   c.globalAlpha=sea?(main?.74:.79):title?.98:special?.98:p.name==='The North'?.94:.9;
   if(sea)letterArc(c,str,track,main?.147:.04);
   else caption(c,str,0,0,title?'#f3e8c6':special?'#edfafa':'#f6e9c3',size*.119,'rgba(26,30,24,.72)',3.5);
   c.restore();
   register(rect(x+xshift,yy,cos*width+sin*size,sin*width+cos*size),p)
  }
  if(opt.journey)this.journey(view,opt,now,xy,register);
  if(opt.ruler)this.ruler(view,opt,xy,register);
  all.sort((a,b)=>Number(a.selected)-Number(b.selected)||b.p.rank-a.p.rank);
  for(const {p,x,y,scale,selected,hover,saved,model,drawModel,box} of all){
   if(!drawModel){
    if(!hasModels&&p.model&&p.rank<3)tinyKeep(c,x,y,selected||hover,p.rank===1);
    else{
     const r=selected||hover||saved?5.5:p.rank===2?4.25:3.25;
     c.shadowBlur=4;c.shadowColor='#091019';
     dot(c,x,y,r+1.45,'#1e2324');c.shadowBlur=0;
     dot(c,x,y,r+.1,selected||hover?'#ffebaa':'#f2ca83');dot(c,x,y,r*.52,p.rank<3?'#694929':'#323133');
    }
   }
   if(selected||hover)locator(c,x,y,drawModel?model*.63+4:13,view.s.tilt,now,opt.motion);
   if(saved)diamond(c,x+(drawModel?model*.41:7),y-(drawModel?model*.6:7),5.2,'#ffdb85','#885d24',1.3);
   register(box,p,false)
  }
  for(const {p,name,size,face,x,y,selected,hover,box} of labels){
    font(c,size,face);
    caption(c,name,x,y+.6,selected||hover?'#ffe497':p.rank===1?'#fff4d9':'#f5ecd2',p.rank<=2?3.4:2.9,'rgba(12,22,24,.86)',4.8);
    register(box,p,false)
  }
  if(opt.heraldry&&this.coats.naturalWidth){
   const img=this.coats,s=img.width/3;
   for(const p of this.places){
    if(p.rank!==1||['Oldtown','Castle Black'].includes(p.name))continue;
    const [x,y,scale,depth]=xy(p.xy);
    if(depth<0||x<0||x>view.w||y<-20||y>view.h+50)continue;
    const model=hasModels&&p.model?markerPixels(p,scale,active===p.id)*(view.elevation()/.94):0;
    const house=p.name==='Dragonstone'?'Targaryen':p.house,i=shields.indexOf(house);
    if(i<0)continue;
    const w=clamp(ppu*1.24,ppu<8?19:22,49),h=w*1.13,u=x-w*.5,v=ppu<10?y-h*.48:y-h-(model>4?model*.6:10);
    if(!allowed([u,v,u+w,v+h],0))continue;
    c.save();c.shadowColor='#000';c.shadowBlur=6;
    c.beginPath();c.moveTo(x,v);c.lineTo(u+w*.92,v+h*.067);c.bezierCurveTo(u+w,v+h*.57,u+w*.78,v+h*.84,x,v+h);c.bezierCurveTo(u+w*.22,v+h*.84,u,v+h*.57,u+w*.08,v+h*.067);c.closePath();
    c.fillStyle='#122536';c.fill();c.clip();
    c.drawImage(img,(i%3)*s+.07*s,Math.floor(i/3)*s+.011*s,s*.86,s*.936,u,v,w,h);c.restore();
    register([u,v,u+w,v+h],{kind:'house',house},false)
   }
  }
  if(opt.journey)this.stopPoints(view,opt,xy,register);
 }
 journey(view,opt,now,xy,register){
  const c=this.ctx,r=opt.journey;
  for(let i=1;i<r.legs.length;i++){
   const projected=r.legs[i].map(p=>xy(p));const visited=i<=r.index;
   path(c,projected,visited?5.4:4.6,'rgba(14,17,22,.71)');
   path(c,projected,visited?2.9:2.15,visited?'#ffd084':'#fff0c7',visited?[]:[6,5])
  }
 }
 stopPoints(view,opt,xy,register) {
  const c=this.ctx,r=opt.journey;
  const points=r.points.map(p=>xy(p));
  for(let pass=0;pass<2;pass++)for(let i=0;i<points.length;i++){
   if(!r.seals[i])continue;
   const [x,y]=r.seals[i];const current=i===r.index;
   if(pass!==Number(current)||x<0||x>view.w||y<0||y>view.h)continue;
   const rr=current?14:10;
   if(distance(points[i],r.seals[i])>4){
     path(c,[points[i],r.seals[i]],2,'#13212c');
     path(c,[points[i],r.seals[i]],1,'#f8dfab')
   }
   dot(c,x,y,rr+1.9,'#151e28');dot(c,x,y,rr+.7,'#f8d48a');dot(c,x,y,rr-1,current?'#dfae60':'#152a36');
   font(c,current?15:13,'ui');c.fillStyle=current?'#142330':'#ffe3ad';c.fillText(String(i+1),x,y+.3);
   register(rect(x,y,2*rr+4,2*rr+4),{kind:'stop',index:i},false)
  }
 }
 ruler(view,opt,xy,register){
   const c=this.ctx,r=opt.ruler;
   if(!r.points.length)return;
   const points=r.points.map(p=>xy(p.xy));
   if(r.trace&&r.points.length)path(c,[points.at(-1),xy(r.trace)],1.8,'rgba(255,222,153,.64)',[5,6]);
   path(c,points,5.6,'rgba(4,19,24,.7)');path(c,points,2.6,'#ffd18b',[6,4]);
   points.forEach(([x,y],i)=>{
    dot(c,x,y,7.6,'#172631');dot(c,x,y,5.9,'#f9d89f');dot(c,x,y,2.7,'#937136');
    if(i>0){
     const last=points[i-1];
     if(distance(last,[x,y])>98)register(plaque(c,r.format(distance(r.points[i].xy,r.points[i-1].xy)),(x+last[0])/2,(y+last[1])/2),null)
    }
   })
 }
}
