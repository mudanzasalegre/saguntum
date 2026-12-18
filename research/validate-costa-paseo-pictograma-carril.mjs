import {strict as assert} from 'node:assert';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import * as T from '../dist/assets/vendor/three.core.js';
import {createCoastPier} from '../dist/js/coast-pier.js';

const url=r=>new URL('../dist/'+r,import.meta.url);
const json=name=>JSON.parse(readFileSync(url('assets/data/'+name+'.json')));
const opts={heightAt:()=>0,project:(lon,lat)=>({x:(lon+.278)*111320*Math.cos(39.679*Math.PI/180),z:(39.679-lat)*111320}),data:json('coast-pier')};
const scene=createCoastPier(opts),paseo=scene.sites['pantalan-paseo'],current=paseo.currentGroup;
const change=m=>/^carril-marca-/.test(m.userData.component),parts=current.children.filter(change);
assert.deepEqual(parts.map(m=>m.userData.component),['carril-marca-bici','carril-marca-flecha']);
const asphalt=current.children.find(m=>m.userData.component==='carril'&&m.userData.materialKind==='cycle');
assert.ok(asphalt);
scene.group.updateWorldMatrix(true,true);
const a=paseo.cyclePath.find(q=>q[0]===424),b=paseo.cyclePath.find(q=>q[0]===428);
const forward=new T.Vector3(b[0]-a[0],0,b[2]-a[2]).normalize();
const lateral=new T.Vector3(-forward.z,0,forward.x);
const begin=new T.Vector3(a[0],0,a[2]);
const extent={};
let samples=0;
for(const mesh of parts){
  assert.equal(mesh.userData.materialKind,'white');
  assert.equal(mesh.userData.period,'entorno');
  assert.ok(!mesh.userData.publicWalkingSurface);
  const pos=mesh.geometry.attributes.position,arr=[],seen=new Set();
  for(let i=0;i<pos.count;i++){
    const p=new T.Vector3().fromBufferAttribute(pos,i),id=p.toArray().map(q=>q.toFixed(5)).join(',');
    if(seen.has(id))continue;
    seen.add(id);
    const v=p.clone().sub(begin),c=v.dot(lateral),s=424+v.dot(forward)*forward.x;
    arr.push(s);assert.ok(c<-0.20&&c>-1.36,'Mark crosses the return half: '+c);
    assert.ok(s>425&&s<428,'Mark crosses the lane mouth: '+s);
    const x=paseo.group.localToWorld(p.clone().setY(30)),ray=new T.Raycaster(x,new T.Vector3(0,-1,0));
    const hit=ray.intersectObject(asphalt)[0];
    assert.ok(hit,'Mark falls beyond the red asphalt: '+s+','+c);
    const difference=p.y-hit.point.y;
    assert.ok(difference>.012&&difference<.016,'Paint not on the original grade: '+difference);
    samples++;
  }
  extent[mesh.userData.component]=[Math.min(...arr),Math.max(...arr)];
}
assert.ok(extent['carril-marca-flecha'][1]<extent['carril-marca-bici'][0]);
assert.ok(samples>90);
const guide=json('pantalan-paseo-visit'),data=guide.stops.find(q=>q.id==='pantalan-paseo-carril');
assert.deepEqual(data.facts.at(-1).sourceIds,['p-foto-carril']);
assert.equal(guide.sources.find(q=>q.id==='p-foto-carril').url,'https://aytosagunto.es/media/yb3hbcnh/img_4494-c.jpg');
const sha=process.argv[2];
if(sha){
 assert.match(sha,/^[a-f0-9]{7,40}$/);
 const src=execFileSync('git',['show',sha+':dist/js/coast-pier.js']).toString('utf8').replace('../assets/vendor/three.core.js',url('assets/vendor/three.core.js').href);
 const orig=(await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))).createCoastPier(opts),p0=orig.sites['pantalan-paseo'];
 const digest=group=>{
  const h=createHash('sha256');for(const m of group.children.filter(m=>!change(m))){
   h.update(m.name);
   for(const a of Object.values(m.geometry.attributes))h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));
   const a=m.geometry.index.array;h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
  }return h.digest('hex');
 };
 for(const k of ['currentGroup','historicalGroup']){
  assert.equal(digest(p0[k]),digest(paseo[k]));
  assert.equal(digest(orig.sites['pantalan-maritimo'][k]),digest(scene.sites['pantalan-maritimo'][k]));
 }
 assert.deepEqual(p0.plan,paseo.plan);assert.deepEqual(p0.cyclePath,paseo.cyclePath);
 const prevGuide=JSON.parse(execFileSync('git',['show',sha+':dist/assets/data/pantalan-paseo-visit.json']));
 assert.deepEqual(guide.stops.filter(q=>q.id!==data.id),prevGuide.stops.filter(q=>q.id!==data.id));
 orig.dispose();
}
scene.dispose();
console.log(samples,'paint rays over the red half of the same travel surface; no edits to STOP, bounds, terrain or route.');
