// Confirm the two authored floor joins, not the accessibility of the site.
// Uses the same scene builder entry points as Atlas and the Sim worker.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createRequire} from 'node:module';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from '../three-test-loader.mjs';
import {project as utm,terrainSampler} from '../../dist/js/territory-coordinates.js';
import {ADITUS_APRON_JOIN as G} from '../../dist/js/theatre-aditus-apron.js';
registerThreeTestLoader();
const T=await import('three');
const {createTheatre}=await import('../../dist/js/theatre.js');
const {createHeightSampler,buildTerrainGeometry}=await import('../../dist/js/terrain.js');
const canvas=createRequire(process.env.CODEX_PRIMARY_RUNTIME_NODE_MODULES+'/package.json')('@napi-rs/canvas');
globalThis.document={createElement:()=>canvas.createCanvas(512,512)};
const read=path=>fs.readFileSync(new URL('../../dist/'+path,import.meta.url));
const json=path=>JSON.parse(read(path));
const data=json('assets/data/cartography.json'),elevation=json('assets/data/elevation.json'),visitData=json('assets/data/theatre-visit.json');
const dir='assets/territory/',meta=json(dir+'world.json').terrain,sagunto=json(dir+'atlas-relief/index.json')[0];
function grid(g,b){return {...g,data:new Int16Array(b.buffer,b.byteOffset,b.byteLength/2)};}
const fine=grid(sagunto,gunzipSync(read(dir+sagunto.file)));
for(let j=0;j<fine.height;j++)for(let k=j*fine.width+1,end=(j+1)*fine.width;k<end;k++)fine.data[k]+=fine.data[k-1];
const base=grid(meta,read(dir+meta.heights)),detail=grid(meta.detail,read(dir+meta.detail.heights));
const simHeight=terrainSampler({base,detail,regional:[fine]});
const atlasHeight=createHeightSampler(elevation);
const atlas=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
assert.match(read('js/territory-heritage-worker.js').toString(),/theatre:\["theatre","createTheatre",\(\)=>import\("\.\/theatre\.js"\)\]/);
const direction=new T.Vector3(0,-1,0),ray=new T.Raycaster();
for(const [viewer,project,heightAt] of [['Atlas',atlas,atlasHeight],['Simulador',utm,simHeight]]){
 const group=createTheatre({data,visitData,project,heightAt});
 group.updateMatrixWorld(true);
 const all=[],patch=[];
 group.traverse(o=>{
  if(!o.isMesh||!o.visible)return;
  all.push(o);
  if(/^aditus-/.test(o.userData.component)&&o.userData.materialKind==='orchestraApron')patch.push(o);
 });
 const old=all.filter(o=>!patch.includes(o)),h=group.userData.layout.base;
 const {qa,focuses}=group.userData.visit;
 assert.equal(Object.keys(focuses).length,16);
 assert.equal(patch.length,2);
 assert(qa.rehabilitation.aditusApronJoins.every(j=>j.triangles===20&&j.physicalAccess===false));
 assert.equal(patch.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0),40);
 const earth=viewer==='Atlas'?buildTerrainGeometry(elevation,(x,z)=>group.userData.surfaceHeight(x,z,heightAt(x,z)),[],{outerStep:14}):null;
 let connected=0,guard=0,maxVoid=0;
 const down=(sign,x,y,z)=>{const p=group.localToWorld(new T.Vector3(sign*x,y,z));ray.set(p,direction);ray.far=1.5;return p;};
 for(const sign of [-1,1]){
  for(const z of [-2.60,-2.47,-2.33,-2.24,-.56,-.44,-.32,-.21,-.08,.12,.27,.42,.57,.72,.87,1.03]){
   for(const x of [11.17,11.23,11.29,11.35,11.41,11.47]){
    const p=down(sign,x,.49,z);
    assert.equal(ray.intersectObjects(old,false).length,0,'the baseline has no floor at these samples');
    const hit=ray.intersectObjects(all,false)[0];
    assert(hit&&patch.includes(hit.object), `Unclosed join at ${sign*x}, ${z}`);
    const y=hit.point.y-h;
    assert(y>G.apronY-.00001&&y<G.passageY+.00001);
    if(earth){const t=earth.meshHeightAt(p.x,p.z);assert(t<h+y);maxVoid=Math.max(maxVoid,hit.point.y-t);}
    connected++;
   }
  }
  for(const [x,y,z] of [[10.9,.49,-2.55],[11.3,.49,-.80],[11.25,.57,-1.7],[11.6,.49,-2.46],[16,.50,-.8],[36.83,.5,-.4],[37.58,.5,-.4],[11.5,.5,1.22]]){
   down(sign,x,y,z);
   const a=ray.intersectObjects(old,false)[0],b=ray.intersectObjects(all,false)[0];
   assert.equal(Boolean(a),Boolean(b));if(a)assert.equal(a.distance,b.distance);guard++;
  }
  // Existing headroom unchanged along the authored opening, including
  // the lateral margins. These are inspection rays, not a walkability test.
  for(const y of [.30,1.02,1.65,2.43])for(const z of [-2.45,-1.60,-.8,-.25,.85]){
   const p=group.localToWorld(new T.Vector3(sign*12.7,y,z));
   const u=group.localToWorld(new T.Vector3(sign*13.7,y,z)).sub(p).normalize();ray.set(p,u);ray.far=26;
   const a=ray.intersectObjects(old,false)[0],b=ray.intersectObjects(all,false)[0];
   assert.equal(Boolean(a),Boolean(b));if(a)assert.equal(a.distance,b.distance);guard++;
  }
 }
 console.log(JSON.stringify({viewer,connected,unchangedControlRays:guard,triangles:40,originalTerrainDepthAtlas:maxVoid||null,routeChanged:false}));
 earth?.geometry.dispose();
 for(const m of all)m.geometry.dispose();
}
