// Run from the project root. --write updates only Calvario's simulator cameras.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three');
const {createCivicHeritage}=await import('../../dist/js/heritage-civic.js');
const {createSacredHeritage}=await import('../../dist/js/heritage-sacred.js');
const {createMonuments}=await import('../../dist/js/monuments.js');
const {createUrbanSurface}=await import('../../dist/js/urban-surface.js');
const {createHeightSampler,buildTerrainGeometry}=await import('../../dist/js/terrain.js');
const {editorialSceneFrame}=await import('../../dist/js/editorial-visibility.js');
const {drawCalvarioMap}=await import('../../dist/js/calvario-map.js');
const {createCanvas}=await import(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/@napi-rs/canvas/index.js');
globalThis.document={createElement:()=>createCanvas(256,256),querySelector:()=>({checked:true})};
const json=filename=>JSON.parse(fs.readFileSync(filename,'utf8'));
const data=name=>json('dist/assets/data/'+name+'.json');
const guide=data('calvario-visit'),plan=data('calvario-plan'),cartography=data('cartography');
const landmarks=Object.fromEntries(data('landmarks').sites.map(site=>[site.id,site]));
const elevation=data('elevation'),heightAt=createHeightSampler(elevation);
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const common={data:cartography,heightAt,project,landmarks};
const civic=createCivicHeritage({...common,plazaVisit:data('plaza-mayor-visit'),plazaContext:data('plaza-mayor-context'),
 juderiaVisit:data('juderia-visit'),juderiaContext:data('juderia-context')});
const sacred=createSacredHeritage({...common,santaMariaVisit:data('santa-maria-visit'),santaMariaContext:data('santa-maria-context'),
 calvarioVisit:guide,calvarioContext:data('calvario-context')});
const monuments=createMonuments({...common,deferCastle:true,castleVisit:data('castle-visit'),theatreVisit:data('theatre-visit')});
const roads=new Set([...civic.excludedRoadIds,...sacred.excludedRoadIds,...monuments.castleRoadIds,...monuments.theatreRoadIds].map(String));
const patches=[...sacred.patches,...civic.patches];
const urban=createUrbanSurface({data:{...cartography,roads:cartography.roads.filter(r=>!roads.has(String(r.osmId||r.id)))},
 project,heightAt:(x,z)=>monuments.surfaceHeight(x,z,heightAt(x,z)),patches,exclusions:[...sacred.exclusions,...civic.exclusions],
 openPassageIds:new Set([...landmarks.juderia.osmIds.map(s=>s.split('/')[1]),...landmarks.juderia.secondaryGates.map(g=>String(g.id))]),
 collisionPolygons:Object.values(landmarks).filter(s=>s.id!=='juderia').map(s=>s.footprint.map(c=>project(...c)))});
const terrain=buildTerrainGeometry(elevation,urban.groundHeight,patches);
const visit=sacred.sites.calvario.userData.visit;
visit.bindGround(terrain.meshHeightAt);
const ids=guide.stops.map(s=>s.id);
assert.equal(ids.length,32);
assert.deepEqual(Object.keys(visit.focuses).sort(),[...ids].sort());
assert.deepEqual(plan.stops.map(s=>s.id).sort(),[...ids].sort());
assert.deepEqual(json('dist/assets/territory/visit-stops.json').calvario.stops.map(s=>s.id),ids);
for(const stop of guide.stops.filter(s=>s.stationNumber)){
 const xy=project(...stop.coordinate),focus=visit.focuses[stop.id];
 assert(Math.hypot(xy.x-focus.target.x,xy.z-focus.target.z)<.02);
}
for(const [selected,count] of [[null,18],[guide.featuredRoute.firstStop,14],['calvario-viacrucis',14]]){
 const canvas=createCanvas(640,440);
 const drawn=drawCalvarioMap(canvas,cartography,guide,{modelGeometry:plan,selected,heightAt,large:true});
 assert.equal(drawn.targets.length,count);
}
const source=fs.readFileSync('dist/js/app.js','utf8');
const start=source.indexOf('function preset(name,near=false){'),end=source.indexOf('\nfunction setShadowFraming()',start);
assert(start>=0&&end>start);
const preset=new vm.Script('('+source.slice(start,end)+')("calvario",false)');
function pose(stopId,width,height){
 return preset.runInNewContext({THREE,selected:'calvario',innerWidth:width,innerHeight:height,mobile:()=>width<=700,
  guidedIds:['calvario'],guidedVisit:()=>({stopId,model:visit}),points:sacred.points,pantalanIds:new Set(),excavation:null,
  castleFrame:()=>editorialSceneFrame(width,height,{collapsed:false,place:'calvario'})});
}
const round=n=>Number(n.toFixed(4)),vec=v=>v.toArray().map(round);
const frames={};
for(const id of ids){
 const wide=pose(id,1440,900),portrait=pose(id,390,844);
 assert(wide.target.equals(portrait.target));
 const target=wide.target;
 frames[id]={target:vec(target),ground:round(heightAt(target.x,target.z)),
  wide:{eye:vec(wide.position),fov:wide.fov},portrait:{eye:vec(portrait.position),fov:portrait.fov}};
}
const file='dist/assets/territory/visit-cameras.json',catalog=json(file);
if(process.argv.includes('--write')){
 const raw=fs.readFileSync(file,'utf8'),label='"calvario":',key=raw.indexOf(label);
 assert(key>=0&&key===raw.lastIndexOf(label));
 const start=key+label.length;
 assert.equal(raw[start],'{');
 let cursor=start,depth=0;
 do{const ch=raw[cursor++];if(ch==='{')depth++;if(ch==='}')depth--;}while(depth&&cursor<raw.length);
 assert.deepEqual(JSON.parse(raw.slice(start,cursor)),catalog.calvario);
 fs.writeFileSync(file,raw.slice(0,start)+JSON.stringify(frames)+raw.slice(cursor));
}else assert.deepEqual(catalog.calvario,frames);
console.log('32 paradas, 64 cámaras territoriales y dos lecturas del plano verificadas.');
