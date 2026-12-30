import {visits} from './index.js';
import {cuts} from './catalogue.js';

// Ambience in shot order. Keep the place and its sound together in native
// closed captions, including on full-screen video and offline playback.
const sound={
 winterfell:['Wind and distant birds','A fire crackles','A raven calls','Trickling water and a distant howl'],
 'kings-landing':['Waves against the quay','Birdsong above the water','Wind and a low rumble','Crickets in the dusk'],
 'castle-black':['A steady rush of wind','A raven calls','A deep rumble under the wind','A wolf howls in the distance'],
 'the-eyrie':['Water rushes over the cliff','Wind at the summit','Birdsong in the garden','A falcon calls'],
 pyke:['Waves break against the rocks','Wind rises above the surf','Surf and rolling thunder','Thunder recedes over the water'],
 dragonstone:['Thunder over breaking waves','A low, sustained rumble','Wind and surf','A fire crackles'],
 oldtown:['Water laps against the stone','Waves at the quay','Birds and running water','A large fire crackles'],
 braavos:['Waves roll in from the sea','A low rumble above the surf','A gull calls','Water laps in the canal'],
 asshai:['Low wind and a distant rumble','Fire crackles nearby','Water laps against the quays','The wind dies away']
};
export const cuesFor=id=>cuts[id].map((idx,i)=>({
 start:5*i+.15,end:5*i+4.74,text:visits[id].stops[idx][0]+'\n['+sound[id][i]+']'
}));
export function captionFilm(v,id,show=false){
 if(!v.addTextTrack||!window.VTTCue)return;
 let track=v.textTracks[0]||v.addTextTrack('captions','Places and sounds','en');
 track.mode='hidden';
 for(const cue of Array.from(track.cues||[]))track.removeCue(cue);
 for(const {start,end,text} of cuesFor(id))track.addCue(new VTTCue(start,end,text));
 track.mode=show?'showing':'disabled';
}
