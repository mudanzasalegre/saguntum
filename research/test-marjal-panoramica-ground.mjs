import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {registerHooks} from 'node:module';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
const overlay=new URL('../dist/',import.meta.url);
const dist=process.argv[2]?pathToFileURL(resolve(process.argv[2],'dist')+'/'):overlay;
const {registerThreeTestLoader}=await import(new URL('../research/three-test-loader.mjs',dist));
registerThreeTestLoader();
const updated=new Set(['territory-ground.js','territory-marjal-panoramica-ground.js','territory-street-surfaces.js']);
registerHooks({
 resolve(spec,ctx,next){const leaf=spec.split('/').at(-1);return updated.has(leaf)?{url:new URL('js/'+leaf,dist).href,shortCircuit:true}:next(spec,ctx);},
 load(url,ctx,next){const leaf=url.split('/').at(-1);return url===new URL('js/'+leaf,dist).href&&updated.has(leaf)&&overlay.href!==dist.href?
  {source:readFileSync(new URL('js/'+leaf,overlay)),format:'module',shortCircuit:true}:next(url,ctx);}
});
globalThis.fetch=async input=>{
 const u=new URL(String(input),dist);assert.equal(u.protocol,'file:');
 return new Response(await readFile(u));
};
const j=name=>import(new URL('js/'+name+'.js',dist));
const read=name=>readFile(new URL('assets/'+name,dist)).then(JSON.parse);
const T=await import('three');
const {isMarjalPanoramaApron,marjalPanoramaApronGeometry,marjalPanoramaApronMaterial}=await j('territory-marjal-panoramica-ground');
const {insideRing}=await j('territory-coordinates');
const {streetAreas,streetGeometry}=await j('territory-street-surfaces');
const {loadElevation,makeSampler}=await j('territory-ground');
const [world,tile]=await Promise.all([read('territory/world.json'),read('network/5_4.json')]);
const grade=makeSampler(await loadElevation(world.terrain));
const area=tile.areas.find(r=>r.id==='w164648414'),road=tile.roads.find(r=>r.id==='78627839:2');
assert.equal(tile.areas.filter(isMarjalPanoramaApron).length,1);
assert(area&&road&&isMarjalPanoramaApron(area));
const proxy={...area,id:'w199999999'},shifted=structuredClone(area);
shifted.rings[0][1][0]+=.01;
assert(!isMarjalPanoramaApron(proxy)&&!isMarjalPanoramaApron(shifted));
assert.equal(streetAreas([area],grade).index.count,0);
const before=streetAreas([proxy],grade),shiftedArea=streetAreas([shifted],grade);
assert(before.index.count>0&&shiftedArea.index.count>0);
const nativeTrack=streetGeometry({roads:[{...road,osm:199999999,id:'199999999:2'}]},grade);
const newTrack=streetGeometry({roads:[road]},grade);
assert(nativeTrack.index.count>0);
// The renderer uses precisely this regularly sampled top grid before adding
// skirts. Extract its actual generator (including winding) without a browser.
const source=readFileSync(new URL('js/territory-ground.js',overlay),'utf8');
const start=source.indexOf('  function patch('),stop=source.indexOf('  // Batch the far landscape',start);
assert(start>=0&&stop>start);
const boundaries=world.terrain.bounds;
const {refineCiutadellaMidContact}=await j('sagunto-ciutadella-mid-contact');
const {refineLonja}=await j('ciudad-litoral');
const create=new Function('T','heightAt','left','top','right','bottom','lower','grids','refineCiutadellaMidContact','refineLonja',
  source.slice(start,stop)+'\nreturn patch;')(T,grade,...boundaries,{minX:-Infinity,maxX:-Infinity,minZ:-Infinity,maxZ:-Infinity},{base:world.terrain},refineCiutadellaMidContact,refineLonja);
