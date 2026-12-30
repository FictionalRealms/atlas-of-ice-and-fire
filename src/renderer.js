import * as T from 'three';
import {Landmarks} from './models.js';
import {imageFile} from './terrain.js';
import {tiles} from './tiles.js';
import {vertex,fragment} from './shaders.js';
import {fov,clamp,smooth} from './view.js';
const raw=i=>{
 const tex=new T.DataTexture(i.bytes,i.w,i.h,T.RedFormat);
 tex.minFilter=tex.magFilter=T.LinearFilter;
 tex.generateMipmaps=false;tex.needsUpdate=true;return tex;
};
function texture(image,repeat=false,aniso=1) {
 const map=new T.Texture(image);
 map.flipY=false;map.needsUpdate=true;
 if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping;
 map.anisotropy=aniso;return map;
}
const field=v=>({value:v});
export class Relief {
 constructor(canvas,terrain,places,wall,redraw){
  this.redraw=redraw;this.canvas=canvas;this.terrain=terrain;
  const renderer=this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  renderer.setClearColor(0x0b2336);renderer.autoClear=true;
  renderer.debug.onShaderError=(gl,p,vs,fs)=>{console.error('Map shader',gl.getProgramInfoLog(p),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs));this.broken=true};
  const scene=this.scene=new T.Scene();
  const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
  this.software=debug&&/swiftshader|llvmpipe|software|lavapipe|mesa offscreen/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
  this.camera=new T.PerspectiveCamera(fov,1,.05,500);
  const aniso=Math.min(renderer.capabilities.getMaxAnisotropy(),8);this.aniso=aniso;
  const surface=texture(terrain.color,false,aniso);
  const u=this.u={
   wild:field(raw(terrain.cover)),ground:field(surface),finish:field(0),elevation:field(raw(terrain.h)),realms:field(raw(terrain.areas)),roads:field(raw(terrain.roads)),eastRoads:field(raw(terrain.eastRoads)),
   surface:field(surface),detail:field(surface),noiseTex:field(texture(terrain.noise,true)),lift:field(1),seconds:field(0),scale:field(15),
   sea:field(0),political:field(0),highlighted:field(0),roadMode:field(1),hasDetail:field(0),dusk:field(0),lines:field(1),detailFade:field(0)
  };
  u.realms.value.magFilter=u.realms.value.minFilter=T.NearestFilter;
  function material(vals) {return new T.ShaderMaterial({uniforms:{...u,...vals},vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide})}
  const water=new T.Mesh(new T.PlaneGeometry(6000,6000),material({sea:field(1)}));
  water.frustumCulled=false;water.renderOrder=2;scene.add(water);
  this.tileMeshes=[];this.geom=new Map();
  for(const [a,b] of tiles){
    const mat=material({detail:field(surface),ridges:field(u.elevation.value),hasDetail:field(0),detailFade:field(0)});
    const node=new T.Mesh(this.geometry(128),mat);node.position.set(5+a*16,56-b*16,0);
    node.frustumCulled=false;
    this.tileMeshes.push({a,b,node,loaded:0,requested:false,last:0});
    scene.add(node)
  }
  this.models=new Landmarks(scene,terrain,places,wall,u,redraw);
  this.lastKey=0;this.inflight=0;this.hiCount=0;
 }
 geometry(seg){
  if(!this.geom.has(seg))this.geom.set(seg,new T.PlaneGeometry(16,16,seg,seg));
  return this.geom.get(seg)
 }
 resize(w,h,pixelRatio) {
  const handset=w<=750||h<530;
  const budget=this.software?2200000:handset?3950000:7100000;
  const pr=clamp(Math.min(Math.max(pixelRatio,this.software?1:1.32),Math.sqrt(budget/(w*h))),.85,handset?2.8:2);
  this.renderer.setPixelRatio(pr);this.renderer.setSize(w,h,false);
  this.camera.aspect=w/h;this.camera.updateProjectionMatrix();
 }
 getDetail(t){
  t.requested=true;this.inflight++;
  Promise.all(['detail','ridges'].map(name=>imageFile('geo/'+name+'/'+t.a+t.b+'.webp'))).then(([img,hi])=>{
    const u=t.node.material.uniforms;
    u.ridges.value=texture(hi);u.detail.value=texture(img,false,this.aniso);u.hasDetail.value=1;
    t.loaded=t.last=performance.now();this.hiCount++;
  }).catch(()=>{}).finally(()=>{this.inflight--;this.redraw()})
 }
 draw(view,opt,now,move) {
  const {w,h,q,s,ppu}=view,{u,camera:cam}=this;
  if(ppu>27&&!this.groundLoading){
   this.groundLoading=true;
   imageFile('geo/ground.webp').then(img=>{
    u.ground.value=texture(img,false,Math.min(6,this.aniso));
    this.groundTime=performance.now();this.redraw()
   }).catch(()=>{})
  }
  if(this.groundTime)u.finish.value=smooth(0,332,now-this.groundTime);
  cam.near=q.d*.002;cam.far=q.d*18;cam.aspect=w/h;
  cam.position.set(s.x+q.b*q.a*q.d,s.y-q.c*q.a*q.d,s.z+q.u*q.d);
  cam.up.set(-q.b*q.u,q.c*q.u,q.a);cam.lookAt(s.x,s.y,s.z);cam.updateProjectionMatrix();
  u.seconds.value=opt.motion?now*.001:0;u.scale.value=ppu;
  u.political.value=opt.political?1:0;u.highlighted.value=opt.territory||0;
  u.roadMode.value=opt.roads?smooth(10,22,ppu):0;
  u.lift.value=view.elevation();u.dusk.value=opt.night?1:0;u.lines.value=opt.grid?1:0;
  const detail=ppu*(this.renderer.getPixelRatio()||1);
  let request=[],fading=false;
  const screen=[[0,0],[w,0],[w,h],[0,h]].map(([x,y])=>view.ground(x,y));
  const left=Math.min(...screen.map(p=>p[0]))-3,right=Math.max(...screen.map(p=>p[0]))+3;
  const low=Math.min(...screen.map(p=>p[1]))-3,high=Math.max(...screen.map(p=>p[1]))+3;
  const seg=opt.flight&&!opt.lowPower&&!view.animation?320:opt.lowPower?(ppu>40?128:56):ppu>78?(move?236:ppu>182?696:512):ppu>36?(move?156:308):ppu>11?(move?96:168):84;
  for(const t of this.tileMeshes){
   const {x,y}=t.node.position;
   t.node.visible=left<x+8&&right>x-8&&low<y+8&&high>y-8;
   if(!t.node.visible)continue;
   t.node.geometry=this.geometry(seg);
   t.last=now;
   if(t.loaded){
    const v=t.node.material.uniforms;
    v.detailFade.value=smooth(22,47,detail)*smooth(0,330,now-t.loaded);
    if(now-t.loaded<330)fading=true
   }else if(detail>24&&(!move||opt.flight&&!view.animation)&&!t.requested)request.push(t);
  }
  if(request.length&&this.inflight<3){
   const d=t=>(t.node.position.x-s.x)**2+(t.node.position.y-s.y)**2;
   request.sort((a,b)=>d(a)-d(b));
   for(const t of request.slice(0,3-this.inflight))this.getDetail(t)
  }
  const maximum=w<750?5:9;
  if(this.hiCount>maximum){
    const stale=this.tileMeshes.filter(t=>t.loaded&&now-t.last>600).sort((a,b)=>a.last-b.last);
    for(const t of stale.slice(0,this.hiCount-maximum)){
     const v=t.node.material.uniforms;v.detail.value.dispose();v.ridges.value.dispose();v.ridges.value=u.elevation.value;v.detail.value=u.surface.value;
     v.hasDetail.value=0;t.loaded=0;t.requested=false;this.hiCount--;
    }
  }
  this.models.update(view,opt,now*.001);
  this.renderer.render(this.scene,cam);
  if(this.broken)throw new Error('3D materials unavailable');
  if(fading||this.groundTime&&u.finish.value<1)this.redraw();
 }
}
