import fs from 'node:fs'; import {resolve} from 'node:path'; import {pathToFileURL} from 'node:url'; import assert from 'node:assert/strict';
const r=resolve(process.argv[2]||'.'), u=p=>pathToFileURL(r+'/'+p).href;
(await import(u('research/three-test-loader.mjs'))).registerThreeTestLoader();
const reads=new Set();
globalThis.fetch=async input=>{
 try{
  const path=input instanceof URL?input:r+'/dist/'+input;
  const bytes=fs.readFileSync(path); reads.add(String(path));return new Response(bytes);
 }catch(e){return new Response(String(e),{status:404})}
};
const J=p=>{const path='dist/assets/'+p;reads.add(u(path));return JSON.parse(fs.readFileSync(r+'/'+path));}, imp=p=>import(u('dist/js/'+p+'.js'));
const T=await import(u('dist/assets/vendor/three.module.js')),
{project}=await imp('territory-coordinates'),{loadElevation,makeSampler}=await imp('territory-ground'),
{loadHeritageCatalog}=await imp('territory-heritage-catalog'),{buildHeritageModel}=await imp('territory-heritage-models'),
{conservationGround}=await imp('territory-heritage-ground'),{createHeritageCollision}=await imp('territory-collision-heritage'),{heightOnPavement}=await imp('territory-heritage-paving');
const raw=await loadElevation(J('territory/world.json').terrain),heightAt=makeSampler(raw),cat=await loadHeritageCatalog(project);
assert.deepEqual(cat.issues,[]);
const near=await buildHeritageModel('castle',{...cat,project,heightAt,needed:()=>true});near.group.updateMatrixWorld(true);
const G=new T.Group(), g=conservationGround({group:G,material:new T.MeshStandardMaterial(),heightAt,bounds:raw.base.bounds});
g.setSource({relief:[near.relief,...near.relief.supplemental||[]],group:new T.Group()}); G.updateMatrixWorld(true);
const id='733408113';
const roads=J('data/cartography.json').roads, way=roads.find(q=>q.id===id),outer=roads.find(q=>q.id==='733053978');
assert.equal(way.coordinates.length,7);
assert.deepEqual(way.coordinates[0],outer.coordinates[0]);
const points=way.coordinates.map(p=>project(...p)),ext=project(...outer.coordinates[1]);
const node=points[0], anchor={E:node.x+730000,N:4395000-node.z};
const R=v=>v==null?null:Math.round(v*1000)/1000, v=(x,y,z)=>new T.Vector3(x,y,z),ray=new T.Raycaster(),D=v(0,-1,0);
const b=new T.Box3().setFromPoints(points.map(q=>v(q.x,130,q.z))).expandByVector(v(7,60,7));
const all=near.group.getObjectByName('castillo-sagunto').children.filter(o=>o.isMesh&&new T.Box3().setFromObject(o).intersectsBox(b));
const path=all.filter(o=>o.userData.component==='caminos'&&o.userData.materialKind==='path');
const architecture=all.filter(o=>!['caminos','guijarros','firmes'].includes(o.userData.component)&&!o.userData.component.startsWith('san-fernando-talud-'));
const terrain=G.children.filter(o=>o.isMesh);
const collider=createHeritageCollision({walkBarriers:[near.walkBarriers]});
const name=q=>q?{c:q.object.userData.component,m:q.object.userData.materialKind,y:R(q.point.y)}:null;
function top(x,z,objs,h=210,far=125){
 ray.set(v(x,h,z),D);ray.far=far;return ray.intersectObjects(objs,false)[0];
}
function inspect(x,z,start,axis,t,k,outside=false){
 const deck=heightOnPavement(near.publicDeck,x,z),p=heightOnPavement(near.pavement,x,z),grade=g.grade(x,z);
 const support=Math.max(deck??-Infinity,p??-Infinity),f=Number.isFinite(support)?support:grade;
 const paint=top(x,z,path),m=top(x,z,terrain),ap=top(x,z,architecture);
 const solid=g.canStand(x,z,deck!==null),clear=collider.safeToWalk(x,z,.32,f),cross=[];
 if((!clear||ap&&ap.point.y>f+.46)&&t===0)
  for(const [ux,uz] of [axis,[-axis[1],axis[0]]]) for(const y of [.5,1.35]){
   ray.far=1.12; ray.set(v(x-ux*.56,f+y,z-uz*.56),v(ux,0,uz));
   const h=ray.intersectObjects(architecture,false)[0];cross.push({h:y,d:R(h?.distance),hit:name(h)});
  }
 return {id,s:R(start),t,k,E:R(x+730000),N:R(4395000-z),deck:R(deck),pave:R(p),grade:R(grade),feet:R(f),paint:R(paint?.point.y),mesh:R(m?.point.y),architecture:name(ap),blocked:!clear,allowedGround:solid,cross,outside};
}
function sample(a,b,start,k,rows,outside=false){
 const dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz),axis=[dx/l,dz/l],nx=dz/l,nz=-dx/l,end=Math.ceil(l/.32);
 const ts=[-.42,0,.42];
 for(let j=k>0?1:0;j<=end;j++){
  const u=j/end,x=a.x+dx*u,z=a.z+dz*u;
  for(const t of ts)rows.push(inspect(x+t*nx,z+t*nz,start+l*u,axis,t,k,outside));
 }
 return l;
}
let len=0; const rows=[],outside=[];
const ecoOnly=process.argv[4]==='--solo-ecos';
if(!ecoOnly){for(let i=1;i<points.length;i++)len+=sample(points[i-1],points[i],len,i-1,rows);}
else {for(let i=1;i<points.length;i++)len+=Math.hypot(points[i].x-points[i-1].x,points[i].z-points[i-1].z);}
const re=Math.hypot(ext.x-node.x,ext.z-node.z),nearExt={x:node.x+(ext.x-node.x)*5/re,z:node.z+(ext.z-node.z)*5/re};
if(!ecoOnly)sample(nearExt,node,-5,-1,outside,true);
const extra=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3])).points.map(p=>({...p,model:inspect(p.E-730000,4395000-p.N,p.s,[p.ux,p.uz],p.t,p.k)})):[];
console.log(JSON.stringify({base:'2d37f6cd438108071b33dbb5cd6ea7560a9db846',id,length:R(len),anchor,nativeWalkBarrierSegments:near.walkBarriers.length/6,
 axes:points.map(p=>[p.x+730000,4395000-p.z]),rows,outside,extra,reads:[...reads].sort()},null,2));
