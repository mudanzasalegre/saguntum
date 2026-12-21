import assert from 'node:assert/strict';
import * as T from '../../dist/assets/vendor/three.core.js';
import {indexedNormals} from '../../dist/js/atlas-indexed-normals.js';
import {manualChoices,manualDrawing,mapHint} from '../../dist/js/atlas-preparation.js';
import {districtBlocks} from '../../dist/js/atlas-block-reuse.js';
import {createUrbanSurface,segmentDistance} from '../../dist/js/urban-surface.js';

// Both index sizes, oblique slopes, triangle seams and a zero-area face.
for(const n of [12,260]){
  const mesh=new T.PlaneGeometry(192,267,n,n),p=mesh.attributes.position;
  mesh.deleteAttribute('normal');
  for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(i*.27)*15);
  p.setXYZ(0,p.getX(1),p.getY(1),p.getZ(1));
  const reference=mesh.clone();
  reference.computeVertexNormals();
  indexedNormals(mesh);
  assert.deepEqual(mesh.attributes.normal.array,reference.attributes.normal.array);
}

const project=(x,z)=>({x,z}),heightAt=(x,z)=>Math.sin(x*.31)*2+Math.cos(z*.13);
const roads=[[[0,0],[24,3],[8,12]],[[0,5],[16,8],[9,1]]].map(
  (coordinates,i)=>({coordinates,kind:'residential',width:i?3.5:6}));
const surface=createUrbanSurface({data:{roads},project,heightAt});
for(let i=-25;i<140;i++)for(let j=-15;j<70;j++){
  const x=i*.2,z=j*.2,raw=heightAt(x,z);
  let min=1,y=raw;
  for(const s of surface.segments){
    const {distance,t}=segmentDistance(x,z,s.a,s.b),radius=s.width*.5+1.1;
    if(distance/radius>=min)continue;
    min=distance/radius;
    const center=s.y0+(s.y1-s.y0)*t,grade=Math.max(raw-1.2,Math.min(raw+1.2,center));
    const w=Math.max(0,Math.min(1,(radius-distance)/1.1));
    y=raw+(grade-raw)*w*w*(3-2*w);
  }
  assert.equal(surface.groundHeight(x,z),y);
}

// Geometry can only be reused when *all* its inputs match, including a
// facade's interior sample that cannot be inferred from its corner heights.
const lot={shape:{id:'A',rings:[[[1,2],[5,4],[4,7]]],base:5,top:11,height:6},profile:['A','f/p/f']};
const cache=districtBlocks(),entry=cache.lookup('a',[lot],heightAt);
for(const [x,z] of [[1,2],[5,4],[4,7],[3,3],[1,2]])entry.sample(x,z);
const geometry=new T.BufferGeometry();
entry.save(geometry,[{rings:lot.shape.rings}]);
const saved=cache.finish();
const reuse=districtBlocks(saved.blocks);
const match=(a,sample=heightAt)=>reuse.lookup('a',[a],sample).ready;
assert.equal(match(structuredClone(lot)).geometry,geometry);
for(const change of [
  b=>b.shape.rings[0][1][0]+=.001,b=>b.shape.top+=.001,
  b=>b.profile[1]='p/f/f',b=>b.shape.roofColor='#deadba',b=>b.shape.id='B'
]){
  const changed=structuredClone(lot);
  change(changed);
  assert.equal(match(changed),undefined);
}
assert.equal(match(lot,(x,z)=>heightAt(x,z)+(x===3&&z===3?.00001:0)),undefined);
assert.equal(reuse.finish().hits,1);
const full=districtBlocks();
full.lookup('b',[{...lot,profile:['0'.repeat(3200000)]}],heightAt).save(geometry,[]);
assert.equal(full.finish().blocks.size,0);

const choices=manualChoices();
choices.record('theatre','juderia');
choices.record('theatre','glorieta');
assert.equal(choices.choose('theatre',()=>true),'glorieta');
assert.equal(choices.choose('theatre',()=>false),undefined);
const view={sites:[{id:'juderia',x:10,z:30},{id:'calvario',x:46,z:30}],
  range:240,target:{x:12,z:31},hasDetail:()=>false};
assert.equal(mapHint(view),'juderia');
assert.equal(mapHint({...view,range:800}),undefined);
assert.equal(mapHint({...view,target:{x:28,z:30}}),undefined);
assert.equal(mapHint({...view,hasDetail:()=>true}),undefined);
const obsolete=manualDrawing(()=>false);
await assert.rejects(obsolete.checkpoint(),e=>e===obsolete.discarded);
console.log('PASS manual choices, cancellation, district invalidation, exact normals and street grade');
