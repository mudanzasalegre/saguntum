#!/usr/bin/env node
// Run from the repository root with Node 24. CANDIDATE=0 selects the old baseline.
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {registerHooks} from "node:module";
import {setTimeout as delay} from "node:timers/promises";
import {resolve} from "node:path";
import {registerThreeTestLoader} from "./three-test-loader.mjs";
const candidate=process.env.CANDIDATE!=="0";
const exactDir=process.env.EXACT_OVERLAY;
const changed=new Set(["territory-marjal-era-claim.js","landscape-marjal.js","territory-heritage.js"]);
registerThreeTestLoader();
if(candidate&&exactDir)registerHooks({load(url,ctx,next){const leaf=url.split("/").pop();
 if(!changed.has(leaf)||!url.includes("/dist/js/"))return next(url,ctx);
 return {source:readFileSync(resolve(exactDir,'js',leaf),"utf8"),shortCircuit:true,format:"module"};
}});
globalThis.matchMedia=()=>({matches:false});
globalThis.Worker=class{postMessage(){} terminate(){}};
globalThis.fetch=async input=>{const u=new URL(String(input),new URL("../dist/",import.meta.url));assert.equal(u.protocol,"file:");
 try{return new Response(readFileSync(u))} catch(e){if(e.code!=="ENOENT")throw e;return new Response("",{status:404})}};
const js=name=>import("../dist/js/"+name+".js");
const [{createBuildings},{createHeritage},{footprintGrid,touchesFootprint},{project},{loadElevation,makeSampler},claim,{heritageWorker},
 {buildHeritageModel,releaseModel},{loadHeritageCatalog},{progressiveRoute},T]=await Promise.all([
 js("territory-stream"),js("territory-heritage"),js("territory-collision"),js("territory-coordinates"),js("territory-ground"),
 js("territory-marjal-era-claim"),js("territory-heritage-loader"),js("territory-heritage-models"),js("territory-heritage-catalog"),js("atlas-render-policy"),import("three")
 ]);
