import json,shapely.geometry as sg
def layer(n):
 return [(f['properties'],sg.shape(f['geometry'])) for f in json.load(open(f'data/got_{n}.geojson'))['features']]
if __name__=='__main__':
 for n in 'continents islands landscape regions roads wall politcal locations'.split():
  print('---',n)
  for p,g in layer(n):
   name=p.get("name")
   if n=='islands' and not name:continue
   if n=='locations' and p["size"]<3 and name not in ['Castle Black','Shadow Tower','Eastwatch-by-the-Sea','Highgarden','The Eyrie','Riverrun','Dragonstone','Pyke','Moat Cailin']:continue
   print(f'{p["id"]:3} '+str(name).ljust(24),p.get('type',p.get("ClaimedBy","")),p.get("size",""),'•',*(round(t,2) for t in (g.bounds[:2] if n=='locations' else g.bounds)))