const [left,top]=boundaries,size=600;
const w=5043.4,z=4774;
const tileX=left+Math.floor((w-left)/size)*size,tileZ=top+Math.floor((z-top)/size)*size;
const rays=[],material=new T.MeshBasicMaterial({side:T.DoubleSide}),mesh=g=>new T.Mesh(g,material);
const lift=(m,x,z)=>{
 const target=new T.Vector3(x,grade(x,z)+10,z);
 return new T.Raycaster(target,new T.Vector3(0,-1,0),0,16).intersectObject(m).at(0)?.point.y;
};
let buried=0,worst=0,underEast=0,lowestEast=0;
const old=mesh(before),track=mesh(nativeTrack),gravel=mesh(newTrack);
let underNow=0,lowestNow=Infinity,highestNow=-Infinity,samples=0;
for(let x=5043.125;x<5069;x+=.25)for(let z=4773.125;z<4798;z+=.25){
 if(!insideRing(x,z,area.rings[0]))continue;
 const oldDelta=lift(old,x,z)-grade(x,z);
 assert(Number.isFinite(oldDelta));
 if(oldDelta<0)buried++;
 worst=Math.min(worst,oldDelta);
 rays.push([x,z]);
}
const [a,b]=road.points.slice(5,7),dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),nx=-dz/l,nz=dx/l;
for(let d=.125;d<l;d+=.25)for(const o of [-1.4,-1.05,-.7,-.35,0,.35,.7,1.05,1.4]){
 const x=a[0]+d/l*dx+o*nx,z=a[1]+d/l*dz+o*nz,delta=lift(track,x,z)-grade(x,z);
 if(delta<0)underEast++;
 const h=lift(gravel,x,z)-grade(x,z);
 assert(Number.isFinite(h),'Patch lost at '+[x,z]);
 if(h<0)underNow++;
 lowestNow=Math.min(lowestNow,h);highestNow=Math.max(highestNow,h);samples++;
 lowestEast=Math.min(lowestEast,delta);
}
assert(rays.length===4517&&buried===4386&&underEast===70);
console.log('Pista este',{underNow,lowestNow,highestNow,samples});
assert.equal(samples,1314);assert.equal(underNow,0);
assert(lowestNow>.10&&highestNow<.28,'La pista sigue la cota del camino');
const checks=[];
for(const div of [150,60,24,6]){
 const g=create(tileX,tileZ,size,size,div);
 const original=Buffer.from(g.attributes.position.array.slice().buffer);
 const r=marjalPanoramaApronGeometry(g,tileX,tileZ,size,size,div);
 assert.deepEqual(Buffer.from(g.attributes.position.array.buffer),original,'No change to the terrain mesh');
 assert.equal(marjalPanoramaApronGeometry(g,tileX+size,tileZ,size,size,div),null,'No effect on neighbouring terrain');
 if(div<60){assert.equal(r,null);checks.push({division:div,visibility:'ortofoto original'});g.dispose();continue;}
 assert(r);
 const ground=mesh(g),finish=mesh(r),p=r.attributes.position;
 let max=0,min=Infinity,areaM2=0,oldBuriedAtThisLOD=0;
 for(let i=0;i<p.count;i+=3){
  const [v,u,t]=[0,1,2].map(j=>[p.getX(i+j),p.getZ(i+j)]);
  const a=((u[1]-v[1])*(t[0]-v[0])-(u[0]-v[0])*(t[1]-v[1]))/2;
  assert(a>0);areaM2+=a;
 }
 for(const [x,z] of rays){
  const f=lift(finish,x,z),d=lift(ground,x,z);
  assert(Number.isFinite(f));
  const delta=f-d;
  if(lift(old,x,z)<d)oldBuriedAtThisLOD++;
  max=Math.max(max,delta);min=Math.min(min,delta);
  assert(Math.abs(delta-.018)<.00015,[x,z,div,delta]);
 }
 for(const point of [[5045,4775],[5044.25,4797.75],[5069.5,4786],[5077,4789.5],[5042.7,4789.62]])assert.equal(lift(finish,...point),undefined);
 checks.push({division:div,faces:p.count/3,oldBuriedAtThisLOD,projectedAreaM2:+areaM2.toFixed(5),heightFromDrawnTerrainM:[+min.toFixed(5),+max.toFixed(5)]});
 r.dispose();g.dispose();
}
const actual=marjalPanoramaApronMaterial(),tex=actual.map.image;
assert(actual.transparent&&actual.depthWrite===false&&actual.map.colorSpace===T.SRGBColorSpace);
assert(tex.width===256&&tex.height===256);
const alphas=tex.data.filter((_,i)=>i%4===3);
assert(alphas.includes(0)&&alphas.includes(255)&&alphas.some(x=>x>20&&x<235));
const trailHash=createHash('sha256');for(const k of ['position','uv','streetProfile'])trailHash.update(Buffer.from(nativeTrack.attributes[k].array.buffer));
console.log(JSON.stringify({area:area.id,nativeTerrainM:5,identifiedRays:rays.length,oldBuried:buried,oldWorstBurialM:+(-worst).toFixed(4),
  gravelTrack:{samples,underNow,lowestNow,highestNow},eastTrackControl:{id:road.id,samplesBelowGround:underEast,maxBurialM:+(-lowestEast).toFixed(4),sourceGeometry:trailHash.digest('hex')},
  verifiesExactTerrainContact:checks,maskTexture:[tex.width,tex.height],untouchedRoute:true},null,2));
actual.map.dispose();actual.dispose();material.dispose();before.dispose();shiftedArea.dispose();nativeTrack.dispose();newTrack.dispose();
