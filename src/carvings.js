// Hand-built architectural motifs, in the local coordinate system of each miniature.
const tau=Math.PI*2,iron=0x403935,timber=0x775138,wood=0x9d7955,brass=0xe6b462,bronze=0x4f8a7d;
export function carve(place,b) {
 const m=place.model,id=place.id,r=b.r,stone=b.wall,roof=b.cap,flag=b.banner;
 const block=(...v)=>b.box(...v);
 const cone=(...v)=>b.drum(...v);
 const keep=(...v)=>b.tower(...v);
 const rock=(...v)=>b.rock(...v);
 // Cylindrical spars between arbitrary points for bridges, stairways and statuary.
 function beam(start,end,r0,col,r1=r0,n=5){
  const [x,y,z]=start,dx=end[0]-x,dy=end[1]-y,dz=end[2]-z;
  const span=Math.hypot(dx,dy),len=Math.hypot(dx,dy,dz);
  if(len<.0001)return;
  const u=span?dy/span:1,v=span?-dx/span:0;
  function rim(t,off,rr){
   const a=Math.cos(t)*rr,q=Math.sin(t)*rr;
   return [off[0]+u*a+v*dz/len*q,off[1]+v*a-u*dz/len*q,off[2]+span/len*q]
  }
  for(let i=0;i<n;i++){
   const a=tau*i/n,c=tau*(i+1)/n;
   b.quad(rim(a,start,r0),rim(c,start,r0),rim(c,end,r1),rim(a,end,r1),col,.81+.31*Math.cos(a-.3))
  }
 }
 function wall(p1,p2,bottom,h,depth=.09,col=stone){
  const dx=p2[0]-p1[0],dy=p2[1]-p1[1],ang=Math.atan2(dy,dx),d=Math.hypot(dx,dy);
  const x=(p2[0]+p1[0])/2,y=(p2[1]+p1[1])/2;
  block(x,y,bottom,d,depth,h,col,ang);
  block(x,y,bottom+h-.061,d,depth+.022,.019,col,ang,.71);
  const number=Math.ceil(d/.139);
  for(let i=0;i<number;i++){
   let t=(i+.5)/number;
   block(p1[0]+dx*t,p1[1]+dy*t,bottom+h-.005,.073,depth,.067,col,ang)
  }
 }
 function hall(x,y,z,w,d,h,col=stone,cap=roof){
  block(x,y,z,w,d,h,col);
  block(x,y,z+h-.018,w+.035,d+.037,.028,iron);
  let a=[x-w*.54,y-d*.59,z+h],c=[x+w*.54,y-d*.59,z+h],e=[x+w*.54,y+d*.59,z+h],f=[x-w*.54,y+d*.59,z+h],l=[x-w*.41,y,z+h+d*.64],o=[x+w*.41,y,z+h+d*.64];
  b.quad(a,c,o,l,cap,1.12);b.quad(f,e,o,l,cap,.6);b.tri(a,f,l,cap,1.18);b.tri(c,e,o,cap,.81);
  beam(l,o,.012,cap);
  for(let i=1;i<=Math.floor(w/.1);i++){
   block(x-w*.5+i*w/(1+Math.floor(w/.1)),y-d*.5,z+h*.43,.034,.016,h*.33,i%4?0x352b27:0xffc158)
  }
 }
 function dome(x,y,z,radius,h,col=brass){
  for(let j=0;j<6;j++){
   const a=j*tau/24,d=(j+1)*tau/24;
   cone(x,y,z+h*Math.sin(a),radius*Math.cos(a),radius*Math.cos(d),h*(Math.sin(d)-Math.sin(a)),col,14,0,true,1+j*.04)
  }
  cone(x,y,z+h-.015,.029,.001,.138,brass,6)
 }
 function island(x,y,rx,ry,z,h,col,edges=19){
  // A broken ring of smaller rocks grounds the footprint in the relief.
  rock(x,y,z,rx,ry,h,col,edges);
  for(let i=0;i<edges;i++){
   const a=tau*i/edges,s=.68+.21*r(),w=(.082+.15*r())*rx,q=h*(.52+.46*r());
   rock(x+s*rx*Math.cos(a),y+s*ry*Math.sin(a),z,w,w*.91,q,col,6)
  }
 }
 function foot(rx=.98,ry=.89,h=.12,col=0x857861){
  island(0,0,rx,ry,-.46,.46+h,col);
  cone(0,0,h-.14,rx*.91,rx*.8,.14,col,15);
 }
 function pine(x,y,z,w,col=0x375537){
  cone(x,y,z,w,.008,w*2.94,col,6);cone(x,y,z+w*1.26,w*.76,.002,w*2.36,col,6)
 }
 function tree(x,y,z,k,leaf=0xa72919,trunk=0xe8e3d2){
  beam([x,y,z],[x,y,z+k*.54],k*.041,trunk,k*.028);
  for(let j=0;j<10;j++){
   const a=j*tau/10,q=k*(.21+.16*r()),xx=x+Math.sin(a)*q,yy=y+Math.cos(a)*q,t=z+k*(.53+r()*.24);
   beam([x,y,z+k*.34],[xx,yy,t],.018*k,trunk,.009*k);
   rock(xx,yy,t-k*.053,k*.17,k*.136,k*(.13+.098*r()),j%3===1?0xe05a34:leaf,8)
  }
  rock(x,y,z+.66*k,.28*k,.27*k,.32*k,leaf,11)
 }
 function curtain(radius,z,h,w,col,merlons=true,n=28){
  cone(0,0,z,radius,radius*.966,h,col,n);
  cone(0,0,z+h-.058,radius*.97,radius*1.035,.036,col,n,0,false,.72);
  cone(0,0,z+h-.027,radius*1.035,radius*1.035,.039,col,n);
  if(merlons)for(let i=0;i<n;i++){
   const a=i*tau/n;
   block(Math.cos(a)*radius,Math.sin(a)*radius,z+h,.078,w,.066,col,a)
  }
 }
 function bridge(x1,y1,z1,x2,y2,z2){
  const n=15,ang=Math.atan2(y2-y1,x2-x1),length=Math.hypot(x2-x1,y2-y1);
  function sample(t,j=0,h=0){
   return [x1+(x2-x1)*t-Math.sin(ang)*.062*j,y1+(y2-y1)*t+Math.cos(ang)*.062*j,z1+(z2-z1)*t-Math.sin(t*Math.PI)*.133+h]
  }
  for(let i=0;i<n;i++){
   const [x,y,z]=sample((i+.5)/n);
   block(x,y,z-.013,length/n*.85,.14,.03,timber,ang,1.08+r()*.4);
   for(const j of [-1,1]){
    const t=i/n,q=(i+1)/n;
    beam(sample(t,j,.19),sample(q,j,.19),.013,0xc2a471);
    beam(sample(t,j),sample(q,j),.014,0xa07347);
    if(i%3===0)beam(sample(t,j,-.01),sample(t,j,.208),.012,0xae8a53)
   }
  }
 }
 if(m==='isles'||m==='twins'){
  const twins=m==='twins',parts=twins?[[-.78,0,.37,.49,.94],[.78,0,.37,.49,.94]]:[[-1.09,.18,.51,.43,.93],[-.15,-.11,.28,.32,.69],[.87,.13,.63,.48,1.11]];
  for(const [x,y,z,w,h] of parts){
   island(x,y,w,w*.91,-.29,z+.35,0x867660,14);
   cone(x,y,z-.15,w*.84,w*.74,.23,stone,10);
   keep(x,y,z,w*.5,h,twins?.25:0,stone,10);
   if(x>0||twins)b.flag(x,y,z+h+(twins?.27:.02),flag,.77);
   if(!twins&&x<-.6)hall(x-.08,y-.17,z+.02,.49,.215,.36)
  }
  if(twins){
   block(0,0,.39,1.3,.27,.12,stone);
   wall([-.66,-.1],[.66,-.1],.431,.151,.031);
   keep(0,0,.51,.113,.42,.18)
  }else{
   bridge(-.91,.03,.65,-.33,-.16,.43);
   bridge(.0,-.16,.43,.68,.035,.77)
  }
  return true
 }
 if(m==='watch'){
  foot(.99,.91,.08,0x736c61);
  cone(0,0,.034,.824,.815,.055,0xd5dedb,12);
  keep(-.43,.13,.07,.172,.97,.0,0x9c9485);
  keep(.56,.2,.07,.163,.68,.319);
  keep(-.66,-.18,.04,.112,.57,-1,0x7a7062);
  hall(.02,.13,.06,.55,.268,.55,0x806e58,0x3e484f);
  hall(.44,-.36,.068,.51,.232,.31,0x928a78,0x374556);
  hall(-.39,-.39,.062,.42,.227,.28,0x8a7966,0xc7d6d8);
  b.flag(-.43,.13,1.059,flag,1.19);
  for(let i=0;i<4;i++){
   let x=.18*(i%2?1:-1);
   block(x,.52,.04,.042,.081,1.17,timber);
   beam([x,.51,.05+i*.251],[-x,.51,.31+i*.251],.022,timber)
  }
  block(0,.525,1.203,.54,.15,.072,wood);
  for(const j of [-1,1])beam([.09*j,.45,1.19],[.09*j,.45,.58],.01,iron);
  block(0,.43,.578,.18,.11,.081,timber);
  for(let i=0;i<5;i++)block(-.093+i*.046,.37,.584,.014,.02,.217,iron);
  block(0,.43,.805,.199,.13,.03,wood);
  return true
 }
 if(m==='winter'){
  foot(1.21,1.11,.054,0x817b68);
  curtain(1.016,-.015,.204,.1,0x9a9586,true,36);
  curtain(.812,.169,.204,.093,0xb2ab9c,true,30);
  cone(0,0,.38,.762,.761,.015,0x958e73,23);
  for(let j=0;j<10;j++){
   const a=tau*j/10+.316,z=.325+.17*r();
   keep(.97*Math.cos(a),.97*Math.sin(a),.03,.113,z,j%3?.163:0,0xa7a599)
  }
  for(const [x,y,w,t,h] of [[.61,-.16,.14,.56,.24],[.22,.39,.184,.82,0],[-.49,.41,.15,.69,.27],[-.1,-.051,.242,.99,0],[.325,-.18,.146,.73,.29]]){
   keep(x,y,.38,w,t,h,stone,10)
  }
  b.flag(-.1,-.051,1.399,flag,1.06);
  hall(-.21,.16,.383,.59,.34,.486,0xb5afa0);
  hall(.15,-.51,.377,.487,.242,.237,0xbdb4a4);
  tree(-.466,-.297,.36,.58,0xb92418);
  for(let i=0;i<9;i++)pine(-.547+.31*r(),-.424+.34*r(),.386,.051+.027*r());
  b.gate(-1.03,-.01,.333,.36);
  return true
 }
 if(m==='red'){
  foot(1.04,1.06,.12,0x916344);
  const ring=[[-.961,-.281],[.798,-.658],[.263,.81]];
  for(const [j,a] of ring.entries()){
   const d=ring[(j+1)%3];
   wall(a,d,.005,.432,.146);
   keep(...a,-.117,.214,j===2?1.275:.956,j===2?.328:.234,stone,10)
  }
  block(-.016,-.155,.102,.55,.48,.875,stone,-.2);
  for(let j=0;j<3;j++)keep(.29*Math.cos(tau*j/3-.26),.26*Math.sin(tau*j/3-.26),.11,.135,1.01,.274);
  b.flag(.263,.81,1.512,flag,.88);
  hall(-.122,-.25,.96,.465,.313,.18);
  b.gate(-.474,.091,.283,.415);
  return true
 }
 if(m==='peak'){
  island(0,0,.975,.935,-.82,1.493,0x858181,19);
  for(let j=0;j<12;j++){
    let a=tau*j/12;
    rock(.562*Math.sin(a),.559*Math.cos(a),-.094,.205,.187,.475+r()*.27,0x9fa0a0,6)
  }
  curtain(.579,.55,.222,.11,stone,true,19);
  for(let j=0;j<6;j++){
   let a=tau*j/6-.304;
   let y=.468*Math.sin(a),x=.468*Math.cos(a),h=.623+.34*r()+.354*y;
   keep(x,y,.478,.145+r()*.041,h,.423+r()*.131,stone,9)
  }
  const k=keep(-.057,.09,.693,.206,1.028,.507,stone,10);
  b.flag(-.057,.09,k,flag,.684);
  return true
 }
 if(m==='rock'){
  island(0,0,1.14,1.033,-.44,1.747,0xcc915f,33);
  for(let i=0;i<21;i++){
   const a=tau*i/21,x=.79*Math.cos(a),y=.75*Math.sin(a),h=.741+r()*.71;
   cone(x,y,-.41,.317,.124,h,i%2?0xcb8a59:0xbe784e,7);
   rock(x,y,h-.47,.184,.158,r()*.224+.123,0xdd9764,8);
   if(i%2===0)b.windows(x,y,h-.52,.152,7,.065)
  }
  cone(0,0,.834,.711,.583,.366,0xc48854,12);
  for(let i=0;i<6;i++){
   const a=tau*i/6;keep(.53*Math.cos(a),.484*Math.sin(a),.968,.115,.257+.277*r(),.157,0xe2b16c)
  }
  keep(0,.23,1.131,.2,.579,.248);
  b.flag(0,.23,1.97,flag,.874);
  hall(.045,-.209,1.19,.637,.244,.208);
  block(-.152,-.87,.133,.378,.15,.557,0xbe805c);
  block(-.152,-.978,.048,.187,.095,.358,iron);
  for(const side of [-1,1])keep(-.152+side*.188,-.923,.022,.083,.522,0);
  return true
 }
 if(m==='garden'){
  foot(1.12,1.08,.104,0x7a8150);
  for(let j=0;j<3;j++){
   const rad=1.02-.228*j,z=.052+j*.226;
   curtain(rad,z,.237,.08,stone,false,24);
   cone(0,0,z+.239,rad*.934,rad*.924,.05,j===2?0xb3aa7e:0x498143,23);
   for(let i=0;i<(j===0?26:15);i++){
    const a=tau*i/(j===0?26:15)+j*.18,x=(rad-.112)*Math.sin(a),y=(rad-.112)*Math.cos(a);
    if(j<2){
     if(i%4===0)pine(x,y,z+.267,.071,0x306044);
     else rock(x,y,z+.275,.091,.072,.066+.098*r(),i%3===1?0xd77a79:i%2===1?0xf1cc85:0xdba7ab,7)
    }
   }
  }
  for(let i=0;i<5;i++){
   const a=tau*i/5+.55;
   keep(.526*Math.cos(a),.521*Math.sin(a),.589,.116,.444+.19*Math.sin(a),.32)
  }
  keep(-.122,.23,.74,.169,.967,.387);
  b.flag(-.122,.23,2.079,flag,.78);
  keep(.087,-.073,.747,.276,.473,-1);
  dome(.087,-.073,1.25,.31,.265,0x70af88);
  b.gate(-1.022,.022,.252,.439);
  return true
 }
 if(m==='tower'){
  foot(1.07,.962,.126,0x776758);
  for(let k=0;k<2;k++){
   for(let i=0;i<17+10*k;i++){
    let t=tau*i/(17+10*k),u=.541+.239*k+.082*r();
    b.cottage(u*Math.cos(t),u*Math.sin(t),.094,.123+r()*.089,stone)
   }
  }
  for(let i=0;i<6;i++){
   let z=.099+i*.293,w=.398-i*.044;
   cone(0,0,z,w,w-.037,.309,stone,9);
   cone(0,0,z+.264,w+.018,w+.019,.044,0xb58960,9);
   b.windows(0,0,z+.091,w-.01,9,.109)
  }
  cone(0,0,1.87,.243,.205,.137,0x9c7551,12);
  for(let j=0;j<9;j++){
   const a=j*tau/9;
   beam([.08*Math.cos(a),.08*Math.sin(a),1.98],[.131*Math.cos(a-.54),.098*Math.sin(a-.54),2.12+.215*r()],.061,j%2?0xfa8324:0xffbc45,.003)
  }
  cone(0,0,1.985,.127,.001,.4,0xffdf73,8);
  return true
 }
 if(m==='drum'){
  island(0,0,.93,.881,-.431,.591,0x817059);
  cone(0,0,-.14,.824,.746,.244,0x9d8873,25);
  curtain(.735,.076,.452,.091,0xa7937b,false,29);
  cone(0,0,.529,.7,.661,.063,0x82745a,27);
  keep(0,.029,.583,.538,.929,0,0xc5b096,21);
  keep(.144,.254,1.508,.136,.36,0);
  b.flag(.144,.254,1.896,flag,1);
  b.gate(-.746,.02,.29,.478);
  return true
 }
 function borough(x,y,z,radius,count=20,homes=stone){
  for(let i=0;i<count;i++){
   const a=tau*i/count+.13,u=(.93+r()*.14)*radius,v=.106+r()*.06;
   b.cottage(x+u*Math.cos(a),y+u*Math.sin(a),z,v,homes)
  }
 }
 if(m==='capital'){
  foot(1.239,1.21,.136,0x8a6c4b);
  curtain(1.057,-.082,.274,.069,0xaa6f4e,true,37);
  borough(0,0,.187,.932,38,0xe1ae76);
  borough(0,0,.187,.745,27,0xdfa56c);
  island(.155,.219,.676,.592,.151,.244,0xc27c5b);
  const ring=[[-.39,-.162],[-.372,.474],[.079,.683],[.615,.431],[.692,.083],[.419,-.219],[.072,-.327]];
  for(let j=0;j<7;j++){
   const a=ring[j],height=.545+.32*r()+.32*a[1];
   wall(a,ring[(j+1)%7],.243,.409,.12);
   keep(...a,.186,.125,height,.276,0xc86b55,7,0x953428)
  }
  block(.149,.171,.379,.601,.45,.643,0xba654c,.04);
  keep(.168,.148,.493,.207,.81,.289,0xda8563,4,0x922f26);
  b.flag(.168,.148,1.636,flag,1.08);
  hall(.058,-.066,.574,.572,.33,.284);
  // Baelor's sept, little harbor quays and the city gate
  keep(-.642,.121,.209,.219,.385,-1,0xd6c4a6,7);
  dome(-.642,.121,.619,.249,.218,0xcda977);
  b.gate(-1.056,.041,.331,.437);
  for(let j=0;j<4;j++)block(.72+.102*j,-.68+j*.106,.043,.118,.619,.055,wood,.69);
  return true
 }
 if(id==='sunspear'||id==='qarth'){
  const q=id==='qarth';
  foot(1.119,1.04,.092,q?0x8c7c6b:0xb89365);
  if(!q){
   borough(0,0,.093,.83,27,0xc7824d);
   borough(0,0,.104,.691,23,0xeac68d);
   curtain(.637,.046,.339,.088,0xd9a66f,true,20);
   keep(-.231,.136,.367,.165,1.324,.286,0xe5bd8a,12,brass);
   cone(-.231,.136,1.894,.041,0,.443,brass,7);
   keep(.234,-.134,.28,.315,.63,-1);
   dome(.234,-.134,.933,.385,.32);
   b.flag(.238,-.13,1.272,flag,.765);
   hall(-.234,-.328,.331,.331,.238,.223);
   for(let i=0;i<3;i++)keep(.31*Math.cos(.63*i),.378+.154*i,.168,.091,.646,.142);
   b.gate(-.662,.077,.279,.408)
  }else{
   for(let i=0;i<3;i++){
    const a=1.033-.164*i,z=-.075+i*.135;
    const col=[0xb86d48,0x989898,0xdaa95f][i];
    curtain(a,z,.323,.08,col,i!==1,28);
    for(let j=0;j<9;j++)keep(a*Math.cos(j*tau/9),a*Math.sin(j*tau/9),z+.044,.065,.379,.103,col,6,0x3a8179)
   }
   borough(0,0,.516,.523,17,0xddd5ad);
   for(let [x,y,w,t] of [[-.21,.18,.23,.72],[.304,.226,.164,.86],[.13,-.19,.257,.43],[-.42,-.197,.1,.56]]){
    keep(x,y,.511,w,t,-1,0xe0c192);
    dome(x,y,.533+t,w*1.194,w*1.324,x<0?brass:0x39888a)
   }
   b.gate(-1.026,0,.421,.481)
  }
  return true
 }
 if(id==='braavos'){
  // The harbor gate is the bronze-and-stone colossus described in the books.
  const cx=-.107,cy=-.593;
  island(0,.251,1.014,.841,-.386,.518,0xa6977b);
  cone(0,.251,.034,.803,.79,.112,0xb99b6a,12);
  borough(0,.251,.124,.671,24,0xe4d7ba);
  hall(.397,.225,.138,.511,.276,.371,0xd6b987,0x689894);
  for(const [x,y,h,w] of [[-.437,.231,.642,.152],[.325,.56,.753,.126],[.563,.118,.464,.133],[-.055,.354,.499,.263]]){
   keep(x,y,.125,w,h,-1,0xd6be90);dome(x,y,.15+h,w*1.22,w,0x4f9184)
  }
  for(let j of [-1,1]){
   island(cx+j*.463,cy,.304,.257,-.23,.448,0x838077,12);
   beam([cx+.412*j,cy,.128],[cx+.307*j,cy,.593],.145,0x848278,.108,8);
   beam([cx+.307*j,cy,.593],[cx+.129*j,cy,1.014],.119,0x696c69,.156,8);
   cone(cx+j*.302,cy,.534,.135,.131,.105,bronze,8);
   block(cx+.419*j,cy-.05,.184,.214,.311,.143,bronze)
  }
  cone(cx,cy,.795,.367,.233,.363,0x477971,10);
  cone(cx,cy,1.041,.249,.247,.066,0xe2b569,10);
  cone(cx,cy,1.104,.22,.347,.409,bronze,10);
  b.windows(cx,cy,1.366,.317,10,.055);
  cone(cx,cy,1.512,.118,.119,.242,0x51998a,9);
  dome(cx,cy,1.732,.156,.139,0x477365);
  cone(cx,cy,1.717,.167,.17,.045,0xb4a267,10);
  block(cx,cy-.129,1.637,.167,.034,.049,0x302c27);
  for(let j of [-1,1])block(cx+.049*j,cy-.151,1.647,.031,.009,.025,0xffaf43);
  beam([cx-.245,cy,1.44],[cx-.557,cy,1.643],.127,bronze,.097,8);
  beam([cx-.553,cy,1.601],[cx-.535,cy,1.998],.088,bronze,.069,8);
  rock(cx-.533,cy,1.93,.1,.093,.145,bronze);
  beam([cx-.701,cy,1.892],[cx-.407,cy,2.127],.033,brass);
  beam([cx-.505,cy,2.183],[cx-.341,cy,2.039],.023,0xdbbf7f);
  beam([cx-.4,cy,2.115],[cx-.157,cy,2.308],.052,0xb8c2ac,.034);
  beam([cx+.271,cy,1.454],[cx+.537,cy,1.071],.114,bronze,.09,8);
  beam([cx+.515,cy,1.113],[cx+.667,cy,.827],.091,bronze,.064,8);
  island(cx+.699,cy+.026,.248,.263,-.31,1.17,0x888278,13);
  return true
 }
 if(m==='pyramid'){
  foot(1.155,1.1,.095,0xb58c64);
  const col=id==='yunkai'?0xebbe69:id==='astapor'?0xc05c37:0xdc9452;
  curtain(1.053,-.124,.308,.068,col,true,32);
  b.cap=id==='yunkai'?0xd9943e:0xa0512c;
  borough(0,0,.173,.93,37,col);
  const pyramid=(x,y,z,w,h,n)=>{
   for(let i=0;i<n;i++){
    const size=w*(1-i/n*.92);
    block(x,y,z+i*h/n,size,size,h/n+.003,col,.171,i%2?.91:1)
   }
  };
  pyramid(.075,.08,.177,1.208,1.258,11);
  for(let [x,y] of [[-.66,.412],[-.64,-.415],[.62,-.499]])pyramid(x,y,.167,.415,.396,6);
  b.wall=col;b.gate(-1.054,.079,.325,.43);
  // Gilt harpy finial on a high plinth
  block(.074,.08,1.399,.207,.176,.076,0x9d622c,.172);
  cone(.074,.08,1.45,.102,.059,.206,brass,7);rock(.068,.04,1.648,.063,.057,.098,brass);
  for(let k of [-1,1])for(let i=0;i<6;i++){
   const origin=[.074+k*.066,.075,1.56+i*.008];
   const high=[.074+k*(.295+.024*i),.104,1.568+.05*i];
   beam(origin,high,.027,0xf6c659,.006)
  }
  return true
 }
 if(m==='gate'){
  foot(1.045,1.021,.076,0x8a7248);
  for(let i=0;i<16;i++){
   const a=i*tau/16+.21,x=.756*Math.cos(a),y=.724*Math.sin(a),w=.104+r()*.092;
   cone(x,y,.065,w,w,.107,0xa08157,8);cone(x,y,.162,w*1.074,.012,.087+.126*r(),i%2?0xa75c3d:0xc9a573,9)
  }
  // Mirrored bronze stallions form the Horse Gate.
  const c=0xd59d53,tail=0x855025;
  for(let j of [-1,1]){
   const at=(x,z,y=0)=>[j*x,y-.22,z];
   cone(j*.47,-.222,.048,.243,.226,.246,0xa97a49,8);
   for(let i of [-1,1]){
    beam(at(.457,.279,i*.088),at(.533,.51,i*.11),.049,c,.056,6);
    beam(at(.533,.51,i*.11),at(.44,.743,i*.105),.056,c,.096,6);
    beam(at(.327,1.05,i*.107),at(.135,1.298+i*.033,i*.115),.055,c,.04);
    beam(at(.135,1.299+i*.033,i*.115),at(.014,1.224+i*.034,i*.107),.04,c,.044)
   }
   beam(at(.48,.676),at(.363,1.109),.166,c,.162,9);
   beam(at(.363,1.11),at(.343,1.466),.146,c,.084,9);
   beam(at(.371,1.466),at(.184,1.385),.1,c,.056,8);
   cone(j*.364,-.221,1.486,.052,.001,.162,c,5);
   beam(at(.581,.803),at(.734,.416),.084,tail,.024);
   for(let k=0;k<8;k++){
    const t=k/8;beam(at(.454,1.51-.456*t),at(.552+.072*t,1.498-.518*t),.051,tail,.016)
   }
  }
  return true
 }
 return false;
}
