import {icon,nice,escape} from '../icons.js';
import {visits} from './index.js';

export const sequence=['winterfell','kings-landing','castle-black','the-eyrie','pyke','dragonstone','oldtown','braavos','asshai'];
// The order of the four five-second shots in the cut, as station indices.
export const cuts={
 winterfell:[0,3,1,2], 'kings-landing':[0,2,3,1], 'castle-black':[0,1,2,3], 'the-eyrie':[3,0,2,1],
 pyke:[0,1,2,3], dragonstone:[0,1,3,2], oldtown:[0,3,2,1], braavos:[0,1,2,3], asshai:[0,2,1,3]
};
export const colourNotes={
 winterfell:['From the winter town','Snow on the lane, smoke above the roofs and the red leaves of the godswood.','Beyond the double walls','Winter wind, a raven, a trickling pool and distant wolves.',.53],
 'castle-black':['In the yard','Look up past the timber stairs to the cage that carries men to the top of the Wall.','Seven hundred feet of ice','Wind in the towers, a raven, a low rumble and a distant howl.',.50],
 pyke:['The last crossing','A salt-stained tower stands on the last of the rocks, a rope bridge away.','Across the sea stacks','Surf and seabirds, with a roll of thunder approaching the last span.',.50],
 'kings-landing':['Along the quays','The Red Keep commands the mouth of the Blackwater from Aegon’s High Hill.','The three hills','Waves on the waterfront, gulls, songbirds and the distant sound of insects.',.60],
 'the-eyrie':['In the high garden','The blue flowers of the Eyrie bloom high above the clouds.','Above the Vale','Rushing water, wind, garden birds and the call of a falcon.',.59],
 oldtown:['At the river mouth','The beacon over Battle Isle lights the last reach of the Honeywine.','The light of Battle Isle','Lapping water, distant gulls and the crackle of a beacon fire.',.54],
 dragonstone:['Outside the Great Hall','A pair of red doors fills the open jaws of a stone dragon.','The Stone Drum','A storm over breaking waves gives way to fire crackling by the gate.',.69],
 braavos:['Entering the lagoon','Ships thread the gap below the Titan’s bronze armor and watchful eyes.','Between the Titan’s feet','Waves, wind, the low rumble of the harbor and the calls of gulls.',.55],
 asshai:['Aboard a riverboat','The Ash casts a faint green light between the dark stone quays.','After dark on the Ash','Low wind, the crackle of fire and water lapping against the river walls.',.53]
};
const matches={
 'the-wall':['castle-black',0],'the-haunted-forest':['castle-black',3],'beyond-the-wall':['castle-black',3],
 'the-red-keep':['kings-landing',1],'great-sept-of-baelor':['kings-landing',2],dragonpit:['kings-landing',3],
 'the-hightower':['oldtown',1],'the-citadel':['oldtown',2],'starry-sept':['oldtown',3],
 dragonmont:['dragonstone',0],'the-vale':['the-eyrie',0],'the-iron-islands':['pyke',0],
 'the-north':['winterfell',0],'the-shadow-lands':['asshai',3],'the-crownlands':['kings-landing',0]
};
export function locationFor(id){
 if(sequence.includes(id))return [id,0];
 return Object.hasOwn(matches,id)?matches[id]:null
}
export const asset=src=>window.__assets?.[src]||src;
export const imageOf=id=>asset('scenes/'+id+'.webp');
export const fileOf=(id,ext)=>asset('film/'+id+'.'+ext);
export const stillOf=(id,n)=>asset('film/stills/'+id+'-'+n+'.webp');
export const cover=(id,extra='',alt='')=>'<img class="'+extra+'" src="'+imageOf(id)+'" style="object-position:'+colourNotes[id][4]*100+'% 50%" draggable="false" alt="'+escape(alt)+'">';
// Links are opened at the publisher. Counts are rounded snapshots, never star ratings.
const short=(name,key,duration,likes)=>['Explore '+name,'Game of Thrones · Kingsroad',key,duration,likes,'Game scenery'];
const studios={
 winterfell:[
  ['Creating Winterfell','HBO','ibqLtotsAbA','1:38','560+','Behind the scenes'],
  ['Building Winterfell from the books','Shadiversity','dZdbpfcxfSk','41:19','97k+','Architecture']
 ],
 'castle-black':[
  ['On the Castle Black set','60 Minutes','Jkd-esV9W9s','3:46','2.7k+','Set tour'],
  ['The Wall','The Templin Institute','8iQkOemMNQ8','5:17','4.4k+','History']
 ],
 'kings-landing':[
  ['Familiar Places · The Red Keep','HBO','l9vfyN1LltY','3:41','5.9k+','Behind the scenes'],
  short('King’s Landing','r0tLTbXolD8','0:27','460+')
 ],
 braavos:[
  ['The Titan of Braavos','HBO','7mOTMRpKiiI','0:53','1.1k+','Visual effects'],
  ['Braavos','The Templin Institute','OTn6u1RviGQ','6:11','3.8k+','History']
 ],
 oldtown:[short('Oldtown','zJDOZgzORd4','0:22','330+')],
 'white-harbor':[short('White Harbor','vS4Nlaly0Ls','0:20','300+')],
 highgarden:[short('Highgarden','FW0hI0HJ3S4','0:23','720+')],
 'the-north':[short('the North','uUkYdXzjGoU','0:21','280+')],
 'the-reach':[short('the Reach','a3McLuPB_R0','0:22','330+')]
};
const chapters={'the-eyrie':[5,'The Eyrie'],pyke:[70,'Pyke'],'storms-end':[106,'Storm’s End'],'greywater-watch':[150,'Greywater Watch'],sunspear:[179,'Sunspear'],riverrun:[212,'Riverrun'],'the-dreadfort':[292,'The Dreadfort'],dragonstone:[402,'Dragonstone'],'casterly-rock':[491,'Casterly Rock'],harrenhal:[539,'Harrenhal']};
for(const [id,[ts,title]] of Object.entries(chapters)){
 studios[id]=[['Castles of Westeros · '+title,'Everything Explained','kyl5NmohJw4','9:50','15k+','Chapter from '+Math.floor(ts/60)+':'+String(ts%60).padStart(2,'0'),ts]]
}
studios.asshai=[['Asshai, Stygai and the Shadowlands','David Lightbringer','SvzrHeylfIg','53:22','12k+','Book lore and theories']];
studios.dragonstone.unshift(['The Basque coast and Dragonstone','Bosch Voyage','fLQif57mXvk','4:03','410+','Real landscapes · Spain']);
studios['the-eyrie'].unshift(['Meteora from above','Amazing Places on Our Planet','lQpp6Afg-Mg','10:53','10k+','Real landscapes · Greece']);
studios.pyke.push(['Dunluce Castle from above','David Blair','XMxKYWoPI8g','4:30','38','Real landscapes · Northern Ireland']);
export function filmsFor(id){
 const loc=locationFor(id);
 return studios[id]||studios[loc?.[0]]||[]
}
export function filmLinks(items){
 return items.map(([name,author,code,duration,likes,kind,start])=>
  '<a class="elsewhere" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/watch?v='+code+(start?'&amp;t='+start+'s':'')+'">'+
  '<span class="outside-play">'+icon('play',14)+'</span><span class="yt-title"><b>'+nice(name)+'</b><small>'+nice(author)+' · '+duration+' · '+likes+' likes</small><small>'+kind+'</small></span>'+icon('external',17)+'</a>').join('')
}
export const selection=()=>['winterfell','braavos','castle-black','kings-landing','oldtown','the-eyrie','dragonstone','pyke','asshai','white-harbor','highgarden','the-north','the-reach'].flatMap(id=>studios[id]);
export const warning='<p class="other-note">Opens on YouTube. These videos may reveal later events, regardless of your reading limit. Like counts are from December 2026.</p>';
export function relatedFilms(id){
 const rows=filmsFor(id);
 return rows.length?'<div class="other-films"><h3 class="section">Watch on YouTube</h3>'+warning+filmLinks(rows)+'</div>':''
}
export function actionStrip(pid,webgl=true){
 const scene=locationFor(pid);
 if(!scene)return '';
 const [id,index]=scene;
 const other=id!==pid?'<span class="near-scene">'+(visits[id].title)+' · '+visits[id].stops[index][0]+'</span>':'';
 return '<div class="visit-strip">'+other+'<div class="actions">'+
 '<button class="primary" data-do="'+(webgl?'scene':'panorama')+'.'+id+'.'+index+'">'+(webgl?icon('cube',18)+'Enter 3D':icon('panorama',18)+'Panorama')+'</button>'+
 '<button class="basic" data-do="film.'+id+'">'+icon('play',15)+'Film <span>0:20</span></button></div></div>'
}
export const audioCredit='<p>Site films and optional ambience use edited, retimed and mixed field recordings from the <a href="https://www.nps.gov/subjects/sound/gallery.htm" target="_blank" rel="noopener">National Park Service Sound Gallery</a>, including Bryce Canyon National Park. <a href="https://commons.wikimedia.org/wiki/File:Oceanwavescrushing.ogg" target="_blank" rel="noopener">Oceanwavescrushing</a> by Luftrum is used under <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>. Additional recordings include <a href="https://commons.wikimedia.org/wiki/File:Howling_wind.ogg" target="_blank" rel="noopener">Howling wind</a> by Tvabutzku1234, <a href="https://commons.wikimedia.org/wiki/File:Swale.ogg" target="_blank" rel="noopener">Swale</a> by Ksd5 and <a href="https://commons.wikimedia.org/wiki/File:Fire_Crackle.wav" target="_blank" rel="noopener">Fire Crackle</a> by Dma62, all CC0.</p>';
