import {TAU,C,S,random,blend,tint,N,M} from './mesh.js';
const limestone=0xb4ac9e,marble=0xd9d5c9,pale=0xcbc7be,deep=0x84827e;

// Small bell-shaped blue flowers with raised petals. Use separate axes for each
// stem so the blossoms turn in different directions about the paths.
export function bluebellBed(b,x,y,z){
 const r=random(97),p=(u,v,w)=>[u+x,v+y,w+z];
 for(let i=0;i<6430;i++){
  const t=TAU*r(),d=12.95*Math.sqrt(r()),u=d*C(t),v=d*S(t);
  const gap=Math.min(Math.abs(u),Math.abs(v));
  if(gap<1.327+r()*.19)continue;
  const damp=N(u*.37,v*.37);
  const h=.225+r()*.354+.147*damp,leaf=blend(0x254031,0x728043,r()*.78+.136*damp);
  const lean=(r()-.5)*.19,stem=[u,v,.279];
  const bud=p(u+lean,v+lean*.41,.267+h);
  for(let j=0;j<4;j++){
   const a=t+j*2.4,wide=.018+.038*r(),s=.063+.138*r(),ht=.126+r()*.221;
   const L=p(u+s*.42*C(a)-wide*S(a),v+s*.42*S(a)+wide*C(a),.25+ht*.68);
   const R=p(u+s*.42*C(a)+wide*S(a),v+s*.42*S(a)-wide*C(a),.25+ht*.68);
   const color=tint(leaf,.74+.51*r());
   b.tri(p(...stem),R,L,tint(color,.73));
   b.tri(L,R,p(u+s*C(a),v+s*S(a),.28+ht),color)
  }
  if(i%4===0||h<.18||r()<.136&&damp<.06)continue;
  b.tri(p(...stem),p(u+.015,v+.011,.23),bud,leaf);
  const flower=t+.72*r(),rad=.056+.055*r(),hue=blend(0x415bc1,0x99b3ee,r()+.17*damp);
  const at=(a,d,s)=>[bud[0]+C(a)*d*rad,bud[1]+S(a)*d*rad,bud[2]+s*rad];
  for(let j=0;j<5;j++){
   const a=flower+TAU*j/5,g=TAU/11;
   const c=tint(hue,.74+.43*r());
   let A=at(a-g,.48,.58),B=at(a,.77,.86),D=at(a+g,.48,.58);
   b.tri(bud,A,D,tint(c,.85));b.tri(A,B,D,tint(c,1.23));b.tri(A,at(a-.33,1.02,.82),B,c);
   b.tri(D,B,at(a+.3,1.1,.87),c)
  }
  b.tri(at(flower,.24,.62),at(flower+2,.33,.64),at(flower+4,.24,.53),0xe8d7a6)
 }
}

