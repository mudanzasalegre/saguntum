import assert from 'node:assert/strict'; import {readFileSync} from 'node:fs';
const [a,b]=process.argv.slice(2).map(p=>JSON.parse(readFileSync(p)));
assert.equal(a.candidate,false);assert.equal(b.candidate,true);
assert.deepEqual(a.collision,b.collision);assert.deepEqual(a.unchanged,b.unchanged);
assert.deepEqual(a.tris,[168]);assert.deepEqual(b.tris,[168,28,20]);assert.equal(a.unchanged.length,137);
for(const mode of ['full','section']){
 const s=a.rays[mode],t=b.rays[mode];
 assert(s.visibility&&t.visibility&&s.section===t.section);
 assert.deepEqual(s.inward,t.inward);
 const hits={panoMediodia:0,juntaMediodia:0};
 for(let i=0;i<s.front.length;i++){
  const base=s.front[i],paint=t.front[i];
  if(JSON.stringify(base)===JSON.stringify(paint))continue;
  assert.equal(base[1],'stone');assert(Object.hasOwn(hits,paint[1]));
  assert(Math.abs(base[0]-paint[0]-.012)<1e-5);hits[paint[1]]++;
 }
 assert.deepEqual(hits,{panoMediodia:546,juntaMediodia:51});
}
console.log('137 original meshes, exact walk barriers in 3 modes, 3600 optical rays, 48 new finish triangles');
