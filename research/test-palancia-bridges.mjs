import assert from 'node:assert/strict';
import {test} from 'node:test';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const {setCrossingGrades,crossings}=await import('../dist/js/palancia-grades.js');
const {buildCrossings}=await import('../dist/js/palancia-bridges.js');
const {atlasProject}=await import('../dist/js/territory-heritage-catalog.js');
const {atlasToUtm}=await import('../dist/js/sagunto-urban-extension.js');
const {routePose}=await import('../dist/js/territory-traffic.js');
const root='dist/assets/territory/';
const {terrainSampler,project:toWorld}=await import('../dist/js/territory-coordinates.js');
const world=JSON.parse(fs.readFileSync(root+'world.json')),readGrid=g=>({...g,data:Int16Array.from(new Int16Array((new Uint8Array(fs.readFileSync(root+g.heights))).buffer))});
const regional=JSON.parse(fs.readFileSync(root+'atlas-relief/index.json')).map(g=>{
 const file=fs.readFileSync(root+g.file);
 const data=new Int16Array(new Uint8Array(file[0]===31?gunzipSync(file):file).buffer);
 for(let j=0;j<g.height;j++)for(let k=j*g.width+1,end=(j+1)*g.width;k<end;k++)data[k]+=data[k-1];
 return {...g,data};
});
const sh=terrainSampler({base:readGrid(world.terrain),detail:readGrid(world.terrain.detail),regional});

const survey=JSON.parse(fs.readFileSync('dist/assets/data/landscape-palancia.json')).sites[0].survey;
const bridges=buildCrossings({project:toWorld,heightAt:sh});
const tiles=['2_-2','3_-1','3_-2','8_-1','4_-1'].map(id=>JSON.parse(fs.readFileSync('dist/assets/network/'+id+'.json')));
const roads=tiles.flatMap(t=>t.roads);
const original=roads.map(({deck,...rest})=>JSON.stringify(rest));
const changed=tiles.flatMap(t=>[...setCrossingGrades(t.roads,sh,toWorld)]);
function floor(x,z,h){
 const ray=new T.Raycaster(new T.Vector3(x,h+1.6,z),new T.Vector3(0,-1,0),0,3.2);
 return ray.intersectObjects(bridges.group.children)[0]?.point.y;
}
test('Both physical projections use the five original profiles and the two western crossings',()=>{
 const atlas=buildCrossings({project:atlasProject,heightAt:(x,z)=>{const p=atlasToUtm(x,z);return sh(p.x,p.z);},ramps:true});
 for(const d of crossings){
  const entry=survey.bridges.find(r=>r.id===d.id);
  if(entry){
   assert.deepEqual(d.axis,entry.axis);
   assert.equal(d.spans,entry.spanCount);
  }else assert.ok(d.kind==='torres'||d.kind==='split');
  for(const set of [bridges,atlas]){
   const detail=set.details.find(b=>b.id===d.id);
   assert.ok(detail.minimumSupportClearance>.32);
   assert.equal(detail.deckStart,d.grade[0]);
   assert.equal(detail.deckEnd,d.grade[1]);
  }
 }
 for(const set of [bridges,atlas]){
  assert.equal(set.group.children.some(m=>m.name.includes('ciclista')),false);
  assert.equal(set.lamps.length,40);
  assert.equal(new Set(set.lamps.map(q=>q.key)).size,40);
  assert.ok(set.group.children.reduce((sum,m)=>sum+m.geometry.index.count/3,0)<35000);
  for(const m of set.group.children){
   const {position,normal}=m.geometry.attributes;
   assert.ok(position.array.every(Number.isFinite));
   assert.ok(normal.array.every(Number.isFinite));
   if(/ · (road|board|pavers)$/.test(m.name)){
    for(let i=0;i<normal.count;i++)assert.ok(normal.getY(i)>.85);
   }
  }
  const lamp=set.group.children.find(m=>m.userData.streetLuminaire);
  set.setNight(1);assert.ok(lamp.material.emissiveIntensity>2);
  set.setNight(0);assert.equal(lamp.material.emissiveIntensity,0);
 }
 atlas.dispose();
});
test('A complete sector or a tile cut has the same grade at all shared nodes and identical access flags',()=>{
 assert.equal(changed.length,17);
 const joins=new Map(changed.filter(r=>r.bridge).flatMap(r=>[[r.a,r.deck[0]],[r.b,r.deck.at(-1)]]));
 for(const [i,r] of roads.entries()){
  const {deck,...rest}=r;
  assert.ok(JSON.stringify(rest)===original[i]);
  if(joins.has(r.a))assert.ok(Math.abs(deck[0]-joins.get(r.a))<1e-8,r.id);
  if(joins.has(r.b))assert.ok(Math.abs(deck.at(-1)-joins.get(r.b))<1e-8,r.id);
 }
 const before=JSON.stringify(roads.map(r=>r.deck));
 for(const tile of tiles)setCrossingGrades(tile.roads,sh,toWorld);
 assert.ok(before===JSON.stringify(roads.map(r=>r.deck)));
});
test('The actual top at 1393 stations differs by less than 2 cm, including the end of the east cycleway',()=>{
 let checked=0;
 for(const r of changed.filter(r=>!['163690312','1093754832','87554149','1422472082','1422472080','1422472081'].includes(String(r.osm)))){
  const [a,b]=r.points;
  for(let i=1;i<200;i++){
   const t=i/200,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
   const y=r.deck[0]*(1-t)+r.deck[1]*t+.20;
   assert.ok(Math.abs(floor(x,z,y)-y)<.02,r.id+' '+i);
   assert.ok(Math.abs(bridges.heightAt(x,z)-y)<.02,r.id+' '+i);
   checked++;
  }
 }
 assert.equal(checked,1393);
});
test('Traffic on both lane offsets and the pedestrian path stays above the same final surface',()=>{
 for(const r of changed.filter(r=>(r.car||r.foot)&&r.bridge&&r.points.length===2&&r.osm!==163690312)){
  for(const sign of [-1,1]){
   const dir=a=>sign===1?a:a.slice().reverse();
   const path=dir(r.points),len=Math.hypot(path[1][0]-path[0][0],path[1][1]-path[0][1]);
   const edge={path,dist:[0,len],road:r,deck:dir(r.deck),len};
   for(let s=.35;s<len-.20;s+=1.3){
    const p=routePose(edge,s,r.car,sh);
    assert.ok(Math.abs(floor(p.x,p.z,p.y)-p.y)<.02,r.id+' '+s);
   }
  }
 }
});

