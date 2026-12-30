from render_all import *
from banks import pack_survey
import json
from pathlib import Path
(OUT/'detail').mkdir(exist_ok=True)
(OUT/'ridges').mkdir(exist_ok=True)
def write(image,filename,q):
 Image.fromarray(image).save(filename,quality=q,method=4)
def pack():
 M=24
 W,H=M*160,M*112
 overview=np.zeros((H,W,3),np.uint8);overview[:]=[12,36,55]
 height=np.zeros((H,W),np.uint8)
 districts=np.zeros_like(height)
 cover=np.zeros_like(height);ocean=np.zeros_like(height)
 tiles=[]
 for i in range(10):
  for j in range(7):
   if bland(i,j):continue
   res=quality(i,j)
   scale=M*16
   a,b=i*scale,j*scale
   path='bake/%d-%d%d'%(res,i,j)
   c=np.asarray(Image.open(path+'c.png'));h=np.asarray(Image.open(path+'h.png'));m=np.asarray(Image.open(path+'m.png'))
   cut=np.s_[b:b+scale,a:a+scale]
   # Areas with no exposed land are rendered at the native resolution of the sea shader.
   if h.max():
    write(c,OUT/('detail/%d%d.webp'%(i,j)),90 if res>100 else 86)
    # Stream the fine relief separately. Use the shared elevation along the seams.
    pack_survey(i,j,res,h,m,OUT/('ridges/%d%d.webp'%(i,j)))
    tiles.append([i,j])
   overview[cut]=cv.resize(c,(scale,scale),interpolation=cv.INTER_AREA)
   height[cut]=cv.resize(h,(scale,scale),interpolation=cv.INTER_AREA)
   districts[cut]=cv.resize(m[:,:,0],(scale,scale),interpolation=cv.INTER_NEAREST)
   cover[cut]=cv.resize(m[:,:,1],(scale,scale),interpolation=cv.INTER_AREA)
   ocean[cut]=cv.resize(m[:,:,2],(scale,scale),interpolation=cv.INTER_AREA)
 print(tiles)
 write(overview,OUT/'surface.webp',94)
 Image.fromarray(height).save(OUT/'relief.png',compress_level=9)
 # Rivers are part of the shaded relief. Roads are distance fields so their line widths adapt at every zoom.
 shape=np.zeros_like(height)
 for p,sh,box in f["roads"]:
  for s in sh:
   line=np.round((s-[-3,64])*[M,-M]-.5).astype("int32")
   cv.polylines(shape,[line],False,255,1)
 d=dist(255-shape)
 ds=u8(255*np.maximum(0,1-d/6))
 Image.fromarray(ds).save(OUT/'roads.png',compress_level=9)
 Image.fromarray(cv.resize(districts[:M*80,:M*32],(32*32,32*80),interpolation=cv.INTER_NEAREST)).save(OUT/'realms.png',compress_level=9)
 Image.fromarray(cv.resize(cover,(W//3,H//3),interpolation=cv.INTER_AREA)).save(OUT/'wood.png',compress_level=9)
 Image.fromarray(overview).resize((1600,1120),Image.Resampling.LANCZOS).save('bake/overall.jpg',quality=94)
 Image.fromarray(overview[225:1912,:780]).resize((704,1523),Image.Resampling.LANCZOS).save('bake/west.jpg',quality=95)
 # seamless multifrequency sample texture for the water
 x,y=np.meshgrid(np.arange(512,dtype='float32'),np.arange(512,dtype='float32'))
 z=np.zeros_like(x)
 for freq in [4,8,16,32,64,128,256,512]:
  g=rnd.normal(0,1,(freq,freq)).astype('float32')
  z+=cv.remap(g,x*freq/512,y*freq/512,cv.INTER_CUBIC,borderMode=cv.BORDER_WRAP)/freq**.59
 w=u8(128+z/z.std()*44)
 Image.fromarray(w).save(OUT/'noise.png')
 (Path('../src')/'tiles.js').write_text('export const tiles='+json.dumps(tiles)+';\n')
if __name__=='__main__':pack()
