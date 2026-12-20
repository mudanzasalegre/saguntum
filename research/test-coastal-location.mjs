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
 const data=source(region+'-cartography'),elevation=source(region+'-elevation'),water=source(region+'-water'),config=source('landscape-regions')[region],record=Object.values(records).find(r=>r.region===region),rawHeight=createHeightSampler(elevation),mask=createLandscapeWaterMask(water,project),ground=mask.groundHeight(rawHeight,true),excluded=landscapeRoadExclusions(record),cityData={...data,roads:data.roads.filter(r=>!excluded.has(String(r.osmId||r.id)))};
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

const {channelBed,channelReaches,channelsInTile,tidalSheet,releaseTidalSheet}=await import('../dist/js/channel-bed.js');
const {channels}=await import('../dist/js/coastal-channels-data.js');
const {rampToQueralt}=await import('../dist/js/queralt-access.js');
const {moncofaFront,emitMoncofa}=await import('../dist/js/almarda-moncofa.js');
const projected=channelReaches(project);
const area=({points})=>points.reduce((s,p,i)=>{
 const b=points[(i+1)%points.length];return s+(p.x*b.z-b.x*p.z)*.5;
},0);
const amount=reach=>reach.cells.reduce((n,c)=>n+area(c),0);
test('The Atlas cuts both banks without changing the route sampler or placing galleries on water',()=>{
 const top=terrain.geometry.attributes.position,anchors=[];
 for(const r of projected)for(const {points} of r.cells){
  for(const p of points)anchors.push([p,terrain.meshHeightAt(p.x,p.z)]);
 }
 const cut=channelBed(terrain.geometry,projected);
 assert.ok(cut.vertices<5200&&cut.cut<800);
 const wet=mask.surfaces.filter(s=>s.channel);
 assert.equal(wet.length,2);
 assert.ok(Math.abs(cut.wetArea-wet.reduce((n,s)=>n+s.areaM2,0))<.035);
 for(const [p,h]of anchors)assert.equal(terrain.meshHeightAt(p.x,p.z),h);
 assert.ok(terrain.geometry.attributes.position.array.subarray(0,top.array.length).every((n,i)=>n===top.array[i]));
 assert.ok(terrain.geometry.attributes.normal.array.every(Number.isFinite));
 for(const r of projected){
  const view=site.focuses[r.id];
  assert.ok(Math.hypot(...view.offset)<65&&view.offset[1]>14);
  assert.equal(view.bounds,null);
 }
 assert.equal(site.stats.shore.outlets.garden.pergolaBays,5);
 assert.ok(site.stats.shore.outlets.bridge.length>5.5);
 assert.ok(site.stats.shore.outlets.caseta.ridge-site.stats.shore.outlets.caseta.base<6.5);
});
test('Only near coastal tiles acquire a bed. All channel samples see the continuous sheet from above',()=>{
 const expected=[2248,1475];
 assert.equal(channelsInTile(3500,-700,600,600,150).length,0);
 const material=new T.MeshBasicMaterial({side:T.DoubleSide});
 const cast=new T.Raycaster(),down=new T.Vector3(0,-1,0);
 for(const [i,[x,z]] of [[10100,-4900],[10700,-6100]].entries()){
  assert.equal(channelsInTile(x,z,600,600,24).length,0);
  for(const div of [60,150]){
   const reaches=channelsInTile(x,z,600,600,div),[r]=reaches;
   assert.equal(reaches.length,1);assert.equal(r.id,channels[i].id);
   assert.equal(Math.round(amount(r)),expected[i]);
   const g=new T.PlaneGeometry(600,600,div,div).rotateX(-Math.PI/2).translate(x+300,0,z+300);
   const p=g.attributes.position,uv=g.attributes.uv;
   const h=(x,z)=>2.41-.002*x+.0001*z+22;
   for(let j=0;j<p.count;j++)p.setY(j,h(p.getX(j),p.getZ(j)));
   const cut=channelBed(g,reaches);
   assert.ok(cut.vertices<5500&&Math.abs(cut.wetArea-amount(r))<.001);
   const pos=g.attributes.position;
   assert.equal(pos.count,g.attributes.uv.count);
   assert.ok(g.index.array.every(a=>a>=0&&a<pos.count));
   assert.ok(pos.array.subarray(0,p.array.length).every((n,i)=>n===p.array[i]));
   assert.ok(g.attributes.uv.array.subarray(0,uv.array.length).every((n,i)=>n===uv.array[i]));
   for(let j=p.count;j<pos.count;j++){
    const current=pos.getY(j);
    assert.ok(Math.abs(current-h(pos.getX(j),pos.getZ(j)))<.00001||Math.abs(current-r.levelM+r.depthM)<.00001);
   }
   const land=new T.Mesh(g,material),sheet=tidalSheet(reaches);
   for(const c of r.cells){
    const centre=c.points.reduce((v,p)=>v.add(new T.Vector3(p.x*.25,1.5,p.z*.25)),new T.Vector3());
    for(const a of c.points.slice(0,2)){
     const eye=centre.clone().lerp(new T.Vector3(a.x,6,a.z),.74);
     cast.set(eye,down);
     const [water]=cast.intersectObject(sheet),[bottom]=cast.intersectObject(land);
     assert.ok(water&&bottom&&bottom.point.y<water.point.y-.6);
    }
   }
   let disposed=0;
   for(const item of [sheet.material,sheet.material.normalMap,sheet.geometry])item.addEventListener('dispose',()=>disposed++);
   releaseTidalSheet(sheet);assert.equal(disposed,3);g.dispose();
  }
 }
 material.dispose();
});
test('Mapped pedestrian deck joins the two existing approaches with no change to access or connectivity',()=>{
 const {roads}=JSON.parse(fs.readFileSync('dist/assets/network/10_-6.json'));
 const before=JSON.stringify(roads.map(({deck,...rest})=>rest));
 const path=id=>roads.find(r=>r.id===id+':0');
 const deck=path(1155294551).deck.slice();
 rampToQueralt(roads,()=>1.99);rampToQueralt(roads,()=>1.99);
 assert.deepEqual(deck,path(1155294551).deck);
 for(const [i,id]of [1155294549,1155294550].entries()){
  const r=path(id);
  assert.equal(r.deck[0],1.99);assert.equal(r.deck.at(-1),deck[i]);
  assert.equal(r.deck.length,r.points.length);
 }
 assert.equal(JSON.stringify(roads.map(({deck,...rest})=>rest)),before);
});
test('The five Moncofa plots keep six individual fronts on both coordinate grids',()=>{
 const atlas=source('almarda-cartography').buildings;
 const fsPath='dist/assets/territory/b/21_-12.json';
 const town=JSON.parse(fs.readFileSync(fsPath)).buildings;
 for(const rows of [town,atlas]){
  const types=[];
  for(const row of rows.filter(r=>/^cat-100(840[1-4]|9101)YK4010N_part1-0$/.test(r.id))){
   const p=row.rings?.[0]??row.coordinates.slice(0,-1).map(ll=>{const a=project(...ll);return [a.x,a.z];});
   const sign=Math.sign(p.reduce((s,[x,z],i)=>{const [u,v]=p[(i+1)%p.length];return s+x*v-z*u;},0));
   for(let i=0;i<p.length;i++){
    const a=p[i],b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    const kind=moncofaFront(row.id,dz*sign/l,-dx*sign/l,l);if(!kind)continue;
    types.push(kind);
    const result=emitMoncofa({kind,a,b,sign,heightAt:()=>1.95,roofAt:()=>5.7,emit(q,tint){
      assert.ok(tint&&q.length===4&&q.flat().every(Number.isFinite));
    }});
    assert.ok(result.faces>50,kind);
   }
  }
  assert.deepEqual(types.sort(),['canal','corner','garage','green','porch','white']);
 }
});

