// Check the square's registered material frame, a true inset threshold and
// the public walking surface through the original native model and Blender.
import {registerHooks} from 'node:module';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const file=fileURLToPath(import.meta.url);
const baseline=process.argv[2]==='base';
if(baseline)registerHooks({load(url,options,next){
 const out=next(url,options);
 if(url===new URL('../../dist/js/entorno-placa-major.js',import.meta.url).href)
  out.source=String(out.source).replace('if(band===2)sill(mesh,row,span);','');
 return out;
}});
const {assert,T,model,js,report,renderLocal,grids,releaseModel}=await import('./cpu.mjs');
const {heightOnPavement}=await js('territory-heritage-paving');
const {createHeritageCollision}=await js('territory-collision-heritage');
const digest=a=>createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
const instance=await model('plaza-mayor');
const {all,m,frame}=instance;
const porch=all.find(o=>o.userData.component==='soportal-17'&&o.userData.materialKind==='paving');
let host=porch;while(host&&!host.userData.visit)host=host.parent;
const visit=host.userData.visit;
const {midpoint:[x,z],normal:[nx,nz],baseM,galleryDepth:depth}=visit.qa.facades.find(a=>a.address===17).front;
const world=(u,v)=>frame.world(x+nz*u+nx*(v-depth),z-nx*u+nz*(v-depth));
const dark=my=>my.userData.contextFinish==='placa-mercado';
const floor=my=>my.userData.contextFinish==='placa-portico';
const street=all.filter(dark),porticos=all.filter(floor);
function walk(){
 const {safeToWalk}=createHeritageCollision({walkBarriers:[m.walkBarriers]});
 const passes=[],blocked=[];
 let worst=0;
 for(let a=-10;a<=10;a++)for(let b=5;b<=25;b++){
  const p=world(a*.1,b*.1);
  const height=heightOnPavement(m.pavement,p.x,p.z);
  assert(height!==null&&Number.isFinite(height));
  worst=Math.max(worst,Math.abs(height-baseM-.12));
  if(safeToWalk(p.x,p.z,.32,height))passes.push([a,b]);
  else blocked.push([a,b]);
 }
 return {passes:passes.length,blocked,worst};
}
const summary={pavement:digest(m.pavement.heights),coverage:m.pavement.coverage,
 barriers:digest(m.walkBarriers),walk:walk(),triangles:porch.geometry.attributes.position.count/3};
