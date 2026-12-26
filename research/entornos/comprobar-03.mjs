// CPU-only, direct native construction, attachment-sensitive mesh ordering,
// grates and passage at public approaches, Classic rebinding and worker.
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {sinEntorno03} from './base-03.mjs';

const original=process.argv[2]==='base',file=fileURLToPath(import.meta.url);
if(original)sinEntorno03();
const {T,assert,catalog,atlasProject,model,js,report,renderLocal,grids,releaseModel}=await import('./cpu.mjs');
const {documentData}=await js('territory-heritage-catalog');
const {heightOnPavement}=await js('territory-heritage-paving');
const {createHeritageCollision}=await js('territory-collision-heritage');
const {fachadas03,rincones03}=await js('entorno-juderia-huellas');
const allowed=[447,448,451,452,483,491,494,495,496];
const digest=a=>createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
function hash(mesh){
 const g=mesh.geometry,p=g.attributes.position;
 const h=createHash('sha256');
 for(const k of Object.keys(g.attributes).sort()){
  const a=g.attributes[k];
  assert.equal(p.count,a.count);
  assert(a.array.every(Number.isFinite));
  h.update(digest(a.array));
 }
 if(g.index)h.update(digest(g.index.array));
 return {name:mesh.name,n:(g.index??p).count/3,h:h.digest('hex')};
}
function walk(m,frame){
 const {safeToWalk}=createHeritageCollision({walkBarriers:[m.walkBarriers]});
 const results={};
 for(const [id,path]of [
  ['portalet',[[2.1,90.34],[.39,90.89],[-1.85,90.82],[-6.14,91.08],[-10.07,90.96],[-13.9,89.94],[-18.56,88.6],[-22.28,85.3],[-23.08,84.63],[-27.78,78.76],[-30.6,75.2]]],
  ['segovia',[[-23.08,84.63],[-24.19,87.52],[-26.25,94.51]]],
  ['antigons',[[.23,120.17],[-1.84,124.17],[-2.18,125.05],[-9.02,138.87],[-13.35,138.18],[-18.37,145.55],[-23.77,153.4]]]
 ]){
  let total=0,worst=0,faults=[];
  for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[u,v]=path[i],dx=u-a,dz=v-b,len=Math.hypot(dx,dz),n=Math.ceil(len/.1);
   for(const s of [-.42,0,.42]){
    let previous;
    for(let j=0;j<=n;j++){
     const x=a+dx*j/n+s*dz/len,z=b+dz*j/n-s*dx/len,p=frame.world(x,z);
     const y=heightOnPavement(m.pavement,p.x,p.z);total++;
     assert(Number.isFinite(y),JSON.stringify({id,x,z}));
     if(!safeToWalk(p.x,p.z,.32,y))faults.push([x,z,s].map(v=>+v.toFixed(2)));
     if(previous!==undefined)worst=Math.max(worst,Math.abs(y-previous));
     previous=y;
    }
   }
  }
  assert(faults.every(([, ,side])=>side!==0));
  assert(worst<.111);
  results[id]={total,worst,faults};
 }
 return results;
}
function cells(m){
 const {width,left,top,metres,heights}=m.pavement,inv=m.group.matrixWorld.clone().invert();
 const cells={};
 for(let i=0;i<heights.length;i++){
  if(heights[i]===-32768)continue;
  const x=left+(i%width+.5)*metres,z=top+(Math.floor(i/width)+.5)*metres;
  const v=new T.Vector3(x,0,z).applyMatrix4(inv);
  if(v.x<2&&v.x>-34&&v.z>72&&v.z<154)cells[i]=[v.x,v.z,heights[i]];
 }
 return cells;
}
const a=fachadas03['3557802'],s=fachadas03['3558230'],r=fachadas03['3557907'],t=fachadas03['3557908'];
function privateCourts([x,z]){
 const shapes=[
  [a[0],a[1],a[2],a[3],a[5],[-10.04,146.58],[-15.7,152]],
  [s[1],s[3],s[4],[-33.30,86.61]],
  [t[0],t[1],r[1],[-7.848,95.911],[-13.754,94.86]]
 ];
 return shapes.some(poly=>poly.every(([u,v],i)=>{
  const [a,b]=poly[(i+1)%poly.length];
  return (a-u)*(z-v)-(b-v)*(x-u)>-.00005;
 }));
}
function shifts(old,fresh){
 const lost=Object.keys(old).filter(k=>!(k in fresh)),added=Object.keys(fresh).filter(k=>!(k in old));
 assert(lost.every(k=>privateCourts(old[k])));
 assert(added.every(k=>!privateCourts(fresh[k])));
 const delta=Object.keys(fresh).filter(k=>k in old).map(k=>Math.abs(fresh[k][2]-old[k][2]));
 assert(Math.max(...delta)<=9);
 return {lostPrivate:lost.length,gainedPublic:added.length,maximumChangeCm:Math.max(...delta)};
}
function scan(source){
 const {m,all,frame}=source;
 const areas=all.slice(483).filter(o=>o.userData.materialKind==='paving');
 const inv=m.group.matrixWorld.clone().invert();
 function y(x,z,h){
  const spot=frame.world(x,z);
  const hits=new T.Raycaster(new T.Vector3(spot.x,h+.4,spot.z),new T.Vector3(0,-1,0),0,1.8)
   .intersectObjects(areas,false);
  assert(hits.length,JSON.stringify({x,z,h}));
  return hits[0].point.y;
 }
 const drain=[];
 for(const i of [421,439]){
  const p=all[i].geometry.attributes.position;
  const transform=inv.clone().multiply(all[i].matrixWorld),unique=new Map();
  for(let j=0;j<p.count;j++){
   const v=new T.Vector3().fromBufferAttribute(p,j).applyMatrix4(transform);
   unique.set([v.x,v.z].join(' '),v);
  }
  const relative=[...unique.values()].map(v=>v.y-y(v.x,v.z,v.y));
  drain.push({i,samples:unique.size,min:Math.min(...relative),max:Math.max(...relative)});
 }
 let infill=0;
 if(!original)for(const [,p,ix]of rincones03){
  for(let n=0;n<ix.length;n+=3){
   const [a,b,c]=ix.slice(n,n+3).map(i=>p[i]);
   const area=Math.abs((a[0]-b[0])*(c[1]-b[1])-(c[0]-b[0])*(a[1]-b[1]))/2e10;
   if(area<.003)continue;
   const [x,z]=[0,1].map(k=>(a[k]+b[k]+c[k])/3e5);
   const v=frame.world(x,z);
   const hits=new T.Raycaster(new T.Vector3(v.x,86,v.z),new T.Vector3(0,-1,0)).intersectObjects(areas,false);
   assert.equal(hits.length,1,JSON.stringify([x,z,area]));infill++;
  }
 }
 return {drain,infill};
}
function snapshot(s){
 const {m,all,frame}=s;
 return {rows:all.map(hash),cells:cells(m),mask:digest(m.pavement.heights),
  coverage:m.pavement.coverage,barriers:digest(m.walkBarriers),walk:walk(m,frame),...scan(s)};
}
async function classic(rows){
 const {createCivicHeritage}=await js('heritage-civic');
 const {createHeightSampler,buildTerrainGeometry}=await js('terrain');
 const {createUrbanSurface}=await js('urban-surface');
 const elevation=await documentData('elevation'),raw=createHeightSampler(elevation);
 const c=createCivicHeritage({waitForGround:true,project:atlasProject,data:catalog.area,
  include:key=>key==='juderia',landmarks:catalog.records,heightAt:raw,
  juderiaVisit:await documentData('juderia-visit'),juderiaContext:await documentData('juderia-context'),
  berenguerContext:await documentData('berenguer-context')});
 const {context,visit}=c.sites.juderia.userData;
 const graded=createUrbanSurface({data:{},heightAt:raw,patches:c.patches}).groundHeight;
 const ground=buildTerrainGeometry(elevation,graded,c.patches,{queryOnly:true}).meshHeightAt;
 const checks=[];
 for(const lift of [0,.03,0]){
  visit.bindGround((x,z)=>ground(x,z)+lift);
  const local=[];context.group.traverse(o=>{if(o.isMesh)local.push(o);});
  const totals=allowed.map(i=>{
   const o=local.find(v=>v.name===rows[i].name);
   assert(o,rows[i].name);return hash(o);
  });
  const paving=local.filter(o=>o.userData.streetCourse);
  for(const mode of ['periods','materials']){
   visit.setReadingMode(mode);
   for(const o of paving){
    const material=o.material;
    assert.equal(!!material.map,mode==='materials');
    assert.equal(!!material.bumpMap,mode==='materials');
   }
  }
  checks.push(totals);
 }
 assert.deepEqual(checks[0],checks[2]);
 assert.notDeepEqual(checks[0],checks[1]);
 context.dispose();
 return checks[0].map(x=>[x.name,x.n]);
}
async function worker(after){
 const {heritageWorker}=await js('territory-heritage-loader');
 let packet;
 globalThis.self=globalThis;globalThis.postMessage=data=>{packet=data;};
 await js('territory-heritage-worker-source');
 await self.onmessage({data:{grids}});await self.onmessage({data:{id:'juderia'}});
 assert(packet&&!packet.error,packet?.error);
 globalThis.Worker=class{
  postMessage(r){if(r.id===packet.id)queueMicrotask(()=>this.onmessage({data:packet}));}
  terminate(){}
 };
 const loader=heritageWorker(grids);
 const result=await loader.load(packet.id);loader.dispose();
 assert.equal(digest(result.pavement.heights),after.mask);
 assert.equal(digest(result.walkBarriers),after.barriers);
 for(const i of allowed){
  const copy=result.group.getObjectByName(after.rows[i].name);
  assert(copy,after.rows[i].name);
  assert.equal(copy.geometry.attributes.position.count/3,after.rows[i].n);
  if(i>=483)assert(copy.material.map&&copy.material.bumpMap);
 }
 const objects=packet.objects.length;
 releaseModel(result.group);
 return objects;
}
async function verify(){
 const child=spawnSync(process.execPath,[file,'base'],{maxBuffer:24*1024*1024,encoding:'utf8'});
 if(child.status!==0)throw Error(child.stderr||String(child.error));
 const before=JSON.parse(child.stdout),source=await model('juderia'),after=snapshot(source);
 const {m,all}=source;
 assert.equal(before.rows.length,502);
 assert.equal(before.rows.length,after.rows.length);
 for(let i=0;i<all.length;i++){
  const a=before.rows[i],b=after.rows[i];
  assert.equal(a.name,b.name);
  if(!allowed.includes(i))assert.deepEqual(a,b);
  else assert.notEqual(a.h,b.h);
 }
 const changed=allowed.map(i=>[i,before.rows[i].n,after.rows[i].n]);
 const delta=changed.reduce((t,[,a,b])=>t+b-a,0);
 assert(delta>0&&delta<10800);
 const cells=shifts(before.cells,after.cells);
 assert.equal(before.coverage+cells.gainedPublic-cells.lostPrivate,after.coverage);
 assert(cells.gainedPublic>65);
 for(const key of Object.keys(after.walk))
  assert.deepEqual(after.walk[key].faults,before.walk[key].faults);
 assert(after.drain[0].min>.0005);
 assert(after.drain[1].min>.003);
 assert(after.drain[1].max<.020);
 assert(after.infill>28);
 const blender=await renderLocal(m.group,'juderia',()=>{
  for(const i of allowed){
   assert(all[i].visible,all[i].name);
   assert.deepEqual(hash(all[i]),after.rows[i]);
  }
  assert.deepEqual(scan(source).drain,after.drain);
 });
 source.dispose();
 const legacy=await classic(after.rows),workerObjects=await worker(after);
 report('prueba-03.json',{native:all.length,changed,trianglesAdded:delta,bytesAdded:delta*132,
  untouched:all.length-allowed.length,coverage:after.coverage,before:before.coverage,...cells,
  walk:after.walk,oldDrains:before.drain,newDrains:after.drain,infill:after.infill,
  blender,classic:legacy,workerObjects});
}
if(original){
 const s=await model('juderia');
 process.stdout.write(JSON.stringify(snapshot(s)));s.dispose();
}else await verify();
