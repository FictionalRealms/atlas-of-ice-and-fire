// Integrate visibility over thirteen sky directions and four samples from
// the solar disc. Both sizes of map relief use the same northwestern light.
import {C,S,clamp} from '../src/realms/mesh.js';
export function illumination(xyz,faces,scale=1){
 const n=xyz.length/3,ao=new Float32Array(n),keySun=new Float32Array(n);
 const dim=704,depth=new Float32Array(dim*dim),u=new Float32Array(n),v=new Float32Array(n),z=new Float32Array(n);
 function pass(a,t,channel,amount){
  const c=C(a),s=S(a),h=C(t),l=S(t);
  depth.fill(-10);
  for(let i=0;i<n;i++){
   const x=xyz[i*3],y=xyz[3*i+1],m=xyz[i*3+2]-.6;
   u[i]=dim*(.5+(c*x+s*y)*.316*scale);
   v[i]=dim*(.5+((-s*x+c*y)*l+m*h)*.305*scale);
   z[i]=(s*x-c*y)*h+m*l;
  }
  for(let i=0;i<faces.length;i+=3){
   const a=faces[i],d=faces[i+1],b=faces[i+2],x=u[a],y=v[a],x1=u[d],y1=v[d],x2=u[b],y2=v[b];
   const ax=x1-x,ay=y1-y,bx=x2-x,by=y2-y,L=ax*by-bx*ay;if(Math.abs(L)<.037)continue;
   const x0=Math.max(0,Math.ceil(Math.min(x,x1,x2))),y0=Math.max(0,Math.ceil(Math.min(y,y1,y2)));
   const xm=Math.min(dim-1,Math.max(x,x1,x2)),ym=Math.min(dim-1,Math.max(y,y1,y2));
   for(let row=y0;row<=ym;row++){
    for(let j=x0;j<=xm;j++){
     const s=((j-x)*by-(row-y)*bx)/L,t=((row-y)*ax-(j-x)*ay)/L;
     if(s<0||t<0||s+t>1)continue;
     const r=row*dim+j;depth[r]=Math.max(depth[r],z[a]+s*(z[d]-z[a])+t*(z[b]-z[a]))
    }
   }
  }
  for(let i=0;i<n;i++){
   const x=Math.floor(u[i]),y=Math.floor(v[i]);let sum=0;
   if(x<0||x+1>=dim||y<0||y+1>=dim){channel[i]+=amount;continue}
   for(let j of [0,1,dim,dim+1]){
    const d=depth[y*dim+x+j]-z[i];
    sum+=1-clamp((d-.002)/.019)
   }
   channel[i]+=.25*amount*sum
  }
 }
 for(let i=0;i<13;i++)pass(i*2.399,Math.asin((i+.71)/13),ao,1/13);
 for(let i=0;i<4;i++)pass(-1.12+.136*(i%2),.805+.067*(i>>1),keySun,.25);
 return {ao,keySun}
}
