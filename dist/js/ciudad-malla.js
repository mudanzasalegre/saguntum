// Clip surveyed surfaces to the DEM before triangulation. Long internal
// diagonals do not subdivide a plain piece of tarmac. The standard worker
// supplies the exact heights, masks and material UVs for both quality levels.
import {crossingGrade} from './ciudad-rebajes.js';
import {ShapeUtils,Vector2} from '../assets/vendor/three.core.js';

const eps=1e-8;
const cross=(a,b,c)=>(b.x-a.x)*(c.z-a.z)-(b.z-a.z)*(c.x-a.x);
function signed(r){
  let s=0;
  for(let i=0,k=r.length-1;i<r.length;k=i++)s+=r[k].x*r[i].z-r[i].x*r[k].z;
  return s*.5;
}
function inside(rings,x,z){
  let hit=false;
  for(const path of rings)for(let i=0,j=path.length-1;i<path.length;j=i++){
    const a=path[i],b=path[j];
    if((a.z>z)!==(b.z>z)&&x<a.x+(b.x-a.x)*(z-a.z)/(b.z-a.z))hit=!hit;
  }
  return hit;
}
const point=(x,z)=>({x,z,key:Math.round(x*1e5)*16777216+Math.round(z*1e5)});
const vector=p=>new Vector2(p.x,-p.z);
const onLine=(a,b,s)=>Math.abs(a-b)<eps&&Math.abs(a-Math.round(a/s)*s)<eps;
function cutsAt(cuts,start,end,step){
  const delta=end-start;
  if(Math.abs(delta)<eps)return;
  const max=Math.max(start,end)-eps;
  for(let i=Math.floor((Math.min(start,end)+eps)/step)+1;i*step<max;i++)
    cuts.push((i*step-start)/delta);
}
function fragments(rings,s,n){
  const byCell=new Map();
  for(const ring of rings)for(let i=0,k=ring.length-1;i<ring.length;k=i++){
    const a=ring[k],b=ring[i];
    // Boundary-coincident runs are handled with the triangle perimeter.
    if(onLine(a.x,b.x,s)||onLine(a.z,b.z,s)||onLine(a.x-a.z,b.x-b.z,s))continue;
    const cuts=[1],dx=b.x-a.x,dz=b.z-a.z;
    cutsAt(cuts,a.x,b.x,s);
    cutsAt(cuts,a.z,b.z,s);
    cutsAt(cuts,a.x-a.z,b.x-b.z,s);
    if(cuts.length>1)cuts.sort((a,b)=>a-b);
    let p=a;
    for(const t of cuts){
      const q=t===1?b:point(a.x+dx*t,a.z+dz*t);
      if(q.key===p.key)continue;
      const x=(p.x+q.x)/2,z=(p.z+q.z)/2;
      const ix=Math.floor(x/s),iz=Math.floor(z/s);
      const half=z-iz*s>=x-ix*s?0:1;
      const id=(iz*n+ix)*2+half;
      let list=byCell.get(id);
      if(!list){list=[];byCell.set(id,list);}
      list.push(p,q);
      p=q;
    }
  }
  return byCell;
}

// Complete directed polygon boundaries on one clockwise terrain triangle.
// More than one island, or a full tree pit inside the triangle, is allowed.
function faces(edges,tri,rings,output){
  const next=new Map(),vertices=new Map();
  function connect(a,b){
    if(a.key===b.key||next.has(a.key))return false;
    next.set(a.key,b);vertices.set(a.key,a);
    return true;
  }
  for(let k=0;k<edges.length;k+=2)if(!connect(edges[k],edges[k+1]))return false;
  const cx=(tri[0].x+tri[1].x+tri[2].x)/3,cz=(tri[0].z+tri[1].z+tri[2].z)/3;
  for(let i=0;i<3;i++){
    const a=tri[i],b=tri[(i+1)%3];
    const x=b.x-a.x,z=b.z-a.z;
    const sorted=[a,b];
    for(const p of edges)if(p.key!==a.key&&p.key!==b.key&&Math.abs(cross(a,b,p))<eps)sorted.push(p);
    if(sorted.length>2)sorted.sort((u,v)=>(u.x-v.x)*x+(u.z-v.z)*z);
    for(let k=1;k<sorted.length;k++){
      const p=sorted[k-1],q=sorted[k];
      if(p.key===q.key)continue;
      const u=(p.x+q.x)/2,v=(p.z+q.z)/2;
      if(inside(rings,u+(cx-u)*1e-7,v+(cz-v)*1e-7)&&!connect(p,q))return false;
    }
  }
  const solids=[],holes=[];
  while(next.size){
    const first=next.keys().next().value;
    let key=first;
    const loop=[];
    do{
      const p=next.get(key);
      if(!p)return false;
      next.delete(key);
      loop.push(vertices.get(key));key=p.key;
    }while(key!==first);
    if(loop.length<3)return false;
    if(signed(loop)<0)solids.push([loop]);else holes.push(loop);
  }
  for(const hole of holes){
    const p=hole[0],parent=solids.find(r=>inside([r[0]],p.x,p.z));
    if(!parent)return false;
    parent.push(hole);
  }
  for(const [outline,...voids] of solids){
    const m=outline.length;
    let convex=!voids.length;
    for(let i=0;convex&&i<m;i++)if(cross(outline[i],outline[(i+1)%m],outline[(i+2)%m])>eps)convex=false;
    if(convex){
      for(let i=1;i<m-1;i++)output.push(outline[0],outline[i],outline[i+1]);
    }else{
      const all=[outline,...voids].flat();
      const triangles=ShapeUtils.triangulateShape(outline.map(vector),voids.map(r=>r.map(vector)));
      for(const [a,b,c] of triangles){
        if(cross(all[a],all[b],all[c])>0)output.push(all[a],all[c],all[b]);
        else output.push(all[a],all[b],all[c]);
      }
    }
  }
  return true;
}

