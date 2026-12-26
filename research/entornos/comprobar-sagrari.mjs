// Compare the native Sagrari before and after the wall return. A second
// process neutralises only that module, leaving all other current work live.
import {registerHooks} from 'node:module';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const file=fileURLToPath(import.meta.url),baseline=process.argv[2]==='base';
if(baseline)registerHooks({load(url,options,next){
 if(url===new URL('../../dist/js/entorno-sagrari.js',import.meta.url).href)
  return {format:'module',source:'export function ensancharSagrari(){}export function asentarPilonas(){}',shortCircuit:true};
 return next(url,options);
}});
const {T,assert,model,js,report,atlasProject,renderLocal,height,doc}=await import('./cpu.mjs');
const {supports}=await import('./apoyos-01.mjs');
const hash=a=>createHash('sha256').update(a).digest('hex');
const far=(x,z)=>Math.hypot(x-centre.x,z-centre.z)>37;
const origin=atlasProject(-.27910948,39.67903398);
const a=await model('santa-maria'),{m,all,dispose,frame}=a;
const centre=frame.world(origin.x,origin.z);
async function walkTrial(){
 const {heightOnPavement}=await js('territory-heritage-paving'),{reliefDelta}=await js('territory-heritage-relief'),{createHeritageCollision}=await js('territory-collision-heritage');
 const {safeToWalk}=createHeritageCollision({walkBarriers:[m.walkBarriers]});
 const outline=doc('data/santa-maria-plan.json').outline.map(ll=>atlasProject(...ll));
 const c=atlasProject(-.27910948,39.67903398),s=Math.sin(1.173),co=Math.cos(1.173);
 const sample=(x,z)=>{let p=frame.world(x,z);const y=heightOnPavement(m.pavement,p.x,p.z)??(height(p.x,p.z)+reliefDelta(m.relief,p.x,p.z));return safeToWalk(p.x,p.z,.32,y)};
 let blocked=[],open=[];
 for(const i of [31,32,33,34,35,36,37,0,1,2,3,4,5,6,7,8]){
  const {x,z}=outline[i],b=outline[i+1];let n=Math.ceil(Math.hypot(b.x-x,b.z-z)/.1);
  for(let k=0;k<n;k++){let t=(k+.5)/n;let allow=sample((1-t)*x+t*b.x,(1-t)*z+t*b.z);
  (allow?open:blocked).push([i,k]);}
 }
 const routes=[];
 for(let route of [[-23.4,4.78,11.3],[-24,4.78,11.3],[-25,4.78,11.3],[-22.16,4.4,11.4]]){
  let [x,l,r]=route,steps=0,stops=0;for(let z=l;z<r;z+=.1){let allow=sample(c.x+x*co+z*s,c.z-x*s+z*co);steps++;if(!allow)stops++;}routes.push({x,steps,stops})
 }
 return {routes,blocked:blocked.length,clear:open.length,decisions:hash(JSON.stringify(open))};
}
const walk=await walkTrial();
function barriers(m){
 const b=m.walkBarriers;
 const external=[];
 for(let i=0;i<b.length;i+=6)if(far(b[i],b[i+1])&&far(b[i+3],b[i+4]))
  external.push(...b.subarray(i,i+6));
 return {segments:b.length/6,external:hash(new Float32Array(external)),count:external.length/6};
}
const street=all.find(o=>o.name==='Pavimento y bordes · sagrario · sett');
function wallContact(){
 const walls=[];
 let church=all.find(o=>o.name.startsWith('Santa María · '));
 while(church&&!church.userData.visit)church=church.parent;
 m.group.updateMatrixWorld(true);
 church.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.position.count)walls.push(o);});
 const s=Math.sin(1.173),co=Math.cos(1.173);
 const point=(x,z,y)=>{
  const p=frame.world(origin.x+x*co+z*s,origin.z-x*s+z*co);
  return new T.Vector3(p.x,y,p.z);
 };
 const side=point(-22,5,0).sub(point(-23,5,0)),scale=side.length();
 side.normalize();
 let worst=0,count=0;
 for(let i=0;i<41;i++){
  const z=4+i*.2,x=-21.640507+(z-3.58057)*(-21.687945+21.640507)/(12.289649-3.58057);
  const hit=new T.Raycaster(point(x-.003,z,80),new T.Vector3(0,-1,0)).intersectObject(street,false)[0];
  assert(hit,'Missing ground at the south wall '+z);
  const ray=new T.Raycaster(point(x-.4,z,hit.point.y+.01),side,0,1.20);
  const foot=ray.intersectObjects(walls,false)[0];
  assert(foot,'Missing contact at the south wall '+z);
  worst=Math.max(worst,foot.distance/scale-.4);count++;
 }
 assert(worst<.0005,'Visible wall gap '+worst);
 return {count,maximumGapM:worst};
}
const pavement=m.pavement;
const signatures=all.map(o=>({name:o.name,
 count:o.geometry.attributes.position.count,attributes:Object.fromEntries(Object.entries(o.geometry.attributes).map(([k,a])=>[k,hash(a.array)]))}));
