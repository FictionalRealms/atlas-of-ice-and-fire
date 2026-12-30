from terrain import *
from eastworld import locations
from shapely.ops import nearest_points
import re,collections
districts=['','The Gift','The Riverlands','Beyond the Wall','The Wall','The North','The Iron Islands','Dorne','The Stormlands','The Vale','The Westerlands','The Crownlands','The Reach']
towns=[]
ren={4:"Old Stone Bridge",12:"Ivy-covered Inn",17:"Tumbler's Falls",28:"Village of the Lady of the Leaves",31:"Bracken Inn",37:"Lord Harroway's Town",38:"Inn at the Crossroads",56:"Weeping Town",81:"Sunhouse",109:"Clegane's Keep",118:"The Golden Tooth",142:"Baelish Tower",143:"Coldwater Burn",157:"Castle Cerwyn",178:"Oakenshield",183:"The Torches",237:"Nagga's Hill",238:"Shatterstone"}
types={4:"Bridge",8:"Hill",12:"Inn",16:"Ford",17:"Town",19:"Cave",23:"Ford",29:"Castle",31:"Inn",35:"Inn",37:"Town",38:"Inn",39:"Town",40:"Island",41:"Town",56:"Town",60:"Seat",63:"Seat",64:"Town",68:"Ruin",88:"Ruin",98:"Palace",99:"Ruin",118:"Castle",121:"Mine",125:"Mine",126:"Ford",142:"Tower",144:"Castle",161:"Ruin",165:"Ruin",167:"Village",187:"Keep",188:"Hill",198:"Seat",199:"City",200:"City",236:"Castle",237:"Hill",238:"Castle",239:"Castle",247:"Town"}
for i in range(169,185):types[i]="Abandoned castle"
areaover={5:11,6:11,10:11,39:2,63:8,80:12,119:2,147:5,185:4,100:"Summer Isles",191:"Free Cities",192:"Free Cities",193:"Free Cities",194:"Free Cities",196:"Free Cities",199:"Free Cities",200:"Free Cities",201:"Free Cities",209:"Free Cities",223:"Lhazar",224:"Dothraki Sea",226:"Ghiscar",227:'Sothoryos',228:'Sothoryos',229:'Basilisk Isles',246:'Jade Gates'}
for i in [195,202,203,204,205,206,207,208]:areaover[i]='The Rhoyne'
for i in [212,214,241,242]:areaover[i]='Valyria'
for i in [215,216,217,218,220,221,222,225,233]:areaover[i]="Slaver's Bay"
keyPlaces=["King's Landing","Winterfell","Castle Black","The Eyrie","Riverrun","Casterly Rock","Pyke","Highgarden","Storm's End","Sunspear","Dragonstone","Oldtown","Braavos","Pentos","Volantis","Meereen","Valyria","Vaes Dothrak","Qarth"]
minorPlaces=['The Twins','Harrenhal','White Harbor','The Dreadfort','Moat Cailin','Lannisport','Gulltown','Myr','Qohor','Tyrosh','Norvos','Lys','Lorath','Astapor','Yunkai','Old Ghis','Port of Ibben','Starfall','Hardhome','Last Hearth','Eastwatch-by-the-Sea','Shadow Tower','Yeen','Tall Trees Town','New Ghis','Summerhall','Deepwood Motte','Fist of the First Men']
rankThree=['Karhold','Bear Island','Barrowton','The Arbor','The Neck','Tarth','Skagos','Nightsong','Torrhen\'s Square','Greywater Watch','Harlaw','The Bloody Gate','Crossroads Inn','Duskendale','Maidenpool','The Golden Tooth','The Hightower','Horn Hill','Castamere','The Crag','Seagard','Tower of Joy','Water Gardens','Nightfort','Craster\'s Keep','Oldstones','Sisterton','Stoney Sept','Red Lake','Bitterbridge','Vaes Tolorro','Zamettar','Gogossos']
keyPlaces+=['Asshai','Yin']
minorPlaces+=['Nefer','The Five Forts','Carcosa','Asabhad','Jinqi','Saath','Port Moraq']
rankThree+=['Sarnath','Faros','Stygai','Kayakayanaya','Samyriana','Bayasabhad']
form={x:'citadel' for x in keyPlaces}
form.update({'Castle Black':'watch','Pyke':'isles','Oldtown':'tower','Meereen':'pyramid','Valyria':'doom',"Storm's End":'drum','Braavos':'port','Vaes Dothrak':'gate','Qarth':'eastern','Sunspear':'eastern','The Eyrie':'peak','Riverrun':'red',"King's Landing":'capital','Winterfell':'winter','Dragonstone':'volcano','Highgarden':'garden','Pentos':'eastern','Volantis':'port','Casterly Rock':'rock','Harrenhal':'ruins','The Twins':'twins','White Harbor':'port','Qohor':'eastern','Myr':'port','The Dreadfort':'fort','Yunkai':'pyramid','Astapor':'pyramid','Port of Ibben':'port','Norvos':'eastern','Lys':'port','Tyrosh':'port','Lorath':'port'})
images=[['Winterfell','The North','The Wolfswood','Castle Cerwyn'],["King's Landing","The Red Keep","The Crownlands","Great Sept of Baelor",'Dragonpit'],['Castle Black','The Wall','The Gift','Shadow Tower','Eastwatch-by-the-Sea','Nightfort','Queenscrown','The Gorge'],['Dragonstone','Dragonmont'],['Pyke','The Iron Islands','Lordsport'],['Riverrun','The Riverlands','The Trident'],['The Eyrie','The Vale','Mountains of the Moon','Gates of the Moon'],['Casterly Rock','The Westerlands','Lannisport'],['Highgarden','The Reach'],["Storm's End",'The Stormlands','Shipbreaker Bay'],['Oldtown','The Citadel','The Hightower','Starry Sept'],['Sunspear','Dorne','Water Gardens'],['Harrenhal','Gods Eye','Isle of Faces'],['Braavos'],['Pentos','The Free Cities','Essos'],['Volantis','The Rhoyne'],['Vaes Dothrak','The Dothraki Sea','Mother of Mountains','Womb of the World'],['Valyria','The Smoking Sea','Tyria','Oros'],['Meereen',"Slaver's Bay"],['Qarth'],['The Frostfangs','The Haunted Forest','Beyond the Wall','Hardhome','Whitetree','Skirling Pass','Fist of the First Men','Skagos','Ibben','Port of Ibben',"Craster's Keep"],['The Sunset Sea','The Narrow Sea','The Shivering Sea','The Summer Sea','The Stepstones','The Summer Isles','The Arbor','Westeros']]
images+=[
 ['Asshai','The Shadow Lands','Stygai'],
 ['Yin','Yi Ti','Jinqi','Asabhad'],
 ['The Bone Mountains','The Steel Road','The Sand Road','The Stone Road','Kayakayanaya','Samyriana','Bayasabhad'],
 ['The Jade Sea','The Jade Gates','Great Moraq','Leng','Marahai','Cinnamon Straits'],
 ['The Red Waste','Vaes Tolorro','The Great Sand Sea'],
 ['The Five Forts'],['Yeen','Sothoryos','Zamettar'],['Tall Trees Town','The Summer Isles','Naath'],['The Grey Waste']
]
form.update({'Asshai':'obsidian','Yin':'jade','The Five Forts':'five','Nefer':'fort','Jinqi':'jade','Asabhad':'jade','Carcosa':'obsidian','Port Moraq':'port','Saath':'port','Yeen':'ruins','Sarnath':'ruins'})
if pathlib.Path('../dist/art/5.webp').exists():
 images+=[[n]for n in ['The Twins','White Harbor','The Dreadfort','Lys','Tyrosh','Myr','Norvos','Lorath','Qohor']]
