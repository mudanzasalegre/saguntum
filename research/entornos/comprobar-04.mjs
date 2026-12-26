// Verificación nativa, simulador de escritorio, transporte móvil y GLB local.
// No descarga paquetes. SAGUNTUM_MODELS apunta a la carpeta del manifiesto.
import {createHash} from 'node:crypto';
import {T,assert,catalog,atlasProject,model,js,report,renderLocal,grids,releaseModel,height} from './cpu.mjs';
const {escucharGradasCalvari}=await js('entorno-calvari-pisadas');
const {samplePublicDeck,heightOnPavement}=await js('territory-heritage-paving');
const {createHeritageCollision,sampleHeritageBarriers}=await js('territory-collision-heritage');
const {reliefDelta}=await js('territory-heritage-relief');
const digest=a=>createHash('sha256').update(a).digest('hex');
const geometryHash=o=>digest(o.geometry.attributes.position.array);

function margin(all,ground,n=6){
 let min=Infinity,covered=0,k=0;const bad=[];
 for(const i of [35,38,41,43,46]){
  const p=all[i].geometry.attributes.position;
  for(let j=0;j<p.count;j+=3){
   const v=t=>new T.Vector3().fromBufferAttribute(p,t);
   const a=v(j),b=v(j+1).sub(a),c=v(j+2).sub(a);
   for(let u=0;u<=n;u++)for(let v=0;v<=n-u;v++){
    const x=a.x+b.x*u/n+c.x*v/n,z=a.z+b.z*u/n+c.z*v/n,y=a.y+b.y*u/n+c.y*v/n;
    const d=y-ground(x,z);
    if(d<min)min=d;
    if(d<0){
     if(bad.length<4||d===min)bad.push([i,x,z,d].map(v=>+v.toFixed(5)));
     covered++;
    }
    k++;
   }
  }
 }
 return {min,k,covered,bad};
}
function edgeProbe(all,ground){
 const result=[];
 for(const i of [36,39,42,44,47]){
   const p=all[i].geometry.attributes.position;
   let min=Infinity,below=0,worst=null;
   for(let j=0;j<p.count;j++){
    const x=p.getX(j),z=p.getZ(j);
    const y=ground(x,z)-p.getY(j);
    const u=j%6;
    if(u===0||u===1||u===3)continue;
    if(y<min){min=y;worst=[x,z,p.getY(j),ground(x,z)]}
    if(y<.08)below++;
   }
   result.push([i,min,below,...(worst||[])].map(v=>+v.toFixed(3)));
 }
 return result;
}
function wallProbe(all,ground){
 const result=[];
 for(let i=49;i<=64;i+=2){
  const p=all[i].geometry.attributes.position;
  let min=Infinity,below=0,worst=null;
  for(let j=0;j+30<=p.count-24;j+=30){
   for(const k of [j,j+1,j+26,j+29]){
    const x=p.getX(k),z=p.getZ(k),y=p.getY(k);
    const d=ground(x,z)-y;
    if(d<min){min=d;worst=[x,z,y,ground(x,z)]}
    if(d<.08)below++;
   }
  }
  result.push([i,min,below,...worst].map(v=>+v.toFixed(3)));
 }
 return result;
}
function roots(all,m,frame,ground){
 const result=[];
 for(const i of [186,189,192,195,198,...Array.from({length:19},(_,i)=>201+3*i)]){
  const node=all[i],local=m.group.matrixWorld.clone().invert().multiply(node.matrixWorld);
  const a=new T.Box3().setFromBufferAttribute(node.geometry.attributes.position).applyMatrix4(local);
  const c=a.getCenter(new T.Vector3()),p=frame.world(c.x,c.z);
  const candidates=[35,38,41,43,46,169,170,171,173,174,175,...[49,51,53,55,57,59,61,63]].map(i=>all[i]);
  const hits=new T.Raycaster(new T.Vector3(p.x,110,p.z),new T.Vector3(0,-1,0)).intersectObjects(candidates,false);
  const hit=hits[0],y=hit?.point.y??ground(c.x,c.z);
  result.push([i,c.x,c.z,a.min.y,hit?all.indexOf(hit.object):-1,a.min.y-y].map(v=>+v.toFixed(4)));
 }
 return result;
}
function gateSeam(all){
 const p=all[175].geometry.attributes.position;
 const q=all[35].geometry.attributes.position;
 let max=0;
 const tested=[];
 for(let i=0;i<12;i++){
  const n=6*i;
  const ids=i===0?[n+1,n+2]:[n+2];
  for(const j of ids)tested.push(new T.Vector3().fromBufferAttribute(p,j));
 }
 for(const v of tested){
  let nearest=Infinity;
  for(let j=0;j<q.count;j++)nearest=Math.min(nearest,Math.hypot(v.x-q.getX(j),v.y-q.getY(j),v.z-q.getZ(j)));
  max=Math.max(max,nearest);
 }
 assert(max<.00006,JSON.stringify({max}));
 return {samples:tested.length,maximumM:max};
}
function checkGround(all,ground){
 const grades=margin(all,ground),edges=edgeProbe(all,ground),walls=wallProbe(all,ground);
 assert(grades.k>=300000&&grades.covered===0&&grades.min>.002,JSON.stringify(grades));
 for(const row of [...walls,...edges])assert(row[1]>.08&&row[2]===0,JSON.stringify(row));
 return {samples:grades.k,gate:gateSeam(all),minimumM:grades.min,skirts:Math.min(...edges.map(r=>r[1])),walls:Math.min(...walls.map(r=>r[1]))};
}
function walk(m,frame){
 const {safeToWalk}=createHeritageCollision({walkBarriers:[m.walkBarriers]});
 const record=catalog.records.calvario;
 const paths=[record.path,...record.stairs.map(s=>s.coordinates)].map(line=>line.map(p=>atlasProject(...p)));
 const profiles=[];
 for(const [id,p] of paths.entries()){
  for(const side of [0,-.33,.33]){
   let max=0,steps=0,missing=0;
   const bad=[];
   for(let i=1;i<p.length;i++){
    const a=p[i-1],b=p[i],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz),n=Math.ceil(d/.1);
    let last=null;
    for(let j=0;j<=n;j++){
     const x=a.x+dx*j/n+side*dz/d,z=a.z+dz*j/n-side*dx/d,u=frame.world(x,z);
     const y=heightOnPavement(m.publicDeck,u.x,u.z);
     if(y===null)missing++;
     else{
      if(!safeToWalk(u.x,u.z,.32,y))bad.push(i-1);
      if(last!==null)max=Math.max(max,Math.abs(last-y));
     }
     last=y;steps++;
    }
   }
   assert.equal(missing,0);
   if(!side||id!==0)assert.equal(bad.length,0);
   else assert(bad.length<steps*.022);
   assert(max<.18);
   profiles.push({line:id,side,steps,max,blocked:bad.length,segments:[...new Set(bad)]});
  }
 }
 return profiles;
}
function releaseSafety(group){
 const names=[],map=new Map();
 group.traverse(o=>{
  if(!o.isMesh)return;
  names.push(o.name);
  const a=o.geometry.attributes.position;
  assert(a?.count>0);
  for(const item of Object.values(o.geometry.attributes)){
   assert.equal(item.count,a.count);
   assert(item.array.every(Number.isFinite));
  }
  if(o.name.startsWith('Calvario · '))map.set(o,geometryHash(o));
 });
 return {names,map,check(){
  for(const [o,hash]of map)assert.equal(geometryHash(o),hash,o.name);
 }};
}
function steps(frame,profile){
 const yaw=-.440318458486257,c=Math.cos(yaw),s=Math.sin(yaw);
 const point=(u,v)=>frame.world(-216.802143816156+u*c+v*s,109.288410000519-u*s+v*c);
 const y=[];
 for(let i=0;i<42;i++){
  const p=point(profile.corrected?-1.40:0,-2.36+i*.048);
  const h=profile.at(p.x,p.z);
  if(i>=4)assert(Number.isFinite(h));
  if(h!==null)y.push(h);
 }
 const dy=y.slice(1).map((v,i)=>v-y[i]);
 const real=dy.filter(v=>v>.135);
 assert.equal(real.length,4,JSON.stringify(real));
 assert(Math.max(...real)<.204);
 assert(Math.min(...dy)>-.01);
 return {jumps:real,min:Math.min(...y),max:Math.max(...y)};
}

