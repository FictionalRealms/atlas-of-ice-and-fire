import {asshai} from './east.js';
import {braavos} from './east.js';
import {dragonstone} from './islands.js';
import {eyrie} from './vale.js';
import {oldtown} from './ports.js';
import {landing} from './ports.js';
import {castleBlack} from './north.js';
import {pyke} from './islands.js';
import {winterfell} from './north.js';
export const workshops={'asshai':asshai,'braavos':braavos,'dragonstone':dragonstone,'the-eyrie':eyrie,'oldtown':oldtown,'kings-landing':landing,'castle-black':castleBlack,winterfell,pyke};
export const visits={
 'asshai':{title:'Asshai by the Shadow',zone:'The Shadow Lands',color:'#6b9f9b',stops:[
  ['The port','Ships from the Jade Sea bring both food and fresh water into Asshai.',[1,26,63,5,8,354,39]],
  ['The Ash','After dark the river gives off a faint green light.',[1,49,22,-3,1,177,40]],
  ['Black stone','An oily black stone that seems to swallow the light covers the whole city.',[-117,-42,61,58,14,163,40]],
  ['The Shadow','The river winds out of a narrow valley in the mountains to the north.',[13,173,95,-16,24,334,42]]
 ]},
 'braavos':{title:'Braavos',zone:'The Free Cities',color:'#86a89d',stops:[
  ['The Titan','The sea road to Braavos passes between the granite legs of a bronze fortress.',[1,0,54,-5,3,229,41]],
  ['The bronze helm','Signal fires burn behind the eyes, high above the lagoon.',[-14,0,95,-27,3,101,40]],
  ['The Arsenal','Covered sheds and long piers line the great shipyard behind the Titan.',[2,202,19,0,19,140,45]],
  ['Canal of Heroes','Stone bridges and statues lead toward the silver dome of the Moonsingers.',[10,393,24,6,11,173,37]]
 ]},
 'dragonstone':{title:'Dragonstone',zone:'Blackwater Bay',color:'#bb7e62',stops:[
  ['Dragonmont','Steam rises from vents high above the black castle and its harbor.',[1,12,92,-14,10,399,39]],
  ['Stone Drum','The round keep reverberates like a drum in a storm.',[-10,14,96,-38,19,156,43]],
  ['Great Hall','The red doors stand in a dragon’s jaws, beneath a row of stone teeth.',[18,-39,68,4,5,37,46]],
  ['The high bridge','A covered passage leads from the Stone Drum to the dungeons.',[57,21,84,11,12,150,35]]
 ]},
 'the-eyrie':{title:'The Eyrie',zone:'The Vale',color:'#accced',stops:[
  ['Giant’s Lance','Seven white towers cling to a shoulder of the mountain.',[-8,-1,306,-14,7,267,36]],
  ['The Maiden’s Tower','The easternmost tower stands high above a narrow bridge.',[45,13,317,27,7,150,43]],
  ['High garden','Blue flowers grow at the feet of a weeping statue in the godswood.',[-3,-15,294.7,-12,6,13.78,48]],
  ['Alyssa’s Tears','The wind scatters the falling water long before it reaches the Vale.',[-83,12,268,-9,4,290,44]]
 ]},
 'oldtown':{title:'Oldtown',zone:'The Reach',color:'#c9965e',stops:[
  ['Battle Isle','The Hightower rises from a base of fused black stone at the river mouth.',[-6,-53,111,15,11,456,42]],
  ['The beacon','A great fire guides sailors home from the Whispering Sound.',[0,-93,204,-47,16,156,42]],
  ['The Citadel','The halls of the maesters straddle the Honeywine.',[3,171,38,8,5,201,36]],
  ['Honeywine','River traffic threads between stone quays and houses on both banks.',[-64,6,43,160,9,144,41]]
 ]},
 'kings-landing':{title:'King’s Landing',zone:'The Crownlands',color:'#c98454',stops:[
  ['Blackwater Bay','Below the three hills, the Blackwater brings trade to the quays.',[-43,44,61,28,10,555,37]],
  ['Red Keep','Seven red towers look out from the summit of Aegon’s High Hill.',[123,6,83,32,13,188,40]],
  ['Great Sept','Seven slender towers surround the marble dome of Baelor’s sept.',[-215,102,83,-23,13,168,42]],
  ['Dragonpit','The ruined vault on the Hill of Rhaenys once sheltered dragons.',[-16,266,73,125,25,201,41]]
 ]},
 'castle-black':{title:'Castle Black',zone:'The Wall',color:'#acd2e6',stops:[
  ['The Wall','The watchtowers stand in the lee of seven hundred feet of ice.',[-12,30,98,26,9,393,44]],
  ['The kingsroad','The road from the south ends at a barred tunnel in the ice.',[0,19,30,-4,3,130,43]],
  ['Winch cage','A chain lifts the cage beside the winding timber stairs.',[-16,30,142,47,5,143,45]],
  ['Beyond the Wall','Nine weirwoods ring a clearing in the haunted forest, where the men of the Watch can swear their vows.',[66,348,50,-9,18,187,43]]
 ]},
 pyke:{title:'Pyke',zone:'The Iron Islands',color:'#85999b',
  stops:[
   ['Sea stacks','The sea has torn the old headland into a chain of islands.',[-8,0,56,22,10,294,36]],
   ['Great Keep','Pyke’s broadest stone bridge leads up from the land gate.',[-65,4,61,-36,2,142,45]],
   ['Suspension bridge','A rope and plank crossing sways above the surf.',[75,-3,53,1,8,90,46]],
   ['Sea Tower','Salt, lichen and soot have left three bands of color on the stone.',[107,-2,65,59,10,117,47]]]},

 winterfell:{
  title:'Winterfell',zone:'The North',color:'#acb8bc',
  stops:[
   ['The double walls','From the winter town, two rings of granite hide a moat between them.',[0,0,41,-31,12,349,37]],
   ['Great Keep','A covered passage leads to the armory above the yard.',[-30,8,41,-47,18,172,40]],
   ['Godswood','A white heart tree leans over a pool of still, cold water.',[49,18,15,-2,5,51,47]],
   ['Winter town','Cook fires mark the houses occupied even in the long summer.',[0,-98,19,1,1,84,47]]
  ]
 }
};
