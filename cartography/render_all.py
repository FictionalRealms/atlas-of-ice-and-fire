from terrain import *
import concurrent.futures
# The large images are stored only in the working directory. Browser assets are tiled and compressed.
def quality(i,j):
 if i in [0,1] and j in [1,2,3,4]:return 128
 if (i in [2,3,4,5] and j in [2,3,4]) or i==8 and j==4:return 96
 return 72
def task(ij):
 i,j=ij;tile(i,j,quality(i,j))
if __name__=="__main__":
 pathlib.Path("bake").mkdir(exist_ok=True)
 with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
  list(pool.map(task,[(i,j) for i in range(10) for j in range(7) if not bland(i,j)]))