const source=name=>{const f='dist/assets/data/'+name+'.json';return JSON.parse(fs.existsSync(f)?fs.readFileSync(f):gunzipSync(fs.readFileSync(f+'.gz')));};
const {utmToAtlas}=await import('../dist/js/sagunto-urban-extension.js');
const project=atlasProject;
const {createHeightSampler,buildTerrainGeometry}=await import('../dist/js/terrain.js');
const {createUrbanSurface}=await import('../dist/js/urban-surface.js');
const {createLandscapeWaterMask}=await import('../dist/js/landscape-environment.js');
const {registerLandscapes,createLandscapeHeritage,landscapeRoadExclusions}=await import('../dist/js/landscapes.js');
const byId={},catalog=[],tourOrder=[];
const records=registerLandscapes(['landscape-marjal','landscape-dunes','landscape-palancia'].map(source),catalog,byId,tourOrder);
const coords=(x,z)=>project(...utmToAtlas(x,z));
const layer=region=>{
 const data=source(region+'-cartography'),elevation=source(region+'-elevation'),water=source(region+'-water'),config=source('landscape-regions')[region],record=Object.values(records).find(r=>r.region===region),rawHeight=createHeightSampler(elevation),mask=createLandscapeWaterMask(water,project),ground=mask.groundHeight(rawHeight,region==="almarda"),excluded=landscapeRoadExclusions(record),cityData={...data,roads:data.roads.filter(r=>!excluded.has(String(r.osmId||r.id)))};
 const urban=createUrbanSurface({data:cityData,project,heightAt:ground,roadSampleStep:5});
 const terrain=buildTerrainGeometry(elevation,urban.groundHeight,[],{shape:config.shape,core:config.core,coreStep:config.coreStep,outerStep:config.outerStep});
 const heritage=createLandscapeHeritage(region,{heightAt:terrain.meshHeightAt,project,records,data});
 const site=heritage.sites[record.id];
 const h=(x,z)=>{const a=coords(x,z);return Number(terrain.meshHeightAt(a.x,a.z).toFixed(3))};
 return {terrain,data,water,mask,site,h,record,config,urban};
};
const river=layer('palancia');
const {drawAvenueTile}=await import('../dist/js/avenue-surface.js');
const plan=JSON.parse(gunzipSync(fs.readFileSync('dist/assets/territory/streets/sagunto.bin'))),cache=new Map();
function inspect(x,z,atlas=false,steps=64,banks=plan.river){
 const a=Math.floor(x/160),b=Math.floor(z/160),id=a+"_"+b,k=id+"/"+atlas+"/"+steps+"/"+!!banks;
 if(!plan.tiles[id])return null;
 const n=320,step=160/steps;
 if(!cache.has(k)){
  const [cells]=plan.tiles[id],base=atlas?.166:.206,frame=[160*a,160*b,1,0,0,1],origin=frame.slice(0,2);
  const h=atlas?river.h:sh;
  const grid=Float32Array.from({length:(steps+5)**2},(_,i)=>h(160*a+step*(i%(steps+5)-2),160*b+step*(Math.floor(i/(steps+5))-2)));
  cache.set(k,drawAvenueTile({size:160,grid,steps,frame,cells,layers:plan.layers,resolution:n,base,origin,atlas,banks}));
 }
 const {grid,mask}=cache.get(k),u=x-a*160,v=z-b*160,t=u/step,r=v/step,f=Math.floor(t),g=Math.floor(r),s=t-f,o=r-g,w=steps+1,j=g*w+f,h=grid[j],l=grid[j+w+1];
 const ht=o>=s?h+(l-grid[j+w])*s+(grid[j+w]-h)*o:h+(grid[j+1]-h)*s+(l-grid[j+1])*o;
 return [mask[Math.floor(v*2)*n+Math.floor(u*2)],ht]
}
const riverSteps=(a=3877,b=4130)=>{const pp=[];for(const r of roads.filter(s=>[1459615208,1124952329].includes(s.osm)))for(let i=1;i<r.points.length;i++){const [x0,z0]=r.points[i-1],[x1,z1]=r.points[i];const len=Math.hypot(x1-x0,z1-z0);for(let t=.5;t<len;t++){const x=x0+(x1-x0)*t/len,z=z0+(z1-z0)*t/len;if(x<a||x>b)continue;pp.push([x,z]);}}return pp;};