else:images+=[[]for _ in range(9)]
images+=[['Astapor'],['Yunkai'],['Port Moraq'],['Carcosa','The Hidden Sea'],['Nefer'],['Saath'],['Sarnath','Sarnor'],['Port of Ibben','Ibben'],['The Stepstones']]
imgkeys={n:i for i,group in enumerate(images) for n in group}
def r5(a):return round(float(a),5)
def pt(v):return [r5(x) for x in warp(*toxy(v))]
def parse(name):return json.load(open(name+'.json'))
def slug(name):return re.sub('[^a-z0-9]+','-',name.lower().replace("'","")).strip('-')
w=parse("westeros");e=parse("east");entries=w|e
def featureset(name):
 return [s.strip().split('|') for s in open(name+'.tsv').read().splitlines() if s.strip()]
areas=featureset('areas')
areanames=set(f[0] for f in areas)
areanames.update(['The Dothraki Sea','The Red Waste','Sothoryos','The Smoking Sea','The Disputed Lands','Forest of Qohor',"Slaver's Bay",'The Gulf of Grief','The Summer Isles','The Wall','The Bone Mountains','The Painted Mountains','The Haunted Forest','The Kingswood','The Wolfswood','The Frostfangs','The Red Mountains','Mountains of the Moon','The Neck','The Stepstones'])
secondary={'The Wall','The Dothraki Sea','The Red Waste',"Slaver's Bay",'The Summer Isles','The Stepstones','The Smoking Sea','Sothoryos','The North','Beyond the Wall','The Narrow Sea','The Shivering Sea','The Sunset Sea','The Summer Sea','The Crownlands','The Iron Islands','The Westerlands','The Riverlands','The Reach','The Vale','Dorne','The Stormlands','The Free Cities'}
def add(name,x,y,typ,area,estimated=False,id=-1):
 display=ren.get(id,name)
 if str(area).isdigit():area=districts[int(area)]
 desc,house,link=entries[name]
 if house=="Night's Watch":house='Night’s Watch'
 rank=1 if display in keyPlaces else 2 if display in minorPlaces else 3 if display in rankThree or name in rankThree or typ=='City' else 4 if typ in ['Town','Castle','Ruin','Island','Forest','River','Palace','Mountains','Pass','Region'] else 5
 d=dict(id=slug(display),name=display,xy=pt((float(x),float(y))),type=typ,region=area,rank=rank,desc=desc,wiki=link)
 if display in locations:d['xy']=list(locations[display])
 if house:d['house']=house
 if estimated:d['est']=1
 if name in areanames:
  d['area']=1 if name in secondary else 2
  if name in ['Westeros','Essos']:d['area']=3
 if display in form:d['model']=form[display]
 if display in imgkeys:d['art']=imgkeys[display]
 elif typ=='Abandoned castle' or area=='The Wall':d['art']=2
 if name!=display:d["alias"]=name
 towns.append(d)
