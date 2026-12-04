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
const transects={
 "oeste": [[732700,4395730],[732700,4395698]],
 "centro": [[732748,4395749],[732748,4395700]],
 "mestre": [[732795.66,4395715.55],[732780,4395685]],
};
for(const [id,points] of Object.entries(transects)){
  const coords=points.map(([e,n])=>[e-730000,4395000-n]);
  for(const p of trace(coords,5)) console.log([id,...sample(p)].join('\t'));
}
