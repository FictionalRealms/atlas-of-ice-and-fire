"""Interleave elevation, river proximity and shoreline distance for close map views."""
from terrain import *
# Match the broad and ordinary lines of the overview chart.
broad={1,2,3,4,5,7,14,16,19,23,24,26,35,52,57,63,65,66,73,110}
def find_sources():
 lines=[sg.LineString(sh[0]) for p,sh,bb in f['rivers']]
 for i,line in enumerate(lines):
  for v in [line.coords[0],line.coords[-1]]:
   point=sg.Point(v)
   if not any(i!=j and point.distance(o)<.085 for j,o in enumerate(lines)):
    yield v
tips=list(find_sources())

def pack_survey(i,j,res,height,other,path):
 # Use fractional coordinates for narrow streams. Supersampling here keeps
 # curves continuous even when the reader follows a river at maximum zoom.
 dim=1024 if i<=2 and j in (1,2,3,4) else 768 if res>72 else 512
 x=-3+i*16;y=64-j*16
 rf=dim/8
 pad=int(rf*.22)
 def fit(a):return cv.resize(a,(dim,dim),interpolation=cv.INTER_AREA)
 def proximity(major):
  shape=np.ones((2*dim+2*pad,2*dim+2*pad),dtype=np.uint8)
  drawn=False
  for p,sh,(x0,y0,x1,y1) in f['rivers']:
   if x0>x+16.25 or x1<x-.25 or y0>y+.25 or y1<y-16.25 or (p['id'] in broad)!=major:continue
   pts=np.round(16*((sh[0]-[x,y])*[rf,-rf]+pad-.5)).astype('int32')
   cv.polylines(shape,[pts],False,0,1,shift=4)
   drawn=True
  if not drawn:return np.zeros((dim,dim),dtype=np.float32)
  raw=dist(shape)[pad:-pad,pad:-pad]/rf
  return fit(np.maximum(0,1-raw/(.143 if major else .1)))
 coast=fit(other[:,:,2].astype('float32'))/255-.52
 courses=np.maximum(proximity(True),proximity(False))
 # Taper isolated headwaters. Confluences and mouths retain their width.
 for u,v in tips:
  cx,cy=(u-x)*dim/16-.5,(y-v)*dim/16-.5
  rad=.59*dim/16
  if not(-rad<cx<dim+rad and -rad<cy<dim+rad):continue
  if coast[int(np.clip(cy,0,dim-1)),int(np.clip(cx,0,dim-1))]<.045:continue
  a,b=max(0,int(cx-rad)),min(dim,int(cx+rad+1))
  e,d=max(0,int(cy-rad)),min(dim,int(cy+rad+1))
  r=np.hypot(np.arange(a,b)[None,:]-cx,np.arange(e,d)[:,None]-cy)
  area=np.s_[e:d,a:b]
  courses[area]*=1.-.315*np.maximum(0,1.-r/rad)**1.28
 r=fit(height)
 g=u8(255*courses)
 b=u8(255*clip(.5+coast*8.7))
 # No YUV conversion. Fine lines are encoded independently of the height data.
 Image.fromarray(np.stack([r,g,b],axis=-1)).save(path,lossless=True,quality=70,method=3)
if __name__=='__main__':
 from render_all import quality
 for path in sorted((OUT/'ridges').glob('*.webp')):
  i,j=map(int,path.stem)
  res=quality(i,j)
  bake='bake/%d-%d%d'%(res,i,j)
  pack_survey(i,j,res,np.asarray(Image.open(bake+'h.png')),np.asarray(Image.open(bake+'m.png')),path)
