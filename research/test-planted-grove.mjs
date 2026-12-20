import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {canvasTestContext} from './canvas-test-context.mjs';
registerThreeTestLoader();
globalThis.fetch=async input=>new Response(readFileSync(new URL(input)));
globalThis.createImageBitmap=async()=>({width:2048,height:1024,close(){}});
globalThis.document={createElement:()=>({getContext:()=>canvasTestContext()})};
const T=await import('three');
const {grove,plantAtlas}=await import('../dist/js/planted-grove.js');
const {pointInPolygon}=await import('../dist/js/urban-surface.js');
const file=id=>{
 const u=new URL('../dist/assets/data/'+id+'.json',import.meta.url);
 return JSON.parse(existsSync(u)?readFileSync(u):gunzipSync(readFileSync(new URL(u.href+'.gz'))));
};
const project=(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320});
const ground=(x,z)=>24.68+Math.sin(x*.021)*4+Math.cos(z*.035)*.72;
function inspect(g){
 const {index,attributes}=g,p=attributes.position;
 for(const a of Object.values(attributes)){
  assert.equal(a.count,p.count);
  assert.ok(a.array.every(Number.isFinite));
 }
 const read=i=>index?index.getX(i):i;
 const n=index?.count||p.count,a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
 assert.equal(n%3,0);
 for(let i=0;i<n;i+=3){
  a.fromBufferAttribute(p,read(i));b.fromBufferAttribute(p,read(i+1));c.fromBufferAttribute(p,read(i+2));
  assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-14);
 }
 return n/3;
}
test('Cada especie conserva su porte y el pie de la planta',()=>{
 for(const kind of ['cypress','columnar','pine','olive','palm','broadleaf']){
  const tree=grove(),p={x:5678.11,z:1850.34},h=7.6,base=4.2,r=kind==='cypress'?.7:2.4;
  tree.tree({i:10,p,base,h,r,kind});
  const {trunk,foliage}=tree.geometry();
  assert.ok(inspect(trunk)>12&&inspect(foliage)>90);
  assert.equal(foliage.attributes.uv.count,foliage.attributes.position.count);
  const pts=foliage.attributes.position;
  for(let i=0;i<pts.count;i++)assert.ok(Math.hypot(pts.getX(i)-p.x,pts.getZ(i)-p.z)<1.25*r+.35);
  trunk.computeBoundingBox();foliage.computeBoundingBox();
  assert.ok(Math.abs(trunk.boundingBox.min.y-base)<.04);
  const top=foliage.boundingBox.max.y;
  assert.ok(top>base+h*.9&&top<base+h*1.12,kind);
 }
});
test('Las tres copas de paisaje se instancian con sus ramas, sin rotarlas hacia el visor',()=>{
 const g=new T.Group();
 const trees=Array.from({length:372},(_,i)=>({x:i*3,y:i*.07,z:i*.013,type:i%3,s:.94,rot:i*.167,tint:.87}));
 plantAtlas(g,trees);assert.equal(g.children.length,6);
 for(let i=0;i<6;i+=2){
  const [stem,crown]=g.children.slice(i);
  assert.equal(stem.count,124);
  assert.deepEqual(stem.instanceMatrix.array,crown.instanceMatrix.array);
  assert.ok(crown.material.alphaTest>0&&crown.material.map);
  assert.ok(inspect(stem.geometry)+inspect(crown.geometry)<420);
 }
});
for(const [id,nTrees]of [['circo',5],['portic',24],['necropolis',20],['casino',12],['salvador',6]]){
 test(id+' · posiciones, lectura por épocas y segundo ajuste al relieve',async()=>{
  const mod=await import('../dist/js/'+id+'-context.js');
  const create=mod['create'+id[0].toUpperCase()+id.slice(1)+'Context'];
  const contextData=file(id+'-context');
  const context=create({contextData,visitData:file(id+'-visit'),project,heightAt:ground});
  const crowns=()=>{const out=[];context.group.traverse(o=>{if(o.isMesh&&o.userData.leafPrint)out.push(o);});return out;};
  const get=()=>context.qa.trees||context.qa.vegetation||context.qa.publicSpaceDetails?.trees||context.qa.publicSpaceDetails?.planting;
  assert.equal(get().length,nTrees);
  const old=crowns(),initial=get().map(t=>t.baseM);
  assert.equal(old.length,id==='necropolis'?2:1);
  const firstTexture=old[0].material.map;
  for(const mode of ['periods','materials']){
   context.setReadingMode(mode);
   for(const c of crowns()){
    assert.strictEqual(c.material.map,firstTexture);
    assert.ok(c.material.alphaTest>0);
    assert.equal(c.material.vertexColors,mode==='materials');
    assert.ok(inspect(c.geometry)>0);
   }
  }
  if(id==='casino'){
   const rings=contextData.sharedContext.architectureEnvelopes.map(m=>({p:m.coordinates.map(q=>project(...q)),holes:(m.holes||[]).map(h=>h.map(q=>project(...q)))}));
   const p=old[0].geometry.attributes.position;
   for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    assert.ok(!rings.some(r=>pointInPolygon(x,z,r.p)&&!r.holes.some(h=>pointInPolygon(x,z,h))));
   }
  }
  const tally=()=>Object.fromEntries(['materials','textures','geometries'].map(k=>[k,context.ownedResources[k].length]));
  const n=tally();
  context.bindGround((x,z)=>ground(x,z)+5.18);
  assert.deepEqual(tally(),n);
  assert.ok(get().every((t,i)=>Math.abs(t.baseM-initial[i]-5.18)<.00001));
  assert.ok(crowns().every(o=>!old.includes(o)&&o.material.map===firstTexture));
  let released=0;firstTexture.addEventListener('dispose',()=>released++);
  context.dispose();assert.equal(released,1);
 });
}
