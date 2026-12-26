// Production-only test. Traverse the actual road batches and both drawing frames.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {heightGrids,h,out,read,root} from './inventario.mjs';
import {record} from './comun.mjs';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
import {readDocument} from '../site-pack/read.mjs';
import {canvasTestContext} from '../canvas-test-context.mjs';
registerThreeTestLoader();
globalThis.matchMedia=()=>({matches:false});
globalThis.OffscreenCanvas=class{
  constructor(width,height){this.width=width;this.height=height;}
  getContext(){return canvasTestContext();}
};
globalThis.document={baseURI:new URL('dist/',root).href,createElement:()=>new OffscreenCanvas(1,1),
  createElementNS:()=>({addEventListener(){},removeEventListener(){}})};
const app=new URL('dist/',root);
const js=name=>import(new URL('js/'+name+'.js',app));
const [T,{streetGeometry},{deltaTrack,deltaPaths},{prepareLonja,deltaGrids,deltaGrade},
       {project,terrainSampler},{atlasProject},{atlasToUtm},{pavingTexture},
       {createUrbanSurface},{createHeightSampler,buildTerrainGeometry},{createLandscapeWaterMask}]=await Promise.all([
 import('three'),js('territory-street-surfaces'),js('ciudad-sendas'),js('ciudad-litoral'),
 js('territory-coordinates'),js('territory-heritage-catalog'),js('sagunto-urban-extension'),
 js('street-materials'),js('urban-surface'),js('terrain'),js('landscape-environment')
]);
const [{createCity},{createRegionalBuildings}]=await Promise.all([js('city'),js('atlas-regional-buildings')]);
const data=name=>readDocument(new URL('assets/data/'+name+'.json',app));
const folder=new URL('assets/territory/ciudad/',app);
globalThis.fetch=async input=>{
  assert.equal(String(input),new URL('lonja.bin',folder).href);
  return new Response(readFileSync(input));
};
assert(await prepareLonja());
const grids={...heightGrids,regional:heightGrids.regional.map(q=>({...q,data:q.data.slice()}))};
const grade=terrainSampler(deltaGrids(grids));
function triangle(x,z){
 const a=4*Math.floor(x/4),b=4*Math.floor(z/4),u=(x-a)/4,v=(z-b)/4;
 const q=grade(a+4,b),r=grade(a,b+4);
 return u+v<=1?grade(a,b)*(1-u-v)+q*u+r*v:grade(a+4,b+4)*(u+v-1)+q*(1-v)+r*(1-u);
}
const ids=new Set([438965249,438965250,438965252,438965253]);
const reference=process.argv.includes('--referencia')?read(new URL('restinga/trazas-reserva.json',out)):null;
function measure(geometry,convert,result){
  const p=geometry.attributes.position.array,index=geometry.index.array;
  for(let i=0;i<index.length;i+=36){
    for(const lane of [1,5]){
      const a=3*(index[i]+lane),b=3*(index[i+2]+lane);
      const u=convert(p[a],p[a+2]),v=convert(p[b],p[b+2]);
      result.push([lane,u.x,u.z,v.x-u.x,v.z-u.z]);
    }
  }
}
function compare(segments){
  let total=0,before=0,after=0,offset=0,adjusted=0,n=0;
  let midline=0,shift=0,movedMidline=0,movedShift=0;
  for(const [id,rows]of Object.entries(reference))for(const [x,z,nx,nz,width,centre,changed]of rows){
    const bank=[-Infinity,Infinity];
    for(const [lane,a,b,u,v]of segments[id]){
      const det=nx*v-nz*u;
      if(Math.abs(det)<1e-8)continue;
      const f=(nx*(z-b)-nz*(x-a))/det;
      if(f<-.00001||f>1.00001)continue;
      const t=nx*(a+u*f-x)+nz*(b+v*f-z);
      if(lane===1&&t<0)bank[0]=Math.max(bank[0],t);
      if(lane===5&&t>0)bank[1]=Math.min(bank[1],t);
    }
    const w=bank[1]-bank[0];
    assert(w>.75&&w<4.8,id+' '+[x,z,w]);
    total++;before+=Math.abs(width-3.2);after+=Math.abs(width-w);
    const observed=Math.abs(centre),residual=Math.abs(centre-(bank[0]+bank[1])*.5);
    midline+=observed;shift+=residual;
    if(changed){
      n++;offset+=Math.abs(width-3.2);adjusted+=Math.abs(width-w);
      movedMidline+=observed;movedShift+=residual;
    }
  }
  assert.equal(total,67);assert.equal(n,56);assert(after<before&&adjusted<offset);
  assert(shift<midline&&movedShift<movedMidline);
  return {total,before:before/total,after:after/total,changed:n,original:offset/n,adjusted:adjusted/n,
    midline:midline/total,shift:shift/total,movedMidline:movedMidline/n,movedShift:movedShift/n};
}
function verify(geometry,surface){
  const p=geometry.attributes.position.array,index=geometry.index.array;
  assert.equal(p.length%21,0);
  for(const a of Object.values(geometry.attributes))assert(a.array.every(Number.isFinite));
  let zero=0,turned=0,raw=0,area=0,open=0,buried=0,gap=-Infinity,depth=Infinity;
  for(let i=0;i<index.length;i+=3){
    const a=3*index[i],b=3*index[i+1],c=3*index[i+2];
    const v=(p[b]-p[a])*(p[c+2]-p[a+2])-(p[c]-p[a])*(p[b+2]-p[a+2]);
    if(Math.abs(v)<1e-8)zero++;
    if(v>0)turned++;
    area+=Math.abs(v)*.5;
  }
  for(let i=0;i<p.length;i+=3){
    const e=i/3%7;
    const dy=p[i+1]-surface(p[i],p[i+2]);
    if(e===0||e===6){raw++;gap=Math.max(gap,dy);if(dy>.005)open++;}
    if(e===3){depth=Math.min(depth,dy);if(dy<-.005)buried++;}
  }
  let edgeChecks=0,axisChecks=0,exposed=0,buriedAxis=0;
  let maxEdge=-Infinity,minAxis=Infinity;
  for(let i=0;i<index.length;i+=36){
    const row=index[i]*3,next=index[i+2]*3;
    for(const lane of [0,3,6]){
      const a=row+3*lane,b=next+3*lane;
      const n=Math.max(2,Math.ceil(Math.hypot(p[a]-p[b],p[a+2]-p[b+2])/.115));
      for(let j=0;j<=n;j++){
        const t=j/n,X=p[a]+(p[b]-p[a])*t,Z=p[a+2]+(p[b+2]-p[a+2])*t;
        const Y=p[a+1]+(p[b+1]-p[a+1])*t;
        const dy=Y-surface(X,Z);
        if(lane===3){axisChecks++;minAxis=Math.min(minAxis,dy);if(dy<-.002)buriedAxis++;}
        else{edgeChecks++;maxEdge=Math.max(maxEdge,dy);if(dy>.002)exposed++;}
      }
    }
  }
  return {edgeChecks,axisChecks,maxEdge,minAxis,exposed,buriedAxis,triangles:index.length/3,area:Math.round(area),zero,turned,raw,open,buried,gap,depth};
}
const network=[-1,0].flatMap(j=>read(new URL('assets/network/9_'+j+'.json',app)).roads);
const selection=network.filter(r=>ids.has(r.osm));
assert.equal(selection.length,16);
for(const option of [{surface:'asphalt'},{kind:'path'},{deck:[1,2]},{tunnel:true},{bridge:true},{offset:.5},
                    {id:'438965250:44'},{osm:121237228},{points:[[9500,10],[9501,10]]}])
  assert.equal(deltaTrack({...selection[0],...option},grade,[],[],[],[]),false);
