// Conqueridor, OSM 13656764160. The fine street plan already draws five
// bars. Check both rendered layers before suppressing the stock stripe proxy.
import {streetPlans} from './sector-streets-plan.js';
import {streetCells} from './sector-streets-cells.js';
import {conqueridor as source} from './sagunto-crossing-survey-data.js';

const {x,z}=source.object;
function overlaps(points){
  const xs=points.map(a=>a[0]),zs=points.map(a=>a[1]);
  return Math.min(...xs)<x+4&&Math.max(...xs)>x-4&&Math.min(...zs)<z+4&&Math.max(...zs)>z-4;
}
function identity(node){
  if(!node?.visible)return false;
  const {position:p,quaternion:q,scale:s}=node;
  return p.x===0&&p.y===0&&p.z===0&&q.x===0&&q.y===0&&q.z===0&&q.w===1&&s.x===1&&s.y===1&&s.z===1;
}
function only(parent,name){
  if(!identity(parent))return null;
  const children=parent.children.filter(q=>q.name===name);
  return children.length===1&&identity(children[0])?children[0]:null;
}
function triangles(mesh){
  const {index,attributes:{position:p},drawRange}=mesh.geometry;
  const n=index?.count??p.count;
  if(p.itemSize!==3||n%3||drawRange.start!==0||drawRange.count<n)return [];
  const result=[];
  for(let i=0;i<n;i+=3){
    const tri=[];
    for(let j=i;j<i+3;j++){
      const v=index?index.getX(j):j;
      if(v<0||v>=p.count)return [];
      tri.push([p.getX(v),p.getZ(v),p.getY(v)]);
    }
    if(overlaps(tri))result.push(tri);
  }
  return result;
}
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
function surface(rows,p){
  let y=-Infinity;
  for(const [a,b,c] of rows){
    const d=cross(a,b,c);
    if(Math.abs(d)<1e-10)continue;
    const u=cross(p,b,c)/d,v=cross(a,p,c)/d,w=1-u-v;
    if(Math.min(u,v,w)>=-1e-7)y=Math.max(y,u*a[2]+v*b[2]+w*c[2]);
  }
  return y;
}
function supported(road,ink){
  const asphalt=triangles(road),paint=triangles(ink);
  for(const [[a,b,c,d]] of source.paint)for(let i=1;i<=5;i++)for(let j=1;j<=7;j++){
    const u=i/6,v=j/8;
    const p=a.map((n,k)=>(n*(1-u)+b[k]*u)*(1-v)+(d[k]*(1-u)+c[k]*u)*v);
    const gap=surface(paint,p)-surface(asphalt,p);
    if(!Number.isFinite(gap)||Math.abs(gap-.024)>.001)return false;
  }
  return true;
}
export function conqueridorOwner(streets,equal){
  const plan=streetPlans.sagunto;
  if(!equal(source.paint,plan.paint.slice(31,36))||!equal(source.asphalt,plan.asphalt[1])||
     !equal(source.cells,streetCells.filter(overlaps)))return null;
  let last,ready=false;
  return ()=>{
    const region=only(only(streets,'Calles · continuidad del pavimento hasta las fachadas'),'sagunto');
    const road=only(region,'asphalt'),ink=only(region,'paint');
    if(![road,ink].every(m=>m?.isMesh&&!m.isInstancedMesh&&m.material?.visible&&
       m.material.opacity>0&&m.geometry?.attributes.position))return false;
    const revision=[road,ink].flatMap(m=>{
      const g=m.geometry;
      return [g,g.attributes.position,g.attributes.position.version,g.index,g.index?.version,g.drawRange.start,g.drawRange.count];
    });
    if(!last||last.some((v,i)=>v!==revision[i])){
      last=revision;ready=supported(road,ink);
    }
    return ready;
  };
}
