import fs from 'node:fs';
import {resolve} from 'node:path'; import {pathToFileURL} from 'node:url'; import assert from 'node:assert/strict';

const r=resolve(process.argv[2]||'.'), u=p=>pathToFileURL(r+'/'+p).href;
(await import(u('research/three-test-loader.mjs'))).registerThreeTestLoader();
globalThis.fetch=async input=>{
 try{return new Response(fs.readFileSync(input instanceof URL?input:r+'/dist/'+input));}
 catch(e){return new Response(String(e),{status:404})}
};
const J=p=>JSON.parse(fs.readFileSync(r+'/dist/assets/'+p)),imp=p=>import(u('dist/js/'+p+'.js'));
const T=await import(u('dist/assets/vendor/three.module.js'));
const {project}=await imp('territory-coordinates'),{loadElevation,makeSampler}=await imp('territory-ground');
const {overviewModels}=await imp('territory-heritage-overview'),{loadHeritageCatalog}=await imp('territory-heritage-catalog');
const {buildHeritageModel}=await imp('territory-heritage-models'),{conservationGround}=await imp('territory-heritage-ground');
const raw=await loadElevation(J('territory/world.json').terrain),heightAt=makeSampler(raw),cat=await loadHeritageCatalog(project);
const opts={...cat,project,heightAt,needed:()=>true};
assert.deepEqual(cat.issues,[]);
const near=await buildHeritageModel('castle',opts), far=overviewModels(opts).get('castle');
near.group.updateMatrixWorld(true); far.updateMatrixWorld(true);
const G=new T.Group(), g=conservationGround({group:G,material:new T.MeshStandardMaterial(),heightAt,bounds:raw.base.bounds});
g.setSource({relief:[near.relief,...near.relief.supplemental||[]],group:new T.Group()}); G.updateMatrixWorld(true);
const mesh=G.children.filter(o=>o.isMesh),
 mon=near.group.getObjectByName('castillo-sagunto'), v=(x,y,z)=>new T.Vector3(x,y,z),ray=new T.Raycaster(), D=v(0,-1,0), R=x=>x==null?null:Math.round(x*1000)/1000;