async function classic(){
 const {createSacredHeritage}=await js('heritage-sacred');
 const {createHeightSampler,buildTerrainGeometry}=await js('terrain');
 const {createUrbanSurface}=await js('urban-surface');
 const {documentData}=await js('territory-heritage-catalog');
 const elevation=await documentData('elevation'),raw=createHeightSampler(elevation);
 const c=createSacredHeritage({waitForGround:true,project:atlasProject,data:catalog.area,
  include:key=>key==='calvario',landmarks:catalog.records,heightAt:raw,
  calvarioVisit:await documentData('calvario-visit'),calvarioContext:await documentData('calvario-context')});
 const group=c.sites.calvario,visit=group.userData.visit;
 const graded=createUrbanSurface({data:{},heightAt:raw,patches:c.patches}).groundHeight;
 const ground=buildTerrainGeometry(elevation,graded,c.patches,{queryOnly:true}).meshHeightAt;
 visit.bindGround(ground);
 const all=[];group.traverse(o=>{if(o.isMesh)all.push(o);});
 assert.equal(all.length,287);
 const hashes=[];
 for(const d of [0,.02,0]){
  visit.bindGround((x,z)=>ground(x,z)+d);
  hashes.push(all.map(geometryHash));
  for(const mode of ['periods','materials']){
   visit.setReadingMode(mode);
   for(const i of [35,36,38,39,41,42]){
    const mat=all[i].material;
    for(const map of [mat.map,mat.bumpMap,mat.roughnessMap])assert.equal(!!map,mode==='materials');
   }
  }
 }
 assert.deepEqual(hashes[0],hashes[2]);assert.notDeepEqual(hashes[0],hashes[1]);
 const test=checkGround(all,ground);
 const scene=new T.Scene();scene.add(c.group);scene.updateMatrixWorld(true);
 const event=e=>{if(e.place==='calvario')visit.piso.changed(e);};
 scene.addEventListener('blenderchange',event);
 const identity={world:(x,z)=>({x,z})},original=all[34].geometry;
 const modes=[];
 const check=mode=>{
  const corrected=all[34].geometry!==original;
  const stair=steps(identity,{corrected,at:visit.piso.at});
  modes.push({mode,corrected,...stair});
 };
 check('initial');
 const render=await renderLocal(scene,'calvario',check);
 check('restored');
 assert.deepEqual(modes[0].jumps,modes.at(-1).jumps);
 scene.removeEventListener('blenderchange',event);
 releaseModel(scene);
 return {test,render,modes};
}
async function simulator(){
 const {m,all,dispose,frame}=await model('calvario');
 const safety=releaseSafety(m.group);
 assert.equal(all.length,287);
 const ground=(x,z)=>{
  const p=frame.world(x,z);return height(p.x,p.z)+reliefDelta(m.relief,p.x,p.z);
 };
 const summary={meshes:all.length,triangles:all.slice(35,65).reduce((n,o)=>n+o.geometry.attributes.position.count/3,0),
  deck:m.publicDeck.coverage,mask:digest(m.pavement.heights),grid:digest(m.publicDeck.heights),
  walls:digest(m.walkBarriers),test:checkGround(all,ground),profiles:walk(m,frame),modes:[]};
 assert(summary.triangles<=72940);
 assert(summary.deck>=32000);
 const baseline=m.publicDeck;
 let signals=0;
 const ctrl=escucharGradasCalvari(m,()=>signals++);
 assert(ctrl);
 m.group.dispatchEvent({type:'blenderchange',place:'juderia',mode:'outside'});
 assert.equal(signals,0);
 const check=mode=>{
  m.group.updateMatrixWorld(true);
  const target=samplePublicDeck(m.group),actual=m.publicDeck;
  assert.deepEqual(actual,target);
  const cells=actual.heights.reduce((n,h,i)=>n+(h!==baseline.heights[i]),0);
  assert(ctrl.corrected?cells>0&&cells<110:cells===0);
  const floor=(x,z)=>heightOnPavement(actual,x,z)??heightOnPavement(m.pavement,x,z)??height(x,z)+reliefDelta(m.relief,x,z);
  const {safeToWalk}=createHeritageCollision({walkBarriers:[sampleHeritageBarriers(m.group,floor)]});
  const track=steps(frame,{corrected:ctrl.corrected,at(x,z){
   const h=ctrl.at(x,z);
   // Radio de 32 cm. La comprobación acaba 55 cm delante de la puerta.
   if(h!==null&&h<86.30)assert(safeToWalk(x,z,.32,h),[mode,x,z,h].join(' '));
   return h;
  }});
  const anchors=roots(all,m,frame,ground);
  for(const row of anchors){
   assert(row[5]<=.003,JSON.stringify(row));
   if([201,213,216,225].includes(row[0]))assert(row[5]>-.25,JSON.stringify(row));
  }
  summary.modes.push({mode,corrected:ctrl.corrected,cells,jumps:track.jumps,anchors:anchors.length});
 };
 check('initial');summary.render=await renderLocal(m.group,'calvario',check);
 assert.equal(m.publicDeck,baseline);check('restored');
 assert(!ctrl.corrected);ctrl.dispose();safety.check();dispose();
 return summary;
}

