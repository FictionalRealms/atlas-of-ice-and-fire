// All lighting and grading in the scene use the same photographic palette.
const air=`
uniform float river;
uniform float cloudFloor,time,dusk,aerosol,cloud,wind,flake,pass,rough,ice,assist;
uniform vec3 lightAxis,skyTint,airTint,lightTint,shadeTint,waterTint;
uniform sampler2D grain,belt;
float n(vec2 p){return texture2D(grain,p).r;}
float sat(float v){return clamp(v,0.,1.);}
float luma(vec3 c){return dot(c,vec3(.259,.635,.106));}
vec3 fogColour(vec3 dir){
 float glow=pow(sat(dot(dir,lightAxis)),5.);
 return mix(airTint+glow*vec3(.22,.105,.012),vec3(.183,.274,.368)+glow*vec3(.15,.173,.2),dusk);
}
vec3 fogged(vec3 c,vec3 dir,float d,float z){
 float density=aerosol*(.69+.28*exp(-max(0.,z)*.022));
 float a=1.-exp(-density*max(0.,d-48.)*pow(max(.05,d*.004),.37));
 a+=.104*smoothstep(420.,1030.,d)*(1.-a);
 vec3 fog=fogColour(dir);
 if(cloudFloor>0.){
  vec3 p=cameraPosition+dir*min(d,(cloudFloor-cameraPosition.z)/min(-.015,dir.z));
  float f=n(p.xy*.00054+time*.0017);
  float detail=n(p.xy*.0021+f*.146+time*.00091);
  float den=cloudFloor+144.*(f-.48)+47.*(detail-.5);
  float mask=(1.-smoothstep(den-122.,den+73.,z))*smoothstep(21.,285.,d);
  a=mix(a,1.,mask*.946);
  fog=mix(fog,fog*(.84+.46*f+.19*detail),mask);
 }
 return mix(c,fog,max(min(.995,a),smoothstep(690.,1780.,d)));
}
vec3 sky(vec3 rd){
 float u=atan(rd.y,rd.x)*.159155+.5;
 float z=rd.z;
 // The equirectangular cloud layer wraps twice and moves with the prevailing wind.
 vec2 uv=vec2(u*2.0+sin(rd.z*1.7)*.06+.18+wind*time*.00026,clamp(z*1.28+.01,.002,.998));
 vec3 billows=texture2D(belt,vec2(abs(fract(uv.x*.5)*2.-1.),uv.y)).rgb;
 float y=smoothstep(-.025,.32,z);
 float blue=sat((billows.b-billows.r)*3.);
 float alignment=sat(dot(rd,lightAxis));
 float direct=pow(alignment,24.);
 float heat=sat(1.2*(lightTint.r-lightTint.b));
 vec3 cirrus=mix(billows,vec3(luma(billows))*(skyTint*.47+.565),cloud*.89);
 cirrus=mix(cirrus,skyTint,.26+.19*blue);
 cirrus*=mix(vec3(1.),vec3(1.15,.913,.766),heat*(1.-z*.71));
 cirrus+=direct*vec3(.44,.337,.187)+pow(alignment,300.)*vec3(.41,.37,.17);
 vec3 night=vec3(.025,.064,.115)+.23*cirrus*vec3(.52,.76,.97);
 float star=n(floor(rd.xy*693.+rd.z*211.)/512.);
 night+=smoothstep(.936,.998,star)*smoothstep(.05,.38,z)*.36;
 night+=vec3(.49,.65,.95)*(.2*direct+.36*pow(alignment,190.));
 vec3 disc=mix(vec3(1.8,1.32,.82),vec3(.77,.91,.99),dusk)*(1.-cloud*.48);
 if(river>.5){cirrus=(cirrus*.52+vec3(.17,.122,.25)*y)*vec3(.77,.7,.79);}
 float rain=smoothstep(1.24,1.66,wind)*smoothstep(.55,.77,cloud);
 vec2 cloudUV=rd.xy/(.29+max(.0,z))*.149;
 float dark=.56*n(cloudUV+time*.00073)+.44*n(cloudUV*2.62+time*.0017);
 cirrus*=mix(1.,.481+.61*dark,rain);
 vec3 col=mix(cirrus,night,dusk)+smoothstep(.99979,.99993,alignment)*disc;
 return mix(fogColour(rd),col,clamp(.48+rain*.29+y*.64,0.,1.)*smoothstep(-.045,.054,z));
}
`;
export const skyV=`
varying vec3 ray;
void main(){
 ray=position;
 vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
 gl_Position=clip.xyww;
}`;
export const skyF=air+`varying vec3 ray;void main(){gl_FragColor=vec4(sky(normalize(ray)),1.);}`;
export const sceneV=`
attribute vec3 survey;
varying vec3 place,dye,detail;
uniform float time,wind;
void main(){
  vec3 p=position;
  float id=survey.z;
  if(id>=64.){
   id-=64.;
   p.y+=wind*.111*sin(p.x*.052+time*1.63);
   p.z+=.076*wind*cos(p.x*.186-time);
  }else if(id>=32.){
   id-=32.;
   float phase=.024*p.x+.018*p.y;
   p.z+=.148*wind*sin(phase*1.8+time*1.33);
   p.x+=p.z*wind*.014*cos(phase+time*1.15);
   p.y+=.28*wind*cos(phase*.9+time*.57);
   if(id==19.)p.x+=.103*sin(p.z*1.56+p.y*.57+time*2.2)*wind;
  }
  if(id==10.){
   p.y+=wind*survey.x*(.48*sin(p.x*1.86-time*3.7)+.21*sin(p.x*3.02+time*1.42));
   p.z+=wind*survey.x*(.29*sin(time*2.87-p.x)+.11*cos(time*1.94-p.y*1.21));
  }else if(id==13.){
   p.z+=.32*sin(time*7.+position.z*22.1+position.y*9.);
   p.x+=(.13+.21*survey.y)*cos(time*6.1+position.y*1.53);
   p.y+=.18*sin(p.z*9.+time*9.3+position.x*3.2);
  }else if(id==12.){
   p.x+=.087*wind*survey.y*survey.y*sin(.236*p.y+.18*p.x+time*1.36);
  }
  detail=vec3(survey.xy,id);dye=color;place=p;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`;
