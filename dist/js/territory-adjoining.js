import {adjoining} from './territory-adjoining-data.js';
import {decodeAtlasPayload} from './atlas-runtime-json.js';

// Treat the edges of the neighbouring towns as context. Do not recalculate
// municipal counters or change any addresses in the primary sector list.
export function sectorsWithContext(world){
  if(world.sectorSize!==500||!world.bounds)return world.sectors;
  const sectors=new Map(world.sectors.map(s=>[s.id,s]));
  for(const [id,[count,...box]] of Object.entries(adjoining)){
    const old=sectors.get(id);
    if(old){
      const extents=old.geometryBounds||old.bounds;
      sectors.set(id,{...old,count:old.count+count,geometryBounds:box.map((n,i)=>(i<2?Math.min:Math.max)(n,extents[i]))});
    }else{
      const [x,z]=id.split('_').map(n=>Number(n)*500);
      sectors.set(id,{id,x:x+250,z:z+250,count,bounds:[x,z,x+500,z+500],geometryBounds:box,url:'adjoining.bin'});
    }
  }
  return Array.from(sectors.values());
}

let tiles;
async function context(){
  if(tiles)return tiles;
  const url=new URL('../assets/territory/adjoining.bin',import.meta.url);
  tiles=fetch(url).then(response=>{
    if(!response.ok)throw Error('Contexto limítrofe · '+response.status);
    return decodeAtlasPayload(response);
  }).catch(error=>{tiles=null;throw error;});
  return tiles;
}

export function contextBuildings(key,{tiles,usage}){
  const [x,z]=key.split('_').map(n=>Number(n)*500),buildings=[],profiles=[];
  for(const [raw,h,color,loops,use,year,levels,mask,,portal,profile,sky] of tiles[key]){
    const id='cat-'+raw;
    const rings=loops.map(flat=>{
      const r=[];
      for(let j=0;j<flat.length;j+=2)r.push([x+flat[j]*.1,z+flat[j+1]*.1]);
      return r;
    });
    buildings.push({id,rings,usage:usage[use],height:h*.1,levels,
      roofColor:color<0?null:'#'+color.toString(16).padStart(6,'0')});
    profiles.push([id,mask,portal,profile,year,sky]);
  }
  return {buildings,profiles};
}

export async function extendTile(key,local){
  if(!Object.hasOwn(adjoining,key))return local;
  let extra;
  try{extra=contextBuildings(key,await context());}
  catch(error){
    if(!local)throw error;
    console.warn('Se conserva el sector municipal',error);
    return local;
  }
  if(!local)return extra;
  const profiles=local.profiles||Array(local.buildings.length).fill(null);
  return {buildings:local.buildings.concat(extra.buildings),profiles:profiles.concat(extra.profiles)};
}

export async function contextAerial(){
  const {tiles,usage}=await context(),parcels={};
  const tags={industrial:1,agriculture:2,detached:3,retail:4,office:5,publicServices:6};
  for(const [key,items] of Object.entries(tiles)){
    const rows=[];
    for(const [raw,h,color,loops,use,year,,,visible,,profile] of items){
      if(!visible)continue;
      const epoch=!year?0:year<1940?1:year<1950?2:year<1990?3:year<=2000?4:5;
      const label=tags[usage[use]]||0;
      rows.push([raw,h,color,label<=2?label:0,loops,epoch*8+label,profile]);
    }
    if(rows.length)parcels[key]=rows;
  }
  return parcels;
}
