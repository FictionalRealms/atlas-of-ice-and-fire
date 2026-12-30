import {clamp,smooth,reduced,distance} from './view.js';
import {icon,nice,tool} from './icons.js';

// These are chart locations. Each approach is composed for the surrounding landscape.
const stages=[
 ['Castle Black',-13,54,5.9,'The Wall runs three hundred miles from the Gorge to the Bay of Seals.'],
 ['Winterfell',5,58,4.3,'Hot springs warm the stone. A red weirwood stands in the godswood.'],
 ['Pyke',-30,60,4.6,'The sea has broken the headland into pillars, leaving the towers linked by bridges.'],
 ['Riverrun',22,57,4.6,'At the meeting of two rivers, a flooded moat can turn the castle into an island.'],
 ['The Eyrie',7,48,5.3,'Seven white towers perch on a shoulder of the Giant’s Lance.'],
 ['Casterly Rock',-39,56,4.7,'The Lannisters’ halls and gold mines run deep into the same great crag.'],
 ['Highgarden',-7,56,4.9,'The Mander winds through the fertile heart of the Reach.'],
 ['Oldtown',-28,57,4.3,'The Hightower’s beacon guides ships to the mouth of the Honeywine.'],
 ['Sunspear',31,58,4.8,'The towers of the Sun and the Spear rise over the shadow city.'],
 ["Storm's End",22,60,4.0,'A single immense drum tower faces the gales of Shipbreaker Bay.'],
 ["King's Landing",8,56,5.1,'The Red Keep crowns Aegon’s High Hill above the Blackwater.'],
 ['Dragonstone',-27,54,4.9,'The volcanic island guards the seaward approach to the capital.'],
 ['Braavos',-48,56,5.2,'A city of canals lies hidden among the islands of a northern lagoon.'],
 ['Valyria',2,54,5.6,'The Doom shattered this peninsula. The Smoking Sea fills the ruins.'],
 ['Meereen',-39,56,5.1,'Great brick pyramids rise where the Skahazadhan reaches Slaver’s Bay.'],
 ['Vaes Dothrak',13,52,5.4,'The sacred city of the horselords lies beneath the Mother of Mountains.'],
 ['Qarth',8,58,5.3,'Ships enter the Jade Sea through the narrow waters between Qarth and Great Moraq.'],
 ['Yin',22,59,4.5,'The seat of the azure emperors looks out over the Jade Sea.'],
 ['Asshai',-13,59,4.7,'At the edge of the chart, the river Ash winds through a city of black stone.']
];
export function createFlight(c,api){
 const {view,opt,redraw,names,get,pane}=c;
 const player=document.createElement('section');player.id='air';player.setAttribute('aria-label','Guided flight');player.hidden=true;
 get('interface').appendChild(player);
 const duration=8700;
 let trip=[],startView=null,pick=0,origin=0,elapsed=0,playing=false,detached=false,focus=null;
 const on=()=>!!opt.flight;
 const stage=()=>trip[pick];
 function shot(f){
  const {xy}=stage().place;
  const {angle:a,tilt:t,size:u}=stage();
  const wide=Math.max(1,.58*view.h/view.w);
  const tilt=t-6+f*8;
  const bearing=a-27+55*f;
  const size=u*wide*(1.27-.49*f);
  const z=view.lifted(...xy,{tilt})+size*(view.h<470?.02:.052);
  return {x:xy[0],y:xy[1],tilt,bearing,z,size}
 }
 function controls(){
  const {place:p,line}=stage();
  const trigger=player.querySelector(':focus')?.dataset.do;
  player.innerHTML='<div class="air-exit">'+tool('airExit','Exit tour','close','',22)+'</div>'+
   '<div class="air-foot"><div class="air-caption" aria-live="polite"><div class="eyebrow">'+nice(p.region)+'</div><h2>'+nice(p.name)+'</h2><p>'+nice(line)+'</p></div>'+
    '<div class="air-buttons glass">'+tool('airPrev','Previous landmark','prevStep','quiet',18)+tool('airPlay',playing?'Pause flight':'Play flight',playing?'pause':'play','goldplay',18)+tool('airNext','Next landmark','nextStep','quiet',18)+
     '<div class="air-track"><div></div><input title="Choose landmark" type="range" aria-label="Tour landmark" aria-valuetext="'+nice(p.name)+'" min="1" max="'+trip.length+'" value="'+(pick+1)+'" id="stage"></div>'+
     '<small>'+(pick+1)+' / '+trip.length+'</small><button class="air-more" data-do="airMore">'+icon('book',19)+'<span>Explore</span></button></div></div>';
  get('stage').addEventListener('input',e=>{player.querySelector('small').textContent=e.target.value+' / '+trip.length;player.querySelector('.air-track div').style.width=(e.target.value-1)/(trip.length-1)*100+'%'});
  get('stage').addEventListener('change',e=>{jump(Number(e.target.value)-1);get('stage').focus({preventScroll:true})});
  if(trigger)player.querySelector('[data-do="'+trigger+'"]')?.focus({preventScroll:true});
  progress()
 }
 function progress(){
  const v=(pick+Math.min(1,elapsed/duration))/trip.length*100;
  player.style.setProperty('--travel',v+'%')
 }
 function jump(i,direct=false){
  pick=(i+trip.length)%trip.length;elapsed=0;detached=false;
  opt.flight.place=stage().place;
  const gap=distance([view.s.x,view.s.y],stage().place.xy);
  view.fly(shot(reduced.matches?.5:0),direct?0:clamp(1150+gap*21,1000,2190));
  origin=0;controls();redraw()
 }
 function launch(place){
  if(on()||!view.allow3d)return;
  api.prepare();
  trip=stages.map(([name,angle,tilt,size,line])=>({place:names.get(name),angle,tilt,size,line})).filter(s=>s.place);
  if(place&&!trip.some(t=>t.place===place))trip.unshift({place,angle:0,tilt:53,size:4.8,line:place.desc.split(/(?<=\.) /)[0]});
  focus=document.activeElement;startView={...view.s};
  opt.flight={place:null,weight:0};
  document.body.classList.add('aloft');player.hidden=false;pane.inert=true;
  playing=!reduced.matches;
  jump(Math.max(0,trip.findIndex(t=>t.place===place)));
  player.querySelector('[data-do=airPlay]').focus({preventScroll:true})
 }
 function exit(explore=false,instant=false){
  if(!on())return;
  const place=stage().place;
  playing=false;view.stop();opt.flight=null;player.hidden=true;player.innerHTML='';
  document.body.classList.remove('aloft');pane.inert=false;
  if(explore){api.open(place);get('map').focus({preventScroll:true})}
  else{
    view.fly(startView,instant?0:960);
    if(focus?.isConnected)focus.focus({preventScroll:true})
  }
  redraw()
 }
 function pause(manual=false){
  if(!on())return;
  if(manual)detached=true;
  if(!playing)return;
  playing=false;
  if(!manual&&view.animation){view.stop();detached=true}
  controls()
 }
 function playPause(){
  if(playing){pause();return}
  if(elapsed>=duration){playing=true;jump(0);return}
  playing=true;
  if(detached){view.fly(shot(reduced.matches?.5:elapsed/duration),900);detached=false}
  origin=0;controls()
 }
 function frame(now){
  if(!on())return;
  if(!view.allow3d){exit(false,true);return}
  const t=opt.flight;
  const weight=1-smooth(4.5,11,distance(stage().place.xy,[view.s.x,view.s.y]));
  t.weight=weight;
  if(!playing||view.animation)return;
  if(!origin)origin=now-elapsed;
  elapsed=clamp(now-origin,0,duration);
  if(elapsed===duration){
   if(pick===trip.length-1){pause();return}
   jump(pick+1);return
  }
  if(!reduced.matches)view.set(shot(elapsed/duration));
  progress()
 }
 function key(e){
  if(!on())return false;
  if(e.key==='Escape'){exit();return true}
  if(e.target.id==='stage'&&e.key.startsWith('Arrow'))return false;
  if(e.key==='ArrowLeft'){jump(pick-1);return true}
  if(e.key==='ArrowRight'){jump(pick+1);return true}
  if(e.key===' '&&!e.target.closest('button')){playPause();return true}
  if(e.key==='Enter'&&e.target===get('map')){exit(true);return true}
  if(e.key==='/'){exit(false,true);return false}
  if(e.key==='?')pause();
  if('qewnws3+-h='.includes(e.key.toLowerCase())||e.key.startsWith('Arrow'))pause(true);
  return false
 }
 function handle(cmd){
  if(!on())return false;
  if(cmd==='airExit')exit();
  else if(cmd==='airPrev')jump(pick-1);
  else if(cmd==='airNext')jump(pick+1);
  else if(cmd==='airPlay')playPause();
  else if(cmd==='airMore')exit(true);
  else return false;
  return true
 }
 function resize(){
  if(!on())return;
  if(!detached){view.stop();view.set(shot(reduced.matches?.5:elapsed/duration))}
 }
 return {on,launch,exit,key,frame,resize,handle,pause}
}
