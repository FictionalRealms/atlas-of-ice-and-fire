import {visits} from './index.js';
import {captionFilm} from './captions.js';
import {optics} from './optics.js';
import {icon,nice,escape} from '../icons.js';
import {clamp,reduced} from '../view.js';
import {sequence,cuts,colourNotes,locationFor,cover,imageOf,fileOf,stillOf,filmLinks,filmsFor,selection,warning,audioCredit} from './catalogue.js';

const act=(key,text,art='',cls='',label='',extra='')=>'<button type="button" data-trip="'+key+'" class="'+cls+'"'+(label?' title="'+escape(label)+'" aria-label="'+escape(label)+'"':'')+extra+'>'+(art?icon(art,19):'')+text+'</button>';
const tool=(key,label,art,css='',extra='')=>act(key,'',art,'orb '+css,label,extra);
const valid=id=>sequence.includes(id);
const modes=['scene','panorama','film'];
const isList=m=>m==='landmarks'||m==='films';
const id2=n=>String(n).padStart(2,'0');
const markup=`<section id="collections" class="scroll" hidden></section>
 <div id="experience" hidden>
  <div id="vista" tabindex="0" role="group" aria-label="Explore the scene">
   <img id="landscape" alt="" hidden draggable="false">
  </div>
  <div id="theatre" hidden></div>
  <div id="ambience" hidden></div>
  <div id="floorwash"></div>
  <nav id="scene-pins" aria-label="Places in this scene" hidden></nav>
  <header id="vista-head"></header>
  <div id="vista-side" class="v-controls"></div>
  <div id="vista-foot"></div>
  <div id="instructions"></div>
  <div id="veil" hidden><canvas id="approach" aria-hidden="true" width="2" height="2"></canvas><div class="veil-load"><span class="spinner"></span><span>Preparing the view</span></div></div>
  <button id="return-controls" data-trip="show" class="orb" title="Show controls" aria-label="Show controls" hidden></button>
 </div>
 <div id="aux-sheet" hidden></div>
 <div class="trip-message" role="status" hidden></div>`;
