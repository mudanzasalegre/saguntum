import assert from 'node:assert/strict';
import {execFileSync as E} from 'node:child_process';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
registerThreeTestLoader();
const THREE=await import('three'),{streetGeometry}=await import('../dist/js/territory-street-surfaces.js');
const R='7fd7385',get=f=>E('git',['show',R+':'+f],{encoding:'utf8',maxBuffer:60_000_000}),J=f=>JSON.parse(get(f)),bin=f=>E('git',['show',R+':'+f],{maxBuffer:60_000_000});
for(const f of ['dist/js/territory-street-surfaces.js','dist/js/territory-coordinates.js','dist/js/city.js'])assert.equal(E('git',['show','HEAD:'+f],{encoding:'utf8'}),get(f),f);
const {project,terrainSampler}=await import('../dist/js/territory-coordinates.js');
const open=(a,f,z=false)=>{const wrote=bin('dist/assets/territory/'+f),buf=z?gunzipSync(wrote):wrote,d=new Int16Array(buf.length/2);
 for(let i=0;i<d.length;i++)d[i]=buf.readInt16LE(2*i);
 if(z)for(let y=0;y<a.height;y++)for(let x=1;x<a.width;x++){const i=y*a.width+x;d[i]+=d[i-1];}
 return {...a,data:d};};
const meta=J('dist/assets/territory/world.json').terrain,r=J('dist/assets/territory/atlas-relief/index.json').find(x=>x.region==='marjal');
const H=terrainSampler({base:open(meta,meta.heights),detail:open(meta.detail,meta.detail.heights),regional:[open(r,r.file,true)]});


const {createMarshLandscape}=await import('../dist/js/landscape-marjal.js');
const {buildTerrainGeometry,createHeightSampler}=await import('../dist/js/terrain.js');
const {atlasProject}=await import('../dist/js/territory-heritage-catalog.js');
const {createCity}=await import('../dist/js/city.js');
const {createUrbanSurface}=await import('../dist/js/urban-surface.js');
const {createLandscapeWaterMask}=await import('../dist/js/landscape-environment.js');
const {landscapeRoadExclusions}=await import('../dist/js/landscapes.js');
const raw=J('dist/assets/data/marjal-cartography.json'),dem=J('dist/assets/data/marjal-elevation.json'),water=J('dist/assets/data/marjal-water.json'),
 record=J('dist/assets/data/landscape-marjal.json').sites[0], records={'marjal-moros':record},
 o=record.survey.observatories.find(o=>o.id==='mar'),yaw=o.bearing*Math.PI/180,C=Math.cos(yaw),S=Math.sin(yaw);
function frame(project){
 const p=project(...o.roofCoordinate);return(x,z)=>[p.x+C*x+S*z,p.z-S*x+C*z];
}
const mask=createLandscapeWaterMask(water,atlasProject),ground=mask.groundHeight(createHeightSampler(dem)),excluded=landscapeRoadExclusions(record);
const classicData={...raw,castlePolygon:[],theatrePolygon:[],roads:raw.roads.filter(r=>!excluded.has(String(r.osmId||r.id)))},
 urban=createUrbanSurface({data:classicData,project:atlasProject,heightAt:ground,roadSampleStep:5});
const options={...raw.meshOptions,shape:raw.terrainShape},G=buildTerrainGeometry(dem,urban.groundHeight,[],options);
const phoneY=J('dist/assets/territory/visit-cameras.json')['marjal-moros'].saladar.target,
 P=buildTerrainGeometry(dem,urban.groundHeight,[],{...options,core:{minX:phoneY[0]-190,maxX:phoneY[0]+190,minZ:phoneY[2]-190,maxZ:phoneY[2]+190},outerStep:24});