const sha=value=>createHash("sha256").update(value).digest("hex");
const buffer=v=>Buffer.from(v.buffer,v.byteOffset,v.byteLength);
const read=name=>JSON.parse(readFileSync("./dist/assets/"+name));
const id="marjal-moros",alias="osm-1134646154",short="1134646154",roofName="Carpintería y detalles del humedal · les Fotges · woodRoof";
const world=read("territory/world.json"),sec=world.sectors.find(x=>x.id==="10_9"),grids=await loadElevation(world.terrain),heightAt=makeSampler(grids);
const rows=read("territory/"+sec.url).buildings.map(r=>{
 const xs=r.rings[0].map(p=>p[0]),zs=r.rings[0].map(p=>p[1]),bounds=[Math.min(...xs),Math.min(...zs),Math.max(...xs),Math.max(...zs)];return {...r,bounds,x:(bounds[0]+bounds[2])*.5,z:(bounds[1]+bounds[3])*.5};
});
const row=rows[0];assert.equal(rows.length,1);assert.equal(row.id,alias);assert.equal(row.usage,"roof");
const guide=read("data/marjal-visit.json"),stop=guide.stops.find(s=>s.id==="fotges");
assert.deepEqual(guide.stops.map(s=>s.id),["estany","pasarela","saladar","senillar","panoramica","fotges","era","ceacv"]);
assert.deepEqual(progressiveRoute("#marjal-moros/fotges"),{id,stop:"fotges",region:null});
const scene=new T.Scene(),error=[],h=await createHeritage({scene,renderer:null,heightAt,project,mobile:true,onError:e=>error.push(String(e))});
let stock;
globalThis.self={postMessage(v){stock=v;}};
await js("territory-building-worker");
await self.onmessage({data:{grids}});
await self.onmessage({data:{key:"10_9",url:new URL("../dist/assets/territory/b/10_9.json",import.meta.url).href}});
assert(!stock.error&&stock.result.rows.length===1&&stock.result.rows[0].id===alias);
const stockGeom=new T.BufferGeometry();
stockGeom.setAttribute("position",new T.BufferAttribute(stock.result.position,3));
stockGeom.setIndex(new T.BufferAttribute(stock.result.index.slice(),1));
const stockMesh=new T.Mesh(stockGeom,new T.MeshStandardMaterial());
// A flat, four-sided shelter has eight wall triangles and two roof
// triangles in the regional renderer. The original exporter made twelve.
const visibleCount=stock.result.index.length;
assert.equal(visibleCount,stock.result.rows[0].end-stock.result.rows[0].start);
assert.equal(visibleCount,candidate&&!exactDir?30:36);
// The mock Worker never replies to the unrelated skyline request. The
// production reader supports both gzip and a local JS decoder.
globalThis.document={baseURI:new URL('../dist/',import.meta.url).href};
const buildings=createBuildings({scene,world:{sectors:[sec]},grids:null,heritage:h});
buildings.group.add(stockMesh);
buildings.stream.live.set("10_9",{rows:stock.result.rows,footprints:footprintGrid(stock.result.rows),mesh:stockMesh,indices:stock.result.index,mask:null,detailChunks:[]});
const X=project(...stop.coordinate), probes=[[row.x,row.z],[X.x,X.z],[5382.51,4580.04],[5374,4575],[5380.31,4577.58]];
assert(touchesFootprint(...probes[0],.32,row.rings));const walks=()=>probes.map(p=>buildings.safeToWalk(...p));const walking=walks();
assert.deepEqual(walking,[false,false,true,true,true]);
const lookup=(id=alias,visual=true)=>h.isReplaced(id,row.x,row.z,row.rings,{visual});
const neighbours=["osm-1134646155","osm-11346461540","osm-1134646147-negative","cat-1134646154-extra",""];
const state=[];
const physicalRows=["10_10","9_8","9_9"].flatMap(k=>{try{return read("territory/b/"+k+".json").buildings}catch(e){if(e.code==="ENOENT")return [];throw e}});
assert(physicalRows.length>=3&&!physicalRows.some(r=>r.id===alias));
const otherMasks=()=>physicalRows.map(r=>{const ring=r.rings[0]; const xy=[0,1].map(i=>ring.reduce((s,p)=>s+p[i],0)/ring.length);
 return [r.id,h.isReplaced(r.id,...xy,r.rings),h.isReplaced(r.id,...xy,r.rings,{visual:false})];});
const others=[];
const check=(label,on)=>{assert.equal(lookup(),on,label);assert.equal(lookup(short),on,label+" bare");assert.equal(lookup(alias,false),false,label+" physical");assert(neighbours.every(n=>!lookup(n)&&!lookup(n,false)),label+" neighbors");
 assert(!h.isReplaced("",row.x,row.z),label+" no ring claim");
 assert.deepEqual(walks(),walking,label);buildings.changed();buildings.update(row.x,row.z,220,1);
 assert.equal(stockGeom.drawRange.count,on?0:visibleCount,label+" stock draw range");state.push([label,on,stockGeom.drawRange.count]);others.push([label,sha(JSON.stringify(otherMasks()))]);};
