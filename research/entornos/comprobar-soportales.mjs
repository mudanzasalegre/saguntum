// Check the supports, doorways and surfacing in the two native constructors.
import {registerHooks} from 'node:module';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const file=fileURLToPath(import.meta.url);
const baseline=process.argv[2]==='base';
if(baseline)registerHooks({load(url,options,next){
 const out=next(url,options);
 if(url===new URL('../../dist/js/entorno-soportales.js',import.meta.url).href)
  out.source=String(out.source).replace('function asentarPorticos(bindings,initial){',
   'function asentarPorticos(bindings,initial){return ()=>{};').replace('function unirAlmudin(gallery,west){',
   'function unirAlmudin(gallery,west){return;');
 if(url===new URL('../../dist/js/plaza-mayor.js',import.meta.url).href)
  out.source=String(out.source).replace('floor-.006,-depth/2,.014,.014','floor+.009,-depth/2,.014,.014')
   .replace('floor-([16,17].includes(spec.number) ? .008 : .006),-depth/2,.014,.014','floor+.009,-depth/2,.014,.014');
 return out;
}});
const {assert,T,model,js,report,renderLocal,height,atlasProject,doc,catalog}=await import('./cpu.mjs');
const {createPavingTessellator}=await js('conforming-paving');
const {reliefDelta}=await js('territory-heritage-relief');
const sha=a=>createHash('sha256').update(a).digest('hex');
const digest=a=>sha(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
function data(o){
 const g=o.geometry,attributes=Object.entries(g.attributes).map(([k,a])=>[k,digest(a.array)]);
 return {name:o.name,attributes,index:g.index?digest(g.index.array):null,triangles:(g.index||g.attributes.position).count/3};
}
const portico=(o,k)=>o.userData.plazaMayorFabric&&o.userData.component?.startsWith('soportal-')&&o.userData.materialKind===k;
const apron=o=>o.userData.plazaMayorContext&&o.userData.component==='plaza-almudin-atrio';
function area(p){
 let sum=0;
 for(let i=0;i<p.count;i+=3){
  const u=p.getX(i),v=p.getZ(i);
  sum+=.5*Math.abs((p.getX(i+1)-u)*(p.getZ(i+2)-v)-(p.getX(i+2)-u)*(p.getZ(i+1)-v));
 }
 return sum;
}
function verifyPlatforms(all,ground){
 const tess=createPavingTessellator(ground);
 const floors=all.filter(o=>portico(o,'paving')),corners=new Map();
 assert.equal(floors.length,15);
 const levels=[];
 for(const o of floors){
  const id=o.userData.component.slice('soportal-'.length),actual=o.geometry.attributes.position;
  const p=o.geometry.entornoRasante||actual,y=o.matrixWorld.elements[13];
  const index=new Map(),lows=new Set(),highs=new Set();
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),h=p.getY(i);
   index.set(x+','+z,{x,z});
   if(h>0)highs.add(h);
  }
  for(let i=0;i<actual.count;i++)if(actual.getY(i)<0)lows.add(actual.getY(i));
  assert.equal(p.count,36);
  assert.equal(highs.size,1);assert.equal(lows.size,1);
  assert(Math.abs([...highs][0]-.12)<1e-6);
  assert.equal(index.size,4);corners.set(id,index);
  const pts=Array.from(index.values()),bottom=y+[...lows][0];
  const x=pts.reduce((s,p)=>s+p.x,0)*.25,z=pts.reduce((s,p)=>s+p.z,0)*.25;
  const angle=v=>Math.atan2(v.z-z,v.x-x);
  pts.sort((a,b)=>angle(a)-angle(b));
  let cover=Infinity,samples=0;
  for(let i=0;i<4;i++)tess.edge(pts[i],pts[(i+1)%4],(a,b)=>{
   cover=Math.min(cover,a[1]-bottom,b[1]-bottom);samples+=2;
  });
  if(!baseline)assert(cover>.14496,'platform '+id+' · '+cover);
  levels.push({id,top:y+.12,bottom,cover,samples});
 }
 const joints=[];
 for(const [a,b] of [['11','12'],['3','4'],['15','16']]){
  const common=[...corners.get(a).keys()].filter(k=>corners.get(b).has(k));
  if(!baseline)assert.equal(common.length,2);
  joints.push({a,b,endpoints:common.length});
 }
 return {levels,joints};
}
function snapshot({m,all,frame}){
 const ground=(x,z)=>{const p=frame.world(x,z);return height(p.x,p.z)+reliefDelta(m.relief,p.x,p.z);};
 const platforms=verifyPlatforms(all,ground);
 const selected=all.flatMap((o,i)=>portico(o,'stone')?[[i,Array.from(o.geometry.attributes.position.array)]]:[]);
 const h=m.pavement.heights;
 return {platforms,geometry:all.map(data),coverage:m.pavement.coverage,
  heights:Buffer.from(h.buffer,h.byteOffset,h.byteLength).toString('base64'),stones:Object.fromEntries(selected),
  barriers:Array.from(m.walkBarriers),publicDeck:m.publicDeck?digest(m.publicDeck.heights):null,
  relief:digest(m.relief.delta),claims:sha(JSON.stringify(m.claims)),apron:area(all.find(apron).geometry.attributes.position)};
}
if(baseline){
 const ref=await model('plaza-mayor'),out=snapshot(ref);
 ref.dispose();process.stdout.write(JSON.stringify(out));
}else await verify();
async function verify(){
 const child=spawnSync(process.execPath,[file,'base'],{maxBuffer:24*1024*1024,encoding:'utf8'});
 if(child.status!==0)throw Error(child.stderr||String(child.error));
 const before=JSON.parse(child.stdout),source=await model('plaza-mayor');
 const {m,all}=source,after=snapshot(source);
 for(const key of ['publicDeck','relief','claims'])assert.deepEqual(after[key],before[key],key);
 // Lower footings change which of the two triangles reaches a wall
 // cross-section first. Both outer endpoints must still be identical,
 // with the shared internal cut on the same straight 3D edge.
 const original=before.barriers,updated=after.barriers;
 assert.equal(original.length,updated.length);
 let changedPairs=0,error=0;
 for(let i=0;i<original.length;i+=6){
  if(original.slice(i,i+6).every((v,k)=>v===updated[i+k]))continue;
  assert.deepEqual(original.slice(i,i+3),updated.slice(i,i+3));
  assert.deepEqual(original.slice(i+9,i+12),updated.slice(i+9,i+12));
  for(const barrier of [original,updated]){
   assert.deepEqual(barrier.slice(i+3,i+6),barrier.slice(i+6,i+9));
   const point=k=>new T.Vector3().fromArray(barrier,i+k);
   const line=new T.Line3(point(0),point(9)),center=point(3);
   error=Math.max(error,center.distanceTo(line.closestPointToPoint(center,true,new T.Vector3())));
  }
  i+=6;changedPairs++;
 }
 assert(changedPairs<=6&&error<.0004);
 assert.equal(after.geometry.length,before.geometry.length);
 const old=Buffer.from(before.heights,'base64'),now=Buffer.from(after.heights,'base64'),extra=[];
 assert.equal(old.length,now.length);
 for(let i=0;i<old.length;i+=2){
  if(old.readInt16LE(i)===now.readInt16LE(i))continue;
  assert.equal(old.readInt16LE(i),-32768);
  extra.push(i/2);
 }
 assert.equal(extra.length,after.coverage-before.coverage);
 assert(extra.length>=1&&extra.length<=5);
 let joints=0;
 const changed=[];
 for(let i=0;i<all.length;i++){
  const a=before.geometry[i],b=after.geometry[i],o=all[i];
  assert.equal(a.name,b.name);
  if(!apron(o))assert.equal(a.triangles,b.triangles);
  if(!apron(o)&&!portico(o,'stone')&&!portico(o,'paving'))assert.deepEqual(a,b);
  if(JSON.stringify(a.attributes)!==JSON.stringify(b.attributes))changed.push(i);
  if(portico(o,'stone')){
   const old=before.stones[i],p=after.stones[i];
   assert.equal(old.length,p.length);
   for(let j=0;j<p.length;j++){
    if(old[j]===p[j])continue;
    assert.equal(j%3,1);
    assert(Math.abs(old[j]-.129)<.00701);
    const cover=o.userData.component==='soportal-16'||o.userData.component==='soportal-17';
    const shift=old[j]-p[j];
    assert(Math.abs(shift-.015)<1e-6||cover&&Math.abs(shift-.017)<1e-6);
    joints++;
   }
  }
 }
 assert(joints>3000&&joints%36===0);
 const extraArea=after.apron-before.apron;
 assert(extraArea>.02&&extraArea<.035);
 const {levels}=after.platforms;
 for(let i=0;i<levels.length;i++){
  const a=before.platforms.levels[i],b=levels[i];
  assert.equal(a.id,b.id);assert.equal(a.top,b.top);
  assert(a.bottom>=b.bottom);
 }
 const blender=await renderLocal(m.group,'plaza-mayor',()=>{
  for(const i of changed){
   assert.deepEqual(data(all[i]),after.geometry[i]);
   assert(all[i].visible);
  }
 });
 source.dispose();
 const {createCivicHeritage}=await js('heritage-civic');
 const {createHeightSampler,buildTerrainGeometry}=await js('terrain');
 const {createUrbanSurface}=await js('urban-surface');
 const {documentData}=await js('territory-heritage-catalog');
 const elevation=await documentData('elevation'),raw=createHeightSampler(elevation);
 const plazaContext=doc('data/plaza-mayor-context.json');
 const classic=createCivicHeritage({waitForGround:true,project:atlasProject,data:catalog.area,
  include:key=>key==='plaza-mayor',landmarks:catalog.records,heightAt:raw,
  plazaVisit:doc('data/plaza-mayor-visit.json'),plazaContext,
  santaMariaContext:doc('data/santa-maria-context.json'),berenguerContext:doc('data/berenguer-context.json')});
 const site=classic.sites['plaza-mayor'];
 const graded=createUrbanSurface({data:{},heightAt:raw,patches:classic.patches}).groundHeight;
 const ground=buildTerrainGeometry(elevation,graded,classic.patches,{queryOnly:true}).meshHeightAt;
 const checks=[];
 for(const lift of [0,-.32,0]){
  const h=(x,z)=>ground(x,z)+lift;
  site.userData.visit.bindGround(h);site.updateMatrixWorld(true);
  const local=[];site.traverse(o=>{if(o.isMesh)local.push(o);});
  checks.push(verifyPlatforms(local,h));
 }
 assert.deepEqual(checks[0],checks[2]);
 assert.notDeepEqual(checks[0],checks[1]);
 site.userData.context.dispose();
 const stats=levels=>({clearance:Math.min(...levels.map(l=>l.cover)),samples:levels.reduce((s,l)=>s+l.samples,0)});
 report('prueba-soportales.json',{meshes:all.length,changed,joints:joints/36,apronM2:extraArea,
  old:stats(before.platforms.levels),current:stats(levels),classic:stats(checks[0].levels),
  coverage:after.coverage,extra,barriers:original.length/6,changedPairs,error,junctions:after.platforms.joints,blender});
}