const stats={},joints=new Map(),survey={};
for(const road of network){
  const selected=ids.has(road.osm);
  const pos=[],idx=[],uv=[],profiles=[];
  assert.equal(deltaTrack(road,grade,pos,idx,uv,profiles),selected,road.id);
  if(!selected)continue;
  const g=streetGeometry({roads:[road]},grade);
  assert.deepEqual(g.attributes.position.array,new Float32Array(pos));
  const result=verify(g,triangle);
  if(reference)measure(g,(x,z)=>({x,z}),survey[road.osm]??=[]);
  assert.equal(result.exposed+result.buriedAxis+result.turned+result.zero,0,road.id);
  const [id,n]=road.id.split(':');
  joints.set(road.id,[pos.slice(0,21),pos.slice(-21)]);
  g.dispose();
}
for(const [id,pair]of joints){
  const [osm,n]=id.split(':');
  if(+n===0)continue;
  const preceding=joints.get(osm+':'+(+n-1))[1];
  for(let i=0;i<21;i++)assert(Math.abs(preceding[i]-pair[0][i])<.001,'junta '+id);
}
const sim=streetGeometry({roads:selection},grade);
stats.simulator=verify(sim,triangle);sim.dispose();
if(reference)stats.simulator.reference=compare(survey);
for(const region of ['palancia','port']){
  const map=data(region+'-cartography'),elevation=data(region+'-elevation');
  const primary=region==='palancia',shape=map.terrainShape;
  const raw=deltaGrade(createHeightSampler(elevation),atlasProject,atlasToUtm);
  const mask=primary?createLandscapeWaterMask(data('palancia-water'),atlasProject):null;
  const urban=createUrbanSurface({data:map,project:atlasProject,heightAt:mask?mask.groundHeight(raw):raw,roadSampleStep:5});
  const options=primary?data('landscape-regions').palancia:{shape,core:{minX:4100,maxX:5500,minZ:1450,maxZ:2900},coreStep:5,outerStep:12.5};
  for(const compact of [false,true]){
    const {meshHeightAt}=buildTerrainGeometry(elevation,urban.groundHeight,[],{...options,...(compact?{coreStep:9,outerStep:24}:{}),queryOnly:true});
    const inside=(x,z)=>((x-shape.cx)/shape.rx)**2+((z-shape.cz)/shape.rz)**2<1&&!mask?.isWater(x,z);
    const trails=deltaPaths({T,roads:map.roads,project:atlasProject,heightAt:meshHeightAt,inside,pavingTexture});
    assert.ok(trails?.mesh);
    const check=verify(trails.mesh.geometry,meshHeightAt);
    if(reference){
      const spans={};
      for(const road of map.roads)if(ids.has(+road.osmId)){
        const layer=deltaPaths({T,roads:[road],project:atlasProject,heightAt:meshHeightAt,inside,pavingTexture});
        measure(layer.mesh.geometry,atlasToUtm,spans[road.osmId]??=[]);
        layer.mesh.geometry.dispose();layer.mesh.material.dispose();
      }
      check.reference=compare(spans);
    }
    check.used=[...trails.used];
    stats[region+(compact?'Compact':'')]=check;
    const subset={...map,buildings:[],landuse:[],trees:[],roads:map.roads.filter(r=>ids.has(+r.osmId))};
    const selected=createUrbanSurface({data:subset,project:atlasProject,heightAt:urban.groundHeight,roadSampleStep:5});
    const fabric=read(new URL('assets/data/'+(primary?'palancia':'puerto')+'-fachadas.bin',app));
    const regionalBuildings=createRegionalBuildings(fabric,{safe:true,compact});
    const city=createCity({regionalBuildings,data:subset,project:atlasProject,urban:selected,treeLimit:0,
      heightAt:selected.groundHeight,terrainHeightAt:meshHeightAt,inBounds:inside});
    const track=city.roads.getObjectByName('Palancia · caminos de grava interiores');
    assert(track);
    assert.deepEqual(track.geometry.attributes.position.array,trails.mesh.geometry.attributes.position.array);
    assert(!city.roads.getObjectByName('Sendas sobre el relieve'));
    assert.equal(track.material.map.name,'Pavimento · gravel');
    const custom=track.material.customProgramCacheKey();assert(custom.endsWith('-avenues'));
    let disposed=0;
    track.material.map.addEventListener('dispose',()=>disposed++);
    city.avenues?.dispose();
    track.geometry.dispose();track.material.dispose();assert.equal(disposed,1);
    trails.mesh.geometry.dispose();trails.mesh.material.dispose();
  }
}
for(const [name,q] of Object.entries(stats)){
  assert.equal(q.exposed+q.buriedAxis+q.open+q.buried+q.zero+q.turned,0,name);
  assert(q.maxEdge<-.04&&q.minAxis>.04&&q.triangles<7000,name);
  if(q.used)assert.deepEqual(new Set(q.used.map(Number)),ids);
}
console.table(Object.fromEntries(Object.entries(stats).map(([id,q])=>[id,{triangles:q.triangles,area:q.area,
  edges:q.edgeChecks,axes:q.axisChecks,maxEdge:q.maxEdge,minAxis:q.minAxis}])));
if(reference)console.table(Object.fromEntries(Object.entries(stats).map(([id,q])=>[id,q.reference])));
record(reference?'sendas-icv.json':'sendas.json',stats);
