import assert from 'node:assert/strict';
import fs from 'node:fs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const {wallFacets}=await import('../../dist/js/sagunto-evidenced-facade.js');
const {extendSaguntoUrban,utmToAtlas,atlasBridgeDecks,deckHeightAt}=await import('../../dist/js/sagunto-urban-extension.js');
const {saguntoPhotoSheets}=await import('../../dist/js/sagunto-north-terrain.js');
const {project}=await import('../../dist/js/territory-coordinates.js');
const {loadHeritageCatalog}=await import('../../dist/js/territory-heritage-catalog.js');
const {instantiateAtlasVisit}=await import('../../dist/js/territory-heritage-registry.js');
const {loadElevation,makeSampler}=await import('../../dist/js/territory-ground.js');
const assets='dist/assets/',read=p=>fs.readFileSync(assets+p),json=p=>JSON.parse(read(p));
globalThis.fetch=async url=>new Response(read(String(url).split('/assets/').pop()));
const faceInput={length:10,front:(u,y,depth)=>[u,y,depth],topLeft:6,topRight:7,ground:0,bottom:-.2,
 band:.75,openings:[{u:.5,sill:1,width:2,height:2,depth:.3,frame:.12,bars:4}]};
const cut=wallFacets(faceInput),blank=wallFacets({...faceInput,openings:[]});
function area(triangles){
 let n=0;
 for(const [a,b,c] of triangles)n+=Math.abs((b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]))/2;
 return n;
}
assert.equal(cut.openingCount,1);
assert(Math.abs(area(blank.out.wall)-area(cut.out.wall)-4)<1e-8,'Clear window opening, not a decal');
assert(cut.out.inset.flat().every(p=>p[2]===.3));
assert(cut.out.metal.length>=8);
assert.equal(wallFacets({...faceInput,openings:[{u:0,sill:1,width:2,height:2}]}).openingCount,0);

const world=json('territory/world.json'),geo=json('data/cartography.json');
const frame={minX:-1470,minZ:-1425,maxX:1570,maxZ:1095};
const expanded=await extendSaguntoUrban(geo,frame,world.sectors);
assert(expanded.counts.buildingParts>150&&expanded.counts.roads>35&&expanded.counts.decks>10);
assert.equal(new Set(expanded.geo.buildings.map(b=>b.id)).size,expanded.geo.buildings.length);
assert.deepEqual(expanded.geo.buildings.slice(0,geo.buildings.length),geo.buildings,'Existing buildings untouched');
assert.deepEqual(expanded.geo.roads.slice(0,geo.roads.length),geo.roads,'Existing roads untouched');
const oracle=expanded.geo.buildings[geo.buildings.length];
assert(oracle.source.startsWith('Atlas territorial'));
for(const [x,z] of [[3509.5,-1062],[2769.1,-1080],[4372,-1652],[2718,-1600]]){
 const p=project(...utmToAtlas(x,z));
 assert(Math.hypot(p.x-x,p.z-z)<.001,'Coordinate round trip');
}
const p=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const native=atlasBridgeDecks(expanded.decks,p);
assert(native.segments.length>15);
for(const d of native.segments){
 const x=(d.a.x+d.b.x)/2,z=(d.a.z+d.b.z)/2;
 assert(Math.abs(deckHeightAt(x,z,[d])-(d.ya+d.yb)/2)<1e-9);
}
assert.equal(deckHeightAt(10000,-10000,native.segments),-Infinity);
const imageList=saguntoPhotoSheets(json('territory/surface-photo/index.json').sheets,geo.bounds,frame);
assert(imageList.length>=10&&imageList.length<=40);
for(const sheet of imageList)assert(fs.existsSync(assets+'territory/surface-photo/'+sheet.file));
const heights=makeSampler(await loadElevation(world.terrain));
const catalog=await loadHeritageCatalog(project),counts={};
for(const id of ['trinquet-municipal','ermita-sant-cristofol','alqueria-aigua-fresca']){
 const built=await instantiateAtlasVisit(catalog.records[id],{project,heightAt:heights});
 const count=built.site.group.userData.evidencedOpenings;
 assert(count>=4,id+': opening dimensions must fit the actual walls');
 const geometries=[];
 built.group.traverse(o=>{if(o.isMesh)geometries.push(o.geometry);});
 assert(geometries.length>=12);
 assert(geometries.every(g=>g.attributes.position.array.every(Number.isFinite)));
 counts[id]=count;built.site.dispose();
}
console.log(JSON.stringify({retainedBuildings:geo.buildings.length,...expanded.counts,pnoaSheets:imageList.length,openings:counts}));
