"""Paint a continuous relief surface over the community coastlines.
The work grid is stored north-up, in fictional Mercator chart units.
"""
from geoinfo import *
import os,sys,math,time,cv2 as cv,numpy as np,pathlib
from PIL import Image
cv.setNumThreads(2)
OUT=pathlib.Path("../dist/geo")
D=math.pi/180
def north(v):
 return np.arcsinh(np.tan(v*D))/D
def toxy(lnglat):return (lnglat[0],north(lnglat[1]))
def cast(pts):
 a=np.array(pts)[:,:2].copy();a[:,1]=north(a[:,1]);return a
def features(n):
 result=[]
 for p,g in layer(n):
  for s in (list(g.geoms) if g.geom_type.startswith('Multi') else [g]):
   if s.geom_type=='Polygon':shapes=[cast(s.exterior.coords)]+[cast(t.coords) for t in s.interiors]
   else:shapes=[cast(s.coords)]
   a=shapes[0];bb=(a[:,0].min(),a[:,1].min(),a[:,0].max(),a[:,1].max())
   result.append((p,shapes,bb))
 return result
f={n:features(n) for n in 'continents islands landscape lakes rivers roads regions wall politcal locations'.split()}
from eastworld import extend,warp
extend(f)
rnd=np.random.default_rng(345)
bank=(np.clip(rnd.standard_normal((768,768),dtype=np.float32)*.55,-1,1)).astype(np.float32)
def clip(x):
 return np.clip(x,0,1)
def smooth(a,b,x):
 u=clip((x-a)/(b-a));return u*u*(3-2*u)
