// Node 24+. Neutralise this contribution in the reference child only.
// This isolates the two hooks introduced after Git snapshot
// 2b7783e15f58bfb3a1d4a3e2c4add6082ae7ed20 without reverting later work.
import {registerHooks} from 'node:module';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const file=fileURLToPath(import.meta.url);
const baseline=process.argv[2]==='base';
if(baseline)registerHooks({load(url,options,next){
 if(url===new URL('../../dist/js/entorno-santa-maria.js',import.meta.url).href)
  return {format:'module',source:"export {asentarPilonas as entornoSantaMaria} from './entorno-sagrari.js';",shortCircuit:true};
 return next(url,options);
}});
const {T,assert,model,js,report,atlasProject,renderLocal}=await import('./cpu.mjs');
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const digest=a=>sha(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
const brief=all=>all.map(o=>{
 const g=o.geometry,attributes=Object.entries(g.attributes).map(([k,a])=>[k,digest(a.array)]);
 return {name:o.name,attributes,index:g.index?digest(g.index.array):null,triangles:(g.index||g.attributes.position).count/3};
});
const setup=()=>model('santa-maria');
function summary({m,all}){
 return {meshes:all.length,geometry:brief(all),pavement:digest(m.pavement.heights),
  coverage:m.pavement.coverage,columns:m.pavement.width,rows:m.pavement.height,
  barriers:digest(m.walkBarriers),publicDeck:m.publicDeck?digest(m.publicDeck.heights):null,
  relief:digest(m.relief.delta),claims:sha(JSON.stringify(m.claims)),contextStats:m.contextStats};
}
if(baseline){
 const source=await setup();
 const output=summary(source);
 source.dispose();
 process.stdout.write(JSON.stringify(output));
}else await verify();
async function verify(){
const child=spawnSync(process.execPath,[file,'base'],{maxBuffer:12*1024*1024,encoding:'utf8'});
if(child.status!==0)throw Error(child.stderr||String(child.error));
const before=JSON.parse(child.stdout);
const source=await setup();
const {m,all}=source,after=summary(source);
for(const key of ['meshes','pavement','coverage','columns','rows','barriers','publicDeck','relief','claims'])
 assert.deepEqual(after[key],before[key],key);
const changed=[],details=all.filter(o=>o.userData.santaMariaContext&&o.userData.entorno);
assert.equal(details.length,5);
for(let i=0;i<all.length;i++){
 const a=before.geometry[i],b=after.geometry[i];
 assert.equal(a.name,b.name);
 if(!all[i].userData.entorno){assert.deepEqual(a,b);continue;}
 assert.equal(a.index,b.index);
 const edits=b.attributes.filter(([k,v])=>v!==Object.fromEntries(a.attributes)[k]).map(([k])=>k);
 if(all[i].userData.entorno!=='tarongers')assert.deepEqual(edits,['uv']);
 changed.push({i,name:b.name,edits,was:a.triangles,now:b.triangles});
}
const sq=details.find(o=>o.userData.entorno==='tarongers'),g=sq.geometry;
const audit=sq.userData.tarongers;
assert.equal(audit.units,64);
assert(audit.after-audit.before<4000);
const {tarongers}=await js('entorno-santa-maria');
const theoretical=tarongers.reduce((m,r)=>m+2*(r.x1-r.x0+r.z1-r.z0)*r.width,0);
assert(Math.abs(audit.area-theoretical)<.00001);
function plan(p){
 let area=0,inverted=0,flat=0;
 for(let i=0;i<p.count;i+=3){
  const u=p.getX(i+1)-p.getX(i),v=p.getZ(i+1)-p.getZ(i);
  const w=p.getX(i+2)-p.getX(i),q=p.getZ(i+2)-p.getZ(i),a=q*u-v*w;
  area+=Math.abs(a)/2;
  if(a>0)inverted++;else if(a===0)flat++;
 }
 return {area,inverted,flat};
}
const oldPlan=plan(g.entornoRasante),newPlan=plan(g.attributes.position);
assert(Math.abs(oldPlan.area-newPlan.area)<.00001);
assert.equal(newPlan.inverted,0);assert.equal(newPlan.flat,0);
const origin=atlasProject(-.27910948,39.67903398),s=Math.sin(1.173),co=Math.cos(1.173);
const placeholder=new T.MeshBasicMaterial({side:T.DoubleSide});
const original=new T.Mesh(new T.BufferGeometry().setAttribute('position',g.entornoRasante),placeholder);
const surface=new T.Mesh(g,placeholder);
function yAt(mesh,x,z){
 const p=new T.Vector3(origin.x+x*co+z*s,80,origin.z-x*s+z*co);
 const hits=new T.Raycaster(p,new T.Vector3(0,-1,0)).intersectObject(mesh,false);
 assert(hits.length,'hole at '+x+', '+z);
 return hits[0].point.y;
}
let rays=0,maxError=0;
function diff(x,z,expected){
 const observed=yAt(surface,x,z)-yAt(original,x,z);rays+=2;
 maxError=Math.max(maxError,Math.abs(observed-expected));
 assert(Math.abs(observed-expected)<.00004,'bevel at '+x+', '+z+' = '+observed);
}
for(const {x0,x1,z0,z1,width} of tarongers){
 const w=width/2;
 function strip(x0,x1,z0,z1,alongX){
  const n=Math.max(1,Math.round((alongX?x1-x0:z1-z0)/.84));
  for(let i=0;i<n;i++){
   const k=(i+.5)/n,x=x0+(x1-x0)*(alongX?k:.5),z=z0+(z1-z0)*(alongX?.5:k);
   diff(x,z,.0026);
   diff(alongX?x:x0+.0055,alongX?z0+.0055:z,.0013);
   diff(alongX?x:x1-.0055,alongX?z1-.0055:z,.0013);
  }
 }
 for(const z of [z0,z1])strip(x0-w,x1+w,z-w,z+w,true);
 for(const x of [x0,x1])strip(x-w,x+w,z0+w,z1-w,false);
}

for(let z=-43.7;z<-30.6;z+=.2){
 const dist=Math.min(...tarongers.flatMap(r=>[Math.abs(z-r.z0)-r.width/2,Math.abs(z-r.z1)-r.width/2]));
 if(dist>.02)diff(-.79,z,0);
}
const materials=details.map(o=>o.material),textures=new Set();
function checkCourse(o){
 const {material:m,userData:d}=o;
 if(!d.streetCourse)return assert(!m.bumpMap);
 assert.equal(m.bumpMap,m.roughnessMap);
 assert.equal(m.bumpMap,d.courseBump);
 assert.equal(m.bumpMap.format,T.RGFormat);
 assert(Math.abs(m.bumpScale-.01104)<1e-8);
 const height=m.bumpMap.image.data;
 let lo=255,hi=0;
 for(let i=0;i<height.length;i+=2){lo=Math.min(lo,height[i]);hi=Math.max(hi,height[i]);}
 assert(hi-lo>125,'The height field must include genuine joints');
}
assert.equal(details.filter(o=>o.userData.streetCourse).length,2);
for(const o of details){
 const m=o.material;
 checkCourse(o);
 assert(m.map.isDataTexture&&m.normalMap.isDataTexture&&m.roughnessMap.isDataTexture);
 for(const t of [m.map,m.normalMap,m.roughnessMap]){
  assert(t.generateMipmaps&&t.wrapS===T.RepeatWrapping&&t.wrapT===T.RepeatWrapping);
  textures.add(t);
 }
 for(const a of Object.values(o.geometry.attributes))assert(a.array.every(Number.isFinite));
}
assert.equal(textures.size,6);
const size=[...textures].reduce((s,t)=>s+t.image.data.byteLength,0);
const blender=await renderLocal(m.group,'plaza-mayor',()=>{
 assert.deepEqual(brief(details).map(f=>f.triangles),changed.map(d=>d.now));
 assert(details.every((o,i)=>o.material===materials[i]));
});
const visit=all.find(o=>o.name.startsWith('Santa María · '));
let host=visit;while(host&&!host.userData.visit)host=host.parent;
assert(host);
const api=host.userData.visit;
api.setReadingMode('periods');
assert(materials.every(m=>!m.map&&!m.normalMap&&!m.roughnessMap&&!m.bumpMap));
api.setReadingMode('materials');
assert(materials.every(m=>m.map&&m.normalMap&&m.roughnessMap));
for(const o of details)checkCourse(o);
let releases=0;
for(const t of textures)t.addEventListener('dispose',()=>releases++);
source.dispose();
assert.equal(releases,6);
const output={before:before.contextStats,after:after.contextStats,meshes:all.length,changed,
 untouchedGeometry:all.length-changed.length,oldPlan,newPlan,tarongers:audit,
 testedRays:rays,maxBevelErrorM:maxError,pavementCells:before.coverage,pavement:before.pavement,
 barriers:before.barriers,relief:before.relief,publicDeck:before.publicDeck,
 blender,
 textureBytes:size,releases,readingModes:true};
report('prueba-01.json',output);
}