const spotName=id=>id==='asshai'?'Asshai':visits[id].title;
const filmArt=id=>'<img src="'+fileOf(id,'webp')+'" alt="" draggable="false">';
export function createVisits(c,hooks){
 const {get,opt,view,byId,redraw,modal,pane}=c;
 const panel=document.createElement('dialog');
 panel.id='voyage';panel.setAttribute('aria-label','Landmarks');panel.innerHTML=markup;
 document.body.append(panel);
 const list=get('collections'),room=get('experience'),heading=get('vista-head'),side=get('vista-side'),foot=get('vista-foot'),veil=get('veil'),sheet=get('aux-sheet');
 const theater=get('theatre'),host=get('vista'),land=get('landscape'),guide=get('instructions'),msg=panel.querySelector('.trip-message'),ret=get('return-controls');
 const extra=get('enter-here'),gallery=get('visit-world');
 const sound=new Audio();sound.preload='none';sound.loop=true;
 get('ambience').append(sound);
 let id='',mode='',index=0,origin='',fromList='',scrollTop=0,stopResume=false,hasEntry=false,putBack=null;
 let captioned=false,quiet=true,video=null,previewTimer,toastTimer,soundId='',soundTicket=0,startId=0,holdTimer=null,panPointer=null,firstHash='',fallback=false;
 let anchorKey='',shot=0,veilTimer,playlist=false,resumeOnDismiss=false;
 const enabled=()=>view.allow3d&&!fallback&&!!c.renderer();
 const primary=()=>enabled()?'scene':'panorama';
 const immerse=optics(c,host,land,(type,err)=>{
  if(type==='error'){
   console.warn('Landmark view',err?.message||err);
   fallback=true;
   show('panorama',id,index);
   toast('3D is unavailable on this device. The panorama and film are ready.',5000)
  }else if(type==='ready'){
   if(mode==='scene')controls();
   room.classList.add('arrived');
   if(mode==='scene'&&!reduced.matches&&opt.motion){
    veil.classList.add('dissolve');veilTimer=setTimeout(clearVeil,553)
   }else clearVeil()
   hint()
  }else if(type==='outside'){
   toast('Zoom out or turn to see nearby place names.')
  }else if(type==='use'){
   guide.classList.remove('visible');clearTimeout(previewTimer)
  }
 });
 gallery.classList.toggle('flat-place',!view.allow3d);
 const galleryCallout='<span class="scene-intro">'+icon(view.allow3d?'cube':'panorama',21)+'<span>'+(view.allow3d?'3D landmarks':'Landmarks')+'<small>Panoramas &amp; short films</small></span></span><span class="scene-next">'+icon('next',17)+'</span>';
 gallery.innerHTML=cover('winterfell','cover-glimpse')+galleryCallout;
 function toast(text,ms=2500){
  clearTimeout(toastTimer);msg.textContent=text;msg.hidden=false;
  toastTimer=setTimeout(()=>msg.hidden=true,ms)
 }
 function hint(){
  clearTimeout(previewTimer);
  const touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0&&innerWidth<1010;
  guide.innerHTML=mode==='scene'?(touch?'Drag to orbit · Pinch to zoom · Double-tap to approach':'Drag to orbit · Scroll to zoom · Double-click a detail'):(touch?'Drag to look around · Pinch to zoom':'Drag to look around · Scroll to zoom');
  guide.classList.add('visible');previewTimer=setTimeout(()=>guide.classList.remove('visible'),4600)
 }
 function setLink(){
  const hash=isList(mode)?mode:mode+'/'+id+(mode==='scene'&&index?'/'+(index+1):mode==='film'&&playlist?'/all':'');
  hooks.setHash(hash)
 }
 function open(external=false){
  if(panel.open)return;
  putBack=document.activeElement;
  if(modal.open)modal.close();
  hooks.prepare();
  origin=external?'':location.hash.slice(1);
  firstHash=external?'direct':'';
  fromList='';scrollTop=0;hasEntry=false;
  if(!external){
   try{history.pushState({landmark:true},'',location.href);hasEntry=true}catch{}
  }
  document.body.classList.add('visiting');
  panel.showModal();
  opt.hot=null;
 }
 function soundButton(){
  const b=heading.querySelector('[data-trip="sound"]');
  if(b){
   const label=quiet?'Turn sound on':'Mute sound';
   b.setAttribute('aria-label',label);b.title=label;b.setAttribute('aria-pressed',String(!quiet));
   b.innerHTML=icon(quiet?'silent':'sound',19)
  }
 }
 function synchronize(){
  const n=++soundTicket;
  soundButton();
  if(quiet||isList(mode)||!panel.open||document.hidden){
   sound.pause();if(video)video.muted=true;return
  }
  if(mode==='film'){
   sound.pause();
   if(video){video.muted=false;if(video.volume===0)video.volume=1}
   return
  }
  if(soundId!==id){soundId=id;sound.src=fileOf(id,'m4a')}
  sound.volume=.86;
  sound.play()?.catch(()=>{
   if(n!==soundTicket)return;
   quiet=true;soundButton();toast('Tap the sound control to listen.')
  })
 }
 function clearVeil(){
  clearTimeout(veilTimer);veil.hidden=true;veil.className='';
  const copy=get('approach');copy.width=copy.height=2
 }
 function resetMedia(full=true){
  clearVeil();resumeOnDismiss=false;
  clearTimeout(previewTimer);clearTimeout(holdTimer);guide.classList.remove('visible');msg.hidden=true;
  if(full||mode==='film'){sound.pause();soundTicket++}
  if(video){
   const former=video;video=null;former.pause();former.removeAttribute('src');former.load();theater.replaceChildren()
  }
  sheet.hidden=true;
  retreat(false)
 }
 function leave({routed=false,focus=false}={}){
  if(!panel.open)return;
  ++startId;
  const target=id;
  resetMedia();immerse.close();
  sound.removeAttribute('src');soundId='';sound.load();
  document.body.classList.remove('visiting');
  panel.close();list.innerHTML='';heading.innerHTML='';side.innerHTML='';foot.innerHTML='';
  room.hidden=true;list.hidden=true;land.removeAttribute('src');
  mode='';id='';fromList='';playlist=false;
  if(!routed){
   const next=focus&&target||firstHash==='direct'&&target;
   if(hasEntry&&!next&&history.length>1){
    stopResume=true;
    history.back();
    setTimeout(()=>{stopResume=false},260)
   }else hooks.setHash(origin);
   if(next)hooks.place(next);
   else putBack?.focus?.({preventScroll:true})
  }
  hasEntry=false;putBack=null;redraw()
 }
 function retreat(value){
  room.classList.toggle('bare',value);ret.hidden=!value;
  if(value){
   host.focus({preventScroll:true});
   ret.innerHTML=icon('eye',21);
   ret.classList.remove('faded');
   clearTimeout(holdTimer);holdTimer=setTimeout(()=>ret.classList.add('faded'),1450)
  }
 }
 function actionList(selected){
  return '<nav class="vista-tabs" aria-label="View type">'+[
   ['scene','3D','cube'],['panorama','Panorama','panorama'],['film','Film','play']
  ].filter(([m])=>m!=='scene'||enabled()).map(([m,t,i])=>act(m,t,i,'switch-view','', ' aria-pressed="'+(selected===m)+'"')).join('')+'</nav>'
 }
 function collection(kind){
  const movie=kind==='films';
  const selected=movie?'film':primary();
  list.hidden=false;room.hidden=true;
  panel.setAttribute('aria-label',movie?'Films':'Landmarks');
  let tiles=sequence.map((id,j)=>{
   const {title,zone}=visits[id];
   const image=movie?filmArt(id):cover(id);
   return '<article class="destination">'+act('open.'+selected+'.'+id,image+
    '<span class="destination-type">'+id2(j+1)+'</span>'+
    '<span class="destination-label"><small>'+zone+'</small><b>'+spotName(id)+'</b></span>'+
    (movie?'<span class="film-duration">'+icon('play',14)+'0:20</span>':'<span class="into">'+icon('next',22)+'</span>'),'','open-destination',(movie?'Play film of ':'Explore ')+title)+
    (!movie?act('open.film.'+id,'','play','tile-watch','Watch the film of '+title):'')+'</article>'
  }).join('');
  let title=movie?'Short films':enabled()?'Landmarks in 3D':'Landmarks';
  let subtitle=movie?'Nine original films, each twenty seconds long.':'Four viewpoints, a panorama and a short film at each stop.';
  if(!enabled()&&!movie)subtitle='Explore nine panoramas and short films.';
  list.innerHTML='<div class="room-list"><header class="list-title">'+
   act('leave','<span>Map</span>','arrow','vista-back','Return to map')+
   '<div class="collection-tabs" role="group" aria-label="Collection">'+act('landmarks','Landmarks','cube','','',' aria-pressed="'+!movie+'"')+act('films','Films','play','','',' aria-pressed="'+movie+'"')+'</div>'+
   tool('leave','Close collection','close')+'</header>'+
   '<div class="list-intro"><div class="eyebrow">The Known World</div><h1>'+title+'</h1><p>'+subtitle+'</p>'+(movie?act('marathon','Watch all <span>3 min</span>','play','watch-all'):'')+'</div>'+
   '<div class="destinations">'+tiles+'</div>'+
   (movie?'<section class="cinema-more"><div><h2>Further viewing</h2>'+warning+'</div><div class="film-list">'+filmLinks(selection())+'</div></section>':'')+
   '<footer><span>Original interpretations of the novels</span>'+act('credits','Sources &amp; credits','info','trip-text')+'</footer></div>';
  list.scrollTop=scrollTop;
  const focus=anchorKey?list.querySelector('[data-trip="'+anchorKey+'"]'):null;
  (focus||list.querySelector('[aria-pressed=true]')).focus({preventScroll:true})
 }
 function top(){
  const title=visits[id].title;
  panel.setAttribute('aria-label',title+' · '+(mode==='scene'?'Interactive 3D':mode==='film'?'Film':'Panorama'));
  heading.innerHTML='<div class="vista-name">'+tool('back',fromList?'Back to the collection':'Return to the map','arrow','go-home')+'<div><small>'+visits[id].zone+'</small><h1>'+(id==='asshai'?'Asshai<span class="by-shadow"> by the Shadow</span>':title)+'</h1></div></div>'+
   actionList(mode)+'<nav class="vista-actions" aria-label="Visit tools">'+tool('all','All landmarks','grid')+
   tool('sound','Turn sound on','silent')+tool('share','Copy a link to this view','link','desktop-action')+
   tool('more','Visit options and controls','info')+tool('leave','Return to map','close','close-visit')+'</nav>';
  soundButton()
 }
 function controls(){
  const model=mode==='scene';
  const full=!!document.fullscreenElement;
  side.innerHTML=(model?tool('night',immerse.isNight()?'View by day':'View by night',immerse.isNight()?'sun':'moon','light-switch',' aria-pressed="'+immerse.isNight()+'"'):
   tool('fit','Show entire panorama','fit','',' id="pan-fit"'))+
   (model?tool('pins',immerse.hasPins()?'Hide place names':'Show place names','pin','view-pins',' aria-pressed="'+immerse.hasPins()+'"'):'')+
   '<div class="zoom-group">'+tool('plus','Zoom in','plus')+tool('minus','Zoom out','minus')+'</div>'+
   tool('reset','Reset this view','target')+(model?tool('photo','Save this view as a picture','camera','photo-view'):'')+tool('hide','Hide controls','clean','hide-view')+
   (document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen?tool('full',full?'Exit full screen':'Full screen',full?'collapse':'expand','full-action'):'')
 }
 function stopTitle(){
  const [head,copy]=visits[id].stops[index];
  const number=get('spot-no'),title=get('spot-title'),note=get('spot-note');
  if(!number||!title||!note)return;
  number.textContent=id2(index+1)+'  /  04';title.textContent=head;note.textContent=copy;
  foot.querySelectorAll('.stop-image').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
 }
 function captions(){
  const [name,desc,film]=colourNotes[id];
  if(mode==='scene'){
   foot.innerHTML='<div class="visit-summary" aria-live="polite"><div class="counter"><span id="spot-no"></span></div><h2 id="spot-title"></h2><p id="spot-note"></p></div>'+
   '<nav class="spot-picker" aria-label="Viewpoints">'+tool('prev','Previous viewpoint','back','edge-stop')+
   visits[id].stops.map(([label],i)=>act('stop.'+i,'<img alt="" src="'+stillOf(id,i)+'" draggable="false"><span>'+id2(i+1)+'</span>','','stop-image',label)).join('')+
   tool('next','Next viewpoint','next','edge-stop')+'</nav>';
   stopTitle()
  }else if(mode==='panorama'){
   foot.innerHTML='<div class="visit-summary"><div class="counter">Panorama</div><h2>'+name+'</h2><p>'+desc+'</p></div>'+
    '<button class="pan-mini" id="pan-mini" aria-label="Choose a part of the panorama">'+cover(id)+'<span id="pan-range"></span></button>'
  }else{
   const next=sequence[(sequence.indexOf(id)+1)%sequence.length];
   const label=playlist?act('single','<small>'+id2(sequence.indexOf(id)+1)+' / '+id2(sequence.length)+' · Stop autoplay</small>','','end-run','Stop autoplay after this film'):'<small>Atlas film · 0:20</small>';
   foot.innerHTML='<div class="film-summary">'+label+'<h2>'+film+'</h2></div>'+
    '<div class="film-after">'+act('outside','More films','play','further')+act('open.film.'+next,'<span><small>Next film</small><b>'+spotName(next)+'</b></span>'+cover(next)+icon('next',16),'','next-film','Next film · '+spotName(next))+'</div>';
  }
 }
 function updateShot(){
  if(!video||mode!=='film')return;
  shot=clamp(Math.floor(video.currentTime/5),0,3);
  const station=cuts[id][shot],title=visits[id].stops[station][0];
  theater.querySelectorAll('.jump-shot').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===shot)));
  const current=get('now-playing');
  if(current)current.textContent=title;
  const sceneBtn=heading.querySelector('[data-trip="scene"]');
  if(sceneBtn)sceneBtn.title='Explore '+title+' in 3D';
  const cut=panel.querySelector('[data-trip="match"]');
  if(cut){
   cut.title='Explore '+title+' in 3D';cut.setAttribute('aria-label',cut.title)
  }
 }
 function movieBar(){
  const nav=document.createElement('nav');nav.className='shot-list';
  nav.setAttribute('aria-label','Film chapters');
  nav.innerHTML='<div class="reels">'+cuts[id].map((stop,i)=>{
    const label=visits[id].stops[stop][0],time='0:'+id2(i*5);
    return act('seek.'+i,'<img src="'+stillOf(id,stop)+'" draggable="false" alt=""><span>'+time+'</span>','','jump-shot','Play '+label+' from '+time)
   }).join('')+'</div>'+
   (enabled()?act('match','<span id="now-playing"></span><span>Explore in 3D</span>'+icon('next',15),'cube','play-place'):'<span id="now-playing"></span>');
  return nav
 }
 function cinema(play){
  const v=document.createElement('video');video=v;
  v.preload='metadata';
  v.textTracks?.addEventListener('change',()=>{if(video===v&&v.textTracks.length)captioned=v.textTracks[0].mode==='showing'});
  v.controls=true;v.playsInline=true;v.muted=quiet;
  v.addEventListener('volumechange',()=>{
   if(v!==video)return;
   quiet=v.muted||v.volume===0;
   soundButton()
  });
  v.addEventListener('error',()=>{
   if(v!==video)return;
   theater.innerHTML='<div class="film-error"><p>This browser could not play the film.</p><div class="film-after"><a class="further" href="'+fileOf(id,'mp4')+'" download="'+id+'.mp4">Save film</a>'+act('retry','Retry','undo','further')+act('panorama','Panorama','panorama','further')+'</div></div>'
  });
  v.addEventListener('ended',()=>{
   if(video!==v||!playlist||mode!=='film')return;
   const next=sequence.indexOf(id)+1;
   if(next>=sequence.length){
    playlist=false;setLink();captions();return
   }
   advance(sequence[next])
  });
  theater.replaceChildren(v);
  v.addEventListener('timeupdate',updateShot);
  v.addEventListener('seeked',updateShot);
  loadCut(v,play)
 }
 function advance(place){
  if(!video||!valid(place))return;
  id=place;index=0;shot=0;
  setLink();top();captions();land.src=imageOf(id);
  loadCut(video,true)
 }
 function loadCut(v,play){
  v.setAttribute('aria-label',visits[id].title+' · '+colourNotes[id][2]+'. '+colourNotes[id][3]);
  v.poster=fileOf(id,'webp');
  theater.style.setProperty('--scene-light','url("'+imageOf(id)+'")');
  theater.querySelector('.shot-list')?.remove();
  theater.append(movieBar());
  v.muted=quiet;v.src=fileOf(id,'mp4');v.load();
  captionFilm(v,id,captioned);
  updateShot();
  if(play)v.play()?.catch(()=>{if(v===video)toast('Use the player to start the film.')})
 }
 function show(which,place='',n=0,route=false,play=true,stamp=''){
  if(!isList(which)&&(!valid(place)||!modes.includes(which)))return;
  if(which==='scene'&&!enabled())which='panorama';
  if(which!=='film')playlist=false;
  const again=panel.open&&id===place&&mode===which&&!isList(which);
  if(again&&!stamp){if(mode==='scene'&&index!==n)jump(n);return}
  const entering=which==='scene'&&!panel.open&&!route;
  const ticket=++startId;
  open(route);
  if(isList(mode)&&!isList(which)){
   fromList=mode;scrollTop=list.scrollTop;anchorKey='open.'+(mode==='films'?'film':primary())+'.'+place
  }else if(isList(which)&&isList(mode)){
   anchorKey='';scrollTop=0
  }
  resetMedia(place!==id||which==='film'||isList(which));
  const same=id===place;
  id=place;mode=which;
  index=clamp(Number.isInteger(n)?n:0,0,3);
  panel.dataset.mode=mode;
  if(!stamp)setLink();
  if(isList(mode)){
   immerse.close();
   collection(mode);
   return
  }
  list.hidden=true;room.hidden=false;
  room.classList.remove('arrived');
  const isFilm=mode==='film',isPhoto=mode==='panorama';
  theater.hidden=!isFilm;host.hidden=isFilm;land.hidden=!isPhoto;side.hidden=isFilm;veil.hidden=mode!=='scene';
  top();
  if(!isFilm)controls();else side.innerHTML='';
  if(mode==='scene')veil.style.setProperty('--vista-photo','url("'+imageOf(id)+'")');
  captions();
  if(!same||!land.src)land.src=imageOf(id);
  land.alt=colourNotes[id][1];
  if(isFilm){cinema(play);if(stamp)video.currentTime=clamp(+stamp||0,0,19.92);room.classList.add('arrived')}
  if(!isFilm)host.setAttribute('aria-label',isPhoto?'Drag to pan. Pinch or scroll to zoom.':'Drag to orbit. Pinch or scroll to zoom. Double-click to approach a detail.');
  synchronize();
  immerse.show(mode,id,index,entering,stamp);
  if(ticket===startId){
   const focus=heading.querySelector('[aria-pressed=true].switch-view');
   (focus||host).focus({preventScroll:true})
  }
 }
 function jump(i){
  if(mode!=='scene')return;
  index=(i+4)%4;
  if(room.classList.contains('arrived'))immerse.station(index);else immerse.show(mode,id,index);
  stopTitle();setLink()
 }
 function dismiss(){
  if(sheet.hidden)return false;
  sheet.hidden=true;sheet.innerHTML='';
  if(resumeOnDismiss&&video&&!document.hidden)video.play().catch(()=>{});
  resumeOnDismiss=false;
  heading.querySelector('[data-trip="more"]')?.focus({preventScroll:true});return true
 }
 function overlay(type){
  if(video&&!video.paused){resumeOnDismiss=true;video.pause()}
  let title='Visit options',content='';
  const help='Drag to orbit. Scroll or pinch to zoom. Double-click or double-tap a surface to approach it. Shift-drag or drag with the right mouse button to pan. Turn on the pin to see nearby viewpoints. Choose a name to fly there.';
  if(type==='outside'){
   title='More films';
   let local=filmsFor(id);
   if(!local.length)local=selection().slice(0,6);
   content=(filmsFor(id).length?'':'<p>From elsewhere in the atlas</p>')+warning+filmLinks(local)+act('films','All films','grid','further')
  }else if(type==='credits'){
   title='Sources &amp; credits';
   content='<p>These original 3D interpretations draw on the novels and <a target="_blank" rel="noopener" href="https://awoiaf.westeros.org/index.php/Main_Page">A Wiki of Ice and Fire</a>. Architecture, terrain, scale and weather are interpretive. Details are especially speculative in Asshai.</p><p>The panoramas are AI-created illustrations. The short films were rendered from each model with four original camera moves. Outside films open on the publisher’s channel and may contain spoilers.</p>'+audioCredit
  }else{
   title=visits[id].title;
   const txt=mode==='scene'?help:mode==='panorama'?'Drag to look around the panorama. Scroll or pinch to zoom. Use the overview to jump to a detail.':colourNotes[id][3];
   content='<p>'+txt+'</p><div class="sheet-actions">'+
   act('locate','Locate on map','pin','further')+act('share','Copy link','link','further')+
   (mode!=='film'?act('hide','Hide controls','clean','further'):'')+act('all','Landmarks','grid','further')+
   (mode==='scene'?act('photo','Save picture','camera','further')+act('pins',immerse.hasPins()?'Hide names':'Show names','pin','further'):'')+
   (mode!=='film'?act('reset','Recenter','target','further'):'')+act('outside','More films','play','further')+'</div>'+
   (mode==='scene'?'<p class="trip-fine">Use the arrow keys to orbit, + and − to zoom, 1–4 for viewpoints, P for place names, S to save a picture and Esc to go back.</p>':'')+
   (mode==='film'?'<p class="trip-fine">'+(enabled()?'Choose 3D during a shot to visit that viewpoint. ':'')+'Press 1–4 to cue a shot. Use the player’s captions for place names and sounds.</p><div class="sheet-actions">'+act(playlist?'single':'marathon',playlist?'Stop autoplay':'Watch all','play','further')+'<a class="further" href="'+fileOf(id,'mp4')+'" download="'+id+'.mp4">Save MP4</a></div>':'')+
   '<p class="trip-fine">An original interpretation of the novels.</p>'+act('credits','Sources &amp; credits','info','trip-text')
  }
  sheet.hidden=false;
  sheet.innerHTML='<div class="sheet-inner" role="group" aria-label="'+title+'"><header><h2>'+title+'</h2>'+tool('dismiss','Close details','close')+'</header><div class="sheet-scroll scroll">'+content+'</div></div>';
  sheet.querySelector('[data-trip="dismiss"]').focus({preventScroll:true})
 }
 let saving=false;
 async function photograph(){
  if(saving||mode!=='scene')return;
  saving=true;
  const file=spotName(id)+' – '+visits[id].stops[index][0]+(immerse.isNight()?' at night':'')+'.jpg';
  try{
   const {data,w,h}=await immerse.photograph();
   const a=document.createElement('a'),src=URL.createObjectURL(data);
   a.href=src;a.download=file;
   panel.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(src),45000);
   toast('Saving picture · '+w+' × '+h)
  }catch{toast('Could not save this view. Try a smaller window.')}
  finally{saving=false}
 }
 async function share(){
  let hash=location.hash.slice(1);
  if(mode==='film'&&video){
   hash='film/'+id+(playlist?'/all':'/clip')+'/'+Math.min(19.92,video.currentTime).toFixed(2)
  }else if(!isList(mode)){
   const stamp=immerse.framing();
   if(stamp)hash=mode+'/'+id+'/'+(mode==='scene'?index+1:'frame')+'/'+stamp
  }
  const url=hooks.link(hash);
  try{await navigator.clipboard.writeText(url);toast('Atlas link copied')}
  catch{
   if(sheet.hidden)overlay('more');
   const body=sheet.querySelector('.sheet-scroll');
   if(!body)return;
   const input=document.createElement('input');
   input.readOnly=true;input.setAttribute('aria-label','Copy this atlas link');
   input.value=url;input.className='copy';
   body.querySelector('.copy')?.remove();body.prepend(input);input.select();input.focus()
  }
 }
 function back(){
  if(dismiss())return;
  if(room.classList.contains('bare')){retreat(false);return}
  if(!isList(mode)&&fromList){show(fromList);return}
  leave()
 }
 function zoom(v){if(mode!=='film')immerse.zoom(v)}
 function handle(cmd){
  const [key,a,b]=cmd.split('.');
  if(key==='dismiss'){dismiss();return}
  if(key==='back'){back();return}
  if(key==='leave'){leave();return}
  if(key==='marathon'){
   dismiss();playlist=true;
   if(mode==='film'&&video)advance(sequence[0]);else show('film',sequence[0]);
   return
  }
  if(key==='single'){
   dismiss();playlist=false;setLink();captions();toast('Autoplay off');return
  }
  if(key==='open'){
   if(a==='film'&&mode==='film'&&video&&video.isConnected)advance(b);else show(a,b);
   return
  }
  if(key==='stop'){jump(+a);return}
  if(key==='share'){share();return}
  if(key==='more'||key==='outside'||key==='credits'){overlay(key);return}
  dismiss();
  if(key==='seek'&&video){
   video.currentTime=clamp(Number(a),0,3)*5+.003;
   updateShot();video.play().catch(()=>{});return
  }
  if((key==='match'||key==='scene')&&mode==='film'){
   updateShot();show('scene',id,cuts[id][shot]);return
  }
  if(modes.includes(key)){show(key,id,index);return}
  if(isList(key)){show(key);return}
  if(key==='all'){fromList='';scrollTop=0;anchorKey='';show('landmarks');return}
  if(key==='locate'){leave({focus:true});return}
  if(key==='prev'||key==='next'){jump(index+(key==='next'?1:-1));return}
  if(key==='sound'){quiet=!quiet;synchronize();return}
  if(key==='photo'){photograph();return}
  if(key==='plus'||key==='minus'){zoom(key==='plus'?.72:1/.72);return}
  if(key==='pins'){
   msg.hidden=true;
   const on=immerse.togglePins();
   const btn=side.querySelector('[data-trip=pins]');
   if(btn){btn.title=on?'Hide place names':'Show place names';btn.setAttribute('aria-label',btn.title);btn.setAttribute('aria-pressed',String(on))}
   guide.classList.remove('visible');return
  }
  if(key==='reset'){immerse.reset();return}
  if(key==='night'){immerse.toggle();controls();side.querySelector('[data-trip=night]')?.focus({preventScroll:true});return}
  if(key==='show'||key==='hide'){retreat(key==='hide');return}
  if(key==='fit'){immerse.toggleFit();return}
  if(key==='full'){c.full();return}
  if(key==='retry'){cinema(true)}
 }
 panel.addEventListener('click',e=>{
  if(e.target===sheet){dismiss();return}
  const b=e.target.closest('[data-trip]');
  if(b&&!b.disabled){e.preventDefault();handle(b.dataset.trip);return}
  if(room.classList.contains('bare')&&e.target.closest('#vista')){ret.classList.remove('faded');clearTimeout(holdTimer);holdTimer=setTimeout(()=>ret.classList.add('faded'),2400)}
 });
 function panJump(e){
  if(!panPointer)return;
  const r=panPointer.getBoundingClientRect();
  immerse.range(clamp((e.clientX-r.left)/r.width,0,1),clamp((e.clientY-r.top)/r.height,0,1))
 }
 foot.addEventListener('pointerdown',e=>{
  const track=e.target.closest('#pan-mini');if(!track)return;
  panPointer=track;track.setPointerCapture(e.pointerId);panJump(e)
 });
 foot.addEventListener('pointermove',panJump);
 foot.addEventListener('pointerup',()=>panPointer=null);foot.addEventListener('pointercancel',()=>panPointer=null);
 panel.addEventListener('cancel',e=>{e.preventDefault();back()});
 panel.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||e.target.tagName==='INPUT')return;
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();back();return}
  if(!sheet.hidden){
   if(e.key==='Tab'){
    let nodes=[...sheet.querySelectorAll('button,a,input')];const k=nodes.indexOf(document.activeElement);
    if((!e.shiftKey&&k===nodes.length-1)||(e.shiftKey&&k===0)){e.preventDefault();nodes[e.shiftKey?k+nodes.length-1:0].focus()}
   }
   return
  }
  if(isList(mode)||e.target.tagName==='VIDEO')return;
  const k=e.key.toLowerCase();
  if(['+','=','-','_'].includes(k))zoom(k==='-'||k==='_'?1/.76:.76);
  else if(k==='m')handle('sound');
  else if(k==='f')handle('full');
  else if(k==='?'||k==='i')overlay('more');
  else if(k==='h'&&mode!=='film')retreat(!room.classList.contains('bare'));
  else if(k==='home')immerse.reset();
  else if(k==='n'&&mode==='scene')handle('night');
  else if(k==='p'&&mode==='scene')handle('pins');
  else if(k==='s'&&mode==='scene'&&!e.repeat)handle('photo');
  else if(mode==='scene'&&/^[1-4]$/.test(k))jump(+k-1);
  else if(mode==='film'&&/^[1-4]$/.test(k))handle('seek.'+(+k-1));
  else if(mode!=='film'&&k.startsWith('arrow')){
   const a=mode==='panorama'?124:58;
   immerse.orbit(k==='arrowleft'?a:k==='arrowright'?-a:0,k==='arrowup'?-a:k==='arrowdown'?a:0)
  }else if(k===' '&&mode==='film'&&e.target.tagName!=='BUTTON'){video?.paused?video.play():video?.pause()}
  else return;
  e.preventDefault();e.stopPropagation()
 });
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){video?.pause();sound.pause()}else if(panel.open)synchronize()
 });
 document.addEventListener('fullscreenchange',()=>{if(panel.open&&!isList(mode)&&mode!=='film')controls()});
 function route(kind,part,n,stamp=''){
  if(stopResume){stopResume=false;return true}
  if(isList(kind)||(valid(part)&&modes.includes(kind))){
   playlist=kind==='film'&&n==='all';
   if(kind==='film'&&mode==='film'&&id===part){
    if(video&&stamp)video.currentTime=clamp(+stamp||0,0,19.92);
    captions();return true
   }
   show(kind,part||'',clamp((parseInt(n,10)||1)-1,0,3),true,!reduced.matches&&!document.hidden,stamp);return true
  }
  if(panel.open){
   const match=location.hash.slice(1)===origin;
   leave({routed:true});if(match)return true
  }
  return false
 }
 // A deliberate second zoom at the nearest map scale descends to the local survey.
 let nearby='',score=0,deadline=0;
 function near(x=view.w/2,y=view.h/2){
  if(panel.open||opt.ruler||opt.journey||opt.flight||!enabled()||view.s.size>Math.max(5.9,innerHeight*.0054))return '';
  let best=Infinity,hit='';
  for(const key of sequence){
   const p=byId.get(key);if(!p)continue;
   const [u,v,scale,d]=view.project(...p.xy,view.lifted(...p.xy));
   if(d<0||u<-12||u>view.w+12||v<-30||v>view.h+95)continue;
   const s=Math.hypot(x-u,y-v+Math.min(78,scale*.18));
   const limit=clamp(scale*.85,99,262);
   if((s<limit||opt.active===key&&s<limit*1.86)&&s<best){best=s;hit=key}
  }
  return hit
 }
 function cue(){
  const s=near();
  if(nearby!==s){
   nearby=s;extra.hidden=!s;
   if(s){extra.innerHTML=icon('cube',19)+'Enter '+spotName(s)+icon('next',16);extra.dataset.do='scene.'+s}
  }
 }
 function deep(factor,x,y){
  const now=performance.now(),minimum=Math.max(2.3,2.6*innerHeight/1000);
  if(factor>=1||view.s.size>minimum*1.14){score=0;return false}
  const point=near(x,y)||near();
  if(!point){score=0;return false}
  score=(now<deadline?score:0)+1-factor;deadline=now+565;
  if(score<.29)return false;
  score=0;
  show('scene',point,0);
  return true
 }
 function action(cmd){
  const [key,p,n]=cmd.split('.');
  if(isList(key)){show(key);return true}
  if(modes.includes(key)&&valid(p)){show(key,p,Number(n)||0);return true}
  return false
 }
 return {action,route,open:()=>panel.open,show,leave,cue,deep,resize:()=>{if(panel.open)immerse.resize()}}
}
