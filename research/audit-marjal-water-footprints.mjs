import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const root=new URL(pathToFileURL(resolve(process.argv[2]||'.')+'/').href);
const d=new URL('dist/',root);
const {registerThreeTestLoader}=await import(new URL('research/three-test-loader.mjs',root));
registerThreeTestLoader();
globalThis.fetch=async input=>{
 const file=new URL(String(input),d);assert(file.href.startsWith(d.href));
 try{return new Response(await readFile(file));}catch(e){if(e.code!=='ENOENT')throw e;return new Response('',{status:404});}
};
const read=name=>readFile(new URL('assets/'+name,d)).then(JSON.parse);
const [{project},{createLandscapeWaterMask},{loadElevation,makeSampler},{sampleMarjalWaterContact},world,contents]=await Promise.all([
 import(new URL('js/territory-coordinates.js',d)),import(new URL('js/landscape-environment.js',d)),import(new URL('js/territory-ground.js',d)),import(new URL('js/territory-marjal-water.js',d)),
 read('territory/world.json'),read('data/marjal-water.json'),
]);
const grids=await loadElevation(world.terrain),heightAt=makeSampler(grids);
const water=createLandscapeWaterMask(contents,project),details=[];
const step=.5;
const quantile=(values,f)=>values.slice().sort((a,b)=>a-b)[Math.min(values.length-1,Math.floor(values.length*f))];
const r=(v,n=2)=>Number(v.toFixed(n));
for(const s of water.surfaces){
 if(s.kind==='sea')continue;
 const dem=[],below=new Set(),cols=Math.ceil((s.maxX-s.minX)/step),rows=Math.ceil((s.maxZ-s.minZ)/step);let belowPixels=0;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const x=s.minX+(i+.5)*step,z=s.minZ+(j+.5)*step;
  if(!s.contains(x,z))continue;
  const h=heightAt(x,z);assert(Number.isFinite(h));dem.push(h);
  if(h<s.levelM){belowPixels++;below.add(i+j*cols);}
 }
 const connected=[];
 while(below.size){
  const first=below.values().next().value, queue=[first];
  below.delete(first);
  for(let k=0;k<queue.length;k++){
   const a=queue[k],i=a%cols;
   for(const n of [i>0?a-1:-1,i<cols-1?a+1:-1,a-cols,a+cols]){
    if(below.delete(n))queue.push(n);
   }
  }
  connected.push(queue.length);
 }
 connected.sort((a,b)=>b-a);
 const contacts=sampleMarjalWaterContact(s,heightAt),edge=[];
 let aboveVisible=0,underVisible=0;
 for(const ring of [s.outer,...s.holes])for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length],cnt=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/step));
  for(let k=0;k<cnt;k++){
   const x=a.x+(b.x-a.x)*k/cnt,z=a.z+(b.z-a.z)*k/cnt;
   const h=heightAt(x,z);edge.push(h);if(h<s.levelM)underVisible++;if(h<s.levelM-.25)aboveVisible++;
  }
 }
 details.push({id:s.id,kind:s.kind,group:s.outer[0].z<5000?'entorno CEACV':'complejo sur',level:s.levelM,area:r(s.areaM2),
   samples:dem.length,innerPc:r(100*belowPixels/dem.length),mainPc:r(100*(connected[0]||0)/dem.length),
   components1m2:connected.filter(x=>x*step*step>=1).length,heightMed:r(quantile(dem,.5),3),
   edgePc:r(100*underVisible/edge.length),edgeGapOver25cmPc:r(100*aboveVisible/edge.length),edgeP25:r(quantile(edge,.25),3),edgeMed:r(quantile(edge,.5),3),
   passesPilotGrid:contacts.inside>=150&&contacts.under/contacts.inside>=.90&&contacts.edgeUnder/contacts.edge>=.75,
   contacts
 });
}
assert.equal(details.length,16);
assert.equal(world.water.length,1);
const result={model:'makeSampler(loadElevation(world.terrain)), sin rebaje del Atlas clásico',
 gridNativeM:grids.regional.find(g=>g.region==='marjal').spacing,
 sampleStepM:step, levelNote:contents.levelNote,water3D:'osm-1134806034-0',surfaces:details};
if(process.argv[3])await writeFile(process.argv[3],JSON.stringify(result,null,2)+'\n');
console.table(details.map(s=>({id:s.id,cota:s.level,area:s.area,bajo:s.innerPc,borde:s.edgePc,borde_separado:s.edgeGapOver25cmPc,med:s.heightMed,ok:s.passesPilotGrid})));