ps=layer('politcal')
fix={191:[31.8168,-9.0574],212:[56.5584,-11.6014],214:[55.9117,-18.4997],220:[64.9635,-15.284],222:[67.1272,-9.5123]}
for p,g in layer("locations"):
 name=p['name'];i=p['id']
 if not name or name not in entries:continue
 who=areaover.get(i,min(ps,key=lambda q:q[1].distance(g))[0]['id'])
 typ=types.get(i,p["type"])
 add(name,*fix.get(i,g.coords[0]),'Village' if typ=="Other" else typ,who,not p['confirmed'] or i==147,i)
for a in featureset('extra'):add(*a,True)
for a in parse('east-extras'):add(*a,True)
for name,x,y,kind,area,wiki,desc in areas:
 entries[name]=[desc,'',wiki];add(name,x,y,kind,area,False)
secondary.update(['Yi Ti','The Jade Sea','The Shadow Lands','Plains of the Jogos Nhai','The Grey Waste','The Thousand Islands','Ulthos','Leng','The Bone Mountains','Sarnor','Great Moraq','The Bleeding Sea'])
for n,(desc,wiki,kind,area,anchor) in parse('fareast').items():
 entries[n]=[desc,'',wiki]
 if kind not in ['City','Ruin','Pass','Fortresses']:areanames.add(n)
 add(n,0,0,kind,area,True)
assert len(towns)==len(set(a['id'] for a in towns))
print(f'{len(towns)} locations, {len([p for p in towns if p.get("model")])} miniatures')
print([(p['name'],p['xy'],p['region'],p.get('house')) for p in towns if p['rank']==1])
wall=[pt(a) for a in layer('wall')[0][1].coords]
data=dict(places=towns,wall=wall)
allp={a.get('alias',a['name']):a for a in towns}|{a['name']:a for a in towns}
journeys=[]
gates=parse('gates')
corrections={('Arya Stark',4):'Syrio Forel teaches Arya to fight. Later, Yoren pulls her from the crowd at the Great Sept.',
 ('Theon Greyjoy',4):'After the ambush, Theon urges Robb to execute the captured Jaime.',
 ('Samwell Tarly',5):'Jon gives Sam an old horn and a handful of dragonglass arrowheads.',
 ('Sansa Stark',7):'Traveling as Alayne, Sansa passes the foot of the Giant’s Lance on her way to the Eyrie.',
 ('Tyrion Lannister',9):'Tyrion arrives on Joffrey’s nameday and presents his father’s letter to the council.',
 ('Catelyn Stark',15):'Catelyn tries to reconcile the Baratheon brothers at a tense parley.'}

if pathlib.Path('journeys.json').exists():
 for j in parse('journeys'):
  stops=[]
  for i,(b,n,c) in enumerate(j['stops']):
   p=allp.get(n)
   if p:stop=dict(book=b,id=p['id'],note=c)
   else:stop=dict(book=b,name=n,xy=pt(parse('journey-extras')[n]),note=c)
   via=j.get('via',{}).get(str(i),[])
   if via:stop['via']=[pt(a) for a in via]
   if j['name']=='Daenerys Targaryen':
    if i==5:stop['via']=[[59.87,12.4],[62.06,11.32],[64.34,10.92],[67.58,10.09],[72.91,12.66],[76.67,13.13]]
    if i==9:stop['via']=[[87.82,-10.82],[86.81,-11.07],[86.13,-11.12],[85.34,-11.4],[84.23,-11.98]]+stop['via'][5:]
    if i==6:stop['via']=[[78.04,13.34],[76.86,10.24],[75.03,8.42],[74.6,7.41]]
   stop['chapter']=gates[j['name']][i]
   stop['note']=corrections.get((j['name'],i+1),c)
   stops.append(stop)
  assert len(stops)==len(gates[j['name']])
  assert [(s['book'],s['chapter']) for s in stops]==sorted((s['book'],s['chapter']) for s in stops)
  journeys.append(dict(name=j['name'],id=slug(j['name']),sub=j['sub'],stops=stops))
data['journeys']=journeys
pathlib.Path('../src/geography.js').write_text('\n'.join('export const '+k+'='+json.dumps(v,ensure_ascii=False,separators=(',',':')).replace('},{','},\n{')+';' for k,v in data.items())+'\n')