def mix(a,b,t):return a+(b-a)*t
def u8(v):return np.clip(np.rint(v),0,255).astype("uint8")
def rgb(a):return np.array(a,dtype=np.float32)
def blend(a,b,t):return a+(b-a)*t[...,None]
def blur(a,s):
 if s<4:return cv.GaussianBlur(a,(0,0),s)
 k=2**max(0,int(math.log2(s))-1)
 h,w=a.shape[:2];b=cv.resize(a,(w//k,h//k),interpolation=cv.INTER_AREA)
 return cv.resize(cv.GaussianBlur(b,(0,0),s/k),(w,h),interpolation=cv.INTER_CUBIC)
def dist(mask):
 return cv.distanceTransform(mask.astype(np.uint8),cv.DIST_L2,cv.DIST_MASK_5)
def sdf(mask):return dist(mask)-dist(1-mask)
def shift(a,h,w):return np.roll(a,(h,w),axis=(0,1))
def render(left,top,res=96,span=16,margin=2,verbose=False):
 start=time.monotonic()
 def log(msg):
  if verbose:print('  %.2f '%(time.monotonic()-start),msg,flush=True)
 pad=margin*res;n=(span+2*margin)*res;s=1/res
 X,Y=np.meshgrid(left+((np.arange(n,dtype='float32')+.5)-pad)*s,top-((np.arange(n,dtype='float32')+.5)-pad)*s)
 def relevant(name):
  for p,shapes,(x0,y0,x1,y1) in f[name]:
   if x0<=left+span+margin and y0<=top+margin and x1>=left-margin and y1>=top-span-margin:yield p,shapes
 def pts(a,scale=1):return np.round(((a-[left,top])*[res,-res]+pad-.5)*scale).astype("int32")
 def fill(img,data,val):
  cv.fillPoly(img,[pts(a) for a in data],val)
 def zeros():return np.zeros((n,n),dtype='uint8')
 land=zeros();forest=zeros();rel=zeros();region=zeros();pol=zeros();desert=zeros();swamp=zeros()
 for p,sh in relevant('continents'):fill(land,sh,1)
 for p,sh in relevant('lakes'):fill(land,sh,0)
 for p,sh in relevant('islands'):fill(land,sh,1)
 for p,sh in relevant('politcal'):fill(pol,sh,p['id'])
 for p,sh in relevant('regions'):
  if p['id']==37:fill(desert,sh,1)
 for p,sh in relevant('landscape'):
  if p['type']=='forest':fill(forest,sh,1)
  if p['type']=='swamp':fill(swamp,sh,1)
  if p['type']=='mountain':fill(rel,sh,p['id'])
 river=zeros();major=zeros();road=zeros()
 for p,sh in relevant('rivers'):
  a=pts(sh[0]);cv.polylines(river,[a],False,1,1)
  if p['id'] in (1,2,3,4,5,7,14,16,19,23,24,26,35,52,57,63,65,66,73,110):cv.polylines(major,[a],False,1,1)
 for p,sh in relevant('roads'):
  a=pts(sh[0]);cv.polylines(road,[a],False,1,1)
 log("shapes")
 def noise(c,seed,x=X,y=Y,stretch=1):
  xx=x*(1/c)+((seed*211)%749);yy=y*(stretch/c)+((seed*291)%713)
  xx-=np.floor(xx/768)*768;yy-=np.floor(yy/768)*768
  return cv.remap(bank,xx,yy,cv.INTER_CUBIC,borderMode=cv.BORDER_WRAP)
 def lo(a,b,c,d=0):return a+b*c+d
 big=noise(3.72,31)
 wide=noise(1.53,67)
 mid=noise(.63,12)
 grain=noise(.021,63)
 small=noise(.20,22)
 fine=noise(.065,7)
 n1=.41*big+.3*wide+.21*mid+.12*small+.07*fine
 n2=noise(.57,52)*.64+noise(.165,34)*.27+noise(.05,66)*.15+grain*.1
 bankD=sdf(land)*s
 coast=bankD+np.clip(-bankD*res,-1,1)*(.49*s)+(.028*fine+.014*grain+.034*small)*.42
 fl=clip(.5+coast*res*.72)
 d=dist(1-river)*s
 dm=dist(1-major)*s
 dr=dist(1-road)*s
 log("noise and distances")
 strength=np.zeros(128,dtype='float32')
 for pid,m in {15:.45,16:.52,17:1.05,18:.87,19:1.54,20:1.13,21:.54,22:1.74,23:1.25,24:.75,25:1,26:1.3,27:.8,28:1.3,29:1,30:1.25,31:1,32:1.17,33:1.18,34:1.67,35:1.6,36:1.21,37:1.18,38:.93,39:.89,40:.95,41:1.2}.items():strength[pid]=m
 mountain=strength[rel]
 mountains=clip(mountain)
 mtnD=sdf((rel>0).astype('uint8'))*s
 mbase=smooth(-.78,1.1,mtnD+.36*n2+.26*n1)
 mbase=mbase*(.38+.75*mbase)+.17*smooth(-1.53,.46,mtnD)
 mWeight=blur(mountain,res*.38)/np.maximum(.001,blur(mountains,res*.38))
 mWeight=np.maximum(.62,mWeight)
 mbase=mbase*mWeight
 # Geographic accents for the northern ranges, island spines and volcanic isles
 def hump(x,y,w,h):
  return np.maximum(0,1-((X-x)/w)**2-((Y-y)/h)**2)**1.65
 peaks=np.zeros_like(X)
 for x,y,w,h,k in [(18.8,12.55,2.2,2,1.35),(19.98,12.19,.83,1,1.16),(10.55,6.5,3,4,.8),(7.69,5.72,.77,.84,.85),(14.3,31.35,3.4,5,1.22),(15.2,35.33,1.7,4.1,.8),(12.65,-5.5,2,2,1.1),(21.5,-8.1,2,.6,.37),(7.35,11.82,3.5,2.6,.48),(24.4,7.04,.51,.48,1.4),(80.02,14.55,.97,1.07,1.61),(54.4,-19,6,5,1.25),(24.05,34,1.7,3,1.2),(10.45,32,1.21,1.13,.9),(111.45,-18.72,.43,.41,1.6),(110.516,-19.41,.37,.4,1.5)]:
  if x<70:x,y=warp(x,north(y))
  if x+w>left-margin and x-w<left+span+margin and y+h>top-span-margin and y-h<top+margin:
   peaks=np.maximum(peaks,k*hump(x,y,w,h))
 mbase=np.maximum(mbase,peaks)+.13*peaks
 # Ridged multifractal terrain. The successive octaves track the preceding ridges.
 wx=X+.53*noise(2.4,345)+.17*mid+.067*small+.026*fine+.007*grain
 wy=Y+.5*noise(2.24,13)+.16*noise(.59,18)+.063*noise(.21,108)+.02*noise(.071,219)
 r=np.zeros_like(X);wgt=1
 for i,(size,amp) in enumerate([(1.22,.366),(.58,.261),(.29,.154),(.145,.088),(.074,.046),(.038,.027),(.019,.015),(.011,.008)]):
  it=noise(size,86+i,wx,wy,1.12)
  ridge=np.maximum(0,.94-abs(it))**1.68
  r+=amp*ridge*wgt
  wgt=clip(.36+1.54*ridge)
 r=(.24+r*1.72)*(.95+.16*wide+.08*mid)
 log("ridges")
 dry=smooth(-3,-8,Y+1.4*n1)*smooth(28,23,X)
 dry=np.maximum(dry,smooth(6,-2,Y+2*n1)*smooth(43,59,X)*smooth(105,96,X)*smooth(-17,-11,Y))
 sandSea=clip(hump(99.74,8,7.45,6.66)*2.38+.1*mid+.32*n1)*smooth(93,98,X)
 grey=smooth(129,137,X+n1*3)*smooth(-5,7,Y+n1*2)*smooth(21,15,Y+n1*3)
 shadows=smooth(126,131,X)*smooth(5,-8,Y)*smooth(-24,-19,Y)
 dry=clip(dry+.96*sandSea+.68*grey)
 redWaste=clip(blur(desert.astype('float32'),res*.8))
 dry=clip(dry+.5*redWaste)
 dry*=1-smooth(-28,-34,Y)*smooth(75,68,X)
 dry*=1-smooth(-9,-14,Y)*smooth(28,20,X)
 dry*=smooth(9,14,X)
 volc=clip(hump(*warp(54.5,north(-19)),8,9)*2+n2*.06)
 marsh=clip(blur(swamp.astype('float32'),res*.36)*1.35)
 cold=smooth(14,36,Y)
 farNorth=smooth(30,44,Y+1.8*wide+.53*n2)
 # Slight shelf and rocky headlands falling into the sea, softer valleys near rivers
 valley=mix(.18,1,smooth(.0,.82,d+np.minimum(1,d)*n2*.4))
 hills=.082+.045*big+.065*wide+.045*mid+.032*small+.016*fine+.006*grain
 h=.09+.26*smooth(0,2,coast)*(.7+.32*big)+np.maximum(.005,hills)*(.45+.9*valley)
 h+=mbase*valley*r*.65+smooth(35,50,Y)*(.31+.2*mid+.08*small)
 h*=1-.36*marsh
 h-=.104*(1-smooth(0,.16,d))+.045*(1-smooth(.02,.46,dm))
 h*=.53+.47*smooth(-.02,.6,coast)
 h=.045+np.maximum(.001,h)*smooth(-.08,.09,coast)
 h*=smooth(-.042,.027,coast)
 h=clip(h/3.15)*3.15
 log("elevation")
 # Light travelling from the upper left. Contact and cast shadow at several scales.
 def light(a,strength):
  ay,ax=np.gradient(a,res**-1)
  ay*=strength;ax*=strength;slope=np.sqrt(ax*ax+ay*ay)
  rot=ax*.71+ay*.705
  return ((rot*.77+.66)/np.sqrt(1+slope*slope)),slope
 hsoft=blur(h,.036*res)
 hwide=blur(h,.1*res)
 l1,slope=light(h,.65)
 l2,_=light(hsoft,1.25)
 l3,_=light(hwide,1.55)
 L=l1*.48+l2*.33+l3*.19
 shade=np.zeros_like(h)
 for rad in (.036,.073,.135,.25,.47,.85,1.4,1.95):
  a=h if rad<.1 else hsoft if rad<.5 else hwide
  k=round(rad*res*.707)
  shade=np.maximum(shade,clip((shift(a,k,k)-h-.75*rad)/(rad*1.06+.12)))
 AO=clip((blur(h,.086*res)-h)*4.3)+clip((blur(h,.34*res)-h)*1.4)
 lightness=.82+.59*(L-.34)-shade*.36-AO*.2
 log("illumination")
 # Slope, latitude, aridity and vegetation determine pigment.
 temper=noise(2.8,211)*.35+n1*.47+mid*.22+small*.06
 woods=sdf(forest)*s
 forestD=smooth(-.55,.16,woods+n2*.65+.14*n1)*.95
 forestD=clip(forestD+.78*smooth(.06,.68,temper*-1+.41*n2-.035))
 forestD*=1-smooth(.6,1.26,mbase)*.76
 forestD*=1-.85*shadows-.11*grey
 forestD*=1-smooth(.04,.7,dry)*.91
 forestD*=smooth(.02,.18,coast)
 cold2=smooth(17,39,Y+n1*.85)
 earth=blend(rgb([114,132,80]),rgb([173,157,104]),clip(.23+temper*.94+.21*n2))
 earth=blend(earth,rgb([87,111,94]),cold2*.94)
 earth=blend(earth,rgb([52,107,92]),marsh*.92)
 earth=blend(earth,rgb([138,127,74]),smooth(38,56,X)*smooth(10,2,Y)*.75)
 earth=blend(earth,rgb([202,153,98]),dry)
 earth=blend(earth,rgb([177,92,47]),redWaste*.81)
 earth=blend(earth,rgb([77,72,73]),volc)
 earth=blend(earth,rgb([221,174,96]),sandSea*.7)
 steppe=smooth(50,62,X)*smooth(84,74,X)*smooth(3,8,Y)*smooth(17,13,Y)
 earth=blend(earth,rgb([192,158,73]),steppe*.6)
 earth=blend(earth,rgb([142,139,132]),grey*.91)
 riparian=clip(1-d*1.46)*dry*.74
 earth=blend(earth,rgb([95,138,67]),riparian)
 rock=clip(.04+mbase*.48+smooth(.3,2.8,slope)*.46+n2*.26+smooth(.56,1.4,h)*.31)
 rock=clip(rock-.05*forestD)
 earth=blend(earth,blend(rgb([113,111,104]),rgb([153,101,70]),dry),rock)
 pine=blend(rgb([45,78,59]),rgb([38,66,62]),cold2)
 pine=blend(pine,rgb([34,98,67]),smooth(8,-6,Y)*smooth(39,60,X))
 pine=blend(pine,rgb([66,65,91]),smooth(121,137,X)*smooth(-24,-34,Y))
 woodNoise=(grain*.38+fine*.25+mid*.28+small*.39)
 earth=blend(earth,pine*(1+.48*woodNoise[...,None]),clip(forestD*1.15))
 # Snow gathers in the far north and on cold mountain shoulders.
 snowpoint=1.7-.74*cold-.021*np.maximum(0,Y-20)+.72*dry+.23*smooth(9,1,Y)
 snow=clip(smooth(-.23,.16,h-snowpoint+.13*n2+.13*mid-.034*slope+.18*(L-.43)) +farNorth*.78)
 snow=clip(snow+smooth(35.9,41,Y+1.38*n2+.85*big)*.48)
 snow*=clip(1-forestD*.37)
 snowCol=blend(rgb([158,184,204]),rgb([246,245,235]),clip(.26+.72*L+.22*n2))
 earth=blend(earth,snowCol,snow)
 earth=blend(earth,rgb([58,52,65]),shadows*.82)
 edge=1-smooth(.0,.155,coast+.02*grain)
 sand=blend(rgb([203,171,108]),rgb([146,141,124]),smooth(.0,1.4,mbase+farNorth))
 earth=blend(earth,sand,edge*.66)
 # Broken sandstone, grass and fir texture
 patina=1+.074*grain+.061*fine+.087*small+.11*n1+.06*noise(.011,309)
 earth*=patina[...,None]
 earth*=np.maximum(.26,lightness[...,None])*(1-.045*snow[...,None])
 earth+=rgb([20,35,48])*clip(.69-lightness)[...,None]*1.3
 earth+=rgb([17,12,1])*clip(lightness-.962)[...,None]*2.9
 earth+=rgb([4,6,7])
 earth=np.minimum(earth,210)+np.tanh(np.maximum(0,earth-210)/56)*43
 log("color")
 # Rivers with a pale sunward bank, dark inner channels and a taper to their estuaries.
 a=blur(np.minimum(d,dm*.68),.66)
 ri=smooth(.038,.023,a)
 rive=smooth(.063,.034,a+.005*grain)
 earth=blend(earth,rgb([59,77,63]),.72*rive)
 earth=blend(earth,rgb([54,112,126]),ri*.96)
 earth=blend(earth,rgb([122,162,155]),smooth(.025,.002,a)*.59)
 # Gilded coast. Pale turquoise shoals fall away into the blue-black of the chart.
 rim=smooth(.074,.005,coast)*.87
 earth=blend(earth,rgb([215,192,152]),rim*(1-.65*farNorth))
 deep=rgb([12,36,55])
 shoals=clip(np.exp(np.minimum(0,coast*(2.5+.45*mid))))
 wa=blend(deep,rgb([23,77,89]),clip(shoals**.5*(1+.09*mid+.18*small+.12*fine+.11*grain)))
 wa=blend(wa,rgb([52,133,132]),clip(shoals**2*(.95+.18*mid+.15*grain+.23*fine)))
 wa=blend(wa,rgb([140,198,181]),smooth(-.09,-.03,coast+.032*grain)*.76)
 wa=blend(wa,rgb([4,28,41]),clip(shade*.97))
 for i,c in enumerate([.17,.31,.48,.7,.98,1.32]):
  wa+=rgb([45,62,54])*((1-smooth(0,.021+.011*i,abs(c+coast+.025*small+.011*fine+.01*grain)))*(.24-.037*i))[...,None]
 blood=hump(122.5,11.97,5.61,7.38)
 wa=blend(wa,rgb([126,47,51])*(.82+.15*mid+.3*shoals+.15*small)[...,None],clip(blood*4.2)*.93)
 color=blend(wa,earth,fl)
 # Fog softens the northern, eastern and southern chart limits outside the surveyed area.
 boundary=np.maximum.reduce([Y-55.3,-Y-45.7,X-154.24,np.minimum(1.-X,Y-45.9),np.minimum(X-16,Y-48.)*smooth(46,52,Y)-16*(1-smooth(46,52,Y))])
 dust=smooth(-5,.0,boundary+1.81*big+.74*n2)
 dust=np.maximum(dust,smooth(-1.,0.,boundary))
 color=blend(color,rgb([12,36,55]),dust)
 h*=(1-dust)
 forestD*=(1-dust)
 # Save exact samples for the interactive layers
 trees=clip(forestD*1.35-.2)*smooth(.04,.18,d)*smooth(.03,.113,dr)*smooth(1.73,.6,h)
 trees=trees*smooth(.05,.14,coast)
 extra=np.stack((pol*19,u8(255*trees),u8(255*clip(.52+coast/3.6))),axis=-1)
 cut=np.s_[pad:-pad,pad:-pad]
 log("done")
 return u8(color[cut]),u8(h[cut]*80),extra[cut].copy()
def tile(i,j,res):
 x=-3+16*i;y=64-16*j
 path='bake/'+str(res)+'-'+str(i)+str(j)
 if not os.path.exists(path+'c.png'):
  t0=time.monotonic()
  base=render(x,y,res)
  for img,ext in zip(base,"chm"):
   Image.fromarray(img).save(path+ext+'.png',compress_level=2)
  print('tile',res,i,j,'in',round(time.monotonic()-t0,2),flush=True)
def bland(i,j):
 return (j==0 and i>1) or (j==1 and i in [2,4,5]) or (j==6 and i in [0,1,2,6,7])
def run():
 import concurrent.futures
 if len(sys.argv)>1 and sys.argv[1]=='sample':
  for left,top in [(5,18),(5,37),(11,6)]:
   a=render(left,top,80,16,verbose=True)
   for img,ext in zip(a,"chm"):Image.fromarray(img).save(f'bake/test{top}{ext}.png')
  return
 res=int(sys.argv[1]) if len(sys.argv)>1 else 64
 req=sys.argv[2:] or [str(i)+str(j) for j in range(7) for i in range(10) if not bland(i,j)]
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
  list(pool.map(lambda ij:tile(int(ij[0]),int(ij[1]),res),req))
if __name__=='__main__':run()
