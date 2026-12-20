import assert from 'node:assert/strict';
import {gunzipSync} from 'node:zlib';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {pathToFileURL,fileURLToPath} from 'node:url';
const repo=path.resolve(process.argv[2]||'.'),root=pathToFileURL(repo+'/'),url=p=>new URL(p,root);
const base=process.argv[3]||'afc8693d6e1de89c7df6e19ddf584ff47c5a0551';
const source=p=>execFileSync('git',['-C',repo,'show',base+':'+p],{encoding:'utf8',maxBuffer:10e6});
const classic='dist/js/horno.js',territorial='dist/js/territory-heritage-worker.js';
const native=source(classic),worker=source(territorial);
const anchorN="pipe(b,key('entrada-aire','proceso','silver'),[[-8.6,9.2,-2.0],[-7.3,9.2,-2.0],[-6.0,9.2,-1.2]],.43,{segments:16});";
const replacementN=`const airInlet=[[-8.6,9.2,-2.0],[-7.3,9.2,-2.0],[-6.0,9.2,-1.2]];
 pipe(b,key('entrada-aire','proceso','silver'),airInlet,.43,{segments:16});
 // Photo-supported broad inner lining at the exposed end only. The existing model axis is unchanged.
 {const curve=new THREE.CatmullRomCurve3(airInlet.map(p=>new THREE.Vector3(...p)),false,'centripetal'),innerLip=new THREE.RingGeometry(.235,.43-.035,10);b.geom(key('entrada-aire','proceso','refractory'),innerLip,new THREE.Matrix4().compose(curve.getPoint(0),new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),curve.getTangent(0)),new THREE.Vector3(1,1,1)),.88);innerLip.dispose();}`;