test('The two cycle lanes remain on the pavement and clear the bank in both terrain tiers',()=>{
  const stations=[...riverSteps(3530,3840),...riverSteps(3878,4130)];
  assert.equal(stations.length,592);
  for(const steps of [50,64])for(const atlas of [false,true]){
    let max=0,grade=0;
    for(const [x,z]of stations){
      const [m,y]=inspect(x,z,atlas,steps);
      assert.equal(m,174,'cycleway '+x+' '+z);
      max=Math.max(max,y-inspect(x,z,atlas,steps,null)[1]);
      grade=Math.max(grade,Math.abs(y-inspect(x+.9,z+.34,atlas,steps)[1]));
    }
    assert.ok(max>.95&&max<2.5);
    assert.ok(grade<.058);
  }
  cache.clear();
});

test('The Palancia crop uses the same three visits without a duplicate catalog record',async()=>{
  const {palanciaNeighbours}=await import('../dist/js/palancia-neighbours.js');
  const ids=['trinquet-municipal','ermita-sant-cristofol','alqueria-aigua-fresca'];
  const northVisits=new Map(ids.map(id=>[id,{record:source(id+'-catalog'),data:source(id+'-visit')}]));
  const {parts,monuments,buildings}=palanciaNeighbours({northVisits,heightAt:river.terrain.meshHeightAt,
    project,projectUtm:coords,compact:false,renderer:{northPortable:true}});
  assert.deepEqual(monuments.children.map(g=>g.userData.neighbour),ids);
  for(const {record} of northVisits.values())for(const key of record.buildingIds)assert.ok(parts.has(key));
  assert.ok(parts.has('733424509'));
  for(const group of [...buildings.children,...monuments.children]){
    const b=new T.Box3().setFromObject(group);
    assert.ok(b.max.y-b.min.y>2&&b.max.y-b.min.y<68,group.name);
    group.traverse(mesh=>{
      if(!mesh.geometry)return;
      assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
    });
  }
});

