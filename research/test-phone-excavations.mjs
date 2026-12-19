// A registered landmark may still be below an uncut ground mesh. Trace real
// lines of sight through the four outdoor openings before activating a visit.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {townCuts,dianaCourt} from '../dist/js/atlas-phone-cuts.js';
import {atlasProject} from '../dist/js/territory-heritage-catalog.js';

registerThreeTestLoader();
const T=await import('three');
const {streetExcavations}=await import('../dist/js/atlas-phone-streets.js');
const {readCastleOverview}=await import('../dist/js/atlas-castle-overview.js');
const {addPhonePaving,addCircusTrees}=await import('../dist/js/atlas-phone-paving.js');
const {openPermanentExcavations,insideExcavation}=await import('../dist/js/excavation.js');
const read=id=>{
 const buf=gunzipSync(readFileSync('dist/assets/territory/atlas-relief/'+id+'-overview.bin'));
 const {mesh}=readCastleOverview(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),id);
 mesh.updateMatrixWorld(true);
 return mesh;
};
const ray=new T.Raycaster();
const down=new T.Vector3(0,-1,0);
const remove=m=>{m.geometry.dispose();m.material.dispose();};
const see=(g,x,z)=>{
 ray.set(new T.Vector3(x,180,z),down);
 return ray.intersectObject(g,true)[0];
};

const all=streetExcavations(new Set(['circo','forum-plaza','necropolis','diana','domus','portic']));
assert.deepEqual(all.exclusions.map(p=>p.length),[6,12,4,4]);
assert.equal(streetExcavations(new Set(['domus','portic','berenguer'])).cuts.length,0);
const absent=streetExcavations(new Set(['forum-plaza','necropolis']));
assert.equal(absent.cuts.length,3);
assert(!absent.cuts.includes(townCuts.circo[0]));
const fill=new T.Group();
all.seal(fill,()=>122);
fill.updateMatrixWorld(true);
assert.equal(fill.children.length,4);
const paths=JSON.parse(gunzipSync(readFileSync('dist/assets/territory/atlas-relief/plazas.bin')));
const paving=new T.Group(),trees=new T.Group();
addPhonePaving({group:paving,baked:new Set(['circo','forum-plaza','berenguer','museo'])},paths,atlasProject,()=>130,()=>130);
addCircusTrees(trees,paths.circo.trees,atlasProject,()=>130);
assert.equal(trees.children[0].count,5);
assert.equal(trees.children[1].count,30);
for(const [lon,lat] of paths.circo.trees){
 const {x,z}=atlasProject(lon,lat);
 assert(!see(paving,x,z),'tree pit covered');
}
assert(see(paving,212,-238),'missing north square');

let rays=0;
for(const [id,windows] of Object.entries(townCuts)){
 const site=read(id);
 for(const cut of windows){
  const ring=all.exclusions[all.cuts.indexOf(cut)];
  const x=ring.reduce((s,p)=>s+p.x,0)/ring.length,z=ring.reduce((s,p)=>s+p.z,0)/ring.length;
  const ground=new T.Mesh(new T.PlaneGeometry(90,90,17,17).rotateX(-Math.PI/2),new T.MeshBasicMaterial({side:T.DoubleSide}));
  ground.position.set(x,150,z);ground.updateMatrixWorld(true);
  assert(see(ground,x,z));
  const stats=openPermanentExcavations([ground],[cut]);
  assert(stats.removedTriangles>0);
  assert(see(ground,x+35,z),'no clipping of the next block');
  let hits=0,inside=0;
  for(let ix=-12;ix<=12;ix++)for(let iz=-11;iz<=11;iz++){
   const u=x+ix*1.78,v=z+iz*1.87;
   if(!insideExcavation(cut,u,v))continue;
   assert(!see(ground,u,v),id+' covered by ground');
   assert(!see(paving,u,v),id+' covered by pavement');
   assert(see(fill,u,v),id+' missing backing');
   if(see(site,u,v))hits++;
   inside++;rays++;
  }
  assert(inside>16&&hits/inside>.98,id+' projected coverage: '+hits+'/'+inside);
  remove(ground);
 }
 remove(site);
}
for(const m of fill.children)remove(m);
for(const m of trees.children){m.dispose();remove(m);}
for(const m of paving.children){m.material.map.dispose();remove(m);}

const wall=read('diana');
const eye=new T.Vector3(-68.6,64.8,41.8),target=new T.Vector3(-72.9,65.02,44.22);
ray.set(eye,target.clone().sub(eye).normalize());
const stone=ray.intersectObject(wall)[0];
assert(stone&&stone.distance<7&&stone.distance>1,'standing in the court must reveal the wall');
assert.equal(dianaCourt.polygon.length,4);
for(const [i,p] of dianaCourt.coordinates.entries())assert.deepEqual(atlasProject(...p),dianaCourt.polygon[i]);
remove(wall);
console.log('PASS',rays,'excavation rays, independent wall and four openings');
