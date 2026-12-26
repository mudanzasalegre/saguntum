// Use the original worker's geometry, material codes and interpolated heights.
// Save only a QA baseline; the source arrays and building worker are unchanged.
import fs from 'node:fs';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import {gunzipSync,gzipSync} from 'node:zlib';
import {terrainSampler} from '../../dist/js/territory-coordinates.js';

export const root = new URL('../../',import.meta.url);
export const assets = new URL('dist/assets/territory/',root);
export const out = new URL('research/qa-integracion/ciudad/',root);
export const read=file=>{
  const bytes=fs.readFileSync(file);
  return JSON.parse(bytes[0]===31&&bytes[1]===139?gunzipSync(bytes):bytes);
};
export const atlas=file=>read(new URL(file,assets));
const grid=(spec,path,delta=false)=>{
  let bytes=fs.readFileSync(new URL(path,assets));
  if(bytes[0]===31&&bytes[1]===139)bytes=gunzipSync(bytes);
  const data=new Int16Array(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
  if(delta)for(let y=0;y<spec.height;y++)for(let x=1;x<spec.width;x++)
    data[y*spec.width+x]+=data[y*spec.width+x-1];
  return {...spec,data};
};
export const world=atlas('world.json');
const w=world.terrain;
export const heightGrids={base:grid(w,w.heights),detail:grid(w.detail,w.detail.heights),
  regional:atlas('atlas-relief/index.json').map(s=>grid(s,s.file,true))};
export const h=terrainSampler(heightGrids);
let loaded=new Map();
export function sectorData(id) {
  const [col,row]=id.split('_').map(Number);
  const area=[Math.floor(col/8),Math.floor(row/8)].join('_');
  if(!loaded.has(area))loaded.set(area,atlas('building-fabric/'+area+'.bin'));
  const fabric=loaded.get(area)[id];
  const buildings=atlas('b/'+id+'.json').buildings;
  return {fabric,buildings};
}
export function roofFaces(mesh,row) {
  const triangles=[];
  for(let i=row.start;i<row.end;i+=3) {
    const k=mesh.index[i]*4;
    if(mesh.archData[k+1]!==-2||![4,5,6].includes(mesh.archData[k]))continue;
    const points=[];
    for(let j=0;j<3;j++){
      const n=mesh.index[i+j]*3;
      points.push([mesh.position[n],mesh.position[n+2],mesh.position[n+1]]);
    }
    triangles.push(points);
  }
  return triangles;
}
async function extract(){
  const {buildBuildingBatch}=await import('../../dist/js/territory-building-geometry.js');
  const manifests=read(new URL('research/blender/lidar-cnig.json',root)).tiles;
  const tileCoverage=manifests.map(({tile})=>{
    const [X,Y]=tile.split('-').map(Number);
    return [(X-730)*1000,(4395-Y)*1000,(X-729)*1000,(4396-Y)*1000];
  });
  const dir=new URL('inicial/',out);fs.mkdirSync(dir,{recursive:true});
  const all=new Set();
  for(const sector of world.sectors){
    const box=sector.geometryBounds??sector.bounds;
    if(!tileCoverage.some(([a,b,c,d])=>a<box[2]&&b<box[3]&&c>box[0]&&d>box[1]))continue;
    const {fabric,buildings}=sectorData(sector.id);
    const rows=[];
    for(let start=0;start<buildings.length;start+=256){
      const shape=buildings.slice(start,start+256);
      const source=fabric?.slice(start,start+256);
      const mesh=buildBuildingBatch(shape,source,h);
      if(mesh.rows.length!==shape.length)throw Error('Missing shape in '+sector.id);
      for(const [i,row] of mesh.rows.entries()){
        const {id,floor,roof,eaves,style,storey,cover,outerGround}=row;
        if(shape[i].id!==id||all.has(id))throw Error('Unexpected shape '+id);
        all.add(id);
        const top=roofFaces(mesh,row);
        rows.push({id,floor,roof,eaves,style,storey,cover,high:Math.max(...outerGround),top});
      }
    }
    fs.writeFileSync(new URL(sector.id+'.json.gz',dir),gzipSync(JSON.stringify(rows),{level:3}));
  }
  console.log(all.size+' cadastral and OSM records in sectors touching a CNIG scan');
}
if(import.meta.url===pathToFileURL(resolve(process.argv[1]||'')).href)await extract();