const shadow=`
uniform sampler2D relief;
uniform sampler2D roofline;
uniform mat4 surveyVP;
uniform float span;
float shelter(vec3 p,vec3 norm){
  vec3 pos=(surveyVP*vec4(p,1.)).xyz*.5+.5;
  float edge=max(abs(pos.x-.5),abs(pos.y-.5));
  if(edge>.496)return 1.;
  float acc=0.;
  vec2 dir=vec2(.827,.562);
  for(int i=0;i<12;i++){
    float q=float(i)/11.;
    float a=.95+13.1*q*q;
    vec2 look=normalize(dir+norm.xy*.68);
    vec2 uv=pos.xy+(look*a+norm.xy*.65)/(span*2.);
    float delta=(pos.z-texture2D(roofline,uv).r)*1800.;
    float weight=smoothstep(-.01,.5,dot(look,norm.xy)+norm.z*.77+.21);
    acc+=smoothstep(a*.15,a*1.29,delta)*weight;
    dir=mat2(-.737,.675,-.675,-.737)*dir;
  }
  return 1.-min(.66,acc*.069)*(1.-smoothstep(.445,.496,edge));
}
uniform mat4 sun;
uniform float shadowStep,bias;
float visibility(vec3 pos,vec3 normal,float gain){
 vec3 p=(sun*vec4(pos+normal*bias*1.44,1.)).xyz*.5+.5;
 vec2 uv=p.xy;
 float d=max(abs(uv.x-.5),abs(uv.y-.5));
 float edge=smoothstep(.443,.499,d);
 if(edge>=1.)return 1.;
 float radius=shadowStep*1.34;
 float z=p.z-(.49+1.32*(1.-gain))*bias*.00053;
 float amount=0.;
 vec2 center=vec2(-.5,-.5);
 for(int j=0;j<2;j++){
  for(int i=0;i<2;i++){
   vec2 a=uv+(vec2(float(i),float(j))+center)*radius;
   vec2 t=fract(a/shadowStep-.5);
   a-=t*shadowStep;
   vec2 k=vec2(shadowStep,0.);
   float m1=step(z,texture2D(relief,a).r);
   float m2=step(z,texture2D(relief,a+k.xy).r);
   float m3=step(z,texture2D(relief,a+k.yx).r);
   float m4=step(z,texture2D(relief,a+k.xx).r);
   amount+=mix(mix(m1,m2,t.x),mix(m3,m4,t.x),t.y);
  }
 }
 return mix(amount*.25,1.,edge);
}
`;
export const depthF=`varying vec3 detail;uniform sampler2D trees,leaves;
void main(){if(detail.z>11.6&&detail.z<12.4&&(detail.x<0.?texture2D(leaves,-detail.xy).a:texture2D(trees,detail.xy).a)<.49)discard;
 gl_FragColor=vec4(1.);
}`;
export const sceneF=air+shadow+`
uniform int lights;
uniform vec4 embers[8];
uniform sampler2D atlas,trees,leaves,arms,glacier; uniform float sigil;
varying vec3 place,dye,detail;
// Project the measured surfaces in world space to retain grain across adjoining walls.
vec3 textureGrain(vec2 uv,vec2 tile){
 vec2 u=uv*.489;
 return textureGrad(atlas,(tile+fract(uv)*.979+.011)*.5,dFdx(u),dFdy(u)).rgb;
}
// Differentiate the stone and slate texture along both surface tangents.
vec3 reliefNormal(vec3 p,vec3 normal,float height){
 vec3 a=dFdx(p),b=dFdy(p),r=cross(b,normal),s=cross(normal,a);
 float det=dot(a,r);
 vec3 grad=dFdx(height)*r+dFdy(height)*s;
 return normalize(max(abs(det),.0000001)*normal-sign(det)*grad);
}
void main(){
 vec3 p=place;
 if(pass>.5&&p.z<-.01)discard;
 vec3 v=p-cameraPosition.xyz;
 float dist=length(v);vec3 ray=v/dist;
 vec3 norm=normalize(cross(dFdx(p),dFdy(p)));
 if(pass>.5&&norm.z<-.05)norm=reflect(norm,vec3(0.,0.,1.));
 float id=floor(detail.z+.5);
 if((id==5.||id==16.)&&detail.x>3.){
  vec2 slope=detail.xy-vec2(5.,0.);
  norm=normalize(vec3(slope,sqrt(max(.001,1.-dot(slope,slope)))));
 }
 vec3 ab=abs(norm);
 float flatness=smoothstep(.42,.93,ab.z);
 vec2 side=ab.x>ab.y?p.yz:p.xz;
 vec2 uv=ab.z>.71?p.xy:side;
 float refl=max(0.,dot(norm,normalize(lightAxis-ray)));
 vec3 base=dye;
 float age=n(p.xy*.015+p.z*.007)-.5;
 float scatter=n(p.yz*.082+p.x*.042)-.5;
 float streak=n(vec2(p.x*.116+p.y*.13,p.z*.008));
 float weather=age*.31+scatter*.16+(streak-.5)*.21;
 float metallic=0.,gleam=0.,extra=0.;
 float snow=flake*flatness;
 float leaf=0.;
 float reliefHeight=0.;
 if(id==1.){
  vec2 xy=vec2(uv.x,uv.y)*vec2(.090,.142);
  vec3 brick=textureGrain(xy,vec2(0.,1.));
  float l=luma(brick);
  base*=.254+l*1.332+weather;
  reliefHeight=.149*l+.025*scatter+.016*weather;
  float minerals=n(uv*.046+.09*age);
  base+=vec3(.062,.025,-.021)*(minerals-.42);
  base=mix(base,base*vec3(.78,.85,.71),smoothstep(.16,.44,age)*.8);
  float cavities=smoothstep(.025,.4,l);
  base*=.59+.41*cavities;
  base*=1.-.26*(1.-smoothstep(2.,13.,p.z+age*9.))*(1.-flatness);
  metallic=.023;
 }else if(id==2.){
  vec2 r=vec2(ab.x>ab.y?p.y:p.x,p.z);
  if(ab.z>.936)r=p.xy;
  float slate=luma(textureGrain(r*vec2(.142,.217),vec2(1.,1.)));
  reliefHeight=.121*slate+.016*scatter;
  base*=.315+slate*1.49+weather;
  metallic=.114;
  snow=sat(.61*flake*pow(sat(norm.z),2.)*(1.+age*.72));
 }else if(id==3.||id==5.||id==9.||id==16.){
  vec3 a=pow(ab,vec3(3.));a/=a.x+a.y+a.z;
  float scale=id==5.?.093:.034;
  float cliff=luma(textureGrain(p.yz*scale,vec2(0.)))*a.x
             +luma(textureGrain(p.xz*scale,vec2(0.)))*a.y
             +luma(textureGrain(p.xy*scale,vec2(0.)))*a.z;
  float cracks=n(uv*.172+.163*age)-.5;
  reliefHeight=cliff*(id==3.?.614:.15)+cracks*.032;
  if(id==9.){
   float shard=n(side*vec2(.057,.011)+weather*.16);
   vec2 q=vec2(.43+p.x/824.,p.z/242.)+vec2(.016*age,.031*weather);
   vec3 veins=texture2D(glacier,abs(fract(q*.5)*2.-1.)).rgb;
   float l=luma(veins);
   norm=normalize(mix(norm,vec3(0.,sign(norm.y),.095+shard*.08),.72));
   reliefHeight=l*2.44+shard*.619;
   base=mix(base,veins,.25)*(.17+1.01*l+.140*shard+.086*cliff+weather*.38);
   base=mix(base,vec3(1.1,.833,.704),smoothstep(181.,216.,p.z+2.*age+24.*shard)*.59);
   extra=.122;
   base+=vec3(.09,.067,.041)*smoothstep(.68,.82,shard);
   metallic=.13;
  }else if(id==5.||id==16.){
    float soil=n(uv*.043+.1*age)*.54+n(uv*.42)*.46;
    float q=smoothstep(.42,.81,ab.z);
    base*=mix(.31+1.13*cliff+weather,.52+soil*.76+cracks*.27+weather,q);
    base*=.83+.21*smoothstep(.005,.35,age+.22)+.125*(streak-.5);
    base=mix(base,vec3(.214,.249,.212)*(.53+cliff+weather),.53*(1.-smoothstep(.2,.86,norm.z)));
    snow=id==16.?max(.37,(.744+.108*soil)*flatness):.19*snow;
    if(id==16.)base*=.97+.13*n(p.xy*.027)-.034*soil;
  }else{
   float surf=(1.-smoothstep(1.5,6.,p.z))*.56;
   float strata=n(vec2(uv.x*.011,p.z*.099+p.x*.041+p.y*.023+age*.13));
   base*=(.211+1.54*cliff+weather+cracks*.49+.29*(strata-.5))*(1.-surf);
   base=mix(base,vec3(.131,.18,.12)*(1.+weather+cliff*.57),.56*smoothstep(.52,.92,ab.z)*(1.-smoothstep(.11,.55,flake)));
   if(p.z<4.)base+=.24*(1.-smoothstep(.22,2.35,p.z))*vec3(.71,.823,.831)*(.207+n(uv*.061+time*.07));
   snow*=.59;
   metallic=.03+surf*.29;
  }
 }else if(id==23.){
  float wisps=.5+.5*sin(uv.x*7.27+uv.y*3.9+.505*weather+4.16*n(uv*.081+weather*.051));
  float pitting=textureGrain(uv*.53+weather*.019,vec2(0.)).r;
  float vein=smoothstep(.926,1.,wisps);
  base*=.774+.064*weather+.129*pitting-.058*vein;
  reliefHeight=.011*pitting;
  base+=vec3(.029,.024,.021);metallic=.074;
 }else if(id==22.){
  // Leaded lights in deep reveals. The lead vanishes below a pixel.
  vec2 w=detail.xy;
  float inside=smoothstep(.0,.21,min(w.x,1.-w.x))*smoothstep(0.,.14,w.y);
  float size=length(fwidth(w));
  float brass=1.-smoothstep(.15,.46,size);
  float rib=1.-smoothstep(.021,.041+size*.12,abs(w.x-.5));
  float transom=1.-smoothstep(.009,.024+size*.126,abs(w.y-.726));
  vec2 lattice=abs(fract(3.*vec2(w.x+1.84*w.y,w.x-1.84*w.y))-.5);
  float lead=(1.-smoothstep(.019,.078+size*.176,min(lattice.x,lattice.y)))*(1.-smoothstep(.016,.1,size));
  float glass=(.49+.51*inside)*(1.-brass*max(.91*max(rib,transom),lead*.74));
  float grit=n(p.xy*.038+p.z*.136);
  if(dye.r>.73){
   float flame=.063*sin(p.x+.3*p.y+time*2.3)+.73+.47*grit;
   float pad=1.-smoothstep(.12,.74,length(w-vec2(.44,.29)));
   base=dye*vec3(1.11,.858,.636)*(.67+.43*pad)*glass;
   base*=.765+.29*dusk;
   extra=(1.22+dusk*.67)*flame+.05;
  }else{
   vec3 over=reflect(ray,norm);
   float glint=.054+.079*max(0.,over.z)+.049*grit;
   base=dye*.385+skyTint*vec3(.83,.93,1.)*glint*glass;
   metallic=.241*glass;
  }
  snow=0.;
 }else if(id==21.){
  float wood=n(uv*vec2(.53,.043)+weather*.14);
  float knots=n(uv*vec2(1.4,.182)+wood*.27);
  float bark=luma(textureGrain(uv*vec2(.29,.089)+vec2(wood*.025,.31),vec2(1.,0.)));
  base*=.72+.51*bark+.18*(knots-.51)+.158*(wood-.42);
  base*=.86+.14*smoothstep(.1,6.,p.z);
  reliefHeight=.067*bark+.021*wood;extra=.38;metallic=.023;snow*=.18;
 }else if(id==4.||id==18.){
  vec3 bo=textureGrain(uv*.192+(id==18.?vec2(.31):vec2(0.)),vec2(1.,0.));
  reliefHeight=.105*luma(bo);
  base*=.31+1.56*luma(bo)+weather; if(id==18.&&dye.r>.94)extra=.43;
 }else if(id==6.||id==11.||id==17.){
  float pitting=luma(textureGrain(uv*.064+weather*.013,vec2(0.,0.)));
  float watermarks=n(vec2(uv.x*.143,uv.y*.008));
  float patina=smoothstep(.44,.77,.67*pitting+.25*watermarks+.37*weather+.16*age+.16);
  base*=.613+.524*pitting+weather+.18*(watermarks-.5);
  reliefHeight=.077*pitting+.039*weather;
  if(id==17.)base=mix(base,base*vec3(.568,1.12,1.01),patina*.786);
  metallic=(id==6.?.27:id==11.?.6:.42)*(1.25-.7*patina);
  gleam=pow(1.-sat(-dot(norm,ray)),3.)*.17;
 }else if(id==7.||id==20.){
  float panes=1.-smoothstep(.0,.094,abs(fract((side.x+side.y)*3.36)-.5));
  base=mix(dye*vec3(.566,.379,.22),dye*vec3(1.43,.694,.261),dusk);
  base*=1.-.55*panes*(1.-smoothstep(.06,.4,length(fwidth(side))));
  if(id==20.)base=dye*1.7;
  extra=id==20.?1.3:.78+.58*dusk+.037*sin(p.x*2.+time*2.);
  snow=0.;
 }else if(id==8.){
  base=dye*.73+.18*sky(reflect(ray,norm));metallic=.61;
 }else if(id==10.||id==19.){
  if(id==10.&&sigil>=0.&&detail.y>.001&&detail.y<.992){
    vec2 mark=(detail.xy-vec2(.414,.525))*vec2(2.28,.97);
    float mask=1.-smoothstep(.352,.412,length(mark));
    vec2 st=(vec2(mod(sigil,3.),floor(sigil/3.))+vec2(.5,.414)+mark*.78)/3.;
    vec3 herald=texture2D(arms,vec2(st.x,1.-st.y)).rgb;
    base=mix(base,herald,mask);
   }
   base*=.803+weather*.48+sin(p.x*8.+p.y*9.)*.061;
  extra=.23;snow=0.;
 }else if(id==12.){
  vec4 c=detail.x<0.?texture2D(leaves,-detail.xy):texture2D(trees,detail.xy);
  if(c.a<.32)discard;
  base=mix(c.rgb,c.ggr*.58+c.bgr*.42,.092)*dye;
  if(detail.x<.69)base*=vec3(.83,.931,1.015);
  base*=.52+.54*smoothstep(.02,.59,detail.y);
  leaf=1.;norm=normalize(vec3(.25*(c.r-c.g),.24,.74));
  snow=flake*smoothstep(.21,.59,c.g)*.48;
  if(detail.x<0.){base=c.rgb*dye*1.034;extra=.317;
   if(flake>.7)base=mix(base,vec3(luma(base)),.115)*.855;norm=normalize(vec3(c.r-.56,.28,.65));snow=0.;}
 }else if(id==13.||id==15.){
  extra=.85+.21*sin(time*6.+p.z*6.4);
  if(id==13.){
   float hot=n(vec2(p.x*.21+p.y*.06,p.z*.109-time*.384));
   if(hot<detail.y*.413)discard;
   base*=vec3(1.21,.42+.46*hot,.31)*(.68+.45*hot);
  }
  snow=0.;
 }else if(id==14.){
  extra=.51;
  float stream=n(vec2(p.x*.58,p.z*.028+time*.24));
  if(stream<.14+.76*detail.y*detail.y)discard;
  base*=.72+.54*stream;norm=vec3(.3,-.3,.91);
 }
 base=mix(base,vec3(.829,.893,.936)*(1.+weather*.5),sat(snow*(1.+age*.9+scatter*.55)));
 vec3 panel=norm;
 vec3 perturbed=reliefNormal(p,norm,reliefHeight);
 if(reliefHeight!=0.)norm=normalize(mix(norm,perturbed,.73*(1.-smoothstep(86.,410.,dist))));
 refl=max(0.,dot(norm,normalize(lightAxis-ray)));
 float dN=dot(norm,lightAxis),key=sat(dN);
 float visible=visibility(p,panel,key);if(id==9.)visible=.76+.24*visible;
 float sunlit=(.05+.95*pow(key,.84))*visible;
 float wrap=.52+.48*norm.z;
 float occlusion=leaf>.5?.94:shelter(p,panel);
 vec3 ambient=shadeTint*(.54+.49*wrap+max(-dN,0.)*.11)*occlusion;
 vec3 sunlight=lightTint*sunlit*(.84+.28*(1.-cloud))*(.81+.19*occlusion);
 ambient*=1.-.22*sat(-norm.z);
 vec3 f=ambient+sunlight;
 vec3 day=base*f;
 float spec=pow(refl,23.)*visible;
 day+=lightTint*spec*metallic+gleam*lightTint;
 day+=leaf*.068*lightTint*pow(sat(dot(ray,lightAxis)),3.)*visible;
 vec3 moon=base*(vec3(.232,.305,.398)*(.74+wrap*.4)*occlusion+vec3(.466,.57,.694)*sunlit*.76);
 moon+=vec3(.41,.68,.96)*(spec*metallic+gleam)*.46;
 vec3 result=mix(day,moon,dusk);
 result+=base*extra;
 if(lights>0 && id!=13.){
  vec3 firelight=vec3(0.);
  for(int i=0;i<8;i++){
   if(i>=lights) break;
   vec4 e=embers[i];
   vec3 d=e.xyz+vec3(0.,0.,e.w*.65)-p;
   float a=dot(d,d)/(e.w*e.w);
   if(a>124.) continue;
   float incid=sat(dot(normalize(d),norm));
   float fire=(.87+.085*sin(time*8.11+e.z)+.05*sin(19.07*time+e.x))*(.12+1.56*incid);
   firelight+=vec3(1.,.398,.086)*(fire*4.28/(1.+a*.82))*(1.-smoothstep(5.,115.,a));
  }
  result+=(base+vec3(.043,.03,.028))*firelight;
 }
 result=fogged(result,ray,dist,p.z);
 gl_FragColor=vec4(result,1.);
}
`;
const tides=`
// Components advance at the deep-water phase velocity for their respective wavelengths.
vec3 swell(vec2 p,float t){
 vec4 k=vec4(.203,.391,.614,.877);
 vec4 a=vec4(.456,.263,.141,.076);
 vec4 dx=vec4(.427,-.203,.754,.516);
 vec4 dy=vec4(.905,.979,.657,-.857);
 vec4 s=k*(p.x*dx+p.y*dy)-sqrt(9.81*k)*t+vec4(.41,2.03,4.41,1.22);
 vec4 grad=cos(s)*k*a;
 return vec3(dot(grad,dx),dot(grad,dy),dot(a,sin(s)));
}
`;
export const waterV=tides+`
uniform float rough,time,wind;
varying vec3 place;
void main(){
 place=position;
 if(rough>.6){
  vec3 wave=swell(place.xy,time*(.78+.2*wind));
  float q=clamp((rough-.53)*.63,.0,.76)*(1.-smoothstep(145.,574.,length(place.xy)));
  place.z=wave.z*q;
  place.xy+=wave.xy*.53*q;
 }
 gl_Position=projectionMatrix*modelViewMatrix*vec4(place,1.);
}`;
export const waterF=air+shadow+tides+`
uniform sampler2D reflection;
uniform mat4 reflectVP;
uniform vec4 coasts[16];
uniform int shores;
varying vec3 place;
float roughness(vec2 q,float t){
 mat2 turn=mat2(.789,.614,-.614,.789);
 vec2 v=q*.01267;
 float broad=n(v*.262+vec2(.0014*t,-.0061*t));
 float s=n(turn*v*vec2(.714,1.563)+vec2(.0037*t,-.016*t)+broad*.081);
 vec2 skew=v+vec2(s,broad)*.052;
 float f=n(skew*vec2(1.746,4.71)+vec2(-.008*t,-.034*t));
 float ripple=n(turn*skew*vec2(4.39,11.33)+vec2(.033*t,-.062*t)+f*.019);
 return .29*broad+.34*s+.23*f+.14*ripple;
}
void main(){
 vec3 ray=normalize(place-cameraPosition);
 float distance=length(place-cameraPosition),t=time*wind;
 vec2 p=place.xy;
 float a=roughness(p,t),b=roughness(p+vec2(.46,0.),t),c=roughness(p+vec2(0.,.32),t);
 vec3 rolling=swell(p,time*(.78+.2*wind));
 vec2 wav=vec2(a-b,a-c)*vec2(1.49,1.84)-rolling.xy*(.35+.19*rough);
 vec3 norm=normalize(vec3(wav*rough,1.));
 vec4 projection=reflectVP*vec4(place,1.);
 vec2 uv=projection.xy/projection.w*.5+.5;
 float edge=smoothstep(0.,.08,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
 vec3 ref=texture2D(reflection,clamp(uv+wav*rough*vec2(.052,.197)*(.254+edge*.72),.001,.999)).rgb;
 float fres=pow(1.-max(0.,dot(-ray,norm)),3.1);
 float shine=pow(sat(dot(normalize(lightAxis-ray),norm)),127.);
 float shadow=visibility(place,vec3(0.,0.,1.),lightAxis.z);
 vec3 sea=waterTint*(.74+.4*shadow)*(1.+(a-.5)*2.18+.16*rolling.z*rough);
 float tide=n(p*.005+t*.0038);
 sea+=vec3(.027,.069,.061)*tide;
 sea*=mix(vec3(1.),vec3(.27,.37,.47),dusk);
 float shoal=20.;
 for(int i=0;i<16;i++){
   if(i>=shores)break;
   vec4 circle=coasts[i];
   float coast=(length((p-circle.xy)/circle.zw)-1.)*min(circle.z,circle.w);
   shoal=min(shoal,coast);
 }
 float focus=1.-smoothstep(3.,14.,shoal-(a-.41)*19.4+sin(shoal*.84-t*.94)*2.2);
 float shore=1.-smoothstep(.2,18.,shoal);
 sea+=shore*vec3(.025,.102,.091)*(1.-.72*dusk);
 float light=sat(.142+fres*.646+(1.-rough*.45)*.213);
 float slope=rolling.z*1.17+2.74*(a-.44)+1.28*wav.y;
 sea+=vec3(.021,.079,.078)*sat(slope)*min(rough,1.3)*(.34+.66*shadow)*(1.-.85*dusk);
 vec3 col=mix(sea,ref,light);
 float spray=smoothstep(.16,.8,n(p*.041+.29*a+vec2(.017*t,-.046*t)));
 float swash=.51+.36*cos(shoal*1.721-t*2.7+5.1*a)+.134*sin(shoal*.67+t*.27);
 float breaker=n(p*vec2(.109,.184)+.177*spray+vec2(.023*t,t*.05));
 float caps=smoothstep(1.267,2.13,slope+breaker*.231)*smoothstep(.54,1.71,rough);
 float foam=focus*(.11+.575*spray+.273*breaker+.381*swash)+caps*smoothstep(.12,.81,spray+.19*breaker)*.901;
 foam*=.41+.63*smoothstep(.27,.64,n(p*.183+t*.038+wav*.19));
 col+=vec3(.082,.162,.215)*(breaker-.45)*rough; col=mix(col,mix(vec3(.793,.911,.87),vec3(.241,.36,.46),dusk),sat(foam)*(.36+.72*shadow));
 col+=mix(lightTint,vec3(.32,.57,.93),dusk)*shadow*shine*1.64;
 if(river>.1)col+=vec3(.015,.23,.126)*(.39+1.24*dusk)*river*(.25+1.2*a)*smoothstep(-168.,-14.,p.y);
 gl_FragColor=vec4(fogged(col,ray,distance,0.),1.);
}`;
export const postV=`varying vec2 point;void main(){point=uv;gl_Position=vec4(position.xy,0.,1.);}`;
export const postF=`
uniform sampler2D source,zbuf;
uniform vec2 pixel;
uniform float nearPlane,farPlane,exposure,dusk,softness;
varying vec2 point;
float depth(vec2 uv){
 float d=texture2D(zbuf,uv).x;
 return nearPlane*farPlane/(farPlane-d*(farPlane-nearPlane));
}
void main(){
 vec2 uv=point;
 vec3 c=texture2D(source,uv).rgb;
 float z=depth(uv);
 float occ=0.;
 vec3 bloom=vec3(0.);
 vec3 around=vec3(0.);
 float ratio=max(.44,1./(pixel.y*950.));
 vec2 axis=vec2(.831,.557);
 for(int i=0;i<12;i++){
   float f=float(i)/11.;
   vec2 d=axis*pixel*(1.18+f*f*13.)*ratio;
   float delta=z-depth(uv+d);
   float rad=(.009+f*.042)*z;
   float weight=smoothstep(.00094*z,rad*.38,delta)*(1.-smoothstep(.39*rad,rad*1.75,delta));
   occ+=weight;
   vec3 c1=texture2D(source,uv+d).rgb;
   around+=c1;
   bloom+=c1*smoothstep(.755,1.06,max(c1.r*.959,c1.g));
   axis=mat2(-.737,.675,-.675,-.737)*axis;
 }
 occ/=12.;
 c*=1.-.71*occ*smoothstep(.1,1.,softness)*(1.-smoothstep(550.,1040.,z));
 c+=.112*clamp(c-around/12.,-.29,.29);
 c+=bloom*(.010+.021*dusk);
 c*=exposure;
 c+=vec3(.012,.015,.021);
 c=clamp((c-.387)*1.132+.387,0.,1.58);
 c+=vec3(-.012,.005,.017)*(1.-smoothstep(.1,.46,c.g));
 float y=dot(c,vec3(.248,.64,.112));
 c=mix(vec3(y),c,1.023);
 vec2 vignette=(uv-.5)*vec2(1.,.93);
 c*=1.-dot(vignette,vignette)*.315;
 c=mix(c,vec3(.99)-exp(-(c-.808)*4.64)*.176,smoothstep(.799,.968,c));
 c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.545)-.5)*.009;
 gl_FragColor=vec4(c,1.);
}`;