const anchors=[pavement.left,pavement.top,pavement.width,pavement.height,pavement.metres];
if(baseline){
 const grid=Buffer.from(pavement.heights.buffer).toString('base64');
 process.stdout.write(JSON.stringify({signatures,grid,anchors,barriers:barriers(m),coverage:pavement.coverage,walk,
  relief:hash(m.relief.delta),claims:hash(JSON.stringify(m.claims))}));
}else await compare();
dispose();
async function compare(){
 const child=spawnSync(process.execPath,[file,'base'],{maxBuffer:12*1024*1024,encoding:'utf8'});
 if(child.status!==0)throw Error(child.stderr||String(child.error));
 const base=JSON.parse(child.stdout),b=Buffer.from(base.grid,'base64');
 const old=new Int16Array(b.buffer,b.byteOffset,b.byteLength/2);
 assert.deepEqual(anchors,base.anchors);
 assert.equal(base.claims,hash(JSON.stringify(m.claims)));assert.equal(base.relief,hash(m.relief.delta));
 assert.equal(signatures.length,base.signatures.length);
 const changes=[];
 for(let i=0;i<all.length;i++){
  const mesh=all[i],before=base.signatures[i],next=signatures[i];
  assert.equal(next.name,before.name);
  if(mesh===street){
   assert(next.count>before.count);
   const p=mesh.geometry.attributes.position;
   assert.equal(hash(p.array.subarray(0,3*before.count)),before.attributes.position);
  }else if(mesh.userData.asientos){
   assert.equal(next.count,before.count);
   for(const [k,v]of Object.entries(next.attributes))if(k!=='position')assert.equal(v,before.attributes[k]);
  }else{assert.deepEqual(next,before);continue;}
  changes.push({i,name:mesh.name,before:before.count/3,after:next.count/3});
 }
 assert.equal(changes.length,3);
 let added=0;
 for(let i=0;i<old.length;i++)if(old[i]!==pavement.heights[i]){
  assert.equal(old[i],-32768);
  const x=pavement.left+(i%pavement.width+.5)*pavement.metres,z=pavement.top+(Math.floor(i/pavement.width)+.5)*pavement.metres;
  assert(!far(x,z));added++;
 }
 assert.equal(added,pavement.coverage-base.coverage);assert(added>1450&&added<1650);
 const updated=barriers(m);
 assert.deepEqual(walk,base.walk);
 assert(walk.routes.slice(0,3).every(r=>r.stops===0));
 assert.equal(base.barriers.external,updated.external);
 const feet=supports(all);
 const contacts=[wallContact()];
 const blender=await renderLocal(m.group,'plaza-mayor',mode=>{
  if(mode==='outside')contacts.push(wallContact());
  assert.deepEqual(supports(all),feet);
 });
 report('sagrari-01.json',{meshes:all.length,changes,unchanged:all.length-3,added,existing:base.coverage,
  coverage:pavement.coverage,oldBarriers:base.barriers,newBarriers:updated,feet,walk,contacts,blender});
}