function mesh(outline,holes,step,n,at,emit){
  let expected=0,left=Infinity,right=-Infinity,north=Infinity,south=-Infinity;
  const paths=[outline,...holes].map((path,index)=>{
    const a=signed(path),r=path.map(p=>point(p.x,p.z));
    if((index===0)===(a>0))r.reverse();
    expected+=index?-Math.abs(a):Math.abs(a);
    return r;
  });
  for(const p of paths[0]){
    left=Math.min(p.x,left);right=Math.max(p.x,right);
    north=Math.min(p.z,north);south=Math.max(p.z,south);
  }
  const clips=fragments(paths,step,n),out=[];
  for(let j=Math.floor(north/step);j*step<south-eps;j++){
    const z=j*step;
    for(let i=Math.floor(left/step);i*step<right-eps;i++){
      const x=i*step;
      for(let half=0;half<2;half++){
        const pieces=clips.get((j*n+i)*2+half);
        if(!pieces&&!inside(paths,x+(half?2:1)*step/3,z+(half?1:2)*step/3))continue;
        const a=point(x,z),c=point(x+step,z+step);
        const tri=half?[a,c,point(x+step,z)]:[a,point(x,z+step),c];
        if(pieces){
          if(!faces(pieces,tri,paths,out))return false;
        }else out.push(tri[0],tri[1],tri[2]);
      }
    }
  }
  // Reject ambiguous grid tangencies or unexpected topology before emitting a
  // single vertex. Use the standard clipper for exceptional rings.
  let measured=0;
  for(let i=0;i<out.length;i+=3)measured-=cross(out[i],out[i+1],out[i+2])*.5;
  if(Math.abs(measured-expected)>Math.max(.00002,expected*1e-7))return false;
  function vertex(p){return p.v??=[p.x,at(p.x,p.z),p.z];}
  for(let i=0;i<out.length;i+=3)if(cross(out[i],out[i+1],out[i+2])<-1e-9)
    emit(vertex(out[i]),vertex(out[i+1]),vertex(out[i+2]));
  return true;
}

const packed=(x,z)=>x*16384+z;
const edgeKey=(a,b)=>a<b?a+':'+b:b+':'+a;
export function cityPaving(stock,{step,steps,cells,cityFirst,layers,colours}){
  if(!Number.isInteger(cityFirst)||cityFirst<0||cityFirst>=cells.length)return stock;
  const joins=new Map(),hide=new Set(),info={fast:0,regular:0,skipped:0};
  for(let i=cityFirst;i<cells.length;i++){
    const row=cells[i],kind=layers[row[0]];
    if(kind==='zebra')continue;
    const rise=colours[kind][2];
    for(let k=2;k<row.length;k++){
      const r=row[k];
      for(let j=0,p=r.length-2;j<r.length;p=j,j+=2){
        const id=edgeKey(packed(r[p],r[p+1]),packed(r[j],r[j+1]));
        const alt=joins.get(id);
        if(alt===undefined)joins.set(id,rise);
        else hide.add(id+':'+Math.min(alt,rise));
      }
    }
  }
  let index=-1,rise=0;
  const sampler={info,
    triangulate(outline,holes,emit){
      index++;
      if(index<cityFirst)return stock.triangulate(outline,holes,emit);
      const kind=layers[cells[index][0]];
      rise=colours[kind][2];
      if(kind!=='zebra'&&mesh(outline,holes,step,steps,stock.at,emit)){info.fast++;return;}
      info.regular++;
      return stock.triangulate(outline,holes,emit);
    },
    edge(a,b,emit){
      if(index>=cityFirst){
        const left=packed(Math.round(a.x*100),Math.round(a.z*100));
        const right=packed(Math.round(b.x*100),Math.round(b.z*100));
        if(hide.has(edgeKey(left,right)+':'+rise)){info.skipped++;return;}
      }
      return stock.edge(a,b,emit);
    }
  };
  return crossingGrade(sampler,{cells,cityFirst,layers,colours});
}
