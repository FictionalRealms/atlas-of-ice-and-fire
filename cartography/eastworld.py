"""Original eastern geography sketched in world units. 
The chart east of Qarth uses the relative locations in the books and gazetteer, 
informed by Abjiklam's Known World and the Roberts atlas, with invented coastal
and terrain detail. Coordinates are estimates.
"""
import math,numpy as np
from shapely.geometry import Polygon,LineString,Point

def warp(x,y):
 # Gradually reconcile the old SE-facing chart with the later E-facing coast.
 if x<38:return x,y
 if y>29: # isolate Ibben
  return x+8.25,y-4.45
 if y< -29 and x<72: # southern continent, basilisk isles, Naath
  return x-3+(x-62)*.05, (y+34)*1.24-21.55
 # Gradual change of bearing across Qohor and the grass sea
 factor=np.interp(x,[38,43,47,53,63,75,84,89,92,95],[0,.012,.17,.368,.596,.801,.921,1,1,1])
 skew=18.75-.225*y
 if y< -27:skew+=.015*(y+27)
 high=1.82*math.exp(-((x-66)/9)**2) * max(0,min(1,(y+4)/11))
 return x,y+factor*skew+high
# hand-recorded anchors in the new chart
locations={
'The Jade Sea':(108.3,-13.4),'The Jade Gates':(88.35,-10.5),'Great Moraq':(88.91,-17.24),'Faros':(85.99,-13.77),'Port Moraq':(88.84,-23.86),'Cinnamon Straits':(87.45,-25.41),
'Marahai':(110.95,-20.73),'Leng':(122.0,-12.12),'Ulthos':(138.2,-33.6),'Saffron Straits':(136.9,-23.1),'Asshai':(130.66,-20.35),'The Shadow Lands':(134.4,-14.72),'Stygai':(133.18,-16.54),'Mountains of the Morn':(134.65,-3.35),'The Hidden Sea':(137.25,-7.85),'Carcosa':(138.58,-8.84),'The Five Forts':(128.27,3.91),
'Yi Ti':(112.83,3.17),'Yin':(111.42,-5.38),'Asabhad':(99.67,-1.56),'Jinqi':(122.47,-5.08),'Tiqui':(104.27,1.49),'Trader Town':(104.33,8.75),'The Shrinking Sea':(108.33,7.26),'The Bleeding Sea':(121.82,10.46),'The Great Sand Sea':(100.23,8.42),
'The Steel Road':(90.55,14.35),'The Stone Road':(90.16,8.75),'The Sand Road':(89.5,2.68),'Kayakayanaya':(94.76,14.55),'Samyriana':(94.15,8.44),'Bayasabhad':(94.32,2.83),
'The Grey Waste':(140.18,10.62),'Mossovy':(137.16,22.22),'Nefer':(121.65,20.43),'The Thousand Islands':(120.14,32.17),'Plains of the Jogos Nhai':(110.95,14.34),'Leviathan Sound':(104.23,21.08),
'Kingdom of the Ifequevron':(72.03,18.54),'Omber':(66.3,20.44),'Bay of Tusks':(69.86,23.11),'Saath':(57.86,15.87),'The Sarne':(58.85,14.73),'Sarnor':(61.04,13.07),'Sarnath':(58.08,11.84),
'Vaes Dothrak':(79.25,14.1),'Mother of Mountains':(80.02,14.55),'Womb of the World':(79.43,13.84),'The Dothraki Sea':(67.34,8.91),'The Bone Mountains':(91.47,10.97),'Essos':(83.0,9.5),'The Red Waste':(81.06,1.36),'The Shivering Sea':(40.8,27.56),
}
locations.update({'The Tor':(20.6458,-7.3542),'Tarbeck Hall':(7.1042,4.0208),'Baelish Tower':(25.3958,16.1042),'Hardhome':(21.3542,41.0208),'Faros':(86.0625,-13.6458),'Carcosa':(138.6875,-8.8542),'Jinqi':(122.6458,-5.0208),'The Jade Gates':(88.72,-10.67)})
def rngcurve(r,coords,amount=.128,minimum=.14):
 def fractal(a,b):
  dx=b[0]-a[0];dy=b[1]-a[1];l=math.hypot(dx,dy)
  if l<=minimum:return [a]
  offset=r.uniform(-1,1)*amount*min(l,3)
  t=.5+r.uniform(-.13,.13)
  c=(a[0]+t*dx-offset*dy/l,a[1]+t*dy+offset*dx/l)
  return fractal(a,c)+fractal(c,b)
 pts=[]
 for a,b in zip(coords,coords[1:]):pts+=fractal(a,b)
 return np.asarray(pts+[coords[-1]])
