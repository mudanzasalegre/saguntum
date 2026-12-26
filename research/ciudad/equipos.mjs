// Check the small rooftop solids in both projections, including every exposed
// edge and every seating point on a folded plane. This is a geometric test,
// independent of the two dates of observations used during preparation.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {h,world,sectorData} from './inventario.mjs';
import {js,pack,data,record} from './comun.mjs';
const {buildBuildingBatch}=await js('territory-building-geometry');
const {prepareCiudad,ciudadRoof}=await js('ciudad-cubiertas');
const {roofEquipment}=await js('ciudad-azoteas');
const {utmToAtlas,project}=await js('territory-coordinates');
const {Color}=await js('../assets/vendor/three.core');
globalThis.fetch=async url=>{
  assert.equal(String(url),pack.href);
  return new Response(readFileSync(url));
};
assert(await prepareCiudad());
for(const row of [null,[],[1,2,[],[]],[280,210,[1,2],[]],[280,210,[],[1,2,3,Infinity]]])
  assert.equal(roofEquipment(row),null);
const width=111320*Math.cos(39.679*Math.PI/180);
const classic=([x,z])=>{const [lon,lat]=utmToAtlas(x,z);return [(lon+.278)*width,(39.679-lat)*111320];};
const inverse=([x,z])=>{const p=project(x/width-.278,39.679-z/111320);return [p.x,p.z];};
const reports=[],ids=Object.keys(data.fittings);
const counts={lanterns:0,arrays:0,stripsM2:0};
function envelopes(id){
  const [ww,dd,lights,strips]=data.fittings[id],regions=[];
  counts.lanterns+=lights.length/3;counts.arrays+=strips.length/4;
  for(let i=0;i<lights.length;i+=3){
    const u=.05*lights[i],v=.05*lights[i+1],w=.005*ww,d=.005*dd;
    regions.push([u-w,u+w,v-d,v+d]);
  }
  for(let i=0;i<strips.length;i+=4){
    const u=.05*strips[i],v=.05*strips[i+1],w=.025*strips[i+2],d=.025*strips[i+3];
    regions.push([u-w,u+w,v-d,v+d]);
    counts.stripsM2+=w*d*4;
  }
  const active=[];
  for(const [x,X,z,Z] of regions.sort((a,b)=>a[0]-b[0])){
    for(let i=active.length-1;i>=0;i--){
      const [u,v,w]=active[i];
      if(u<=x+.0001){active.splice(i,1);continue;}
      assert(!(v<Z-.0001&&z<w-.0001),'Cruce de elementos en '+id);
    }
    active.push([X,z,Z]);
  }
}
function contains([x,z],loop){
  let inside=false;
  for(let i=0,j=loop.length-1;i<loop.length;j=i++){
    const [a,b]=loop[i],[u,v]=loop[j];
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside;
  }
  return inside;
}
function roof(model,[x,z]){
  const [cx,cz,,,,theta,gradient,knots,wings]=model;
  const dx=x-.01*cx,dz=z-.01*cz;
  for(const [angle,d] of wings){
    assert(dx*Math.cos(angle*.00001)+dz*Math.sin(angle*.00001)<.01*d,'Pieza sobre escalón');
  }
  const a=theta*.00001,u=100*(dx*Math.cos(a)+dz*Math.sin(a)),v=-dx*Math.sin(a)+dz*Math.cos(a);
  let j=2;
  while(j+2<knots.length&&knots[j]<u)j+=2;
  const t=(u-knots[j-2])/(knots[j]-knots[j-2]);
  return (knots[j-1]*(1-t)+knots[j+1]*t)*.01+gradient*.00001*v;
}
function verify(b,f,atlas,fine){
  const raw=data.warehouses[b.id],rings=atlas?b.rings.map(r=>r.map(classic)):b.rings;
  const original=rings[0],x=(Math.max(...original.map(p=>p[0]))+Math.min(...original.map(p=>p[0])))*.5;
  const z=(Math.max(...original.map(p=>p[1]))+Math.min(...original.map(p=>p[1])))*.5;
  const heightAt=atlas?(x,z)=>h(...inverse([x,z])):h;
  const ground=Math.max(...original.map(v=>heightAt(...v)));
  const cover=ciudadRoof(b.id,rings,x,z,ground,.01*raw[4],atlas,heightAt);
  assert(cover?.fittings,'Falta geometría '+b.id);
  const edges=new Map();
  const result={id:b.id,atlas,fine,triangles:0,vertices:0,baseEdges:0,maximum:0,minimum:0,area:0};
  const item=([x,z],y)=>[x,z,y].map(v=>Math.round(v*1e5)).join(',');
  cover.fittings((points,heights,surface,tint,family)=>{
    assert.equal(surface,8);assert.equal(family,-6);
    assert.equal(points.length,heights.length);assert.equal(points.length>=3,true);
    assert.ok([tint.r,tint.g,tint.b].every(v=>v>0&&v<1));
    result.triangles+=points.length-2;result.vertices+=points.length;
    let area=0;
    for(let i=0;i<points.length;i++){
      const j=(i+1)%points.length,p=points[i],q=points[j],u=heights[i],v=heights[j];
      assert(contains(p,original)&&rings.slice(1).every(r=>!contains(p,r)));
      assert.ok([u,...p].every(Number.isFinite));
      const a=item(p,u),c=item(q,v);
      assert.notEqual(a,c);
      const key=a<c?a+' '+c:c+' '+a;
      const s=edges.get(key)??{n:0,orientation:0,raiseMax:-1};
      s.n++;s.orientation+=a<c?1:-1;
      const raise=u-roof(raw,atlas?inverse(p):p);
      s.raiseMax=Math.max(s.raiseMax,raise,v-roof(raw,atlas?inverse(q):q));
      edges.set(key,s);
      area+=(p[0]-x)*(q[1]-z)-(p[1]-z)*(q[0]-x);
      result.maximum=Math.max(result.maximum,raise);result.minimum=Math.min(result.minimum,raise);
    }
    result.area+=area*.5;
  },new Color('#dfdfdf'),fine);
  for(const [key,{n,orientation,raiseMax}] of edges){
    if(n===1){assert(raiseMax<.002,key+' · hueco junto a faldón');result.baseEdges++;}
    else assert(n===2&&orientation===0,key+' · caras superpuestas o invertidas');
  }
  assert(result.minimum>=-.033&&result.maximum<.68);
  assert(result.triangles<11000);
  const mesh=buildBuildingBatch([{...b,rings,top:raw[4]*.01}],f?[f]:null,heightAt,{atlas,fine});
  let emitted=0;
  for(let i=0;i<mesh.index.length;i+=3){
    const k=mesh.index[i]*4;
    if(mesh.archData[k]===8&&mesh.archData[k+1]===-6)emitted++;
  }
  assert.equal(emitted,result.triangles);
  reports.push(result);
}
for(const {id:sector} of world.sectors){
  const {buildings,fabric}=sectorData(sector);
  for(const [i,b] of buildings.entries())if(ids.includes(b.id)){
    envelopes(b.id);
    for(const atlas of [false,true])for(const fine of [false,true])verify(b,fabric?.[i],atlas,fine);
  }
}
assert.equal(reports.length,4*ids.length);assert(ids.length>=3&&counts.lanterns>=490&&counts.arrays>=820);
console.table(reports);console.log(counts);
record('equipos-resultado.json',{counts,reports});
