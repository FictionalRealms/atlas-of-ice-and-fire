import * as T from 'three';
import * as shader from './light.js';
import {weather} from './weather.js';
import {imageFile} from '../terrain.js';
import {clamp,rad,C,S,lerp} from './mesh.js';
const field=value=>({value});
const rgb=c=>new T.Vector3((c>>16&255)/255,(c>>8&255)/255,(c&255)/255);
const vec=([x,y,z])=>new T.Vector3(x,y,z);
const both=T.DoubleSide;
function camera(){
 const v=new T.PerspectiveCamera(39,1,.52,4000);v.up.set(0,0,1);return v
}
function image(img,repeat=false,count=2){
 const t=new T.Texture(img);t.anisotropy=count;
 if(repeat)t.wrapT=t.wrapS=T.RepeatWrapping;
 t.needsUpdate=true;
 return t
}
function dataTarget(w,h,samples=0,fine=false){
 const rt=new T.WebGLRenderTarget(w,h,{depthBuffer:true,samples,type:fine?T.HalfFloatType:T.UnsignedByteType});
 rt.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);return rt
}
function shade(uniforms,vertexShader,fragmentShader,options={}){
 return new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,side:both,...options})
}
let plates=null;
export function readPlates(){
 if(!plates)plates=Promise.all(['lens/stone.webp','lens/horizon.webp','lens/grove.webp','geo/noise.png','lens/leaves.webp','art/houses.webp','lens/glacier.webp'].map(imageFile)).catch(error=>{plates=null;throw error});
 return plates
}
function dispose(scene){
 scene.traverse(n=>{n.geometry?.dispose();n.material?.dispose()});scene.clear()
}
export function lookAt(pose){
 const [x,y,z,angle,elev,d,fov=39]=pose;
 return {eye:[x+d*C(elev*rad)*S(angle*rad),y-d*C(elev*rad)*C(angle*rad),z+d*S(elev*rad)],aim:[x,y,z],fov}
}
export class LocalView {
 constructor(renderer,imgs,{film=false,lightweight=false}={}){
  this.gpu=renderer;this.film=film;this.lightweight=lightweight;
  this.camera=camera();this.reflected=camera();
  const fine=film&&renderer.extensions.has('EXT_color_buffer_float');
  this.composite=dataTarget(2,2,lightweight?2:4,fine);
  this.reflection=new T.WebGLRenderTarget(64,64);
  const n=film?4096:lightweight?1536:Math.min(3072,renderer.capabilities.maxTextureSize);
  this.depth=dataTarget(n,n);
  this.roofs=dataTarget(lightweight?768:1536,lightweight?768:1536);
  this.roofs.texture.magFilter=this.roofs.texture.minFilter=T.NearestFilter;this.scaling=n;
  this.depth.texture.magFilter=this.depth.texture.minFilter=T.NearestFilter;
  this.textures=imgs.map((x,i)=>image(x,i===3,i===0?8:2));
  const [atlas,belt,trees,grain,leaves,arms,glacier]=this.textures;
  this.u={
   glacier:field(glacier),arms:field(arms),sigil:field(-1),leaves:field(leaves),atlas:field(atlas),belt:field(belt),trees:field(trees),grain:field(grain),
   sun:field(new T.Matrix4()),lightAxis:field(new T.Vector3()),shadowStep:field(1/n),bias:field(.1),
   lightTint:field(rgb(0xffedce)),shadeTint:field(rgb(0xa0a3af)),skyTint:field(rgb(0x7998b0)),airTint:field(rgb(0xd4d9ec)),waterTint:field(rgb(0x173947)),
   cloudFloor:field(-9999),time:field(0),wind:field(1),cloud:field(.35),aerosol:field(.001),flake:field(0),rough:field(1),river:field(0),
   resolution:field(900),pass:field(0),reflectVP:field(new T.Matrix4()),reflection:field(this.reflection.texture),
   embers:field(Array.from({length:8},()=>new T.Vector4())),lights:field(0),coasts:field(Array.from({length:16},()=>new T.Vector4(0,0,1,1))),shores:field(0),dusk:field(0),
   surveyVP:field(new T.Matrix4()),roofline:field(this.roofs.depthTexture),span:field(0),relief:field(this.depth.depthTexture),source:field(this.composite.texture),zbuf:field(this.composite.depthTexture),
   pixel:field(new T.Vector2(.01,.01)),nearPlane:field(.25),farPlane:field(4000),exposure:field(1),softness:field(1)
  };
  this.scene=new T.Scene();
  this.post=new T.Scene();this.postCamera=new T.Camera();
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),shade(this.u,shader.postV,shader.postF,{depthTest:false,depthWrite:false}));
  quad.frustumCulled=false;this.post.add(quad);
  this.depthMat=shade(this.u,shader.sceneV,shader.depthF,{colorWrite:false,vertexColors:true})
 }
 focus(world){
  dispose(this.scene);const scene=this.scene,u=this.u;
  let light=world.weather;this.config=light;
  u.cloudFloor.value=light.cloudFloor??-9999;u.sigil.value=light.sigil??-1;u.aerosol.value=light.fog;u.wind.value=light.wind;u.cloud.value=light.cloud;u.flake.value=light.snow;
  u.lightAxis.value=vec(light.light).normalize();u.shadeTint.value=rgb(light.shade);u.lightTint.value=rgb(light.sun);
  u.skyTint.value=rgb(light.sky);u.airTint.value=rgb(light.air);u.waterTint.value=rgb(light.ocean);
  u.rough.value=light.chop??1;u.river.value=light.river??0;u.exposure.value=light.exposure??1;
  u.bias.value=light.cast*1.14/this.scaling;u.softness.value=1;
  u.lights.value=Math.min(8,world.fires.length);
  for(let i=0;i<u.lights.value;i++)u.embers.value[i].set(...world.fires[i]);
  u.shores.value=Math.min(world.surf.length,16);
  for(let i=0;i<u.shores.value;i++)u.coasts.value[i].set(...world.surf[i]);
  const mat=shade(u,shader.sceneV,shader.sceneF,{vertexColors:true});
  const main=new T.Mesh(world.geometry(),mat);main.frustumCulled=false;scene.add(main);
  if(world.canopy.n){
   const trees=new T.Mesh(world.canopy.geometry(),mat);trees.frustumCulled=false;scene.add(trees)
  }
  this.geometrySize=world.t/3+world.canopy.t/3;
  // The two passes share the model. A stationary high-resolution depth plate
  // means every ledge, cable and tree casts a shadow without rebuilding it per frame.
  const span=light.cast;
  const sun=new T.OrthographicCamera(-span,span,span,-span,.2,2190);sun.up.set(0,0,1);
  const anchor=vec(light.center);sun.position.copy(anchor).addScaledVector(u.lightAxis.value,1040);
  sun.lookAt(anchor);sun.updateMatrixWorld(true);sun.updateProjectionMatrix();
  u.sun.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse);
  scene.overrideMaterial=this.depthMat;
  this.gpu.setRenderTarget(this.depth);this.gpu.render(scene,sun);
  const v=new T.OrthographicCamera(-span,span,span,-span,0.,1800.);
  v.up.set(0,1,0);v.position.copy(anchor);v.position.z+=900;
  v.lookAt(anchor);v.updateMatrixWorld(true);v.updateProjectionMatrix();
  u.surveyVP.value.multiplyMatrices(v.projectionMatrix,v.matrixWorldInverse);u.span.value=span;
  this.gpu.setRenderTarget(this.roofs);this.gpu.render(scene,v);
  scene.overrideMaterial=null;this.gpu.setRenderTarget(null);
  const sky=new T.Mesh(new T.BoxGeometry(1,1,1),shade(u,shader.skyV,shader.skyF,{depthWrite:false,side:T.BackSide}));
  sky.frustumCulled=false;sky.renderOrder=2;scene.add(sky);
  this.water=null;
  if(world.water){
   const seg=light.chop>.6?this.lightweight?121:207:1;
   const patch=new T.PlaneGeometry(2,2,seg,seg),coords=patch.getAttribute('position');
   for(let i=0;i<coords.count;i++){
    const warp=t=>136*t+319*t**3+3580*t**11;
    coords.setXY(i,warp(coords.getX(i)),warp(coords.getY(i)))
   }
   const ocean=this.water=new T.Mesh(patch,shade(u,shader.waterV,shader.waterF,{side:T.FrontSide}));
   ocean.frustumCulled=false;ocean.renderOrder=1;scene.add(ocean)
  }
  weather(scene,world,u);
  this.lastReflect=null;
 }
 size(w,h){
  if(this.composite.width===w&&this.composite.height===h)return;
  this.composite.setSize(w,h);
  const scale=this.film?.62:this.lightweight?.28:.43;
  this.reflection.setSize(Math.ceil(w*scale),Math.ceil(h*scale));this.lastReflect=null;
  this.camera.aspect=this.reflected.aspect=w/h;
  this.u.pixel.value.set(1/w,1/h);
  this.w=w;this.h=h;
 }
 draw(pose,time,dusk=0){
  const {gpu,u,camera:cam,reflected:mirror}=this;
  const {eye,aim,fov}=Array.isArray(pose)?lookAt(pose):pose;
  cam.fov=fov||39;
  cam.position.set(...eye);cam.lookAt(...aim);
  cam.near=Math.max(.18,Math.min(1.68,cam.position.distanceTo(vec(aim))*.0046));
  cam.updateProjectionMatrix();
  u.nearPlane.value=cam.near;u.farPlane.value=cam.far;u.dusk.value=dusk;
  u.time.value=time;u.resolution.value=this.h/(2*Math.tan(cam.fov*rad*.5));
  if(this.water){
   let key=[...eye,...aim,cam.fov,dusk];
   if(!this.lastReflect||this.lastReflect.some((x,i)=>Math.abs(x-key[i])>.0001)||this.film){
    this.lastReflect=key;
    mirror.near=cam.near;mirror.fov=cam.fov;mirror.position.set(eye[0],eye[1],-eye[2]);
    mirror.up.set(0,0,-1);mirror.lookAt(aim[0],aim[1],-aim[2]);
    mirror.updateMatrixWorld(true);mirror.updateProjectionMatrix();
    u.reflectVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    this.water.visible=false;u.pass.value=1;
    gpu.setRenderTarget(this.reflection);gpu.render(this.scene,mirror);
    this.water.visible=true;u.pass.value=0;
   }
  }
  gpu.setRenderTarget(this.composite);gpu.render(this.scene,cam);
  gpu.setRenderTarget(null);gpu.render(this.post,this.postCamera)
 }
 // Render a clean image, independent of the screen's device pixel ratio.
 // Submit the readback before restoring the canvas shared with the world map.
 photograph(pose,time,dusk,lowPower){
  const g=this.gpu,canvas=g.domElement;
  const old=g.getSize(new T.Vector2()),ratio=g.getPixelRatio(),size=[this.w,this.h];
  const lighter=this.lightweight||lowPower;
  const budget=lowPower?1480000:lighter?2480000:5300000;
  const side=Math.min(g.capabilities.maxTextureSize,lighter?2280:3200);
  const scale=Math.min(Math.sqrt(budget/(old.x*old.y)),side/Math.max(old.x,old.y));
  const w=Math.ceil(old.x*scale),h=Math.ceil(old.y*scale);
  try{
   g.setDrawingBufferSize(w,h,1);
   this.size(w,h);this.draw(pose,time,dusk);
   if(g.getContext().isContextLost())throw Error('Capture interrupted');
   return new Promise((resolve,reject)=>canvas.toBlob(data=>data?resolve({data,w,h}):reject(Error('Image unavailable')),'image/jpeg',.973))
  }finally{
   g.setDrawingBufferSize(old.x,old.y,ratio);
   this.size(...size);
   this.draw(pose,time,dusk)
  }
 }
 pick(x,y){
  const ray=new T.Raycaster();
  ray.setFromCamera({x:x*2-1,y:1-2*y},this.camera);
  ray.far=1120;
  const hit=ray.intersectObject(this.scene.children[0],false).find(i=>i.point.z>0&&i.distance>3);
  return hit?.point.toArray();
 }
 dispose(){
  this.gpu.setRenderTarget(null);dispose(this.scene);dispose(this.post);
  this.textures.forEach(t=>t.dispose());this.depthMat.dispose();
  for(const rt of [this.composite,this.reflection,this.depth,this.roofs])rt.dispose()
 }
}