if(baseline){instance.dispose();process.stdout.write(JSON.stringify(summary));}
else await verify();
async function verify(){
 const child=spawnSync(process.execPath,[file,'base'],{maxBuffer:1024*1024,encoding:'utf8'});
 if(child.status!==0)throw Error(child.stderr||String(child.error));
 const before=JSON.parse(child.stdout);
 for(const key of ['pavement','coverage','barriers','walk'])assert.deepEqual(summary[key],before[key],key);
 assert.equal(before.triangles,12);
 assert.equal(summary.triangles,30);
 assert(summary.walk.passes>390);
 assert.equal(summary.walk.blocked.filter(([x])=>Math.abs(x)<6).length,0);
 assert(summary.walk.worst<.006);
 assert.equal(street.length,9);assert.equal(porticos.length,15);
 const surfaces=[...street,...porticos],maps=new Set();
 const drawing=street.find(o=>o.userData.materialKind==='paint'),square=street.find(o=>o.userData.component==='plaza-pavimento'&&o!==drawing);
 assert(square&&drawing);
 assert.equal(drawing.material.normalMap,square.material.normalMap);
 assert.equal(drawing.material.roughnessMap,square.material.roughnessMap);
 assert.notEqual(drawing.material.map,square.material.map);
 assert.equal(square.geometry.attributes.position.count/3,17856);
 const reference=square.material.map.matrix.elements;
 for(const o of surfaces){
  const g=o.geometry;
  for(const a of Object.values(g.attributes)){
   assert.equal(a.count,g.attributes.position.count);
   assert(a.array.every(Number.isFinite));
  }
  for(const k of ['map','normalMap','roughnessMap']){
   const t=o.material[k];maps.add(t);
   assert(t.generateMipmaps&&!t.flipY);
   if(dark(o))assert.deepEqual(t.matrix.elements,reference);
  }
  if(dark(o)){
   const {position:p,uv}=g.attributes;
   for(let i=0;i<p.count;i++){
    assert(Math.abs(uv.getX(i)-p.getX(i)/1.8)<.00001);
    assert(Math.abs(uv.getY(i)-p.getZ(i)/1.8)<.00001);
   }
  }
 }
 assert.equal(maps.size,7);
 const bytes=[...maps].reduce((s,t)=>s+(t.image.data?.byteLength||4*t.image.width*t.image.height),0);
 assert(bytes<4600000);
 const materials=surfaces.map(o=>o.material);
 visit.setReadingMode('periods');
 assert(materials.every(m=>!m.map&&!m.normalMap&&!m.roughnessMap));
 visit.setReadingMode('materials');
 assert(materials.every(m=>m.map&&m.normalMap&&m.roughnessMap));
 let probes=0,worst=0;
 function probe(){
  const direction=new T.Vector3(0,-1,0);
  for(const [v,rise] of [[-.08,.012],[.07,.012],[.213,.012],[.279,.011],[.2945,.0055],[.334,0],[.532,0],[1.2,0]]){
   for(let i=-10;i<=10;i++){
    const p=world(i*.099,v),ray=new T.Raycaster(new T.Vector3(p.x,baseM+1,p.z),direction,0,1.5);
    const hits=ray.intersectObject(porch,false).filter(h=>h.point.y>baseM);
    assert.equal(hits.length,1);
    worst=Math.max(worst,Math.abs(hits[0].point.y-baseM-.12-rise));probes++;
   }
  }
  assert(worst<.00002);
 }
 probe();
 const blender=await renderLocal(m.group,'plaza-mayor',()=>{
  assert(porch.visible);assert.equal(porch.geometry.attributes.position.count,90);
  probe();
 });
 let released=0;for(const t of maps)t.addEventListener('dispose',()=>released++);
 instance.dispose();
 assert.equal(released,maps.size);
 const {heritageWorker}=await js('territory-heritage-loader');
 let packet;
 globalThis.self=globalThis;globalThis.postMessage=data=>{packet=data;};
 await js('territory-heritage-worker-source');
 await self.onmessage({data:{grids}});await self.onmessage({data:{id:'plaza-mayor'}});
 assert(packet&&!packet.error,packet?.error);
 globalThis.Worker=class{
  postMessage(r){if(r.id===packet.id)queueMicrotask(()=>this.onmessage({data:packet}));}
  terminate(){}
 };
 const loader=heritageWorker(grids);
 const result=await loader.load(packet.id);loader.dispose();
 const loaded=result.group.getObjectByName(porch.name);
 assert.equal(loaded.geometry.attributes.position.count,90);
 assert.equal(loaded.material.normalMap.image.width,256);
 assert.equal(result.pavement.coverage,before.coverage);
 assert.equal(digest(result.pavement.heights),before.pavement);
 for(const o of street){
  const copy=result.group.getObjectByName(o.name);
  assert(copy.material.normalMap&&copy.material.roughnessMap);
  for(const k of ['map','normalMap','roughnessMap']){
   copy.material[k].updateMatrix();
   assert.deepEqual(copy.material[k].matrix.elements,reference);
  }
 }
 releaseModel(result.group);
 report('prueba-placa.json',{triangles:summary.triangles,original:before.triangles,probes,worst,
  textures:maps.size,released,bytes,surfaces:surfaces.length,pavement:summary.pavement,collisions:summary.barriers,
  walk:{...summary.walk,blocked:summary.walk.blocked.length},blender,workerObjects:packet.objects.length});
}