async function worker(reference){
 const {heritageWorker}=await js('territory-heritage-loader');
 let packet;
 globalThis.self=globalThis;globalThis.postMessage=data=>{packet=data;};
 await js('territory-heritage-worker-source');
 await self.onmessage({data:{grids}});await self.onmessage({data:{id:'calvario'}});
 assert(packet&&!packet.error,packet?.error);
 globalThis.Worker=class{
  postMessage(r){if(r.id===packet.id)queueMicrotask(()=>this.onmessage({data:packet}));}
  terminate(){}
 };
 const loader=heritageWorker(grids);
 const result=await loader.load(packet.id);loader.dispose();
 assert.equal(digest(result.pavement.heights),reference.mask);
 assert.equal(digest(result.walkBarriers),reference.walls);
 assert.equal(digest(result.publicDeck.heights),reference.grid);
 const mat=result.group.getObjectByName('Calvario · camino · paving').material;
 assert.equal(mat.map.name,'Calvari · árido color');
 assert.equal(mat.bumpMap,mat.roughnessMap);
 assert.equal(mat.bumpMap.image.width,288);
 const objects=packet.objects.length;
 releaseModel(result.group);
 return {objects};
}
const sim=await simulator(),atlas=await classic(),transport=await worker(sim);
report('entornos-04.json',{sim,atlas,transport});
