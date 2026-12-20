import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {test} from 'node:test';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const fs=await import('node:fs'),{gunzipSync}=await import('node:zlib');
const source=name=>{const f='dist/assets/data/'+name+'.json';return JSON.parse(fs.existsSync(f)?fs.readFileSync(f):gunzipSync(fs.readFileSync(f+'.gz')));};
const {utmToAtlas,insideRing}=await import('../dist/js/territory-coordinates.js');
const {atlasProject:project}=await import('../dist/js/territory-heritage-catalog.js');
const {createHeightSampler,buildTerrainGeometry}=await import('../dist/js/terrain.js');
const {createUrbanSurface}=await import('../dist/js/urban-surface.js');
const {createLandscapeWaterMask}=await import('../dist/js/landscape-environment.js');
const {inPortBounds,portMeshOptions}=await import('../dist/js/port.js');
const {seaAreas}=await import('../dist/js/puerto-mar-data.js');
const geos=source('port-cartography'),elevation=source('port-elevation'),rawHeight=createHeightSampler(elevation);
const mask=createLandscapeWaterMask({surfaces:seaAreas},project);
const at=(x,z)=>{const a=project(...utmToAtlas(x,z));return [a.x,a.z]};

const {portEdge,portWater}=await import('../dist/js/puerto-mar.js');
const {createCoastPier}=await import('../dist/js/coast-pier.js');
const records=Object.fromEntries(source('coast-pier').sites.map(s=>[s.id,s]));
const contextData=source('pantalan-context');
const edge=portEdge({project,records,heightAt:rawHeight,geo:geos,contextData});
const urban=createUrbanSurface({data:{...geos,roads:edge.roads},project,heightAt:rawHeight});
const terrain=buildTerrainGeometry(elevation,urban.groundHeight,[],portMeshOptions);

test('The overlap between Puerto and the sea follows the corrected open-water polygons in the simulator',()=>{
 const world=JSON.parse(fs.readFileSync('dist/assets/territory/world.json')).water;
 assert.equal(mask.surfaces.length,3);
 assert.ok(Math.abs(mask.surfaces.reduce((s,p)=>s+p.areaM2,0)-2847629.6)<2);
 const shore=portWater(geos.coastlines).coastline;
 assert.ok(shore.length>100);
 const from=shore.findIndex(p=>p[0]===-.2060287&&p[1]===39.6521423);
 assert.ok(from>=0);
 assert.deepEqual(shore[from+1],[-.2060152,39.652225],'Skip the elevated walkway when drawing the surf');
 let count=0;
 for(let x=7900;x<10700;x+=26.5)for(let z=20;z<3510;z+=27.5){
   const p=at(x,z);
   if(!inPortBounds(...p,2))continue;
   const wet=world.some(q=>insideRing(x,z,q.outer)&&!(q.holes||[]).some(h=>insideRing(x,z,h)));
   assert.equal(mask.isWater(...p),wet,[x,z].join(','));
   if(wet)count++;
 }
 assert.ok(count>3600);
 for(const p of records['pantalan-maritimo'].survey.preservedSupports){
   const {x,z}=project(...p.coordinate);
   assert.equal(edge.pier.stations.includes(p.station),inPortBounds(x,z,10));
   if(inPortBounds(x,z,10))assert.ok(mask.isWater(x,z),String(p.station));
 }
});

test('The port retains the present promenade and lookout intact beside the preserved supports',()=>{
 const coast=createCoastPier({heightAt:rawHeight,project,records}),paseo=coast.sites['pantalan-paseo'];
 const [current,archive]=edge.pier.group.children;
 assert.equal(archive.visible,false);
 assert.equal(archive.children.length,0);
 assert.equal(edge.pier.stations.length,15);
 assert.ok(current.visible);
 const signature=g=>{
   g.updateWorldMatrix(true,true);
   const hash=createHash('sha256');let total=0;
   g.traverseVisible(o=>{
     if(!o.isMesh)return;
     hash.update(JSON.stringify([o.matrixWorld.toArray(),o.userData.component,o.userData.materialKind]));
     const geo=o.geometry;
     for(const a of Object.values(geo.attributes))hash.update(a.array);
     if(geo.index)hash.update(geo.index.array);
     total+=(geo.index||geo.attributes.position).count/3;
   });
   assert.ok(total>190000);
   return hash.digest('hex');
 };
 assert.equal(signature(current),signature(paseo.currentGroup));
 assert.ok(paseo.historicalGroup.children.length>0);
 coast.dispose();
});

