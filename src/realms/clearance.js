import {M,clamp,rad,C,S} from './mesh.js';

// An upper envelope of walkable roofs and cliffs for the interactive camera.
// Rasterize once per visit. The renderer's own depth buffers stay on the GPU.
export function heightSurvey(world){
 const cell=2.1,n=626,half=n*.5;
 const px=world.weather.center[0],py=world.weather.center[1];
 const startX=px-cell*half,startY=py-cell*half;
 const grid=new Float32Array(n*n),{v,i,u}=world;
 for(let k=0;k<world.t;k+=3){
   const a=i[k]*3,b=i[k+1]*3,c=i[k+2]*3,kind=u[a+2];
   if(kind>=32||kind===M.light||kind===M.flame||kind===M.flag||kind===M.leaf||kind===M.falls||kind===M.sail||kind===M.window)continue;
   const ay=(v[a+1]-startY)/cell,by=(v[b+1]-startY)/cell,cy=(v[c+1]-startY)/cell;
   const low=Math.max(0,Math.ceil(Math.min(ay,by,cy))),high=Math.min(n-1,Math.max(ay,by,cy));if(low>high)continue;
   const ax=(v[a]-startX)/cell,bx=(v[b]-startX)/cell,cx=(v[c]-startX)/cell;
   const left=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),right=Math.min(n-1,Math.max(ax,bx,cx));if(left>right)continue;
   const dx=bx-ax,dy=by-ay,dz=cx-ax,dt=cy-ay;
   const det=dx*dt-dy*dz;if(Math.abs(det)<.006)continue;
   for(let row=low;row<=high;row++){
    for(let col=left;col<=right;col++){
     const l=((col-ax)*dt-(row-ay)*dz)/det,r=(dx*(row-ay)-dy*(col-ax))/det;
     if(l<0||r<0||l+r>1)continue;
     const idx=row*n+col;
     grid[idx]=Math.max(grid[idx],v[a+2]+l*(v[b+2]-v[a+2])+r*(v[c+2]-v[a+2]))
    }
   }
 }
 function ground(x,y,radius=1.2){
  const a=(x-startX)/cell,b=(y-startY)/cell;
  if(a<1||b<1||a>=n-1||b>=n-1)return 0;
  const i=Math.floor(a),j=Math.floor(b);
  const r=Math.min(12,Math.max(1,Math.ceil(radius/cell)));
  let hi=0;
  for(let y=Math.max(0,j-r);y<=Math.min(j+r+1,n-1);y++){
   for(let x=Math.max(0,i-r);x<=Math.min(i+r+1,n-1);x++){
    const h=grid[y*n+x];if(h<=hi)continue;
    const d2=(x-a)**2+(y-b)**2;
    hi=Math.max(hi,h*clamp(1.-(d2-1.27)/(.31+(radius/cell)**2)))
   }
  }
  return hi
 }
 return ground
}
export function clearance(p,heights,r=1.3){
 const d=p[5]*C(p[4]*rad);
 const x=p[0]+d*S(p[3]*rad),y=p[1]-d*C(p[3]*rad),z=p[2]+p[5]*S(p[4]*rad);
 return (heights?.(x,y,r)||0)+clamp(p[5]*.026,1.13,3.6)-z;
}
export function liftCamera(p,amount){
 if(amount<=.005)return p;
 const z=p[5]*S(p[4]*rad)+amount,d=p[5]*C(p[4]*rad);
 const a=p.slice();a[4]=Math.atan2(z,d)/rad;a[5]=Math.hypot(z,d);return a
}
