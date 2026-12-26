// Check the complete upper edge in 3D, including staggered T-junctions and courtyards.
// Split one edge against every collinear neighbour. Its total coverage must be exactly
// one, independent of how Earcut chose to triangulate the plane across the joint.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {h,world,sectorData} from './inventario.mjs';
import {js,pack,data,record} from './comun.mjs';
const {buildBuildingBatch}=await js('territory-building-geometry');
const {prepareCiudad,ciudadRoof}=await js('ciudad-cubiertas');
const {roofFabric}=await js('territory-building-roof');
const {Color}=await js('../assets/vendor/three.core');
globalThis.fetch=async url=>{
  assert.equal(String(url),pack.href);
  return new Response(readFileSync(url));
};
assert(await prepareCiudad());
const mix=(p,q,t)=>p.map((x,j)=>x+(q[j]-x)*t);
const length=(p,q)=>Math.hypot(...p.map((v,i)=>v-q[i]));
const report={parts:0,annexes:0,creases:0,holes:0,roofEdges:0,wallEdges:0,seams:0,
  maxGap:0,maxOverlap:0,seamLength:0,perimeter:0,wallVertices:0};
const violations=[];
function trace(id,edges){
  const eps=.000001;
  for(const [a,b,kind] of edges){
    const len=length(a,b);
    if(len<eps)continue;
    const axis=a.map((v,j)=>(b[j]-v)/len);
    const project=p=>axis.reduce((s,u,j)=>s+u*(p[j]-a[j]),0);
    const hits=[];
    for(const [c,d,other] of edges){
      if(a===c&&b===d&&kind===other)continue;
      if(other!=='roof'&&kind!=='roof')continue;
      const x=project(c),y=project(d);
      const lo=Math.max(0,Math.min(x,y)),hi=Math.min(len,Math.max(x,y));
      if(hi-lo<eps)continue;
      if(length(c,mix(a,b,x/len))>eps||length(d,mix(a,b,y/len))>eps)continue;
      hits.push([lo,hi]);
    }
    let cover=0,gap=0,overlap=0;
    for(const [lo,hi] of hits.sort((a,b)=>a[0]-b[0])){
      gap+=Math.max(0,lo-cover);overlap+=Math.max(0,Math.min(cover,hi)-lo);
      cover=Math.max(cover,hi);
    }
    gap+=Math.max(0,len-cover);
    report.maxGap=Math.max(report.maxGap,gap);
    report.maxOverlap=Math.max(report.maxOverlap,overlap);
    if(gap>eps*10||overlap>eps*10)violations.push({id,kind,a,b,gap,overlap});
  }
}
function test(row){
  const {id,rings,x,z}=row;
  const raw=data.warehouses[id],top=.01*raw[4];
  const high=Math.max(...rings[0].map(p=>h(...p)));
  const shape=ciudadRoof(id,rings,x,z,high,top);
  assert(shape?.warehouse,id);
  const edges=[];
  report.parts++;report.holes+=rings.length-1;
  report.annexes+=raw[8].length;report.creases+=raw[7].length/2-2;
  const cover=roofFabric({x,z,rings,profile:shape.profile,lid:new Color(),face(points,heights,surface){
    const corners=points.map((p,i)=>[...p,heights[i]]);
    if(surface===6){
      for(let j=0;j<corners.length;j++){
        edges.push([corners[j],corners[(j+1)%corners.length],'roof']);
        report.roofEdges++;
      }
    }else{
      assert.equal(surface,0);assert.equal(corners.length,4);
      edges.push([corners[0],corners[1],'seam'],[corners[2],corners[3],'seam']);
      report.seams++;report.seamLength+=length(points[0],points[1]);
    }
  }});
  for(const ring of rings)for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length],cuts=[0,...cover.cuts(a,b),1];
    report.perimeter+=length(a,b);report.wallVertices+=cuts.length-1;
    for(let j=1;j<cuts.length;j++){
      const lo=cuts[j-1],hi=cuts[j],p=mix(a,b,lo),q=mix(a,b,hi);
      const at=cover.wallAt(mix(p,q,.5));
      edges.push([[...p,at(p)],[...q,at(q)],'wall']);report.wallEdges++;
    }
  }
  trace(id,edges);
}
for(const {id:sector} of world.sectors){
  const {buildings,fabric}=sectorData(sector);
  const ids=buildings.map((b,i)=>data.warehouses[b.id]?i:-1).filter(i=>i>=0);
  if(!ids.length)continue;
  const batch=buildBuildingBatch(ids.map(i=>buildings[i]),ids.map(i=>fabric?.[i]),h,{fine:true});
  for(const row of batch.rows)test(row);
}
assert.equal(report.parts,Object.keys(data.warehouses).length);
assert(report.parts>0&&report.seams>0);
console.log(report,violations.length,violations.slice(0,3));
record('contacto-naves.json',{report,violations});
assert.equal(violations.length,0);
