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
const id='marjal-moros',title='Alqueria dels Frares · zócalo de entrada SW',name='Alqueria dels Frares · acceso SW';
const grids=await loadElevation(world.terrain),heightAt=makeSampler(grids),inventory=await loadHeritageCatalog(project);
const base=structuredClone(inventory.records);delete base[id].survey.ceacv.swEntry.baseTrim;
const shared={...inventory,project,heightAt,needed:()=>true};
const [original,candidate]=await Promise.all([buildHeritageModel(id,{...shared,records:base}),buildHeritageModel(id,shared)]);
const trim=candidate.group.getObjectByName(title),entry=candidate.group.getObjectByName(name),entryBefore=original.group.getObjectByName(name);
assert(trim&&entry&&entryBefore);
assert.equal(original.group.getObjectByName(title),undefined);
const component=o=>o.name.startsWith(title+' · ');
const digest=rows=>{
 const sha=createHash('sha256');
 for(const [name,positions] of [...rows].sort(([a],[b])=>a.localeCompare(b,'es'))){
  sha.update(name).update(Buffer.from(positions.buffer,positions.byteOffset,positions.byteLength));
 }
 return sha.digest('hex');
};
const rows=(group,predicate)=>{const rows=[];group.traverse(o=>{if(o.isMesh&&predicate(o))rows.push([o.name,o.geometry.attributes.position.array]);});return rows;};
assert.equal(digest(rows(original.group,()=>true)),digest(rows(candidate.group,o=>!component(o))),'Ninguna otra malla ni envolvente se modifica');
assert.deepEqual(original.walkBarriers,candidate.walkBarriers,'No se modifica la colisión peatonal');
assert.deepEqual(original.publicDeck,candidate.publicDeck,'No se modifica el firme navegable');
assert.deepEqual(original.claims,candidate.claims,'No se modifican huellas ni el dibujo de edificios vecinos');
assert.deepEqual(original.relief,candidate.relief);
assert(trim.children.every(m=>!m.userData.publicWalkingSurface));
const [a,c]=inventory.records[id].survey.ceacv.wings.find(w=>w.id==='se').outline.slice(2,4).map(ll=>atlasProject(...ll));
const {along,openings,baseTrim}=inventory.records[id].survey.ceacv.swEntry;
const length=Math.hypot(c.x-a.x,c.z-a.z),ux=(c.x-a.x)/length,uz=(c.z-a.z)/length,nx=uz,nz=-ux;
const frame=registerFrame(inventory.places.find(p=>p.id===id),project);
const map=(u,n=0)=>frame.world(a.x+ux*u+nx*n,a.z+uz*u+nz*n);
const vector=(u,y,n=0)=>{const {x,z}=map(u,n);return new T.Vector3(x,y,z);};
const ground=(u,n)=>{const p=map(u,n);return heightAt(p.x,p.z);};
const normal=vector(0,0,1).sub(vector(0,0)).normalize().negate(),baseHeight=ground(along,0);
const first=along-openings[0].width/2,last=along+openings[0].width/2;
const cast=(target,u,y,n=.8)=>new T.Raycaster(vector(u,y,n),normal,0,1.1).intersectObject(target).at(0);
const ys=[.09,.21,.33].map(a=>baseHeight+a), visible=[];
for(const u of [.11,.43,first-.24,last+.24,last+.65,last+1.23]){
 for(const y of ys){
  const newHit=cast(trim,u,y);
  assert(newHit?.distance<.8,[u,y,newHit?.distance]);
  visible.push([u,y,newHit.distance]);
 }
}
for(const u of [first-.08,first+.12,along,last-.14,last+.08,last+1.91,length-.32]){
 for(const y of ys)assert.equal(cast(trim,u,y),undefined,[u,y]);
}
for(const u of [first+.18,along,last-.18]){
 for(const y of ys){
  const a=cast(entryBefore,u,y),b=cast(entry,u,y);
  assert(a&&b&&Math.abs(a.distance-b.distance)<1e-8,[u,y,a?.distance,b?.distance]);
 }
}
const range=new T.Box3().setFromObject(trim,true);
assert(range.max.y-baseHeight>=.30&&range.max.y-baseHeight<=baseTrim.maxHeight+.04);
const selected=rows(trim,component),native=digest(selected);
const faces=selected.reduce((sum,[,p])=>sum+p.length/9,0);
let result;
globalThis.self={postMessage(value){result=value;}};
await js('territory-heritage-worker');
await self.onmessage({data:{grids}});
await self.onmessage({data:{id}});
assert.equal(result?.error,undefined);
const serial=result.objects.filter(o=>o.name.startsWith(title+' · ')).map(o=>[o.name,result.geometries[o.geometry].attributes.position.array]);
assert.equal(digest(serial),native,'El worker distribuye el mismo zócalo');
const output={part:'Alqueria dels Frares · contacto frente SW',triangles:faces,visibleTests:visible.length,
 heightAboveGradeM:+(range.max.y-baseHeight).toFixed(3),depthM:baseTrim.relief,rangeAlongM:[0,first-.150,last+.150,last+.150+baseTrim.widthFromLeftJamb],
 noThreshold:true,roadAndBarriers:true,nativoYworker:native};
console.log(JSON.stringify(output,null,2));

if(process.argv[3]){
 const x0=-.22,x1=last+.15+baseTrim.widthFromLeftJamb+.29,y0=baseHeight-.12,y1=baseHeight+1.78;
 const width=530,h=180;
 for(const [tail,target] of [['antes',entryBefore],['despues',entry]]){
  const pixels=Buffer.alloc(width*h*3),color=new T.Color(),light=normal.clone().setY(.85).normalize();
  for(let j=0;j<h;j++)for(let i=0;i<width;i++){
   const u=x1-(i+.5)*(x1-x0)/width,y=y1-(j+.5)*(y1-y0)/h,hit=cast(target,u,y);
   let rgb=[38,66,65];
   if(hit){
    const material=Array.isArray(hit.object.material)?hit.object.material[hit.face.materialIndex]:hit.object.material;
    const k=material?.color;
    if(k){
     color.copy(k);
     const colours=hit.object.geometry.attributes.color;
     if(colours&&hit.face)color.multiply(new T.Color().fromBufferAttribute(colours,hit.face.a));
     color.multiplyScalar((.72+.28*Math.abs(hit.normal?.dot(light)||0))*(hit.distance>.88?.89:1));
     const hex=color.getHex();rgb=[hex>>16,(hex>>8)&255,hex&255];
    }
   }
   for(let c=0;c<3;c++)pixels[(j*width+i)*3+c]=rgb[c];
  }
  await writeFile(process.argv[3]+'-'+tail+'.ppm',Buffer.concat([Buffer.from(`P6\n${width} ${h}\n255\n`),pixels]));
 }
}
releaseModel(original.group);releaseModel(candidate.group);