test('West crossing routes follow the grating, the canopy and the raised walk',async()=>{
 const {sidewalkEnds}=await import('../dist/js/palancia-grades.js');
 const ends=sidewalkEnds(changed);
 assert.deepEqual(ends.map(r=>r.points.length).sort(),[3,7]);
 for(const r of ends)assert.equal(r.deck.length,r.points.length);
 for(const r of changed.filter(r=>[1093754832,87554149,1422472080,1422472081,1422472082,163690312].includes(r.osm))){
  const {frame,spec}=bridges.frames[r.osm===163690312?5:6];
  for(let i=1;i<r.points.length;i++){
   const a=r.points[i-1],b=r.points[i];
   for(let j=1;j<=43;j++){
    const t=j/43,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
    const u=frame.station(x,z),margin=spec.trim||10;
    if(u<margin||u>frame.length-margin)continue;
    const y=r.deck[i-1]*(1-t)+r.deck[i]*t+.20;
    assert.ok(Math.abs(floor(x,z,y)-y)<.022,r.id+' '+u);
    assert.ok(Math.abs(bridges.heightAt(x,z)-y)<.022,r.id+' '+u);
   }
  }
 }
 for(const {spec,frame} of bridges.frames){
  if(['cycle','wood','canet'].includes(spec.kind))continue;
  for(const end of [0,frame.length]){
   const [x,z]=frame.location(end,0),y=frame.floor(end);
   for(const atlas of [false,true])for(const tier of [50,64]){
    const [mask,grade]=inspect(x,z,atlas,tier);
    if(!mask){assert.ok(spec.kind==='split'&&end!==0);continue;}
    const road=grade+(atlas?.166:.206)+.021;
    assert.ok(Math.abs(y-road)<.112,spec.kind+' '+y+' '+road);
   }
  }
 }
});

test('Blasco Estellés • six parts, garden boundary and finite school geometry',async()=>{
 const {createInfantSchool,infantSchoolBoundary,infantSchoolParts}=await import('../dist/js/sagunto-blasco.js');
 assert.equal(infantSchoolParts.size,6);
 assert.ok(infantSchoolBoundary(3470,-1208,.31));
 assert.ok(!infantSchoolBoundary(3470,-1216,.31));
 for(const projectUtm of [coords,(x,z)=>({x,z})])for(const compact of [false,true]){
  const m=createInfantSchool({compact,projectUtm,heightAt:()=>47});
  const g=m.geometry,{parts}=m.userData;
  assert.equal(g.index.count/3,Object.values(parts).reduce((a,b)=>a+b));
  assert.ok(parts.aulas>1300&&parts.vallado>500&&parts.portico>610);
  assert.ok(g.index.count/3<10000);
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
  const vertex=(v,i)=>v.fromBufferAttribute(g.attributes.position,g.index.getX(i));
  for(let k=0;k<g.index.count;k+=3){
   vertex(a,k);vertex(b,k+1);vertex(c,k+2);
   assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-14,'Degenerate '+k);
  }
  const box=new T.Box3().setFromObject(m);
  assert.ok(box.max.y>53&&box.max.y<54.3);
 }
});
