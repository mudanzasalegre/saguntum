import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {terrainSampler,project} from '../../dist/js/territory-coordinates.js';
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
const all=[...json('../network/2_-1.json').roads,...json('../network/3_-1.json').roads];
const main=json('../data/cartography.json').roads.find(r=>r.id==='22922669').coordinates.map(ll=>{const {x,z}=project(...ll);return [x,z];});
function trace(coords,step){
 const out=[[0,...coords[0]]];let accum=0, target=step;
 for(let i=1;i<coords.length;i++){
  const [x,z]=coords[i-1],[u,v]=coords[i],len=Math.hypot(u-x,v-z);
  while (len>0&&target<=accum+len){const t=(target-accum)/len;out.push([target,x+(u-x)*t,z+(v-z)*t]);target+=step;}
  accum+=len;
 }
 if(accum>out.at(-1)[0]+.001)out.push([accum,...coords.at(-1)]);
 return out;
}
const sample=([distance,x,z])=>[distance,730000+x,4395000-z,h(x,z)].map(y=>y.toFixed(3));
console.log('perfil\tm\te\tn\tmodelo');
for(const [id,coords,spacing] of [['Gilet',main,10],...all.filter(r=>[1421545163,670291896,670291897,670291898,1357547424,1357547427,1357547429].includes(r.osm)).map(r=>[r.id,r.points,5])])for(const point of trace(coords,spacing)){
 const row=sample(point);if(+row[1]<732480||+row[1]>733520||+row[2]<4395480||+row[2]>4396020)continue;
 console.log([id,...row].join('\t'));
}