check("fallback cold",false);
h.setVisitStop(id,"fotges",X);h.update(X.x,X.z,60,id,2,null,true);
for(let retry=0;!h.stats.loaded.includes(id)&&retry<600;retry++)await delay(12);
assert(h.stats.loaded.includes(id),JSON.stringify(h.stats.failures));assert.deepEqual(error,[]);
assert.equal(h.stats.visit?.stop,"fotges");
const authored=h.group.getObjectByName(roofName);assert.equal(Boolean(authored),candidate);
check("mounted",candidate);
h.group.visible=false;check("Monuments off",false);
h.group.visible=true;check("Monuments on",candidate);
{
 const focusRoof=authored||h.group.getObjectByName("Carpintería y detalles del humedal · woodRoof");
 assert(focusRoof?.isMesh);const b=focusRoof.parent; focusRoof.visible=false;
 h.setVisitStop(id,"era",X);check("mesh hidden",false);
 focusRoof.visible=true; b.visible=false;
 h.setVisitStop(id,"fotges",X);check("carpentry hidden",false);
 b.visible=true;h.setVisitStop(id,"era",X);check("another Marjal stop",candidate);
 const a=focusRoof.geometry.attributes.position;
 focusRoof.geometry.deleteAttribute("position");
 h.setVisitStop(id,"fotges",X);check("missing roof geometry",false);
 focusRoof.geometry.setAttribute("position",a);
 h.setVisitStop(id,"era",X);check("roof restored",candidate);
}
h.clear();assert(!h.stats.loaded.includes(id));check("evicted",false);
buildings.stream.live.clear();buildings.dispose();h.dispose();
const inv=await loadHeritageCatalog(project);
const model=await buildHeritageModel(id,{...inv,project,heightAt,needed:()=>true});
const batch="Carpintería y detalles del humedal",oldName=batch+" · woodRoof";
const parts=model.group.getObjectByName(batch).children;
const n=parts.filter(o=>o.name===roofName||o.name===oldName);
assert.equal(n.length,1);assert.equal((n.find(o=>o.name===roofName)?.geometry.attributes.position.count||0)/3,candidate?12:0);
const serialTriangles=(mesh,atts)=>{
 const v=atts.position.array,length=v.length, out=[];
 for(let i=0;i<length;i+=9)out.push(["position","normal","color"].map(k=>buffer(atts[k].array.subarray(i,i+9)).toString("hex")).join(":"));
 return out;
};
const canonical=(meshes,selectRoof)=>sha(meshes.filter(([n])=>(n===roofName||n===oldName)===selectRoof)
 .flatMap(([name,a])=>serialTriangles(name,a).map(tri=>(selectRoof?oldName:name)+":"+tri)).sort().join("\n"));
const nativeMeshes=parts.map(o=>[o.name,o.geometry.attributes]);
const comparePolicy=n.map(o=>[o.material.color.getHex(),o.material.roughness,o.material.metalness,o.material.vertexColors,o.material.side]);
assert(comparePolicy.every(row=>JSON.stringify(row)===JSON.stringify(comparePolicy[0])));
let w;globalThis.self={postMessage(v){w=v;}};await js("territory-heritage-worker");
await self.onmessage({data:{grids}});await self.onmessage({data:{id}});
assert.equal(w?.error,undefined);assert.equal(w.id,id);
const workerMeshes=w.objects.filter(o=>o.name.startsWith(batch)).map(o=>[o.name,w.geometries[o.geometry].attributes]);
assert.deepEqual(nativeMeshes.map(([n])=>n).sort(),workerMeshes.map(([n])=>n).sort());
for(const key of [true,false])assert.equal(canonical(workerMeshes,key),canonical(nativeMeshes,key));
assert(!w.claims.some(c=>c.ids.has(short)));
if(candidate){
 globalThis.OffscreenCanvas=class{};globalThis.createImageBitmap=async()=>{throw new Error("No textures to reconstruct");};
 globalThis.Worker=class{postMessage(msg){if(msg.id)queueMicrotask(()=>this.onmessage({data:w}));}terminate(){}};
 const worker=heritageWorker(grids),unpacked=await worker.load(id);
 assert.equal(claim.fotgesVisualClaim(unpacked.group),alias);
 const sw=unpacked.group.getObjectByName(roofName);assert(sw?.isMesh);
 sw.visible=false;assert.equal(claim.fotgesVisualClaim(unpacked.group),null);
 sw.visible=true;assert.equal(claim.fotgesVisualClaim(unpacked.group),alias);
 assert.equal(claim.eraVisualClaim(unpacked.group),"osm-1134646161");
 assert.equal(claim.senillarVisualClaim(unpacked.group),"osm-1134646146");
 releaseModel(unpacked.group);worker.dispose();
}
console.log(JSON.stringify({candidate,state,others,actualNearby:physicalRows.length,walking,parts:parts.length,
 roof:canonical(nativeMeshes,true),rest:canonical(nativeMeshes,false), roofMat:comparePolicy,
 totalTri:parts.reduce((s,o)=>s+o.geometry.attributes.position.count/3,0),
 barriers:[model.walkBarriers.length,sha(buffer(model.walkBarriers))],deck:sha(JSON.stringify(model.publicDeck)),claims:model.claims.map(({ids,rings})=>[[...ids],rings])},null,2));
releaseModel(model.group);
