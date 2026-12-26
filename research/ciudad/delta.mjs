// Characterise the actual Palancia constructors. No GIS cache unless
// --referencia is supplied to test independent PNOA class 2 returns.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {heightGrids,h,out,read} from './inventario.mjs';
import {js,app,record} from './comun.mjs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
import {readDocument} from '../site-pack/read.mjs';
registerThreeTestLoader();
const [
 {createPalanciaLandscape},{createHeightSampler,buildTerrainGeometry},
 {prepareLandscape,landscapeDetail},{atlasToUtm},{utmToAtlas,terrainSampler,project:world},
 {prepareLonja,deltaGrids,deltaGrade,lonjaGrade},{decodeDelta},{preparePalancia},
 {createUrbanSurface},{createLandscapeWaterMask},{registerFrame,atlasProject:project},
 {crossingIds}
]=await Promise.all([
 js('landscape-palancia'),js('terrain'),js('landscape-detail'),js('sagunto-urban-extension'),
 js('territory-coordinates'),js('ciudad-litoral'),js('ciudad-delta'),js('ciudad-palancia'),
 js('urban-surface'),js('landscape-environment'),js('territory-heritage-catalog'),js('palancia-grades')
]);
const data=name=>readDocument(new URL('assets/data/'+name+'.json',app));
const source=data('landscape-palancia').sites[0],records={[source.id]:source};
const [lon,lat]=source.coordinate,frame=registerFrame({lon,lat,...world(lon,lat)},world);
const toAtlas=(x,z)=>project(...utmToAtlas(x,z));
const classic=fn=>(x,z)=>{const a=toAtlas(x,z);return fn(a.x,a.z);};
const simulate=fn=>(x,z)=>{const p=frame.world(x,z);return fn(p.x,p.z);};
const elevation=data('palancia-elevation'),original=createHeightSampler(elevation);
const map=data('palancia-cartography'),profile=data('landscape-regions').palancia;
const masks=createLandscapeWaterMask(data('palancia-water'),project);
const external=process.argv.includes('--referencia');
const folder=new URL('assets/territory/ciudad/',app);
const pack=new URL('lonja.bin',folder),plantFile=new URL('palancia.bin',folder);
const field=read(pack).field,plants=read(plantFile).records;
assert.ok(Array.isArray(field.dm)&&field.dm.length>6000);
for(const corrupt of [{v:2},{step:4},{dm:[-1,2]},{dm:[1,3]},{dm:[550,13]},{dm:[550,0]},{dm:[550,1,1]}])
  assert.equal(decodeDelta({...field,...corrupt}),null);
let downloads=[];
globalThis.fetch=async input=>{
  assert.ok([plantFile.href,pack.href].includes(String(input)));
  downloads.push(String(input));
  return new Response(readFileSync(input));
};
const copy=()=>({...heightGrids,regional:heightGrids.regional.map(g=>({...g,data:g.data.slice()}))});
const current=copy();
assert.equal(deltaGrids(current),current);
assert.equal(deltaGrade(original,project,atlasToUtm),original);
const load=prepareLonja();assert.equal(load,prepareLonja());assert(await load);
assert.deepEqual(downloads,[pack.href]);
const previous=decodeDelta(field),stats={nodes:previous.nodes.length,bytes:[pack,plantFile].map(f=>readFileSync(f).length)};
function changed(grids){
  const summary={};
  for(let i=0;i<grids.regional.length;i++){
    const g=grids.regional[i],base=heightGrids.regional[i];
    let n=0;
    for(let j=0;j<g.data.length;j++)if(g.data[j]!==base.data[j]){
      n++;const x=g.bounds[0]+j%g.width*g.spacing,z=g.bounds[1]+Math.floor(j/g.width)*g.spacing;
      assert.equal(g.data[j]-base.data[j],Math.round(10*previous.at(x,z)));
    }
    if(n)summary[g.region]=n;
  }
  return summary;
}
const port=current.regional.find(g=>g.region==='puerto');
const k=previous.nodes[0],index=(field.origin[0]-port.bounds[0])/5+k%field.nx+
 port.width*((field.origin[1]-port.bounds[1])/5+Math.floor(k/field.nx));
