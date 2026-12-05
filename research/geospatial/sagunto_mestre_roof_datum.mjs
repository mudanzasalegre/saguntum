import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {terrainSampler} from '../../dist/js/territory-coordinates.js';
const p=new URL('../../dist/assets/territory/',import.meta.url);
const json=name=>JSON.parse(fs.readFileSync(new URL(name,p),'utf8'));
const grid=(spec,path,delta=false)=>{
  let bytes=fs.readFileSync(new URL(path,p));
  if(bytes[0]===31&&bytes[1]===139)bytes=gunzipSync(bytes);
  const data=new Int16Array(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
  if(delta)for(let y=0;y<spec.height;y++)for(let x=1;x<spec.width;x++)data[y*spec.width+x]+=data[y*spec.width+x-1];
  return {...spec,data};
};
const w=json('world.json').terrain;
const h=terrainSampler({base:grid(w,w.heights),detail:grid(w.detail,w.detail.heights),regional:json('atlas-relief/index.json').map(s=>grid(s,s.file,true))});


// Use the same capped roof altitude as the normal territorial worker, before
// optional profiles and rims. This is not a measurement of current fabric.
const ids=new Set(['cat-3058406YJ3935G_part1-0','cat-3058406YJ3935G_part2-0','cat-3058406YJ3935G_part3-0','cat-3061001YJ3936A_part31-0']);
console.log('part\tfloor_m\tmax_ground_m\tnominal_roof_m');
for(const part of json('b/5_-2.json').buildings.filter(p=>ids.has(p.id))){
  const ring=part.rings[0].slice();
  if(ring.at(-1).every((v,i)=>v===ring[0][i]))ring.pop();
  const ground=ring.map(([x,z])=>h(x,z)).sort((a,b)=>a-b);
  const floor=ground[ground.length>>1],high=ground.at(-1);
  const roof=Math.max(floor+Math.max(1,part.height||5.8),high+.6);
  console.log([part.id,floor.toFixed(3),high.toFixed(3),roof.toFixed(3)].join('\t'));
}
