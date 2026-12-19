import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {registerHooks} from 'node:module';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const baseDir=path.resolve(process.argv[2]||'.'),root=pathToFileURL(baseDir+'/'),join=(p)=>new URL(p,root);
const baseRev=process.argv[3]||'2f03622f4d71889bab1c60c29829faa30098a097';
const git=(p)=>execFileSync('git',['-C',baseDir,'show',baseRev+':'+p],{encoding:'utf8',maxBuffer:10e6});
const onDisk=(p)=>fs.readFileSync(join(p),'utf8');
const env=process.env.HORNO_NORTH_SKIN_OVERLAY&&JSON.parse(process.env.HORNO_NORTH_SKIN_OVERLAY);
const native='dist/js/horno-context.js',worker='dist/js/territory-heritage-worker.js',helper='dist/js/horno-reception-north-skin.js';
function replace(s,old,n){assert.equal(s.split(old).length,2);return s.replace(old,n);}
const afterNative=env?env.nativeheader+replace(git(native),env.nativeold,env.nativenew):onDisk(native);
const afterWorker=env?env.nativeheader+replace(git(worker),env.workold,env.worknew):onDisk(worker);
assert.ok(afterNative.includes('emitHornoReceptionNorthSkin(')&&afterWorker.includes('emitHornoReceptionNorthSkin('));
const beforeNative=git(native),beforeWorker=git(worker);
const testLoader=await import(join('research/three-test-loader.mjs'));
testLoader.registerThreeTestLoader();
registerHooks({
 resolve(specifier,ctx,next){if(env&&specifier.endsWith('/horno-reception-north-skin.js'))return {url:join(helper).href,shortCircuit:true};return next(specifier,ctx);},
 load(url,ctx,next){
  if(url===join(worker).href+'?before')return{source:beforeWorker,format:'module',shortCircuit:true};
  if(url===join(worker).href+'?after')return{source:afterWorker,format:'module',shortCircuit:true};
  if(url===join(native).href+'?before')return{source:beforeNative,format:'module',shortCircuit:true};
  if(url===join(native).href+'?after')return{source:afterNative,format:'module',shortCircuit:true};
  if(env&&url===join(helper).href)return{source:env.helper,format:'module',shortCircuit:true};
  return next(url,ctx);
 }
});
const {createCanvas,loadImage}=await import(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/@napi-rs/canvas/index.js');
globalThis.self=globalThis;
globalThis.createImageBitmap=async (img)=>img instanceof Blob ? loadImage(Buffer.from(await img.arrayBuffer())) : img;
globalThis.OffscreenCanvas=class {constructor(w,h){return createCanvas(w,h);} };
globalThis.document={createElement:()=>createCanvas(128,128)};
globalThis.fetch=async (input)=>{
 const u=new URL(String(input));
 assert.equal(u.protocol,'file:');
 const p=fileURLToPath(u);
 if(!fs.existsSync(p))return new Response('',{status:404});
 return new Response(fs.readFileSync(p),{headers:{'Content-Type':p.endsWith('.json')?'application/json':'application/octet-stream'}});
};
const THREE=await import('three');
const data=JSON.parse(onDisk('dist/assets/data/horno-context.json'));
const visit=JSON.parse(onDisk('dist/assets/data/horno-visit.json'));
const statekeys=['plan','patches','collisionPolygons','excludedBuildingIds','excludedRoadIds'];
const workkeys=['pavement','publicDeck','walkBarriers','relief','claims'];
const kinds=['pavilion-panel','panel-seam','panel-bolts'];
const names=kinds.map(k=>'Horno · entorno · '+k+' · horno-entorno');
const attrs=b=>Object.fromEntries(['position','normal','color','uv'].map(k=>[k,Float32Array.from(b[k]?.array||[])]));
const clone=(o)=>JSON.parse(JSON.stringify(o,(_key,v)=>v instanceof Set?[...v]:v));
async function getNative(stage){
 const {createHornoContext}=await import(join(native+'?'+stage));
 const model=createHornoContext({contextData:data,visitData:visit,heightAt:()=>3});
 const groups={},rendered={};model.group.traverse(o=>{if(o.isMesh){(groups[o.name]||=[]).push(attrs(o.geometry.attributes));(rendered[o.name]||=[]).push(o.material.color.getHex());}});
 const state=Object.fromEntries(statekeys.map(k=>[k,clone(model[k])]));
 model.dispose();return {groups,rendered,state};
}
async function getWorker(stage){
 await import(join(worker+'?'+stage));
 await self.onmessage({data:{grids:{base:{width:2,height:2,unit:1,bounds:[-20000,-20000,20000,20000],data:new Int16Array([3,3,3,3])}}}});
 let result;self.postMessage=(r)=>result=r;
 await self.onmessage({data:{id:'horno'}});
 assert.ok(result&&!result.error,result?.error||'No worker serialization');
 const groups={};for(const o of result.objects)(groups[o.name]||=[]).push(attrs(result.geometries[o.geometry].attributes));
 const state=Object.fromEntries(workkeys.map(k=>[k,result[k]]));return {groups,state,count:result.objects.length,rendered:result.materials};
}
const n0=await getNative('before'),n1=await getNative('after');
const w0=await getWorker('before'),w1=await getWorker('after');
const vertsPer=[6,36,60];const oldParts=[40,40,80],newParts=[20,20,80];
function equal(a,b,m){assert.deepEqual(a,b,m);}
function audit(A,B){
 equal(A.state,B.state,'Changed plan, routes or collision/terrain data');
 equal(Object.keys(A.groups),Object.keys(B.groups),'Changed mesh inventory');
 if(A.rendered)equal(A.rendered,B.rendered,'Changed mesh materials');
 let unchanged=0;const changed=[];
 for(const[k,values]of Object.entries(A.groups)){
  const i=names.indexOf(k);
  if(i<0){equal(values,B.groups[k],k);unchanged++;continue;}
  equal(values.length,1,k);
  equal(B.groups[k].length,1,k);
  const a=values[0],b=B.groups[k][0],pv=vertsPer[i],cut0=pv*oldParts[i],cut1=pv*newParts[i];
  for(const name of Object.keys(a)){
   const f=name==='uv'?2:3;
   equal(a[name].slice(cut0*f),b[name].slice(cut1*f),'Changed non-north material mesh suffix: '+k+' '+name);
  }
  changed.push({kind:kinds[i],beforeTriangles:cut0/3,afterTriangles:cut1/3});
 }
 return {unchangedGroups:unchanged,changed};
}
const n=audit(n0,n1),w=audit(w0,w1);
for(const name of names)equal(n1.groups[name],w1.groups[name],'Classic/territorial parity: '+name);
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const corners=data.pavilion.mainCoordinates.map(c=>project(...c)),[a,b,c,d]=corners,dx=b.x-a.x,dz=b.z-a.z,edge=Math.hypot(dx,dz);
const md=(a,b)=>({x:(a.x+b.x)/2,z:(a.z+b.z)/2});
const nmid=md(a,b),smid=md(c,d),rx=smid.x-nmid.x,rz=smid.z-nmid.z,len=Math.hypot(rx,rz);
const t=p=>Math.max(0,Math.min(1,((p.x-nmid.x)*rx+(p.z-nmid.z)*rz)/(len*len)));
const floor=p=>3+4.4+(2.2-4.4)*t(p),roof=p=>3+8.6+(4.7-8.6)*t(p)+2.1-t(p);
const norm={x:dz/edge,z:-dx/edge};
const pv=n1.groups[names[1]][0].position.slice(0,20*36*3);
function uv(x,y,z){const u=((x-a.x)*dx+(z-a.z)*dz)/(edge*edge),low=floor(a)+(floor(b)-floor(a))*u,high=roof(a)+(roof(b)-roof(a))*u;return [u,(y-low)/(high-low)];}
const signs=[];
const oldPositions=n0.groups[names[1]][0].position.slice(0,40*36*3);
const avg=a=>a.reduce((s,d)=>s+d[1],0)/a.length;
for(let i=0;i<40;i++){
 const p=[];for(let j=0;j<36;j++)p.push(uv(...oldPositions.slice((36*i+j)*3,(36*i+j+1)*3)));
 const bounds=p.map(x=>x[0]),m=(Math.min(...bounds)+Math.max(...bounds))/2;
 equal(Math.sign(avg(p.filter(x=>x[0]>m))-avg(p.filter(x=>x[0]<m))),1,'Unexpected baseline seam direction');
}
for(let i=0;i<20;i++){
 const c=Math.floor(i/5),r=i%5,p=[];let minU=1e6,maxU=-1e6;
 for(let j=0;j<36;j++){const v=uv(...pv.slice((36*i+j)*3,(36*i+j+1)*3));p.push(v);minU=Math.min(minU,v[0]);maxU=Math.max(maxU,v[0]);}
 assert.ok(minU>c/4&&maxU<(c+1)/4,'Seam leaves its bay');
 const lp=p.filter(d=>d[0]<(minU+maxU)/2),rp=p.filter(d=>d[0]>=(minU+maxU)/2);
 const l=avg(lp),rgt=avg(rp),dir=Math.sign(rgt-l);
 equal(dir,c<2?1:-1,'Wrong serialized slope');
 assert.ok(Math.min(l,rgt)>r/5&&Math.max(l,rgt)<(r+1)/5,'Seam leaves its row');
 signs.push(dir);
}
const mk=(array)=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(array,3));return new THREE.Mesh(g,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));};
const facePositions=n1.groups[names[0]][0].position.slice(0,20*6*3);
let maxPlaneOffset=0;
for(let i=0;i<facePositions.length;i+=3)maxPlaneOffset=Math.max(maxPlaneOffset,Math.abs((facePositions[i]-a.x)*norm.x+(facePositions[i+2]-a.z)*norm.z));
assert.ok(maxPlaneOffset<.0005,'Finish displaced from original face plane');
const changedPanel=mk(facePositions),changedSeam=mk(pv);
const ra=new THREE.Raycaster();
function shoot(u,v,mesh){
 const x=a.x+dx*u,z=a.z+dz*u,lo=floor(a)+(floor(b)-floor(a))*u,hi=roof(a)+(roof(b)-roof(a))*u;
 ra.set(new THREE.Vector3(x+norm.x*.1,lo+(hi-lo)*v,z+norm.z*.1),new THREE.Vector3(-norm.x,0,-norm.z));
 ra.far=.22;return ra.intersectObject(mesh).length>0;
}
let panelRays=0,gapRays=0,seamRays=0,varyingRays=0;
for(let c=0;c<4;c++)for(let r=0;r<5;r++){
 const u=(c+.5)/4,v=(r+.5)/5;
 assert.ok(shoot(u,v,changedPanel),'Missing panel'); panelRays++;
 if(c<3){assert.equal(shoot((c+1)/4,v,changedPanel),false,'Closed cladding seam');gapRays++;}
 if(r<4){assert.equal(shoot(u,(r+1)/5,changedPanel),false,'Closed cladding seam');gapRays++;}
 for(const f of [.2,.5,.8]){
  const uu=c/4+.0024+(.25-.0048)*f, vv=r/5+.0024+(.2-.0048)*(c<2?.25+.5*f:.75-.5*f);
  assert.ok(shoot(uu,vv,changedSeam),'Diagonal not in measured direction'); seamRays++;
  if(f!==.5){assert.equal(shoot(uu,r/5+.0024+(.2-.0048)*(c<2?.75-.5*f:.25+.5*f),changedSeam),false,'Opposite diagonal remains');varyingRays++;}
 }
}
console.log(JSON.stringify({baseRev,native:n,worker:w,exactBuffersAcross:3,
 baselinePositiveDirections:40,signsByBay:[1,1,-1,-1],facePlaneFloat32MaxM:+maxPlaneOffset.toFixed(5),seamsInFace:signs.length,panelRays,gapRays,seamRays,oppositeMisses:varyingRays,
 routesAndCollisionsEqual:true,workerObjectCount:w1.count,
 boundingCameraWorld:{target:[nmid.x,(floor(a)+floor(b)+roof(a)+roof(b))/4,nmid.z],outward:[norm.x,0,norm.z]}},null,2));
