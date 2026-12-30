export const books=['No plot spoilers','A Game of Thrones','A Clash of Kings','A Storm of Swords','A Feast for Crows','A Dance with Dragons'];
export const houses=[
 ['Stark','Winterfell','The North',5,'Direwolf','The Stark kings held the North for thousands of years. When Torrhen Stark knelt before Aegon the Conqueror, he kept Winterfell and took the title of Warden of the North.',['Winterfell','The North','The Wolfswood','Moat Cailin']],
 ['Lannister','Casterly Rock','The Westerlands',10,'Golden lion','The gold beneath Casterly Rock helped make the Lannisters the wealthiest of the great houses. Their own account of the family begins with Lann the Clever, who tricked the Casterlys out of the Rock.',['Casterly Rock','Lannisport','The Westerlands','Castamere']],
 ['Targaryen','Dragonstone','Ancestral seat',0,'Three-headed dragon','The family moved to Dragonstone before the Doom swallowed Valyria. From this island Aegon and his sisters set out to conquer Westeros. The dynasty is in exile when the novels begin.',['Dragonstone','Valyria',"King's Landing",'The Red Keep']],
 ['Baratheon',"Storm's End",'The Stormlands',8,'Crowned stag','Orys Baratheon took the arms, words and stronghold of the last Storm King. At the opening of the novels, three brothers of this house hold the crown, Storm’s End and Dragonstone.',['Storm\'s End',"King's Landing",'Dragonstone','The Stormlands']],
 ['Greyjoy','Pyke','The Iron Islands',6,'Golden kraken','The island lords chose Vickon Greyjoy to lead them after the fall of Harren the Black. His descendants rule from a castle scattered across the sea stacks of Pyke.',['Pyke','The Iron Islands','Lordsport','Old Wyk']],
 ['Tully','Riverrun','The Riverlands',2,'Silver trout','The Tullys were among the first river lords to rise against Harren the Black. Aegon rewarded their support by taking their oaths at Riverrun and placing the riverlands under their rule.',['Riverrun','The Riverlands','Red Fork','The Trident']],
 ['Arryn','The Eyrie','The Vale',9,'Falcon and moon','The Arryns trace their descent to the Andal knight Ser Artys, the Winged Knight. In summer they govern from the Eyrie, then descend to the Gates of the Moon before winter closes the mountain path.',['The Eyrie','Gates of the Moon','The Bloody Gate','The Vale']],
 ['Tyrell','Highgarden','The Reach',12,'Golden rose','For generations the Tyrells served as stewards to the Gardener kings. After the Field of Fire, Harlen Tyrell surrendered Highgarden to Aegon and received it back as lord.',['Highgarden','The Reach','The Mander','Oldtown']],
 ['Martell','Sunspear','Dorne',7,'Sun and spear','Nymeria’s Rhoynish sun and the Martell spear share one shield. Her marriage to Mors Martell began the union of Dorne, where the eldest child inherits regardless of sex.',['Sunspear','Dorne','Water Gardens','The Greenblood']]
].map(([name,seat,region,territory,sigil,note,spots],index)=>({name,seat,region,territory,sigil,note,spots,index}));
export const families=['Stark','Targaryen','Stark','Lannister','Stark','Stark','Tully','Stark','Stark','Tarly','Greyjoy','Lannister','Tarth','Seaworth'];
export const districts=['','The Gift','The Riverlands','Beyond the Wall','The Gift','The North','The Iron Islands','Dorne','The Stormlands','The Vale','The Westerlands','The Crownlands','The Reach'];
export const favorites=['Winterfell',"King's Landing",'Dragonstone','Castle Black','Braavos','The Eyrie','Riverrun','Harrenhal','The Wall','Oldtown','Pyke','Casterly Rock','Highgarden','Sunspear',"Storm's End",'Meereen','Valyria','Qarth','Vaes Dothrak','Volantis','Pentos','The Jade Sea','Yin','Asshai','The Bone Mountains','The Red Waste','The Five Forts','Yeen','The Summer Isles','The Grey Waste'];
export const layerGroups=[
 ['Map details',[
  ['inset','Inset map','Select a point on the world map to jump there.'],
  ['political','Political borders','Colors show the regions of Westeros.'],
  ['heraldry','House shields','Show the great houses at their historic seats.'],
  ['roads','Roads','See the kingsroad and other major routes.'],
  ['labels','Place names','Show the lettering on the map.'],
  ['places','Settlement markers','Mark towns and lesser strongholds.'],
  ['regions','Regions and seas','Label the larger geographic features.'],
  ['bookmarks','Saved places','Add a gold diamond to your favorites.']
 ]],
 ['Appearance',[
  ['buildings','3D landmarks','Show the castle and city miniatures.'],
  ['ships','Sailing ships','Place ships on the open water.'],
  ['grid','Navigation lines','Show the fine lines of a nautical chart.'],
  ['night','Moonlight','Switch to cooler light and glowing windows.'],
  ['motion','Moving water','Let the waves and ships move.']
 ]]
];
export const regions=['The North','The Wall','Beyond the Wall','The Riverlands','The Vale','The Iron Islands','The Westerlands','The Crownlands','The Reach','The Stormlands','Dorne','Free Cities','Essos','The Rhoyne',"Slaver's Bay",'Valyria','Summer Sea','Sothoryos','The Dothraki Sea','Sarnor','Bone Mountains','Jade Sea','Great Moraq','Yi Ti','Shadow Lands','Mountains of the Morn'];
export const hero=name=>favorites.includes(name);
export const groupIcon=type=>{
 if(['City','Town','Village'].includes(type))return 'city';
 if(['Castle','Abandoned castle','Fortification','Ruin','Keep','Tower','Palace'].includes(type))return 'castle';
 if(['Mountains','Mountain','Volcano','Hills','Hill','Pass','Ravine'].includes(type))return 'mountain';
 if(['Region','Continent','Land','Island','Islands','Marsh','Grassland','Desert'].includes(type))return 'places';
 if(['Sea','Bay','Gulf','River','Lake','Ford','Strait'].includes(type))return 'water';
 if(type==='Forest')return 'tree';
 return 'pin'
};
