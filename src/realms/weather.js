import * as T from 'three';
import {TAU,S,C,random,clamp} from './mesh.js';
// Thin veils of steam and smoke. Each expands, thins and drifts in the local wind.
const billowV=`
attribute vec3 power;
attribute vec3 plume;
attribute float phase;
varying vec3 hue;varying float alpha,code,drift;
uniform float time,dusk,wind,resolution;
void main(){
 float age=fract(phase+time*.084);
 float size=power.x;
 vec3 q=position;
 q.z+=(age+(sin(age*2.1)*.18))*size*3.17;
 q.x+=size*(age*age*3.76*power.y+sin(phase*29.+age*3.)*.24)*wind;
 q.y+=size*(cos(phase*17.38)*.49+age*1.05);
 vec4 p=modelViewMatrix*vec4(q,1.);
 code=phase;
 drift=age;
 hue=plume*mix(vec3(1.),vec3(.39,.51,.68),dusk);
 float r=size*(.53+age*3.96)*resolution/(-p.z);
 gl_PointSize=clamp(r,1.,min(512.,resolution*.6));
 gl_Position=projectionMatrix*p;
 alpha=smoothstep(.0,.19,age)*(1.-smoothstep(.1,.89,age))*power.z*min(1.,420./max(.1,r));
}`;
const billowF=`
varying vec3 hue;varying float alpha,code,drift;uniform sampler2D grain;
void main(){
 vec2 u=gl_PointCoord-.5;
 float n=texture2D(grain,u*.71+vec2(code*.3,drift*.67)).r;
 float radius=length(u)*2.;
 float op=(1.-smoothstep(.0,.98,radius+n*.21-.08))*n;
 gl_FragColor=vec4(hue,op*alpha*.434);
}`;
const snowV=`
uniform float time,wind,resolution;varying float alpha;
void main(){
 float seed=fract(position.x*72.+position.y*12.);
 vec3 p=position+vec3(time*wind*(.41+seed*.6)+sin(position.z*7.+time)*.16,cos(position.x+time)*.27,-time*(.76+seed*1.22));
 p=mod(p-cameraPosition+37.,74.)-37.;
 vec4 q=viewMatrix*vec4(cameraPosition+p,1.);
 gl_Position=projectionMatrix*q;
 float d=length(p);
 float u=resolution*(.016+seed*.024)/d;
 gl_PointSize=clamp(u,1.14,6.1);
 alpha=(1.-smoothstep(18.,36.,d))*smoothstep(1.3,8.,d)*(.62+.32*seed)*min(u,1.);
}`;
const snowF=`
varying float alpha;uniform float dusk;
void main(){
 float r=length(gl_PointCoord-.5);
 gl_FragColor=vec4(.91,.95,.99,(1.-smoothstep(.12,.52,r))*alpha*(1.-dusk*.38));
}`;
// Radial braziers. The bed of coals is solid, the flame envelope is advected
// separately at three different scales. Sparks follow rising air and cool as they fall.
const blazeV=`
attribute vec2 sheet;
attribute vec2 level;
uniform float time,wind;
varying vec2 flow;
varying float salt;
void main(){
 salt=level.y;
 float r=level.x;
 vec4 c=modelViewMatrix*vec4(position,1.);
 vec3 sideways=normalize(vec3(viewMatrix[0].x,viewMatrix[1].x,0.));
 float a=sheet.y;
 vec3 p=position+r*(sideways*sheet.x+vec3(.129*wind*a*a+.043*a*sin(4.*time+salt),0.,a));
 flow=sheet;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const blazeF=`
