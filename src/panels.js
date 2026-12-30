import {createVisits} from './realms/visit.js';
import {sequence,locationFor,actionStrip,cover,relatedFilms,audioCredit} from './realms/catalogue.js';
import {createFlight} from './flight.js';
import {distance,clamp,mix,reduced} from './view.js';
import {icon,tool,nice,escape} from './icons.js';
import {books,houses,districts,layerGroups,favorites,regions,groupIcon} from './lore.js';
const clean=s=>s.toLowerCase().replace(/['’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const front=n=>n.replace(/^The /,'');
const alpha=(a,b)=>front(a.name).localeCompare(front(b.name));
const external=(url,title)=>'<a href="'+escape(url)+'" target="_blank" rel="noopener noreferrer">'+title+'</a>';
const wiki=name=>'https://awoiaf.westeros.org/index.php/'+encodeURIComponent(name.replaceAll(' ','_')).replaceAll("'",'%27');
const button=(id,title,ic='',css='basic')=>'<button class="'+css+'" data-do="'+escape(id)+'">'+(ic?icon(ic,18):'')+title+'</button>';
const shield=h=>'<span class="shield" aria-hidden="true" style="--col:'+(h.index%3)+';--row:'+Math.floor(h.index/3)+'"></span>';
const eyebrow=text=>'<div class="eyebrow">'+text+'</div>';
const section=text=>'<h3 class="section">'+text+'</h3>';
const nameLine=(title,sub='')=>'<span class="row-text"><span>'+title+'</span>'+(sub?'<small>'+sub+'</small>':'')+'</span>';
const alternative=title=>'<span class="blank">'+title+'</span>';
function pic(id,css=''){
 if(id==null)return '';
 const sheet=id<4?1:2+Math.floor((id-4)/9),n=sheet===1?2:3,i=id<4?id:(id-4)%9;
 return '<span class="painting '+css+'" style="--art:url(art/'+sheet+'.webp);--x:'+(i%n)*100/(n-1)+'%;--y:'+Math.floor(i/n)*100/(n-1)+'%;--n:'+n+'"></span>'
}
function shortDistance(a,b){
 if(Math.abs(a.length-b.length)>2)return 10;
 let prior=Array.from({length:b.length+1},(_,i)=>i);
 for(let i=1;i<=a.length;i++){
  let row=[i];
  for(let j=1;j<=b.length;j++)row[j]=Math.min(prior[j]+1,row[j-1]+1,prior[j-1]+Number(a[i-1]!==b[j-1]));
  prior=row
 }
 return prior.at(-1)
}
export function createPanels(c) {
 const {get,view,opt,terrain,redraw,places,journeys,byId,names,load,save,format,miles,notify,query,modal,pane,mobile,baseOptions}=c;
 const flight=createFlight(c,{
  prepare:()=>{dismiss();stopPlayback()},
  open:p=>{if(current?.p===p)focusPlace(p,650);else toPlace(p,true)}
 });
 const visitsUI=createVisits(c,{setHash,link,prepare:()=>{dismiss();stopPlayback();if(flight.on())flight.exit(false,true)},place:id=>{if(opt.ruler)close();toPlace(byId.get(id))}});
 const dock=get('dock'),search=get('suggestions'),map=get('map');
 let current=null,trail=[],reading=clamp(Number(load('through',0))||0,0,5),saved=opt.saved;
 let chapter=Number(load('chapter',999));
 const totals=[0,72,69,81,45,72];
 if(!Number.isInteger(chapter)||chapter<0||chapter>totals[reading])chapter=999;
 const safe=s=>s.book<reading||s.book===reading&&s.chapter<=chapter;
 const chapterLabel=(b,n,short=false)=>n===999?'End of book':n===0?'Prologue':([3,5].includes(b)&&n===totals[b])?'Epilogue':(short?'Ch. ':'Chapter ')+n;
 const ref=s=>'Book '+s.book+' · '+chapterLabel(s.book,s.chapter,true);
 const readingLabel=()=>reading?'Book '+reading+(chapter!==999?' · '+chapterLabel(reading,chapter,true):''):'No plot spoilers';
 function setReading(b,ch=999){
   reading=b;chapter=ch;save('through',b);save('chapter',ch);
 }
 let auto=null,ix=-1,former=null,browseFilter='',priorAria=null;
 let stateAtOpen=null,collapsed=false,searchScroll=0;
 function meta(n,s){return '<span class="tag">'+nice(n)+'</span>'+(s?' <span>·</span> '+nice(s):'')}
 function row(cmd,head,sub='',leading='',end='',css=''){
  return '<button type="button" class="row '+css+'" data-do="'+escape(cmd)+'">'+leading+nameLine(head,sub)+(end||icon('next',17))+'</button>'
 }
 function placeRow(p,more='',mode='place'){
  if(!p)return '';
  const leading=sequence.includes(p.id)?cover(p.id,'thumb thumb-image'):p.art!=null?pic(p.art,'thumb'):'<span class="round">'+icon(groupIcon(p.type),19)+'</span>';
  const sub=more||[p.type,p.region].filter(n=>n&&n!==p.name).map(nice).join(' · ');
  return row(mode+'.'+p.id,nice(p.name)+(sequence.includes(p.id)?'<span class="has-view" title="3D visit available">'+icon('cube',14)+'</span>':''),sub,leading,saved.includes(p.id)?icon('marked',17):'')
 }
 function houseRow(h,secondary=''){
  return row('house.'+h.name,'House '+h.name,secondary||nice(h.region)+' · '+nice(h.seat),shield(h),'','family')
 }
 function journeyRow(j){
  const count=j.stops.filter(safe).length;
  const sub=count?(chapter===999?nice(j.sub):'Through '+readingLabel()):!reading?'Choose a reading limit':'Hidden by reading limit';
  return row('path.'+j.id,nice(j.name),sub,'<span class="round">'+icon('journeys',21)+'</span>',count?'<span class="badge">'+count+(count===1?' stop':' stops')+'</span>':icon('lock',16))
 }
 function setHash(hash=''){
  const url=location.pathname+location.search+(hash?'#'+hash:'');
  if(location.pathname+location.search+location.hash!==url)history.replaceState(null,'',url)
 }
 function link(hash){
  const url=new URL(location.href);url.hash=hash;return url.href
 }
 function viewHash(){
  const {x,y,size,tilt,bearing,z}=view.s;
  return 'map/'+[x,y,size,tilt,bearing,z].map(n=>Number(n.toFixed(4))).join(',')
 }
 async function copy(hash){
  const url=link(hash);
  try{await navigator.clipboard.writeText(url);notify('Link copied')}
  catch{
   openDialog('Copy link','<p>Select and copy this atlas link.</p><input class="copy" readonly aria-label="Atlas link" value="'+escape(url)+'">');
   modal.querySelector('input').select()
  }
 }
 function saveOptions(){
  save('layers',Object.fromEntries(Object.keys(baseOptions).map(k=>[k,opt[k]])));redraw();
  if(current?.kind==='layers')rerender()
 }
 function controlsState(){
  for(const b of dock.querySelectorAll('button')){
   const active=b.dataset.do===current?.tab;
   b.classList.toggle('isOn',active);b.setAttribute('aria-expanded',String(active));
  }
  const b=get('top').querySelector('[data-do=saved]');b.classList.toggle('isOn',current?.tab==='saved');
  map.classList.toggle('measuring',!!opt.ruler);
  document.body.classList.toggle('with-pane',!!current);
  pane.hidden=!current;
  if(current)pane.dataset.kind=current.kind;else delete pane.dataset.kind
 }
 function top(title,extra='',label=''){
  return '<div class="panel-head">'+(trail.length?tool('back','Back','back','quiet',21):'')+
   '<div class="grow">'+(label?eyebrow(label):'')+'<h2>'+title+'</h2></div>'+extra+
   '<button class="tool quiet fold" data-do="fold" aria-label="Expand or collapse panel">'+icon('down',20)+'</button>'+tool('close','Close panel','close','quiet',21)+'</div>'
 }
 function sectionBody(html,css=''){return '<div class="scroll '+css+'">'+html+'</div>'}
 function stopPlayback(){
   if(auto){clearTimeout(auto);auto=null}
    const playButton=pane.querySelector('[data-do=play]');if(playButton){
    playButton.innerHTML=icon('play',18);playButton.setAttribute('aria-label','Play journey');playButton.dataset.tip='Play journey'
   }
 }
 function cleanUp(){
  stopPlayback();
  opt.hot=null;opt.active=null;opt.territory=0;opt.journey=null;opt.ruler=null;
  if(former){
   const mem=former;
   former=null;
   for(const key in mem)opt[key]=mem[key]
  }
 }
 function temporary(value){
  if(!former)former={};
  for(const [k,v] of Object.entries(value)){if(!(k in former))former[k]=opt[k];opt[k]=v}
 }
 function remember(){
  if(current)trail.push({panel:current,view:{...view.s},scroll:pane.querySelector('.scroll')?.scrollTop||0,browse:browseFilter})
 }
 function dismiss(){
  if(search.hidden&&query!==document.activeElement)return;
  query.value='';query.blur();query.setAttribute('aria-expanded','false');
  query.removeAttribute('aria-activedescendant');
  document.body.classList.remove('searching');search.hidden=true;search.replaceChildren();ix=-1;
  if(searchScroll&&pane.querySelector('.scroll'))pane.querySelector('.scroll').scrollTop=searchScroll;
  redraw()
 }
 function close(resetCamera=false){
  if(flight.on())flight.exit(false,true);
  dismiss();
  const last=current;
  cleanUp();current=null;trail=[];collapsed=false;pane.classList.remove('folded');
  pane.innerHTML='';controlsState();setHash();
  if(resetCamera&&stateAtOpen)view.fly(stateAtOpen,790);
  stateAtOpen=null;
  if(last)map.focus({preventScroll:true});
  redraw()
 }
 function show(kind,data={},back=false){
  const prev=current;
  dismiss();
  if(!prev)stateAtOpen={...view.s};
  if(!back){trail=[];browseFilter=''}
  else if(prev)remember();
  cleanUp();collapsed=false;pane.classList.remove('folded');
  current={kind,tab:kind,...data};
  if(kind==='place'){
   opt.active=current.p.id;
   if(current.p.type==='Region'){
    opt.territory=districts.indexOf(current.p.name);
    if(opt.territory<0)opt.territory=0
   }
   setHash('place/'+current.p.id)
  }else if(kind==='house'||kind==='houses'){
   temporary({political:true,heraldry:true});
   if(kind==='house'){
     opt.territory=current.h.territory;opt.active=names.get(current.h.seat)?.id;
     setHash('house/'+current.h.name.toLowerCase())
   }else setHash()
  }else if(kind==='route'){
   setHash();createRoute(current.j,current.index||0);
  }else if(kind==='measure'){
   setHash();opt.ruler={points:current.points||[],trace:null,format}
  }else setHash();
  controlsState();rerender();
  if(pane.querySelector('.scroll'))pane.querySelector('.scroll').scrollTop=0
 }
 function back(){
  if(!trail.length){close();return}
  const old=trail.pop(),rest=trail;current=null;
  const orig=stateAtOpen;
  show(old.panel.kind,old.panel,true);stateAtOpen=orig;
  trail=rest;browseFilter=old.browse;
  if(current.kind==='places'||current.kind==='journeys')rerender();
  const scroll=pane.querySelector('.scroll');if(scroll)scroll.scrollTop=old.scroll;
  view.fly(old.view,805)
 }
 function mapSpace(extra=0){
  const box=pane.hidden?null:pane.getBoundingClientRect();
  if(mobile()){
   let top=(box?84:136)+extra,bot=box?innerHeight-box.top+25+extra:116+extra;
   if(innerHeight-top-bot<130){top=Math.min(100,innerHeight*.19);bot=Math.min(bot,innerHeight-top-105)}
   return {top,bottom:bot,left:23+extra,right:box?23+extra:52+extra}
  }
  const pad={left:(box?box.right:25)+42+extra,right:Math.min(143,innerWidth*.116)+extra,top:95+extra,bottom:120+extra};
  if(innerHeight<600){pad.top=55;pad.bottom=87}
  if(innerHeight<=510){
   pad.left=(box?box.right:8)+19+extra;pad.right=63+extra;pad.top=44+extra;pad.bottom=72+extra
  }
  if(innerWidth-pad.left-pad.right<180)pad.right=40;
  return pad
 }
 const areaSizes={'Westeros':51,'Essos':49,'Sothoryos':24,'Beyond the Wall':17,'The North':21,'The Wall':6.3,'The Riverlands':13,'The Reach':14,'The Narrow Sea':23,'Dorne':15,'The Free Cities':23,'The Jade Sea':28,'The Grey Waste':19,'The Bone Mountains':24,'Yi Ti':22,'The Shadow Lands':17,'The Shivering Sea':34,'The Sunset Sea':27,'The Summer Sea':34,'The Iron Islands':8,'The Dothraki Sea':26,'The Crownlands':10,'The Vale':12,'The Westerlands':10,'The Stormlands':12};
 function focusPlace(p,duration=1150){
  const broad=p.area===3||p.type==='Continent';
  const scale=areaSizes[p.name]||(p.area===1?15:p.area===2?9:p.rank===1?locationFor(p.id)?.[0]===p.id?6.45:7.95:p.rank===2?7:5.3);
  let t=view.s.tilt<3?0:broad?21:p.area?35:Math.max(45,Math.min(view.s.tilt,53));
  if(t&&locationFor(p.id)?.[0]===p.id)t=p.id==='braavos'?59:p.id==='the-eyrie'?50:53;
  const pad=mapSpace();
  if(broad){
   const points=p.name==='Westeros'?[[5,-11.6],[26,41]]:p.name==='Essos'?[[28,23],[148,-22],[148,32],[29,-20]]:[[48,-19],[75,-43],[75,-19],[48,-43]];
   view.fly(view.fit(points,pad,Math.min(t,17)),duration);return;
  }
  const target=view.focus(p.xy,pad,scale,t,broad?0:view.s.bearing);
  view.fly(target,duration)
 }
 function toPlace(p,chain=false){
  if(opt.ruler){dismiss();addPoint(p.xy,p);return}
  const tab=opt.ruler?'measure':current?.tab||'places';
  show('place',{p,tab:chain?tab:'places'},chain);
  focusPlace(p)
 }
 function toHouse(h,chain=false){
  show('house',{h,tab:'houses'},chain);
  frameHouse(h)
 }
 function frameHouses(){
    view.fly(view.fit([[5,-12],[27,33],[6,33],[27,-11]],mapSpace(3),view.s.tilt<1?0:23),1030)
 }
 function frameHouse(h){
  const where=h.name==='Targaryen'?names.get(h.seat):names.get(h.region);
  const size=areaSizes[h.region]||10;
  const center=h.name==='Baratheon'?[21,.45]:where.xy;
  view.fly(view.focus(center,mapSpace(),size*1.03,view.s.tilt>0?31:0,0),970);
 }
 function artDialog(p){
  openDialog(nice(p.name),pic(p.art,'expanded')+'<div class="art-foot">An artist’s interpretation · '+nice(p.region)+'</div>','art-modal')
 }
 function viewCard(p){
  const isSaved=saved.includes(p.id);
  const fav=tool('bookmark.'+p.id,isSaved?'Remove from saved':'Save place',isSaved?'marked':'saved',isSaved?'quiet isOn':'quiet',20);
  const title=titleFor(p);
  const visits=reading?journeys.map(j=>{
    const i=j.stops.findIndex(s=>safe(s)&&s.id===p.id);
    return i<0?'':row('visit.'+j.id+'.'+i,nice(j.name),ref(j.stops[i]),'<span class="round">'+icon('journeys',19)+'</span>')
  }).join(''):'';
  const accounts=visits?section('Journeys here')+'<div class="flush">'+visits+'</div>':'';
  const nearby=places.filter(a=>a!==p&&!a.area&&distance(a.xy,p.xy)>.05).sort((a,b)=>distance(a.xy,p.xy)-distance(b.xy,p.xy)).slice(0,4);
  const family=houses.find(h=>h.name===p.house);
  const related=p.type==='Region'||p.type==='Continent'||p.name==='The Wall'?places.filter(a=>a.region===p.name&&!a.area&&a.id!==p.id).sort((a,b)=>a.rank-b.rank||alpha(a,b)).slice(0,7):[];
  const house=p.house?(p.house.includes('Watch')?nice(p.house):'House '+nice(p.house)):'';
  const backButton=trail.length?tool('back','Back','back','quiet',21):'';
  const control=backButton+'<span class="spacer"></span>'+fav+tool('copyPlace','Copy place link','link','quiet',19)+tool('close','Close panel','close','quiet',21);
  const visit=locationFor(p.id),photo=p.art!=null||visit;
  let relatedRows=related.length?related.map(a=>placeRow(a)).join(''):nearby.map(a=>placeRow(a,nice(a.type)+' · About '+format(distance(a.xy,p.xy)))).join('');
  const art=visit?'<button class="art-button visit-image" aria-label="Explore the panorama" data-do="panorama.'+visit[0]+'.'+visit[1]+'">'+cover(visit[0],'main-picture')+'<span class="panorama-tag">'+icon('panorama',17)+'Panorama</span></button>':photo?'<button class="art-button" aria-label="Enlarge illustration of '+escape(p.name)+'" data-do="picture">'+pic(p.art,'main-picture')+'</button>':'';
  return '<div class="art-controls '+(photo?'on-image':'')+'">'+control+'</div>'+
   sectionBody(art+'<div class="place-copy">'+eyebrow(title)+'<h2>'+nice(p.name)+'</h2>'+actionStrip(p.id,view.allow3d)+
    (house?(family?'<button class="byline" data-do="house.'+family.name+'">'+shield(family)+house+icon('next',15)+'</button>':'<div class="byline">'+icon('houses',16)+house+'</div>'):'')+
    '<p class="legend">'+nice(p.desc)+'</p>'+
    (p.est?'<p class="fine approx">'+icon('pin',15)+'Approximate position</p>':'')+
    '<div class="actions">'+button('focus','Focus here','target','primary')+button('fromHere','Measure from here','measure')+'</div>'+
    (p.model&&view.allow3d?'<button class="from-flight" data-do="airPlace">'+icon('play',14)+'Start the 3D tour here</button>':'')+
    (visit&&p.art!=null?'<button class="from-flight" data-do="picture">'+icon('eye',16)+'View the illustration</button>':'')+
    '<div class="wiki">'+icon('book',18)+external(wiki(p.wiki),'A Wiki of Ice and Fire')+' <span>Spoilers possible</span></div>'+
    relatedFilms(p.id)+accounts+section(related.length?'In this region':'Nearby')+'<div class="flush">'+relatedRows+'</div></div>','card-content')
 }
 function titleFor(p){return nice(p.type)+(p.region!==p.name?' <span class="diamond">◆</span> '+nice(p.region):'')}
 function explore(){
  const tab=current.section||'Highlights';
  const options=['Highlights','Regions','All places'].map(v=>'<button class="'+(tab===v?'chosen':'')+'" data-do="browse.'+v+'">'+v+'</button>').join('');
  let body='';
  if(tab==='Highlights'){
   body='<div class="departures">'+button('world','Known world','globe')+button('west','Westeros')+button('east','Essos')+'</div>'+
   '<button data-do="landmarks" class="landmarks-list">'+cover('the-eyrie')+'<span>'+icon('cube',19)+'<b>'+(view.allow3d?'3D landmarks':'Landmarks')+'</b><small>Panoramas and short films</small></span>'+icon('next',22)+'</button>'+
   (view.allow3d?'<button class="start-flight" data-do="airStart"><span class="play-dot">'+icon('play',14)+'</span><span>Fly across the Known World</span></button>':'')+
   '<div class="gallery">'+favorites.map(n=>names.get(n)).filter(Boolean).map(p=>'<button class="tile" data-do="place.'+p.id+'">'+(sequence.includes(p.id)?cover(p.id,'tile-image'):pic(p.art))+'<span>'+nice(p.name)+'</span></button>').join('')+'</div>'
  }else if(tab==='Regions'){
   body=section('Westeros')+[2,3,4,5,6,7,8,9,10,11].map(i=>placeRow(places.find(p=>p.name===['Westeros','Essos','Beyond the Wall','The North','The Iron Islands','The Riverlands','The Vale','The Westerlands','The Crownlands','The Reach','The Stormlands','Dorne'][i]))).join('')+section('Across the water')+['The Free Cities','The Dothraki Sea','The Summer Isles','The Stepstones','The Red Waste',"Slaver's Bay",'Sothoryos','The Smoking Sea','The Disputed Lands','Ibben','Sarnor','The Bone Mountains','The Jade Sea','Yi Ti','The Shadow Lands','The Thousand Islands','Ulthos'].map(n=>placeRow(names.get(n))).join('');
  }else{
   const sorted=[...places].sort(alpha);
   const opts=[['','Every region'],...regions.map(n=>[n,n])];
   body='<div class="select-frame"><select aria-label="Filter places by region" id="where">'+opts.map(([key,n])=>'<option value="'+key+'" '+(browseFilter===key?'selected':'')+'>'+n+'</option>').join('')+'</select>'+icon('down',19)+'</div>';
   const subset=sorted.filter(p=>!browseFilter||p.region===browseFilter||p.name===browseFilter||(browseFilter==='Essos'&&p.xy[0]>28&&p.xy[1]>-32)||(browseFilter==='Free Cities'&&p.region==='The Free Cities'));
   body+='<div class="fine count">'+subset.length+' places</div>'+subset.map(p=>placeRow(p)).join('');
  }
  return top('Places',tool('surprise','Visit a random place','rose','quiet'))+'<div class="tabs">'+options+'</div>'+sectionBody(body,'list-body')
 }
 function housesView(){
  return top('Great houses')+sectionBody('<p class="intro">Explore the seats and lands of the great houses as the first novel opens.</p>'+
   houses.map(h=>houseRow(h)).join('')+'<p class="fine note">Shields mark family seats. House Targaryen is shown at its former seat on Dragonstone.</p>','list-body')
 }
 function houseView(h){
  return top('House '+h.name,tool('copyHouse','Copy house link','link','quiet',18))+
   sectionBody('<div class="family-hero">'+shield(h)+'<div>'+eyebrow(h.region)+'<div class="sigil">'+nice(h.sigil)+'</div></div></div>'+
   '<p class="legend">'+nice(h.note)+'</p>'+section(h.name==='Targaryen'?'Former seat':'House seat')+
   '<button class="tile house-seat" data-do="place.'+names.get(h.seat).id+'">'+pic(names.get(h.seat).art)+'<span>'+nice(h.seat)+'</span></button>'+
   section('Related places')+'<div class="flush">'+h.spots.slice(1).map(n=>placeRow(names.get(n))).join('')+'</div>'+
   '<div class="wiki">'+icon('book',18)+external(wiki('House '+h.name),'House '+h.name)+' <span>Spoilers possible</span></div>','inside')
 }
 function layerView(){
  const sections=layerGroups.map(([title,rows])=>{
   return section(title)+rows.map(([key,t,d])=>{
    if((!view.allow3d&&['motion','buildings','ships','grid','roads'].includes(key)))return '';
    const on=!!opt[key];
    return '<button class="switch-row" data-do="layer.'+key+'" role="switch" aria-checked="'+on+'">'+nameLine(t,d)+'<span class="switch"></span></button>'
   }).join('')
  }).join('');
  const slope=view.allow3d?'<div class="tilt-control"><label for="incline">'+icon('mountain',20)+'View angle</label><output for="incline" id="degrees">'+Math.round(view.s.tilt)+'°</output><input aria-label="View angle" id="incline" type="range" min="0" max="65" step="1" value="'+Math.round(view.s.tilt)+'"></div>':'<p class="fine">This browser is showing the flat map. Enable hardware acceleration and WebGL 2 to view 3D terrain.</p>';
  return top('Map layers')+sectionBody(slope+sections+'<div class="actions">'+button('defaults','Restore defaults','undo')+'</div>','inside')
 }
 function savedView(){
  return top('Saved places')+sectionBody(saved.length?'<p class="intro">Stored in this browser.</p>'+saved.map(id=>placeRow(byId.get(id))).join(''):'<div class="empty">'+icon('saved',39,1.25)+'<h3>Keep a place close</h3><p>Open a place and use the bookmark to keep it here on this device.</p>'+button('places','Browse places','places','primary')+'</div>','list-body')
 }
 function selectBook(b,dialog=false){
  const opts=books.map((name,i)=>dialog&&i===0?'':'<option '+(b===i?'selected ':'')+'value="'+i+'">'+(i?'Book '+i+' · ':'')+name+'</option>').join('');
  const id=dialog?'modalProgress':'progress';
  return '<label class="eyebrow" for="'+id+'">Show journeys through</label><div class="select-frame"><select aria-label="Book" id="'+id+'">'+opts+'</select>'+icon('down',19)+'</div>'
 }
 function selectChapter(b,ch,dialog=false){
  if(!b)return '';
  const list=[999,...Array.from({length:totals[b]+1},(_,i)=>i)];
  const opts=list.map(i=>'<option '+(i===ch?'selected ':'')+'value="'+i+'">'+chapterLabel(b,i)+'</option>').join('');
  return '<div class="select-frame"><select aria-label="Last chapter read" id="'+(dialog?'modalChapter':'chapter')+'">'+opts+'</select>'+icon('down',19)+'</div>'
 }
 function journeysView(){
  return top('Journeys')+'<div class="limit">'+selectBook(reading)+selectChapter(reading,chapter)+
   '<div class="fine">'+(reading?'Includes the selection above and all earlier books.':'Choose the last book and chapter you’ve read.')+'</div></div>'+
   sectionBody(journeys.map(j=>journeyRow(j)).join('')+'<p class="fine note">The paths between events are approximate. Chapters are numbered in reading order, starting with 1 after the prologue.</p>','list-body')
 }
 function askReading(j){
   const choice=reading||1,limit=reading?chapter:999;
   const html='<p>Choose the last chapter you’ve read. The route includes events up to that point in publication order.</p>'+
   '<div class="booklist">'+selectBook(choice,true)+'<div id="modalChapters">'+selectChapter(choice,limit,true)+'</div></div>'+
   '<div class="fine" id="gateHint" aria-live="polite"></div><div class="actions">'+button('reveal.'+j.id,'Show journey','journeys','primary')+button('dismissDialog','Cancel')+'</div>';
   openDialog(nice(j.name),html);
   const refresh=()=>{
     const b=Number(get('modalProgress').value),ch=Number(get('modalChapter').value);
     const first=j.stops[0],ready=first.book<b||first.book===b&&first.chapter<=ch;
     modal.querySelector('[data-do^="reveal."]').disabled=!ready;
     get('gateHint').textContent=ready?'Chapter 1 follows the prologue.':'No stops are available at this reading limit.'
   };
   get('modalProgress').onchange=()=>{
    get('modalChapters').innerHTML=selectChapter(Number(get('modalProgress').value),999,true);
    get('modalChapter').onchange=refresh;refresh()
   };
   get('modalChapter').onchange=refresh;refresh()
 }
 function createRoute(j,index=0){
  const stops=j.stops.filter(safe).map(s=>({...s,...(s.id?byId.get(s.id):{})}));
  const points=stops.map(s=>s.xy);
  const legs=points.map((pt,i)=>{
   if(!i)return [pt];
   const anchors=[points[i-1],...(stops[i].via||[]),pt],out=[anchors[0]];
   for(let k=1;k<anchors.length;k++){
    const p=anchors[k-1],q=anchors[k],n=Math.ceil(distance(p,q)/.125);
    for(let j=1;j<=n;j++)out.push([mix(p[0],q[0],j/n),mix(p[1],q[1],j/n)])
   }
   return out
  });
  opt.journey={stops,points,legs,index:clamp(index,0,stops.length-1)};
  opt.active=null;
 }
 function launchRoute(j,chain=false){
  if(!safe(j.stops[0]))return askReading(j);
  if(!current||current.tab!=='journeys'){show('journeys');chain=true}
  show('route',{j,tab:'journeys',index:0},chain);
  wholeRoute()
 }
 function fullRouteBounds(){
   return view.fit(opt.journey.legs.flat(),mapSpace(mobile()?4:20),view.s.tilt<1?0:17,0,Math.max(7,mobile()?14:8))
 }
 function wholeRoute(){
   stopPlayback();
   view.fly(fullRouteBounds(),1150);
   current.full=true;redraw()
 }
 function routeView(){
  const r=opt.journey,i=r.index,j=current.j,s=r.stops[i];
  const start=r.stops[0].name,end=r.stops.at(-1).name;
  const steps=r.stops.map((p,k)=>'<button class="step '+(k===i?'picked':k<i?'passed':'')+'" data-do="stop.'+k+'" '+(k===i?'aria-current="step"':'')+'><span>'+(k+1)+'</span><span>'+nice(p.name)+'</span><small>'+ref(p)+'</small></button>').join('');
  const playback='<div class="player">'+tool('before','Previous stop','prevStep','quiet',17)+tool('play',auto?'Pause journey':'Play journey',auto?'pause':'play','goldplay',16)+tool('after','Next stop','nextStep','quiet',17)+
   '<div class="spacer"></div>'+button('routeMap','Full route','places','basic small')+'</div>';
  const note='<div class="stop-note">'+eyebrow('Stop '+(i+1)+' of '+r.stops.length+' <span class="diamond">◆</span> '+ref(s))+'<button class="stop-link" data-do="focusStop">'+nice(s.name)+icon('target',17)+'</button><p>'+nice(s.note)+'</p></div>';
  const sole=r.stops.length===1;
  const picker='<div class="through"><button data-do="journeysList">'+icon('book',17)+readingLabel()+icon('down',15)+'</button>'+(s.id?'<button class="stop-entry" data-do="entry.'+s.id+'">Place details</button>':'<span>Approximate path</span>')+'</div>';
  return top(nice(j.name))+'<div class="route-flow"><div class="journey-tools">'+picker+note+
    (sole?'<div class="single">One stop at this reading limit.</div>':playback)+
    (!sole?'<input id="scrub" aria-label="Journey stop" type="range" min="0" max="'+(r.stops.length-1)+'" value="'+i+'" step="1">':'')+'</div>'+
    sectionBody(steps,'steps')+'</div>'
 }
 function trackStep(){
  const flow=pane.querySelector('.route-flow');if(flow&&flow.scrollHeight>flow.clientHeight)flow.scrollTop=0;
  const active=pane.querySelector('.step.picked'),list=pane.querySelector('.steps');
  if(!active||!list)return;
  if(active.offsetTop<list.scrollTop+7||active.offsetTop+active.offsetHeight>list.scrollTop+list.clientHeight-4)list.scrollTop=Math.max(0,active.offsetTop-list.clientHeight*.35);
 }
 function journeyTo(index,byAuto=false,slow=true){
   if(!byAuto)stopPlayback();
   const r=opt.journey;
   index=clamp(index,0,r.stops.length-1);
   const prev=r.index;r.index=index;current.index=index;current.full=false;
   const scroll=pane.querySelector('.steps')?.scrollTop||0;
   rerender();if(pane.querySelector('.steps'))pane.querySelector('.steps').scrollTop=scroll;
   trackStep();
   let s;
   const dest=r.points[index],a=r.points[prev],gap=distance(dest,a),small=mobile();
   if(byAuto&&gap<11&&gap>1.45){
    s=view.fit(r.legs[index],mapSpace(13),view.s.tilt<1?0:31,0,small?14:9)
   }else{
    s=view.focus(dest,mapSpace(),gap>14?15:9,view.s.tilt<1?0:39,0)
   }
   view.fly(s,slow?Math.min(1680,975+gap*18):290,slow);
   redraw()
 }
 function play(){
  if(auto){stopPlayback();return}
  const r=opt.journey;
  if(r.index===r.stops.length-1)r.index=0;
  const step=()=>{
   if(!opt.journey||!auto||current.kind!=='route')return;
   if(document.hidden){stopPlayback();return}
   if(r.index===r.stops.length-1){stopPlayback();return}
   journeyTo(r.index+1,true);
   if(r.index===r.stops.length-1)stopPlayback();
   else auto=setTimeout(step,5100)
  };
  auto=setTimeout(step,3100);
  journeyTo(r.index,true)
 }
 function measurement(){
  const points=opt.ruler.points;let sum=0;
  const rows=points.map((p,i)=>{
   const length=i?distance(p.xy,points[i-1].xy):0;sum+=length;
   return '<div class="waypoint"><span class="round">'+(i+1)+'</span><span class="point-name">'+nice(p.name)+'</span><span class="fine">'+(i?format(length):'Start')+'</span>'+tool('removePoint.'+i,'Remove point '+(i+1),'close','quiet',17)+'</div>'
  }).join('');
  return top('Measure',button('units',opt.unit,'','unit-swap'))+sectionBody('<div class="total">'+eyebrow('Approximate distance')+'<strong>'+format(sum)+'</strong></div>'+
   '<div class="instruction">'+(points.length?'Add another stop on the map or use search.':'Tap anywhere on the map or search for a starting place.')+'</div>'+rows+
   '<div class="actions">'+button('undoPoint','Undo','undo')+button('clearPoints','Clear route','close')+'</div>'+
   '<div class="fine note">Distances follow straight segments on the chart. The scale uses the Wall’s 300-mile length. Terrain and detours are excluded.</div>','inside')
 }
 function addPoint(xy,p){
   if(!opt.ruler)return;
   const points=opt.ruler.points;
   if(points.length&&distance(points.at(-1).xy,xy)<.004)return;
   if(!p){
     const nearest=places.filter(p=>!p.area).map(p=>[p,distance(p.xy,xy)]).sort((a,b)=>a[1]-b[1])[0];
     const name=districts[terrain.district(...xy)];
     p={name:nearest[1]<.5?'Near '+nearest[0].name:name||(!terrain.at(...xy)?'Open water':'Map point')}
   }
   points.push({xy,name:p.name});opt.ruler.trace=null;rerender();
   if(!collapsed){
    const rows=pane.querySelectorAll('.waypoint'),parent=pane.querySelector('.scroll');
    if(rows.length>2)parent.scrollTop=Math.max(0,rows[rows.length-1].offsetTop-parent.clientHeight+112);
   }
   redraw()
 }
 function rerender(){
  if(!current)return;
  const {kind,p,h}=current;
  const old=pane.querySelector('.scroll')?.scrollTop||0;
  const focused=pane.contains(document.activeElement)?document.activeElement?.dataset.do:null;
  pane.innerHTML=({
    place:()=>viewCard(p),places:explore,houses:housesView,house:()=>houseView(h),
    layers:layerView,saved:savedView,journeys:journeysView,route:routeView,measure:measurement
  })[kind]();
  const title=pane.querySelector('h2')?.textContent||'Atlas';
  pane.setAttribute('aria-label',title);
  const scroll=pane.querySelector('.scroll');if(scroll)scroll.scrollTop=old;
  pane.classList.remove('card-scrolled');
  if(kind==='place'&&scroll&&p.art!=null){
   const shade=()=>pane.classList.toggle('card-scrolled',scroll.scrollTop>60);
   shade();scroll.addEventListener('scroll',shade,{passive:true});
  }
  if(kind==='route'){
    const r=opt.journey;pane.querySelector('[data-do=before]')?.toggleAttribute('disabled',r.index===0);
    pane.querySelector('[data-do=after]')?.toggleAttribute('disabled',r.index===r.stops.length-1)
  }
  if(kind==='measure'){
   pane.querySelectorAll('[data-do=undoPoint],[data-do=clearPoints]').forEach(b=>b.disabled=!opt.ruler.points.length);
  }
  if(focused)Array.from(pane.querySelectorAll('[data-do]')).find(b=>b.dataset.do===focused)?.focus({preventScroll:true});
  redraw()
 }
 function openDialog(title,html,css=''){
   if(modal.open)modal.close();
   modal.className='glass '+css;
   modal.innerHTML='<div class="panel-head"><h2>'+title+'</h2>'+tool('dismissDialog','Close dialog','close','quiet')+'</div><div class="scroll inside">'+html+'</div>';
   modal.setAttribute('aria-label',title);
   modal.showModal()
 }
 function controls(){
   const keys=[['Visit landmarks','Open 3D landmarks or press L. At a featured site, zoom beyond the nearest map scale to enter.'],['Move across the map','Drag or use the arrow keys'],['Zoom','Scroll, pinch or press + and −'],['Rotate','Right-drag sideways, twist with two fingers or press Q and E'],['Tilt','Right-drag vertically, slide two fingers together or press W and S'],['Inset map','Press M or enable it in Layers'],['Face north','Tap the compass or press N'],['Overhead or 3D','Tap the 3D or 2D control or press 3'],['Reset the view','Tap the dragon or press H'],['Search','Press /'],['Close a panel','Press Esc']];
   const tips=keys.map(([a,b])=>'<div><dt>'+a+'</dt><dd>'+b+'</dd></div>').join('');
   openDialog('Map controls','<dl class="keys">'+tips+'</dl><div class="actions">'+button('copyView','Copy this view','link','primary')+button('about','About','info')+'</div>')
 }
 function about(){
   const credit='<p>The geography adapts the work of cadaei, theMountainGoat and Tear, with contributions from Werthead and Other-in-Law. '+external('https://github.com/mapbox/GOT-Inspired-Map/tree/master/GoTRelease','Original map data')+' · '+external('https://creativecommons.org/licenses/by-nc-sa/3.0/','CC BY-NC-SA 3.0')+'. The east draws on '+external('https://awoiaf.westeros.org/index.php/File:The_Known_World_-_Coordinates.svg','Abjiklam’s Known World')+' and the geography of '+external('https://www.fantasticmaps.com/2013/03/official-world-map-of-a-song-of-ice-and-fire/','The Lands of Ice and Fire')+'. Abjiklam’s chart and this geographic adaptation are available under '+external('https://creativecommons.org/licenses/by-nc-sa/4.0/','CC BY-NC-SA 4.0')+'.</p>';
   const text='<div class="about-brand"><img width="52" height="52" src="art/dragon.webp" alt="">'+eyebrow('A Song of Ice and Fire')+'</div>'+
    '<p class="legend">A reader’s atlas of George R. R. Martin’s world. Explore '+places.length+' places and follow '+journeys.length+' journeys through the first five novels.</p>'+
    '<div class="actions">'+button('controls','Map controls','settings','primary')+button('copyView','Copy this view','link')+'</div>'+
    section('Reading without spoilers')+'<p>Place entries describe the world at the opening of the novels or earlier. Set the last chapter you have read in Journeys. Chapter 1 follows the prologue. Your limit includes the selected chapter and earlier books in publication order. The last two novels overlap in time. External references may contain later events.</p>'+
    section('Reading the map')+'<p>Gold dots mark settlements and landmarks. The castles, ships and mountains are enlarged to make them easier to recognize. The political layer shows traditional regions at the start of the novels. A shield marks a house’s seat, including Dragonstone as the historic home of the exiled Targaryens.</p>'+
    '<p>This fan chart extends from the Sunset Sea to Asshai and Ulthos. Its eastern coastlines are a reconstruction. Elevations, paths between journey stops and many positions are estimates. The distance tool scales the chart using the '+external(wiki('Wall'),'300-mile Wall')+'.</p>'+
    section('Landmarks and films')+'<p>Visit nine places at close range. Double-click a surface to approach it, or use a thumbnail to move to a named viewpoint. Original models and films interpret the books. Heights, distances and architectural details are approximate. Panoramas are AI-created illustrations. Films on other sites may reveal later events.</p>'+
    audioCredit+section('Sources and credits')+
    '<p>Inspired by '+external('https://quartermaester.info/','Quartermaester')+'. Place notes and journeys draw on the novels and '+external('https://awoiaf.westeros.org/index.php/Main_Page','A Wiki of Ice and Fire')+'. '+button('references','Journey references','','source-link')+'.</p>'+credit+
    '<p>Changes include projection, added sites, corrections, relief, artwork, type, house overlays and travel paths. The landscape illustrations and heraldry are original interpretations created with AI.</p>'+
    '<p class="fine">An unofficial, noncommercial fan project. A Song of Ice and Fire, its world, locations and characters © George R. R. Martin. No affiliation or endorsement is implied.</p>'+
    '<p class="fine">Built with '+external('three-license.txt','Three.js')+' · '+external('fonts/garamond-licence.txt','EB Garamond')+' · '+external('fonts/cinzel-licence.txt','Cinzel')+' · '+external('fonts/source-licence.txt','Source Sans 3')+'.</p>';
   openDialog('The Known World',text,'about-modal')
 }
 function references(){
   const sources=journeys.map(j=>{
    const stops=j.stops.filter(safe);
    if(!stops.length)return '';
    return '<details><summary>'+nice(j.name)+'</summary>'+stops.map((s,i)=>{
     const title=books[s.book]+'-'+(s.chapter===0?'Prologue':([3,5].includes(s.book)&&s.chapter===totals[s.book]?'Epilogue':'Chapter '+s.chapter));
     return '<div class="citation"><span>'+nice(s.name||byId.get(s.id).name)+'</span>'+external(wiki(title),ref(s))+'</div>'
    }).join('')+'</details>'
   }).join('');
   const blurb=reading?'Showing references through '+readingLabel()+'. The chapter listed is when the note can be shown. Some journeys are recounted later or reconstructed from the maps.':'Choose a reading limit in Journeys to see chapter references for individual stops.';
   openDialog('Journey references','<p>'+blurb+'</p><p class="fine">External pages may contain spoilers beyond your limit. '+external(wiki('Chapters'),'Full chapter index')+'.</p><div class="citations">'+sources+'</div><div class="actions">'+button('about','About the atlas','info')+'</div>')
 }
 function searchAtlas(){
   const q=clean(query.value),sort=(a,b)=>a.score-b.score||alpha(a,b);
   function score(name){
    const n=clean(name);
    if(n===q||front(n.replace(/^the /,'The '))===q)return 0;
    if(n.startsWith(q)||n.startsWith('the '+q))return 1;
    if(n.includes(' '+q))return 2;
    if(n.includes(q))return 3;
    if(q.length>=4&&(Math.abs(n.length-q.length)<3||n.startsWith('the '))&&shortDistance(n.replace(/^the /,''),q)<=(q.length>6?2:1))return 6;
    return 20
   }
   const onMap=places.map(p=>{
    let value=score(p.name);
    if(p.alias)value=Math.min(value,score(p.alias)+.25);
    if(p.wiki)value=Math.min(value,score(p.wiki)+.3);
    if(p.house)value=Math.min(value,score(p.house)+3,score('House '+p.house)+3);
    if(p.region)value=Math.min(value,score(p.region)+8);
    return {name:p.name,score:value+(p.rank-1)*.12,render:()=>placeRow(p)}
   });
   const lineages=houses.map(h=>({name:h.name,score:Math.min(score(h.name),score('House '+h.name),score(h.sigil)+.4),render:()=>houseRow(h)}));
   const paths=journeys.map(j=>({name:j.name,score:score(j.name)+.1,render:()=>journeyRow(j)}));
   const items=(opt.ruler?onMap:[...onMap,...lineages,...paths]).filter(x=>x.score<13).sort(sort).slice(0,38);
   const recent=load('recent',[]).filter(id=>byId.has(id)).slice(0,3);
   let html='';
   if(q.length){
    html=items.length?items.map(x=>x.render()).join(''):'<div class="no-match">No matches for “'+escape(query.value.slice(0,48))+'”. Try a shorter name.</div>'
   }else{
    if(recent.length)html+=section('Recent')+recent.map(id=>placeRow(byId.get(id))).join('');
    html+=section('Popular places')+favorites.slice(0,recent.length?4:6).filter(n=>!recent.includes(names.get(n).id)).map(n=>placeRow(names.get(n))).join('');
   }
   search.innerHTML=html;ix=-1;query.removeAttribute('aria-activedescendant');
   for(const [i,b] of Array.from(search.querySelectorAll('button')).entries()){b.id='suggestion-'+i;b.tabIndex=-1}
   search.scrollTop=0;search.hidden=false;
   query.setAttribute('aria-expanded','true');document.body.classList.add('searching');
 }
 query.addEventListener('focus',()=>{
  searchScroll=pane.querySelector('.scroll')?.scrollTop||0;stopPlayback();searchAtlas()
 });
 query.addEventListener('input',searchAtlas);
 query.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.preventDefault();dismiss();return}
   if(e.key==='Tab'){dismiss();return}
   const all=[...search.querySelectorAll('button')];
   if(!all.length)return;
   if(e.key==='Enter'){
    e.preventDefault();all[ix<0?0:ix].click()
   }
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault();ix=(ix<0?(e.key==='ArrowDown'?0:all.length-1):(ix+(e.key==='ArrowDown'?1:-1)+all.length)%all.length);
    all.forEach((b,k)=>b.classList.toggle('lit',k===ix));
    all[ix].scrollIntoView({block:'nearest'});query.setAttribute('aria-activedescendant',all[ix].id);
   }
 });
 document.addEventListener('pointerdown',e=>{if(!search.hidden&&!e.target.closest('.mast'))dismiss()});
 pane.addEventListener('change',e=>{
  if(e.target.id==='progress'){
   setReading(Number(e.target.value));rerender();get('progress').focus({preventScroll:true})
  }
  if(e.target.id==='chapter'){
   setReading(reading,Number(e.target.value));rerender();get('chapter').focus({preventScroll:true})
  }
  if(e.target.id==='scrub'&&opt.journey){
   const refocus=document.activeElement===e.target;journeyTo(Number(e.target.value),false,false);
   if(refocus)get('scrub')?.focus({preventScroll:true})
  }
  if(e.target.id==='where'){
   browseFilter=e.target.value;rerender();get('where').focus({preventScroll:true});
  }
 });
 pane.addEventListener('input',e=>{
  if(e.target.id==='incline'){
    view.turn(view.s.bearing,Number(e.target.value),0);
    get('degrees').value=e.target.value+'°';redraw()
  }
  if(e.target.id==='scrub'){
   stopPlayback();
   const i=Number(e.target.value),step=opt.journey?.stops[i];if(!step)return;
   e.target.setAttribute('aria-valuetext',(i+1)+' · '+step.name);
   pane.querySelectorAll('.step').forEach((b,k)=>b.classList.toggle('preview',k===i));
   const preview=pane.querySelector('.step.preview'),list=pane.querySelector('.steps');
   if(preview)list.scrollTop=preview.offsetTop-list.clientHeight*.35;
  }
 });
 modal.addEventListener('click',e=>{
  if(e.target===modal){const a=modal.getBoundingClientRect();if(e.clientX<a.left||e.clientX>a.right||e.clientY<a.top||e.clientY>a.bottom)modal.close()}
 });
 function toOverview(kind){
  const pts={world:[[.9,54],[151,-46],[1,-46],[151,47]],west:[[4,41],[27,-11.5],[26,40],[5,-11]],east:[[29,24],[148,-22],[29,-21],[148,31]]}[kind];
  const top=view.s.tilt<1?0:kind==='world'?12:23;
  close();view.fly(kind==='west'?view.home():view.fit(pts,mapSpace(2),top),1200)
 }
 function command(cmd,b){
   if(visitsUI.action(cmd))return;
   if(flight.handle(cmd))return;
   if(cmd==='airStart'||cmd==='airPlace'){flight.launch(cmd==='airPlace'?current.p:null);return}
   const [k,arg,arg2]=cmd.split('.');
   const searchSource=search.contains(b);
   if(k==='close'){close();return}
   if(k==='cancelSearch'){dismiss();return}
   if(k==='back'){back();return}
   if(k==='fold'){collapsed=!collapsed;pane.classList.toggle('folded',collapsed);if(current.kind==='route')wholeRoute();
    else if(current.kind==='houses')frameHouses();else if(current.kind==='house')frameHouse(current.h);
    return}
   if(k==='dismissDialog'){modal.close();return}
   if(k==='controls'){controls();return}
   if(k==='about'){about();return}
   if(k==='references'){references();return}
   if(k==='copyView'){copy(viewHash());return}
   if(k==='place'){
    const p=byId.get(arg);if(!p)return;
    const recent=load('recent',[]);save('recent',[arg,...recent.filter(x=>x!==arg)].slice(0,4));
    const measuring=!!opt.ruler;
    toPlace(p,!!current&&!measuring&&!searchSource);
    if(measuring&&searchSource){
      if(opt.ruler.points.length>1)view.fly(view.fit(opt.ruler.points.map(p=>p.xy),mapSpace(14),view.s.tilt<1?0:20,0,8));
      else focusPlace(p)
    }
    return
   }
   if(k==='house'){toHouse(houses.find(h=>h.name===arg),!!current&&!searchSource);return}
   if(k==='picture'){artDialog(current.p);return}
   if(k==='copyPlace'){copy('place/'+current.p.id);return}
   if(k==='copyHouse'){copy('house/'+current.h.name.toLowerCase());return}
   if(k==='focus'){
    const p=current.p;close();focusPlace(p,680);return
   }
   if(k==='bookmark'){
    const remove=saved.includes(arg);
    if(remove)saved.splice(saved.indexOf(arg),1);else saved.unshift(arg);
    save('saved',saved);notify(remove?'Removed from saved places':'Saved on this device');rerender();return
   }
   if(k==='browse'){
    current.section=arg;browseFilter='';rerender();pane.querySelector('.scroll').scrollTop=0;return
   }
   if(k==='surprise'){
    const group=places.filter(p=>!p.area&&p.rank<=4);toPlace(group[Math.floor(Math.random()*group.length)],true);return
   }
   if(['west','east','world'].includes(k)){toOverview(k);return}
   if(k==='layer'){
    opt[arg]=!opt[arg];saveOptions();
    if(opt[arg]&&view.s.tilt<1&&(arg==='buildings'||arg==='ships'))c.flat();
    if(opt[arg]&&arg==='ships'&&!opt.buildings){opt.buildings=true;saveOptions()}
    if(!opt[arg]&&arg==='buildings')opt.ships=false;
    if(opt[arg]&&arg==='regions'&&!opt.labels){opt.labels=true;saveOptions()}
    if(!opt[arg]&&arg==='labels')opt.regions=false;
    if(arg==='buildings'||arg==='labels')saveOptions();
    return
   }
   if(k==='defaults'){Object.assign(opt,baseOptions);saveOptions();notify('Default layers restored');return}
   if(k==='path'){dismiss();launchRoute(journeys.find(j=>j.id===arg),true);return}
   if(k==='reveal'){
    const j=journeys.find(t=>t.id===arg);
    setReading(Number(get('modalProgress').value),Number(get('modalChapter').value));
    modal.close();launchRoute(j,true);return
   }
   if(k==='visit'){
    const j=journeys.find(t=>t.id===arg),index=Number(arg2);
    if(!j||!j.stops[index]||!safe(j.stops[index]))return;
    show('route',{j,tab:'journeys',index},true);journeyTo(index);return
   }
   if(k==='entry'){
    const p=byId.get(arg);if(p)toPlace(p,true);return
   }
   if(k==='journeysList'){show('journeys');return}
   if(k==='stop'){journeyTo(Number(arg));return}
   if(k==='play'){play();return}
   if(k==='focusStop'){journeyTo(opt.journey.index);return}
   if(k==='before'){journeyTo(opt.journey.index-1);return}
   if(k==='after'){journeyTo(opt.journey.index+1);return}
   if(k==='routeMap'){wholeRoute();return}
   if(k==='fromHere'){
    const p=current.p;show('measure');addPoint(p.xy,p);
    view.fly(view.focus(p.xy,mapSpace(),Math.max(15,view.s.size),view.s.tilt<2?0:19));return
   }
   if(k==='removePoint'||k==='undoPoint'||k==='clearPoints'){
    const pts=opt.ruler.points;
    if(k==='clearPoints')pts.length=0;
    else if(k==='undoPoint')pts.pop();
    else pts.splice(Number(arg),1);
    opt.ruler.trace=null;rerender();return
   }
   if(['places','houses','journeys','layers','saved','measure'].includes(k)){
    if(current?.tab===k&&k===current?.kind){close();return}
    show(k);
    if(k==='houses')frameHouses();
    if(k==='measure'&&view.s.tilt>20)view.turn(view.s.bearing,18);
    return
   }
 }
 function tap(p,xy){
   if(flight.on()){flight.pause(true);return true}
   if(opt.ruler){addPoint(p?.xy||xy,p?.xy?p:null);return true}
   if(p?.kind==='stop'&&opt.journey){journeyTo(p.index);return true}
   if(p?.kind==='house'){toHouse(houses.find(h=>h.name===p.house),current?.kind==='houses');return true}
   if(opt.journey)return true;
   if(p?.id){
     if(p.id===opt.active&&sequence.includes(p.id)&&view.s.size<9.1){visitsUI.show(view.allow3d?'scene':'panorama',p.id);return true}
     const recent=load('recent',[]);save('recent',[p.id,...recent.filter(x=>x!==p.id)].slice(0,4));
     toPlace(p,!!current&&['places','saved','house'].includes(current.kind));return true
   }
   if(current&&['place','house','saved'].includes(current.kind)){close();return true}
   if(!current||current.kind==='houses'){
    const d=districts[terrain.district(...xy)],h=houses.find(t=>t.region===d);
    if((opt.political||current?.kind==='houses')&&h){toHouse(h,current?.kind==='houses');return true}
    if(d&&names.has(d)&&opt.political){toPlace(names.get(d));return true}
   }
   return false
 }
 function key(e){
  if(flight.key(e))return true;
  if(flight.on())return false;
  if(e.key==='Escape'){
    if(!search.hidden)dismiss();else if(current)close();else return false;return true
  }
  if(e.key==='/'&&document.activeElement!==query){query.focus();query.select();return true}
  if(e.target===query||/SELECT|INPUT/.test(e.target.tagName))return false;
  if(e.key==='?'){controls();return true}
  if(e.key.toLowerCase()==='l'){visitsUI.show('landmarks');return true}
  if(e.key===' '&&opt.journey&&!e.target.closest('button')){play();return true}
  if(opt.journey&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
   journeyTo(opt.journey.index+(e.key==='ArrowRight'?1:-1));return true
  }
  return false
 }
 function restore(){
  if(visitsUI.route(...location.hash.slice(1).split('/')))return;
  if(flight.on())flight.exit(false,true);
  if(!location.hash){close();return}
  const [kind,id]=location.hash.slice(1).split('/');
  if(kind==='place'&&byId.has(id)){
    const p=byId.get(id);show('place',{p,tab:'places'});focusPlace(p,0)
  }else if(kind==='house'){
    const h=houses.find(t=>t.name.toLowerCase()===id);if(h)toHouse(h)
  }else if(kind==='map'&&id){
    const vals=id.split(',').map(Number);
    if(vals.length===6&&vals.every(Number.isFinite)){
     const [x,y,size,tilt,bearing,z]=vals;if(current)close();setHash('map/'+id);view.stop();view.set({x,y,size,tilt,bearing,z:clamp(z,0,3)})
    }
  }
 }
 function resize(){
  if(visitsUI.open()){visitsUI.resize();return}
  if(flight.on())return flight.resize();
  if(collapsed&&!mobile()){collapsed=false;pane.classList.remove('folded')}
  if(current?.kind==='place')focusPlace(current.p,0);
  if(opt.journey&&current.full)view.set(fullRouteBounds());
  if(current?.kind==='houses')frameHouses();
  else if(current?.kind==='house')frameHouse(current.h);
  redraw()
 }
 window.addEventListener('hashchange',restore);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopPlayback();flight.pause()}});
 return {visiting:visitsUI.open,cue:visitsUI.cue,deep:visitsUI.deep,frame:flight.frame,ready:restore,command,key,tap,saveOptions,onMove:()=>{if(flight.on())flight.pause(true);stopPlayback();if(get('incline')){get('incline').value=Math.round(view.s.tilt);get('degrees').textContent=Math.round(view.s.tilt)+'°'}},reset:()=>close(),dismiss,resize,updateUnits:()=>{if(current?.kind==='place'||opt.ruler)rerender()}}
}
