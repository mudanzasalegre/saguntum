// Register the Simulator's cadastral frontage measurements on the Atlas rings.
// Source rings are independently simplified. IDs alone cannot align their edges.
import fs from 'node:fs';
import {gzipSync,gunzipSync} from 'node:zlib';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {project} from '../dist/js/territory-coordinates.js';

const root=fileURLToPath(new URL('../dist/assets/',import.meta.url));
const json=name=>JSON.parse(fs.readFileSync(path.join(root,name)));
const atlas=json('data/cartography.json'),territory=path.join(root,'territory');
const wanted=new Set(atlas.buildings.map(b=>b.id));
const parts=new Map(),output=Object.create(null),stats={front:0,party:0,court:0,unknown:0,portals:0,profiles:0,years:0};
for(const name of fs.readdirSync(path.join(territory,'building-fabric')).filter(n=>n.endsWith('.bin'))){
 const sectors=JSON.parse(gunzipSync(fs.readFileSync(path.join(territory,'building-fabric',name))));
 for(const [sector,rows] of Object.entries(sectors)){
  if(!rows.some(r=>wanted.has(r[0]))) continue;
  const shapes=new Map(json('territory/b/'+sector+'.json').buildings.map(p=>[p.id,p]));
  for(const row of rows) if(wanted.has(row[0]))parts.set(row[0],{row,shape:shapes.get(row[0])});
 }
}
const llScale=111320*Math.cos(39.679*Math.PI/180);
const usage=['residential','industrial','agriculture','retail','office','publicServices','detached'];
const saturate=t=>Math.max(0,Math.min(1,t));
function segment(a,b){
 const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
 return {x:a[0],z:a[1],l,dx:l?dx/l:0,dz:l?dz/l:0};
}
function at(e,t){return [e.x+e.dx*t*e.l,e.z+e.dz*t*e.l];}
function nearest(edges,p,reference){
 let best;
 for(const [i,e] of edges.entries()){
  if(e.l<.12||Math.abs(e.dx*reference.dx+e.dz*reference.dz)<.86)continue;
  const x=p[0]-e.x,z=p[1]-e.z,t=saturate((x*e.dx+z*e.dz)/e.l);
  const distance=Math.hypot(x-t*e.dx*e.l,z-t*e.dz*e.l);
  if(distance<.65&&(!best||best.distance>distance))best={i,t,distance};
 }
 return best;
}
const edgesOf=ring=>ring.map((a,i)=>segment(a,ring[(i+1)%ring.length]));
function centroidBox(ring){
 const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);return [(Math.min(...xs)+Math.max(...xs))*.5,(Math.min(...zs)+Math.max(...zs))*.5];
}
const round=(x,places)=>Number(x.toFixed(places));
for(const b of atlas.buildings){
 const part=parts.get(b.id);if(!part?.shape)continue;
 const {shape,row:[,mask,entry,profile,year]}=part;
 const ring=b.coordinates.slice();
 if(ring.at(-1)[0]===ring[0][0]&&ring.at(-1)[1]===ring[0][1])ring.pop();
 const xy=ring.map(pair=>{const {x,z}=project(...pair);return [x,z];});
 const edges=edgesOf(xy),sourceRing=shape.rings[0],original=edgesOf(sourceRing),labels=mask.split('/');
 const alignment=edges.map(e=>{
  const count=Math.max(1,Math.ceil(e.l/2)),chars=[];
  for(let n=0;n<count;n++){
   const hit=nearest(original,at(e,(n+.5)/count),e),label=hit&&labels[hit.i];
   const state=label?label[Math.min(label.length-1,Math.floor(hit.t*label.length))]:'?';
   stats[{f:'front',s:'party',c:'court','?':'unknown'}[state]]++;
   chars.push(state);
  }
  return chars.every(ch=>ch===chars[0])?chars[0]:chars.join('');
 });
 let portal=null,roof=null;
 if(entry&&original[entry[0]]){
  const edge=original[entry[0]],hit=nearest(edges,at(edge,entry[1]),edge);
  const mask=hit&&alignment[hit.i];
  if(mask?.[Math.min(mask.length-1,Math.floor(hit.t*mask.length))]==='f'){portal=[hit.i,round(hit.t,3)];stats.portals++;}
 }
 if(profile){
  const [nx,nz,crest,slope]=profile,[mx,mz]=centroidBox(sourceRing);
  const [lon,lat]=centroidBox(ring),p=project(lon,lat),u=project(lon+1/llScale,lat),v=project(lon,lat-1/111320);
  const ax=nx*(u.x-p.x)+nz*(u.z-p.z),az=nx*(v.x-p.x)+nz*(v.z-p.z);
  const corrected=crest===null?null:round(crest-nx*(p.x-mx)-nz*(p.z-mz),3);
  roof=[round(ax,5),round(az,5),corrected,slope];stats.profiles++;
 }
 if(year)stats.years++;
 const record=[year||0,usage.indexOf(shape.usage),alignment.join('/'),portal,roof];
 while(record.at(-1)===null)record.pop();
 output[b.id]=record;
}
const payload={schema:1,usage,parts:output};
const bytes=gzipSync(JSON.stringify(payload),{level:9,mtime:0});
fs.writeFileSync(path.join(root,'data/sagunto-fachadas.bin'),bytes);
console.log(JSON.stringify({parts:Object.keys(output).length,bytes:bytes.length,...stats},null,2));
