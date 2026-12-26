// Compare the native skirt geometry before and after the shared edge cut.
// The parent and child differ only in the way the two endpoints are joined.
import {registerHooks} from 'node:module';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const file=fileURLToPath(import.meta.url);
const baseline=process.argv[2]==='base';
if(baseline)registerHooks({load(url,options,next){
 const result=next(url,options);
 if(url===new URL('../../dist/js/plaza-mayor-context.js',import.meta.url).href){
  const legacy='cantoEnrasado({edge:(a,b,emit)=>emit([a.x,ground(a.x,a.z)+.105,a.z],[b.x,ground(b.x,b.z)+.105,b.z])},';
  result.source=String(result.source).replaceAll('cantoEnrasado(paving,',legacy);
 }
 return result;
}});
const {assert,model,js,report,atlasProject,renderLocal,height,project,catalog,doc}=await import('./cpu.mjs');
const {createPavingTessellator}=await js('conforming-paving');
const {reliefDelta}=await js('territory-heritage-relief');
const sha=a=>createHash('sha256').update(a).digest('hex');
const digest=a=>sha(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
function data(o){
 const g=o.geometry,attributes=Object.entries(g.attributes).map(([k,a])=>[k,digest(a.array)]);
 return {name:o.name,attributes,index:g.index?digest(g.index.array):null,triangles:(g.index||g.attributes.position).count/3};
}
const chosen=o=>o.userData.plazaMayorContext&&o.userData.materialKind==='stone'&&o.name.startsWith('Pavimento · ');
function checkEdges(all,ground){
 const tess=createPavingTessellator(ground);
 const counts=[];
 for(const o of all.filter(chosen)){
  const attr=o.geometry.getAttribute('position');
  assert.equal(attr.count%6,0);
  let min=0,max=0,length=0,samples=0;
  const delta=[];
  for(let i=0;i<attr.count;i+=6){
   const get=(k,c)=>attr.getComponent(i+k,c);
   const p={x:get(0,0),z:get(0,2)},q={x:get(1,0),z:get(1,2)};
   const dx=q.x-p.x,dz=q.z-p.z,span=Math.hypot(dx,dz);
   assert(span>0);
   length+=span;
   for(const [a,b] of [[0,5],[1,2]]){
    assert.equal(get(a,0),get(b,0));
    assert.equal(get(a,2),get(b,2));
    assert(Math.abs(get(a,1)-get(b,1)-.405)<.00001);
   }
   let peak=0;
   // Check every grid crossing and diagonal vertex, not just midpoints.
   function probe(x,z){
    const t=((x-p.x)*dx+(z-p.z)*dz)/(span*span);
    const err=get(0,1)+(get(1,1)-get(0,1))*t-tess.at(x,z);
    min=Math.min(min,err);max=Math.max(max,err);peak=Math.max(peak,err);samples++;
   }
   probe(p.x,p.z);probe(q.x,q.z);
   tess.edge(p,q,(a,b)=>{probe((a[0]+b[0])/2,(a[2]+b[2])/2);probe(b[0],b[2]);});
   if(baseline&&o.userData.component==='plaza-pavimento'&&peak>.02)
    delta.push({edge:i/6,span,peak});
  }
  counts.push({i:all.indexOf(o),name:o.name,triangles:attr.count/3,samples,length,min,max,
    ...(delta.length?{delta}:{})});
  if(!baseline)assert(Math.max(-min,max)<.000035,o.name+' · '+[min,max]);
 }
 assert.equal(counts.length,5);
 return counts;
}
function snapshot({m,all,frame}){
 const ground=(x,z)=>{const p=frame.world(x,z);return height(p.x,p.z)+reliefDelta(m.relief,p.x,p.z);};
 return {edges:checkEdges(all,ground),meshes:all.length,geometry:all.map(data),pavement:digest(m.pavement.heights),
  coverage:m.pavement.coverage,barriers:digest(m.walkBarriers),publicDeck:m.publicDeck?digest(m.publicDeck.heights):null,
  relief:digest(m.relief.delta),claims:sha(JSON.stringify(m.claims))};
}
if(baseline){
 const ref=await model('plaza-mayor'),out=snapshot(ref);
 ref.dispose();
 process.stdout.write(JSON.stringify(out));
}else await verify();
async function verify(){
 const child=spawnSync(process.execPath,[file,'base'],{maxBuffer:12*1024*1024,encoding:'utf8'});
 if(child.status!==0)throw Error(child.stderr||String(child.error));
 const before=JSON.parse(child.stdout),source=await model('plaza-mayor');
 const {m,all}=source,after=snapshot(source);
 for(const key of ['meshes','pavement','coverage','barriers','publicDeck','relief','claims'])
  assert.deepEqual(after[key],before[key],key);
 for(let i=0;i<all.length;i++){
  const a=before.geometry[i],b=after.geometry[i];
  assert.equal(a.name,b.name);
  if(!chosen(all[i]))assert.deepEqual(a,b);
 }
 const sum=rows=>rows.reduce((s,x)=>s+x.triangles,0);
 for(let i=0;i<after.edges.length;i++){
  assert.equal(before.edges[i].i,after.edges[i].i);
  assert(Math.abs(before.edges[i].length-after.edges[i].length)<.001);
 }
 assert(before.edges[0].max>.40);
 assert(before.edges[0].delta.some(d=>d.edge===35&&d.peak>.06));
 const delta=sum(after.edges)-sum(before.edges);
 assert(delta>0&&delta<4300);
 const blender=await renderLocal(m.group,'plaza-mayor',()=>{
  for(const item of after.edges)assert.deepEqual(data(all[item.i]),after.geometry[item.i]);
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
 const ctx=classic.sites['plaza-mayor'].userData.context;
 const graded=createUrbanSurface({data:{},heightAt:raw,patches:classic.patches}).groundHeight;
 const ground=buildTerrainGeometry(elevation,graded,classic.patches,{queryOnly:true}).meshHeightAt;
 const checks=[];
 for(const lift of [0,.03,0]){
  const h=(x,z)=>ground(x,z)+lift;
  ctx.bindGround(h);
  const local=[];ctx.group.traverse(o=>{if(o.isMesh)local.push(o);});
  checks.push(checkEdges(local,h));
 }
 assert.deepEqual(checks[0],checks[2]);
 ctx.dispose();
 const {createPlazaMayorContext}=await js('plaza-mayor-context');
 const point=project(...plazaContext.coordinate);
 const h=(x,z)=>50+.05*(x-point.x)+.076*(z-point.z)+.86*Math.cos(z*.27);
 const simulator=createPlazaMayorContext({heightAt:h,contextData:plazaContext,project});
 const local=[];simulator.group.traverse(o=>{if(o.isMesh)local.push(o);});
 const utm=checkEdges(local,h);simulator.dispose();
 report('prueba-02.json',{native:all.length,before:before.edges,after:after.edges,trianglesAdded:delta,
  bytesAdded:delta*132,untouched:all.length-after.edges.length,pavement:before.pavement,barriers:before.barriers,
  coverage:before.coverage,blender,classic:checks[0],utm});
}