const anchorW='Z2(b,Qt("entrada-aire","proceso","silver"),[[-8.6,9.2,-2],[-7.3,9.2,-2],[-6,9.2,-1.2]],.43,{segments:16});';
const replacementW='let hornoAirInlet=[[-8.6,9.2,-2],[-7.3,9.2,-2],[-6,9.2,-1.2]];Z2(b,Qt("entrada-aire","proceso","silver"),hornoAirInlet,.43,{segments:16});{let curve=new kt.CatmullRomCurve3(hornoAirInlet.map(p=>new kt.Vector3(...p)),!1,"centripetal"),innerLip=new kt.RingGeometry(.235,.43-.035,10);b.geom(Qt("entrada-aire","proceso","refractory"),innerLip,new kt.Matrix4().compose(curve.getPoint(0),new kt.Quaternion().setFromUnitVectors(new kt.Vector3(0,0,1),curve.getTangent(0)),new kt.Vector3(1,1,1)),.88),innerLip.dispose()}';
function replaced(s,a,b){assert.equal(s.split(a).length,2);return s.replace(a,b);}
const an=replaced(native,anchorN,replacementN),aw=replaced(worker,anchorW,replacementW);
assert.match(worker,/function fy\(\{record:/);
assert.match(worker,/horno:\["horno","createHorno",\(\)=>Promise\.resolve\(\)\.then\(\(\)=>\(f7\(\),d7\)\)\]/);
(await import(url('research/three-test-loader.mjs'))).registerThreeTestLoader();
registerHooks({load(u,c,next){
 if(u===url(classic).href||u===url(classic).href+'?candidate')return {source:u.endsWith('?candidate')?an:native,format:'module',shortCircuit:true};
 if(u===url(territorial).href||u===url(territorial).href+'?candidate')return {source:(u.endsWith('?candidate')?aw:worker)+'\nf7(); export {fy as cpuHornoModel,Bf as cpuWalkBarriers};\n',format:'module',shortCircuit:true};
 if(u.startsWith(url('dist/js/').href)&&!u.includes('?')) return {source:source(path.relative(repo,fileURLToPath(u))),format:'module',shortCircuit:true};
 return next(u,c);
}});
const T=await import('three');
const canvasModules=process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES;
const {createCanvas}=await import(canvasModules?pathToFileURL(path.join(canvasModules,'@napi-rs/canvas/index.js')).href:'@napi-rs/canvas');
globalThis.self=globalThis;
globalThis.document={createElement:()=>createCanvas(128,128)};
globalThis.OffscreenCanvas=class {constructor(w,h){return createCanvas(w,h);}};
const v=JSON.parse(source('dist/assets/data/horno-visit.json')),ctx=JSON.parse(source('dist/assets/data/horno-context.json'));
const context='dist/js/horno-context.js',key='Alto Horno · entrada-aire · refractory';
const {createHornoContext}=await import(url(context));
const {project,terrainSampler}=await import(url('dist/js/territory-coordinates.js'));
const {registerFrame,atlasProject}=await import(url('dist/js/territory-heritage-catalog.js'));
const {stopCamera}=await import(url('dist/js/territory-visit-frames.js'));
const C='dist/assets/territory/';
const json=name=>JSON.parse(source(C+name));
const w=json('world.json').terrain;
function array(buffer){return new Int16Array(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.length));}
const binary=(name)=>execFileSync('git',['-C',repo,'show',base+':'+C+name],{maxBuffer:18e6});
const load=g=>({...g,data:array(binary(g.heights))});
const regional=json('atlas-relief/index.json').filter(d=>d.region==='puerto').map(g=>{
 const a=array(gunzipSync(binary(g.file)));
 for(let j=0;j<a.length;j+=g.width)for(let k=j+1;k<j+g.width;k++)a[k]+=a[k-1];
 return {...g,data:a};
});
const sample=terrainSampler({base:load(w),detail:load(w.detail),regional});
const [lon,lat]=ctx.coordinate, place={lon,lat,...project(lon,lat)}, A=atlasProject(lon,lat),F=registerFrame(place,project);
const heightAt=(x,z)=>{const a=F.world(x,z);return sample(a.x,a.z);},y0=heightAt(A.x,A.z);
const projected=new T.Matrix4().set(F.a,0,F.b,F.tx,0,1,0,0,F.c,0,F.d,F.tz,0,0,0,1);
const curve=new T.CatmullRomCurve3([[-8.6,9.2,-2],[-7.3,9.2,-2],[-6,9.2,-1.2]].map(p=>new T.Vector3(...p)),false,'centripetal');
const B=curve.getPoint(0),TAN=curve.getTangent(0),rotM=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),TAN);
const point=(r,a)=>B.clone().add(new T.Vector3(Math.cos(a)*r,Math.sin(a)*r,0).applyQuaternion(rotM));
const fs=await import(url(classic+'?candidate')),ws=await import(url(territorial+'?candidate'));
const legacyModel=fs.createHorno({record:{coordinate:ctx.coordinate},contextData:ctx,visitData:v,heightAt,project:atlasProject});
const shape=legacyModel.group.matrixWorld.clone();
const toLegacy=p=>p.clone().applyMatrix4(shape);
const canon=p=>toLegacy(new T.Vector3(...p));
const framing={target:[-8.3,9.05,-1.95],wide:{eye:[-15.18,10.35,-5.8],fov:42},portrait:{eye:[-13.28,9.5,-4.7],fov:49}};
const candidateTarget=canon(framing.target);
const rawFrame={target:candidateTarget.toArray(),ground:heightAt(candidateTarget.x,candidateTarget.z),wide:{eye:canon(framing.wide.eye).toArray(),fov:framing.wide.fov},portrait:{eye:canon(framing.portrait.eye).toArray(),fov:framing.portrait.fov}};
const currentRecord=json('visit-cameras.json').horno['horno-anillo'];
const resolution=[[1440,900],[1280,800],[1024,768],[390,844],[375,664],[768,1024]];
function setup(model,useTerritory,name){
 const ctxModel=createHornoContext({contextData:ctx,visitData:v,heightAt,project:atlasProject});
 const scene=new T.Group();scene.add(model.group,ctxModel.group);
 if(useTerritory){scene.matrixAutoUpdate=false;scene.matrix.copy(projected);}
 scene.updateMatrixWorld(true);
 const list=[];
 scene.traverse(o=>{if(o.isMesh&&o.visible&&o.parent.visible&&o.material.visible)list.push(o);});
 function world(p){return p.clone().applyMatrix4(model.group.matrixWorld);}
 const currentFocus=model.visit.focuses['horno-anillo'];
 function classicInterp(aspect){
  const q=T.MathUtils.clamp((1/aspect-1/1.6)/(844/390-1/1.6),0,1);
  const a=T.MathUtils.degToRad;
  const fov=T.MathUtils.radToDeg(2*Math.atan(T.MathUtils.lerp(Math.tan(a(rawFrame.wide.fov/2)),Math.tan(a(rawFrame.portrait.fov/2)),q)));
  const e=new T.Vector3(...rawFrame.wide.eye).lerp(new T.Vector3(...rawFrame.portrait.eye),q);
  return {target:candidateTarget.clone(),eye:e,fov};
 }
 function count(pose,W,H){
  const cam=new T.PerspectiveCamera(pose.fov,W/H,.05,1000);cam.position.copy(pose.eye);cam.lookAt(pose.target);cam.updateMatrixWorld();
  const blockers=[];
  const rays=new Array(16).fill(0).map((_,i)=>point(.315,(i+.17)*Math.PI/8));
  let coronaVisible=0,clearBeforeAperture=0;
  const get=(p)=>{
   const q=world(p),distance=q.distanceTo(cam.position);
   const v=q.clone().sub(cam.position).normalize(),ray=new T.Raycaster(cam.position,v,.005,distance+.002);
   return ray.intersectObjects(list,false)[0];
  };
  for(let i=0;i<rays.length;i++){
    const first=get(rays[i]);if(first?.object.name===key)coronaVisible++;else blockers.push(first?.object.name??'none');
    if(!get(point(.198,(i+.17)*Math.PI/8)))clearBeforeAperture++;
  }
  const screen=Array.from({length:48},(_,i)=>world(point(.43,i*Math.PI/24)).project(cam))
      .map(p=>[(p.x+1)*W/2,(1-p.y)*H/2]);
  const bounds=[Math.min(...screen.map(p=>p[0])),Math.min(...screen.map(p=>p[1])),Math.max(...screen.map(p=>p[0])),Math.max(...screen.map(p=>p[1]))].map(x=>+x.toFixed(1));
  const size=[bounds[2]-bounds[0],bounds[3]-bounds[1]];
  const h=useTerritory?sample(cam.position.x,cam.position.z):heightAt(cam.position.x,cam.position.z);
  return {resolution:[W,H],blockers,coronaVisible,clearBeforeAperture,bounds,screenSize:size.map(n=>+n.toFixed(1)),cameraHeightOverSourceGround:+(cam.position.y-h).toFixed(2),fov:+cam.fov.toFixed(1)};
 }
 const test=resolution.map(([W,H])=>{
   const pose=useTerritory?stopCamera({id:'horno-anillo'},place,{heightAt:sample,project,aspect:W/H,frame:rawFrame}):classicInterp(W/H);
   return count(pose,W,H);
 });
 for(const q of test){
  assert.equal(q.coronaVisible,16,q);
  assert.equal(q.clearBeforeAperture,16,q);
  assert.ok(Math.min(...q.screenSize)>54,q);
  assert.ok(q.cameraHeightOverSourceGround>6,q);
  const [W,H]=q.resolution,b=q.bounds;
  assert.ok(b[0]>.24*W&&b[2]<.76*W&&b[1]>.22*H&&b[3]<.61*H,JSON.stringify(q));
 }
 const baseline=useTerritory?stopCamera({id:'horno-anillo'},place,{heightAt:sample,project,aspect:390/844,frame:currentRecord}):{target:currentFocus.target,eye:currentFocus.target.clone().add(new T.Vector3(...currentFocus.closeOffset)),fov:currentFocus.fov};
 const baselinePortrait=count(baseline,390,844);
 assert.equal(baselinePortrait.coronaVisible,0,baselinePortrait);
 ctxModel.dispose();
 return {name,test,baselinePortrait};
}
const workerModel=ws.cpuHornoModel({record:{coordinate:ctx.coordinate},contextData:ctx,visitData:v,heightAt,project:atlasProject});
const results=[setup(legacyModel,false,'Atlas clásico'),setup(workerModel,true,'Atlas progresivo / Simulador (marco compartido)')];
console.log(JSON.stringify({base,framing,frameForTerritory:rawFrame,terrainDatum:y0,regionGrids:regional.length,results},null,2));
