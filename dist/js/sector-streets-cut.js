import {Float32BufferAttribute} from '../assets/vendor/three.core.js';
import {streetCells} from './sector-streets-cells.js';

// Cut the generic network at the exact boundary of the ten measured plans.
// Keep the original route graph, actor and collision data. Both renderers
// get the same visible surface without a depth bias or raised sidewalks.
const masks=streetCells.map(points=>{
  const xs=points.map(p=>p[0]),zs=points.map(p=>p[1]);
  const planes=points.map(([x,z],i)=>{
    const [u,v]=points[(i+1)%points.length],dx=u-x,dz=v-z;
    return p=>dx*(p.z-z)-dz*(p.x-x);
  });
  return {planes,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)};
});
function overlaps(c,x0,z0,x1,z1){
  return c.x0<=x1&&c.x1>=x0&&c.z0<=z1&&c.z1>=z0;
}

// Leave a convex polygon alone unless its intersection with the mask has
// nonzero width. Keep the interpolation weights for kerbs and vertical faces.
function subtract(poly,planes,out){
  for(const test of planes)if(poly.every(p=>test(p)<1.e-8)){out.push(poly);return;}
  let inside=poly;
  const start=out.length;
  for(const test of planes){
    const remainder=[],piece=[];
    let a=inside.at(-1),d=test(a);
    for(const b of inside){
      const e=test(b);
      if((d<0)!==(e<0)){
        const t=d/(d-e),s=1-t;
        const v={x:a.x*s+b.x*t,z:a.z*s+b.z*t,u:a.u*s+b.u*t,v:a.v*s+b.v*t};
        piece.push(v);remainder.push(v);
      }
      (e<0?piece:remainder).push(b);a=b;d=e;
    }
    if(remainder.length<3){out.length=start;out.push(poly);return;}
    if(piece.length>=3)out.push(piece);
    inside=remainder;
  }
}

export function clipSectorPaving(geometry,[left,top,right,bottom],heightAt){
  const local=masks.filter(m=>overlaps(m,left-24,top-24,right+24,bottom+24));
  if(!local.length||!geometry.index?.count)return geometry;
  const pos=geometry.attributes.position.array,profile=geometry.attributes.streetProfile.array;
  const source=geometry.index.array,attributes=Object.entries(geometry.attributes).map(([name,attr])=>({
    name,data:attr.array,size:attr.itemSize,extra:[]
  }));
  const advanced=[],point=(i,u,v)=>({x:pos[i*3],z:pos[i*3+2],i,u,v});
  let take=0,removed=0,next=pos.length/3;
  const overhead=i=>Math.abs(pos[3*i+1]-heightAt(pos[3*i],pos[3*i+2]))>.58;
  for(let offset=0;offset<source.length;offset+=3){
    const a=source[offset],b=source[offset+1],c=source[offset+2];
    const x0=Math.min(pos[a*3],pos[b*3],pos[c*3]),x1=Math.max(pos[a*3],pos[b*3],pos[c*3]);
    const z0=Math.min(pos[a*3+2],pos[b*3+2],pos[c*3+2]),z1=Math.max(pos[a*3+2],pos[b*3+2],pos[c*3+2]);
    let list=null,original;
    for(const mask of local){
      if(!overlaps(mask,x0,z0,x1,z1))continue;
      if(!list){
        const mode=profile[a*4+3];
        if(mode===2||mode===4||overhead(a)||overhead(b)||overhead(c))break;
        original=[point(a,1,0),point(b,0,1),point(c,0,0)];
        list=[original];
      }
      const result=[];
      for(const poly of list)subtract(poly,mask.planes,result);
      list=result;
      if(!list.length)break;
    }
    if(!list||list.length===1&&list[0]===original)continue;
    for(;take<offset;take++)advanced.push(source[take]);
    take+=3;removed++;
    function add(p){
      if(p.i!=null)return p.i;
      for(const {data,size,extra} of attributes){
        for(let j=0;j<size;j++)extra.push(data[a*size+j]*p.u+data[b*size+j]*p.v+data[c*size+j]*(1-p.u-p.v));
      }
      p.i=next++;return p.i;
    }
    for(const poly of list)for(let k=2;k<poly.length;k++){
      const A=poly[0],B=poly[k-1],C=poly[k];
      const area=(B.u-A.u)*(C.v-A.v)-(C.u-A.u)*(B.v-A.v);
      if(area>1.e-7)advanced.push(add(A),add(B),add(C));
    }
  }
  if(!removed)return geometry;
  for(;take<source.length;take++)advanced.push(source[take]);
  for(const {name,data,size,extra} of attributes){
    if(!extra.length)continue;
    const array=new Float32Array(data.length+extra.length);
    array.set(data);array.set(extra,data.length);
    geometry.setAttribute(name,new Float32BufferAttribute(array,size));
  }
  geometry.setIndex(advanced);
  geometry.userData.pavingCuts=removed;
  return geometry;
}
