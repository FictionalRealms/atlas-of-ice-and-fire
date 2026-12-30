export const vertex=`
uniform sampler2D elevation,ridges;
uniform float hasDetail,detailFade,scale;
uniform float lift;
uniform float sea;
varying vec2 p;
varying vec2 sheet;
varying vec2 windowUV;
varying float high;
float smoothRamp(float a,float b,float t){return smoothstep(a,b,t);}
void main(){
 vec4 world=modelMatrix*vec4(position,1.);
 p=world.xy;
 sheet=(vec2(p.x,-p.y)+vec2(3.,64.))/vec2(160.,112.);
 windowUV=vec2(uv.x,1.-uv.y);
 high=0.;
 if(sea<.5){
    high=texture2D(elevation,sheet).r*3.1875;
    if(hasDetail>.5){
      vec2 d=min(windowUV,1.-windowUV);
      float fine=texture2D(ridges,windowUV).r*3.1875;
      float amount=smoothstep(.002,.025,min(d.x,d.y))*detailFade*smoothstep(19.,76.,scale);
      high+=clamp(fine-high,-.127,.137)*amount*.82;
    }
    float cutoff=(1.-smoothstep(149.,154.3,p.x))*(1.-smoothstep(49.,55.,p.y))*smoothstep(-46.,-42.,p.y);
    cutoff*=max(1.-smoothstep(41.,48.,p.y),smoothstep(.8,5.,p.x));
    world.z=high*lift*cutoff;
 }else{world.z=-.055;}
 gl_Position=projectionMatrix*viewMatrix*world;
}`;
export const fragment=`
varying vec2 p;
varying vec2 sheet;
varying vec2 windowUV;
varying float high;
uniform sampler2D surface, detail, noiseTex, elevation, roads, eastRoads, realms;
uniform sampler2D wild,ground,ridges;
uniform float finish;
vec3 terrainSample(vec2 sector,vec2 uv){
   // Use a mirrored crop with a gutter for the shared mip pyramid.
   vec2 local=1.-abs(fract(uv*.5)*2.-1.);
   return textureGrad(ground,(sector+.023+.954*local)*.5,dFdx(uv)*.382,dFdy(uv)*.382).rgb;
}
float value(vec3 c){return dot(c,vec3(.257,.642,.101));}
uniform float seconds, scale, sea, roadMode, political, highlighted, hasDetail, dusk, lines, lift, detailFade;
float tex(vec2 v){return texture2D(noiseTex,v).r;}
float line(float d,float w,float falloff){return 1.-smoothstep(w,w+falloff,abs(d));}
float ruler(vec2 v,float spacing,float pix){
 vec2 d=abs(fract(v/spacing+.5)-.5)*spacing;
 return line(min(d.x,d.y),.0,pix*1.04);
}
float winds(vec2 v,float pix){
 float r=max(.000001,length(v));
 float phi=atan(v.y,v.x);
 float ray=line(abs(sin(phi*8.))*r*.125,0.,pix*1.12);
 float ring=line(r-5.5,0.,pix*.92)+line(r-5.7,0.,pix*.7)+line(r-16.5,0.,pix*.84);
 return (ray*smoothstep(.45,2.4,r)+ring)*smoothstep(.0,2.,r)/(1.+.032*r);
}
vec3 territory(float i){
 if(i<1.5)return vec3(.44,.55,.60);
 if(i<2.5)return vec3(.18,.43,.69);
 if(i<3.5)return vec3(.52,.69,.71);
 if(i<4.5)return vec3(.44,.55,.60);
 if(i<5.5)return vec3(.54,.70,.81);
 if(i<6.5)return vec3(.57,.47,.28);
 if(i<7.5)return vec3(.97,.48,.14);
 if(i<8.5)return vec3(.98,.70,.21);
 if(i<9.5)return vec3(.19,.67,.79);
 if(i<10.5)return vec3(.80,.22,.20);
 if(i<11.5)return vec3(.65,.40,.67);
 return vec3(.31,.61,.31);
}
void main(){
 vec2 dp=fwidth(p);
 float pix=(dp.x+dp.y)*.46;
 float t=seconds;
 float broad=mix(tex(mat2(.0161,.0105,-.0105,.0161)*p),tex(p*.0278+vec2(.27,.63)),.56);
 float mid=tex(mat2(.111,.079,-.079,.111)*p+vec2(.15,.18));
 float fine=tex(p*.81+vec2(-.52,.22));
 float spray=tex(p*vec2(.89,2.9)+vec2(.014*t,.004*t));
 vec3 blue=vec3(12.,36.,55.)/255.;
 vec3 col=blue;
 float land=0.,ink=0.,coastal=0.;
 float cut=0.,edge=0.;
 float channel=0.,shore=-.4;
 float nearView=hasDetail*detailFade*smoothstep(56.,143.,scale);
 if(sea<.5) {
   col=texture2D(surface,sheet).rgb;
   if(hasDetail>.5){
    vec2 r=min(windowUV,1.-windowUV);
    vec2 bank=texture2D(ridges,windowUV).gb;
    channel=bank.x;shore=(bank.y-.5)*.414;
    col=mix(col,texture2D(detail,windowUV).rgb,smoothstep(.0,.008,min(r.x,r.y))*detailFade);
   }
   float h=texture2D(elevation,sheet).r;
   land=smoothstep(.001,.022,h);
   coastal=clamp((col.g-blue.g)*2.3,0.,1.);
   // The northeastern and southern edges of the old chart disappear into sea mist.
   float distortion=(broad-.5)*2.6+(mid-.5)*1.8+(fine-.5)*.55;
   float rim=max(p.x-154.2, max(p.y-55.3,-p.y-45.7));
   rim=max(rim,min(1.-p.x,p.y-46.));
   cut=smoothstep(-4.9,0.,rim+distortion);
   cut=max(cut,smoothstep(-.7,.0,rim));
   edge=smoothstep(-6.,-1.2,rim+distortion)*(1.-smoothstep(-.8,3.,rim-distortion*.4));
   land*=1.-cut;
   col=mix(col,blue,cut);
 }
 // Deep blue water, sunlit whitecaps and very fine engraved sailing lines.
 if(land<.998) {
  vec2 uv=p*vec2(.14,.62)+vec2(.003*t,-.0041*t);
  float waves=tex(uv+vec2(spray*.063,broad*.06));
  float path=tex(mat2(.032,.014,-.012,.021)*p+vec2(.19,.33)+broad*.1);
  float crest=smoothstep(.55,.82,waves*.68+spray*.32)*(.14+.9*path*path);
  float wave=(broad-.5)*.098+(mid-.5)*.065+(fine-.5)*.042+(waves-.5)*.034+(spray-.5)*.023;
  vec3 glow=vec3(.034,.081,.091)*smoothstep(.37,.81,path+.12*(mid-.5));
  vec3 water=col+wave*vec3(.44,.85,1.02)+glow+crest*vec3(.061,.089,.092);
  water+=coastal*vec3(.018,.056,.06)*(.3+spray);
  float clarity=smoothstep(19.,92.,scale);
  vec2 chop=p*vec2(1.4,5.8)+vec2(t*-.011,t*.029)+spray*.074;
  float wash=tex(chop+mid*smoothstep(0.,1.,spray)*.11);
  float wavelets=tex(chop*vec2(2.,1.4)+.15*wash-t*.031);
  float sparks=pow(clamp((wash*.65+wavelets*.35-.4)*1.91,0.,1.),5.);
  water+=clarity*(vec3(.09,.22,.23)*(wash*.62+wavelets*.38-.5)*.46+vec3(.71,.83,.81)*sparks*(.035+path*.42+coastal*.25));
  water+=vec3(.27,.36,.32)*smoothstep(.64,.89,spray*.65+wavelets*.35)*coastal*clarity;
  if(clarity>.2){
    float ripples=tex(p*vec2(.85,4.86)+vec2(.018*t,-.022*t)+mid*.03);
    float jitter=tex(p*vec2(2.39,8.1)+vec2(-.009*t,.042*t)+fine*.035);
    float sunpath=smoothstep(.49,.85,mid*.48+broad*.27+fine*.25);
    float shimmer=smoothstep(.672,.985,.36*wash+.44*ripples+.20*jitter);
    water+=vec3(.603,.821,.874)*clarity*((ripples-.5)*.086+(jitter-.5)*.036+shimmer*shimmer*(.232+.827*sunpath));
  }
  // Broken swash just offshore. Wave fronts follow the estuaries and headlands.
  if(nearView>.001&&shore>-.203){
    float tide=shore+.011*(mid-.5)+.017*(fine-.5)+.012*(wash-.5);
    float crestLine=sin(99.*tide+.78*t+3.8*mid+1.51*wash);
    float foam=(.9+.33*crestLine)*smoothstep(-.164,-.009,tide);
    foam+=smoothstep(.72,.996,crestLine)*.53*smoothstep(-.186,-.055,tide);
    foam*=smoothstep(.342,.713,.38*wash+.24*wavelets+.38*spray);
    water=mix(water,vec3(.807,.896,.843),nearView*clamp(foam*.713,0.,.81));
    float shoal=nearView*smoothstep(-.182,-.066,tide)*(.71-.43*spray);
    water*=vec3(1.-.19*shoal,1.+.04*shoal,1.+.047*shoal);
  }
  if(lines>.5){
    float grid=ruler(p+vec2(1.,3.),10.,pix)*.28;
    grid+=winds(p-vec2(-6.4,12.3),pix)+winds(p-vec2(39.,29.),pix)*.86+winds(p-vec2(44.,-21.),pix)*.74+winds(p-vec2(109.,-14.),pix)*.64+winds(p-vec2(88.,35.),pix)*.52;
    water+=vec3(.092,.086,.061)*grid*(1.-.72*coastal);
  }
  col=mix(water,col,land);
 }
 if(land>.03) {
  // Additional fine mottling stays anchored to the rock when viewed up close.
  float focus=smoothstep(27.,118.,scale);
  float grit=tex(p*2.41+vec2(.16*mid,.19*fine))-.5;
  float patina=tex(p*7.3+.15*grit)-.5;
  float roughness=clamp((high-.21)*.83,.1,1.);
  col*=1.+(grit*.179+patina*.112)*focus*(.91+roughness);
  if(hasDetail>.5){
   vec3 blurred=textureLod(detail,windowUV,1.9).rgb;
   col+=clamp(col-blurred,vec3(-.135),vec3(.125))*.39*focus*detailFade;
  }
  if(finish>.0&&scale>25.){
   float close=finish*smoothstep(25.,147.,scale);
   float canopy=smoothstep(.09,.71,texture2D(wild,sheet).r);
   float steep=smoothstep(.313,1.11,high)*.73;
   vec3 wp=vec3(p,high);
   vec3 normal=abs(normalize(cross(dFdx(wp),dFdy(wp))));
   float crag=max(steep,(1.-smoothstep(.26,.992,normal.z))*.88);
   crag*=.62+.38*smoothstep(.064,.31,high);
   float ice=smoothstep(.43,.89,col.b)*smoothstep(.39,.81,col.r);
   float heath=clamp((col.r-col.g+.001)*5.,0.,1.);
   float lake=smoothstep(.036,.143,col.b-col.r)*(1.-ice);
   mat2 a=mat2(.955,.296,-.296,.955);
   vec2 low=a*p*.474+.013*mid+.037*vec2(broad-.5,mid-.5);
   vec2 farm=low+vec2(sin(p.y*2.03+p.x*.826),sin(p.x*1.32+p.y*1.67))*.021;
   vec3 earth=terrainSample(vec2(1.,0.),farm*.927+vec2(.41,.11));
   vec3 forest=terrainSample(vec2(0.,1.),low*1.64);
   vec3 dry=terrainSample(vec2(1.),p*.546+vec2(.23,.31));
   vec3 w=max(pow(normal,vec3(2.)),vec3(.0001));w/=w.x+w.y+w.z;
   vec2 shift=vec2(.12,.71)+.009*mid;
   float rock=value(terrainSample(vec2(0.),wp.zy*vec2(-.577,.32)+shift))*w.x
    +value(terrainSample(vec2(0.),wp.xz*vec2(.328,-.577)+shift))*w.y
    +value(terrainSample(vec2(0.),wp.xy*.371+shift))*w.z;
   float erosion=value(terrainSample(vec2(0.),low*1.56));
   float wilderness=smoothstep(23.,39.,p.y)*(1.-smoothstep(24.,43.,p.x));
   float fertile=(1.-smoothstep(.14,.57,crag))*(1.-canopy)*(1.-max(ice,lake))*(1.-heath)*(1.-.9*wilderness);
   float grazing=smoothstep(-9.,-4.4,p.y)*(1.-smoothstep(19.,26.,p.y));
   grazing=mix(grazing,.39,smoothstep(27.,50.,p.x));
   grazing*=smoothstep(.041,.223,shore);
   fertile*=grazing;
   float field=(value(earth)-.43)*mix(.41,1.14,grazing);
   field=mix(field,(value(dry)-.52)*1.052,max(heath,wilderness*.73));
   float needles=(value(forest)-.247)*1.696;
   float grain=mix(field,needles,canopy);
   grain=mix(grain,(rock-.421)*1.54+(erosion-.4)*.535,crag);
   vec3 verdure=forest*vec3(.947,.973,1.15);
   col=mix(col,verdure*(.16+value(col)*2.51),.19*canopy*close*(1.-heath)*(1.-ice));
   vec3 crops=earth*vec3(.97,1.041,.89);
   col=mix(col,crops*(.33+value(col)*1.63),fertile*close*land*.39);
   col*=1.+clamp(grain,-.59,.659)*close*land*(1.-lake*.9);
   col+=vec3(.043,.036,.029)*close*(rock-.431)*crag;
   // Paint exposed low cliffs in their own coordinates so strata stay crisp
   // even where a short reach of shoreline is nearly vertical.
   if(nearView>.025&&shore<.18){
    float rising=smoothstep(.007,.122,high);
    float cliff=(1.-smoothstep(.36,.871,normal.z))*rising;
    cliff*=1.-smoothstep(.054,.176,shore);
    float scarp=value(terrainSample(vec2(0.),vec2((p.x-.7*p.y)*.624,high*.662)+shift));
    vec3 salt=vec3(.416,.382,.314)*(1.+1.27*(scarp-.416)+1.15*(rock-.39)+.37*grit+.285*patina);
    salt*=.39+1.92*clamp(value(col),.046,.466);
    salt=mix(salt*vec3(.661,.823,.933),salt,smoothstep(.027,.111,high));
    col=mix(col,salt,cliff*.82*nearView);
    float wetFoot=1.-smoothstep(.02,.065,high+.014*(spray-.5));
    col=mix(col,vec3(.379,.543,.506)*(.82+.67*(spray+fine-.92)),nearView*wetFoot*.55);
   }
  }
  if(nearView>.001&&channel>.154){
   // Vary the breadth of the river along its length and add a fine broken
   // margin of gravel between a deeper green current and the grass.
   float strength=nearView*smoothstep(-.014,.104,shore);
   float edgeAA=clamp(pix*5.4,.012,.088);
   float proximity=channel+.061*(mid-.5)+.045*(fine-.5)+.021*grit;
   float stream=smoothstep(.737-edgeAA,.737+edgeAA,proximity);
   float rim=smoothstep(.611,.716,proximity);
   float highBank=smoothstep(.42,.612,proximity);
   float sunlight=.28+.61*mid+.34*fine+.29*grit+.18*patina;
   float shelf=1.-smoothstep(.7,.93,proximity);
   float deep=smoothstep(.8,1.,proximity);
   float ripple=tex(p*vec2(1.25,5.3)+vec2(.026*t,.012*t)+spray*.094);
   float fleck=pow(clamp((ripple*.63+spray*.37-.37)*1.769,0.,1.),5.);
   vec3 bed=mix(vec3(.234,.391,.351),vec3(.132,.333,.371),deep);
   bed+=vec3(.113,.197,.202)*(ripple-.5)+vec3(.089,.128,.139)*(fine-.5);
   bed+=vec3(.073,.108,.094)*shelf+vec3(.553,.649,.601)*fleck;
   bed+=vec3(.023,.081,.117)*smoothstep(.314,.71,mid);
   vec3 slope=mix(col,vec3(.242,.253,.161)*sunlight,.692*highBank);
   vec3 gravel=vec3(.572,.499,.343)*(.53+sunlight*.6);
   slope=mix(slope,gravel,rim*clamp(1.32*mid+.56*fine+grit-.36,.048,.96));
   slope*=1.-.29*smoothstep(.713,.746,proximity);
   col=mix(col,mix(slope,bed,stream),strength);
  }
  if((political>0.||highlighted>.5)&&p.x<29.&&p.y>-16.) {
   vec2 zone=sheet*vec2(5.,1.4);
   float id=floor(texture2D(realms,zone).r*255./19.+.5);
   if(id>.5){
    float matchId=1.-step(.2,abs(id-highlighted));
    vec3 pigment=territory(id);
    float lum=dot(col,vec3(.25,.63,.12));
    float strength=political*.64;
    if(highlighted>.5)strength=mix(strength*.58,.79,matchId);
    vec2 q=vec2(clamp(pix*.83,.023,.092))/vec2(32.,80.);
    vec4 neighbors=vec4(texture2D(realms,zone+vec2(q.x,0.)).r,texture2D(realms,zone-vec2(q.x,0.)).r,
                         texture2D(realms,zone+vec2(0.,q.y)).r,texture2D(realms,zone-vec2(0.,q.y)).r);
    float border=step(.001, dot(abs(neighbors-vec4(id*19./255.)),vec4(1.)));
    col=mix(col,pigment*(lum*1.2+.28),land*strength);
    col=mix(col,vec3(1.,.86,.56),.78*border*land*min(1.,strength*1.6));
    if(highlighted>.5&&matchId<.5)col*=.72;
   }
  }
  if(roadMode>.01) {
   float enc=p.x<70.?texture2D(roads,vec2(p.x-5.,38.-p.y)/64.).r:texture2D(eastRoads,vec2(p.x-72.,22.-p.y)/vec2(32.,24.)).r;
   float d=(1.-enc)*.18;
   float width=clamp(pix*.38,.0088,.043);
   d+=focus*.0023*(mid-.5);
   float light=1.-smoothstep(width*.38,width+pix*.56+.003,d);
   float dark=1.-smoothstep(width+.19*pix,width+pix*1.12+.008,d);
   col=mix(col,vec3(.19,.105,.061),dark*roadMode*.65);
   vec3 highway=mix(vec3(.965,.775,.477),vec3(.819,.683,.477)*(.97+.4*grit+.118*patina),focus*.93);
   col=mix(col,highway,light*roadMode*.88);
  }
 }
 if(sea<.5)col+=vec3(.06,.094,.105)*edge*(1.-cut);
 float haze=smoothstep(.46,1.75,gl_FragCoord.z/gl_FragCoord.w*.4248*scale/870.)*smoothstep(.29,.9,lift);
 col=mix(col,vec3(.35,.53,.63),pow(haze,2.2)*.105);
 if(dusk>.001){
    float l=dot(col,vec3(.22,.61,.17));
    vec3 night=col*vec3(.36,.54,.73)+vec3(.018,.026,.082)*clamp(.12+l*1.68,.0,1.);
    col=mix(col,night,dusk);
 }
 gl_FragColor=vec4(col,1.);
}`;