test('The harbour opens to the sea without changing any road or foot heights on land',()=>{
 const samples=mask.surfaces.flatMap(s=>s.outer.map(p=>[p,terrain.meshHeightAt(p.x,p.z)]));
 const g=terrain.geometry;
 function obstructed(){
   let covered=0;
   const p=g.attributes.position,index=g.index.array;
   for(let i=0;i<index.length;i+=3){
     const a=index[i],b=index[i+1],c=index[i+2];
     const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
     const s=mask.surfaceAt(x,z);
     if(!s)continue;
     const y=(p.getY(a)+p.getY(b)+p.getY(c))/3;
     if(y<=s.levelM)continue;
     covered+=Math.abs((p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))-(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a)))*.5;
   }
   return covered;
 }
 const before=obstructed();
 const heritage={exclusions:[],vegetationExclusions:[],excludedIds:new Set(),group:new T.Group()};
 const sea=edge.attach({...terrain,mesh:{geometry:g}},heritage,false,true);
 const after=obstructed();
 assert.ok(before>10000&&after<1,[before,after]);
 for(const [p,h]of samples)assert.equal(terrain.meshHeightAt(p.x,p.z),h);
 assert.ok(g.attributes.normal.array.every(Number.isFinite));
 assert.ok(sea.stats.bed.vertices<33000);
 assert.equal(heritage.excludedIds.size,14);
 assert.equal(geos.roads.length-edge.roads.length,10);
 assert.equal(edge.roads.filter(r=>r.contextRemainder).length,2);
 for(const id of contextData.excludedBuildingIds)assert.ok(heritage.excludedIds.has(id));
 for(const mode of ['day','golden']){sea.setLight(mode);sea.invalidate();sea.update(.016);}
 sea.dispose();sea.dispose();
 assert.equal(sea.group.visible,false);
});


const {harbour,quayAxes,dockParts}=await import('../dist/js/puerto-darsena.js');
const {halls}=await import('../dist/js/puerto-darsena-data.js');
const {coastMeshOptions}=await import('../dist/js/coast.js');
const {createWaterMask}=await import('../dist/js/coast-environment.js');

test('Dry yards, cranes, jetties and hulls follow the same OSM side of the waterline in both detail settings',()=>{
 const water=JSON.parse(fs.readFileSync('dist/assets/territory/world.json')).water[0].outer;
 for(const geo of [geos,source('coast-cartography')]){
   const ids=new Set(geo.buildings.map(r=>r.id));
   for(const id of dockParts)assert.ok(ids.has(id)&&!contextData.excludedBuildingIds.includes(id),id);
 }
 assert.equal(dockParts.size,67);
 for(const compact of [false,true]){
   const {group,stats,walkTop}=harbour({projectUtm:(x,z)=>({x,z}),heightAt:(x,z)=>rawHeight(...at(x,z)),compact});
   assert.deepEqual([stats.halls,stats.huts,stats.bollards,stats.defences,stats.containers,stats.coils],[29,38,143,115,199,613]);
   assert.deepEqual([stats.cranes.length,stats.ships.length,stats.lamps.length],[5,13,15]);
   assert.ok(stats.meshes<=8&&stats.triangles<(compact?129000:187000));
   for(const {corners,centre} of stats.ships){
     for(const [x,z]of [...corners,centre]){
       assert.ok(insideRing(x,z,water));
       assert.equal(walkTop(x,z),-Infinity);
     }
   }
   for(const [x,z]of [...stats.lamps,...stats.cranes.map(c=>c.base)]){
     assert.ok(!insideRing(x,z,water)&&Number.isFinite(walkTop(x,z)),[x,z].join(','));
     for(const [,,,,loop]of halls)assert.ok(!insideRing(x,z,loop),'Free standing at '+[x,z]);
   }
   for(const mesh of group.children){
     for(const attribute of Object.values(mesh.geometry.attributes))assert.ok(attribute.array.every(Number.isFinite));
   }
   for(const q of quayAxes.slice(0,3))for(let i=8;i<q.L-8;i+=3.5){
     assert.ok(walkTop(...q.at(i,-2))>3);
     assert.equal(walkTop(...q.at(i,2)),-Infinity);
   }
 }
});

test('The three Atlas ground grids stay below the concrete, even at diagonals on the fishing quay',()=>{
 const el=source('coast-elevation'),ch=createHeightSampler(el);
 const marine=createWaterMask(source('coast-water'),project);
 const grid=options=>buildTerrainGeometry(el,marine.groundHeight(ch),[],{...coastMeshOptions,...options});
 for(const [m,s,name]of [[terrain,rawHeight,'puerto'],[grid({}),ch,'costa'],[grid({coreStep:9,outerStep:24}),ch,'phone']]){
   const {group}=harbour({projectUtm:(x,z)=>project(...utmToAtlas(x,z)),heightAt:s,meshHeightAt:m.meshHeightAt,compact:name==='phone'});
   const g=group.children[0].geometry,p=g.attributes.position,ix=g.index.array;
   let area=0,missed=0,n=0;
   for(let j=0;j<ix.length;j+=3){
     const a=ix[j],b=ix[j+1],c=ix[j+2];
     const size=Math.abs((p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))-(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a)))/2;
     for(const [u,v,w] of [[1/3,1/3,1/3],[.8,.1,.1],[.1,.8,.1],[.1,.1,.8]]){
       const x=p.getX(a)*u+p.getX(b)*v+p.getX(c)*w,z=p.getZ(a)*u+p.getZ(b)*v+p.getZ(c)*w,y=p.getY(a)*u+p.getY(b)*v+p.getY(c)*w;
       area+=size/4;n++;
       if(y-m.meshHeightAt(x,z)<.003)missed++;
     }
   }
   assert.ok(n>101000&&Math.abs(area-340989)<1,name);
   assert.equal(missed,0,name);
 }
});
