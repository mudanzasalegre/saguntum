// Run from the repository root with Node 24. Uses the shipped Three build.
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {registerThreeTestLoader} from './three-test-loader.mjs';
import {atlasPlaceIds} from '../dist/js/atlas-order.js';
import {townParcels} from '../dist/js/atlas-phone-parcels.js';
import {atlasProject} from '../dist/js/territory-heritage-catalog.js';

registerThreeTestLoader();
const T=await import('three');
const {readCastleOverview}=await import('../dist/js/atlas-castle-overview.js');
const {addPhonePaving}=await import('../dist/js/atlas-phone-paving.js');
const root='dist/assets/territory/atlas-relief/';
const load=id=>gunzipSync(file(root+id+'.bin'));
const places=JSON.parse(file('dist/assets/mobile/places.json'));
const nativeOrShared=new Set(['castle','glorieta','grau-vell','pantalan-paseo','pantalan-maritimo',
 'trinquet-municipal','ermita-sant-cristofol','alqueria-aigua-fresca','marjal-moros','dunas-almarda','rio-palancia']);
const exteriors=atlasPlaceIds.filter(id=>!nativeOrShared.has(id));
assert.deepEqual(Object.keys(townParcels).sort(),[...exteriors].sort());
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),seen=new T.Vector3();
let sum=0;
for(const id of [...exteriors,'castle']){
 const bytes=load(id+'-overview');
 const fine=['diana','circo','forum-plaza'].includes(id);
 assert.equal(bytes.subarray(0,4).toString(),id==='castle'?'SAG1':fine?'SAG3':'SAG2');
 const {anchor,triangles,mesh}=readCastleOverview(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),id);
 assert.ok(triangles>=3000,id+' detail');
 const {position,normal,color}=mesh.geometry.attributes;
 assert.equal(position.count,triangles*3);
 for(const attr of [position,normal,color])assert.ok(attr.array.every(Number.isFinite));
 if(id!=='castle')for(let i=0;i<position.count;i+=3){
  a.fromBufferAttribute(position,i);b.fromBufferAttribute(position,i+1);c.fromBufferAttribute(position,i+2);
  const face=b.sub(a).cross(c.sub(a));
  assert.ok(face.lengthSq()>1e-14,id+' degenerate '+i/3);
  face.normalize();
  for(let n=i;n<i+3;n++){
   seen.fromBufferAttribute(normal,n);
   assert.ok(seen.distanceToSquared(face)<.000048,id+' flat normal '+n);
  }
 }
 const site=places.find(p=>p.id===id),center=atlasProject(...site.coordinate);
 const box=new T.Box3().setFromObject(mesh);
 assert.ok(box.distanceToPoint(new T.Vector3(center.x,anchor.y,center.z))<20,id+' alignment');
 const size=box.getSize(new T.Vector3());
 if(fine)assert.ok(size.x<55&&size.z<55&&size.y<20,id+' scale');
 assert.ok(size.x>5&&size.z>5&&size.y>2,id+' volume');
 if(id==='santa-maria'||id==='horno')assert.ok(size.y>48,id+' tower');
 mesh.geometry.dispose();mesh.material.dispose();
 sum+=triangles;
}
const floor=JSON.parse(load('plazas')),group=new T.Group();
addPhonePaving({group,baked:new Set(exteriors)},floor,atlasProject,()=>12,()=>12);
const paving=group.children[0],p=paving.geometry.attributes.position;
assert.ok(p.count>3000&&p.array.every(Number.isFinite));
for(let i=0;i<p.count;i++)assert.ok(p.getY(i)>12.12&&p.getY(i)<12.19);
assert.equal(group.children.length,2);
for(const m of group.children){m.geometry.dispose();m.material.map.dispose();m.material.dispose();}
const corrupt=Uint8Array.from(load('theatre-overview'));corrupt[0]=0;
assert.throws(()=>readCastleOverview(corrupt.buffer),/incompleto/);
console.log('PASS',exteriors.length,'town models and castle,',sum,'triangles,',p.count/3,'paving faces');
