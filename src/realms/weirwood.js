import {TAU,C,S,clamp,smooth,mix,N,random,blend,tint,M} from './mesh.js';

const bone=0xe2dbcd,pale=0xf0eae0,vein=0xb1a99e;
const gaussian=q=>Math.exp(-q*q);
const blob=(x,y,w,h)=>gaussian(x/w)*gaussian(y/h);
const unit=a=>{const d=Math.hypot(...a);return a.map(x=>x/d)};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
// Concentric rings follow the heartwood. The face, the sap and the furrows are
// part of the trunk so they retain their relief in profile and under raking light.
export function heartTree(b,x,y,z,h,bough){
 const rng=random(313),scale=h/30;
 const pt=(a,d,c)=>[x+a*scale,y+d*scale,z+c*scale];
 const center=t=>[-.48*S(.42*t)+.75*S(t*.303-.72)-.31*t*.21,.51*S(t*.33)+t*.062,t];
 const grid=b.n,steps=156,rings=146;
 for(let j=0;j<=rings;j++){
  const f=j/rings,t=j<=112?-2.46+j/112*13.8:11.34+(j-112)/34*8.78;
  const [cx,cy]=center(t),radius=2.72-.082*t+2.71*gaussian((t+1.6)/3.2)+.11*S(.65*t);
  for(let i=0;i<steps;i++){
   const u=i/steps-.5,a=TAU*u,drift=t*.074+.171*S(t*.53+2*S(a)),q=a+drift;
   const X=2.49*a+.04*S(t*1.72),Y=t-6.51;
   const k=Math.abs(X),field=blob(X,Y,2.87,4.43);
   const root=(.503+.497*C(10*a+.26*S(.91*t)+S(2*a)))**1.6;
   let bark=.97+.033*S(11*q)+.027*C(6*a+S(t*.35))+.023*S(18*a+.7*S(t*.25+a*3))+.013*S(41*a+S(t*.82));
   let r=radius*mix(bark,1.,field*.716)+root*1.73*gaussian((t+.351)/3.5);
   let col=blend(vein,pale,.763+.15*S(18*a+S(t*.45))+.104*C(31*a+S(2*q))+.074*N(S(a)*14,t*.69));
   if(k<4.2&&Math.abs(Y)<6.7){
    const delta=k-.99,oy=Y-.7-.125*S(k*2.65);
    const socket=blob(delta,oy,.771,.446);
    const lid=.204+.12*gaussian(delta/.348)-Math.abs(delta)*.402;
    const cut=smooth(-.109,.052,lid-Math.abs(oy));
    const nose=blob(X,Y-.27,.286,1.27)*.32+blob(X,Y+.256,.372,.375)*.45;
    const brow=blob(delta,oy-.53,.976,.226);
    const upper=blob(X,Y-1.12,1.834,.735);
    const lips=Y+1.62+.334*k**1.65;
    const mouth=blob(X,lips,.614,.321);
    const opening=smooth(-.096,.067,.259-Math.abs(lips)-k*k*.51);
    const cheek=blob(k-1.13,Y+.326,.61,.469);
    const crease=blob(k-.36+.306*Y,Y+1,.109,.67);
    const browRibs=blob(k-.31-.081*S(2*Y),Y-1.72,.123,.73);
    const frown=blob(k-.94-(-Y-1.6)*.24,Y+2.31,.137,.71);
    r+=.15*upper+cheek*.253+nose+.23*brow-.19*crease-.13*frown-.124*browRibs;
    r-=.539*socket+.35*cut+.43*opening+.27*mouth;
    r+=.134*blob(X,lips+.39,.67,.15)+.25*blob(X,Y+2.69,.712,.51);
    r-=.242*blob(k-.277,Y+.447,.116,.111);
    col=tint(col,1.-.34*socket-.21*mouth-.21*crease-.17*frown-.12*browRibs);
    const stainY=smooth(.58,.03,oy)*smooth(-4.8,-3.39,oy+(X>0?.89:-.36));
    const tear=gaussian((delta+.133-.081*S(2*Y+.391*X)-Y*.024)/(.031+.073*stainY))*stainY;
    const trickle=.77*gaussian((delta-.18-.076*S(2*Y)-Y*.19)/.041)*smooth(.3,-.1,oy)*smooth(-2.5,-1.66,oy);
    col=blend(col,0x9f3022,Math.max(tear,trickle,cut,opening));
    col=blend(col,0x471a10,.94*Math.max(cut,opening))
   }
   const n=b.vert(pt(cx+r*S(a),cy-r*C(a),t),col,M.bark);
   if(j){
    const last=i===0?n+steps-1:n-1;
    b.face(last-steps,n-steps,last);b.face(n-steps,n,last)
   }
  }
 }
 function tube(chain,radii,segments=16,tone=bone){
  const n=chain.length;let axis=[0,1,0];
  const evalSpline=(t,a,c,d,e)=>c+t*.5*((d-a)+t*(2*a-5*c+4*d-e+t*(3*c-a-3*d+e)));
  for(let j=0;j<=(n-1)*4;j++){
   const t=j*.25,i=Math.min(n-2,Math.floor(t)),s=t-i;
   const a=chain[Math.max(0,i-1)],c=chain[i],d=chain[i+1],e=chain[Math.min(n-1,i+2)];
   const p=c.map((v,k)=>evalSpline(s,a[k],v,d[k],e[k]));
   const norm=unit(c.map((v,k)=>evalSpline(s+.01,a[k],v,d[k],e[k])-evalSpline(s-.01,a[k],v,d[k],e[k])));
   const side=unit(cross(norm,axis));axis=cross(side,norm);
   const index=b.n;
   for(let q=0;q<segments;q++){
    const angle=q/segments*TAU,groove=.071*C(angle*5.1+j*.166)+.062*S(angle*2.8-j*.176)+.046*N(j*.48,q);
    const w=(1+groove)*mix(radii[i],radii[i+1],s);
    const v=b.vert(pt(...p.map((v,k)=>v+w*(C(angle)*axis[k]+S(angle)*side[k]))),tint(tone,.926+.694*groove+.081*S(q*1.675+j*.38)),M.bark);
    if(j){
     const u=q===0?index+segments-1:v-1;
     b.face(u-segments,v-segments,u);b.face(v-segments,v,u);
    }
   }
  }
 }
 for(let i=0;i<16;i++){
  const a=i*2.399,span=6+rng()*5.31,turn=.36*S(i*3.741);
  const reach=(r,t,yaw)=>[r*C(a+yaw),r*S(a+yaw),t];
  const shelf=1.9*rng()-2.97;
  tube([reach(.82,3.86,0),reach(2.8,1.67,0),reach(4.58,.36,turn),reach(span*.83,shelf*.52,turn*.7),reach(span,shelf,turn-.17),reach(span+1.9,-4.65,turn-.251)],[1.86,1.43,.86,.571,.241,.02],11);
  const stone=reach(span*.67,-2.47,turn*.79);
  b.ellipsoid(...pt(...stone),1.36+1.46*rng(),1.17+rng(),1.34+1.184*rng(),tint(0x6b6d65,.76+rng()*.39),M.rock,16,9,.281);
  for(let k=0;k<2;k++){
   const bias=k===0?1:-1;
   tube([reach(4.16,.38,turn),reach(span*.67,-.21,turn+.09*bias),reach(span*.79,-1.63,turn+.216*bias),reach(span*.88,-3.63,turn+.201*bias)],[.65,.347,.192,.016],7)
  }
 }
 const foliage=([fx,fy,fz],w)=>{
  let p=pt(fx,fy,fz);
  for(let i=0;i<8;i++){
   const v=i*2.399,l=i===0?0:w*rng()*.43;
   bough(b,p[0]+C(v)*l,p[1]+S(v)*l,p[2]-w*(.325+rng()*.184),w*(.61+.64*rng()),v+.057,rng()*1.37+.32,1)
  }
 };
 for(let i=0;i<17;i++){
  const a=i*2.399,length=5.5+11.34*(1-i/17)+1.84*rng(),up=8.95+.675*i;
  const [cx,cy]=center(up);
  const p=(r,v,k)=>[cx+length*r*C(a+v),cy+length*r*S(a+v),up+k];
  const bend=(rng()-.5)*.66,r=1.38-.041*i;
  const top=4.47+5.6*rng();
  const q=[[cx,cy,up-.55],p(.19,-.13,3.4),p(.35,.08,4.76),p(.59,bend,6.36),p(.82,bend-.14,top),p(1.,bend+.087,top+2.45)];
  tube(q,[1.38*r,r,.68*r,.44*r,.23*r,.071*r],13);
  for(let j=0;j<6;j++){
   const t=2+(j%3),origin=q[t],bearing=a+1.33*(j<3?-1:1)+.9*(rng()-.5),w=2.16+3.34*rng();
   const next=(k,v,h)=>[origin[0]+w*k*C(bearing+v),origin[1]+w*k*S(bearing+v),origin[2]+h];
   const leaf=next(1.,-.2,2.64+2*rng());
   tube([origin,next(.35,.16,1.11),next(.7,-.13,2.41),leaf],[r*.36,.279,.144,.044],8);
   foliage(leaf,3.38+2.31*rng());
   if(j%2)foliage(next(.83,.4,2.12),2.96+1.39*rng());
  }
  foliage(q[5],5.76)
 }
}
