#!/usr/bin/env node
// Run from the repository root with Node 24. CANDIDATE=0 selects the old baseline.
import {readFileSync,existsSync} from "node:fs";
import {gunzipSync} from "node:zlib";
import {createHash} from "node:crypto";
import {strict as assert} from "node:assert";
import {registerThreeTestLoader} from "./three-test-loader.mjs";
const id="marjal-moros",P=process.env.CANDIDATE!=="0";
registerThreeTestLoader();
const nativeFetch=globalThis.fetch;
globalThis.fetch=async (input,init)=>{
 input=new URL(String(input),new URL("../dist/",import.meta.url));
 if(input.protocol!=="file:")return nativeFetch(input,init);
 try{return new Response(readFileSync(input))}catch(e){if(e.code!=="ENOENT")throw e;return new Response("",{status:404})}
};
const read=name=>{
 const path="./dist/assets/data/"+name+".json";
 return JSON.parse(existsSync(path)?readFileSync(path):gunzipSync(readFileSync(path+".gz")));
};
const [{createLandscapeHeritage,registerLandscapes},{createHeightSampler},{loadHeritageCatalog,atlasProject,registerFrame},
 {buildHeritageModel,releaseModel},{project,terrainSampler},{Vector3,Raycaster,DoubleSide}, {sampleHeritageBarriers}, {loadElevation,makeSampler}] = await Promise.all([
 import("../dist/js/landscapes.js"),import("../dist/js/terrain.js"),import("../dist/js/territory-heritage-catalog.js"),
 import("../dist/js/territory-heritage-models.js"),import("../dist/js/territory-coordinates.js"),import("three"),import("../dist/js/territory-collision-heritage.js"),import("../dist/js/territory-ground.js"),
]);
const data=read("marjal-cartography"), records=registerLandscapes([read("landscape-marjal")],[],{},[]);
const heightAt=createHeightSampler(read("marjal-elevation"));
const atlas=createLandscapeHeritage("marjal",{heightAt,project:atlasProject,records,data}).sites[id];
const inv=await loadHeritageCatalog(project); assert.equal(inv.issues.length,0);
const grids=await loadElevation(JSON.parse(readFileSync('dist/assets/territory/world.json','utf8')).terrain);
const th=makeSampler(grids),sim=await buildHeritageModel(id,{...inv,project,heightAt:th,needed:()=>true});
const hash=v=>createHash("sha256").update(typeof v==="string"?v:Buffer.from(v.buffer,v.byteOffset,v.byteLength)).digest("hex");
const coord=records[id].survey.observatories.find(o=>o.id==="fotges");
const c=atlasProject(...coord.coordinate),co=Math.cos(coord.bearing*Math.PI/180),si=Math.sin(coord.bearing*Math.PI/180);
const floor=heightAt(c.x,c.z)+.16,local=(x,z)=>[c.x+x*co+z*si,c.z-x*si+z*co];
const batch=g=>g.getObjectByName("Carpintería y detalles del humedal");
const timber=g=>batch(g).children.find(m=>m.name.endsWith(" · woodDark"));
const geo=g=>g.geometry.attributes.position.array;
const shade=(mesh,buffer)=>{const a=mesh.geometry.attributes[buffer].array;return hash(a)};
const digest=g=>{
 const h=createHash("sha256"); for(const m of [...batch(g).children].sort((a,b)=>a.name.localeCompare(b.name)))h.update(m.name).update(Buffer.from(geo(m).buffer,geo(m).byteOffset,geo(m).byteLength));return h.digest("hex");
};
const atlasWood=timber(atlas.group);
const rays=[];
function casts(x,y,z,from=-1.24,mesh=atlasWood){
 const [xx,zz]=local(x,from),[tx,tz]=local(x,z);
 const direction=new Vector3(tx-xx,0,tz-zz).normalize();
 mesh.material.side=DoubleSide;
 const R=new Raycaster(new Vector3(xx,floor+y,zz),direction,0,Math.hypot(tx-xx,tz-zz)+1e-4);
 return R.intersectObject(mesh).length;
}
for(const t of [
 [2.39,.24,-.82,true],[2.39,.175,-.82,true],[2.39,.10,-.82,true],
 [2.20,.24,-.82,false],[1.20,.24,-.82,false],[2.57,.24,-.82,false],
 [2.39,.48,-.82,false],[2.39,-.02,-.82,false],[2.39,.24,-1.16,false]
]){
 const hit=casts(...t.slice(0,3));assert.equal(hit>0,P&&t[3],JSON.stringify(t));rays.push(hit);
}
const fa=records[id].survey.observatories[3];
assert.equal(fa.id,"fotges");
const compareLocal=(g)=>Object.fromEntries(batch(g).children.filter(m=>m!==timber(g)).map(m=>[m.name,[shade(m,"position"),shade(m,"normal"),shade(m,"color")]]));
const compact=(v)=>hash(JSON.stringify(v));
let res;
globalThis.self={postMessage(v){res=v}};
await import("../dist/js/territory-heritage-worker.js");
await self.onmessage({data:{grids}}); await self.onmessage({data:{id}});
assert.equal(res?.error,undefined);
assert.equal(res?.id,id);
const h=createHash("sha256");
for(const o of res.objects.filter(o=>o.name.startsWith("Carpintería y detalles del humedal")).sort((a,b)=>a.name.localeCompare(b.name))){
 const a=res.geometries[o.geometry].attributes.position.array;h.update(o.name).update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
}
const nativeDigest=digest(sim.group),workerDigest=h.digest("hex");assert.equal(nativeDigest,workerDigest);
const v=geo(atlasWood), inter=[];
const world=(i)=>{const a=v[i]-c.x,b=v[i+2]-c.z;return [a*co-b*si,v[i+1]-floor,a*si+b*co]};
const target=pts=>pts.every(([x,y,z])=>x>2.349&&x<2.432&&y>=-.003&&y<.418&&z>-1.148&&z<-.813);
const supported=[];
for(let i=0;i<v.length;i+=9){
 if(target([world(i),world(i+3),world(i+6)]))supported.push(...v.subarray(i,i+9));
 else inter.push(...v.subarray(i,i+9));
}
assert.equal(supported.length/9,P?36:0);
const own=Array.from({length:supported.length/3},(_,i)=>supported.slice(i*3,i*3+3))
 .map(([x,y,z])=>[(x-c.x)*co-(z-c.z)*si,y-floor,(x-c.x)*si+(z-c.z)*co]);
