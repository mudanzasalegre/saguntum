import {baselineModule,T,assert,js,report,doc,height} from './world.mjs'
globalThis.matchMedia=()=>({matches:false})
T.TextureLoader.prototype.load=function(url){return new T.Texture()}
const {project}=await js('territory-coordinates')
globalThis.document={createElement(type){
 assert.equal(type,'canvas')
 return {getContext(){return {fillRect(){},beginPath(){},lineTo(){},moveTo(){},closePath(){},fill(){},stroke(){},arc(){},drawImage(){},strokeRect(){},createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}},putImageData(){}}}}
}}

// Geometry and ownership only. Canvas drawing operations are not sampled.
const {createNetwork}=await js('territory-network');
const {createSectorStreets}=await js('puerto-dormida-ground');
const {createCity}=await js('city');
const original=await baselineModule('city');
const {createUrbanSurface}=await js('urban-surface');
const {atlasToUtm}=await js('sagunto-urban-extension');
const {majorLevelWays,classicCrossingPlan,createCrossingSurvey}=await js('sagunto-crossing-survey');
const {classic,major,conqueridor}=await js('sagunto-crossing-survey-data');
const {loadStreetFronts}=await js('territory-street-fronts');
const data=doc('network/3_-1.json'),index=doc('network/index.json');
const sector=index.tiles.find(t=>t.id==='3_-1'),fronts=await loadStreetFronts(sector);
const summary={territory:[],classic:[],guards:[]};
function verify(group,mesh,mode){
  const read=g=>{
    const p=g.attributes.position,profile=g.attributes.streetProfile,idx=g.index;
    const seq=idx?.array||Array.from({length:p.count},(_,i)=>i);
    const out=[];
    for(let i=0;i<seq.length;i+=3){
      const ids=[seq[i],seq[i+1],seq[i+2]];
      if(mode&&profile&&!ids.every(v=>profile.getX(v)===0&&profile.getW(v)===mode))continue;
      out.push(ids.map(v=>[p.getX(v),p.getZ(v),p.getY(v)]));
    }
    return out;
  };
  const det=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
  const top=(facets,p)=>{
    let y=-Infinity;
    for(const [a,b,c] of facets){
      const d=det(a,b,c);
      if(Math.abs(d)<1e-10)continue;
      const s=det(p,b,c)/d,t=det(a,p,c)/d,u=1-s-t;
      if(Math.min(s,t,u)>-.000001)y=Math.max(y,s*a[2]+t*b[2]+u*c[2]);
    }
    return y;
  };
  const support=read(mesh.geometry),sampled=[];
  const bands=group.children.map(g=>{
    const cuts=read(g.geometry);let total=0;
    for(const [a,b,c] of cuts){
      const d=-det(a,b,c)/2;
      assert(d>1e-10);total+=d;
      const mid=a.map((v,i)=>(v+b[i]+c[i])/3);
      const gap=mid[2]-top(support,mid);
      assert(Math.abs(gap-.006)<.00025,JSON.stringify({name:g.name,mid,gap}));
      sampled.push(gap);
    }
    return {area:total,triangles:cuts.length,opacity:g.material.opacity,seam:g.userData.sourceMissingArea};
  });
  return {id:group.userData.replaces[0],bands,minGap:Math.min(...sampled),maxGap:Math.max(...sampled)};
}