varying vec2 flow;
varying float salt;
uniform sampler2D grain;
uniform float time;
float fireNoise(vec2 p){return texture2D(grain,p).r;}
void main(){
 float t=time+.52*salt;
 vec2 st=flow+vec2(salt,.0);
 float y=max(flow.y,0.);
 vec2 drift=vec2(.006*t,-.187*t);
 float swirl=fireNoise(st*vec2(.199,.117)+.42*drift);
 float fold=fireNoise(st*vec2(.57,.309)+drift+vec2(swirl*.124,.091*swirl));
 float ash=fireNoise(st*vec2(.92,.64)+1.46*drift+.06*fold);
 float x=abs(flow.x+(.036+.31*y)*(swirl-.5)+.23*y*(fold-.5));
 float heat=.79*swirl+.531*fold+.44*ash-.016;
 float fire=.95*heat+.146-1.17*x-.534*y-.311*y*x+.196*(1.-smoothstep(.03,.35,y));
 float opacity=smoothstep(.151,.437,fire)*smoothstep(.0,.163,flow.y+.062)*(1.-smoothstep(.44,.699,x));
 opacity*=1.-smoothstep(1.34,1.95,y);
 if(opacity<.002)discard;
 vec3 col=mix(vec3(.923,.132,.025),vec3(1.41,.441,.052),smoothstep(.199,.54,fire));
 col=mix(col,vec3(1.92,1.11,.287),smoothstep(.36,.795,fire));
 col=mix(col,vec3(2.,1.44,.92),smoothstep(.71,.94,fire));
 gl_FragColor=vec4(col,opacity);
}`;
const sparkV=`
attribute vec4 temper;
uniform float time,wind,resolution;
varying float light;
void main(){
 float a=fract(temper.w+time*(.36+temper.y*.56));
 float r=temper.x;
 float f=a*(1.47+temper.z*1.64);
 vec3 s=vec3(.22*wind*f+.291*sin(59.*temper.w+f*2.9),.37*cos(271.*temper.y+a*4.14),.214+f);
 vec3 q=position+r*s;
 vec4 p=modelViewMatrix*vec4(q,1.);
 gl_Position=projectionMatrix*p;
 float size=r*(.005+temper.y*.012)*resolution/max(-p.z,.07);
 gl_PointSize=clamp(size,1.21,5.12);
 light=(1.-smoothstep(.23,1.,a))*min(1.,size*2.13);
}`;
const sparkF=`
varying float light;
void main(){
 float a=length((gl_PointCoord-.5)*vec2(1.22,.83));
 gl_FragColor=vec4(1.,.517,.121,(1.-smoothstep(.04,.51,a))*light);
}`;
const glowV=`
uniform float time,resolution;attribute float scale;varying float strength;
void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 gl_Position=projectionMatrix*p;
 strength=.768+.127*sin(time*6.+position.z*.3)+.066*cos(time*9.);
 gl_PointSize=clamp(-resolution*scale*3./p.z,2.,288.);
}`;
const glowF=`
varying float strength;
void main(){
 float d=distance(gl_PointCoord,vec2(.5));
 float bright=.061/(.038+39.*d*d)*(1.-smoothstep(.23,.5,d));
 gl_FragColor=vec4(1.,.508,.116,bright*strength);
}`;
const birdsV=`
attribute vec3 center;
attribute vec3 pace;
attribute float bank;
uniform float time;varying float distanceV,tone;
void main(){
 float t=pace.y+.612*time*(.21+pace.z*.168);
 float a=t*1.087+pace.z*3.;
 vec3 p=center+vec3(pace.x*cos(t),pace.x*sin(t),pace.x*(.096*sin(t*3.3+pace.y)+.056*cos(t*1.89))+.31*time*0.);
 float flap=sin(time*(5.8+pace.z*2.7)+bank*40.)*smoothstep(-.54,.87,sin(time*1.45+bank*7.));
 vec3 v=position;
 v.z+=abs(v.x)*(flap*.57-.03+.29*abs(v.x))-.132*v.x;
 p+=(.89+.46*bank)*vec3(cos(t)*v.x-sin(t)*v.y,sin(t)*v.x+cos(t)*v.y,v.z);
 tone=bank;
 distanceV=length(p-cameraPosition);
 gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const birdsF=`
uniform float dusk,aerosol; varying float distanceV,tone;
void main(){
 float haze=1.-exp(-distanceV*aerosol);
 vec3 c=mix(vec3(.061,.06,.064),vec3(.197,.206,.177),tone);
 gl_FragColor=vec4(mix(c,vec3(.72,.79,.83),haze)*(1.-dusk*.54),1.);
}`;
export function weather(scene,world,u){
 const rnd=random(121);
 const paint=(fields,vertexShader,fragmentShader,points=true,options={})=>{
  const geo=new T.BufferGeometry();
  for(let [name,[value,size]] of Object.entries(fields))geo.setAttribute(name,new T.Float32BufferAttribute(value,size));
  const material=new T.ShaderMaterial({uniforms:u,vertexShader,fragmentShader,transparent:points,side:T.DoubleSide,depthWrite:!points,...options});
  const item=points?new T.Points(geo,material):new T.Mesh(geo,material);
  item.frustumCulled=false;item.renderOrder=points?4:1;scene.add(item);return item
 };
 if(world.vapour.length){
  const pos=[],power=[],plume=[],phase=[];
  for(const [x,y,z,r,w,c,d] of world.vapour){
   for(let i=0;i<23;i++){
    pos.push(x,y,z);power.push(r,w,d);phase.push((i+rnd()*.71)/23);plume.push((c>>16)/255,(c>>8&255)/255,(c&255)/255)
   }
  }
  paint({position:[pos,3],power:[power,3],plume:[plume,3],phase:[phase,1]},billowV,billowF)
 }
 if(world.fires.length){
  const pos=[],scale=[];
  for(const [x,y,z,r] of world.fires){
   pos.push(x,y,z+r*.46);scale.push(r*3.75)
  }
  paint({position:[pos,3],scale:[scale,1]},glowV,glowF,true,{blending:T.AdditiveBlending});
  const anchors=[],sheets=[],levels=[],sparks=[],temper=[];
  for(const [x,y,z,r] of world.fires){
   const tag=rnd()*49+z*.13;
   for(let [u,v] of [[-1,0],[1,0],[1,1],[-1,0],[1,1],[-1,1]]){
    anchors.push(x,y,z);sheets.push(u*.734,v*2.11-.073);levels.push(r,tag)
   }
   for(let i=0;i<46;i++){
    sparks.push(x,y,z);temper.push(r,rnd(),rnd(),rnd())
   }
  }
  const flame=paint({position:[anchors,3],sheet:[sheets,2],level:[levels,2]},blazeV,blazeF,false,{transparent:true,depthWrite:false});
  flame.material.forceSinglePass=true;flame.renderOrder=3;
  paint({position:[sparks,3],temper:[temper,4]},sparkV,sparkF,true,{blending:T.AdditiveBlending})
 }
 if(world.weather.snow){
  const positions=new Float32Array(Math.floor(7218*world.weather.snow)*3);
  for(let i=0;i<positions.length;i++)positions[i]=(rnd()-.5)*74;
  paint({position:[positions,3]},snowV,snowF)
 }
 if(world.birds.length){
  let pos=[],center=[],pace=[],bank=[];
  for(const [x,y,z,r,count] of world.birds){
   for(let j=0;j<count;j++){
    const path=[r*(.64+.52*rnd()),rnd()*1.92+.341,j*.033+rnd()*.28],pivot=[x+r*(rnd()-.5)*.57,y+r*(rnd()-.5)*.5,z+r*(.19-.38*rnd())],twist=rnd();
    for(let s of [-1,1]){
     const A=[0,.43,0],B=[s*.49,.25,.06],D=[s*.916,-.24,-.08],E=[s*.54,-.08,.09],H=[0,-.16,0];
     for(const p of [A,B,E,B,D,E,A,E,H,A,[s*.157,-.45,0],H]){
      pos.push(...p);center.push(...pivot);pace.push(...path);bank.push(twist)
     }
    }
   }
  }
  paint({position:[pos,3],center:[center,3],pace:[pace,3],bank:[bank,1]},birdsV,birdsF,false)
 }
}
