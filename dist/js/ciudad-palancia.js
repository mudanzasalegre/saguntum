// Occupied vegetation patches at the mouth of the Palancia. Positions and
// canopy heights from LiDAR-PNOA-cob3 2023 / SCNE. Image check ICV 2025,
// CC BY 4.0 Generalitat Valenciana. Botanical forms remain illustrative.
import {utmToAtlas} from './territory-coordinates.js';
import {decodeAtlasPayload} from './atlas-runtime-json.js';

let groups,job;
function decode(d){
  const a=d?.records;
  if(d?.v!==2||!Array.isArray(a)||!a.length||a.length%7||a.length>28000||!a.every(Number.isInteger))return;
  const seen=new Set();
  for(let i=0;i<a.length;i+=7){
    const x=a[i],z=a[i+1],kind=a[i+2],h=a[i+3],r=a[i+4],w=a[i+5],yaw=a[i+6];
    if(x<1||x>=3400||z<1||z>=3440||kind<0||kind>3||h<3||h>240||
       r<8||r>88||w<6||w>66||yaw<0||yaw>127||seen.has(x*3440+z))return;
    seen.add(x*3440+z);
  }
  return new Int16Array(a);
}

export function preparePalancia(){
  if(!job)job=(async()=>{
    const r=await fetch(new URL('../assets/territory/ciudad/palancia.bin',import.meta.url));
    if(!r.ok)throw Error('HTTP '+r.status);
    groups=decode(await decodeAtlasPayload(r));
    if(!groups)throw Error('Serie de vegetación incompatible');
    return true;
  })().catch(error=>{
    console.warn('Se conserva la vegetación general del Palancia',error);return false;
  });
  return job;
}

function cover(poly){
  const xs=poly.map(p=>p.x),zs=poly.map(p=>p.z);
  return {poly,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};
}
// Four reflectance bands. Reuse the native colour channels on foliage.
const shade=[
  [0xffedd3,0xf2e5d3,0xc0e0cb,0xc1dbce],
  [0xe8c69b,0xf2ddc0,0xe9ebd5,0xc6dbc6],
  [0xf8c9a0,0xe3d3b6,0xc1d4b8,0xadcebd],
  [0xe8c69b,0xf2ddc0,0xe9ebd5,0xc6dbc6]
];
const scaleY=[3.26,1.72,1,.83],scaleX=[1.86,.71,1.16,.44],scaleZ=[1.85,.56,1.17,.53];
// The heritage worker registers a drawing frame about 3 km inland. Undo
// its exact affine transform and seat each patch on a near (4 m) terrain
// triangle there. The regional constructor already supplies meshHeightAt.
function placement(frame,project,heightAt){
  if(!frame)return (X,Z)=>{
    const {x,z}=project(...utmToAtlas(X,Z));
    return {x,z,y:heightAt(x,z)};
  };
  const {a,b,c,d,tx,tz}=frame,det=a*d-b*c;
  if(!Number.isFinite(det)||Math.abs(det)<.9)return;
  function local(X,Z){
    return {x:(d*(X-tx)-b*(Z-tz))/det,z:(a*(Z-tz)-c*(X-tx))/det};
  }
  const corner=(X,Z)=>{const p=local(X,Z);return heightAt(p.x,p.z);};
  return (X,Z)=>{
    const x0=4*Math.floor(X/4),z0=4*Math.floor(Z/4),u=(X-x0)/4,v=(Z-z0)/4;
    const B=corner(x0+4,z0),C=corner(x0,z0+4);
    const y=u+v<=1?corner(x0,z0)*(1-u-v)+B*u+C*v:corner(x0+4,z0+4)*(u+v-1)+C*(1-u)+B*(1-v);
    return {...local(X,Z),y};
  };
}

export function applyPalancia({heightAt,project,survey,delta,inside,free,trees,reeds,shrubs,grass,deltaFrame}){
  if(!groups)return;
  const place=placement(deltaFrame,project,heightAt);
  if(!place)return;
  const areas=[cover(delta),...survey.vegetationPolygons.map(r=>cover(r.outer.map(p=>project(...p))))];
  const within=(x,z)=>areas.some(b=>x>=b.x0&&x<=b.x1&&z>=b.z0&&z<=b.z1&&inside(x,z,b.poly));
  const arrivals=[[],[],[],[]],retired=[];
  let rejected=0;
  for(let i=0;i<groups.length;i+=7){
    const {x,z,y}=place(9000+.25*groups[i],-320+.25*groups[i+1]);
    if(!within(x,z)||!free(x,z,.25)){rejected++;continue;}
    const k=groups[i+2],h=.05*groups[i+3],r=.05*groups[i+4];
    if(!Number.isFinite(y)){rejected++;continue;}
    const code=groups[i+6],color=shade[k][code>>5],w=.05*groups[i+5];
    arrivals[k].push({x,z,y,yaw:(code%32)*Math.PI/16,sx:r/scaleX[k],sy:h/scaleY[k],sz:w/scaleZ[k],
      color,surveyTint:color});
  }
  if(rejected>.15*groups.length/7)return;
  // Retain every original transformation upstream and outside the footprint.
  // Shared instancing, wind, palette and distance controls stay in the host.
  for(const [k,list] of [trees,reeds,shrubs,grass].entries()){
    let n=0;
    for(const p of list)if(!within(p.x,p.z))list[n++]=p;
    retired.push(list.length-n);list.length=n;
    for(const p of arrivals[k])list.push(p);
  }
  return {installed:arrivals.map(a=>a.length),retired,rejected};
}
