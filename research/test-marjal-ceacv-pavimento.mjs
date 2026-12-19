import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {readFile,writeFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const overlay=new URL('../dist/',import.meta.url);
const dist=process.argv[2]?pathToFileURL(resolve(process.argv[2],'dist')+'/'):overlay;
const {registerThreeTestLoader}=await import(new URL('../research/three-test-loader.mjs',dist));
registerThreeTestLoader();
const leaf='landscape-marjal.js';
registerHooks({
 resolve(spec,ctx,next){return spec==='./'+leaf?{url:new URL('js/'+leaf,dist).href,shortCircuit:true}:next(spec,ctx);},
 load(url,ctx,next){return url===new URL('js/'+leaf,dist).href?
  {source:readFileSync(new URL('js/'+leaf,overlay)),format:'module',shortCircuit:true}:next(url,ctx);}
});
globalThis.fetch=async input=>{
 const u=new URL(String(input),dist);assert.equal(u.protocol,'file:');
 const p=u.pathname.endsWith('/landscape-marjal.json')?new URL('assets/data/landscape-marjal.json',overlay):u;
 try{return new Response(await readFile(p));}catch(e){if(e.code!=='ENOENT')throw e;return new Response('',{status:404});}
};
const read=name=>readFile(new URL('assets/'+name,dist)).then(JSON.parse);
const js=name=>import(new URL('js/'+name+'.js',dist));
const [{buildHeritageModel,releaseModel},{loadHeritageCatalog,atlasProject,registerFrame},{loadElevation,makeSampler},{project},T,world]=await Promise.all([
 js('territory-heritage-models'),js('territory-heritage-catalog'),js('territory-ground'),js('territory-coordinates'),import('three'),read('territory/world.json'),
]);
const id='marjal-moros',title='Alqueria dels Frares · acabado a pie de puerta SW',name='Alqueria dels Frares · acceso SW';
const grids=await loadElevation(world.terrain),heightAt=makeSampler(grids),inventory=await loadHeritageCatalog(project);
const base=structuredClone(inventory.records);delete base[id].survey.ceacv.swEntry.pavedContact;
const shared={...inventory,project,heightAt,needed:()=>true};
const [original,candidate]=await Promise.all([buildHeritageModel(id,{...shared,records:base}),buildHeritageModel(id,shared)]);
const mesh=candidate.group.getObjectByName(title),entry=candidate.group.getObjectByName(name);
assert(mesh?.isMesh&&entry&&mesh.parent===entry);
assert.equal(original.group.getObjectByName(title),undefined);
const round=x=>+x.toFixed(5);
const digest=rows=>{
 const sha=createHash('sha256');
 for(const [name,value] of [...rows].sort(([a],[b])=>a.localeCompare(b,'es'))){
  sha.update(name).update(Buffer.from(value.buffer,value.byteOffset,value.byteLength));
 }
 return sha.digest('hex');
};
const otherGeometry=(group)=>{
 const rows=[];group.traverse(o=>{
  if(o.isMesh&&o.name!==title)rows.push([o.name,o.geometry.attributes.position.array]);
 });return digest(rows);
};
assert.equal(otherGeometry(original.group),otherGeometry(candidate.group),'Mallas previas, zócalo, umbral y puerta intocados');
for(const key of ['walkBarriers','publicDeck','claims','relief','pavement'])assert.deepEqual(original[key],candidate[key]);
assert.equal(mesh.userData.publicWalkingSurface,undefined);
assert.equal(mesh.castShadow,false);
assert.equal(mesh.receiveShadow,true);
assert.equal(mesh.material.depthWrite,false);
assert.equal(mesh.material.side,T.FrontSide);
const [a,c]=inventory.records[id].survey.ceacv.wings.find(w=>w.id==='se').outline.slice(2,4).map(ll=>atlasProject(...ll));
const {along,openings,pavedContact}=inventory.records[id].survey.ceacv.swEntry;
const length=Math.hypot(c.x-a.x,c.z-a.z),ux=(c.x-a.x)/length,uz=(c.z-a.z)/length,nx=uz,nz=-ux;
const frame=registerFrame(inventory.places.find(p=>p.id===id),project);
const map=(u,n=0)=>frame.world(a.x+ux*u+nx*n,a.z+uz*u+nz*n);
const vector=(u,y,n=0)=>{const {x,z}=map(u,n);return new T.Vector3(x,y,z);};
const ground=(u,n)=>{const p=map(u,n);return heightAt(p.x,p.z);};
const ray=(u,n)=>new T.Raycaster(vector(u,ground(u,n)+2,n),new T.Vector3(0,-1,0),0,3);
const streetData=await read('network/4_4.json');
const {streetGeometry}=await js('territory-street-surfaces');
const way=streetData.roads.find(r=>r.id==='223352306:0');
assert.deepEqual(way.points,[[4590,4471.4],[4602.4,4482.4]]);
assert.equal(way.width,1.65);
const streetGeom=streetGeometry({roads:[way]},heightAt),network=new T.Mesh(streetGeom,new T.MeshBasicMaterial({side:T.DoubleSide}));
const box=new T.Box3().setFromObject(mesh,true);
const localWays=streetData.roads.filter(r=>r.id!==way.id&&r.points?.slice(1).some(([x,z],i)=>{
 const [ax,az]=r.points[i],p=(r.width||4)+2;
 return Math.min(x,ax)<box.max.x+p&&Math.max(x,ax)>box.min.x-p&&
  Math.min(z,az)<box.max.z+p&&Math.max(z,az)>box.min.z-p;
}));
assert(localWays.some(r=>r.id==='164651542:0'));
const nearbyGeom=streetGeometry({roads:localWays},heightAt),nearby=new T.Mesh(nearbyGeom,network.material);
const groundSamples=new Set(),offsets=[],seams=[];
const exterior=ray(along,.05).intersectObject(mesh).at(0);
assert(exterior&&exterior.point.y-ground(along,.05)>0&&exterior.point.y<ground(along,0)+.025);
const central=along-openings[0].width/2;
for(const u of [.02,.13,.45,central,along,along+openings[0].width/2,3.8,4.14,4.40,4.53]){
 const edge=pavedContact.edgeAtCornerM+(pavedContact.edgeAtEndM-pavedContact.edgeAtCornerM)*u/pavedContact.lengthM;
 for(const n of [.02,.12,.32,.6,.95,1.27,1.66,2.1,edge-.012]){
  const h=ground(u,n),raycast=ray(u,n);
  const hits=raycast.intersectObject(mesh);
  const hit=hits.at(0);
  assert(hit&&Math.abs(hit.point.y-h-.018)<1e-5,[u,n,h,hit?.point.y]);
  assert(hit.normal?.y>.99);
  assert.equal(raycast.intersectObject(network).length,0,[u,n]);
  assert.equal(raycast.intersectObject(nearby).length,0,[u,n]);
  groundSamples.add(round(h));offsets.push(round(hit.point.y-h));
 }
 let l=edge-.04,r=edge+.06;
 assert(!ray(u,l).intersectObject(network).length&&ray(u,r).intersectObject(network).length,[u,l,r]);
 for(let k=0;k<15;k++){const mid=(l+r)/2;if(ray(u,mid).intersectObject(network).length)r=mid;else l=mid;}
 const newHit=ray(u,edge-.012).intersectObject(mesh).at(0);
 const road=ray(u,r+.004).intersectObject(network).at(0);
 assert(r-edge>0&&r-edge<.013,[u,r,edge]);
 assert(Math.abs(road.point.y-newHit.point.y-.182)<.00001);
 seams.push(round(r-edge));
 assert(!ray(u,edge+.004).intersectObject(mesh).length);
}
// No pavers inside the building, over the path, or along an unconfirmed wing.
const excluded=[[along,-.015],[along,-.5],[-.045,.30],[4.62,.31],[4.92,1.35],[6.,.25],[along,2.55],[along,3.23]];
for(const [u,n] of excluded)assert(!ray(u,n).intersectObject(mesh).length,[u,n]);
const pos=mesh.geometry.attributes.position,tex=mesh.material.map;
assert.deepEqual(mesh.geometry.index?.count,300);
assert(tex.isDataTexture&&tex.colorSpace===T.SRGBColorSpace&&tex.generateMipmaps);
assert(tex.image.data.length===256*128*4);
assert(Math.min(...tex.image.data.slice(-256*4).filter((_,i)=>i%4===3))<=2);
for(const y of [0,64,127]){
 const at=n=>(y*256+n)*4+3;
 assert.equal(tex.image.data[at(12)],255);
 assert(tex.image.data[at(247)]<155&&tex.image.data[at(247)]>100);
 assert(tex.image.data[at(255)]<5);
}
const fingerprint=digest([['positions',pos.array],['uv',mesh.geometry.attributes.uv.array],['index',mesh.geometry.index.array],['texture',tex.image.data]]);
let result;
globalThis.self={postMessage(value){result=value;}};
await js('territory-heritage-worker');
await self.onmessage({data:{grids}});
await self.onmessage({data:{id}});
assert.equal(result?.error,undefined);
const payload=result.objects.find(o=>o.name===title);
assert(payload&&!payload.cast&&payload.receive);
const g=result.geometries[payload.geometry],m=result.materials[payload.materials[0]],tx=result.textures[m.map];
assert.equal(digest([['positions',g.attributes.position.array],['uv',g.attributes.uv.array],['index',g.index.array],['texture',tx.data]]),fingerprint);
assert(m.options.depthWrite===false&&m.options.transparent===true&&tx.colorSpace===T.SRGBColorSpace);
const out={part:title,triangles:mesh.geometry.index.count/3,texturePx:[tex.image.width,tex.image.height],nativeGroundM:[...groundSamples],
 paintedContactM2:round((pavedContact.edgeAtCornerM+pavedContact.edgeAtEndM-.012)*.5*pavedContact.lengthM),
 finishOverGroundM:[Math.min(...offsets),Math.max(...offsets)],walkwayGapM:[Math.min(...seams),Math.max(...seams)],
 existingNetworkRiseM:.20,networkRiseFromFinishM:.182,sampleRays:offsets.length,otherNearbyWayIds:localWays.map(r=>r.id),exteriorOnly:true,physicalSurfacesIdentical:true,
 nativoYworker:fingerprint};
console.log(JSON.stringify(out,null,2));
if(process.argv[3]){
 // Raw generated texture, not an aerial photo or a snapshot of the visors.
 const rgb=Buffer.alloc(tex.image.width*tex.image.height*3);
 for(let j=0;j<tex.image.height;j++)for(let i=0;i<tex.image.width;i++){
  const uv=((tex.image.height-1-j)*tex.image.width+i)*4,target=(j*tex.image.width+i)*3,a=tex.image.data[uv+3]/255;
  for(let k=0;k<3;k++)rgb[target+k]=Math.round(93*(1-a)+tex.image.data[uv+k]*a);
 }
 await writeFile(process.argv[3]+'.ppm',Buffer.concat([Buffer.from('P6\n256 128\n255\n'),rgb]));
}
releaseModel(original.group);releaseModel(candidate.group);streetGeom.dispose();nearbyGeom.dispose();network.material.dispose();