const ids=['estudiantes-terraza-superior-alzado','estudiantes-bancal-norte-inferior'];
const nearObj=mon.children.filter(o=>o.isMesh).filter(o=>new T.Box3().setFromObject(o).intersectsBox(new T.Box3(v(3200,95,-530),v(3430,205,-280))));
const farObj=far.children.filter(o=>o.isMesh);
function top(objs,x,z){
 ray.set(v(x,215,z),D);ray.far=130;
 const h=ray.intersectObjects(objs,false)[0];return h?{y:R(h.point.y),id:h.object.userData.component||('i'+(h.instanceId??'-'))}:null;
}
function rawGround(x,z,div){
 const [L,T,W,Z]=raw.base.bounds,S=600,ox=L+Math.floor((x-L)/S)*S,oz=T+Math.floor((z-T)/S)*S;
 const dx=Math.min(S,W-ox)/div,dz=Math.min(S,Z-oz)/div,u=(x-ox)/dx,w=(z-oz)/dz;
 const i=Math.floor(u),j=Math.floor(w),a=u-i,c=w-j,A=ox+i*dx,B=oz+j*dz;
 const h=heightAt(A,B),e=heightAt(A+dx,B),n=heightAt(A,B+dz),en=heightAt(A+dx,B+dz);
 return a+c<=1?h+a*(e-h)+c*(n-h):en+(1-a)*(n-en)+(1-c)*(e-en);
}
const stations=[];
function worldPair(a,b){const {x,z}=project(a,b);return[x,z];}
const axes=[
 {id:ids[1],a:[733292.72,4395361.84],b:[733324.66,4395355.53]},
 {id:ids[0],a:worldPair(-.2800341,39.676304),b:worldPair(-.2796358,39.6762276),already:true}
];
for(const {id,a,b,already} of axes){
 const [x0,z0]=already?a:[a[0]-730000,4395000-a[1]], [x1,z1]=already?b:[b[0]-730000,4395000-b[1]];
 const dx=x1-x0,dz=z1-z0,L=Math.hypot(dx,dz),nx=dz/L,nz=-dx/L;
 const own=nearObj.filter(o=>o.userData.component===id);
 assert.equal(own.length,2,id);
 for(const f of [.15,.28,.40,.52,.65,.77,.88]){
  const X=x0+dx*f,Z=z0+dz*f;
  const probes=[-4,-2,-1,-.5,-.25,0,.25,.5,1,2,4].map(t=>{
   const x=X+nx*t,z=Z+nz*t;
   return {t,x:R(x),z:R(z),base:R(heightAt(x,z)),lod:Object.fromEntries([6,24,60,150].map(d=>[d,R(rawGround(x,z,d))])),
    nativeTerrain:top(mesh,x,z)?.y??null,near:top(nearObj,x,z),own:top(own,x,z),far:top(farObj,x,z)};
  });
  const control=probes.filter(p=>p.own).sort((a,b)=>a.t-b.t).at(-1);
  stations.push({id,s:R(L*f),E:R(X+730000),N:R(4395000-Z),probes,control});
 }
}
assert.equal(stations.length,14);
const cameras=[
 ['N ciudad',3295,-885,122],['NE ciudad',3530,-850,128],['NO panorámica',2900,-865,171],
 ['N retirada',3320,-1580,193],['NE retirada',3910,-1510,203],
 ['N alta diagnóstica',3305,-745,440],['S alta diagnóstica',3310,-85,415]
];
const visible=[];
for(const [name,x,z,y] of cameras){
 const camera=v(x,y,z),results=[];
 for(const a of stations.filter(s=>s.control)){
  const {x,z,own}=a.control;
  // crest and 0.30 m below crown. Native visibility includes nearby walls.
  const tests=[own.y-.30,own.y+.06].map(Y=>{
   const point=v(x,Y,z), delta=point.clone().sub(camera),length=delta.length(),dir=delta.normalize();
   ray.set(camera,dir);ray.far=length-.09;
   const hit=ray.intersectObjects(nearObj,false)[0]; const floor=ray.intersectObjects(mesh,false)[0]; const proxy=ray.intersectObjects(farObj,false)[0];
   let horizon=-Infinity,at=null;
   // Do not infer the browser terrain LOD. Report actual interpolants for fixed patch subdivisions separately.
   const horizonLod=Object.fromEntries([6,24,60,150].map(d=>[d,-Infinity]));
   for(let t=0;t<length-.5;t+=.8){
    const c=camera.clone().addScaledVector(dir,t),g=heightAt(c.x,c.z)-c.y;
    if(g>horizon){horizon=g;at=[c.x,c.z,t]}
    for(const d of [6,24,60,150]) horizonLod[d]=Math.max(horizonLod[d],rawGround(c.x,c.z,d)-c.y);
   }
   function occ(o){return o?{d:R(length-o.distance),c:o.object.userData.component??('i'+(o.instanceId??'-'))}:null}
   return {Y:R(Y),distance:R(length),groundRawOver:R(horizon),groundMaxAt:at?.map(R),lodOver:Object.fromEntries(Object.entries(horizonLod).map(([k,y])=>[k,R(y)])),nativeBlock:occ(hit),nativeTerrainBlock:occ(floor),reserveBlock:occ(proxy)};
  });
  results.push({id:a.id,s:a.s,point:[x,z],tests})
 }
 visible.push({name,camera:[x,y,z],results});
}
console.log(JSON.stringify({ids,nativeMeshes:nearObj.length,terrainMeshes:mesh.length,farInstances:farObj.map(o=>o.count),stations,visible},null,2));