port.data[index]++;deltaGrids(current);port.data[index]--;
assert.deepEqual(changed(current),{});
deltaGrids(current);const adjusted=terrainSampler(current);
assert.deepEqual(changed(current),{palancia:stats.nodes,puerto:stats.nodes});
deltaGrids(current);assert.deepEqual(changed(current),{palancia:stats.nodes,puerto:stats.nodes});
const palancia=deltaGrade(original,project,atlasToUtm),portHeight=lonjaGrade(original,project,atlasToUtm);
const asUtm=classic(palancia),asPort=classic(portHeight),old=classic(original);
const nodes=[];
for(let i=0;i<field.nz;i++)for(let j=0;j<field.nx;j++){
  const x=9000+j*5,z=-320+i*5,d=previous.at(x,z);
  assert.ok(Math.abs((adjusted(x,z)-h(x,z))-d)<1e-6);
  assert.ok(Math.abs((asUtm(x,z)-old(x,z))-d)<.001);
  assert.ok(Math.abs((asPort(x,z)-old(x,z))-d)<.001);
  if(d)nodes.push([x,z,adjusted(x,z)]);
}
assert.equal(nodes.length,stats.nodes);
const control=external?read(new URL('delta/control.json',out)):nodes;
const affected=control.filter(([x,z])=>Math.abs(previous.at(x,z))>.0005);
function metric(fn){
  let sum=0,squares=0,all=0;
  for(const [x,z,y] of control)all+=Math.abs(fn(x,z)-y);
  for(const [x,z,y] of affected){
    const d=Math.abs(fn(x,z)-y);assert(Number.isFinite(d));
    sum+=d;squares+=d*d;
  }
  return {n:affected.length,mae:sum/affected.length,rms:Math.sqrt(squares/affected.length),all:all/control.length};
}
function triangle(fn,step){
  return (X,Z)=>{
    const x=step*Math.floor(X/step),z=step*Math.floor(Z/step),u=(X-x)/step,v=(Z-z)/step;
    const B=fn(x+step,z),C=fn(x,z+step);
    return u+v<=1?fn(x,z)*(1-u-v)+B*u+C*v:fn(x+step,z+step)*(u+v-1)+C*(1-u)+B*(1-v);
  };
}
const terrain=stats.terrain={};
terrain.base=metric(h);terrain.adjusted=metric(adjusted);
if(external)assert.ok(terrain.adjusted.mae<.14&&terrain.base.mae>.32);
for(const step of [4,10,25]){
  const a=terrain['stock'+step]=metric(triangle(h,step));
  const b=terrain['delta'+step]=metric(triangle(adjusted,step));
  if(step<=10&&external)assert.ok(b.mae<a.mae);
}
const excluded=new Set(crossingIds);
const cartography={...map,roads:map.roads.filter(r=>!excluded.has(String(r.osmId||r.id)))};
function mesh(heightAt,mobile){
  const {groundHeight}=createUrbanSurface({data:cartography,project,heightAt:masks.groundHeight(heightAt),roadSampleStep:5});
  const config=mobile?{...profile,coreStep:9,outerStep:24}:profile;
  return buildTerrainGeometry(elevation,groundHeight,[],{...config,queryOnly:true}).meshHeightAt;
}
function crossings(fn,other){
  let tested=0,delta=0;
  for(const road of map.roads){
    const cs=road.coordinates;
    for(let i=1;i<cs.length;i++){
      const a=project(...cs[i-1]),b=project(...cs[i]);
      if(a.x<4900||a.x>6800||a.z< -500||a.z>1800)continue;
      const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z));
      for(let j=0;j<n;j++){
        const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n;
        delta=Math.max(delta,Math.abs(fn(x,z)-other(x,z)));tested++;
      }
    }
  }
  return {tested,delta};
}
const pairs=[];
for(const mobile of [false,true]){
  const base=mesh(original,mobile),fine=mesh(palancia,mobile),tag=mobile?'mobile':'atlas';
  const a=terrain[tag+'Stock']=metric(classic(base));
  const b=terrain[tag]=metric(classic(fine));
  if(external)assert.ok(b.mae<a.mae);
  const road=crossings(base,fine);stats[tag+'Roads']=road;
  assert.ok(road.tested>100&&road.delta<.001,JSON.stringify(road));
  pairs.push({tag,base,fine});
}
pairs.push({tag:'simulator',base:simulate(h),fine:simulate(adjusted),networkBridges:true,deltaFrame:frame});
console.table(terrain);
const bins=new Map();
for(let i=0;i<plants.length;i+=7)bins.set(plants[i]*3440+plants[i+1],i);
const outside=(x,z)=>x<8980||x>9870||z< -340||z>560;
function siteTest(pair,second){
  const {tag,base,fine,networkBridges,deltaFrame}=pair;
  const heightAt=second?fine:base;
  const site=createPalanciaLandscape({heightAt,project,records,data:map,networkBridges,deltaFrame}).sites[source.id];
  const {stats:s}=site,delta=s.deltaSurvey;
  if(!second)assert.equal(delta,undefined);
  else assert.ok(delta);
  const far=[],counts=[0,0,0,0],costs=[],found=new Set();
  const physical=networkBridges?triangle(adjusted,4):classic(fine);
  let dy=0,dx=0;
  site.vegetation.traverse(o=>{
    if(!o.isInstancedMesh||o.name.includes('troncos'))return;
    const k=o.name.includes('Tarays')?0:o.name.includes('Carrizal')?1:o.name.includes('Adelfas')?2:3;
    const a=o.instanceMatrix.array;
    for(let i=0;i<o.count;i++){
      const n=i*16,x=a[n+12],z=a[n+14],y=a[n+13];
      const p=networkBridges?frame.world(x,z):atlasToUtm(x,z);
      if(outside(p.x,p.z))far.push([k,x,z,y,a[n+5]]);
      if(!second||outside(p.x,p.z))continue;
      const X=Math.round(4*(p.x-9000)),Z=Math.round(4*(p.z+320));
      const key=X*3440+Z,id=bins.get(key);
      if(id===undefined||plants[id+2]!==k)continue;
      const d=Math.hypot(p.x-.25*X-9000,p.z-.25*Z+320);
      if(d>.005)continue;
      assert(!found.has(id));found.add(id);counts[k]++;
      assert.ok(Math.abs([3.26,1.72,1,.83][k]*a[n+5]-plants[id+3]*.05)<.00001);
      assert(!masks.isWater(x,z));
      dx=Math.max(dx,d);dy=Math.max(dy,Math.abs(y-physical(p.x,p.z)));
    }
  });
  if(second){
    assert.deepEqual(counts,delta.installed);
    assert.ok(delta.rejected<plants.length/700);
    assert.ok(dy<.003);
  }
  prepareLandscape(site);const detail=landscapeDetail(site.group);
  for(const name of ['delta','restinga','a-pie'])for(const level of [0,1,2]){
    const {x,z}=project(...source.survey.focusCoordinates[name]);
    const state=detail(name==='delta'?500:4,level,x,z);
    let triangles=0;
    site.group.traverse(o=>{
      if(!o.isInstancedMesh)return;
      triangles+=o.count*(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
    });
    costs.push({name,level,triangles,instances:state.instances,nearby:state.nearby});
  }
  return {stats:s,far,dx,dy,costs};
}
for(const pair of pairs)pair.stock=siteTest(pair,false);
assert.equal(downloads.length,1);
const batch=preparePalancia();assert.equal(batch,preparePalancia());assert(await batch);
assert.deepEqual(downloads,[pack.href,plantFile.href]);
for(const pair of pairs){
  const a=pair.stock,b=siteTest(pair,true);
  assert.equal(a.stats.meshes,b.stats.meshes);
  assert.equal(a.stats.waterPolygons,b.stats.waterPolygons);
  assert.equal(a.stats.cobbles,b.stats.cobbles);
  assert.equal(a.stats.shoreCobbles,b.stats.shoreCobbles);
  assert.equal(a.stats.bridgeRocks,b.stats.bridgeRocks);
  assert.deepEqual(a.far,b.far);
  stats[pair.tag]={original:a.stats,updated:b.stats,far:b.far.length,dx:b.dx,dy:b.dy,before:a.costs,after:b.costs};
  console.log(pair.tag,b.stats.deltaSurvey,a.stats.triangles,b.stats.triangles,'far',b.far.length,'d',b.dx,b.dy);
  console.table(a.costs.map((v,i)=>[v.name,v.level,v.triangles,b.costs[i].triangles,b.costs[i].triangles-v.triangles]));
}
console.log(stats.atlasRoads,stats.mobileRoads);
record('delta'+(external?'-lidar':'')+'.json',stats);
