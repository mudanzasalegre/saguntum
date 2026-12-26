// OSM axes + 2023 PNOA-LiDAR ground steps (SCNE, CC BY 4.0).
// The original plan supplies every fixture, seam, basin and collision record.
// Add surveyed surfaces and only the checked street-facing edges.
import {streetEdges} from './ciudad-cierres.js';
import {decodeAtlasPayload} from './atlas-runtime-json.js';

const counts={puerto:[140,8225,7197,59],sagunto:[92,4390,6960,63],almarda:[122,1524,9163,456]};
const known=new Set(['asphalt','slab','cream','apricot','earth','kerb','ramp','zebra']);

function compatible(region,plan){
  if(plan?.schema!==1||plan.step!==160||!plan.tiles||!Array.isArray(plan.layers)||!Object.hasOwn(counts,region))return false;
  const got=[0,0,0,0];
  for(const rows of Object.values(plan.tiles)){
    got[0]++;
    for(let i=0;i<3;i++)got[i+1]+=rows[i]?.length||0;
  }
  return got.every((n,i)=>n===counts[region][i]);
}

export function mergeCityStreets(region,plan,extension){
  if(!compatible(region,plan)||extension?.v!==1||extension.region!==region||extension.step!==160||
     !extension.tiles||!Array.isArray(extension.layers)||!extension.layers.every(k=>known.has(k)))return plan;
  const slots=extension.layers.map(name=>plan.layers.indexOf(name));
  if(slots.some(k=>k<0))return plan;
  const tiles={...plan.tiles},cityFirst={};
  for(const [key,cells] of Object.entries(extension.tiles)){
    if(!/^-?\d+_-?\d+$/.test(key)||!Array.isArray(cells))return plan;
    const source=tiles[key]||[[],[]];
    cityFirst[key]=source[0].length;
    const surface=source[0].slice();
    for(const cell of cells){
      if(!Array.isArray(cell)||cell.length<3||!Number.isInteger(cell[0])||slots[cell[0]]===undefined||
         !Number.isInteger(cell[1])||Math.abs(cell[1])>6284)return plan;
      for(let j=2;j<cell.length;j++){
        const ring=cell[j];
        if(!Array.isArray(ring)||ring.length<6||ring.length%2)return plan;
        for(const v of ring)if(!Number.isInteger(v)||v<0||v>16000)return plan;
      }
      const row=cell.slice();
      row[0]=slots[row[0]];
      surface.push(row);
    }
    const updated=source.slice();
    updated[0]=surface;
    tiles[key]=updated;
  }
  return streetEdges({...plan,tiles,cityFirst},extension.edges);
}

export async function cityStreets(region,plan){
  if(!compatible(region,plan))return plan;
  try{
    const path=new URL('../assets/territory/ciudad/calles-'+region+'.bin',import.meta.url);
    const response=await fetch(path);
    if(!response.ok)return plan;
    return mergeCityStreets(region,plan,await decodeAtlasPayload(response));
  }catch{
    // A cached original plan is sufficient on its own, including offline.
    return plan;
  }
}