if(P){
 assert.ok(Math.abs(Math.min(...own.map(p=>p[1])))<.002);
 assert.ok(Math.max(...own.map(p=>p[1]))>.4125);
 assert.ok(Math.min(...own.map(p=>p[2]))>=-1.15 && Math.max(...own.map(p=>p[2]))<=-.81);
}
const notes={ filteredWood:hash(new Float32Array(inter)), extrema:own.length?[0,1,2].map(j=>[Math.min(...own.map(p=>p[j])),Math.max(...own.map(p=>p[j]))]):[],
 changed:P,rays,classicTrig:atlas.stats.triangles,
 classicLotes:atlas.stats.meshes,
 supportTris:geo(atlasWood).length/9,
 classicDigest:digest(atlas.group),nativeDigest,workerDigest,
 barriers:[sim.walkBarriers.length,hash(sim.walkBarriers)],
 classicBarriers:hash(sampleHeritageBarriers(atlas.group,heightAt)),
 untouched:compact(compareLocal(atlas.group)),nativeUntouched:compact(compareLocal(sim.group)),
 planta:atlas.stats.plantClumps,
 paths:atlas.excludedRoadIds,
 order:Object.keys(atlas.focuses),camera:atlas.focuses.fotges.point.toArray(),
 bounds:sim.group.getObjectByName("Carpintería y detalles del humedal").children.length,clsClaims:[...sim.claims[0].ids],
};
const frame=registerFrame(inv.places.find(p=>p.id===id),project);
const map=(x,z)=>{const [a,b]=local(x,z);return frame.world(a,b);};
const center=map(0,0),thfloor=th(center.x,center.z)+.16;
const coordinates=Object.fromEntries([
 ["centre",0,0,0],["opening",1.875,0,1.30],["support",2.39,.2075,-.98],
 ["eye",1.82,1.04,.98],["target",2.36,.24,-.98],["brace",2.39,.175,-.98]
].map(([n,x,y,z])=>{const [a,b]=local(x,z),g=map(x,z);return[n,{local:[x,y,z],territory:[g.x,thfloor+y,g.z],classic:[a,floor+y,b]}]}));
const eye=new Vector3(...coordinates.eye.classic), directions=[.10,.17,.27].map(y=>{
 const [x,z]=local(2.39,-.816);const t=new Vector3(x,floor+y,z), d=t.clone().sub(eye);return {len:d.length(),ray:new Raycaster(eye,d.normalize(),.01,2.4)};
});
const meshes=[]; atlas.group.traverse(o=>{if(o.isMesh&&batch(atlas.group).getObjectById(o.id))meshes.push(o)});
const hits=directions.map(({ray,len})=>{const hit=ray.intersectObjects(meshes,false)[0];return hit?{mesh:hit.object.name,delta:hit.distance-len}:null});
const obj=res.objects.find(o=>o.name==="Carpintería y detalles del humedal · woodDark");
console.log(JSON.stringify({coordinates,hits,woodWorker:{geometry:obj.geometry,objectId:obj.id, name:obj.name},nativeFloor:thfloor,classicFloor:floor}));
console.log(JSON.stringify(notes));
releaseModel(atlas.group);releaseModel(sim.group);
