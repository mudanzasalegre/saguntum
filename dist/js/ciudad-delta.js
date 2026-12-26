// Palancia. Dry ground, class 2 LiDAR-PNOA-cob3 (2023), SCNE CC BY 4.0.
// One signed decimetre correction per supported node of the 5 m regional
// grids. The boundary, seasonal wetland, buildings and paths have zeroes.
import {utmToAtlas,gridSampler} from './territory-coordinates.js';

const bounds=[9000,-320,9850,540],step=5;
const [left,top,right,bottom]=bounds;
const width=(right-left)/step+1,height=(bottom-top)/step+1;
export function decodeDelta(f){
  if(f?.v!==1||f.step!==step||f.nx!==width||f.nz!==height||
     f.origin?.[0]!==left||f.origin?.[1]!==top||!Number.isInteger(f.datum)||
     !Array.isArray(f.dm)||!f.dm.length||f.dm.length%2||f.dm.length>2*width*height)return null;
  const data=new Int8Array(width*height),nodes=new Uint16Array(f.dm.length/2);
  let k=-1;
  for(let i=0;i<nodes.length;i++){
    const skip=f.dm[2*i],dy=f.dm[2*i+1];
    if(!Number.isInteger(skip)||skip<1||!Number.isInteger(dy)||dy===0||Math.abs(dy)>12)return null;
    k+=skip;
    if(k<width||k>=width*(height-1)||k%width===0||k%width===width-1)return null;
    data[k]=dy;nodes[i]=k;
  }
  return {nodes,data,datum:f.datum,at:gridSampler({bounds,width,height,unit:.1},data)};
}

// Check both overlapping rasters before changing either. The caller owns
// these freshly decoded buffers and passes the same arrays to its workers.
function selection(g,f){
  if(g?.spacing!==step||g.unit!==.1||g.bounds?.length!==4||
     !(g.data instanceof Int16Array)||g.data.length!==g.width*g.height)return;
  const x=(left-g.bounds[0])/step,z=(top-g.bounds[1])/step;
  if(!Number.isInteger(x)||!Number.isInteger(z)||x<0||z<0||x+width>g.width||z+height>g.height)return;
  const start=x+g.width*z,indices=new Uint32Array(f.nodes.length);
  let sum=0;
  for(let i=0;i<indices.length;i++){
    const k=f.nodes[i],j=start+k%width+Math.floor(k/width)*g.width;
    if(g.data[j]===-32768)return;
    indices[i]=j;sum+=g.data[j]*(k%19+1);
  }
  return sum===f.datum?indices:null;
}
export function applyDeltaGrids(grids,f){
  if(!f||!Array.isArray(grids?.regional))return grids;
  const pair=['puerto','palancia'].map(id=>grids.regional.find(g=>g.region===id));
  const indices=pair.map(g=>selection(g,f));
  if(indices.every(Boolean))for(let j=0;j<2;j++){
    const dest=pair[j].data,keys=indices[j];
    for(let i=0;i<keys.length;i++)dest[keys[i]]+=f.data[f.nodes[i]];
  }
  return grids;
}

// Atlas uses an equirectangular drawing grid. Sample inside the transformed
// rectangle only. The shared triangular interpolator matches the Simulator.
export function projectDelta(original,f,project,toUtm){
  if(!f||!project||!toUtm)return original;
  const corners=[left,right].flatMap(x=>[top,bottom].map(z=>project(...utmToAtlas(x,z))));
  const xs=corners.map(p=>p.x),zs=corners.map(p=>p.z);
  const x0=Math.min(...xs)-1,x1=Math.max(...xs)+1,z0=Math.min(...zs)-1,z1=Math.max(...zs)+1;
  return (x,z)=>{
    const y=original(x,z);
    if(x<x0||x>x1||z<z0||z>z1)return y;
    const p=toUtm(x,z);
    return y+f.at(p.x,p.z);
  };
}