test('Lagoon edges follow the concave water polygons and exclude all islands without moving the visitor',async ()=>{
 const {lagoonReaches}=await import('../dist/js/channel-bed.js');
 const {terrain,mask}=layer('marjal');
 const reaches=lagoonReaches(mask.surfaces);
 assert.equal(reaches.length,9);
 assert(!reaches.some(r=>r.id.includes('14371582')));
 const samples=[];
 for(const r of reaches){
   const source=mask.surfaces.find(s=>s.id===r.id);
   assert.ok(Math.abs(amount(r)-source.areaM2)<.01,'Keep the islands of '+r.id);
   for(const p of source.outer)samples.push([p,terrain.meshHeightAt(p.x,p.z)]);
 }
 const g=terrain.geometry;
 function obstructed(){
   let covered=0;
   const p=g.attributes.position,index=g.index.array;
   for(let i=0;i<index.length;i+=3){
     const a=index[i],b=index[i+1],c=index[i+2];
     const x=(p.getX(a)+p.getX(b)+p.getX(c))/3,z=(p.getZ(a)+p.getZ(b)+p.getZ(c))/3;
     const s=mask.surfaceAt(x,z);
     if(!s||s.kind!=='lagoon')continue;
     const y=(p.getY(a)+p.getY(b)+p.getY(c))/3;
     if(y<=s.levelM)continue;
     covered+=Math.abs((p.getX(b)-p.getX(a))*(p.getZ(c)-p.getZ(a))-(p.getZ(b)-p.getZ(a))*(p.getX(c)-p.getX(a)))*.5;
   }
   return covered;
 }
 const before=obstructed();
 const result=channelBed(g,reaches);
 const after=obstructed();
 assert.ok(before>800&&after<1,[before,after]);
 for(const [p,h]of samples)assert.equal(terrain.meshHeightAt(p.x,p.z),h);
 assert.ok(result.vertices<42000&&result.cut<9500);
 assert.ok(g.attributes.normal.array.every(Number.isFinite));
});