def extend(f):
 r=np.random.default_rng(246)
 def row(p,sh):
  a=sh[0];return p,sh,(*a.min(0),*a.max(0))
 def add(n,pts,name='',typ='',id=0):
  f[n].append(row(dict(type=typ,id=id,name=name),[np.array(pts)]))
 def area(n,points,name='',typ='',id=0,rough=.185):
  pts=rngcurve(r,list(points)+[points[0]],rough)
  add(n,pts,name,typ,id)
 def isle(x,y,w,h,ang=0,name='',dest='islands'):
  co=math.cos(ang);si=math.sin(ang)
  ring=[]
  for a in np.arange(0,math.pi*2,.524):
   j=r.uniform(.7,1.21)
   dx=w*math.cos(a)*j;dy=h*math.sin(a)*j
   ring.append((x+dx*co-dy*si,y+dy*co+dx*si))
  area(dest,ring,name,rough=.229)
 def river(name,coords,major=True):
  add('rivers',rngcurve(r,coords,.126,.106),name,id=110 if major else 111)
 def road(name,coords):
  add('roads',rngcurve(r,coords,.067,.21),name,id=101)
 def feature(typ,coords,width,id=19):
  a=rngcurve(r,coords,.13,.33)
  g=LineString(a).buffer(width,quad_segs=8)
  area('landscape',list(g.exterior.coords)[:-1],'',typ,id)
 def mountains(coords,width,id=19):feature('mountain',coords,width,id)
 def forest(coords,width):feature('forest',coords,width,13)
 def lake(name,coords):area('lakes',coords,name,rough=.21)
 # bridge the two shores of the older clipped chart with a ragged coast
 for name,rows in list(f.items()):
  parts=[]
  for p,sh,b in rows:
   a=sh[0]
   if b[2]<38 or name=='politcal':parts.append((p,sh,b));continue
   if name=='lakes' and p['id'] in [16,19]:continue
   if name=='rivers' and p['id']==55:continue
   if name=='landscape' and p['id'] in [33,34,35,14]:continue
   if name=='regions' and p['id']==37:continue
   if name=='continents' and p['id']==3:
    northwest=a[:np.argmax(a[:,0]>72)]
    pa=[warp(*q) for q in northwest]
    pa+=list(rngcurve(r,[pa[-1],(73.6,-25.43),(73.14,-27.1),(70.86,-27.8),(72.3,-30.7),(75.5,-31.9),(75.1,-33.1),(74.2,-35.27),(75.35,-37.87),(73.19,-39.73),(73.72,-44.44),(75.3,-51.5),(48,-51.5),(49.8,-42.6),(50.7,-40.51),(49.51,-39.15),(51.6,-38.53),pa[0]],.174))[1:]
    parts.append(row(p,[np.array(pa)]));continue
   changed=[np.array([warp(*q) for q in ring])for ring in sh]
   if name=='continents' and p['id']==2:
    a=changed[0];i=a[:,0].argmax()
    up=a[i];down=a[i+1]
    # Windward shore of the Bones, Leviathan Sound, and the Thousand Islands
    east=[up,(93.16,23.72),(94.64,24.54),(97.02,23.71),(98.08,24.27),(97.93,22.73),(96.41,21.16),(97.56,20.81),(99.51,19.08),(100.67,19.55),(103.44,18.64),(106.49,18.36),(108,18.66),(109.62,20.21),(112.47,19.96),(114.6,21.24),(117.44,20.58),(118.83,21.03),(120.43,20.42),(121.65,20.52),(123.63,22.23),(125.86,22.64),(129.79,23.92),(130.53,25.11),(134.18,26.15),(137.01,28.31),(138.72,26.69),(141.46,28.76),(145.35,31.86),(149.89,32.17),(155.85,34.3),(160.42,33.41),(160,-17.12),
         (148.6,-17.49),(146,-16.45),(143.86,-18.39),(140.6,-18.02),(138.55,-19.81),(135.86,-19.12),(132.68,-20.73),(130.63,-20.45),(129.78,-18.71),(130.56,-16.65),(129.03,-14.46),(129.67,-11.48),(128.92,-10.12),(127.24,-7.17),(125.28,-5.77),(122.48,-5.13),(120.21,-3.54),(117.18,-4.79),(115.33,-3.76),(113.21,-4.11),(112.77,-5.32),(111.44,-5.43),(109.5,-4.18),(105.83,-4.18),(106.79,-2.88),(104.63,-3.18),(103.73,-2.16),(101.43,-2.34),(99.66,-1.69),(97.97,-2.34),(96.68,-2),(94.33,-3.42),(93.51,-3.13),down]
    changed[0]=np.concatenate([a[:i],rngcurve(r,east,.202,.113),a[i+2:]])
   parts.append(row(p,changed))
  f[name]=parts
 # A small rocky prison island amid the Sea of Dorne
 area('islands',[(19.218,-6.263),(19.175,-6.163),(19.292,-6.057),(19.408,-6.104),(19.499,-6.201),(19.389,-6.242)],'Ghaston Grey')
 # The south of Essos, Greater Moraq and the Jade Sea.
 area('islands',[(85.77,-11.86),(87.9,-11.16),(89.51,-11.25),(90.4,-12.8),(93.35,-13.18),(93.56,-15.72),(92.54,-16.69),(94.2,-18.41),(93.1,-20.35),(91.01,-21.58),(90.2,-23.17),(88.85,-24.04),(87.02,-22.28),(87.24,-20.1),(85.43,-18.37),(85.8,-15.81),(85.15,-14.56),(86.28,-13.86)],'Great Moraq')
 area('islands',[(119.88,-7.91),(121.33,-8.09),(122,-8.96),(123.76,-8.97),(124.82,-11.35),(124.13,-12.23),(125.04,-13.58),(123.91,-15.41),(121.78,-15.29),(120.13,-14.1),(119.68,-12.61),(118.76,-10.28)],'Leng')
 area('islands',[(109.45,-17.43),(108.88,-19.23),(109.62,-20.33),(111.68,-20.6),(112.93,-19.74),(113.64,-18.55),(113.88,-20.13),(112.51,-21.41),(110.93,-21.64),(108.85,-20.85),(108.08,-18.87)],'Marahai')
 isle(110.516,-19.41,.35,.24);isle(111.48,-18.72,.4,.42)
 area('continents',[(125.7,-50),(125.23,-44.36),(128.14,-42.65),(127.61,-40.38),(129.44,-37.15),(128.69,-34.43),(130.46,-31.11),(129.14,-29.46),(129.64,-25.58),(131.62,-26.76),(133.04,-25.71),(136.66,-25.39),(139.69,-27.65),(143.72,-27.77),(147.12,-25.08),(151.2,-26.9),(156.81,-26.11),(160,-24.84),(161,-50)],'Ulthos')
 for values in [(89.94,-10.86,.5,.35,.35),(82.9,-13.8,.39,.52,.64),(86.44,-23.87,.62,1.36,1.08),(85.35,-25.3,.57,1.23,-.6),(90.6,-26.47,1.31,.83,1.1),(85.15,-27.35,.89,1.39,.28),(88.63,-29.25,1.72,2.05,.17),(90.42,-31.59,1.41,.95,.29),(94.99,-30.41,.87,.46,.7),(93.81,-34,1.12,.48,.23),(142.38,-22.61,2.67,1.37,.04),(142.72,-24.08,.59,.34,0),(129.39,-24.38,.55,.42,0)]:isle(*values)
 for i in range(63):
  x=r.uniform(84,96);y=r.uniform(-34.5,-23.5)
  isle(x,y,r.uniform(.04,.34),r.uniform(.043,.32),r.uniform(0,6))
 # The archipelago is deliberately irregular, clustered around a few larger islands.
 for count,x,y,w,h in [(69,111,31.4,5.3,4.65),(45,118.25,26.92,5.32,2.86),(72,120.25,34.26,6.36,6.79),(58,128,33.34,5.44,5.16),(17,115.6,40.83,4.42,2.58)]:
  for i in range(count):
   q=r.uniform(0,6.28);l=r.uniform(.1,1)**.52
   k=.034+.71*r.random()**3
   isle(x+w*l*math.cos(q),y+h*l*math.sin(q),k,k*r.uniform(.59,1.93),r.uniform(-1.43,1.17))
 isle(120.14,32.17,1.18,1.6,.46)
 # Cold islands and outposts of Ibben
 for values in [(59.44,34.4,.43,.73,-.67),(62.71,32.18,.74,.25,1.16),(68.09,29.67,1.25,.41,.82),(68.82,30.85,.49,.28,0),(78.44,27.04,.86,.52,0),(80.85,28.26,.31,.27,0),(95.45,26.16,.63,.78,0),(98.64,23.95,.73,.42,.5)]:isle(*values)
 # Interior seas
 lake('The Bleeding Sea',[(118.56,16.85),(120.64,15.92),(122.66,16.84),(124.42,14.48),(123.12,12.25),(124.4,11.15),(124.09,9.13),(126.07,6.62),(123.14,6.83),(121.22,7.83),(119.79,10.39),(120.3,11.9),(118.14,14.86)])
 isle(121.43,14.75,.52,1.28,.41)
 lake('The Hidden Sea',[(135.35,-6.76),(136.55,-6.25),(137.74,-7.13),(139.21,-7.64),(138.69,-9.14),(136.64,-8.97),(135.58,-8.13)])
 for x,y,w,h,ang in [(108.33,7.26,1.63,1.95,.37),(106.24,8.68,.57,1.08,.64),(109.27,10.13,.83,.53,.11),(112.76,9.47,1.51,.9,.6),(112.75,7.01,.98,.85,0),(109.99,5.38,.52,.36,.12),(106.52,6.72,.61,.38,.44),(110.73,8.41,.43,.56,.28),(114.88,7.67,.71,.36,1.3),(63.99,14.62,.81,.52,.1),(64.88,15.41,.93,.34,.6),(64.52,16.42,.78,.36,.81),(66.67,13.54,.57,.71,.41),(79.43,13.85,.27,.16,.5)]:isle(x,y,w,h,ang,dest='lakes')
 # Mountains and biomes. Widths are regional approximations, not survey data.
 mountains([(94.13,25.1),(94.76,23.71),(91.23,20.3),(90.12,17.48),(91.38,15)],2.17,22)
 mountains([(89.19,14.07),(91.11,12.77),(90.14,9.57)],1.75,22)
 mountains([(90.16,8.13),(89.15,6.4),(89.45,3.25)],1.86)
 mountains([(89.44,2.36),(91.45,.38),(90.37,-2.85)],1.38,25)
 mountains([(98.45,17.16),(97.26,14.75),(98.44,13.32)],.83,23)
 mountains([(80.15,14.97),(80.45,14.54)],.92,34)
 mountains([(71.5,1.05),(74.55,.58),(76.26,2.73),(78.01,4.16)],.95,25)
 mountains([(76.56,4.92),(79.94,3.56),(80.75,4.14)],.78,23)
 mountains([(104.74,3.74),(106.17,1.57),(107.41,.61)],.79,26)
 mountains([(130.72,2.38),(131.45,-.72),(134.62,-3.37),(135.83,-5.16),(138.29,-5.66),(141.69,-8.02),(140.62,-10.45),(137.41,-11.85)],2.04,34)
 mountains([(131.02,-4.31),(130.07,-9.85),(132.22,-11.57),(131.85,-14.3),(131.65,-18.3)],1.53,19)
 mountains([(136.23,-12.1),(134.73,-15.49),(133.76,-18.31)],1.44,22)
 mountains([(138.99,-13.2),(141.36,-15.13),(145.01,-15.37)],1.53,23)
 mountains([(144.31,1.53),(143.18,-2.35),(146.64,-4.17)],1.33,23)
 mountains([(87.91,-15.31),(89.3,-16.23),(90.85,-18.87)],1.27,23)
 mountains([(121.56,-9.33),(122.7,-13.47)],1.01,26)
 mountains([(65.22,-28.01),(60.65,-33.28),(62.41,-39.44),(57.3,-44.32)],1.95,34)
 mountains([(131.14,-40.55),(136.61,-36.99),(133.14,-29.81)],1.73,23)
 forest([(69.21,18.51),(73.64,19.59),(77.97,19.01),(84.96,19.28)],2.47)
 forest([(125.23,20.28),(131.46,20.39),(137.2,24.51),(147.67,27.45),(154.48,28.1)],4.17)
 forest([(100.14,-2.12),(106.06,-2.39),(111.38,.52),(115.72,1.01),(122.43,.22),(127.39,-3.08)],4.27)
 forest([(119.58,-8.33),(122.12,-11.46),(123.83,-15.85)],3.25)
 forest([(87.1,-14.81),(91.44,-18.41),(88.45,-26.46)],4.07)
 forest([(63.03,-22.2),(58.76,-29.04),(66.21,-33.36),(56.83,-38.17),(63.51,-46.92)],10.73)
 forest([(132.83,-32.2),(151.51,-32.6),(143.53,-44.92),(129.72,-43.4)],8.9)
 area('regions',[(70.92,3.01),(73.91,2.17),(77.08,3.47),(80.83,5.7),(86.72,4.19),(90.22,2.02),(90.55,-10.2),(76.02,-9.52),(72,-5.7)],'The Red Waste','desert',37)
 # Rivers, delta distributaries and mountain roads
 river('Ash',[(135.46,-12.03),(135.83,-13.38),(134.68,-14.56),(133.18,-16.54),(132.11,-18.56),(130.66,-20.35),(130.47,-20.82)])
 river('Ash',[(132.48,-13.69),(132.87,-15.71),(133.18,-16.54)],False)
 river('Yi Ti',[(120.75,9.12),(120.65,6.04),(118.44,3.01),(120.53,.02),(121.3,-3.91),(122.47,-5.08),(122.39,-5.41)])
 river('Yi Ti',[(121.3,-3.91),(120.25,-3.84),(119.68,-4.86)],False)
 river('Yi Ti',[(107.76,7.24),(108.25,4.83),(109.8,3.41),(109.34,.84),(111.77,-1.21),(111.42,-5.38),(111.55,-6.02)])
 river('Yi Ti',[(113.04,7.02),(112.66,5.23),(111.68,3.92),(109.8,3.41)],False)
 river('Yi Ti',[(105.91,6.59),(104.43,4.4),(104.27,1.49),(102.46,.03),(99.67,-1.56),(99.72,-2.31)])
 river('Nghai',[(119.82,15.34),(120.67,17.4),(121.65,20.43),(121.57,20.94)])
 river('Moraq',[(90.14,-17.77),(89.62,-15.11),(87.78,-14.87),(85.99,-13.77),(85.56,-13.7)])
 river('Sarne',[(71.12,6.61),(68.25,7.26),(66.96,10.92),(63.2,10.81),(61.54,11.52),(60,11.08),(58.08,11.84),(58.85,14.73),(57.86,15.87),(57.54,17.75)])
 river('Sarne',[(58.85,14.73),(60.3,15.58),(60.06,17.48)])
 river('Sarne',[(57.34,4.94),(55.53,8.13),(57.03,9.94),(58.08,11.84)])
 river('Sarne',[(64.04,14.63),(61.64,13.83),(61.54,11.52)],False)
 river('Sarne',[(69.45,10.83),(68.37,14.56),(70.28,18.16),(70.14,22.55)])
 road('Steel Road',[(79.25,14.1),(86.1,12.92),(89.35,14.03),locations['The Steel Road'],(92.61,14.04),locations['Kayakayanaya']])
 road('Stone Road',[(84.37,8.03),(87.65,8.9),locations['The Stone Road'],(91.48,8.44),locations['Samyriana']])
 road('Sand Road',[(81.86,.16),(85.95,2.98),locations['The Sand Road'],(92.35,2.1),locations['Bayasabhad']])
