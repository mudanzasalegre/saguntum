import assert from 'node:assert/strict';
import {test} from 'node:test';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const T=await import('three');
const fs=await import('node:fs'),{gunzipSync}=await import('node:zlib');
const source=name=>{const f='dist/assets/data/'+name+'.json';return JSON.parse(fs.existsSync(f)?fs.readFileSync(f):gunzipSync(fs.readFileSync(f+'.gz')));};
const {utmToAtlas}=await import('../dist/js/sagunto-urban-extension.js');
const {atlasProject:project}=await import('../dist/js/territory-heritage-catalog.js');
const {createHeightSampler,buildTerrainGeometry}=await import('../dist/js/terrain.js');
const {createUrbanSurface}=await import('../dist/js/urban-surface.js');
const {createLandscapeWaterMask}=await import('../dist/js/landscape-environment.js');
const {registerLandscapes,createLandscapeHeritage,landscapeRoadExclusions}=await import('../dist/js/landscapes.js');
const byId={},catalog=[],tourOrder=[];
const records=registerLandscapes(['landscape-marjal','landscape-dunes','landscape-palancia'].map(source),catalog,byId,tourOrder);
const coords=(x,z)=>project(...utmToAtlas(x,z));
const layer=region=>{
 const data=source(region+'-cartography'),elevation=source(region+'-elevation'),water=source(region+'-water'),config=source('landscape-regions')[region],record=Object.values(records).find(r=>r.region===region),rawHeight=createHeightSampler(elevation),mask=createLandscapeWaterMask(water,project),ground=mask.groundHeight(rawHeight),excluded=landscapeRoadExclusions(record),cityData={...data,roads:data.roads.filter(r=>!excluded.has(String(r.osmId||r.id)))};
 const urban=createUrbanSurface({data:cityData,project,heightAt:ground,roadSampleStep:5});
 const terrain=buildTerrainGeometry(elevation,urban.groundHeight,[],{shape:config.shape,core:config.core,coreStep:config.coreStep,outerStep:config.outerStep});
 const heritage=createLandscapeHeritage(region,{heightAt:terrain.meshHeightAt,project,records,data});
 const site=heritage.sites[record.id];
 const h=(x,z)=>{const a=coords(x,z);return Number(terrain.meshHeightAt(a.x,a.z).toFixed(3))};
 return {terrain,data,water,mask,site,h,record,config,urban};
};

const {samplePublicDeck,heightOnPavement}=await import('../dist/js/territory-heritage-paving.js');
const {prepareLandscape,landscapeDetail}=await import('../dist/js/landscape-detail.js');
const {site,mask,terrain}=layer('almarda');
test('Mapped approaches and local boardwalks stand on real terrain and the registered cameras reach them',()=>{
 const deck=samplePublicDeck(site.group);
 assert.ok(deck.triangles>600);
 const frames=JSON.parse(fs.readFileSync('dist/assets/territory/visit-cameras.json'))['dunas-almarda'];
 for(const [id,v] of Object.entries(site.focuses)){
  const p=v.position;
  if(!p)continue;
  const camera=frames[id];
  const ray=new T.Raycaster(p,new T.Vector3(0,-1,0),0,10);
  const hits=ray.intersectObject(site.currentGroup,true);
  const height=Math.max(terrain.meshHeightAt(p.x,p.z),hits[0]?.point.y??-Infinity);
  assert.ok(p.y-height>1.5&&p.y-height<1.9,id+' at '+(p.y-height)+' m');
  assert.equal(!!mask.isWater(p.x,p.z),false,id);
  if(id==='casablanca')assert.ok(Math.abs(height-heightOnPavement(deck,p.x,p.z))<.015);
  assert.ok(p.distanceTo(new T.Vector3().fromArray(camera.wide.eye))<.001);
  assert.ok(p.distanceTo(new T.Vector3().fromArray(camera.portrait.eye))<.001);
  assert.ok(v.target.distanceTo(new T.Vector3().fromArray(camera.target))<.001);
 }
 assert.equal(site.walks.length,4);assert.ok(site.stats.additionalBoards>1000);
 assert.ok(site.stats.cover.length===5&&Math.min(...site.stats.cover)>300);
});
test('Every clump and stone inside the near radius survives changes of density, altitude and region',()=>{
 prepareLandscape(site);
 const density=landscapeDetail(site.group);
 const eye=site.focuses.pasarela.position,lookout=site.focuses.casablanca.position;
 const cx=Math.round(eye.x/40)*40,cz=Math.round(eye.z/40)*40;
 const inspect=()=>{
  const keys=new Set();let cost=0;
  site.group.traverse(o=>{
   if(!o.userData.territoryInstances)return;
   cost+=o.count*o.userData.territoryInstances[1];
   const p=o.instanceMatrix.array;
   for(let i=0;i<o.count;i++){
    const j=i*16,x=p[j+12],z=p[j+14];
    if(Math.hypot(x-cx,z-cz)>=200)continue;
    keys.add([o.id,p.subarray(j,j+16),o.instanceColor?.array.subarray(i*3,i*3+3)].join('/'));
   }
  });
  return {keys,cost};
 };
 const all=inspect();assert.ok(all.keys.size>9000);
 for(const q of [1,2,0,1]){
  density(800,1,0,0);density(6,q,lookout.x,lookout.z);density(4,q,eye.x,eye.z);
  const current=inspect();
  assert.ok(current.cost<.58*all.cost);
  assert.equal(current.keys.size,all.keys.size);
  for(const key of current.keys)assert.ok(all.keys.has(key));
 }
});