for(const compact of [false,true]){
  const heritage={group:new T.Group(),stats:{loaded:[]},isReplaced:()=>false,ownsVegetation:()=>false,ownsFurniture:()=>false,maskRoadMaterial(){},walkSurface:()=>null};
  const scene=new T.Scene(),network=createNetwork({scene,index:{...index,tiles:[sector]},heightAt:height,heritage,mobile:compact});
  const streets=createSectorStreets({projectUtm:(x,z)=>({x,z}),heightAt:height,region:'sagunto',compact});
  network.streets.add(streets);
  const tile=await network.stream.load(sector),survey=tile.crossingSurvey;
  assert.equal(survey?.owns.size,3);
  assert(![...survey.owns].some(q=>q.id===13656764172));
  assert(tile.palosCrossing&&tile.benifairoCrossing&&tile.romaCrossings);
  tile.refresh(3294,-828,2,'first');survey.refresh(3294,-828,2,'first');
  const reserve=tile.vg.getObjectByName('Conqueridor · reserva'),fallback=tile.vg.getObjectByName('Terol · Capità Pallarés · reserva');
  const group=id=>tile.vg.children.find(g=>g.userData.replaces?.includes(id));
  const terol=group(13656764191),quartell=group(13656764178);
  assert(!reserve.visible);assert(!fallback.visible);assert(terol.visible);assert.equal(terol.children.length,3);
  assert.equal(quartell.children.length,5);assert(quartell.children.every(g=>g.visible));
  const road=tile.rg.children[0];
  const stats={compact,terol:verify(terol,road,8),quartell:verify(quartell,road,9)};
  summary.territory.push(stats);
  const paint=streets.children[0].getObjectByName('paint'),surface=streets.children[0].getObjectByName('asphalt');
  for(const g of [paint,surface]){
    g.visible=false;survey.refresh();
    assert(reserve.visible);assert.equal(reserve.children[0].count,5);
    g.visible=true;survey.refresh();assert(!reserve.visible);
    g.material.visible=false;survey.refresh();assert(reserve.visible);
    g.material.visible=true;survey.refresh();assert(!reserve.visible);
    g.geometry.setDrawRange(0,0);survey.refresh();assert(reserve.visible);
    g.geometry.setDrawRange(0,Infinity);survey.refresh();assert(!reserve.visible);
  }
  heritage.ownsFurniture=(x,z)=>Math.hypot(x-3294.08,z+828.19)<2.4;
  survey.refresh(3294,-828,2,'second');assert(!terol.visible&&fallback.visible);
  heritage.ownsFurniture=()=>false;
  const originalCoverage=network.avenues.covers;
  network.avenues.covers=(x,z)=>Math.hypot(x-3302.94,z+981.2)<.15;
  survey.refresh();assert(terol.visible&&!fallback.visible);assert(quartell.children.every(q=>!q.visible));
  network.avenues.covers=originalCoverage;survey.refresh();assert(quartell.children.every(q=>q.visible));
  const changes={data,sectorId:sector.id,fronts,road,streets:network.streets,heritage,avenues:network.avenues,parent:new T.Group(),buildFallback:()=>()=>{}};
  assert.equal(createCrossingSurvey({...changes,sectorId:'4_-1'}),null);
  const doubled={...data,objects:[...data.objects,...[...survey.owns]]};
  assert.equal(createCrossingSurvey({...changes,data:doubled}),null);
  const noFront=createCrossingSurvey({...changes,fronts:null});
  assert.equal(noFront.owns.size,1);assert.equal([...noFront.owns][0].id,conqueridor.object.id);noFront.dispose();
  const absent=createCrossingSurvey({...changes,road:new T.Mesh(new T.BufferGeometry())});
  assert.equal(absent.owns.size,1);absent.dispose();
  const materials=new Set([...terol.children,...quartell.children].map(m=>m.material));
  let dropped=0,geometryDrops=0;
  for(const m of materials)m.addEventListener('dispose',()=>dropped++);
  for(const m of [...terol.children,...quartell.children])m.geometry.addEventListener('dispose',()=>geometryDrops++);
  network.stream.drop(tile);
  assert.equal(dropped,4);assert.equal(geometryDrops,8);
  assert(!tile.rg.parent&&!tile.vg.parent);
  network.dispose();
}

const base=doc('data/cartography.json.gz');
const projectClassic=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const ground=(x,z)=>{let p=atlasToUtm(x,z);return height(p.x,p.z);};
const plan={...base,buildings:[],roads:base.roads.filter(r=>[...classic.roads,...major].some(a=>a.id===r.id))};
function view(data){
  const urban=createUrbanSurface({data,project:projectClassic,heightAt:ground});
  const args={data,urban,project:projectClassic,heightAt:urban.groundHeight,terrainHeightAt:ground};
  const old=original.createCity(args),live=createCity(args);
  const layer=(city,key)=>city.roads.getObjectByName(key);
  const pavement='Pavimentos sobre trazado OSM',curb='Bordes de piedra';
  const geometry=layer(live,pavement).geometry,before=layer(old,pavement).geometry;
  assert.deepEqual(geometry.index.array,before.index.array);
  for(const [name,attr] of Object.entries(before.attributes))assert.deepEqual(geometry.attributes[name].array,attr.array);
  assert.deepEqual(geometry.groups,before.groups);
  const mark=live.roads.children.find(g=>g.userData.replaces?.includes(13656764191));
  const reduction=layer(old,curb).geometry.index.count-layer(live,curb).geometry.index.count;
  return {mark,reduction,pavement:layer(live,pavement)};
}
for(const n of [4,2]){
  const data={...plan,roads:plan.roads.filter(r=>n===4||!major.slice(2).some(q=>q.id===r.id))};
  assert.equal(majorLevelWays(data).size,n);assert.equal(classicCrossingPlan(data).roads.size,3);
  const {mark,reduction,pavement}=view(data);
  assert(mark);assert.equal(mark.children.length,3);assert(reduction>0&&reduction%12===0);
  summary.classic.push({majorWays:n,curbQuadsRemoved:reduction/6,...verify(mark,pavement)});
}
const disturbed=structuredClone(plan);
disturbed.roads.find(r=>r.id===major[0].id).sidewalk='both';
disturbed.roads.find(r=>r.id===classic.roads[1].id).surface='dirt';
assert.equal(majorLevelWays(disturbed),null);assert.equal(classicCrossingPlan(disturbed),null);
const mismatch=view(disturbed);assert(!mismatch.mark);assert.equal(mismatch.reduction,0);
const missing={...plan,roads:plan.roads.filter(r=>!major.slice(2).some(q=>q.id===r.id)).concat({id:'1365045248'})};
assert.equal(majorLevelWays(missing),null);
const context={...doc('data/glorieta-sector-cartography.json.gz'),buildings:[]};
context.roads=context.roads.map(r=>r.id!=='78286156'?r:{...r,coordinates:[[-.27949503,39.68040627],[-.2793763,39.6803911],[-.27902326,39.68034952]]});
const cap=view(context);
assert(!cap.mark);assert.equal(cap.reduction,0);assert.equal(cap.pavement.geometry.groups.length,3);
summary.guards.push('Conqueridor paint and asphalt missing, hidden or cropped','native coverage and restoration','sector unloading','incomplete Major exclusions','Capità Pallarés three material groups');
report('pruebas-pasos.json',summary);
console.log('Terol, Quartell, Conqueridor, Major and Capità ownership and contacts passed');