const out=Object.create(null),wide=frame(project),classicFrame=frame(atlasProject);
const projectedRoad=J('dist/assets/network/5_5.json').roads.find(r=>r.id==='78613703:3');
const geo=streetGeometry({roads:[projectedRoad]},H);
const street=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));street.name='territorial fast-surface';
const classicSegments=urban.segments.filter(s=>s.road.id==='78613703' && [s.a,s.b].some(p=>Math.abs(p.x-classicFrame(0,0)[0])+Math.abs(p.z-classicFrame(0,0)[1])<12));
globalThis.document={createElement(){return {getContext(){return {fillRect(){},save(){},restore(){},translate(){},rotate(){},drawImage(){},strokeRect(){},clearRect(){}};}};}};
const city=createCity({data:{...classicData,buildings:[],landcover:[],trees:[],railways:[]},project:atlasProject,heightAt:urban.groundHeight,urban:{...urban,segments:classicSegments},terrainHeightAt:G.meshHeightAt,treeLimit:0,detailBounds:[],inBounds:(x,z)=>!mask.isWater(x,z)});
const streetClassic=city.roads;
const ray=new THREE.Raycaster(),down=new THREE.Vector3(0,-1,0);
function trace(renderer,pj,heights,roads){
 const F=frame(pj), model=createMarshLandscape({records,data:raw,project:pj,heightAt:heights});
 const timber=model.group.getObjectByName('Carpintería y detalles del humedal');assert(timber);
 const blockMesh=timber.children.find(m=>m.name.endsWith(' · stone'));assert(blockMesh);
 const pick=(mesh,X,Z)=>{
  ray.set(new THREE.Vector3(X,30,Z),down);
  return ray.intersectObject(mesh,true).map(m=>m.point.y).sort((a,b)=>b-a)[0]??null;
 };
 const slab=[],inside=[],rest=[];
 for(const a of [.22,.42,.71,1.05,1.37,1.65,1.89,2.067])for(const b of [1.451,1.53,1.65,1.73,1.86,1.94,2.025]){
  const pos=F(a,b),s=pick(blockMesh,...pos),road=pick(roads,...pos);
  slab.push({x:a,z:b,sill:s,road,delta:(road===null||s===null)?null:road-s});
 }
 for(const a of [.22,.71,1.05,1.65,2.067])for(const b of [1.15,1.30,1.41]){
  const pos=F(a,b),s=pick(blockMesh,...pos),road=pick(roads,...pos);
  inside.push({x:a,z:b,sill:s,road,delta:(road===null||s===null)?null:road-s});
 }
 for(const [a,b] of [[-1.10,1.60],[-1.10,2.10],[1.10,2.15],[1.10,2.38],[2.24,2.0]]){
  const pos=F(a,b),s=pick(blockMesh,...pos),road=pick(roads,...pos);rest.push({x:a,z:b,sill:s,road});
 }
 const data=(r)=>({hits:r.length,stone:r.filter(s=>s.sill!==null).length,road:r.filter(s=>s.road!==null).length,roadAboveStone:r.filter(s=>s.delta>.00001).length,
  deltas:r.filter(s=>s.delta!==null).length?[Math.min(...r.filter(s=>s.delta!==null).map(s=>s.delta)),Math.max(...r.filter(s=>s.delta!==null).map(s=>s.delta))]:[]});

 // Diagnostic only: a draw can lose priority solely under the exact existing
 // authored footprint while that asset is resident and not layer-hidden.
 // Keep analytic grades, source lines, mesh, obstacles and height queries intact.
 // With a real render implementation use a stable local ownership tag rather
 // than relying on an aggregate material/mesh name.
 const facadeZ=1.43,outerZ=2.05,left=.17,right=2.12,halfW=2.2375,insideDepth=1.45;
 const inAuthoredFootprint=(x,z)=>(
   x>=left&&x<=right&&z>=facadeZ&&z<=outerZ
 )||(
   x>=-halfW&&x<=halfW&&z>=-insideDepth&&z<=insideDepth
 );
 function winner(x,z,scope,owner,enabled){
  const pos=F(x,z),p=pick(blockMesh,...pos),road=pick(roads,...pos);
  const takeover=scope==='mar'&&owner===blockMesh&&enabled&&inAuthoredFootprint(x,z)&&road!==null&&p!==null&&road>p;
  if(takeover)return {y:p,stone:p,road,which:'stone',masked:true};
  if(road!==null&&(p===null||road>p))return {y:road,stone:p,road,which:'road',masked:false};
  return {y:p??heights(...pos),stone:p,road,which:p===null?'terrain':'stone',masked:false};
 }
 const tr=[];
 const sampleSide=(edge,x,z,ux,uz)=>{
  const before=winner(x-ux*.015,z-uz*.015,'mar',blockMesh,true),after=winner(x+ux*.015,z+uz*.015,'mar',blockMesh,true),
    oldBefore=winner(x-ux*.015,z-uz*.015,'mar',null,true),oldAfter=winner(x+ux*.015,z+uz*.015,'mar',null,true);
  assert.deepEqual(oldBefore,winner(x-ux*.015,z-uz*.015,'mar',blockMesh,false)); // layer off
  assert.deepEqual(oldBefore,winner(x-ux*.015,z-uz*.015,'fotges',blockMesh,true)); // unrelated owner
  assert.deepEqual(oldAfter,after,'outside must remain exact');
  tr.push({edge,x,z,before,after,oldBefore,oldAfter,dz:after.y-before.y,oldDz:oldAfter.y-oldBefore.y});
 };
 for(const x of [.21,.40,.73,1.05,1.36,1.63,1.89,2.08])sampleSide('front',x,outerZ,0,1);
 for(const z of [1.50,1.56,1.65,1.73,1.82,1.92,2.005])sampleSide('left',left,z,-1,0);
 for(const z of [1.50,1.56,1.65,1.73,1.82,1.92,2.005])sampleSide('right',right,z,1,0);
 for(const x of [-1.1,-.38,.05,2.17])sampleSide('sill-edge-away-from-door',x,insideDepth,0,1);
 const stateChecks=slab.every(({x,z})=>winner(x,z,'mar',blockMesh,true).masked&&
   !winner(x,z,'mar',blockMesh,false).masked&&!winner(x,z,'mar',null,true).masked&&
   !winner(x,z,'monte',blockMesh,true).masked);
 assert(stateChecks);
 const layers=new Map();
 for(const h of tr){
  if(!layers.has(h.edge))layers.set(h.edge,[]);
  layers.get(h.edge).push(h);
 }
 const edgeStats=Array.from(layers,([edge,list])=>({edge,count:list.length,beforeStatic:[Math.min(...list.map(s=>s.oldDz)),Math.max(...list.map(s=>s.oldDz))],
  afterExactMask:[Math.min(...list.map(s=>s.dz)),Math.max(...list.map(s=>s.dz))],
  changedInside:list.filter(s=>s.before.masked).length, outsideMasked:list.filter(s=>s.after.masked).length, visibleScope:list.map(s=>[s.x,s.z,+s.dz.toFixed(5)])}));

 out[renderer]={slab:data(slab),inside:data(inside),stateChecks,edgeStats,tr,controls:rest,slabSamples:slab,insideSamples:inside};

}
trace('territorial',project,H,street);
trace('classic-wide',atlasProject,G.meshHeightAt,streetClassic);
trace('classic-saladar-portrait',atlasProject,P.meshHeightAt,streetClassic);
for(const q of Object.values(out)){assert.equal(q.slab.roadAboveStone,56);assert.equal(q.inside.roadAboveStone,15);assert.ok(q.controls.every(c=>c.sill===null));const edge=q.edgeStats.find(r=>r.edge==='front');assert.ok(edge.afterExactMask[0]>.10&&Math.max(...edge.beforeStatic.map(Math.abs))<.0012);}
console.log(JSON.stringify({proj:wide(1.05,1.43),classicPoint:classicFrame(1.05,1.43),segments:classicSegments.map(s=>({width:s.width,road:s.road.id})),out}));