export function weeper(b,x,y,z){
 const p=(u,v,w)=>[u+x,v+y,w+z],limb=(arr,r,c=marble)=>b.path(arr.map(q=>p(...q)),r,c,M.marble,12);
 // The plinth has three successively smaller mouldings and a recessed panel.
 b.drum(x,y,z+.232,2.041,2.04,.177,limestone,M.marble,40);
 b.drum(x,y,z+.401,1.82,1.67,.158,marble,M.marble,40);
 b.box(x,y,z+.547,2.38,2.03,.215,deep,M.marble);
 b.box(x,y,z+.742,2.16,1.818,.832,pale,M.marble);
 b.box(x,y,z+1.57,2.39,2.045,.148,limestone,M.marble);
 b.box(x,y,z+1.718,2.27,1.96,.076,marble,M.marble);
 b.box(x,y,z+.798,2.065,1.862,.697,marble,M.marble);
 b.box(x,y,z+.89,1.747,1.878,.515,limestone,M.marble);
 for(const d of [-1,1]){
  for(let j=0;j<2;j++){
   const v=j===0?-.874:.874;
   b.drum(x+d*.985,y+v,z+.72,.097,.081,.87,marble,M.marble,10)
  }
 }
 for(let i=0;i<18;i++){
  const f=i/18,a=TAU*f;
  b.ellipsoid(...p(.52*C(a),-.944,1.146+.166*S(a)),.044,.026,.063,pale,M.marble,11,5)
 }
 const fold=(levels,c,folds,amount,n=80)=>{
  let k=0;
  for(const [u,v,t,w,d,delta] of levels){
   for(let i=0;i<n;i++){
    const a=i*TAU/n,l=C(a*folds+.4*C(a*3+t)+delta),shade=1+amount*(.67*l+.214*S(3*a+t)+.24*C(a*folds*2+.33*t));
    const q=p(u+C(a)*w*shade,v+S(a)*d*shade,t+.012*l);
    const idx=b.vert(q,tint(c,.916+.068*l+.038*C(5*a+delta)),M.marble);
    if(k){
     const prev=i===0?idx+n-1:idx-1;
     b.face(prev-n,idx-n,idx);b.face(idx,prev,prev-n)
    }
   }
   k++
  }
 };
 // Kneeling in a heavily pleated mantle. The forward lean carries through the hood.
 fold([
  [.0,-.046,1.763,.936,.836,.4],[.0,-.014,1.817,.91,.817,.312],
  [.0,.058,1.898,.837,.731,.213],[-.02,.13,2.,.741,.666,.1],
  [-.025,.157,2.151,.68,.642,0],[-.012,.197,2.293,.599,.593,-.36],
  [0,.24,2.442,.52,.49,-.52],[.012,.25,2.603,.47,.382,-.716],
  [.019,.28,2.737,.407,.347,-.89],[0,.254,2.911,.43,.296,-.93],
  [-.018,.198,3.16,.486,.292,-.98],[0,.12,3.315,.526,.291,-1.127],
  [0,.052,3.504,.411,.236,-1.28],[0,.01,3.573,.236,.21,-1.51],
  [0,.0,3.61,.01,.01,-1.5]
 ],pale,19,.112);
 // A pair of bent knees, gathered sleeves and long carved fingers.
 for(const s of [-1,1]){
  const q=(u,v,w)=>p(s*u,v,w);
  b.ellipsoid(...q(.29,-.313,2.116),.341,.43,.334,marble,M.marble,34,12,.026);
  for(let j=0;j<7;j++){
   let m=j*.051;
   limb([[s*(.147+m),-.561,2.26],[s*(.25+m),-.532,2.126],[s*(.312+m),-.407,2.08],[s*(.361+m),-.433,1.872]],.037,tint(pale,.96+.027*j))
  }
  b.ellipsoid(...q(.448,.08,3.332),.227,.242,.209,marble,M.marble,28,12);
  b.beam(q(.452,.078,3.392),q(.586,-.303,2.889),.201,pale,M.marble,.14,23);
  b.ellipsoid(...q(.586,-.303,2.898),.163,.161,.17,pale,M.marble,24,12);
  b.beam(q(.578,-.331,2.902),q(.215,-.605,3.31),.126,marble,M.marble,.083,23);
  for(let i=0;i<8;i++){
   const e=i*.026;
   limb([[s*(.586+e*.4),.137-e,3.45],[s*(.617+e*.542),.063-e,3.26-e*.4],
    [s*(.664+e*.184),-.043-e,2.986-e*.57],[s*(.657-e*.227),-.277-e*.361,2.809-e*.48],[s*(.521-e*.095),-.486,2.868-e*.3]],
    .048+i*.001,blend(limestone,marble,.48+.38*S(i*2.4)))
  }
  b.ellipsoid(...q(.174,-.578,3.397),.114,.093,.176,marble,M.marble,24,10);
  for(let i=0;i<4;i++){
   const u=.077+i*.044,h=.162-.017*Math.abs(i-1);
   limb([[s*u,-.626,3.411],[s*(u-.026),-.648,3.518],[s*(u-.076),-.581,3.547+h*.51]],.024,marble)
  }
 }
 b.ellipsoid(...p(.0,-.283,3.571),.266,.29,.278,limestone,M.marble,35,18);
 // The hood has a high pointed arch above the hands and a long rear fall.
 const segments=48,rim=[];
 for(let j=0;j<=40;j++){
  const f=j/40;
  for(let i=0;i<=segments;i++){
   const t=i/segments,a=TAU*(.013+.474*t),dx=C(a),dz=S(a);
   const w=(.399-.081*f+.07*S(f*TAU))*(1+.019*S(9*a+f));
   const rise=.423+.06*f;
   const q=p(dx*w,.27-.812*f-.069*dz*f,3.446+dz*rise-.05*f+.075*dz**6);
   const k=b.vert(q,tint(marble,.947+.043*S(a*9+f)),M.marble);
   if(i&&j){const h=k-segments-1;b.face(h-1,h,k);b.face(k,k-1,h-1)}
   if(j===40)rim.push(q)
  }
 }
 b.path(rim,.035,marble,M.marble,9);
 for(let s of [-1,1])for(let i=0;i<8;i++){
  const k=i/7,dx=.391+.076*S(i*1.78);
  limb([[s*.312,-.532+.77*k,3.57],[s*dx,-.468+.71*k,3.46],[s*(.316+.188*k),-.432+.44*k,3.219],
   [s*(.287+.144*k),-.259+.43*k,2.916],[s*(.379+.121*k),-.271+.41*k,2.702]],.047,blend(limestone,marble,.73+.25*S(i*3)))
 }
}
