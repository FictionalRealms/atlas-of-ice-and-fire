from terrain import *
M=64
for X,Y,width,height,filename in ((5,38,64,64,'roads.png'),(72,22,32,24,'eastroads.png')):
 w=width*M 
 grid=np.full((height*M,w),.18,dtype='float32')
 for prop,parts,box in f['roads']:
  for line in parts:
   chain=(line-[X,Y])*[1,-1]
   for p,q in zip(chain[:-1],chain[1:]):
    L,B=np.maximum(0,np.floor((np.minimum(p,q)-.18)*M).astype(int))
    R,T=np.minimum([w,height*M],np.ceil((np.maximum(p,q)+.18)*M).astype(int))
    if L>=R or B>=T:continue
    x,y=np.meshgrid((np.arange(L,R)+.5)/M,(np.arange(B,T)+.5)/M)
    x-=p[0];y-=p[1]
    dx,dy=q-p;u=np.clip((x*dx+y*dy)/max(1e-9,dx*dx+dy*dy),0,1)
    grid[B:T,L:R]=np.minimum(grid[B:T,L:R],np.hypot(x-u*dx,y-u*dy))
 Image.fromarray(u8(255*clip(1-grid/.18))).save(OUT/filename,compress_level=9)
